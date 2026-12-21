import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ready, targets } from './check-staging.mjs';

const env = {
  WEB_ORIGIN: 'https://web-staging.vercel.app',
  API_ORIGIN: 'https://api-staging.onrender.com',
  GITHUB_SHA: 'a'.repeat(40)
};
const healthy = { status: 'ok', commit: env.GITHUB_SHA };

test('release requires the same verified commit on both providers', async () => {
  const visited = [];
  assert.equal(await ready(env, async (url, options) => {
    visited.push(url);
    assert.equal(options.redirect, 'error');
    return Response.json(healthy);
  }), true);
  assert.deepEqual(visited, [env.WEB_ORIGIN + '/release.json', env.API_ORIGIN + '/api/health']);
});

for (const [reason, reply] of [
  ['stale commit', () => Response.json({ ...healthy, commit: 'b'.repeat(40) })],
  ['missing commit', () => Response.json({ status: 'ok' })],
  ['unhealthy app', () => Response.json({ ...healthy, status: 'down' })],
  ['HTTP failure', () => Response.json(healthy, { status: 503 })],
  ['login page', () => new Response('<html>Login</html>')],
  ['timeout', () => { throw new Error('timeout'); }]
]) {
  test('rejects either provider with ' + reason, async () => {
    for (const failed of targets(env)) {
      assert.equal(await ready(env, async url => url === failed ? reply() : Response.json(healthy)), false);
    }
  });
}

test('invalid configuration fails before promotion', () => {
  for (const bad of ['', 'http://localhost', 'https://web.vercel.app.invalid', 'https://web.vercel.app/path']) {
    assert.throws(() => targets({ ...env, WEB_ORIGIN: bad }));
  }
  assert.throws(() => targets({ ...env, GITHUB_SHA: 'main' }));
});
