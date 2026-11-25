import { screenSafetyLevel } from "@/lib/safety";
import { formatCrisisEscalationReply } from "@/lib/crisis-resources";

/** Safety guidance is prepared before I/O and cannot be replaced by a persistence failure. */
export function immediateSafetyReply(content: string, region?: string | null): string | null {
  const screen = screenSafetyLevel(content);
  if (screen.level !== "crisis" && !screen.needsDirectSafetyQuestion) return null;
  return formatCrisisEscalationReply(region, {
    ambiguous: screen.needsDirectSafetyQuestion === true,
  });
}

export async function deliverSafetyFirst<T>(reply: string, persist: () => Promise<T>) {
  try {
    return { reply, persisted: true, result: await persist() };
  } catch {
    return { reply, persisted: false, result: null };
  }
}
