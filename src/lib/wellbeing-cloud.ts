import { readCurrentConsents } from "@/lib/consent-service";
import {
  getIsoDateInTimezone,
  normalizeTimezone,
  formatRelativeDateInTimezone,
  formatClockInTimezone,
} from "@/lib/timezone";
import { supabase } from "@/integrations/supabase/client";
import type {
  AdhdTaskPlan,
  CompanionMessage,
  CompanionThread,
  ConsentRecord,
  DailyCheckIn,
  DailyHabit,
  EnergyPace,
  InterventionReflection,
  MemoryItem,
  ProgressGoal,
  UserPreferences,
  WellbeingInsight,
  WellbeingStatement,
} from "@/types/wellbeing";

export interface CloudWellbeingSnapshot {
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
  memoryItems: MemoryItem[];
  consents: ConsentRecord[];
}

export const EMPTY_ADHD_PLAN: AdhdTaskPlan = {
  id: "",
  title: "",
  whyItFeelsHeavy: "",
  steps: [],
};

export const EMPTY_PREFERENCES: UserPreferences = {
  displayName: "",
  companionStyle: "Warm & Socratic",
  checkInCadence: "Once daily",
  rememberReflections: false,
  allowAiHypotheses: false,
  pauseLearning: false,
  sensitiveTopicGuard: true,
};

export function todayIsoDate(timezone = "UTC"): string {
  return getIsoDateInTimezone(new Date(), timezone);
}
export function formatRelativeDateLabel(iso: string, timezone = "UTC"): string {
  return formatRelativeDateInTimezone(iso, timezone);
}
export function formatClockLabel(iso: string, timezone = "UTC"): string {
  return formatClockInTimezone(iso, timezone);
}

const VALID_STYLES: UserPreferences["companionStyle"][] = [
  "Warm & Socratic",
  "Concise & Practical",
  "Gentle & Grounding",
];
const VALID_CADENCES: UserPreferences["checkInCadence"][] = [
  "Morning & evening",
  "Once daily",
  "Only when I open N3:5",
];

export async function fetchCloudWellbeingSnapshot(userId: string): Promise<CloudWellbeingSnapshot> {
  const profileRes = await supabase
    .from("profiles")
    .select("display_name, timezone")
    .eq("id", userId)
    .maybeSingle();
  if (profileRes.error) throw new Error("Could not load your profile timezone.");
  const timezone = normalizeTimezone(profileRes.data?.timezone);
  const today = todayIsoDate(timezone);

  const [
    prefsRes,
    statementsRes,
    insightsRes,
    evidenceRes,
    habitsRes,
    completionsRes,
    plansRes,
    stepsRes,
    checkInsRes,
    threadsRes,
    messagesRes,
    goalsRes,
    reflectionsRes,
    memoryRes,
    consentsRes,
  ] = await Promise.all([
    supabase.from("user_preferences").select("*").eq("user_id", userId).maybeSingle(),
    supabase
      .from("wellbeing_statements")
      .select("*")
      .eq("status", "active")
      .order("updated_at", { ascending: false }),
    supabase.from("insights").select("*").order("created_at", { ascending: false }),
    supabase.from("insight_evidence").select("*"),
    supabase
      .from("habits")
      .select("*")
      .eq("archived", false)
      .order("created_at", { ascending: true }),
    supabase.from("habit_completions").select("habit_id").eq("completed_on", today),
    supabase
      .from("task_plans")
      .select("*")
      .eq("is_active", true)
      .order("updated_at", { ascending: false })
      .limit(1),
    supabase.from("task_steps").select("*").order("position", { ascending: true }),
    supabase.from("check_ins").select("*").order("logged_at", { ascending: true }).limit(60),
    supabase.from("companion_threads").select("*").order("updated_at", { ascending: false }),
    supabase.from("companion_messages").select("*").order("created_at", { ascending: true }),
    supabase.from("goals").select("*").order("created_at", { ascending: false }),
    supabase.from("intervention_reflections").select("*").order("logged_at", { ascending: false }),
    supabase
      .from("memory_items")
      .select("*")
      .eq("dismissed", false)
      .order("created_at", { ascending: false }),
    readCurrentConsents(supabase, userId),
  ]);

  const prefRow = prefsRes.data;
  const style = VALID_STYLES.includes(prefRow?.companion_style as UserPreferences["companionStyle"])
    ? (prefRow?.companion_style as UserPreferences["companionStyle"])
    : "Warm & Socratic";
  const cadence = VALID_CADENCES.includes(
    prefRow?.check_in_cadence as UserPreferences["checkInCadence"],
  )
    ? (prefRow?.check_in_cadence as UserPreferences["checkInCadence"])
    : "Once daily";

  const preferences: UserPreferences = {
    displayName: profileRes.data?.display_name ?? "",
    timezone,
    safetyRegion: prefRow?.safety_region ?? "GLOBAL",
    companionStyle: style,
    checkInCadence: cadence,
    rememberReflections: consentsRes.state.memory,
    allowAiHypotheses: consentsRes.state.insights,
    pauseLearning: prefRow?.pause_learning ?? false,
    sensitiveTopicGuard: prefRow?.sensitive_topic_guard ?? true,
  };

  const statements: WellbeingStatement[] = (statementsRes.data ?? []).map((row) => ({
    id: row.id,
    dimensionId: row.dimension_id,
    text: row.text,
    source: row.provenance === "user_confirmed" ? "confirmed" : "hypothesis",
    provenance: row.provenance_label,
    updatedAt: formatRelativeDateLabel(row.updated_at, timezone),
  }));

  const evidenceByInsight = new Map<string, string[]>();
  for (const ev of evidenceRes.data ?? []) {
    const list = evidenceByInsight.get(ev.insight_id) ?? [];
    list.push(ev.label);
    evidenceByInsight.set(ev.insight_id, list);
  }

  const insights: WellbeingInsight[] = (insightsRes.data ?? []).map((row) => {
    const item: WellbeingInsight = {
      id: row.id,
      title: row.title,
      theme: row.theme,
      summary: row.summary,
      nonCausalNote: row.non_causal_note,
      confidence: row.confidence,
      provenance: evidenceByInsight.get(row.id) ?? ["Generated from your private reflections"],
      observedSpan: row.observed_span,
      status: row.status,
      linkedTrigger: row.linked_trigger,
      linkedResponse: row.linked_response,
      helpfulAnchor: row.helpful_anchor,
    };
    if (row.user_note) item.userNote = row.user_note;
    if (row.dismiss_reason) item.dismissReason = row.dismiss_reason;
    return item;
  });

  const completedToday = new Set((completionsRes.data ?? []).map((c) => c.habit_id));
  const habits: DailyHabit[] = (habitsRes.data ?? []).map((row) => ({
    id: row.id,
    title: row.title,
    cue: row.cue,
    period: row.period,
    duration: row.duration,
    completed: completedToday.has(row.id),
    lowCapacityFriendly: row.low_capacity_friendly,
    category: row.category,
  }));

  const activePlanRow = (plansRes.data ?? [])[0];
  const adhdPlan: AdhdTaskPlan = activePlanRow
    ? {
        id: activePlanRow.id,
        title: activePlanRow.title,
        whyItFeelsHeavy: activePlanRow.why_heavy,
        steps: (stepsRes.data ?? [])
          .filter((s) => s.plan_id === activePlanRow.id)
          .map((s) => ({
            id: s.id,
            text: s.text,
            minutes: s.minutes,
            done: s.done,
          })),
      }
    : EMPTY_ADHD_PLAN;

  const checkIns: DailyCheckIn[] = (checkInsRes.data ?? []).map((row) => ({
    id: row.id,
    dateLabel: formatRelativeDateLabel(row.logged_at, timezone),
    isoDate: getIsoDateInTimezone(row.logged_at, timezone),
    moodLabel: row.mood_label,
    moodLevel: row.mood_level,
    energyLevel: row.energy_level,
    note: row.note,
  }));

  const msgsByThread = new Map<string, CompanionMessage[]>();
  for (const m of messagesRes.data ?? []) {
    const list = msgsByThread.get(m.thread_id) ?? [];
    const msg: CompanionMessage = {
      id: m.id,
      role: m.role === "user" ? "user" : "companion",
      content: m.content,
      timestamp: formatClockLabel(m.created_at, timezone),
      savedToWellbeing: m.saved_to_wellbeing,
    };
    if (m.observation_tag) msg.observationTag = m.observation_tag;
    list.push(msg);
    msgsByThread.set(m.thread_id, list);
  }

  const threads: CompanionThread[] = (threadsRes.data ?? []).map((t) => ({
    id: t.id,
    title: t.title,
    dateLabel: formatRelativeDateLabel(t.updated_at, timezone),
    topicTag: t.topic_tag,
    messages: msgsByThread.get(t.id) ?? [],
  }));

  const goals: ProgressGoal[] = (goalsRes.data ?? []).map((g) => ({
    id: g.id,
    title: g.title,
    horizon: g.horizon,
    status: g.status,
    reflection: g.reflection,
  }));

  const reflections: InterventionReflection[] = (reflectionsRes.data ?? []).map((r) => ({
    id: r.id,
    practice: r.practice,
    context: r.context,
    helpfulness: r.helpfulness,
    note: r.note,
    loggedAt: formatRelativeDateLabel(r.logged_at, timezone),
  }));

  const memoryItems: MemoryItem[] = (memoryRes.data ?? []).map((m) => ({
    id: m.id,
    content: m.content,
    dimensionId: m.dimension_id,
    origin: m.origin,
    approved: m.approved,
    approvedAt: m.approved_at,
    createdAt: m.created_at,
  }));

  const consents: ConsentRecord[] = consentsRes.rows.map((c) => ({
    id: c.id,
    consentType: c.consent_type,
    granted: c.granted,
    version: c.version,
    grantedAt: c.granted_at,
    seq: c.seq,
    source: c.source,
    reason: c.reason,
  }));

  return {
    statements,
    insights,
    habits,
    pace: prefRow?.default_pace ?? "steady",
    adhdPlan,
    checkIns,
    threads,
    goals,
    reflections,
    preferences,
    memoryItems,
    consents,
  };
}
