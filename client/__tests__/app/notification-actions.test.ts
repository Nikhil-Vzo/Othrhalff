/** @jest-environment node */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runInNewContext } from 'node:vm';

const source = readFileSync(join(__dirname, '../../public/sw.js'), 'utf8');
const origin = 'https://test.invalid';
const metadata = {
  type: 'like', myId: '00000000-0000-4000-8000-000000000001',
  targetId: '00000000-0000-4000-8000-000000000002',
  notificationId: '00000000-0000-4000-8000-000000000003',
};
const matchId = '00000000-0000-4000-8000-000000000004';

function serviceWorker(token: string | null = 'test') {
  const listeners: Record<string, (event: object) => void> = {};
  const fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ({ success: true, matchId }) });
  const show = jest.fn().mockResolvedValue(undefined);
  const open = jest.fn().mockResolvedValue(undefined);
  runInNewContext(source + '\ngetAuthToken = async () => token;', {
    self: { location: { origin }, registration: { showNotification: show },
      addEventListener(name: string, handler: (event: object) => void) { listeners[name] = handler; }
    },
    clients: { matchAll: async () => [], openWindow: open },
    caches: { open: async () => ({ keys: async () => [] }) },
    console, URL, fetch, token
  });
  const emit = async (event: string, options: object) => {
    let pending: Promise<unknown> | undefined;
    listeners[event]({ ...options, waitUntil(task: Promise<unknown>) { pending = task; } });
    await pending;
  };
  return {
    fetch, show, open,
    push: (payload: object) => emit('push', { data: { json: () => payload } }),
    click: (action: string, data: object = metadata) =>
      emit('notificationclick', { action, notification: { data, close: jest.fn() } })
  };
}

test('only genuine like notifications have response buttons', async () => {
  const worker = serviceWorker();
  await worker.push({ title: 'Campus update' });
  expect(worker.show.mock.calls[0][1].actions).toEqual([]);
  await worker.push({ title: 'Like', metadata });
  expect(worker.show.mock.calls[1][1].actions.map((a: {action: string}) => a.action)).toEqual(['accept', 'ignore']);
});

test('background Accept only shows a confirmed chat, and Ignore targets the exact incoming like', async () => {
  const worker = serviceWorker();
  await worker.click('accept');
  expect(worker.show.mock.calls[0][1].data.url).toBe('/chat/' + matchId);
  await worker.click('ignore');
  const [url, options] = worker.fetch.mock.calls[1];
  expect(url).toBe(origin + '/api/ignore-like');
  expect(options.headers.Authorization).toBe('Bearer test');
  expect(JSON.parse(options.body)).toEqual(expect.objectContaining({ notificationId: metadata.notificationId }));
  expect(worker.show).toHaveBeenCalledTimes(1);
});

test('missing credentials, incomplete actions and failed confirmations lead back to the inbox', async () => {
  const expired = serviceWorker(null);
  await expired.click('accept');
  await expired.click('ignore', { ...metadata, notificationId: undefined });
  expect(expired.fetch).not.toHaveBeenCalled();
  expect(expired.open).toHaveBeenCalledWith(origin + '/notifications');
  const failed = serviceWorker();
  failed.fetch.mockResolvedValueOnce({ ok: true, json: async () => ({ success: true }) });
  await failed.click('accept');
  expect(failed.show.mock.calls[0][1].data.url).toBe('/notifications');
  await failed.click('', { url: 'https://elsewhere.invalid' });
  expect(failed.open).toHaveBeenCalledWith(origin + '/notifications');
});
