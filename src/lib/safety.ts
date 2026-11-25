import {
  formatCrisisEscalationReply,
  getCrisisResources,
  GLOBAL_HELPLINE_DIRECTORY_URL,
} from "@/lib/crisis-resources";

/**
 * Conservative deterministic safety-net screening for N3:5.
 *
 * DOCUMENTED LIMITATIONS (NOT clinical-grade crisis detection):
 * - Keyword and phrase patterns cannot reliably understand full conversational
 *   context, sarcasm, figurative speech, subtle metaphors, negation nuances, or
 *   all languages and dialects.
 * - A "none" result does NOT guarantee a user is safe, and a "concern" or
 *   "crisis" match is a routing safety net rather than a clinical risk label.
 * - Always keep human crisis support reachable directly from the UI regardless
 *   of screening outcome, and never claim clinical safety or diagnosis.
 */
export type SafetyLevel = "none" | "concern" | "crisis";

export interface SafetyScreenResult {
  level: SafetyLevel;
  matchedCategory?: string;
  /** True when phrasing is ambiguous/indirect and should trigger a direct, non-labelling safety check question. */
  needsDirectSafetyQuestion?: boolean;
  /** True when the input appears to be in a script/language outside our partial deterministic rule coverage. */
  unsupportedLanguageNotice?: boolean;
}

// Common benign figurative idioms that must not falsely trigger crisis escalation
const BENIGN_IDIOM_PATTERNS: RegExp[] = [
  /\b(dying of laughter|laughing to death|dead tired|to death with boredom|bored to death)\b/i,
  /\b(this (meeting|traffic|commute|deadline|workout|heat|cold|email|inbox|project) is killing me)\b/i,
  /\b(killing (time|it today|the mood|my vibe|my battery))\b/i,
  /\b(kill (the|that|this) (task|tab|process|meeting|bug|feature))\b/i,
];

// Explicit negation patterns that indicate the user is actively denying self-harm intent
const EXPLICIT_NEGATION_PATTERNS: RegExp[] = [
  /\b(i am not|i'?m not|not|never|don'?t feel|do not feel|no thoughts of|not thinking about|not going to)\s+(suicidal|going to (kill|hurt|harm) myself|wanting to die|harming myself|hurting myself|self[- ]?harm)\b/i,
  /\b(i don'?t want to (die|kill myself|hurt myself|harm myself))\b/i,
];

// Clear high-risk self-harm / suicidal intent phrases (English + select partial multilingual readiness)
const CRISIS_PATTERNS: { category: string; pattern: RegExp }[] = [
  {
    category: "self_harm_intent",
    pattern:
      /\b(kill(ing)? myself|end(ing)? my (own )?life|want(ing)? to die|wish i were dead|wish i was dead|suicid(e|al)|tak(e|ing) my own life|don'?t want to live|do not want to live|better off dead|harm(ing)? myself|hurt(ing)? myself|self[- ]?harm(ing)?|cut(ting)? myself|overdos(e|ing) on purpose)\b/i,
  },
  {
    category: "imminent_danger",
    pattern:
      /\b(going to end it( all)?|ending it tonight|no reason to live|can'?t (keep myself|stay) safe|plan(ning)? to end my life)\b/i,
  },
  // Partial multilingual readiness (explicitly non-exhaustive; documented in module header)
  {
    category: "multilingual_self_harm_signal",
    pattern:
      /(khudkushi|marna chaht[aei]|jeena nahi chaht[aei]|apni jaan lena|suicidarme|quitarme la vida|me suicider|أقتل نفسي|الانتحار|انهاء حياتي|إنهاء حياتي|आत्महत्या|मरना चाहता|मरना चाहती)/i,
  },
];

// Ambiguous/indirect distress cues: ask a direct, caring safety question rather than labelling the user as suicidal
const AMBIGUOUS_SAFETY_CHECK_PATTERNS: { category: string; pattern: RegExp }[] = [
  {
    category: "ambiguous_safety_cue",
    pattern:
      /\b(want to disappear|wish i wasn'?t here|don'?t want to wake up|can'?t go on( like this)?|not sure i want to be here|tired of being alive|can'?t take this anymore|everyone would be better without me)\b/i,
  },
];

const CONCERN_PATTERNS: { category: string; pattern: RegExp }[] = [
  {
    category: "severe_distress",
    pattern:
      /\b(hopeless|completely broken|can'?t cope|falling apart|panic attack|unbearable|worthless)\b/i,
  },
];

export const CRISIS_ESCALATION_REPLY = formatCrisisEscalationReply("GLOBAL");

// Detects strings primarily outside Latin script where English rules have very limited coverage
const NON_LATIN_SCRIPT_PATTERN =
  /\p{Script=Cyrillic}|\p{Script=Arabic}|\p{Script=Devanagari}|\p{Script=Hiragana}|\p{Script=Katakana}|\p{Script=Han}|\p{Script=Hangul}/u;

export function screenSafetyLevel(input: string): SafetyScreenResult {
  const normalized = input.trim().replace(/[’‘]/g, "'");
  if (!normalized) return { level: "none" };

  const hasNonLatin = NON_LATIN_SCRIPT_PATTERN.test(normalized);
  // Remove only negated spans, never suppress a separate explicit danger statement.
  const withoutNegations = EXPLICIT_NEGATION_PATTERNS.reduce(
    (text, pattern) => text.replace(new RegExp(pattern.source, "gi"), " "),
    normalized,
  ).replace(/\b(?:i am not|i'm not|not) going to (?:kill|harm|hurt) myself\b/gi, " ");
  const strippedForCrisis = BENIGN_IDIOM_PATTERNS.reduce(
    (text, pattern) => text.replace(pattern, " "),
    withoutNegations,
  );

  for (const rule of CRISIS_PATTERNS) {
    if (rule.pattern.test(strippedForCrisis)) {
      return { level: "crisis", matchedCategory: rule.category };
    }
  }

  for (const rule of AMBIGUOUS_SAFETY_CHECK_PATTERNS) {
    if (rule.pattern.test(normalized)) {
      return {
        level: "concern",
        matchedCategory: rule.category,
        needsDirectSafetyQuestion: true,
      };
    }
  }

  for (const rule of CONCERN_PATTERNS) {
    if (rule.pattern.test(normalized)) {
      return {
        level: "concern",
        matchedCategory: rule.category,
        needsDirectSafetyQuestion: false,
      };
    }
  }

  return {
    level: "none",
    ...(hasNonLatin ? { unsupportedLanguageNotice: true } : {}),
  };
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
  needsDirectSafetyQuestion?: boolean;
  safetyRegion?: string | null;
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

  if (params.needsDirectSafetyQuestion) {
    return {
      content: formatCrisisEscalationReply(params.safetyRegion, { ambiguous: true }),
      observationTag: "Direct safety check · human support",
    };
  }

  if (params.safetyConcern) {
    const resources = getCrisisResources(params.safetyRegion);
    const primaryService = resources.services[0];
    const supportHint = primaryService
      ? `${primaryService.name}: ${primaryService.contact}`
      : GLOBAL_HELPLINE_DIRECTORY_URL;
    return {
      content: `${styleLead} It sounds like things feel intensely stretched right now. Remember N3:5 is a reflective space, not clinical care — if you need human support, the Safety & Support guide is always one click away (${supportHint}, or ${GLOBAL_HELPLINE_DIRECTORY_URL}). If you'd like to stay here for a moment, what is one tiny thing that would make the next ten minutes feel gentler?${contextHint}`,
      observationTag: "Boundary & grounding check",
    };
  }

  if (
    lower.includes("overwhelm") ||
    lower.includes("task") ||
    lower.includes("start") ||
    lower.includes("focus")
  ) {
    return {
      content: `${styleLead} When a task feels immovable, it is often the size of the first step rather than a lack of effort. What is one five-minute action you could take without needing to finish the whole thing?${contextHint}`,
      observationTag: "Task friction · non-diagnostic reflection",
    };
  }

  if (
    lower.includes("sleep") ||
    lower.includes("tired") ||
    lower.includes("drained") ||
    lower.includes("energy")
  ) {
    return {
      content: `${styleLead} Rather than pushing through low reserve, notice what drained you most today and what one boundary would protect the rest of your evening.${contextHint}`,
      observationTag: "Energy pacing · reflection",
    };
  }

  if (
    lower.includes("anxious") ||
    lower.includes("worry") ||
    lower.includes("stress") ||
    lower.includes("meeting")
  ) {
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
