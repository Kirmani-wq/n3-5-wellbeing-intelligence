// Explicit, self-reported wellbeing preferences; not a clinical assessment.
// No inferred condition, therapy assignment, or consent flag is accepted.
export const CONCERNS = [
  "Stress or overwhelm",
  "Worry or overthinking",
  "Anxiety or panic feelings",
  "Low motivation",
  "Confidence",
  "Sleep",
  "Relationships or loneliness",
  "Emotional recovery",
  "Managing daily responsibilities",
  "Other",
] as const;
export const RESPONSIBILITIES = [
  "Study",
  "Work",
  "Caregiving",
  "Home responsibilities",
  "Personal projects",
] as const;
export const TIME_OPTIONS = [
  "5 minutes",
  "10 minutes",
  "20 minutes",
  "It varies",
] as const;
export const SLEEP_OPTIONS = [
  "Restful",
  "Unsettled",
  "Hard to fall asleep",
  "Hard to stay asleep",
  "It varies",
] as const;
export const ENERGY_OPTIONS = ["Low", "Moderate", "High", "It varies"] as const;
export const SUPPORT_OPTIONS = [
  "Just listen",
  "Gentle encouragement",
  "A different perspective",
  "Practical next steps",
] as const;
export const ACTIVITY_OPTIONS = [
  "Talking",
  "Journaling",
  "Movement",
  "Quiet time",
  "Guided relaxation",
  "Small practical tasks",
] as const;
export const CHANNELS = ["Text", "Voice", "Both"] as const;

type Choice<T extends readonly string[]> = T[number];
export interface OnboardingAnswers {
  concerns: Choice<typeof CONCERNS>[];
  priority: Choice<typeof CONCERNS> | "";
  goal: string;
  responsibilities: Choice<typeof RESPONSIBILITIES>[];
  availableTime: Choice<typeof TIME_OPTIONS> | "";
  sleep: Choice<typeof SLEEP_OPTIONS> | "";
  energy: Choice<typeof ENERGY_OPTIONS> | "";
  windingDown: string;
  support: Choice<typeof SUPPORT_OPTIONS>[];
  helpful: Choice<typeof ACTIVITY_OPTIONS>[];
  avoid: Choice<typeof ACTIVITY_OPTIONS>[];
  channel: Choice<typeof CHANNELS> | "";
}

export const ONBOARDING_VERSION = 1;
export const MAX_ANSWER_LENGTH = 240;

export function emptyOnboardingAnswers(): OnboardingAnswers {
  return {
    concerns: [],
    priority: "",
    goal: "",
    responsibilities: [],
    availableTime: "",
    sleep: "",
    energy: "",
    windingDown: "",
    support: [],
    helpful: [],
    avoid: [],
    channel: "",
  };
}

function choices<T extends readonly string[]>(
  value: unknown,
  allowed: T,
): Choice<T>[] {
  if (
    !Array.isArray(value) ||
    value.length > allowed.length ||
    value.some((item) => typeof item !== "string" || !allowed.includes(item))
  ) {
    throw new Error("Invalid questionnaire selection.");
  }
  return [...new Set(value)] as Choice<T>[];
}

function choice<T extends readonly string[]>(
  value: unknown,
  allowed: T,
): Choice<T> | "" {
  if (value === "") return "";
  if (typeof value !== "string" || !allowed.includes(value)) {
    throw new Error("Invalid questionnaire selection.");
  }
  return value as Choice<T>;
}

function shortText(value: unknown): string {
  if (typeof value !== "string" || value.length > MAX_ANSWER_LENGTH) {
    throw new Error("Invalid questionnaire answer.");
  }
  return value.trim();
}

/** Reuse this validator at the authenticated server boundary before persistence. */
export function validateOnboardingAnswers(input: unknown): OnboardingAnswers {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new Error("Invalid questionnaire answers.");
  }
  const record = input as Record<string, unknown>;
  const empty = emptyOnboardingAnswers();
  if (Object.keys(record).some((key) => !Object.hasOwn(empty, key))) {
    throw new Error("Unexpected questionnaire field.");
  }
  const v = { ...empty, ...record };
  const concerns = choices(v.concerns, CONCERNS);
  const priority = choice(v.priority, CONCERNS);
  if (priority && !concerns.includes(priority))
    throw new Error("Priority must be a selected concern.");
  const helpful = choices(v.helpful, ACTIVITY_OPTIONS);
  const avoid = choices(v.avoid, ACTIVITY_OPTIONS);
  // A current avoidance preference takes precedence over an earlier helpful report.
  return {
    concerns,
    priority,
    goal: shortText(v.goal),
    responsibilities: choices(v.responsibilities, RESPONSIBILITIES),
    availableTime: choice(v.availableTime, TIME_OPTIONS),
    sleep: choice(v.sleep, SLEEP_OPTIONS),
    energy: choice(v.energy, ENERGY_OPTIONS),
    windingDown: shortText(v.windingDown),
    support: choices(v.support, SUPPORT_OPTIONS),
    helpful: helpful.filter((value) => !avoid.includes(value)),
    avoid,
    channel: choice(v.channel, CHANNELS),
  };
}
