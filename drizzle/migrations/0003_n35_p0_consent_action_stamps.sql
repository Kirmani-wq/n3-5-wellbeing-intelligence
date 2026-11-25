ALTER TABLE public.consents ALTER COLUMN version SET DEFAULT 'v2-opt-in';
CREATE OR REPLACE FUNCTION public.guard_consent_client_insert()
RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  IF current_user = 'authenticated' THEN
    NEW.source := 'user_action';
    NEW.version := 'v2-opt-in';
    NEW.granted_at := clock_timestamp();
    NEW.reason := CASE WHEN NEW.granted THEN 'Explicit individual opt-in' ELSE 'Explicit individual revocation' END;
    NEW.revoked_at := CASE WHEN NEW.granted THEN NULL ELSE NEW.granted_at END;
  ELSIF NEW.granted = false AND NEW.revoked_at IS NULL AND NEW.source <> 'signup_default' THEN
    NEW.revoked_at := clock_timestamp();
  ELSIF NEW.granted = true THEN
    NEW.revoked_at := NULL;
  END IF;
  RETURN NEW;
END;
$$;