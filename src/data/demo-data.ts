import type {
  AdhdTaskPlan,
  CompanionThread,
  DailyCheckIn,
  DailyHabit,
  GuidedExercise,
  InterventionReflection,
  ProgressGoal,
  UserPreferences,
  WellbeingDimensionMeta,
  WellbeingInsight,
  WellbeingStatement,
} from "@/types/wellbeing";

export const WELLBEING_DIMENSIONS: WellbeingDimensionMeta[] = [
  {
    id: "experiences",
    title: "Experiences",
    shortTitle: "Experiences",
    subtitle: "What life feels like lately — textures, seasons, and lived realities.",
    guidingPrompt: "What has been taking up the most emotional space recently?",
  },
  {
    id: "functional-impact",
    title: "Functional Impact",
    shortTitle: "Functional Impact",
    subtitle: "How your energy, sleep, focus, and daily rhythm respond under load.",
    guidingPrompt: "Where do you first notice strain showing up in your day?",
  },
  {
    id: "context-triggers",
    title: "Context & Triggers",
    shortTitle: "Context & Triggers",
    subtitle: "Environments, transitions, and cues that tend to unsettle or steady you.",
    guidingPrompt: "Which transitions or settings quietly drain you faster than expected?",
  },
  {
    id: "behavioural-patterns",
    title: "Behavioural Patterns",
    shortTitle: "Behavioural",
    subtitle: "Repeatable habits, avoidance loops, and protective routines you return to.",
    guidingPrompt: "What do you tend to do automatically when a task feels ambiguous?",
  },
  {
    id: "emotional-patterns",
    title: "Emotional Patterns",
    shortTitle: "Emotional",
    subtitle: "How feelings arrive, linger, soften, or signal unmet needs.",
    guidingPrompt: "Which emotions are easiest to notice, and which arrive in disguise?",
  },
  {
    id: "personal-strengths",
    title: "Personal Strengths",
    shortTitle: "Strengths",
    subtitle: "Capacities, values, and internal anchors that reliably support you.",
    guidingPrompt: "What qualities help you recover perspective when things feel noisy?",
  },
  {
    id: "intervention-response",
    title: "Intervention Response",
    shortTitle: "What Helps",
    subtitle: "What genuinely helps you regulate or reset — and what falls flat.",
    guidingPrompt: "Which small resets actually work for you on low-energy afternoons?",
  },
  {
    id: "goals-preferences",
    title: "Goals & Preferences",
    shortTitle: "Goals & Style",
    subtitle: "What you are building toward and how you prefer N3:5 to walk beside you.",
    guidingPrompt: "What would a calmer, more sustainable week look like for you?",
  },
];

export const INITIAL_STATEMENTS: WellbeingStatement[] = [
  {
    id: "st-1",
    dimensionId: "experiences",
    text: "Navigating a demanding season of creative leadership while trying to keep evenings genuinely restorative.",
    source: "confirmed",
    provenance: "Confirmed by you · Nov 18",
    updatedAt: "Nov 18",
  },
  {
    id: "st-2",
    dimensionId: "experiences",
    text: "Quiet mornings before 9 a.m. feel like the clearest and most self-directed part of the day.",
    source: "confirmed",
    provenance: "Confirmed by you · Nov 12",
    updatedAt: "Nov 12",
  },
  {
    id: "st-3",
    dimensionId: "experiences",
    text: "Social evenings feel nourishing with one or two close friends, but draining when scheduled right after heavy meeting days.",
    source: "hypothesis",
    provenance: "AI hypothesis · From 3 recent reflections",
    updatedAt: "Nov 23",
  },
  {
    id: "st-4",
    dimensionId: "functional-impact",
    text: "When mentally overloaded, task initiation slows down before mood noticeably drops.",
    source: "confirmed",
    provenance: "Confirmed by you · Nov 20",
    updatedAt: "Nov 20",
  },
  {
    id: "st-5",
    dimensionId: "functional-impact",
    text: "Sleep latency seems longer on nights where work tabs stay open past 8 p.m.",
    source: "hypothesis",
    provenance: "AI hypothesis · From 4 check-in notes",
    updatedAt: "Nov 24",
  },
  {
    id: "st-6",
    dimensionId: "context-triggers",
    text: "Back-to-back video calls without a ten-minute physical transition reliably create afternoon fog.",
    source: "confirmed",
    provenance: "Confirmed by you · Nov 14",
    updatedAt: "Nov 14",
  },
  {
    id: "st-7",
    dimensionId: "context-triggers",
    text: "Open-ended tasks with unclear definitions of 'done' appear to trigger hesitation more than hard deadlines.",
    source: "hypothesis",
    provenance: "AI hypothesis · From Companion thread Nov 21",
    updatedAt: "Nov 22",
  },
  {
    id: "st-8",
    dimensionId: "behavioural-patterns",
    text: "Often shifts into tidying or inbox-clearing as a soft buffer before starting emotionally loaded writing.",
    source: "confirmed",
    provenance: "Confirmed by you · Nov 19",
    updatedAt: "Nov 19",
  },
  {
    id: "st-9",
    dimensionId: "behavioural-patterns",
    text: "Tends to over-commit on high-energy Tuesdays, leaving Thursday afternoons stretched thin.",
    source: "hypothesis",
    provenance: "AI hypothesis · Observed across 2 weeks",
    updatedAt: "Nov 24",
  },
  {
    id: "st-10",
    dimensionId: "emotional-patterns",
    text: "Irritability in the late afternoon is frequently an early signal of sensory fatigue rather than frustration with people.",
    source: "confirmed",
    provenance: "Confirmed by you · Nov 16",
    updatedAt: "Nov 16",
  },
  {
    id: "st-11",
    dimensionId: "emotional-patterns",
    text: "Naming an expectation out loud reduces anticipatory tension faster than trying to talk yourself out of it.",
    source: "hypothesis",
    provenance: "AI hypothesis · From Companion reflection",
    updatedAt: "Nov 23",
  },
  {
    id: "st-12",
    dimensionId: "personal-strengths",
    text: "Strong self-awareness and willingness to notice patterns with curiosity rather than self-criticism.",
    source: "confirmed",
    provenance: "Confirmed by you · Nov 10",
    updatedAt: "Nov 10",
  },
  {
    id: "st-13",
    dimensionId: "personal-strengths",
    text: "Steady empathy and creative clarity when given protected quiet blocks.",
    source: "confirmed",
    provenance: "Confirmed by you · Nov 15",
    updatedAt: "Nov 15",
  },
  {
    id: "st-14",
    dimensionId: "intervention-response",
    text: "A 10-minute walk without podcasts resets afternoon mental noise more reliably than seated meditation.",
    source: "confirmed",
    provenance: "Confirmed by you · Nov 21",
    updatedAt: "Nov 21",
  },
  {
    id: "st-15",
    dimensionId: "intervention-response",
    text: "Breaking a stuck task into a single 3-minute starting step lowers resistance better than full day schedules.",
    source: "confirmed",
    provenance: "Confirmed by you · Nov 22",
    updatedAt: "Nov 22",
  },
  {
    id: "st-16",
    dimensionId: "intervention-response",
    text: "Generic cheerleading or rigid streak counters tend to create quiet pressure rather than motivation.",
    source: "hypothesis",
    provenance: "AI hypothesis · From onboarding & feedback",
    updatedAt: "Nov 17",
  },
  {
    id: "st-17",
    dimensionId: "goals-preferences",
    text: "Build a steadier 3 p.m. transition ritual so work energy stops spilling into dinner.",
    source: "confirmed",
    provenance: "Confirmed by you · Nov 11",
    updatedAt: "Nov 11",
  },
  {
    id: "st-18",
    dimensionId: "goals-preferences",
    text: "Prefer thoughtful, candid questions over automatic reassurance — gently challenge assumptions when helpful.",
    source: "confirmed",
    provenance: "Confirmed by you · Nov 09",
    updatedAt: "Nov 09",
  },
];

export const INITIAL_INSIGHTS: WellbeingInsight[] = [
  {
    id: "ins-1",
    title: "Unbuffered afternoons often co-occur with evening mental restlessness",
    theme: "Energy & Pacing",
    summary:
      "Across four recent demo check-ins, days with three or more consecutive afternoon meetings were followed by feeling 'wired yet tired' at night — even when total hours worked stayed the same.",
    nonCausalNote:
      "Observed association in demo notes, not a proven cause. Worth testing with a short decompression buffer.",
    confidence: "Consistent pattern",
    provenance: ["4 mood check-ins", "Companion · Nov 21", "Context & Triggers"],
    observedSpan: "Past 14 days (demo)",
    status: "active",
    linkedTrigger: "Back-to-back calls past 2 p.m.",
    linkedResponse: "Evening screen drift & slower wind-down",
    helpfulAnchor: "10-min phone-free walk at 4:30 p.m.",
  },
  {
    id: "ins-2",
    title: "Ambiguous tasks seem to trigger delay more than workload volume",
    theme: "Focus & Friction",
    summary:
      "Your reflections suggest that procrastination rarely shows up on clear, bounded tasks. Instead, friction spikes when the first step is undefined or emotionally loaded.",
    nonCausalNote:
      "Working hypothesis based on two Companion reflections. You can refine or dismiss this anytime.",
    confidence: "Moderate pattern",
    provenance: ["Companion · Nov 21", "Behavioural Patterns", "ADHD Breakdown log"],
    observedSpan: "Past 10 days (demo)",
    status: "active",
    linkedTrigger: "Open-ended strategic document",
    linkedResponse: "Switching to low-priority inbox cleanup",
    helpfulAnchor: "3-minute micro-step: write 3 rough bullets",
  },
  {
    id: "ins-3",
    title: "Brief outdoor daylight before 10 a.m. aligns with steadier midday clarity",
    theme: "Recovery",
    summary:
      "On demo mornings when you stepped outside with coffee for five minutes, your midday check-ins more often described feeling 'Steady' or 'Calm' rather than 'Stretched'.",
    nonCausalNote:
      "Gentle pattern noted alongside lighter morning calendars — both factors may contribute.",
    confidence: "Moderate pattern",
    provenance: ["6 morning check-ins", "Daily Habits log"],
    observedSpan: "Past 21 days (demo)",
    status: "confirmed",
    linkedTrigger: "Immediate laptop opening after waking",
    linkedResponse: "Early reactive urgency",
    helpfulAnchor: "5 minutes of natural light before notifications",
  },
  {
    id: "ins-4",
    title: "Late-day irritability may be an early cue of sensory depletion",
    theme: "Emotional Rhythm",
    summary:
      "Several evening entries mention feeling sharp or impatient right after noisy environments or continuous notifications, softening quickly after fifteen minutes of quiet.",
    nonCausalNote:
      "Tentative reflection to check against your lived experience — not a clinical interpretation.",
    confidence: "Early observation",
    provenance: ["Emotional Patterns", "Companion · Nov 19"],
    observedSpan: "Past 7 days (demo)",
    status: "active",
    linkedTrigger: "Sustained noise & rapid context switching",
    linkedResponse: "Short fuse & desire to withdraw",
    helpfulAnchor: "Low-stimulation pause + 4-4-6 exhale breath",
  },
];

export const INITIAL_HABITS: DailyHabit[] = [
  {
    id: "hab-1",
    title: "5 minutes of morning daylight before checking messages",
    cue: "Right after pouring tea or coffee",
    period: "morning",
    duration: "5 min",
    completed: true,
    lowCapacityFriendly: true,
    category: "Routine",
  },
  {
    id: "hab-2",
    title: "Name one realistic anchor priority for today",
    cue: "Before opening calendar",
    period: "morning",
    duration: "3 min",
    completed: true,
    lowCapacityFriendly: true,
    category: "Focus",
  },
  {
    id: "hab-3",
    title: "Unplugged 10-minute walk between afternoon blocks",
    cue: "After the 2 p.m. wrap-up",
    period: "midday",
    duration: "10 min",
    completed: false,
    lowCapacityFriendly: false,
    category: "Regulation",
  },
  {
    id: "hab-4",
    title: "Three slow 4-4-6 exhales before switching tasks",
    cue: "When noticing shoulder tension",
    period: "midday",
    duration: "2 min",
    completed: false,
    lowCapacityFriendly: true,
    category: "Grounding",
  },
  {
    id: "hab-5",
    title: "Close open work tabs & jot tomorrow's first tiny step",
    cue: "At 6:00 p.m. shutdown boundary",
    period: "evening",
    duration: "4 min",
    completed: false,
    lowCapacityFriendly: true,
    category: "Routine",
  },
];

export const INITIAL_ADHD_PLAN: AdhdTaskPlan = {
  id: "adhd-1",
  title: "Draft Q1 studio roadmap memo",
  whyItFeelsHeavy: "Feels vague and high-stakes, so starting feels like climbing a wall.",
  steps: [
    { id: "step-1", text: "Open a blank doc and title it 'Rough Notes — Not Final'", minutes: 1, done: true },
    { id: "step-2", text: "List 3 bullet points you already know without editing phrasing", minutes: 3, done: false },
    { id: "step-3", text: "Mark one question you need input on from a colleague", minutes: 2, done: false },
    { id: "step-4", text: "Step away for water before deciding whether to keep going", minutes: 2, done: false },
  ],
};

export const GUIDED_EXERCISES: GuidedExercise[] = [
  {
    id: "ex-breathing",
    title: "4-7-8 Breathing",
    kind: "breathing",
    categoryLabel: "Breathing",
    duration: "1–3 min",
    whenHelpful: "When your mind feels brisk or shoulders sit high",
    description:
      "Calm your mind in just 1 minute with a slow, unhurried exhale that gently signals settling.",
    steps: [
      "Inhale calmly through the nose for 4 counts.",
      "Rest gently at the top without clenching.",
      "Exhale softly through parted lips for an unhurried longer count.",
      "Repeat for four unhurried rounds.",
    ],
  },
  {
    id: "ex-grounding",
    title: "5-4-3-2-1 Sensory Anchoring",
    kind: "grounding",
    categoryLabel: "Grounding",
    duration: "3 min",
    whenHelpful: "When thoughts loop ahead or you feel disconnected from the room",
    description:
      "Quietly brings attention back to physical reality one sense at a time, at your own pace.",
    steps: [
      "Notice 5 visual details in the room — light, shadow, or texture.",
      "Feel 4 physical points of contact — chair, feet, fabric, temperature.",
      "Listen for 3 distinct background sounds without judging them.",
      "Notice 2 subtle scents or the quality of air as you breathe.",
      "Name 1 small, concrete thing you can do in the next five minutes.",
    ],
  },
  {
    id: "ex-regulation",
    title: "Name the Signal, Lower the Demand",
    kind: "regulation",
    categoryLabel: "Emotional Regulation",
    duration: "4 min",
    whenHelpful: "When irritability or overwhelm arrives mid-afternoon",
    description:
      "A three-step cognitive check-in that separates physical depletion from self-judgment.",
    steps: [
      "Check the basics: water, food, noise level, and screen duration.",
      "Name the feeling accurately in one word ('overstimulated', 'rushed', 'unsure').",
      "Choose one non-essential thing you can move to tomorrow without guilt.",
    ],
  },
  {
    id: "ex-focus",
    title: "Gentle 15-Minute Focus Container",
    kind: "focus",
    categoryLabel: "Focus Session",
    duration: "15 min",
    whenHelpful: "When starting feels heavier than the task itself",
    description:
      "A single low-pressure 15-minute container with permission to stop as soon as the chime finishes.",
    steps: [
      "Pick one tiny starting edge of the task — not the finished deliverable.",
      "Silence non-urgent notifications for 15 minutes only.",
      "Work imperfectly until the timer ends, then decide whether to stop or continue.",
    ],
  },
];

export const INITIAL_CHECK_INS: DailyCheckIn[] = [
  { id: "ci-1", dateLabel: "Nov 12", isoDate: "2026-11-12", moodLabel: "Steady", moodLevel: 3.6, energyLevel: 3.4, note: "Clear morning, busy late afternoon." },
  { id: "ci-2", dateLabel: "Nov 13", isoDate: "2026-11-13", moodLabel: "Stretched", moodLevel: 2.9, energyLevel: 2.6, note: "Four consecutive calls after lunch." },
  { id: "ci-3", dateLabel: "Nov 14", isoDate: "2026-11-14", moodLabel: "Reflective", moodLevel: 3.4, energyLevel: 3.2, note: "Longer walk helped clear the fog." },
  { id: "ci-4", dateLabel: "Nov 15", isoDate: "2026-11-15", moodLabel: "Calm", moodLevel: 4.3, energyLevel: 4.0, note: "Slow Sunday breakfast and reading." },
  { id: "ci-5", dateLabel: "Nov 16", isoDate: "2026-11-16", moodLabel: "Calm", moodLevel: 4.1, energyLevel: 3.9, note: "Protected morning writing block." },
  { id: "ci-6", dateLabel: "Nov 17", isoDate: "2026-11-17", moodLabel: "Steady", moodLevel: 3.8, energyLevel: 4.1, note: "High momentum, remembered lunch break." },
  { id: "ci-7", dateLabel: "Nov 18", isoDate: "2026-11-18", moodLabel: "Stretched", moodLevel: 3.0, energyLevel: 2.8, note: "Over-committed after Tuesday's energy." },
  { id: "ci-8", dateLabel: "Nov 19", isoDate: "2026-11-19", moodLabel: "Drained", moodLevel: 2.5, energyLevel: 2.3, note: "Sensory fatigue by 5 p.m., needed quiet." },
  { id: "ci-9", dateLabel: "Nov 20", isoDate: "2026-11-20", moodLabel: "Reflective", moodLevel: 3.5, energyLevel: 3.3, note: "Used 3-minute step trick to start memo." },
  { id: "ci-10", dateLabel: "Nov 21", isoDate: "2026-11-21", moodLabel: "Calm", moodLevel: 4.2, energyLevel: 3.8, note: "No phone before 8:30 a.m." },
  { id: "ci-11", dateLabel: "Nov 22", isoDate: "2026-11-22", moodLabel: "Calm", moodLevel: 4.4, energyLevel: 4.2, note: "Restorative morning at the botanical garden." },
  { id: "ci-12", dateLabel: "Nov 23", isoDate: "2026-11-23", moodLabel: "Steady", moodLevel: 3.9, energyLevel: 3.7, note: "Steady pace with an afternoon walk." },
  { id: "ci-13", dateLabel: "Nov 24", isoDate: "2026-11-24", moodLabel: "Reflective", moodLevel: 3.7, energyLevel: 3.4, note: "Noticed tension early and closed tabs at 6." },
  { id: "ci-14", dateLabel: "Today", isoDate: "2026-11-25", moodLabel: "Steady", moodLevel: 4.0, energyLevel: 3.7, note: "Quiet start with daylight and tea." },
];

export const INITIAL_COMPANION_THREADS: CompanionThread[] = [
  {
    id: "thread-1",
    title: "Feeling overwhelmed…",
    dateLabel: "Today · 10:24 AM",
    topicTag: "Focus & Pacing",
    messages: [
      {
        id: "m-1",
        role: "companion",
        content:
          "I understand you've been feeling stretched this week. Before we jump to fixes, would you like to explore what's been contributing most to that weight, or start with a brief calming reset?",
        timestamp: "10:24 AM",
      },
      {
        id: "m-2",
        role: "user",
        content:
          "I have a quiet morning, which I'm grateful for, but I keep putting off the Q1 roadmap memo. Every time I think about opening it, I suddenly decide my desk needs organizing.",
        timestamp: "10:25 AM",
      },
      {
        id: "m-3",
        role: "companion",
        content:
          "That shift toward tidying sounds familiar from your notes last week — it often seems to show up as a soft buffer rather than simple avoidance. Before we jump to productivity fixes: is it the size of the memo that feels heavy, or uncertainty about what a 'good enough' first draft looks like?",
        timestamp: "10:26 AM",
        observationTag: "Gentle hypothesis · Connected to Behavioural Patterns",
      },
    ],
  },
  {
    id: "thread-2",
    title: "Sleep and afternoon focus",
    dateLabel: "Yesterday",
    topicTag: "Recovery",
    messages: [
      {
        id: "m-4",
        role: "user",
        content:
          "I feel guilty saying no to late-afternoon catch-ups, even though I know I'm barely listening by 4:30.",
        timestamp: "5:12 PM",
      },
      {
        id: "m-5",
        role: "companion",
        content:
          "It makes sense that declining feels uncomfortable if responsiveness is one of your core values. At the same time, attending while depleted may not serve either you or the other person well. What would a warm, honest alternative sound like — such as offering a 10 a.m. slot tomorrow instead?",
        timestamp: "5:13 PM",
        observationTag: "Values check · Not blindly agreeing",
      },
    ],
  },
  {
    id: "thread-3",
    title: "Daily habit check-in",
    dateLabel: "Nov 20",
    topicTag: "Routines",
    messages: [
      {
        id: "m-6",
        role: "user",
        content:
          "Keeping screens closed for the first 20 minutes felt much easier once I left my phone in the hallway.",
        timestamp: "8:15 AM",
      },
      {
        id: "m-7",
        role: "companion",
        content:
          "Changing the environment often takes far less effort than relying on willpower. Would you like to keep that hallway anchor in your My Wellbeing profile under Intervention Response?",
        timestamp: "8:16 AM",
        observationTag: "Intervention reflection · Demo",
      },
    ],
  },
];

export const INITIAL_GOALS: ProgressGoal[] = [
  {
    id: "goal-1",
    title: "Protect a 10-minute afternoon decompression buffer",
    horizon: "Ongoing rhythm",
    status: "In rhythm",
    reflection: "Worked on 4 of the last 6 workdays; evenings felt less rushed on those days.",
  },
  {
    id: "goal-2",
    title: "Notice ambiguity early and start with a 3-minute rough draft",
    horizon: "This month",
    status: "Adjusting",
    reflection: "Still catching myself tidying first, though I notice it sooner without self-criticism.",
  },
  {
    id: "goal-3",
    title: "Keep screens closed for the first 20 minutes after waking",
    horizon: "Established anchor",
    status: "Milestone reached",
    reflection: "Now feels natural most mornings and sets a calmer tone before 9 a.m.",
  },
];

export const INITIAL_REFLECTIONS: InterventionReflection[] = [
  {
    id: "ref-1",
    practice: "10-minute phone-free walk",
    context: "After back-to-back afternoon meetings",
    helpfulness: "Genuinely helpful",
    note: "Reliably drops mental static faster than scrolling or making another coffee.",
    loggedAt: "Nov 23",
  },
  {
    id: "ref-2",
    practice: "3-minute micro-step task breakdown",
    context: "When avoiding open-ended writing",
    helpfulness: "Genuinely helpful",
    note: "Naming the document 'Rough Notes' lowers perfectionism immediately.",
    loggedAt: "Nov 20",
  },
  {
    id: "ref-3",
    practice: "4-4-6 Softening Breath",
    context: "Before difficult conversations",
    helpfulness: "Context-dependent",
    note: "Helpful when seated quietly; less effective if I'm already walking between rooms.",
    loggedAt: "Nov 18",
  },
];

export const INITIAL_PREFERENCES: UserPreferences = {
  displayName: "Alex",
  companionStyle: "Warm & Socratic",
  checkInCadence: "Morning & evening",
  rememberReflections: true,
  allowAiHypotheses: true,
  pauseLearning: false,
  sensitiveTopicGuard: true,
};

export const REFLECTION_PROMPT_CHIPS = [
  "Help me understand this feeling",
  "Show me patterns",
  "Suggest a calming exercise",
];

export function generateLocalCompanionReply(
  input: string,
  style: UserPreferences["companionStyle"],
): { content: string; observationTag: string } {
  const lower = input.toLowerCase();
  const tonePrefix =
    style === "Concise & Practical"
      ? "Let's keep this grounded and concrete. "
      : style === "Gentle & Grounding"
        ? "Take a breath first — there's no rush to solve all of this at once. "
        : "";

  if (lower.includes("procrastin") || lower.includes("avoid") || lower.includes("unclear") || lower.includes("memo")) {
    return {
      content: `${tonePrefix}When hesitation keeps returning, it's worth asking whether this is a motivation gap or an ambiguity problem. What is the single smallest piece of this task that would feel mildly uncomfortable yet doable in three minutes — without expecting it to be polished?`,
      observationTag: "Demo local reply · Exploratory question",
    };
  }

  if (lower.includes("tired") || lower.includes("drain") || lower.includes("low-energy") || lower.includes("overwhelm")) {
    return {
      content: `${tonePrefix}Rather than pushing for a full-capacity afternoon, let's test what happens if we treat today as a steady or low-capacity day. Which one commitment actually needs your best attention, and what could be shrunk or moved without real harm?`,
      observationTag: "Demo local reply · Energy pacing check",
    };
  }

  if (lower.includes("pattern") || lower.includes("notice") || lower.includes("trigger")) {
    return {
      content: `${tonePrefix}That's an observant link to notice. To keep it honest and avoid jumping to conclusions: can you think of one recent time that situation happened and felt different? Comparing the exception often reveals what actually shifts your experience.`,
      observationTag: "Demo local reply · Testing a hypothesis",
    };
  }

  return {
    content: `${tonePrefix}Thank you for putting words to that. I want to be careful not to just nod along or oversimplify it — what part of this feels most within your influence today, and what part simply needs acknowledgement without being fixed right now?`,
    observationTag: "Demo local reply · Reflective inquiry",
  };
}