-- ============================================================
-- N3:5 Personal Wellbeing Intelligence — B2C Core Schema
-- Strictly B2C-scoped, user-isolated, non-diagnostic
-- ============================================================

-- Enum types
CREATE TYPE public.dimension_id AS ENUM (
  'experiences',
  'functional-impact',
  'context-triggers',
  'behavioural-patterns',
  'emotional-patterns',
  'personal-strengths',
  'intervention-response',
  'goals-preferences'
);

CREATE TYPE public.statement_provenance AS ENUM ('user_confirmed', 'ai_hypothesis');
CREATE TYPE public.statement_status AS ENUM ('active', 'dismissed');
CREATE TYPE public.insight_confidence AS ENUM ('Early observation', 'Moderate pattern', 'Consistent pattern');
CREATE TYPE public.insight_status AS ENUM ('active', 'confirmed', 'dismissed');
CREATE TYPE public.insight_theme AS ENUM ('Energy & Pacing', 'Emotional Rhythm', 'Focus & Friction', 'Recovery');
CREATE TYPE public.energy_pace AS ENUM ('full', 'steady', 'low');
CREATE TYPE public.routine_period AS ENUM ('morning', 'midday', 'evening');
CREATE TYPE public.habit_category AS ENUM ('Grounding', 'Focus', 'Regulation', 'Routine');
CREATE TYPE public.mood_label AS ENUM ('Calm', 'Reflective', 'Steady', 'Stretched', 'Drained');
CREATE TYPE public.companion_role AS ENUM ('user', 'assistant', 'system_safety');
CREATE TYPE public.goal_status AS ENUM ('In rhythm', 'Adjusting', 'Milestone reached');
CREATE TYPE public.helpfulness_level AS ENUM ('Genuinely helpful', 'Context-dependent', 'Still testing');
CREATE TYPE public.consent_type AS ENUM ('memory', 'ai_processing', 'insights', 'research_none');
CREATE TYPE public.memory_origin AS ENUM ('user_saved', 'ai_suggested');
CREATE TYPE public.safety_level AS ENUM ('none', 'concern', 'crisis');
CREATE TYPE public.data_request_type AS ENUM ('export', 'delete');
CREATE TYPE public.data_request_status AS ENUM ('pending', 'completed', 'failed');

-- Helper trigger for updated_at timestamps
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- 1. profiles (only table referencing auth.users directly; cascades to all B2C user tables)
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL DEFAULT '',
  timezone text NOT NULL DEFAULT 'Europe/London',
  onboarding_state text NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read own profile" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can delete own profile" ON public.profiles FOR DELETE TO authenticated USING (auth.uid() = id);
CREATE TRIGGER profiles_set_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 2. user_preferences
CREATE TABLE public.user_preferences (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  companion_style text NOT NULL DEFAULT 'Warm & Socratic',
  check_in_cadence text NOT NULL DEFAULT 'Once daily',
  default_pace public.energy_pace NOT NULL DEFAULT 'steady',
  remember_reflections boolean NOT NULL DEFAULT true,
  allow_ai_hypotheses boolean NOT NULL DEFAULT true,
  pause_learning boolean NOT NULL DEFAULT false,
  sensitive_topic_guard boolean NOT NULL DEFAULT true,
  voice_opt_in boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_preferences TO authenticated;
GRANT ALL ON public.user_preferences TO service_role;
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own preferences" ON public.user_preferences FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER user_preferences_set_updated_at BEFORE UPDATE ON public.user_preferences FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 3. consents (append-only audit history)
CREATE TABLE public.consents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  consent_type public.consent_type NOT NULL,
  granted boolean NOT NULL,
  version text NOT NULL DEFAULT 'v1',
  granted_at timestamptz NOT NULL DEFAULT now(),
  revoked_at timestamptz
);
CREATE INDEX consents_user_type_idx ON public.consents (user_id, consent_type, granted_at DESC);
GRANT SELECT, INSERT ON public.consents TO authenticated;
GRANT ALL ON public.consents TO service_role;
ALTER TABLE public.consents ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read own consents" ON public.consents FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can record own consents" ON public.consents FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

-- 4. wellbeing_dimensions (read-only reference data)
CREATE TABLE public.wellbeing_dimensions (
  id public.dimension_id PRIMARY KEY,
  title text NOT NULL,
  short_title text NOT NULL,
  subtitle text NOT NULL,
  guiding_prompt text NOT NULL,
  sort_order integer NOT NULL
);
GRANT SELECT ON public.wellbeing_dimensions TO authenticated, anon;
GRANT ALL ON public.wellbeing_dimensions TO service_role;
ALTER TABLE public.wellbeing_dimensions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read wellbeing dimensions" ON public.wellbeing_dimensions FOR SELECT TO authenticated, anon USING (true);

INSERT INTO public.wellbeing_dimensions (id, title, short_title, subtitle, guiding_prompt, sort_order) VALUES
  ('experiences', 'Experiences', 'Experiences', 'What life has felt like in your own words', 'What recurring moments or seasons feel most important for N3:5 to understand?', 1),
  ('functional-impact', 'Functional Impact', 'Daily Impact', 'How energy and mood shape day-to-day life', 'Where do focus, sleep, or energy shifts show up in your week?', 2),
  ('context-triggers', 'Context & Triggers', 'Context', 'Environments, rhythms, and pressure points', 'Which situations tend to drain you, and which restore steadiness?', 3),
  ('behavioural-patterns', 'Behavioural Patterns', 'Habits & Actions', 'How you respond when stretched or steady', 'What small habits or protective responses tend to repeat?', 4),
  ('emotional-patterns', 'Emotional Patterns', 'Emotions', 'Shifts in tone, pace, and inner weather', 'How do your emotions tend to move across a demanding week?', 5),
  ('personal-strengths', 'Personal Strengths', 'Strengths', 'Capacities, values, and quiet resilience', 'What qualities reliably help you regain footing?', 6),
  ('intervention-response', 'Intervention Response', 'What Helps', 'Which practices genuinely work for you', 'Which small actions actually shift your state — and which do not?', 7),
  ('goals-preferences', 'Goals & Preferences', 'Goals', 'How you want N3:5 to support you', 'What pace, tone, and personal goals feel realistic right now?', 8);

-- 5. companion_threads
CREATE TABLE public.companion_threads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  topic_tag text NOT NULL DEFAULT 'Reflection',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX companion_threads_user_updated_idx ON public.companion_threads (user_id, updated_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.companion_threads TO authenticated;
GRANT ALL ON public.companion_threads TO service_role;
ALTER TABLE public.companion_threads ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own companion threads" ON public.companion_threads FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER companion_threads_set_updated_at BEFORE UPDATE ON public.companion_threads FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 6. companion_messages
CREATE TABLE public.companion_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  thread_id uuid NOT NULL REFERENCES public.companion_threads(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role public.companion_role NOT NULL,
  content text NOT NULL,
  observation_tag text,
  saved_to_wellbeing boolean NOT NULL DEFAULT false,
  safety_flag public.safety_level NOT NULL DEFAULT 'none',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX companion_messages_thread_created_idx ON public.companion_messages (thread_id, created_at ASC);
CREATE INDEX companion_messages_user_idx ON public.companion_messages (user_id, created_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.companion_messages TO authenticated;
GRANT ALL ON public.companion_messages TO service_role;
ALTER TABLE public.companion_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own companion messages" ON public.companion_messages FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 7. wellbeing_statements
CREATE TABLE public.wellbeing_statements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  dimension_id public.dimension_id NOT NULL REFERENCES public.wellbeing_dimensions(id),
  text text NOT NULL,
  provenance public.statement_provenance NOT NULL DEFAULT 'user_confirmed',
  provenance_label text NOT NULL DEFAULT 'Added directly by you',
  status public.statement_status NOT NULL DEFAULT 'active',
  source_message_id uuid REFERENCES public.companion_messages(id) ON DELETE SET NULL,
  confirmed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX wellbeing_statements_user_dim_idx ON public.wellbeing_statements (user_id, dimension_id, status);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.wellbeing_statements TO authenticated;
GRANT ALL ON public.wellbeing_statements TO service_role;
ALTER TABLE public.wellbeing_statements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own wellbeing statements" ON public.wellbeing_statements FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER wellbeing_statements_set_updated_at BEFORE UPDATE ON public.wellbeing_statements FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 8. insights (server-created AI hypotheses; users can only confirm/annotate/dismiss their own)
CREATE TABLE public.insights (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  theme public.insight_theme NOT NULL DEFAULT 'Energy & Pacing',
  summary text NOT NULL,
  non_causal_note text NOT NULL DEFAULT 'A tentative pattern from your reflections — not a diagnosis or causal claim.',
  confidence public.insight_confidence NOT NULL DEFAULT 'Early observation',
  observed_span text NOT NULL DEFAULT 'Recent reflections',
  status public.insight_status NOT NULL DEFAULT 'active',
  user_note text,
  dismiss_reason text,
  linked_trigger text NOT NULL DEFAULT '',
  linked_response text NOT NULL DEFAULT '',
  helpful_anchor text NOT NULL DEFAULT '',
  provenance public.statement_provenance NOT NULL DEFAULT 'ai_hypothesis' CHECK (provenance = 'ai_hypothesis'),
  model_version text NOT NULL DEFAULT 'stub-v1',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX insights_user_status_idx ON public.insights (user_id, status, created_at DESC);
GRANT SELECT, UPDATE ON public.insights TO authenticated;
GRANT ALL ON public.insights TO service_role;
ALTER TABLE public.insights ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read own insights" ON public.insights FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can update own insight feedback" ON public.insights FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER insights_set_updated_at BEFORE UPDATE ON public.insights FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Protect server-generated insight fields from client modification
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
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER insights_guard_user_update BEFORE UPDATE ON public.insights FOR EACH ROW EXECUTE FUNCTION public.guard_insight_user_update();

-- 9. insight_evidence (server-created evidence pointers)
CREATE TABLE public.insight_evidence (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  insight_id uuid NOT NULL REFERENCES public.insights(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  source_type text NOT NULL,
  source_id uuid,
  label text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX insight_evidence_insight_idx ON public.insight_evidence (insight_id);
GRANT SELECT ON public.insight_evidence TO authenticated;
GRANT ALL ON public.insight_evidence TO service_role;
ALTER TABLE public.insight_evidence ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read own insight evidence" ON public.insight_evidence FOR SELECT TO authenticated USING (auth.uid() = user_id);

-- 10. check_ins
CREATE TABLE public.check_ins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  mood_label public.mood_label NOT NULL,
  mood_level smallint NOT NULL CHECK (mood_level BETWEEN 1 AND 5),
  energy_level smallint NOT NULL CHECK (energy_level BETWEEN 1 AND 5),
  note text NOT NULL DEFAULT '',
  logged_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX check_ins_user_logged_idx ON public.check_ins (user_id, logged_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.check_ins TO authenticated;
GRANT ALL ON public.check_ins TO service_role;
ALTER TABLE public.check_ins ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own check-ins" ON public.check_ins FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 11. habits
CREATE TABLE public.habits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  cue text NOT NULL DEFAULT '',
  period public.routine_period NOT NULL DEFAULT 'morning',
  duration text NOT NULL DEFAULT '5 min',
  category public.habit_category NOT NULL DEFAULT 'Routine',
  low_capacity_friendly boolean NOT NULL DEFAULT true,
  archived boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX habits_user_archived_idx ON public.habits (user_id, archived, created_at ASC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.habits TO authenticated;
GRANT ALL ON public.habits TO service_role;
ALTER TABLE public.habits ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own habits" ON public.habits FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 12. habit_completions
CREATE TABLE public.habit_completions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  habit_id uuid NOT NULL REFERENCES public.habits(id) ON DELETE CASCADE,
  completed_on date NOT NULL DEFAULT current_date,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (habit_id, completed_on)
);
CREATE INDEX habit_completions_user_date_idx ON public.habit_completions (user_id, completed_on DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.habit_completions TO authenticated;
GRANT ALL ON public.habit_completions TO service_role;
ALTER TABLE public.habit_completions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own habit completions" ON public.habit_completions FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 13. task_plans (ADHD-friendly task breakdown)
CREATE TABLE public.task_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  why_heavy text NOT NULL DEFAULT '',
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX task_plans_user_active_idx ON public.task_plans (user_id, is_active, updated_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.task_plans TO authenticated;
GRANT ALL ON public.task_plans TO service_role;
ALTER TABLE public.task_plans ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own task plans" ON public.task_plans FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER task_plans_set_updated_at BEFORE UPDATE ON public.task_plans FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 14. task_steps
CREATE TABLE public.task_steps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id uuid NOT NULL REFERENCES public.task_plans(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  text text NOT NULL,
  minutes integer NOT NULL DEFAULT 5 CHECK (minutes > 0 AND minutes <= 240),
  done boolean NOT NULL DEFAULT false,
  position integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX task_steps_plan_pos_idx ON public.task_steps (plan_id, position ASC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.task_steps TO authenticated;
GRANT ALL ON public.task_steps TO service_role;
ALTER TABLE public.task_steps ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own task steps" ON public.task_steps FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 15. goals
CREATE TABLE public.goals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  horizon text NOT NULL DEFAULT 'Ongoing',
  status public.goal_status NOT NULL DEFAULT 'In rhythm',
  reflection text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX goals_user_idx ON public.goals (user_id, created_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.goals TO authenticated;
GRANT ALL ON public.goals TO service_role;
ALTER TABLE public.goals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own goals" ON public.goals FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER goals_set_updated_at BEFORE UPDATE ON public.goals FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 16. intervention_reflections
CREATE TABLE public.intervention_reflections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  practice text NOT NULL,
  context text NOT NULL DEFAULT '',
  helpfulness public.helpfulness_level NOT NULL DEFAULT 'Still testing',
  note text NOT NULL DEFAULT '',
  logged_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX intervention_reflections_user_idx ON public.intervention_reflections (user_id, logged_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.intervention_reflections TO authenticated;
GRANT ALL ON public.intervention_reflections TO service_role;
ALTER TABLE public.intervention_reflections ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own intervention reflections" ON public.intervention_reflections FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 17. memory_items (explicit user-approved long-term memory)
CREATE TABLE public.memory_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  content text NOT NULL,
  dimension_id public.dimension_id REFERENCES public.wellbeing_dimensions(id),
  origin public.memory_origin NOT NULL DEFAULT 'user_saved',
  approved boolean NOT NULL DEFAULT false,
  approved_at timestamptz,
  dismissed boolean NOT NULL DEFAULT false,
  source_message_id uuid REFERENCES public.companion_messages(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX memory_items_user_approved_idx ON public.memory_items (user_id, approved, dismissed);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.memory_items TO authenticated;
GRANT ALL ON public.memory_items TO service_role;
ALTER TABLE public.memory_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own memory items" ON public.memory_items FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER memory_items_set_updated_at BEFORE UPDATE ON public.memory_items FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 18. safety_events (server-only writes; no message body copied)
CREATE TABLE public.safety_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  message_id uuid REFERENCES public.companion_messages(id) ON DELETE SET NULL,
  level public.safety_level NOT NULL,
  action_taken text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX safety_events_user_idx ON public.safety_events (user_id, created_at DESC);
GRANT SELECT ON public.safety_events TO authenticated;
GRANT ALL ON public.safety_events TO service_role;
ALTER TABLE public.safety_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read own safety events" ON public.safety_events FOR SELECT TO authenticated USING (auth.uid() = user_id);

-- 19. data_requests (export & permanent deletion tracking; server-managed writes)
CREATE TABLE public.data_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  type public.data_request_type NOT NULL,
  status public.data_request_status NOT NULL DEFAULT 'pending',
  file_path text,
  requested_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz
);
CREATE INDEX data_requests_user_idx ON public.data_requests (user_id, requested_at DESC);
GRANT SELECT ON public.data_requests TO authenticated;
GRANT ALL ON public.data_requests TO service_role;
ALTER TABLE public.data_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read own data requests" ON public.data_requests FOR SELECT TO authenticated USING (auth.uid() = user_id);

-- 20. Storage policies for private user-exports bucket
CREATE POLICY "Users can read own export files"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'user-exports' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Users can delete own export files"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'user-exports' AND (storage.foldername(name))[1] = auth.uid()::text);

-- 21. Auth signup trigger: auto-create profile, preferences, and initial consent records
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  initial_name text;
BEGIN
  initial_name := coalesce(
    nullif(trim(NEW.raw_user_meta_data->>'display_name'), ''),
    nullif(trim(NEW.raw_user_meta_data->>'full_name'), ''),
    nullif(trim(NEW.raw_user_meta_data->>'name'), ''),
    ''
  );

  INSERT INTO public.profiles (id, display_name)
  VALUES (NEW.id, initial_name)
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.user_preferences (user_id)
  VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;

  INSERT INTO public.consents (user_id, consent_type, granted, version)
  VALUES
    (NEW.id, 'memory', true, 'v1'),
    (NEW.id, 'ai_processing', true, 'v1'),
    (NEW.id, 'insights', true, 'v1'),
    (NEW.id, 'research_none', true, 'v1');

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
