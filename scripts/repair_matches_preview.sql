-- Repair only the UUID overload. Preserve its existing owner, grants and auth checks.
DO $repair$
DECLARE
  original text := pg_get_functiondef('public.get_matches_with_preview(uuid)'::regprocedure);
  fixed text;
BEGIN
  IF position('m.status' in original) = 0 THEN
    RETURN;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns
             WHERE table_schema = 'public' AND table_name = 'matches' AND column_name = 'status')
     OR position('IF auth.uid() IS NULL OR auth.uid() != current_user_id THEN' in original) = 0 THEN
    RAISE EXCEPTION 'Unexpected matches schema or authentication guard. Review before applying.';
  END IF;
  fixed := replace(original, 'AND m.status = ''matched'';', ';');
  IF position('m.status' in fixed) > 0 THEN
    RAISE EXCEPTION 'Unexpected status predicate. Review before applying.';
  END IF;
  EXECUTE fixed;
END;
$repair$;
