import { useCallback, useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { companionTurnFn } from "@/lib/companion.functions";
import {
  EMPTY_ADHD_PLAN,
  EMPTY_PREFERENCES,
  fetchCloudWellbeingSnapshot,
  todayIsoDate,
  type CloudWellbeingSnapshot,
} from "@/lib/wellbeing-cloud";
import type { WellbeingContextValue } from "@/state/wellbeing-context";
import type {
  DimensionId,
  EnergyPace,
  InterventionReflection,
  MoodLabel,
  ProgressGoal,
  RoutinePeriod,
  UserPreferences,
} from "@/types/wellbeing";

const EMPTY_SNAPSHOT: CloudWellbeingSnapshot = {
  statements: [],
  insights: [],
  habits: [],
  pace: "steady",
  adhdPlan: EMPTY_ADHD_PLAN,
  checkIns: [],
  threads: [],
  goals: [],
  reflections: [],
  preferences: EMPTY_PREFERENCES,
  memoryItems: [],
  consents: [],
};

export function useCloudWellbeing(userId: string): WellbeingContextValue {
  const queryClient = useQueryClient();
  const runCompanionTurn = useServerFn(companionTurnFn);
  const [activeThreadId, setActiveThreadId] = useState("");
  const [safetyOpen, setSafetyOpen] = useState(false);
  const [draftPrompt, setDraftPrompt] = useState("");

  const queryKey = useMemo(() => ["n35-wellbeing", userId] as const, [userId]);

  const { data, isLoading } = useQuery({
    queryKey,
    queryFn: () => fetchCloudWellbeingSnapshot(userId),
    staleTime: 15_000,
  });

  const snapshot = data ?? EMPTY_SNAPSHOT;

  useEffect(() => {
    if (!activeThreadId && snapshot.threads[0]?.id) {
      setActiveThreadId(snapshot.threads[0].id);
    }
  }, [activeThreadId, snapshot.threads]);

  const invalidate = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey });
  }, [queryClient, queryKey]);

  const patchCache = useCallback(
    (updater: (prev: CloudWellbeingSnapshot) => CloudWellbeingSnapshot) => {
      queryClient.setQueryData<CloudWellbeingSnapshot>(queryKey, (old) =>
        updater(old ?? EMPTY_SNAPSHOT),
      );
    },
    [queryClient, queryKey],
  );

  return useMemo<WellbeingContextValue>(
    () => ({
      mode: "cloud",
      isLoadingCloud: isLoading,
      statements: snapshot.statements,
      insights: snapshot.insights,
      habits: snapshot.habits,
      pace: snapshot.pace,
      adhdPlan: snapshot.adhdPlan,
      checkIns: snapshot.checkIns,
      threads: snapshot.threads,
      goals: snapshot.goals,
      reflections: snapshot.reflections,
      preferences: snapshot.preferences,
      memoryItems: snapshot.memoryItems,
      consents: snapshot.consents,
      activeThreadId,
      setActiveThreadId,
      safetyOpen,
      setSafetyOpen,
      draftPrompt,
      setDraftPrompt,

      logCheckIn(moodLabel: MoodLabel, moodLevel: number, energyLevel: number, note: string) {
        const cleanNote = note.trim() || `Checked in feeling ${moodLabel.toLowerCase()}.`;
        void supabase
          .from("check_ins")
          .insert({
            user_id: userId,
            mood_label: moodLabel,
            mood_level: Math.min(5, Math.max(1, Math.round(moodLevel))),
            energy_level: Math.min(5, Math.max(1, Math.round(energyLevel))),
            note: cleanNote,
          })
          .then(({ error }) => {
            if (error) toast.error("Could not save check-in.");
            invalidate();
          });
      },

      addStatement(dimensionId: DimensionId, text: string) {
        const clean = text.trim();
        if (!clean) return;
        void supabase
          .from("wellbeing_statements")
          .insert({
            user_id: userId,
            dimension_id: dimensionId,
            text: clean,
            provenance: "user_confirmed",
            provenance_label: "Added & confirmed by you",
            status: "active",
            confirmed_at: new Date().toISOString(),
          })
          .then(({ error }) => {
            if (error) toast.error("Could not save statement.");
            invalidate();
          });
      },

      updateStatement(id: string, text: string) {
        const clean = text.trim();
        if (!clean) return;
        void supabase
          .from("wellbeing_statements")
          .update({
            text: clean,
            provenance: "user_confirmed",
            provenance_label: "Edited & confirmed by you",
            confirmed_at: new Date().toISOString(),
          })
          .eq("id", id)
          .then(({ error }) => {
            if (error) toast.error("Could not update statement.");
            invalidate();
          });
      },

      confirmHypothesis(id: string) {
        void supabase
          .from("wellbeing_statements")
          .update({
            provenance: "user_confirmed",
            provenance_label: "Confirmed by you",
            confirmed_at: new Date().toISOString(),
          })
          .eq("id", id)
          .then(({ error }) => {
            if (error) toast.error("Could not confirm statement.");
            invalidate();
          });
      },

      dismissStatement(id: string) {
        patchCache((prev) => ({
          ...prev,
          statements: prev.statements.filter((s) => s.id !== id),
        }));
        void supabase
          .from("wellbeing_statements")
          .update({ status: "dismissed" })
          .eq("id", id)
          .then(({ error }) => {
            if (error) toast.error("Could not remove statement.");
            invalidate();
          });
      },

      updateInsightStatus(id: string, status: "active" | "confirmed" | "dismissed", reason?: string) {
        const payload: { status: "active" | "confirmed" | "dismissed"; dismiss_reason?: string } = {
          status,
        };
        if (reason !== undefined) payload.dismiss_reason = reason;
        void supabase
          .from("insights")
          .update(payload)
          .eq("id", id)
          .then(({ error }) => {
            if (error) toast.error("Could not update insight.");
            invalidate();
          });
      },

      updateInsightNote(id: string, note: string) {
        void supabase
          .from("insights")
          .update({ user_note: note.trim() })
          .eq("id", id)
          .then(({ error }) => {
            if (error) toast.error("Could not save your note.");
            invalidate();
          });
      },

      toggleHabit(id: string) {
        const target = snapshot.habits.find((h) => h.id === id);
        if (!target) return;
        const nextDone = !target.completed;
        patchCache((prev) => ({
          ...prev,
          habits: prev.habits.map((h) => (h.id === id ? { ...h, completed: nextDone } : h)),
        }));
        const today = todayIsoDate();
        if (nextDone) {
          void supabase
            .from("habit_completions")
            .upsert({ user_id: userId, habit_id: id, completed_on: today }, { onConflict: "habit_id,completed_on" })
            .then(({ error }) => {
              if (error) toast.error("Could not update habit.");
              invalidate();
            });
        } else {
          void supabase
            .from("habit_completions")
            .delete()
            .eq("habit_id", id)
            .eq("completed_on", today)
            .then(({ error }) => {
              if (error) toast.error("Could not update habit.");
              invalidate();
            });
        }
      },

      addHabit(
        title: string,
        cue: string,
        period: RoutinePeriod,
        duration: string,
        lowCapacityFriendly: boolean,
      ) {
        const clean = title.trim();
        if (!clean) return;
        void supabase
          .from("habits")
          .insert({
            user_id: userId,
            title: clean,
            cue: cue.trim() || "When you have a quiet pause",
            period,
            duration: duration.trim() || "5 min",
            category: "Routine",
            low_capacity_friendly: lowCapacityFriendly,
          })
          .then(({ error }) => {
            if (error) toast.error("Could not add habit.");
            invalidate();
          });
      },

      setPace(pace: EnergyPace) {
        patchCache((prev) => ({ ...prev, pace }));
        void supabase
          .from("user_preferences")
          .upsert({ user_id: userId, default_pace: pace }, { onConflict: "user_id" })
          .then(({ error }) => {
            if (error) toast.error("Could not save pacing preference.");
            invalidate();
          });
      },

      toggleAdhdStep(stepId: string) {
        const target = snapshot.adhdPlan.steps.find((s) => s.id === stepId);
        if (!target) return;
        const nextDone = !target.done;
        patchCache((prev) => ({
          ...prev,
          adhdPlan: {
            ...prev.adhdPlan,
            steps: prev.adhdPlan.steps.map((s) => (s.id === stepId ? { ...s, done: nextDone } : s)),
          },
        }));
        void supabase
          .from("task_steps")
          .update({ done: nextDone })
          .eq("id", stepId)
          .then(({ error }) => {
            if (error) toast.error("Could not update step.");
            invalidate();
          });
      },

      addAdhdStep(text: string, minutes: number) {
        const clean = text.trim();
        if (!clean) return;
        const mins = Math.min(240, Math.max(1, Math.round(minutes)));
        void (async () => {
          let planId = snapshot.adhdPlan.id;
          if (!planId) {
            const { data: created } = await supabase
              .from("task_plans")
              .insert({
                user_id: userId,
                title: "Today's gentle breakdown",
                why_heavy: "Breaking a task into small, forgiving steps.",
                is_active: true,
              })
              .select("id")
              .single();
            if (!created) return;
            planId = created.id;
          }
          const { error } = await supabase.from("task_steps").insert({
            plan_id: planId,
            user_id: userId,
            text: clean,
            minutes: mins,
            position: snapshot.adhdPlan.steps.length,
          });
          if (error) toast.error("Could not add step.");
          invalidate();
        })();
      },

      setAdhdTask(title: string, whyItFeelsHeavy: string, steps: { text: string; minutes: number }[]) {
        const cleanTitle = title.trim();
        if (!cleanTitle) return;
        void (async () => {
          await supabase.from("task_plans").update({ is_active: false }).eq("user_id", userId);
          const { data: plan, error: planErr } = await supabase
            .from("task_plans")
            .insert({
              user_id: userId,
              title: cleanTitle,
              why_heavy: whyItFeelsHeavy.trim() || "Breaking the first wall into tiny, forgiving moves.",
              is_active: true,
            })
            .select("id")
            .single();
          if (planErr || !plan) {
            toast.error("Could not save task plan.");
            return;
          }
          if (steps.length > 0) {
            await supabase.from("task_steps").insert(
              steps.map((s, idx) => ({
                plan_id: plan.id,
                user_id: userId,
                text: s.text.trim(),
                minutes: Math.min(240, Math.max(1, Math.round(s.minutes))),
                position: idx,
              })),
            );
          }
          invalidate();
        })();
      },

      sendCompanionMessage(content: string, targetThreadId?: string) {
        const clean = content.trim();
        if (!clean) return;
        const threadId = targetThreadId ?? activeThreadId;
        void runCompanionTurn({
          data: threadId ? { threadId, content: clean } : { content: clean },
        })
          .then((res) => {
            setActiveThreadId(res.threadId);
            if (res.safetyTriggered) {
              toast("Human support resources have been shared in your conversation.");
            }
            invalidate();
          })
          .catch((err) => {
            toast.error(err instanceof Error ? err.message : "Could not send reflection.");
          });
      },

      createCompanionThread(initialPrompt?: string) {
        const cleanPrompt = initialPrompt?.trim();
        if (cleanPrompt) {
          void runCompanionTurn({ data: { content: cleanPrompt } })
            .then((res) => {
              setActiveThreadId(res.threadId);
              invalidate();
            })
            .catch((err) => {
              toast.error(err instanceof Error ? err.message : "Could not start reflection.");
            });
          return activeThreadId;
        }
        void supabase
          .from("companion_threads")
          .insert({
            user_id: userId,
            title: "New quiet reflection",
            topic_tag: "Reflection",
          })
          .select("id")
          .single()
          .then(({ data: row, error }) => {
            if (error || !row) {
              toast.error("Could not create conversation.");
              return;
            }
            setActiveThreadId(row.id);
            invalidate();
          });
        return activeThreadId;
      },

      clearCompanionHistory() {
        patchCache((prev) => ({ ...prev, threads: [] }));
        setActiveThreadId("");
        void supabase
          .from("companion_threads")
          .delete()
          .eq("user_id", userId)
          .then(({ error }) => {
            if (error) toast.error("Could not clear conversation history.");
            invalidate();
          });
      },

      saveMessageToWellbeing(threadId: string, messageId: string, dimensionId: DimensionId) {
        const thread = snapshot.threads.find((t) => t.id === threadId);
        const msg = thread?.messages.find((m) => m.id === messageId);
        if (!msg || msg.savedToWellbeing) return;
        const excerpt = msg.content.length > 165 ? `${msg.content.slice(0, 162)}…` : msg.content;
        const now = new Date().toISOString();
        void Promise.all([
          supabase.from("companion_messages").update({ saved_to_wellbeing: true }).eq("id", messageId),
          supabase.from("wellbeing_statements").insert({
            user_id: userId,
            dimension_id: dimensionId,
            text: excerpt,
            provenance: "user_confirmed",
            provenance_label: "Saved by you from AI Companion",
            status: "active",
            source_message_id: messageId,
            confirmed_at: now,
          }),
          supabase.from("memory_items").insert({
            user_id: userId,
            content: excerpt,
            dimension_id: dimensionId,
            origin: "user_saved",
            approved: true,
            approved_at: now,
            source_message_id: messageId,
          }),
        ]).then(() => invalidate());
      },

      updateGoalStatus(id: string, status: ProgressGoal["status"]) {
        void supabase
          .from("goals")
          .update({ status })
          .eq("id", id)
          .then(({ error }) => {
            if (error) toast.error("Could not update goal.");
            invalidate();
          });
      },

      addGoal(title: string, horizon: string, reflection: string) {
        const clean = title.trim();
        if (!clean) return;
        void supabase
          .from("goals")
          .insert({
            user_id: userId,
            title: clean,
            horizon: horizon.trim() || "Ongoing",
            status: "In rhythm",
            reflection: reflection.trim(),
          })
          .then(({ error }) => {
            if (error) toast.error("Could not add goal.");
            invalidate();
          });
      },

      addInterventionReflection(
        practice: string,
        context: string,
        helpfulness: InterventionReflection["helpfulness"],
        note: string,
      ) {
        if (!practice.trim() || !note.trim()) return;
        void supabase
          .from("intervention_reflections")
          .insert({
            user_id: userId,
            practice: practice.trim(),
            context: context.trim() || "Everyday check-in",
            helpfulness,
            note: note.trim(),
          })
          .then(({ error }) => {
            if (error) toast.error("Could not log reflection.");
            invalidate();
          });
      },

      updatePreferences(patch: Partial<UserPreferences>) {
        patchCache((prev) => ({
          ...prev,
          preferences: { ...prev.preferences, ...patch },
        }));
        void (async () => {
          if (patch.displayName !== undefined) {
            await supabase
              .from("profiles")
              .upsert({ id: userId, display_name: patch.displayName }, { onConflict: "id" });
          }

          const prefPatch: Record<string, unknown> = { user_id: userId };
          if (patch.companionStyle !== undefined) prefPatch["companion_style"] = patch.companionStyle;
          if (patch.checkInCadence !== undefined) prefPatch["check_in_cadence"] = patch.checkInCadence;
          if (patch.rememberReflections !== undefined)
            prefPatch["remember_reflections"] = patch.rememberReflections;
          if (patch.allowAiHypotheses !== undefined)
            prefPatch["allow_ai_hypotheses"] = patch.allowAiHypotheses;
          if (patch.pauseLearning !== undefined) prefPatch["pause_learning"] = patch.pauseLearning;
          if (patch.sensitiveTopicGuard !== undefined)
            prefPatch["sensitive_topic_guard"] = patch.sensitiveTopicGuard;

          if (Object.keys(prefPatch).length > 1) {
            await supabase
              .from("user_preferences")
              .upsert(prefPatch as never, { onConflict: "user_id" });
          }

          // Record append-only consent audit trail when consent toggles change
          const consentRows: {
            user_id: string;
            consent_type: "memory" | "ai_processing" | "insights";
            granted: boolean;
            revoked_at: string | null;
          }[] = [];
          const now = new Date().toISOString();
          if (patch.rememberReflections !== undefined) {
            consentRows.push({
              user_id: userId,
              consent_type: "memory",
              granted: patch.rememberReflections,
              revoked_at: patch.rememberReflections ? null : now,
            });
          }
          if (patch.allowAiHypotheses !== undefined) {
            consentRows.push({
              user_id: userId,
              consent_type: "insights",
              granted: patch.allowAiHypotheses,
              revoked_at: patch.allowAiHypotheses ? null : now,
            });
          }
          if (patch.pauseLearning !== undefined) {
            const granted = !patch.pauseLearning;
            consentRows.push({
              user_id: userId,
              consent_type: "ai_processing",
              granted,
              revoked_at: granted ? null : now,
            });
          }
          if (consentRows.length > 0) {
            await supabase.from("consents").insert(consentRows);
          }
          invalidate();
        })();
      },

      addMemoryItem(content: string, dimensionId?: DimensionId | null) {
        const clean = content.trim();
        if (!clean) return;
        const now = new Date().toISOString();
        void supabase
          .from("memory_items")
          .insert({
            user_id: userId,
            content: clean,
            dimension_id: dimensionId ?? null,
            origin: "user_saved",
            approved: true,
            approved_at: now,
          })
          .then(({ error }) => {
            if (error) toast.error("Could not save memory item.");
            invalidate();
          });
      },

      approveMemoryItem(id: string) {
        void supabase
          .from("memory_items")
          .update({ approved: true, approved_at: new Date().toISOString() })
          .eq("id", id)
          .then(({ error }) => {
            if (error) toast.error("Could not approve memory item.");
            invalidate();
          });
      },

      dismissMemoryItem(id: string) {
        void supabase
          .from("memory_items")
          .update({ dismissed: true, approved: false })
          .eq("id", id)
          .then(({ error }) => {
            if (error) toast.error("Could not remove memory item.");
            invalidate();
          });
      },

      clearAiHypotheses() {
        void Promise.all([
          supabase
            .from("wellbeing_statements")
            .update({ status: "dismissed" })
            .eq("provenance", "ai_hypothesis"),
          supabase
            .from("memory_items")
            .update({ dismissed: true })
            .eq("origin", "ai_suggested")
            .eq("approved", false),
        ]).then(() => invalidate());
      },

      resetDemoState() {
        // Never touches real account data — Demo reset only applies in Demo mode.
      },
    }),
    [snapshot, isLoading, activeThreadId, safetyOpen, draftPrompt, userId, invalidate, patchCache, runCompanionTurn],
  );
}