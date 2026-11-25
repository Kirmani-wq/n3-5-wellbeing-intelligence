export type DimensionId =
  | "experiences"
  | "functional-impact"
  | "context-triggers"
  | "behavioural-patterns"
  | "emotional-patterns"
  | "personal-strengths"
  | "intervention-response"
  | "goals-preferences";

export type StatementSource = "confirmed" | "hypothesis";

export interface WellbeingStatement {
  id: string;
  dimensionId: DimensionId;
  text: string;
  source: StatementSource;
  provenance: string;
  updatedAt: string;
  dismissed?: boolean;
}

export interface WellbeingDimensionMeta {
  id: DimensionId;
  title: string;
  shortTitle: string;
  subtitle: string;
  guidingPrompt: string;
}

export type InsightConfidence = "Early observation" | "Moderate pattern" | "Consistent pattern";
export type InsightStatus = "active" | "confirmed" | "dismissed";

export interface WellbeingInsight {
  id: string;
  title: string;
  theme: "Energy & Pacing" | "Emotional Rhythm" | "Focus & Friction" | "Recovery";
  summary: string;
  nonCausalNote: string;
  confidence: InsightConfidence;
  provenance: string[];
  observedSpan: string;
  status: InsightStatus;
  userNote?: string;
  dismissReason?: string;
  linkedTrigger: string;
  linkedResponse: string;
  helpfulAnchor: string;
}

export type EnergyPace = "full" | "steady" | "low";
export type RoutinePeriod = "morning" | "midday" | "evening";

export interface DailyHabit {
  id: string;
  title: string;
  cue: string;
  period: RoutinePeriod;
  duration: string;
  completed: boolean;
  lowCapacityFriendly: boolean;
  category: "Grounding" | "Focus" | "Regulation" | "Routine";
}

export interface AdhdTaskStep {
  id: string;
  text: string;
  minutes: number;
  done: boolean;
}

export interface AdhdTaskPlan {
  id: string;
  title: string;
  whyItFeelsHeavy: string;
  steps: AdhdTaskStep[];
}

export type ExerciseKind = "breathing" | "grounding" | "regulation" | "focus";

export interface GuidedExercise {
  id: string;
  title: string;
  kind: ExerciseKind;
  categoryLabel: string;
  duration: string;
  whenHelpful: string;
  description: string;
  steps: string[];
}

export type MoodLabel = "Calm" | "Reflective" | "Steady" | "Stretched" | "Drained";

export interface DailyCheckIn {
  id: string;
  dateLabel: string;
  isoDate: string;
  moodLabel: MoodLabel;
  moodLevel: number; // 1-5 internal plot scale, displayed qualitatively
  energyLevel: number; // 1-5 internal plot scale, displayed qualitatively
  note: string;
}

export interface CompanionMessage {
  id: string;
  role: "user" | "companion";
  content: string;
  timestamp: string;
  observationTag?: string;
  savedToWellbeing?: boolean;
}

export interface CompanionThread {
  id: string;
  title: string;
  dateLabel: string;
  topicTag: string;
  messages: CompanionMessage[];
}

export interface ProgressGoal {
  id: string;
  title: string;
  horizon: string;
  status: "In rhythm" | "Adjusting" | "Milestone reached";
  reflection: string;
}

export interface InterventionReflection {
  id: string;
  practice: string;
  context: string;
  helpfulness: "Genuinely helpful" | "Context-dependent" | "Still testing";
  note: string;
  loggedAt: string;
}

export interface UserPreferences {
  displayName: string;
  timezone?: string;
  safetyRegion?: string;
  companionStyle: "Warm & Socratic" | "Concise & Practical" | "Gentle & Grounding";
  checkInCadence: "Morning & evening" | "Once daily" | "Only when I open N3:5";
  rememberReflections: boolean;
  allowAiHypotheses: boolean;
  pauseLearning: boolean;
  sensitiveTopicGuard: boolean;
}

export interface MemoryItem {
  id: string;
  content: string;
  dimensionId: DimensionId | null;
  origin: "user_saved" | "ai_suggested";
  approved: boolean;
  approvedAt: string | null;
  createdAt: string;
}

export interface ConsentRecord {
  id: string;
  consentType: "memory" | "ai_processing" | "insights" | "research_none";
  granted: boolean;
  version: string;
  grantedAt: string;
  seq?: number;
  source?: string;
  reason?: string | null;
}
