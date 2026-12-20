-- Self-reported age for new accounts. Existing DOBs remain untouched.
ALTER TABLE public.profiles ADD COLUMN age smallint
  CONSTRAINT profiles_age_range CHECK (age BETWEEN 18 AND 120);

CREATE OR REPLACE FUNCTION public.get_potential_matches(user_id uuid, match_mode text, user_university text, limit_count integer DEFAULT 50, offset_count integer DEFAULT 0)
 RETURNS SETOF public.profiles
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  my_key text;
BEGIN
  -- BOLA / IDOR PROTECTION: Users may ONLY query their own potential match deck
  IF auth.uid() IS NULL OR auth.uid() != user_id THEN
    RAISE EXCEPTION 'Access Denied: You cannot query potential matches for another user.';
  END IF;

  SELECT LOWER(TRIM(COALESCE(university, '')))
    INTO my_key
  FROM public.profiles WHERE id = user_id;

  RETURN QUERY
  SELECT p.*
  FROM public.profiles p
  WHERE p.id != user_id
    AND p.university IS NOT NULL
    AND (p.age IS NOT NULL OR p.dob IS NOT NULL)
    AND p.branch IS NOT NULL
    AND p.university NOT IN ('Global', 'Unspecified', 'Other')
    AND p.branch NOT IN ('General')
    AND NOT EXISTS (
      SELECT 1 FROM public.swipes s
      WHERE s.liker_id = get_potential_matches.user_id
        AND s.target_id = p.id
    )
    AND NOT EXISTS (
      SELECT 1 FROM public.blocked_users b
      WHERE b.blocker_id = get_potential_matches.user_id AND b.blocked_id = p.id
    )
    AND NOT EXISTS (
      SELECT 1 FROM public.blocked_users b
      WHERE b.blocker_id = p.id AND b.blocked_id = get_potential_matches.user_id
    )
    AND (
      (match_mode = 'campus'
        AND LOWER(TRIM(COALESCE(p.university, ''))) = COALESCE(my_key, '~none~'))
      OR
      (match_mode = 'global'
        AND LOWER(TRIM(COALESCE(p.university, ''))) <> COALESCE(my_key, '~none~'))
    )
  ORDER BY p.updated_at DESC NULLS LAST
  LIMIT limit_count OFFSET offset_count;
END;
$function$;

CREATE OR REPLACE FUNCTION public.get_skipped_profiles(current_user_id uuid, match_mode text, user_university text, limit_count integer DEFAULT 50, offset_count integer DEFAULT 0)
 RETURNS SETOF public.profiles
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
BEGIN
  -- BOLA / IDOR PROTECTION
  IF auth.uid() IS NULL OR auth.uid() != current_user_id THEN
    RAISE EXCEPTION 'Access Denied: You cannot query skipped profiles for another user.';
  END IF;

  IF match_mode = 'campus' THEN
    RETURN QUERY
    SELECT p.*
    FROM public.profiles p
    JOIN public.swipes s ON s.target_id = p.id
    WHERE s.liker_id = current_user_id
      AND s.action = 'pass'
      AND p.university IS NOT NULL
      AND (p.age IS NOT NULL OR p.dob IS NOT NULL)
      AND p.branch IS NOT NULL
      AND p.university NOT IN ('Global', 'Unspecified', 'Other')
      AND p.branch NOT IN ('General')
      AND LOWER(TRIM(SPLIT_PART(p.university, ',', 1))) = LOWER(TRIM(SPLIT_PART(user_university, ',', 1)))
      AND NOT EXISTS (
        SELECT 1 FROM public.blocked_users b
        WHERE (b.blocker_id = current_user_id AND b.blocked_id = p.id)
           OR (b.blocker_id = p.id AND b.blocked_id = current_user_id)
      )
    ORDER BY s.created_at DESC
    LIMIT limit_count OFFSET offset_count;
  ELSE -- Global mode
    RETURN QUERY
    SELECT p.*
    FROM public.profiles p
    JOIN public.swipes s ON s.target_id = p.id
    WHERE s.liker_id = current_user_id
      AND s.action = 'pass'
      AND p.university IS NOT NULL
      AND (p.age IS NOT NULL OR p.dob IS NOT NULL)
      AND p.branch IS NOT NULL
      AND p.university NOT IN ('Global', 'Unspecified', 'Other')
      AND p.branch NOT IN ('General')
      AND LOWER(TRIM(SPLIT_PART(p.university, ',', 1))) != LOWER(TRIM(SPLIT_PART(user_university, ',', 1)))
      AND NOT EXISTS (
        SELECT 1 FROM public.blocked_users b
        WHERE (b.blocker_id = current_user_id AND b.blocked_id = p.id)
           OR (b.blocker_id = p.id AND b.blocked_id = current_user_id)
      )
    ORDER BY s.created_at DESC
    LIMIT limit_count OFFSET offset_count;
  END IF;
END;
$function$;

GRANT UPDATE (age) ON public.profiles TO authenticated;
