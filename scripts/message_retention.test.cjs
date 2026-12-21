const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { PGlite } = require('@electric-sql/pglite');

test('daily cleanup keeps messages through day 90 and cannot be run by app users', async t => {
  const db = new PGlite();
  t.after(() => db.close());
  await db.exec(`
    CREATE ROLE anon;
    CREATE ROLE authenticated;
    CREATE TABLE public.messages(id int, created_at timestamptz);
    BEGIN;
    INSERT INTO public.messages VALUES
      (1, now() - interval '11 days'),
      (2, now() - interval '90 days'),
      (3, now() - interval '90 days 1 second'),
      (4, now());
  `);
  await db.exec(readFileSync(join(__dirname, 'message_retention_90_days.sql'), 'utf8'));
  const ids = async () => (await db.query('SELECT id FROM messages ORDER BY id')).rows.map(r => r.id);
  assert.deepEqual(await ids(), [1,2,3,4]);
  await db.exec('SELECT public.cleanup_old_messages(); SELECT public.cleanup_old_messages(); COMMIT;');
  assert.deepEqual(await ids(), [1,2,4]);
  for (const role of ['anon', 'authenticated']) {
    await db.exec('SET ROLE ' + role);
    await assert.rejects(db.exec('SELECT public.cleanup_old_messages()'), { code: '42501' });
    await db.exec('RESET ROLE');
  }
});
