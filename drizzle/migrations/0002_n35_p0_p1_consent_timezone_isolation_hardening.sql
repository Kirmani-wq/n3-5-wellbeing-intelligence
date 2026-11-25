-- ============================================================
-- N3:5 P0 & P1 Hardening Migration
-- 1) Genuine opt-in consents + audit provenance + deterministic ordering
-- 2) Validated IANA timezones with UTC fallback (remove Europe/London default)
-- 3) Optional user-selected safety region (never guessed)
-- 4) Client anti-forgery guards & child-row ownership enforcement
-- ============================================================

-- 1. Consents: deterministic ordering (seq) and provenance tracking (source, reason)
ALTER TABLE public.consents
  ADD COLUMN IF NOT EXISTS seq bigint GENERATED ALWAYS AS IDENTITY,
  ADD COLUMN IF NOT EXISTS source text NOT NULL DEFAULT 'user_action',
  ADD COLUMN IF NOT EXISTS reason text;

CREATE INDEX IF NOT EXISTS consents_user_type_seq_idx
  ON public.consents (user_id, consent_type, granted_at DESC, seq DESC);

-- Mark pre-hardening consent rows whose affirmative user provenance cannot be verified
UPDATE public.consents
SET source = 'legacy_unverified',
    reason = COALESCE(reason, 'Pre-hardening consent row; affirmative user opt-in provenance could not be verified')
WHERE source = 'user_action'
  AND version = 'v1';

-- Preserve audit history and append explicit revocation rows for any unverified granted consents
INSERT INTO public.consents (user_id, consent_type, granted, version, granted_at, revoked_at, source, reason)
SELECT latest.user_id,
       latest.consent_type,
       false,
       'v2-opt-in',
       now(),
       now(),
       'migration_revocation',
       'Automatically revoked unverified pre-opt-in consent; explicit user opt-in required'
FROM (
  SELECT DISTINCT ON (user_id, consent_type)
    user_id, consent_type, granted, source
  FROM public.consents
  ORDER BY user_id, consent_type, granted_at DESC, seq DESC
) latest
WHERE latest.granted = true
  AND latest.source <> 'user_action';

-- Switch user_preferences defaults to opt-in OFF and add optional safety_region
ALTER TABLE public.user_preferences
  ALTER COLUMN remember_reflections SET DEFAULT false,
  ALTER COLUMN allow_ai_hypotheses SET DEFAULT false,
  ADD COLUMN IF NOT EXISTS safety_region text;

-- Synchronise existing user_preferences mirrors with authoritative latest consent state
UPDATE public.user_preferences up
SET remember_reflections = COALESCE((
      SELECT c.granted
      FROM public.consents c
      WHERE c.user_id = up.user_id AND c.consent_type = 'memory'
      ORDER BY c.granted_at DESC, c.seq DESC
      LIMIT 1
    ), false),
    allow_ai_hypotheses = COALESCE((
      SELECT c.granted
      FROM public.consents c
      WHERE c.user_id = up.user_id AND c.consent_type = 'insights'
      ORDER BY c.granted_at DESC, c.seq DESC
      LIMIT 1
    ), false);

-- Prevent authenticated clients from forging non-user consent provenance
CREATE OR REPLACE FUNCTION public.guard_consent_client_insert()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF current_user = 'authenticated' THEN
    NEW.source := 'user_action';
    NEW.version := COALESCE(NULLIF(trim(NEW.version), ''), 'v2-opt-in');
  END IF;
  IF NEW.granted = false AND NEW.revoked_at IS NULL AND NEW.source <> 'signup_default' THEN
    NEW.revoked_at := now();
  ELSIF NEW.granted = true THEN
    NEW.revoked_at := NULL;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS consents_guard_client_insert ON public.consents;
CREATE TRIGGER consents_guard_client_insert
  BEFORE INSERT ON public.consents
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_consent_client_insert();

-- 2. Timezone validation & UTC fallback (remove hardcoded Europe/London default)
CREATE OR REPLACE FUNCTION public.is_valid_iana_timezone(tz text)
RETURNS boolean
LANGUAGE sql
STABLE
SET search_path = ''
AS $$
  SELECT tz IS NOT NULL
    AND length(trim(tz)) > 0
    AND (
      trim(tz) = 'UTC'
      OR trim(tz) ~ '^[A-Za-z_]+/[A-Za-z0-9_+-]+(/[A-Za-z0-9_+-]+)?$'
    )
    AND trim(tz) <> 'Factory'
    AND EXISTS (
      SELECT 1
      FROM pg_catalog.pg_timezone_names
      WHERE name = trim(tz)
    );
$$;

REVOKE ALL ON FUNCTION public.is_valid_iana_timezone(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_valid_iana_timezone(text) TO authenticated, service_role;

ALTER TABLE public.profiles
  ALTER COLUMN timezone SET DEFAULT 'UTC';

-- Migrate ONLY invalid/empty timezones to UTC; preserve valid user-selected timezones
UPDATE public.profiles
SET timezone = 'UTC'
WHERE timezone IS NULL
   OR trim(timezone) = ''
   OR NOT public.is_valid_iana_timezone(timezone);

CREATE OR REPLACE FUNCTION public.guard_profile_timezone()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF public.is_valid_iana_timezone(NEW.timezone) THEN
      NEW.timezone := trim(NEW.timezone);
    ELSE
      NEW.timezone := 'UTC';
    END IF;
  ELSIF TG_OP = 'UPDATE' AND NEW.timezone IS DISTINCT FROM OLD.timezone THEN
    IF public.is_valid_iana_timezone(NEW.timezone) THEN
      NEW.timezone := trim(NEW.timezone);
    ELSE
      RAISE EXCEPTION 'Invalid IANA timezone' USING ERRCODE = '22023';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_guard_timezone ON public.profiles;
CREATE TRIGGER profiles_guard_timezone
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_profile_timezone();

-- 3. Update auth signup trigger: validated IANA timezone (UTC fallback) + genuine opt-in OFF consents
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  initial_name text;
  raw_tz text;
  initial_tz text;
BEGIN
  initial_name := coalesce(
    nullif(trim(NEW.raw_user_meta_data->>'display_name'), ''),
    nullif(trim(NEW.raw_user_meta_data->>'full_name'), ''),
    nullif(trim(NEW.raw_user_meta_data->>'name'), ''),
    ''
  );

  raw_tz := nullif(trim(NEW.raw_user_meta_data->>'timezone'), '');
  IF public.is_valid_iana_timezone(raw_tz) THEN
    initial_tz := raw_tz;
  ELSE
    initial_tz := 'UTC';
  END IF;

  INSERT INTO public.profiles (id, display_name, timezone)
  VALUES (NEW.id, initial_name, initial_tz)
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.user_preferences (user_id, remember_reflections, allow_ai_hypotheses, pause_learning)
  VALUES (NEW.id, false, false, false)
  ON CONFLICT (user_id) DO NOTHING;

  INSERT INTO public.consents (user_id, consent_type, granted, version, revoked_at, source, reason)
  VALUES
    (NEW.id, 'memory', false, 'v2-opt-in', NULL, 'signup_default', 'Opt-in required — not granted at account creation'),
    (NEW.id, 'ai_processing', false, 'v2-opt-in', NULL, 'signup_default', 'Opt-in required — not granted at account creation'),
    (NEW.id, 'insights', false, 'v2-opt-in', NULL, 'signup_default', 'Opt-in required — not granted at account creation'),
    (NEW.id, 'research_none', false, 'v2-opt-in', NULL, 'signup_default', 'Optional research participation not opted in');

  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

-- 4. Anti-forgery & child-row ownership guards across personal tables

-- 4a. companion_messages: clients cannot forge assistant/system_safety roles or safety_flag, nor edit message content/role/safety
CREATE OR REPLACE FUNCTION public.guard_companion_message_client_write()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF current_user = 'authenticated' THEN
    IF TG_OP = 'INSERT' THEN
      IF NEW.role <> 'user' OR NEW.safety_flag <> 'none' OR NEW.observation_tag IS NOT NULL THEN
        RAISE EXCEPTION 'Clients cannot forge assistant, safety, or server-classified messages'
          USING ERRCODE = '42501';
      END IF;
    ELSIF TG_OP = 'UPDATE' THEN
      NEW.user_id := OLD.user_id;
      NEW.thread_id := OLD.thread_id;
      NEW.role := OLD.role;
      NEW.content := OLD.content;
      NEW.observation_tag := OLD.observation_tag;
      NEW.safety_flag := OLD.safety_flag;
      NEW.created_at := OLD.created_at;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS companion_messages_guard_client_write ON public.companion_messages;
CREATE TRIGGER companion_messages_guard_client_write
  BEFORE INSERT OR UPDATE ON public.companion_messages
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_companion_message_client_write();

-- 4b. wellbeing_statements: enforce source_message_id ownership & block forging ai_hypothesis
DROP POLICY IF EXISTS "Users manage own wellbeing statements" ON public.wellbeing_statements;
CREATE POLICY "Users manage own wellbeing statements"
  ON public.wellbeing_statements
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (
    auth.uid() = user_id
    AND (
      source_message_id IS NULL
      OR EXISTS (
        SELECT 1 FROM public.companion_messages m
        WHERE m.id = source_message_id AND m.user_id = auth.uid()
      )
    )
  );

CREATE OR REPLACE FUNCTION public.guard_statement_client_write()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF current_user = 'authenticated' THEN
    IF TG_OP = 'INSERT' THEN
      IF NEW.provenance <> 'user_confirmed' THEN
        RAISE EXCEPTION 'Clients cannot forge AI hypothesis statements'
          USING ERRCODE = '42501';
      END IF;
      NEW.confirmed_at := COALESCE(NEW.confirmed_at, now());
    ELSIF TG_OP = 'UPDATE' THEN
      NEW.user_id := OLD.user_id;
      IF OLD.provenance = 'user_confirmed' AND NEW.provenance = 'ai_hypothesis' THEN
        RAISE EXCEPTION 'Confirmed statements cannot be forged as AI hypotheses'
          USING ERRCODE = '42501';
      END IF;
      IF NEW.provenance = 'user_confirmed' AND NEW.confirmed_at IS NULL THEN
        NEW.confirmed_at := now();
      END IF;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS wellbeing_statements_guard_client_write ON public.wellbeing_statements;
CREATE TRIGGER wellbeing_statements_guard_client_write
  BEFORE INSERT OR UPDATE ON public.wellbeing_statements
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_statement_client_write();

-- 4c. memory_items: enforce source_message_id ownership, block forging ai_suggested, keep approval invariants consistent
DROP POLICY IF EXISTS "Users manage own memory items" ON public.memory_items;
CREATE POLICY "Users manage own memory items"
  ON public.memory_items
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (
    auth.uid() = user_id
    AND (
      source_message_id IS NULL
      OR EXISTS (
        SELECT 1 FROM public.companion_messages m
        WHERE m.id = source_message_id AND m.user_id = auth.uid()
      )
    )
  );

CREATE OR REPLACE FUNCTION public.guard_memory_item_client_write()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF current_user = 'authenticated' THEN
    IF TG_OP = 'INSERT' AND NEW.origin <> 'user_saved' THEN
      RAISE EXCEPTION 'Clients cannot forge AI-suggested memory items'
        USING ERRCODE = '42501';
    ELSIF TG_OP = 'UPDATE' THEN
      NEW.user_id := OLD.user_id;
      NEW.origin := OLD.origin;
    END IF;
  END IF;

  IF NEW.dismissed = true THEN
    NEW.approved := false;
    NEW.approved_at := NULL;
  ELSIF NEW.approved = true AND NEW.approved_at IS NULL THEN
    NEW.approved_at := now();
  ELSIF NEW.approved = false THEN
    NEW.approved_at := NULL;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS memory_items_guard_client_write ON public.memory_items;
CREATE TRIGGER memory_items_guard_client_write
  BEFORE INSERT OR UPDATE ON public.memory_items
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_memory_item_client_write();

-- 4d. insights & insight_evidence: strengthen created_at lock & parent insight ownership
CREATE OR REPLACE FUNCTION public.guard_insight_user_update()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF current_user = 'authenticated' THEN
    NEW.user_id := OLD.user_id;
    NEW.title := OLD.title;
    NEW.theme := OLD.theme;
    NEW.summary := OLD.summary;
    NEW.non_causal_note := OLD.non_causal_note;
    NEW.confidence := OLD.confidence;
    NEW.observed_span := OLD.observed_span;
    NEW.linked_trigger := OLD.linked_trigger;
    NEW.linked_response := OLD.linked_response;
    NEW.helpful_anchor := OLD.helpful_anchor;
    NEW.provenance := OLD.provenance;
    NEW.model_version := OLD.model_version;
    NEW.created_at := OLD.created_at;
  END IF;
  RETURN NEW;
END;
$$;

DROP POLICY IF EXISTS "Users can read own insight evidence" ON public.insight_evidence;
CREATE POLICY "Users can read own insight evidence"
  ON public.insight_evidence
  FOR SELECT TO authenticated
  USING (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.insights i
      WHERE i.id = insight_id AND i.user_id = auth.uid()
    )
  );
