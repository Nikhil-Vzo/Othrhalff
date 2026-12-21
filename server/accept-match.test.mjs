// node --experimental-test-module-mocks --test server/accept-match.test.mjs
import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import { once } from 'node:events';

const me = '00000000-0000-4000-8000-000000000001';
const other = '00000000-0000-4000-8000-000000000002';
const rpc = mock.fn();
process.env.SUPABASE_URL = 'https://example.invalid';
process.env.SUPABASE_SERVICE_ROLE_KEY = 'local-test';
mock.module('@supabase/supabase-js', { exports: { createClient: () => ({ rpc }) } });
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
