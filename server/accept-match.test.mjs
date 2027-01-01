// node --experimental-test-module-mocks --test server/accept-match.test.mjs
import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import { once } from 'node:events';

const me = '00000000-0000-4000-8000-000000000001';
const other = '00000000-0000-4000-8000-000000000002';
const rpc = mock.fn();
const dismiss = mock.fn();
const from = mock.fn(table => {
  const filters = { table };
  return {
    delete() { return this; },
    eq(key, value) { filters[key] = value; return this; },
    select() { return dismiss(filters); }
  };
});
process.env.SUPABASE_URL = 'https://example.invalid';
process.env.SUPABASE_SERVICE_ROLE_KEY = 'local-test';
mock.module('@supabase/supabase-js', { exports: { createClient: () => ({ rpc, from }) } });
mock.module('./middleware/auth.js', { exports: {
  verifySupabaseToken(req, res, next) { req.userId = me; next(); }
} });
const { default: router } = await import('./routes/matches.js');

test('Accept API only reports success for a confirmed chat', async t => {
  const app = express();
  app.use(express.json(), router);
  const server = app.listen(0, '127.0.0.1');
  t.after(() => server.close());
  await once(server, 'listening');
  const post = (myId = me, targetId = other) => fetch(
    `http://127.0.0.1:${server.address().port}/accept-match`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ myId, targetId })
    });
  assert.equal((await post(other, me)).status, 403);
  assert.equal((await post(me, me)).status, 400);
  assert.equal((await post(me, [other])).status, 400);
  assert.equal(rpc.mock.callCount(), 0);

  rpc.mock.mockImplementationOnce(async () => ({ data: null }));
  assert.equal((await post()).status, 403);
  rpc.mock.mockImplementationOnce(async () => ({ error: { code: 'P0001' } }));
  assert.equal((await post()).status, 409);
  rpc.mock.mockImplementationOnce(async () => ({ data: 'chat-id' }));
  const result = await post();
  assert.equal(result.status, 200);
  assert.equal((await result.json()).matchId, 'chat-id');
  assert.deepEqual(rpc.mock.calls.at(-1).arguments, [
    'accept_swipe_match', { actor: me, sender: other }
  ]);
});

test('Ignore from a push deletes only the specified incoming like, without writing a swipe', async t => {
  const app = express();
  app.use(express.json(), router);
  const server = app.listen(0, '127.0.0.1');
  t.after(() => server.close());
  await once(server, 'listening');
  const id = '00000000-0000-4000-8000-000000000003';
  const calls = rpc.mock.callCount();
  const post = (extra = {}) => fetch(`http://127.0.0.1:${server.address().port}/ignore-like`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ myId: me, targetId: other, notificationId: id, ...extra })
  });
  assert.equal((await post({ myId: other })).status, 403);
  assert.equal((await post({ targetId: me })).status, 400);
  assert.equal((await post({ notificationId: null })).status, 400);
  assert.equal(dismiss.mock.callCount(), 0);
  dismiss.mock.mockImplementationOnce(async () => ({ data: [] }));
  assert.equal((await post()).status, 409);
  dismiss.mock.mockImplementationOnce(async () => ({ error: { message: 'offline' } }));
  assert.equal((await post()).status, 503);
  dismiss.mock.mockImplementationOnce(async () => ({ data: [{ id }] }));
  assert.deepEqual(await (await post()).json(), { success: true });
  assert.deepEqual(dismiss.mock.calls.at(-1).arguments, [{
    table: 'notifications', user_id: me, from_user_id: other, type: 'like', id
  }]);
  assert.equal(rpc.mock.callCount(), calls);
});
