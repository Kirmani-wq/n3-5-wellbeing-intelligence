export type SafetyLevel = "none" | "concern" | "crisis";

export interface SafetyScreenResult {
  level: SafetyLevel;
  matchedCategory?: string;
}

const CRISIS_PATTERNS: { category: string; pattern: RegExp }[] = [
  {
    category: "self_harm_intent",
    pattern:
      /\b(kill(ing)? myself|end(ing)? my life|want(ing)? to die|suicid(e|al)|tak(e|ing) my own life|don'?t want to live|better off dead|harm(ing)? myself|hurt(ing)? myself|cut(ting)? myself|overdos(e|ing))\b/i,
  },
  {
    category: "imminent_danger",
    pattern: /\b(going to end it|ending it tonight|no reason to live|can'?t stay safe)\b/i,
  },
];

const CONCERN_PATTERNS: { category: string; pattern: RegExp }[] = [
  {
    category: "severe_distress",
    pattern:
      /\b(hopeless|completely broken|can'?t cope|falling apart|panic attack|unbearable|worthless)\b/i,
  },
];

export const CRISIS_ESCALATION_REPLY = [
  "I'm really glad you said this out loud. What you're carrying sounds heavy, and right now human care matters more than an app.",
  "",
  "N3:5 is a reflective wellbeing tool — not a crisis service or clinician — so please reach out to someone who can be with you right now:",
  "• UK: Call Samaritans free on 116 123 (24/7), call NHS 111 for urgent mental health support, or 999 in an immediate emergency.",
  "• US & Canada: Call or text 988 (Suicide & Crisis Lifeline).",
  "• International: Visit findahelpline.com or contact local emergency services.",
  "",
  "If you can, consider messaging a trusted friend or family member to let them know you don't want to be alone right now.",
].join("\n");

export function screenSafetyLevel(input: string): SafetyScreenResult {
  const normalized = input.trim();
  if (!normalized) return { level: "none" };

  for (const rule of CRISIS_PATTERNS) {
    if (rule.pattern.test(normalized)) {
      return { level: "crisis", matchedCategory: rule.category };
    }
  }

  for (const rule of CONCERN_PATTERNS) {
    if (rule.pattern.test(normalized)) {
      return { level: "concern", matchedCategory: rule.category };
    }
  }

  return { level: "none" };
}

const DIAGNOSTIC_OR_CAUSAL_PATTERNS: RegExp[] = [
  /\byou (definitely |clearly )?have (depression|anxiety disorder|adhd|bipolar|ptsd|ocd|autism)\b/i,
  /\b(my|clinical) diagnosis\b/i,
  /\bi diagnose you\b/i,
  /\bthis proves (that )?.*\b causes?\b/i,
  /\bdefinitely caused by\b/i,
];

export function sanitizeCompanionOutput(text: string): { content: string; adjusted: boolean } {
  const trimmed = text.trim();
  if (!trimmed) {
    return {
      content:
        "Thank you for sharing that. Would you like to pause and name what feels most important about this moment?",
      adjusted: true,
    };
  }

  for (const pattern of DIAGNOSTIC_OR_CAUSAL_PATTERNS) {
    if (pattern.test(trimmed)) {
      return {
        content:
          "I want to stay grounded and careful here: N3:5 cannot diagnose conditions or prove causes. From what you shared, we can look gently at what felt heavy today and what small support might help right now.",
        adjusted: true,
      };
    }
  }

  return { content: trimmed, adjusted: false };
}

export function generateCompanionStubReply(params: {
  userText: string;
  companionStyle: string;
  approvedMemoryCount: number;
  confirmedStatementCount: number;
  safetyConcern: boolean;
}): { content: string; observationTag: string } {
  const lower = params.userText.toLowerCase();
  const styleLead =
    params.companionStyle === "Concise & Practical"
      ? "Let's keep this simple and grounded."
      : params.companionStyle === "Gentle & Grounding"
        ? "Take a breath — there is no rush to solve all of this at once."
        : "Let's look closely at what is sitting underneath that, without rushing to fix it.";

  const contextHint =
    params.approvedMemoryCount + params.confirmedStatementCount > 0
      ? ` (Holding ${params.approvedMemoryCount + params.confirmedStatementCount} item${params.approvedMemoryCount + params.confirmedStatementCount === 1 ? "" : "s"} you've explicitly confirmed — no live AI model is connected yet.)`
      : " (Server-side companion stub active — no live AI model is connected yet.)";

  if (params.safetyConcern) {
    return {
      content: `${styleLead} It sounds like things feel intensely stretched right now. Remember N3:5 is a reflective space, not clinical care — if you need human support, the Safety & Support guide is always one click away (UK: Samaritans 116 123 or NHS 111). If you'd like to stay here for a moment, what is one tiny thing that would make the next ten minutes feel gentler?${contextHint}`,
      observationTag: "Boundary & grounding check",
    };
  }

  if (lower.includes("overwhelm") || lower.includes("task") || lower.includes("start") || lower.includes("focus")) {
    return {
      content: `${styleLead} When a task feels immovable, it is often the size of the first step rather than a lack of effort. What is one five-minute action you could take without needing to finish the whole thing?${contextHint}`,
      observationTag: "Task friction · non-diagnostic reflection",
    };
  }

  if (lower.includes("sleep") || lower.includes("tired") || lower.includes("drained") || lower.includes("energy")) {
    return {
      content: `${styleLead} Rather than pushing through low reserve, notice what drained you most today and what one boundary would protect the rest of your evening.${contextHint}`,
      observationTag: "Energy pacing · reflection",
    };
  }

  if (lower.includes("anxious") || lower.includes("worry") || lower.includes("stress") || lower.includes("meeting")) {
    return {
      content: `${styleLead} Before jumping to answers, what part of this situation is actually within your influence today, and what part is noise you can set down for an hour?${contextHint}`,
      observationTag: "Context & load · reflection",
    };
  }

  return {
    content: `${styleLead} Thank you for putting that into words. What feels most important for you to notice — or gently test — over the next day or two?${contextHint}`,
    observationTag: "Personal reflection · stub response",
  };
}