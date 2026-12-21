// Run with node --test scripts/signup_feed.test.cjs after installing
// @electric-sql/pglite@0.6.3 locally (--no-save). No Supabase credentials needed.
const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { PGlite } = require('@electric-sql/pglite');

const sql = file => readFileSync(join(__dirname, file), 'utf8').replace(/^\uFEFF/, '');
const id = n => '00000000-0000-4000-8000-' + String(n).padStart(12, '0');

test('signup through Campus and Global discovery', async t => {
  const db = new PGlite();
  t.after(() => db.close());
  await db.exec(`
    CREATE ROLE authenticated;
    CREATE SCHEMA auth;
    CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$
      SELECT nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
    $$;
    CREATE TABLE auth.users(id uuid PRIMARY KEY, email text, raw_user_meta_data jsonb);
    CREATE TABLE profiles(
      id uuid PRIMARY KEY, anonymous_id text, real_name text, gender text, university text,
      university_email text, branch text, year text, interests text[], bio text, dob text,
      avatar text, is_verified boolean, is_premium boolean, updated_at timestamptz
    );
    CREATE TABLE swipes(liker_id uuid, target_id uuid, action text, created_at timestamptz);
    CREATE TABLE blocked_users(blocker_id uuid, blocked_id uuid);
  `);
  // Load the signup trigger without the unrelated backfills and message policies.
  await db.exec(sql('fix_placeholder_profile_data.sql').split('-- Backfill:')[0]);
  await db.exec(sql('profile_age_onboarding.sql'));

  const signup = n => db.query(
    "INSERT INTO auth.users VALUES ($1, $2, jsonb_build_object('name', $3::text))",
    [id(n), 'student' + n + '@example.invalid', 'Student ' + n]
  );
  const finish = (n, campus, legacy = false) => db.query(
    "UPDATE profiles SET university=$2, branch='Design', age=$3, dob=$4 WHERE id=$1",
    [id(n), campus, legacy ? null : 20, legacy ? '2001-07-09' : null]
  );
  async function feed(viewer, mode, requested = viewer) {
    await db.exec('SET ROLE authenticated');
    try {
      await db.query("SELECT set_config('request.jwt.claim.sub', $1, false)", [viewer ? id(viewer) : '']);
      const { rows } = await db.query(
        "SELECT id FROM get_potential_matches($1, $2, 'ignored') ORDER BY id",
        [id(requested), mode]
      );
      return rows.map(row => row.id);
    } finally {
      await db.exec('RESET ROLE');
    }
  }

  await signup(1);
  await finish(1, 'North', true);
  await signup(2);
  assert.deepEqual(await feed(1, 'campus'), []);
  assert.deepEqual(await feed(1, 'global'), []);
  await finish(2, ' NORTH ');
  assert.deepEqual(await feed(1, 'campus'), [id(2)]);
  assert.deepEqual(await feed(2, 'campus'), [id(1)]);

  await signup(3);
  await finish(3, 'North');
  await signup(4);
  await finish(4, 'South');
  assert.deepEqual(await feed(2, 'campus'), [id(1), id(3)]);
  assert.deepEqual(await feed(3, 'campus'), [id(1), id(2)]);
  assert.deepEqual(await feed(1, 'global'), [id(4)]);
  assert.deepEqual(await feed(2, 'global'), [id(4)]);
  assert.deepEqual(await feed(4, 'global'), [id(1), id(2), id(3)]);
  assert.deepEqual(await feed(4, 'campus'), []);

  await db.query("INSERT INTO swipes VALUES ($1, $2, 'pass', now())", [id(1), id(2)]);
  await db.query('INSERT INTO blocked_users VALUES ($1, $2)', [id(1), id(3)]);
  assert.deepEqual(await feed(1, 'campus'), []);
  assert.deepEqual(await feed(3, 'campus'), [id(2)]);
  await assert.rejects(feed(null, 'campus', 1), /Access Denied/);
  await assert.rejects(feed(2, 'campus', 1), /Access Denied/);
});
