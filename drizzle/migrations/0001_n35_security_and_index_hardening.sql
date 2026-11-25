-- 1. Restrict trigger-only SECURITY DEFINER function from direct API execution
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

-- 2. Enforce parent-row ownership on child tables via RLS WITH CHECK
DROP POLICY IF EXISTS "Users manage own companion messages" ON public.companion_messages;
CREATE POLICY "Users manage own companion messages"
  ON public.companion_messages
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.companion_threads t
      WHERE t.id = thread_id AND t.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users manage own habit completions" ON public.habit_completions;
CREATE POLICY "Users manage own habit completions"
  ON public.habit_completions
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.habits h
      WHERE h.id = habit_id AND h.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users manage own task steps" ON public.task_steps;
CREATE POLICY "Users manage own task steps"
  ON public.task_steps
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.task_plans p
      WHERE p.id = plan_id AND p.user_id = auth.uid()
    )
  );

-- 3. Add covering indexes for all foreign keys flagged by the advisor
CREATE INDEX IF NOT EXISTS insight_evidence_user_id_idx ON public.insight_evidence (user_id);
CREATE INDEX IF NOT EXISTS memory_items_dimension_id_idx ON public.memory_items (dimension_id);
CREATE INDEX IF NOT EXISTS memory_items_source_message_id_idx ON public.memory_items (source_message_id);
CREATE INDEX IF NOT EXISTS safety_events_message_id_idx ON public.safety_events (message_id);
CREATE INDEX IF NOT EXISTS task_steps_user_id_idx ON public.task_steps (user_id);
CREATE INDEX IF NOT EXISTS wellbeing_statements_dimension_id_idx ON public.wellbeing_statements (dimension_id);
CREATE INDEX IF NOT EXISTS wellbeing_statements_source_message_id_idx ON public.wellbeing_statements (source_message_id);