-- Restore the original writers only after rolling back the Express handler.
-- This re-enables the old duplication behavior. No data is removed.
BEGIN;
SET LOCAL lock_timeout = '3s';
LOCK TABLE public.swipes IN SHARE ROW EXCLUSIVE MODE;
DO $$
BEGIN
  IF (SELECT count(*) FROM pg_trigger WHERE tgrelid = 'public.swipes'::regclass AND NOT tgisinternal) <> 1
     OR NOT EXISTS (SELECT FROM pg_trigger WHERE tgrelid = 'public.swipes'::regclass
       AND tgname = 'swipe_outcome' AND tgfoid = 'othrhalff_internal.apply_swipe_outcome()'::regprocedure) THEN
    RAISE EXCEPTION 'Unexpected swipe triggers. Inspect before rollback.';
  END IF;
END $$;
DROP TRIGGER swipe_outcome ON public.swipes;
CREATE TRIGGER on_match_created AFTER INSERT OR UPDATE ON public.swipes
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_match();
CREATE TRIGGER on_new_like AFTER INSERT OR UPDATE ON public.swipes
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_like();
CREATE TRIGGER on_swipe_created AFTER INSERT OR UPDATE ON public.swipes
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_swipe();
DROP FUNCTION public.accept_swipe_match(uuid,uuid);
DROP FUNCTION othrhalff_internal.apply_swipe_outcome();
COMMIT;
