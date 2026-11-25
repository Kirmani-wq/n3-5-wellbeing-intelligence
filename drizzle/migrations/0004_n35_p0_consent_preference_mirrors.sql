CREATE OR REPLACE FUNCTION public.sync_consent_preference_mirrors()
RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
  latest_grant boolean;
BEGIN
  IF NEW.consent_type IN ('memory', 'insights') THEN
    SELECT c.granted AND c.source = 'user_action' AND c.version = 'v2-opt-in'
      INTO latest_grant FROM public.consents c
      WHERE c.user_id = NEW.user_id AND c.consent_type = NEW.consent_type
      ORDER BY c.granted_at DESC, c.seq DESC LIMIT 1;
    IF NEW.consent_type = 'memory' THEN
      UPDATE public.user_preferences SET remember_reflections = COALESCE(latest_grant, false) WHERE user_id = NEW.user_id;
    ELSE
      UPDATE public.user_preferences SET allow_ai_hypotheses = COALESCE(latest_grant, false) WHERE user_id = NEW.user_id;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER consents_sync_preference_mirrors AFTER INSERT ON public.consents FOR EACH ROW EXECUTE FUNCTION public.sync_consent_preference_mirrors();