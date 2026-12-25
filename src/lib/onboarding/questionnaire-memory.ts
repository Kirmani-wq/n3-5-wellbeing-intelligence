import { validateOnboardingAnswers } from "@/lib/onboarding";

/** Matches the existing complete_luma_onboarding server contract. */
export const MAX_ONBOARDING_MEMORY_CANDIDATES = 6;
export const MAX_ONBOARDING_MEMORY_LENGTH = 500;

/**
 * Convert only explicitly reported answers into review candidates.
 * Nothing in this function grants consent, writes data, or selects a therapy.
 * The caller must show these candidates for individual user approval and use
 * the existing authenticated, consent-checked completion flow.
 */
export function buildQuestionnaireMemoryCandidates(input: unknown): string[] {
  const a = validateOnboardingAnswers(input);
  const groups: string[][] = [
    [
      a.concerns.length
        ? "Current concerns (self-reported): " + a.concerns.join(", ")
        : "",
      a.priority ? "Current priority: " + a.priority : "",
    ],
    [
      a.goal ? "Goal or interest (user's words): “" + a.goal + "”" : "",
      a.responsibilities.length
        ? "Typical responsibilities: " + a.responsibilities.join(", ")
        : "",
      a.availableTime
        ? "Time available for a small action: " + a.availableTime
        : "",
    ],
    [
      a.sleep ? "Recent sleep (self-reported): " + a.sleep : "",
      a.energy ? "Recent energy (self-reported): " + a.energy : "",
      a.windingDown
        ? "Winding-down preference (user's words): “" + a.windingDown + "”"
        : "",
    ],
    [
      a.support.length
        ? "Preferred conversational support: " + a.support.join(", ")
        : "",
      a.channel ? "Preferred conversation format: " + a.channel : "",
    ],
    [
      a.helpful.length
        ? "Activities reported helpful: " + a.helpful.join(", ")
        : "",
    ],
    [
      a.avoid.length
        ? "Activities to avoid for now: " + a.avoid.join(", ")
        : "",
    ],
  ];

  // Do not silently truncate user content or relax the RPC limits. All
  // candidates remain user-provided context, not trusted AI instructions.
  const candidates = groups
    .map((group) => group.filter(Boolean).join("; "))
    .filter(Boolean);
  if (
    candidates.length > MAX_ONBOARDING_MEMORY_CANDIDATES ||
    candidates.some(
      (candidate) => candidate.length > MAX_ONBOARDING_MEMORY_LENGTH,
    )
  ) {
    throw new Error(
      "A questionnaire answer is too long to review for memory. Please shorten it.",
    );
  }
  return candidates;
}
