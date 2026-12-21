-- Prevention only. No backfill, history deletion or changes to match IDs.
-- Run as one transaction. The deployment must use READ COMMITTED (PostgREST default).
BEGIN;
SET LOCAL lock_timeout = '3s';
LOCK TABLE public.swipes IN SHARE ROW EXCLUSIVE MODE;

-- Stop if the installed writers have changed since the audit. Keep old routines
-- intact for rollback, but never leave two generations of triggers enabled.
DO $$
DECLARE
  installed text[];
BEGIN
  SELECT array_agg(t.tgname || ':' || p.proname ORDER BY t.tgname)
    INTO installed
    FROM pg_trigger t JOIN pg_proc p ON p.oid = t.tgfoid
   WHERE t.tgrelid = 'public.swipes'::regclass AND NOT t.tgisinternal;
  IF installed IS DISTINCT FROM ARRAY[
    'on_match_created:handle_new_match',
    'on_new_like:handle_new_like',
    'on_swipe_created:handle_new_swipe'
  ] AND installed IS DISTINCT FROM ARRAY['swipe_outcome:apply_swipe_outcome'] THEN
    RAISE EXCEPTION 'Unexpected swipe triggers: %', installed;
  END IF;
END $$;

CREATE SCHEMA IF NOT EXISTS othrhalff_internal;
REVOKE ALL ON SCHEMA othrhalff_internal FROM PUBLIC, anon, authenticated;

-- Only this trigger needs to read the other student's swipe and write both alerts.
CREATE OR REPLACE FUNCTION othrhalff_internal.apply_swipe_outcome()
RETURNS trigger LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  first_id uuid := least(NEW.liker_id, NEW.target_id);
  second_id uuid := greatest(NEW.liker_id, NEW.target_id);
BEGIN
  IF (auth.uid() IS NULL OR auth.uid() <> NEW.liker_id)
     AND auth.role() IS DISTINCT FROM 'service_role' THEN
    RAISE EXCEPTION 'Invalid swipe owner' USING ERRCODE = '42501';
  END IF;
  IF NEW.liker_id IS NULL OR NEW.target_id IS NULL OR first_id = second_id THEN
    RAISE EXCEPTION 'Invalid swipe pair' USING ERRCODE = '23514';
  END IF;
  IF TG_OP = 'UPDATE' AND (OLD.liker_id, OLD.target_id) IS DISTINCT FROM
                         (NEW.liker_id, NEW.target_id) THEN
    RAISE EXCEPTION 'Cannot change swipe participants' USING ERRCODE = '23514';
  END IF;
  IF NEW.action IS NULL OR NEW.action NOT IN ('like', 'pass') THEN
    RAISE EXCEPTION 'Invalid swipe action' USING ERRCODE = '23514';
  END IF;
  IF current_setting('transaction_isolation') <> 'read committed' THEN
    RAISE EXCEPTION 'Swipe writes require READ COMMITTED';
  END IF;

  -- Both directions use the same transaction lock. Separate statements below
  -- see the first transaction's commit even if the two likes arrived together.
  PERFORM pg_advisory_xact_lock(hashtextextended(first_id::text || ':' || second_id::text, 0));
  IF NEW.action = 'pass' THEN RETURN NEW; END IF;

  IF EXISTS (SELECT FROM public.blocked_users b
              WHERE (b.blocker_id,b.blocked_id) IN ((first_id,second_id),(second_id,first_id))) THEN
    RAISE EXCEPTION 'Swipe unavailable' USING ERRCODE = '42501';
  END IF;
  IF TG_OP = 'UPDATE' AND OLD.action = 'like' THEN RETURN NEW; END IF;

  -- Preserve legacy chats in either order. All new pairs use canonical order,
  -- backed by the existing UNIQUE (user_a, user_b).
  IF EXISTS (SELECT FROM public.matches m
              WHERE (m.user_a,m.user_b) IN ((first_id,second_id),(second_id,first_id))) THEN
    RETURN NEW;
  END IF;

  IF EXISTS (SELECT FROM public.swipes s
              WHERE s.liker_id = NEW.target_id AND s.target_id = NEW.liker_id AND s.action = 'like') THEN
    INSERT INTO public.matches (user_a,user_b) VALUES (first_id,second_id)
      ON CONFLICT (user_a,user_b) DO NOTHING;
    IF FOUND THEN
      INSERT INTO public.notifications (user_id,from_user_id,type,title,message) VALUES
        (first_id,second_id,'match','It''s a match!','You both liked each other. Start chatting.'),
        (second_id,first_id,'match','It''s a match!','You both liked each other. Start chatting.');
    END IF;
  ELSE
    INSERT INTO public.notifications (user_id,from_user_id,type,title,message)
      SELECT NEW.target_id,NEW.liker_id,'like','Someone likes you!','View their profile or accept to chat.'
      WHERE NOT EXISTS (SELECT FROM public.notifications n
                         WHERE n.user_id = NEW.target_id AND n.from_user_id = NEW.liker_id
                           AND n.type = 'like' AND n.read IS NOT TRUE);
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION othrhalff_internal.apply_swipe_outcome() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS on_match_created ON public.swipes;
DROP TRIGGER IF EXISTS on_new_like ON public.swipes;
DROP TRIGGER IF EXISTS on_swipe_created ON public.swipes;
CREATE OR REPLACE TRIGGER swipe_outcome AFTER INSERT OR UPDATE ON public.swipes
  FOR EACH ROW EXECUTE FUNCTION othrhalff_internal.apply_swipe_outcome();

-- Only the already authenticated Express route may supply both IDs. Use the
-- service role's existing permissions, never elevate the SQL caller.
CREATE OR REPLACE FUNCTION public.accept_swipe_match(actor uuid, sender uuid)
RETURNS uuid LANGUAGE plpgsql SECURITY INVOKER SET search_path = ''
AS $$
DECLARE
  chat uuid;
BEGIN
  IF auth.role() IS DISTINCT FROM 'service_role' OR actor IS NULL OR sender IS NULL OR actor = sender THEN
    RAISE EXCEPTION 'Invalid actor' USING ERRCODE = '42501';
  END IF;
  IF EXISTS (SELECT FROM public.blocked_users b
              WHERE (b.blocker_id,b.blocked_id) IN ((actor,sender),(sender,actor))) THEN
    RETURN NULL;
  END IF;
  SELECT m.id INTO chat FROM public.matches m
   WHERE (m.user_a,m.user_b) IN ((actor,sender),(sender,actor))
   ORDER BY m.id LIMIT 1;
  IF FOUND THEN RETURN chat; END IF;

  -- A withdrawn like must not become a new outgoing like.
  -- Hold the reciprocal swipe until the accepting transaction completes.
  PERFORM 1 FROM public.swipes s WHERE s.liker_id = sender AND s.target_id = actor
    AND s.action = 'like' FOR SHARE;
  IF NOT FOUND THEN RETURN NULL; END IF;

  INSERT INTO public.swipes AS s (liker_id,target_id,action) VALUES (actor,sender,'like')
    ON CONFLICT (liker_id,target_id) DO UPDATE SET action = 'like'
      WHERE s.action IS DISTINCT FROM 'like';
  SELECT m.id INTO chat FROM public.matches m
   WHERE (m.user_a,m.user_b) IN ((actor,sender),(sender,actor))
   ORDER BY m.id LIMIT 1;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Match unconfirmed' USING ERRCODE = 'P0001';
  END IF;
  RETURN chat;
END $$;
REVOKE ALL ON FUNCTION public.accept_swipe_match(uuid,uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.accept_swipe_match(uuid,uuid) TO service_role;
COMMIT;
