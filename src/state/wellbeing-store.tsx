import { useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  INITIAL_ADHD_PLAN,
  INITIAL_CHECK_INS,
  INITIAL_COMPANION_THREADS,
  INITIAL_GOALS,
  INITIAL_HABITS,
  INITIAL_INSIGHTS,
  INITIAL_PREFERENCES,
  INITIAL_REFLECTIONS,
  INITIAL_STATEMENTS,
  generateLocalCompanionReply,
} from "@/data/demo-data";
import { immediateSafetyReply } from "@/lib/safety-delivery";
import { extractFirstName } from "@/lib/greeting";
import { WellbeingContext, type WellbeingContextValue } from "@/state/wellbeing-context";
import { useAuth } from "@/state/auth-store";
import { useCloudWellbeing } from "@/state/use-cloud-wellbeing";
import type {
  AdhdTaskPlan,
  CompanionThread,
  DailyCheckIn,
  DailyHabit,
  DimensionId,
  EnergyPace,
  InterventionReflection,
  MoodLabel,
  ProgressGoal,
  RoutinePeriod,
  UserPreferences,
  WellbeingInsight,
  WellbeingStatement,
} from "@/types/wellbeing";

const STORAGE_KEY = "n35-prototype-demo-v4";

interface PersistedState {
  statements: WellbeingStatement[];
  insights: WellbeingInsight[];
  habits: DailyHabit[];
  pace: EnergyPace;
  adhdPlan: AdhdTaskPlan;
  checkIns: DailyCheckIn[];
  threads: CompanionThread[];
  goals: ProgressGoal[];
  reflections: InterventionReflection[];
  preferences: UserPreferences;
}

const DEFAULT_STATE: PersistedState = {
  statements: INITIAL_STATEMENTS,
  insights: INITIAL_INSIGHTS,
  habits: INITIAL_HABITS,
  pace: "steady",
  adhdPlan: INITIAL_ADHD_PLAN,
  checkIns: INITIAL_CHECK_INS,
  threads: INITIAL_COMPANION_THREADS,
  goals: INITIAL_GOALS,
  reflections: INITIAL_REFLECTIONS,
  preferences: INITIAL_PREFERENCES,
};

function DemoWellbeingProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [activeThreadId, setActiveThreadId] = useState<string>(
    INITIAL_COMPANION_THREADS[0]?.id ?? "thread-1",
  );
  const [safetyOpen, setSafetyOpen] = useState(false);
  const [safetyNotice, setSafetyNotice] = useState<string | null>(null);
  const [draftPrompt, setDraftPrompt] = useState("");

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedState>;
        setState((prev) => ({
          ...prev,
          ...parsed,
          preferences: { ...prev.preferences, ...(parsed.preferences ?? {}) },
        }));
      }
    } catch {
      // Ignore malformed local demo cache
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in private mode
    }
  }, [state, hydrated]);

  const value = useMemo<WellbeingContextValue>(
    () => ({
      mode: "demo",
      isLoadingCloud: false,
      ...state,
      memoryItems: [],
      consents: [],
      activeThreadId,
      setActiveThreadId,
      safetyOpen,
      safetyNotice,
      setSafetyOpen,
      draftPrompt,
      setDraftPrompt,

      logCheckIn(moodLabel, moodLevel, energyLevel, note) {
        setState((prev) => {
          const updated: DailyCheckIn = {
            id: "ci-today",
            dateLabel: "Today",
            isoDate: "2026-11-25",
            moodLabel,
            moodLevel,
            energyLevel,
            note: note.trim() || `Checked in feeling ${moodLabel.toLowerCase()}.`,
          };
          const withoutToday = prev.checkIns.filter((item) => item.dateLabel !== "Today");
          return { ...prev, checkIns: [...withoutToday, updated] };
        });
      },

      addStatement(dimensionId, text) {
        const clean = text.trim();
        if (!clean) return;
        setState((prev) => ({
          ...prev,
          statements: [
            {
              id: `st-${Date.now()}`,
              dimensionId,
              text: clean,
              source: "confirmed",
              provenance: "Added & confirmed by you · Today",
              updatedAt: "Today",
            },
            ...prev.statements,
          ],
        }));
      },

      updateStatement(id, text) {
        const clean = text.trim();
        if (!clean) return;
        setState((prev) => ({
          ...prev,
          statements: prev.statements.map((st) =>
            st.id === id
              ? {
                  ...st,
                  text: clean,
                  source: "confirmed",
                  provenance: "Edited & confirmed by you · Today",
                  updatedAt: "Today",
                }
              : st,
          ),
        }));
      },

      confirmHypothesis(id) {
        setState((prev) => ({
          ...prev,
          statements: prev.statements.map((st) =>
            st.id === id
              ? {
                  ...st,
                  source: "confirmed",
                  provenance: "Confirmed by you · Today",
                  updatedAt: "Today",
                }
              : st,
          ),
        }));
      },

      dismissStatement(id) {
        setState((prev) => ({
          ...prev,
          statements: prev.statements.filter((st) => st.id !== id),
        }));
      },

      updateInsightStatus(id, status, reason) {
        setState((prev) => ({
          ...prev,
          insights: prev.insights.map((ins) => {
            if (ins.id !== id) return ins;
            const next: WellbeingInsight = { ...ins, status };
            if (reason !== undefined) {
              next.dismissReason = reason;
            }
            return next;
          }),
        }));
      },

      updateInsightNote(id, note) {
        setState((prev) => ({
          ...prev,
          insights: prev.insights.map((ins) =>
            ins.id === id ? { ...ins, userNote: note.trim() } : ins,
          ),
        }));
      },

      toggleHabit(id) {
        setState((prev) => ({
          ...prev,
          habits: prev.habits.map((h) => (h.id === id ? { ...h, completed: !h.completed } : h)),
        }));
      },

      addHabit(title, cue, period, duration, lowCapacityFriendly) {
        const clean = title.trim();
        if (!clean) return;
        setState((prev) => ({
          ...prev,
          habits: [
            ...prev.habits,
            {
              id: `hab-${Date.now()}`,
              title: clean,
              cue: cue.trim() || "When you have a quiet pause",
              period,
              duration: duration.trim() || "5 min",
              completed: false,
              lowCapacityFriendly,
              category: "Routine",
            },
          ],
        }));
      },

      setPace(pace) {
        setState((prev) => ({ ...prev, pace }));
      },

      toggleAdhdStep(stepId) {
        setState((prev) => ({
          ...prev,
          adhdPlan: {
            ...prev.adhdPlan,
            steps: prev.adhdPlan.steps.map((s) => (s.id === stepId ? { ...s, done: !s.done } : s)),
          },
        }));
      },

      addAdhdStep(text, minutes) {
        const clean = text.trim();
        if (!clean) return;
        setState((prev) => ({
          ...prev,
          adhdPlan: {
            ...prev.adhdPlan,
            steps: [
              ...prev.adhdPlan.steps,
              { id: `step-${Date.now()}`, text: clean, minutes: Math.max(1, minutes), done: false },
            ],
          },
        }));
      },

      setAdhdTask(title, whyItFeelsHeavy, steps) {
        setState((prev) => ({
          ...prev,
          adhdPlan: {
            id: `adhd-${Date.now()}`,
            title: title.trim(),
            whyItFeelsHeavy:
              whyItFeelsHeavy.trim() || "Breaking the first wall into tiny, forgiving moves.",
            steps: steps.map((s, idx) => ({
              id: `step-${Date.now()}-${idx}`,
              text: s.text,
              minutes: s.minutes,
              done: false,
            })),
          },
        }));
      },

      sendCompanionMessage(content, targetThreadId) {
        const clean = content.trim();
        if (!clean) return;
        const threadId = targetThreadId ?? activeThreadId;
        const nowLabel = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        const immediate = immediateSafetyReply(clean, state.preferences.safetyRegion);
        if (immediate) {
          setSafetyNotice(immediate);
          setSafetyOpen(true);
        }
        const reply = immediate
          ? { content: immediate, observationTag: "Human support resources" }
          : generateLocalCompanionReply(clean, state.preferences.companionStyle);

        setState((prev) => ({
          ...prev,
          threads: prev.threads.map((thread) =>
            thread.id === threadId
              ? {
                  ...thread,
                  messages: [
                    ...thread.messages,
                    {
                      id: `msg-u-${Date.now()}`,
                      role: "user",
                      content: clean,
                      timestamp: nowLabel,
                    },
                    {
                      id: `msg-c-${Date.now() + 1}`,
                      role: "companion",
                      content: reply.content,
                      timestamp: nowLabel,
                      observationTag: reply.observationTag,
                    },
                  ],
                }
              : thread,
          ),
        }));
      },

      createCompanionThread(initialPrompt) {
        const newId = `thread-${Date.now()}`;
        const nowLabel = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        const firstName = extractFirstName(state.preferences.displayName);
        const messages: CompanionThread["messages"] = [
          {
            id: `msg-init-${Date.now()}`,
            role: "companion",
            content: firstName
              ? `Whenever you're ready, ${firstName}. What feels worth exploring quietly right now?`
              : "Whenever you're ready. What feels worth exploring quietly right now?",
            timestamp: nowLabel,
          },
        ];
        if (initialPrompt && initialPrompt.trim()) {
          const immediate = immediateSafetyReply(initialPrompt, state.preferences.safetyRegion);
          if (immediate) {
            setSafetyNotice(immediate);
            setSafetyOpen(true);
          }
          const reply = immediate
            ? { content: immediate, observationTag: "Human support resources" }
            : generateLocalCompanionReply(initialPrompt, state.preferences.companionStyle);
          messages.push(
            {
              id: `msg-u-${Date.now() + 1}`,
              role: "user",
              content: initialPrompt.trim(),
              timestamp: nowLabel,
            },
            {
              id: `msg-c-${Date.now() + 2}`,
              role: "companion",
              content: reply.content,
              timestamp: nowLabel,
              observationTag: reply.observationTag,
            },
          );
        }
        const title = initialPrompt?.trim()
          ? initialPrompt.trim().slice(0, 38) + (initialPrompt.trim().length > 38 ? "…" : "")
          : "New quiet reflection";
        const nextThread: CompanionThread = {
          id: newId,
          title,
          dateLabel: "Just now",
          topicTag: "Reflection",
          messages,
        };
        setState((prev) => ({ ...prev, threads: [nextThread, ...prev.threads] }));
        setActiveThreadId(newId);
        return newId;
      },

      clearCompanionHistory() {
        const freshId = `thread-${Date.now()}`;
        const nowLabel = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        const firstName = extractFirstName(state.preferences.displayName);
        const freshThread: CompanionThread = {
          id: freshId,
          title: "Fresh quiet reflection",
          dateLabel: "Just now",
          topicTag: "Reflection",
          messages: [
            {
              id: `msg-fresh-${Date.now()}`,
              role: "companion",
              content: firstName
                ? `Your conversation history is cleared, ${firstName}. Whenever you're ready, what feels worth exploring gently right now?`
                : "Your conversation history is cleared. Whenever you're ready, what feels worth exploring gently right now?",
              timestamp: nowLabel,
            },
          ],
        };
        setState((prev) => ({ ...prev, threads: [freshThread] }));
        setActiveThreadId(freshId);
      },

      saveMessageToWellbeing(threadId, messageId, dimensionId) {
        setState((prev) => {
          const thread = prev.threads.find((t) => t.id === threadId);
          const msg = thread?.messages.find((m) => m.id === messageId);
          if (!msg || msg.savedToWellbeing) return prev;
          const excerpt = msg.content.length > 165 ? `${msg.content.slice(0, 162)}…` : msg.content;
          return {
            ...prev,
            threads: prev.threads.map((t) =>
              t.id === threadId
                ? {
                    ...t,
                    messages: t.messages.map((m) =>
                      m.id === messageId ? { ...m, savedToWellbeing: true } : m,
                    ),
                  }
                : t,
            ),
            statements: [
              {
                id: `st-from-chat-${Date.now()}`,
                dimensionId,
                text: excerpt,
                source: "confirmed",
                provenance: "Saved by you from AI Companion · Today",
                updatedAt: "Today",
              },
              ...prev.statements,
            ],
          };
        });
      },

      updateGoalStatus(id, status) {
        setState((prev) => ({
          ...prev,
          goals: prev.goals.map((g) => (g.id === id ? { ...g, status } : g)),
        }));
      },

      addGoal(title, horizon, reflection) {
        const clean = title.trim();
        if (!clean) return;
        setState((prev) => ({
          ...prev,
          goals: [
            {
              id: `goal-${Date.now()}`,
              title: clean,
              horizon: horizon.trim() || "Ongoing",
              status: "In rhythm",
              reflection: reflection.trim(),
            },
            ...prev.goals,
          ],
        }));
      },

      addInterventionReflection(practice, context, helpfulness, note) {
        if (!practice.trim() || !note.trim()) return;
        setState((prev) => ({
          ...prev,
          reflections: [
            {
              id: `ref-${Date.now()}`,
              practice: practice.trim(),
              context: context.trim() || "Everyday check-in",
              helpfulness,
              note: note.trim(),
              loggedAt: "Today",
            },
            ...prev.reflections,
          ],
        }));
      },

      updatePreferences(patch) {
        setState((prev) => ({
          ...prev,
          preferences: { ...prev.preferences, ...patch },
        }));
      },

      addMemoryItem() {
        // Available when signed in to a private account
      },

      approveMemoryItem() {
        // Available when signed in to a private account
      },

      dismissMemoryItem() {
        // Available when signed in to a private account
      },

      clearAiHypotheses() {
        setState((prev) => ({
          ...prev,
          statements: prev.statements.filter((st) => st.source !== "hypothesis"),
        }));
      },

      resetDemoState() {
        setState(DEFAULT_STATE);
        setActiveThreadId(INITIAL_COMPANION_THREADS[0]?.id ?? "thread-1");
        try {
          window.localStorage.removeItem(STORAGE_KEY);
        } catch {
          // ignore
        }
      },
    }),
    [state, activeThreadId, safetyOpen, safetyNotice, draftPrompt],
  );

  return <WellbeingContext.Provider value={value}>{children}</WellbeingContext.Provider>;
}

function CloudWellbeingProvider({ userId, children }: { userId: string; children: ReactNode }) {
  const value = useCloudWellbeing(userId);
  return <WellbeingContext.Provider value={value}>{children}</WellbeingContext.Provider>;
}

export function WellbeingProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  if (user) {
    return <CloudWellbeingProvider userId={user.id}>{children}</CloudWellbeingProvider>;
  }
  return <DemoWellbeingProvider>{children}</DemoWellbeingProvider>;
}

export function useWellbeing() {
  const ctx = useContext(WellbeingContext);
  if (!ctx) throw new Error("useWellbeing must be used within WellbeingProvider");
  return ctx;
}
