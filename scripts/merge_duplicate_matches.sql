-- One-time historical repair, after swipe_outcomes.sql. No live IDs in this file.
BEGIN;
SET LOCAL lock_timeout = '3s';
LOCK TABLE public.swipes, public.matches, public.messages, public.call_sessions
  IN SHARE ROW EXCLUSIVE MODE;

DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_trigger WHERE tgrelid='public.swipes'::regclass
    AND tgname='swipe_outcome' AND tgenabled='O'
    AND tgfoid='othrhalff_internal.apply_swipe_outcome()'::regprocedure)
    OR (SELECT count(*) FROM pg_trigger WHERE tgrelid='public.swipes'::regclass AND NOT tgisinternal) <> 1 THEN
    RAISE EXCEPTION 'Install swipe prevention first';
  END IF;
  IF EXISTS (SELECT FROM pg_constraint WHERE confrelid='public.matches'::regclass
    AND conrelid NOT IN ('public.messages'::regclass,'public.call_sessions'::regclass)) THEN
    RAISE EXCEPTION 'Review new match references before merging';
  END IF;
END $$;

-- The ordered unique key limits each pair to two rows. Favor the active
-- conversation, then the older match. Keep the earliest date on the survivor.
CREATE TEMP TABLE merge_plan ON COMMIT DROP AS
WITH ranked AS (
  SELECT m.*, row_number() OVER (
    PARTITION BY least(user_a,user_b), greatest(user_a,user_b)
    ORDER BY (SELECT max(created_at) FROM public.messages WHERE match_id=m.id) DESC NULLS LAST,
             (SELECT max(created_at) FROM public.call_sessions WHERE match_id=m.id) DESC NULLS LAST,
             m.created_at ASC NULLS LAST, m.id) AS pos
  FROM public.matches m WHERE user_a <> user_b
)
SELECT a.id AS keep_id, b.id AS old_id, a.user_a, a.user_b,
       least(a.created_at,b.created_at) AS started,
       a.is_revealed IS DISTINCT FROM b.is_revealed AS disagreement
FROM ranked a JOIN ranked b ON a.user_a=b.user_b AND a.user_b=b.user_a
WHERE a.pos=1 AND b.pos=2;

DO $$
BEGIN
  IF EXISTS (SELECT FROM merge_plan WHERE disagreement) THEN
    RAISE EXCEPTION 'Conflicting reveal settings';
  END IF;
  IF EXISTS (SELECT FROM public.call_sessions c JOIN merge_plan p ON c.match_id IN (p.keep_id,p.old_id)
    WHERE c.ended_at IS NULL OR c.caller_id IS NULL OR c.receiver_id IS NULL
      OR (c.caller_id,c.receiver_id) NOT IN ((p.user_a,p.user_b),(p.user_b,p.user_a))) THEN
    RAISE EXCEPTION 'Ongoing call or unexpected call participants';
  END IF;
  IF EXISTS (SELECT FROM public.messages m JOIN merge_plan p ON m.match_id IN (p.keep_id,p.old_id)
    WHERE m.sender_id IS NULL OR m.sender_id NOT IN (p.user_a,p.user_b)) THEN
    RAISE EXCEPTION 'Unexpected message participant';
  END IF;
END $$;

-- Store a private receipt for each pair, without copying message bodies or call tokens.
CREATE TABLE othrhalff_internal.match_merge_receipts (
  old_id uuid PRIMARY KEY, keep_id uuid UNIQUE NOT NULL REFERENCES public.matches(id) ON DELETE CASCADE,
  retired jsonb NOT NULL, survivor jsonb NOT NULL, moved_calls uuid[] NOT NULL
);
REVOKE ALL ON othrhalff_internal.match_merge_receipts FROM PUBLIC, anon, authenticated;
INSERT INTO othrhalff_internal.match_merge_receipts
SELECT p.old_id,p.keep_id,to_jsonb(b),to_jsonb(a),
       ARRAY(SELECT id FROM public.call_sessions WHERE match_id=p.old_id)
FROM merge_plan p JOIN public.matches a ON a.id=p.keep_id JOIN public.matches b ON b.id=p.old_id;

-- The same participant-only RLS that protects matches protects the aliases.
ALTER TABLE public.matches ADD COLUMN merged_from_id uuid UNIQUE,
                          ADD COLUMN merged_message_ids uuid[];
UPDATE public.matches m SET merged_from_id=p.old_id, created_at=p.started,
  merged_message_ids=ARRAY(SELECT id FROM public.messages WHERE match_id=p.old_id)
FROM merge_plan p WHERE m.id=p.keep_id;

-- Compare complete rows, allowing only match_id to change. These snapshots are
-- transaction-local and vanish at commit or rollback.
CREATE TEMP TABLE expected_history ON COMMIT DROP AS
SELECT 'message' AS kind, (to_jsonb(m) - 'match_id') AS payload, p.keep_id
FROM public.messages m JOIN merge_plan p ON m.match_id IN (p.old_id,p.keep_id)
UNION ALL
SELECT 'call', to_jsonb(c) - 'match_id', p.keep_id
FROM public.call_sessions c JOIN merge_plan p ON c.match_id IN (p.old_id,p.keep_id);

UPDATE public.messages m SET match_id=p.keep_id FROM merge_plan p WHERE m.match_id=p.old_id;
UPDATE public.call_sessions c SET match_id=p.keep_id FROM merge_plan p WHERE c.match_id=p.old_id;
DO $$
BEGIN
  IF EXISTS (SELECT FROM public.messages m JOIN merge_plan p ON p.old_id=m.match_id)
     OR EXISTS (SELECT FROM public.call_sessions c JOIN merge_plan p ON p.old_id=c.match_id) THEN
    RAISE EXCEPTION 'References still point to retired rows';
  END IF;
  DELETE FROM public.matches m USING merge_plan p WHERE m.id=p.old_id;
  IF EXISTS (SELECT FROM merge_plan p WHERE NOT EXISTS (
    SELECT FROM public.matches m WHERE m.id=p.keep_id AND m.merged_from_id=p.old_id
      AND m.user_a=p.user_a AND m.user_b=p.user_b)) THEN
    RAISE EXCEPTION 'Match lost during merge';
  END IF;
  IF EXISTS (
    WITH actual AS (
      SELECT 'message' AS kind,to_jsonb(m)-'match_id' AS payload,m.match_id
      FROM public.messages m JOIN merge_plan p ON p.keep_id=m.match_id
      UNION ALL
      SELECT 'call',to_jsonb(c)-'match_id',c.match_id
      FROM public.call_sessions c JOIN merge_plan p ON p.keep_id=c.match_id
    )
    (TABLE expected_history EXCEPT ALL TABLE actual)
    UNION ALL (TABLE actual EXCEPT ALL TABLE expected_history)
  ) THEN
    RAISE EXCEPTION 'History mismatch';
  END IF;
END $$;
CREATE UNIQUE INDEX matches_one_per_pair ON public.matches
  (least(user_a,user_b),greatest(user_a,user_b)) WHERE user_a <> user_b;

-- Resolve stale offline sends and calls under the caller's existing match RLS.
CREATE FUNCTION othrhalff_internal.resolve_retired_match() RETURNS trigger
LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE resolved uuid;
BEGIN
  SELECT id INTO resolved FROM public.matches WHERE merged_from_id=NEW.match_id;
  IF FOUND THEN NEW.match_id := resolved; END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION othrhalff_internal.resolve_retired_match() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER resolve_message_match BEFORE INSERT ON public.messages
  FOR EACH ROW EXECUTE FUNCTION othrhalff_internal.resolve_retired_match();
CREATE TRIGGER resolve_call_match BEFORE INSERT ON public.call_sessions
  FOR EACH ROW EXECUTE FUNCTION othrhalff_internal.resolve_retired_match();
COMMIT;
