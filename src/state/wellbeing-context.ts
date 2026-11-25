import { createContext, type Context } from "react";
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

export interface WellbeingContextValue {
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
  activeThreadId: string;
  setActiveThreadId: (id: string) => void;
  safetyOpen: boolean;
  setSafetyOpen: (open: boolean) => void;
  draftPrompt: string;
  setDraftPrompt: (prompt: string) => void;
  logCheckIn: (moodLabel: MoodLabel, moodLevel: number, energyLevel: number, note: string) => void;
  addStatement: (dimensionId: DimensionId, text: string) => void;
  updateStatement: (id: string, text: string) => void;
  confirmHypothesis: (id: string) => void;
  dismissStatement: (id: string) => void;
  updateInsightStatus: (
    id: string,
    status: "active" | "confirmed" | "dismissed",
    reason?: string,
  ) => void;
  updateInsightNote: (id: string, note: string) => void;
  toggleHabit: (id: string) => void;
  addHabit: (
    title: string,
    cue: string,
    period: RoutinePeriod,
    duration: string,
    lowCapacityFriendly: boolean,
  ) => void;
  setPace: (pace: EnergyPace) => void;
  toggleAdhdStep: (stepId: string) => void;
  addAdhdStep: (text: string, minutes: number) => void;
  setAdhdTask: (
    title: string,
    whyItFeelsHeavy: string,
    steps: { text: string; minutes: number }[],
  ) => void;
  sendCompanionMessage: (content: string, threadId?: string) => void;
  createCompanionThread: (initialPrompt?: string) => string;
  clearCompanionHistory: () => void;
  saveMessageToWellbeing: (threadId: string, messageId: string, dimensionId: DimensionId) => void;
  updateGoalStatus: (id: string, status: ProgressGoal["status"]) => void;
  addInterventionReflection: (
    practice: string,
    context: string,
    helpfulness: InterventionReflection["helpfulness"],
    note: string,
  ) => void;
  updatePreferences: (patch: Partial<UserPreferences>) => void;
  clearAiHypotheses: () => void;
  resetDemoState: () => void;
}

// Keep a stable context identity across Vite HMR reloads so mounted providers and consumers never split.
const hotContext = import.meta.hot?.data?.["wellbeingContext"] as
  | Context<WellbeingContextValue | null>
  | undefined;

export const WellbeingContext: Context<WellbeingContextValue | null> =
  hotContext ?? createContext<WellbeingContextValue | null>(null);

if (import.meta.hot) {
  import.meta.hot.dispose((data) => {
    data["wellbeingContext"] = WellbeingContext;
  });
}