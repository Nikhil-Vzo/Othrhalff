import React from 'react';
import { act, render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { NotificationProvider } from '../../src/context/NotificationContext';
import { getCachedProfilesBulk } from '../../src/services/profileCache';
import { Notifications } from '../../src/views/Notifications';
import { supabase } from '../../src/lib/supabase';

const mockPush = jest.fn();
const me = '00000000-0000-4000-8000-000000000001';
const sam = '00000000-0000-4000-8000-000000000002';
const alex = '00000000-0000-4000-8000-000000000003';
const chat = '00000000-0000-4000-8000-000000000004';
let mockUserId = me;
jest.mock('next/navigation', () => ({ useRouter: () => ({ push: mockPush }) }));
jest.mock('../../src/context/AuthContext', () => ({ useAuth: () => ({ currentUser: { id: mockUserId } }) }));
jest.mock('../../src/services/profileCache', () => ({ getCachedProfilesBulk: jest.fn() }));
jest.mock('../../src/lib/supabase', () => ({
  supabase: {
    auth: { getSession: jest.fn() },
    from: jest.fn(), channel: () => ({ on() { return this; }, subscribe() { return this; } }),
    removeChannel: jest.fn()
  }
}));

const like = { id: 'n1', type: 'like', from_user_id: sam, title: 'New like', created_at: new Date().toISOString() };
const lookup = jest.fn();
const matches = jest.fn();
const recent = jest.fn();
const profile = jest.fn();
const accept = jest.fn();
const warm = jest.fn();
const originalFetch = global.fetch;
const session = supabase.auth.getSession as jest.Mock;
const confirmed = { ok: true, status: 200, json: async () => ({ success: true, matchId: chat }) };
const remove = jest.fn();
const deletionSignal = jest.fn();
const scope = jest.fn();
const list = jest.fn();
const button = (name: string) => screen.getByRole('button', { name });

function mount(rows = [like]) {
  list.mockResolvedValue({ data: rows });
  (supabase.from as jest.Mock).mockImplementation((table: string) => {
    if (table === 'matches') return {
      select: () => ({ or: (filter: string) => filter.startsWith('and(') ? { limit: lookup } : matches() })
    };
    if (table === 'swipes') throw new Error('A request must never create a direct swipe');
    if (table === 'messages') return { select: () => ({ in() { return this; }, order: recent, neq() { return this; }, eq: () => ({ count: 0 }) }) };
    if (table === 'profiles') return {
      select: () => ({ eq: () => ({ abortSignal() { return this; }, single: profile }) })
    };
    return {
      select: () => ({ eq: () => ({ order: () => ({ limit: list }) }) }),
      delete: () => ({
        eq(...args: string[]) { scope(...args); return this; },
        select: () => {
          const deletion = remove();
          return Object.assign(deletion, { abortSignal(signal: AbortSignal) {
            deletionSignal(signal);
            return deletion;
          } });
        }
      }),
      update: () => ({ eq() { return this; } })
    };
  });
  return render(<NotificationProvider><Notifications /></NotificationProvider>);
}

beforeEach(() => {
  jest.resetAllMocks();
  mockUserId = me;
  global.fetch = jest.fn((url, options) => String(url).endsWith('/api/health') ? warm(url, options) : accept(url, options));
  warm.mockResolvedValue({ ok: true });
  accept.mockResolvedValue(confirmed);
  session.mockResolvedValue({ data: { session: { user: { id: me }, access_token: 'test-session' } } });
  profile.mockResolvedValue({ data: { id: sam, anonymous_id: 'Sam' } });
  matches.mockResolvedValue({ data: [] });
  (getCachedProfilesBulk as jest.Mock).mockResolvedValue(new Map());
  lookup.mockResolvedValue({ data: [] });
  remove.mockResolvedValue({ data: [{ id: like.id }] });
});

afterEach(() => {
  global.fetch = originalFetch;
  jest.useRealTimers();
});

test('double tap accepts once and navigates only after a confirmed match', async () => {
  mount();
  const control = await screen.findByRole('button', { name: 'Accept' });
  fireEvent.click(control);
  fireEvent.click(control);
  expect(button('Ignore')).toBeDisabled();
  await waitFor(() => expect(mockPush).toHaveBeenCalledWith('/chat/' + chat));
  expect(warm).toHaveBeenCalledTimes(1);
  expect(accept).toHaveBeenCalledTimes(1);
  expect(accept).toHaveBeenCalledWith(expect.stringMatching(/\/api\/accept-match$/), expect.objectContaining({
    method: 'POST', body: JSON.stringify({ myId: me, targetId: sam }),
    headers: expect.objectContaining({ Authorization: 'Bearer test-session' })
  }));
  expect(supabase.from).not.toHaveBeenCalledWith('swipes');
  expect(remove).toHaveBeenCalledTimes(1);
});

test('a pending match keeps the request and retries through the same verified API', async () => {
  accept.mockResolvedValueOnce({ ok: false, status: 409 });
  mount();
  fireEvent.click(await screen.findByText('Accept'));
  await screen.findByRole('alert');
  expect(remove).not.toHaveBeenCalled();
  expect(mockPush).not.toHaveBeenCalled();
  fireEvent.click(button('Accept'));
  await waitFor(() => expect(mockPush).toHaveBeenCalledWith('/chat/' + chat));
  expect(accept).toHaveBeenCalledTimes(2);
  expect(supabase.from).not.toHaveBeenCalledWith('swipes');
});

test.each([
  { ok: false, status: 401 },
  { ok: false, status: 500 },
  { ok: true, json: async () => ({ success: false, matchId: chat }) },
  { ok: true, json: async () => ({ success: true, matchId: 'not-a-chat' }) },
  { ok: true, json: async () => ({ success: true }) }
])('failed or malformed acceptance leaves the like intact', async result => {
  accept.mockResolvedValueOnce(result);
  mount();
  fireEvent.click(await screen.findByText('Accept'));
  await screen.findByRole('alert');
  expect(button('Accept')).toBeEnabled();
  expect(remove).not.toHaveBeenCalled();
  expect(mockPush).not.toHaveBeenCalled();
});

test.each([{ error: new Error('offline') }, { data: [] }])('unconfirmed Ignore stays visible and can be retried', async result => {
  remove.mockResolvedValueOnce(result);
  mount();
  fireEvent.click(await screen.findByText('Ignore'));
  expect(button('Ignore')).toHaveAttribute('aria-busy', 'true');
  await screen.findByRole('alert');
  fireEvent.click(button('Ignore'));
  await screen.findByText('All caught up!');
  expect(scope).toHaveBeenCalledWith('user_id', me);
  expect(scope).toHaveBeenCalledWith('from_user_id', sam);
  expect(scope).toHaveBeenCalledWith('type', 'like');
  expect(supabase.from).not.toHaveBeenCalledWith('swipes');
});

test('profile preview reuses an existing chat even if notification cleanup fails', async () => {
  HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  HTMLDialogElement.prototype.close = function () { this.open = false; };
  remove.mockResolvedValue({ error: new Error('offline') });
  mount();
  fireEvent.click(await screen.findByText('View profile'));
  const dialog = within(await screen.findByRole('dialog'));
  fireEvent.click(dialog.getByText('Accept'));
  await waitFor(() => expect(mockPush).toHaveBeenCalledWith('/chat/' + chat));
  expect(supabase.from).not.toHaveBeenCalledWith('swipes');
  expect(button('Open chat')).toBeEnabled();
});

test('simultaneous matches deduplicate only for the same sender', async () => {
  const match = { ...like, type: 'match', title: 'New match' };
  mount([match, { ...match, id: 'n2' }, { ...match, id: 'n3', from_user_id: alex }]);
  expect(await screen.findAllByText('New match')).toHaveLength(2);
});

test('a failed load offers retry instead of an empty inbox', async () => {
  list.mockResolvedValueOnce({ error: new Error('offline') });
  mount();
  await screen.findByRole('alert');
  expect(screen.queryByText('All caught up!')).not.toBeInTheDocument();
  fireEvent.click(button('Retry'));
  await screen.findByText('Accept');
});

test.each(['Ignore', 'Accept'])('%s works before profiles arrive and late photos cannot restore a dismissed like', async action => {
  let resolve!: (profiles: Map<string, unknown>) => void;
  (getCachedProfilesBulk as jest.Mock).mockReturnValueOnce(new Promise(done => { resolve = done; }));
  mount([like, { ...like, id: 'older' }]);
  fireEvent.click(await screen.findByRole('button', { name: action }));
  expect(getCachedProfilesBulk).toHaveBeenCalledWith([sam]);
  await screen.findByText('All caught up!');
  if (action === 'Accept') expect(mockPush).toHaveBeenCalledWith('/chat/' + chat);
  await act(async () => resolve(new Map([[sam, { id: sam, anonymous_id: 'Sam' }]])));
  expect(screen.getByText('All caught up!')).toBeInTheDocument();
});

test('a slow profile response preserves a read action and skips message and match senders', async () => {
  let resolve!: (profiles: Map<string, unknown>) => void;
  (getCachedProfilesBulk as jest.Mock).mockReturnValueOnce(new Promise(done => { resolve = done; }));
  mount([like, { ...like, id: 'n2', type: 'message', from_user_id: 'someone' },
    { ...like, id: 'n3', type: 'match', from_user_id: 'other' }]);
  fireEvent.click(await screen.findByRole('button', { name: 'Mark all read' }));
  expect(getCachedProfilesBulk).toHaveBeenCalledWith([sam]);
  await act(async () => resolve(new Map([[sam, { id: sam, anonymous_id: 'Sam' }]])));
  expect(screen.getByText('Sam')).toBeInTheDocument();
  expect(screen.queryByText('Mark all read')).not.toBeInTheDocument();
});

test('a failed avatar fetch does not show an inbox error', async () => {
  (getCachedProfilesBulk as jest.Mock).mockRejectedValueOnce(new Error('offline'));
  mount();
  expect(await screen.findByRole('button', { name: 'Accept' })).toBeEnabled();
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

test('a withdrawn like can be dismissed without sending a like back', async () => {
  accept.mockResolvedValueOnce({ ok: false, status: 403 });
  mount();
  fireEvent.click(await screen.findByText('Accept'));
  expect(await screen.findByRole('alert')).toHaveTextContent('no longer available');
  expect(mockPush).not.toHaveBeenCalled();
  expect(remove).not.toHaveBeenCalled();
  fireEvent.click(button('Ignore'));
  await screen.findByText('All caught up!');
  expect(supabase.from).not.toHaveBeenCalledWith('swipes');
});

test('an old inbox cannot accept a like using another account’s session', async () => {
  session.mockResolvedValueOnce({ data: { session: { user: { id: alex }, access_token: 'test' } } });
  mount();
  fireEvent.click(await screen.findByText('Accept'));
  expect(await screen.findByRole('alert')).toHaveTextContent('session changed');
  expect(accept).not.toHaveBeenCalled();
  expect(remove).not.toHaveBeenCalled();
});

test.each([me, 'invalid'])('a self or invalid sender is dismissible but never actionable', async sender => {
  mount([{ ...like, from_user_id: sender }]);
  expect(await screen.findByText('Accept')).toBeDisabled();
  expect(button('Preview profile')).toBeDisabled();
  fireEvent.click(button('Ignore'));
  await screen.findByText('All caught up!');
  expect(accept).not.toHaveBeenCalled();
  expect(warm).not.toHaveBeenCalled();
});

test('an existing match opens immediately without replaying a like', async () => {
  matches.mockResolvedValue({ data: [{ id: chat, user_a: sam, user_b: me }] });
  mount();
  fireEvent.click(await screen.findByRole('button', { name: 'Open chat' }));
  expect(mockPush).toHaveBeenCalledWith('/chat/' + chat);
  expect(screen.queryByText('Accept')).toBeNull();
  expect(screen.queryByText('Ignore')).toBeNull();
  expect(accept).not.toHaveBeenCalled();
  expect(lookup).not.toHaveBeenCalled();
  await screen.findByText('All caught up!');
});

test.each(['match', 'message'])('a known %s opens its chat without another database lookup', async type => {
  matches.mockResolvedValue({ data: [{ id: chat, user_a: me, user_b: sam }] });
  mount([{ ...like, title: 'Hello', type }]);
  fireEvent.click(await screen.findByText('Hello'));
  expect(mockPush).toHaveBeenCalledWith('/chat/' + chat);
  expect(lookup).not.toHaveBeenCalled();
  expect(remove).not.toHaveBeenCalled();
});

test.each(['latest', 'explicit', 'unrelated'])('a duplicate pair opens the correct conversation (%s)', async kind => {
  const second = '00000000-0000-4000-8000-000000000005';
  const unrelated = '00000000-0000-4000-8000-000000000006';
  matches.mockResolvedValue({ data: [
    { id: chat, user_a: me, user_b: sam }, { id: second, user_a: sam, user_b: me },
    { id: unrelated, user_a: alex, user_b: me }
  ] });
  recent.mockResolvedValue({ data: [{ match_id: second }, { match_id: chat }] });
  const link = kind === 'explicit' ? chat : kind === 'unrelated' ? unrelated : null;
  const message = { ...like, title: 'Hello', type: 'message', action_url: link && '/chat/' + link };
  mount([message]);
  fireEvent.click(await screen.findByText('Hello'));
  expect(mockPush).toHaveBeenCalledWith('/chat/' + (kind === 'explicit' ? chat : second));
  expect(remove).not.toHaveBeenCalled();
});

test('slow cleanup cannot delay a confirmed chat', async () => {
  remove.mockReturnValueOnce(new Promise(() => {}));
  mount();
  fireEvent.click(await screen.findByText('Accept'));
  await waitFor(() => expect(mockPush).toHaveBeenCalledWith('/chat/' + chat));
  expect(remove).toHaveBeenCalledTimes(1);
  expect(button('Open chat')).toBeEnabled();
});

test('a stalled navigation keeps a direct link even after dismissing the accepted like', async () => {
  jest.useFakeTimers();
  mount();
  const control = await screen.findByText('Accept');
  await act(async () => { fireEvent.click(control); });
  expect(mockPush).toHaveBeenCalledWith('/chat/' + chat);
  list.mockResolvedValue({ data: [] });
  expect(screen.queryByRole('link', { name: 'Open chat directly' })).toBeNull();
  await act(async () => { jest.advanceTimersByTime(2500); });
  expect(screen.queryByText('Accept')).toBeNull();
  expect(screen.getByRole('link', { name: 'Open chat directly' })).toHaveAttribute('href', '/chat/' + chat);
  expect(accept).toHaveBeenCalledTimes(1);
});

test('a slow preview does not block other likes or take over a newer preview', async () => {
  HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  HTMLDialogElement.prototype.close = function () { this.open = false; };
  let finish!: (value: unknown) => void;
  profile.mockReturnValueOnce(new Promise(resolve => { finish = resolve; }))
    .mockResolvedValueOnce({ data: { id: alex, anonymous_id: 'Alex' } });
  mount([like, { ...like, id: 'n2', from_user_id: alex }]);
  const buttons = await screen.findAllByRole('button', { name: 'Preview profile' });
  fireEvent.click(buttons[0]);
  expect(buttons[1]).toBeEnabled();
  fireEvent.click(buttons[1]);
  const modal = within(await screen.findByRole('dialog'));
  expect(modal.getByText('Alex')).toBeInTheDocument();
  await act(async () => finish({ data: { id: sam, anonymous_id: 'Sam' } }));
  expect(modal.getByText('Alex')).toBeInTheDocument();
});

test('a stalled Accept releases the row for retry and ignores late confirmation', async () => {
  jest.useFakeTimers();
  let finish!: (value: unknown) => void;
  accept.mockReturnValueOnce(new Promise(resolve => { finish = resolve; }));
  mount();
  const acceptButton = await screen.findByText('Accept');
  await act(async () => { fireEvent.click(acceptButton); });
  act(() => { jest.advanceTimersByTime(3000); });
  expect(screen.getByRole('status')).toHaveTextContent('Still confirming');
  expect(button('Ignore')).toBeDisabled();
  act(() => { jest.advanceTimersByTime(37000); });
  expect(screen.getByRole('alert')).toHaveTextContent('Try again');
  expect(accept.mock.calls[0][1].signal.aborted).toBe(true);
  await act(async () => { fireEvent.click(button('Accept')); });
  await act(async () => finish(confirmed));
  expect(remove).toHaveBeenCalledTimes(1);
  expect(mockPush).toHaveBeenCalledTimes(1);
});

test('a previous account’s late confirmation cannot open a chat or dismiss a like', async () => {
  let finish!: (value: unknown) => void;
  accept.mockReturnValueOnce(new Promise(resolve => { finish = resolve; }));
  const view = mount();
  fireEvent.click(await screen.findByText('Accept'));
  await waitFor(() => expect(accept).toHaveBeenCalledTimes(1));
  mockUserId = alex;
  list.mockResolvedValue({ data: [] });
  view.rerender(<NotificationProvider><Notifications /></NotificationProvider>);
  await act(async () => finish(confirmed));
  expect(accept.mock.calls[0][1].signal.aborted).toBe(true);
  expect(remove).not.toHaveBeenCalled();
  expect(mockPush).not.toHaveBeenCalled();
});

test('a stalled Ignore blocks only its sender and a timed-out result cannot hide the request', async () => {
  jest.useFakeTimers();
  let finish!: (value: unknown) => void;
  remove.mockReturnValueOnce(new Promise(resolve => { finish = resolve; }));
  const rows = [like, { ...like, id: 'n2', from_user_id: alex }];
  mount(rows);
  const controls = await screen.findAllByText('Ignore');
  fireEvent.click(controls[0]);
  fireEvent.click(controls[0]);
  expect(controls[0]).toBeDisabled();
  expect(controls[1]).toBeEnabled();
  expect(remove).toHaveBeenCalledTimes(1);
  act(() => { jest.advanceTimersByTime(15000); });
  expect(deletionSignal.mock.calls[0][0].aborted).toBe(true);
  expect(controls[0]).toBeEnabled();
  await act(async () => finish({ data: [{ id: like.id }] }));
  expect(screen.getAllByText('Ignore')).toHaveLength(2);
  expect(screen.getByRole('alert')).toHaveTextContent('Try again');
});

test('a like with an existing match alert only appears once', async () => {
  matches.mockResolvedValue({ data: [{ id: chat, user_a: sam, user_b: me }] });
  mount([like, { ...like, id: 'n2', title: 'Confirmed', type: 'match' }]);
  await screen.findByText('Confirmed');
  expect(screen.queryByText(like.title)).toBeNull();
  expect(screen.queryByText('Accept')).toBeNull();
});
