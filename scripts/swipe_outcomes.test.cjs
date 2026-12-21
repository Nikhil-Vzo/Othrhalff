// Run only against a disposable local PostgreSQL 17 cluster (see swipe_outcomes.md).
const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { Client } = require('pg');

const migration = readFileSync(join(__dirname, 'swipe_outcomes.sql'), 'utf8');
const uuid = n => '00000000-0000-4000-8000-' + String(n).padStart(12, '0');
const fixture = `
  CREATE SCHEMA auth;
  CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$
    SELECT nullif(current_setting('test.uid',true),'')::uuid
  $$;
  CREATE FUNCTION auth.role() RETURNS text LANGUAGE sql STABLE AS $$
    SELECT current_setting('test.actor',true)
  $$;
  CREATE TABLE public.swipes(liker_id uuid, target_id uuid, action text, UNIQUE(liker_id,target_id));
  CREATE TABLE public.matches(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_a uuid, user_b uuid,
    UNIQUE(user_a,user_b));
  CREATE TABLE public.notifications(user_id uuid, from_user_id uuid, type text, title text, message text,
    read boolean DEFAULT false);
  CREATE TABLE public.blocked_users(blocker_id uuid, blocked_id uuid);
  GRANT SELECT,INSERT,UPDATE ON public.swipes TO authenticated,service_role;
  GRANT SELECT ON public.matches,public.blocked_users TO service_role;
  GRANT USAGE ON SCHEMA auth TO service_role;
  CREATE FUNCTION public.handle_new_match() RETURNS trigger LANGUAGE plpgsql AS $$BEGIN RETURN NEW; END$$;
  CREATE FUNCTION public.handle_new_like() RETURNS trigger LANGUAGE plpgsql AS $$BEGIN RETURN NEW; END$$;
  CREATE FUNCTION public.handle_new_swipe() RETURNS trigger LANGUAGE plpgsql AS $$BEGIN RETURN NEW; END$$;
  CREATE TRIGGER on_match_created AFTER INSERT OR UPDATE ON public.swipes FOR EACH ROW EXECUTE FUNCTION public.handle_new_match();
  CREATE TRIGGER on_new_like AFTER INSERT OR UPDATE ON public.swipes FOR EACH ROW EXECUTE FUNCTION public.handle_new_like();
  CREATE TRIGGER on_swipe_created AFTER INSERT OR UPDATE ON public.swipes FOR EACH ROW EXECUTE FUNCTION public.handle_new_swipe();
`;

test('isolated swipe migration', async t => {
  const port = Number(process.env.SWIPE_TEST_PORT);
  assert.ok(port > 1024 && port !== 5432, 'Set SWIPE_TEST_PORT to a disposable cluster port');
  const connect = async database => {
    const c = new Client({ host: '127.0.0.1', port, user: 'qa', database,
      password: process.env.SWIPE_TEST_PASSWORD, statement_timeout: 8000 });
    await c.connect();
    return c;
  };
  const admin = await connect('postgres');
  const db = 'swipe_qa_' + process.pid;
  const clients = [];
  let created = false;
  t.after(async () => {
    await Promise.all(clients.map(c => c.end()));
    if (created) await admin.query('DROP DATABASE ' + db);
    await admin.end();
  });
  await admin.query('CREATE DATABASE ' + db);
  created = true;
  for (let i = 0; i < 3; i++) clients.push(await connect(db));
  const [owner, a, b] = clients;
  await owner.query(fixture);
  await owner.query(migration);
  await owner.query(migration);
  const rows = async sql => (await owner.query(sql)).rows;
  const reset = () => owner.query('TRUNCATE swipes, matches, notifications, blocked_users');
  const swipe = (c, from, to, action = 'like') => c.query(
    'INSERT INTO swipes VALUES ($1,$2,$3) ON CONFLICT(liker_id,target_id) DO UPDATE SET action=excluded.action',
    [uuid(from), uuid(to), action]);
  for (const [c, id] of [[a,1],[b,2]]) {
    await c.query("SELECT set_config('test.uid',$1,false)", [uuid(id)]);
    await c.query('SET ROLE authenticated');
  }
  const checkMatch = async () => {
    assert.deepEqual(await rows('SELECT user_a,user_b FROM matches'), [{ user_a: uuid(1), user_b: uuid(2) }]);
    assert.deepEqual(await rows("SELECT user_id, from_user_id FROM notifications WHERE type='match' ORDER BY user_id"),
      [{ user_id: uuid(1), from_user_id: uuid(2) }, { user_id: uuid(2), from_user_id: uuid(1) }]);
    assert.equal((await rows("SELECT * FROM notifications WHERE type='like'")).length, 1);
  };

  await t.test('pass, first like, repeated writes, reciprocal like and retry', async () => {
    await swipe(a,1,2,'pass');
    assert.deepEqual(await rows('SELECT * FROM notifications'), []);
    await swipe(a,1,2);
    await swipe(a,1,2);
    assert.deepEqual(await rows('SELECT user_id,type FROM notifications'), [{ user_id: uuid(2), type: 'like' }]);
    assert.deepEqual(await rows('SELECT * FROM matches'), []);
    await swipe(b,2,1);
    await swipe(b,2,1);
    await checkMatch();
  });

  await t.test('simultaneous likes in both directions and concurrent retries', async () => {
    for (let i=0; i<25; i++) {
      await reset();
      await Promise.all([swipe(a,1,2), swipe(b,2,1)]);
      await Promise.all([swipe(b,2,1), swipe(a,1,2)]);
      await checkMatch();
    }
  });

  await t.test('an existing reversed chat survives without new alerts', async () => {
    await reset();
    await owner.query('INSERT INTO matches(user_a,user_b) VALUES ($1,$2)', [uuid(2),uuid(1)]);
    const before = await rows('SELECT * FROM matches');
    await swipe(a,1,2);
    await swipe(b,2,1);
    assert.deepEqual(await rows('SELECT * FROM matches'), before);
    assert.deepEqual(await rows('SELECT * FROM notifications'), []);
  });

  await t.test('self, blocked, invalid and wrong-owner writes roll back', async () => {
    await reset();
    await assert.rejects(swipe(a,1,1), { code: '23514' });
    await assert.rejects(swipe(a,2,1), { code: '42501' });
    await assert.rejects(swipe(a,1,2,'invalid'), { code: '23514' });
    await owner.query('INSERT INTO blocked_users VALUES ($1,$2)', [uuid(1),uuid(2)]);
    await assert.rejects(swipe(b,2,1), { code: '42501' });
    await assert.rejects(swipe(a,1,2), { code: '42501' });
    assert.deepEqual(await rows('SELECT * FROM swipes'), []);
    assert.deepEqual(await rows('SELECT * FROM notifications'), []);
  });

  await t.test('notification failure rolls back both match and accepting swipe', async () => {
    await reset();
    await swipe(a,1,2);
    await owner.query("ALTER TABLE notifications ADD CONSTRAINT simulate_failure CHECK (type <> 'match')");
    await assert.rejects(swipe(b,2,1), { code: '23514' });
    assert.deepEqual(await rows('SELECT * FROM matches'), []);
    assert.equal((await rows('SELECT * FROM swipes')).length, 1);
    await owner.query('ALTER TABLE notifications DROP CONSTRAINT simulate_failure');
    await owner.query("SET test.actor = 'service_role'");
    await swipe(owner,2,1);
    await checkMatch();
  });

  await t.test('server Accept requires a live incoming like and returns the same chat on retry', async () => {
    await reset();
    const accept = async c => (await c.query('SELECT public.accept_swipe_match($1,$2) AS id',
      [uuid(2),uuid(1)])).rows[0].id;
    await assert.rejects(accept(b), { code: '42501' });
    await owner.query("SET ROLE service_role; SET test.actor = 'service_role'");
    try {
      assert.equal(await accept(owner), null);
      await swipe(a,1,2);
      await swipe(a,1,2,'pass');
      assert.equal(await accept(owner), null);
      await swipe(a,1,2);
      const chat = await accept(owner);
      assert.ok(chat);
      assert.equal(await accept(owner), chat);
    } finally {
      await owner.query('RESET ROLE');
    }
    await checkMatch();
    await owner.query('INSERT INTO blocked_users VALUES ($1,$2)', [uuid(2),uuid(1)]);
    assert.equal(await accept(owner), null);
  });

  await t.test('an unconfirmed server acceptance rolls back when the match trigger is missing', async () => {
    await reset();
    await swipe(a,1,2);
    await owner.query('ALTER TABLE swipes DISABLE TRIGGER swipe_outcome');
    await assert.rejects(owner.query('SELECT public.accept_swipe_match($1,$2)', [uuid(2),uuid(1)]),
      { code: 'P0001' });
    await owner.query('ALTER TABLE swipes ENABLE TRIGGER swipe_outcome');
    assert.equal((await rows('SELECT * FROM swipes')).length, 1);
  });

  await t.test('ten concurrent server retries return one chat and one pair of alerts', async () => {
    await reset();
    await swipe(a,1,2);
    const workers = [];
    try {
      for (let n = 0; n < 10; n++) {
        const worker = await connect(db);
        workers.push(worker);
        await worker.query("SET ROLE service_role; SET test.actor = 'service_role'");
      }
      const responses = await Promise.all(workers.map(worker =>
        worker.query('SELECT public.accept_swipe_match($1,$2) AS chat', [uuid(2),uuid(1)])));
      const [match] = await rows('SELECT id FROM matches');
      assert.deepEqual(responses.map(r => r.rows[0].chat), Array(10).fill(match.id));
      await checkMatch();
    } finally {
      await Promise.all(workers.map(worker => worker.end()));
    }
  });

  await t.test('an interrupted first swipe cannot create a phantom match', async () => {
    await reset();
    await a.query('BEGIN');
    try {
      await swipe(a,1,2);
      await b.query("SET lock_timeout = '250ms'");
      await assert.rejects(swipe(b,2,1), { code: '55P03' });
    } finally {
      await a.query('ROLLBACK');
      await b.query('RESET lock_timeout');
    }
    assert.deepEqual(await rows('SELECT * FROM swipes'), []);
    assert.deepEqual(await rows('SELECT * FROM notifications'), []);
    await swipe(b,2,1);
    assert.deepEqual(await rows('SELECT * FROM matches'), []);
    await swipe(a,1,2);
    await checkMatch();
  });

  await t.test('unauthenticated writes, participant swaps and stale isolation are rejected', async () => {
    await reset();
    await a.query("SET test.uid = ''");
    await assert.rejects(swipe(a,1,2), { code: '42501' });
    await a.query("SELECT set_config('test.uid',$1,false)", [uuid(1)]);
    await swipe(a,1,2);
    await assert.rejects(a.query('UPDATE swipes SET target_id=$1', [uuid(3)]), { code: '23514' });
    await b.query('BEGIN ISOLATION LEVEL REPEATABLE READ');
    try {
      await assert.rejects(swipe(b,2,1), /READ COMMITTED/);
    } finally {
      await b.query('ROLLBACK');
    }
    assert.deepEqual(await rows('SELECT target_id FROM swipes'), [{ target_id: uuid(2) }]);
    assert.deepEqual(await rows('SELECT * FROM matches'), []);
  });

  await t.test('an unexpected trigger aborts installation without replacing any writers', async () => {
    const writers = () => rows("SELECT tgname, tgfoid FROM pg_trigger WHERE tgrelid='swipes'::regclass ORDER BY tgname");
    await owner.query('CREATE TRIGGER surprise AFTER INSERT ON swipes FOR EACH ROW EXECUTE FUNCTION handle_new_like()');
    const before = await writers();
    await assert.rejects(owner.query(migration), /Unexpected swipe triggers/);
    await owner.query('ROLLBACK');
    assert.deepEqual(await writers(), before);
    await owner.query('DROP TRIGGER surprise ON swipes');
  });

  await t.test('rollback restores three writers and preserves existing rows', async () => {
    const before = await rows('SELECT * FROM swipes');
    await owner.query(readFileSync(join(__dirname, 'swipe_outcomes.rollback.sql'), 'utf8'));
    const triggers = await rows("SELECT tgname FROM pg_trigger WHERE tgrelid='swipes'::regclass AND NOT tgisinternal");
    assert.equal(triggers.length, 3);
    assert.deepEqual(await rows('SELECT * FROM swipes'), before);
  });
  await owner.query(migration);
  await t.test('merge reversed pairs without losing chats, calls, or self-matches', async mergeTest => {
    const merge = readFileSync(join(__dirname, 'merge_duplicate_matches.sql'), 'utf8');
    await reset();
    await owner.query(`
      ALTER TABLE matches ADD created_at timestamptz DEFAULT now(), ADD is_revealed boolean DEFAULT false;
      CREATE TABLE messages(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        match_id uuid REFERENCES matches ON DELETE CASCADE, sender_id uuid,
        text text, created_at timestamptz DEFAULT now(), is_read boolean DEFAULT false);
      CREATE TABLE call_sessions(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        match_id uuid REFERENCES matches ON DELETE CASCADE, caller_id uuid,receiver_id uuid,
        created_at timestamptz DEFAULT now(),ended_at timestamptz DEFAULT now(),status text);
      INSERT INTO matches(user_a,user_b) SELECT md5(i::text)::uuid,md5((i+1000)::text)::uuid
        FROM generate_series(1,496) i;
      INSERT INTO matches(user_a,user_b) SELECT user_b,user_a FROM matches WHERE user_a IN (SELECT md5(i::text)::uuid FROM generate_series(1,114) i);
      INSERT INTO matches(user_a,user_b) SELECT md5(i::text)::uuid,md5(i::text)::uuid FROM generate_series(1,2) i;
      INSERT INTO messages(match_id,sender_id,text,is_read,created_at)
        SELECT id,user_a,'example '||user_a,user_a<user_b,now()-interval '1 day'
        FROM matches WHERE user_a IN (md5('1')::uuid, md5('2')::uuid, md5('3')::uuid, md5('1001')::uuid)
          AND user_a<>user_b;
      INSERT INTO call_sessions(match_id,caller_id,receiver_id,status)
        SELECT id,user_a,user_b,'ended' FROM matches WHERE user_a IN (SELECT md5(i::text)::uuid FROM generate_series(1,24) i) AND user_a<>user_b;
      UPDATE call_sessions SET ended_at=NULL;
    `);
    const history = () => rows(`SELECT to_jsonb(m)-'match_id' AS body,
      least(p.user_a,p.user_b) AS a,greatest(p.user_a,p.user_b) AS b FROM messages m JOIN matches p ON p.id=m.match_id
      UNION ALL SELECT to_jsonb(c)-'match_id',least(p.user_a,p.user_b),greatest(p.user_a,p.user_b)
      FROM call_sessions c JOIN matches p ON p.id=c.match_id ORDER BY 1`);
    await assert.rejects(owner.query(merge), /Ongoing call/);
    await owner.query('ROLLBACK');
    assert.equal((await rows('SELECT id FROM matches')).length,612);
    await owner.query('UPDATE call_sessions SET ended_at=now()');
    const rejectMerge = async (setup, pattern, cleanup) => {
      await owner.query(setup);
      const originals = await history();
      const originalPairs = await rows('SELECT * FROM matches ORDER BY id');
      await assert.rejects(owner.query(merge), pattern);
      await owner.query('ROLLBACK');
      assert.deepEqual(await history(), originals);
      assert.deepEqual(await rows('SELECT * FROM matches ORDER BY id'), originalPairs);
      assert.deepEqual(await rows("SELECT to_regclass('othrhalff_internal.match_merge_receipts') AS receipt"), [{ receipt: null }]);
      await owner.query(cleanup);
    };
    await mergeTest.test('conflicting reveal settings cannot expose a private profile', async () => {
      await rejectMerge("UPDATE matches SET is_revealed=true WHERE user_a=md5('1')::uuid AND user_a<>user_b",
        /Conflicting reveal/, 'UPDATE matches SET is_revealed=false');
    });
    await mergeTest.test('unknown cascading dependencies block the migration', async () => {
      await rejectMerge('CREATE TABLE attachments(match_id uuid REFERENCES matches ON DELETE CASCADE)',
        /Review new match references/, 'DROP TABLE attachments');
    });
    await mergeTest.test('messages from outsiders cannot be moved to a private chat', async () => {
      await rejectMerge(`INSERT INTO messages(match_id,sender_id,text)
        SELECT id,gen_random_uuid(),'unrelated' FROM matches WHERE user_a=md5('2')::uuid AND user_a<>user_b`,
        /Unexpected message participant/, "DELETE FROM messages WHERE text='unrelated'");
    });
    await mergeTest.test('silent corruption after reparenting rolls back even the deletion of duplicate matches', async () => {
      await rejectMerge(`
        CREATE FUNCTION corrupt_history() RETURNS trigger LANGUAGE plpgsql AS $$
          BEGIN NEW.text := 'truncated'; RETURN NEW; END $$;
        CREATE TRIGGER fault BEFORE UPDATE ON messages FOR EACH ROW EXECUTE FUNCTION corrupt_history()`,
        /History mismatch/, 'DROP TRIGGER fault ON messages; DROP FUNCTION corrupt_history()');
    });
    await mergeTest.test('a skipped child update cannot cascade-delete messages', async () => {
      await rejectMerge(`
        CREATE FUNCTION skip_transfer() RETURNS trigger LANGUAGE plpgsql AS $$
          BEGIN RETURN NULL; END $$;
        CREATE TRIGGER fault BEFORE UPDATE ON messages FOR EACH ROW EXECUTE FUNCTION skip_transfer()`,
        /References still point/, 'DROP TRIGGER fault ON messages; DROP FUNCTION skip_transfer()');
    });
    // Identical timestamps, Unicode, long bodies and mixed read flags in both threads.
    await owner.query(`
      INSERT INTO messages(match_id,sender_id,text,created_at,is_read)
      SELECT m.id,m.user_a,repeat('नमस्ते 🎵 ', 24) || i, '2020-01-01', i%2=0
      FROM matches m CROSS JOIN generate_series(1,512) i
      WHERE m.user_a IN (md5('1')::uuid,md5('1001')::uuid) AND m.user_a<>m.user_b
    `);
    const before = await history();
    assert.equal(before.length,1052);
    await owner.query(merge);
    assert.deepEqual(await history(),before);
    assert.equal((await rows('SELECT id FROM matches')).length,498);
    assert.equal((await rows('SELECT id FROM matches WHERE user_a=user_b')).length,2);
    const aliases = await rows('SELECT * FROM matches WHERE merged_from_id IS NOT NULL');
    assert.equal(aliases.length,114);
    assert.equal(aliases.flatMap(m => m.merged_message_ids).length,513);
    const m = aliases[0];
    await assert.rejects(owner.query('INSERT INTO matches(user_a,user_b) VALUES ($1,$2)',[m.user_b,m.user_a]), {code:'23505'});
    const sent = await owner.query('INSERT INTO messages(match_id,sender_id,text) VALUES ($1,$2,$3) RETURNING match_id',
      [m.merged_from_id,m.user_a,'queued before merge']);
    assert.equal(sent.rows[0].match_id,m.id);
    // Resolve old URLs through the same participant-only policy as the live app.
    await owner.query(`
      ALTER TABLE matches ENABLE ROW LEVEL SECURITY;
      GRANT USAGE ON SCHEMA auth TO authenticated;
      GRANT SELECT ON matches TO authenticated;
      CREATE POLICY participant ON matches FOR SELECT TO authenticated
        USING (user_a=auth.uid() OR user_b=auth.uid());
    `);
    const alias = 'SELECT id FROM matches WHERE merged_from_id=$1';
    await a.query("SELECT set_config('test.uid',$1,false)", [m.user_a]);
    assert.equal((await a.query(alias,[m.merged_from_id])).rows[0].id,m.id);
    await a.query("SELECT set_config('test.uid',$1,false)", [m.user_b]);
    assert.equal((await a.query(alias,[m.merged_from_id])).rows[0].id,m.id);
    assert.equal((await b.query(alias,[m.merged_from_id])).rowCount,0);
  });
});
