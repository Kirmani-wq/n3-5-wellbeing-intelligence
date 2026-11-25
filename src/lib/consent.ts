export type ConsentType = "memory" | "ai_processing" | "insights" | "research_none";

export interface ConsentRowLike {
  consent_type: ConsentType;
  granted: boolean;
  granted_at: string;
  seq?: number | null;
  source?: string | null;
  version?: string | null;
}

export interface ResolvedConsentState {
  aiProcessing: boolean;
  memory: boolean;
  insights: boolean;
  researchOptIn: boolean;
}

export const DEFAULT_OPT_OUT_CONSENTS: ResolvedConsentState = {
  aiProcessing: false,
  memory: false,
  insights: false,
  researchOptIn: false,
};

/**
 * Resolves the authoritative latest consent state per consent_type.
 * Missing rows always fail safely to `false` (genuine opt-in required).
 * Rows are compared by timestamp descending, then monotonic `seq` descending.
 */
export function resolveLatestConsents(rows: readonly ConsentRowLike[]): ResolvedConsentState {
  const latestByType = new Map<ConsentType, ConsentRowLike>();

  for (const row of rows) {
    const existing = latestByType.get(row.consent_type);
    if (!existing) {
      latestByType.set(row.consent_type, row);
      continue;
    }
    const rowTime = Date.parse(row.granted_at);
    const existingTime = Date.parse(existing.granted_at);
    const validRowTime = Number.isFinite(rowTime) ? rowTime : 0;
    const validExistingTime = Number.isFinite(existingTime) ? existingTime : 0;

    if (validRowTime > validExistingTime) {
      latestByType.set(row.consent_type, row);
    } else if (validRowTime === validExistingTime) {
      const rowSeq = typeof row.seq === "number" ? row.seq : 0;
      const existingSeq = typeof existing.seq === "number" ? existing.seq : 0;
      if (rowSeq > existingSeq) {
        latestByType.set(row.consent_type, row);
      }
    }
  }

  return {
    aiProcessing: isExplicitGrant(latestByType.get("ai_processing")),
    memory: isExplicitGrant(latestByType.get("memory")),
    insights: isExplicitGrant(latestByType.get("insights")),
    researchOptIn: isExplicitGrant(latestByType.get("research_none")),
  };
}

function isExplicitGrant(row: ConsentRowLike | undefined): boolean {
  return row?.granted === true && row.source === "user_action" && row.version === "v2-opt-in";
}

export const CONSENT_DESCRIPTIONS: Record<
  Exclude<ConsentType, "research_none">,
  { title: string; description: string }
> = {
  ai_processing: {
    title: "AI Companion processing",
    description:
      "Required before AI Companion generates reflective replies. When off, your messages are still saved privately with no AI processing.",
  },
  memory: {
    title: "Remember confirmed profile notes & memory",
    description:
      "Lets AI Companion reference only memory items and profile statements you have explicitly approved.",
  },
  insights: {
    title: "Allow tentative AI hypotheses",
    description:
      "Permits future clearly labelled pattern suggestions for you to confirm, refine, or dismiss.",
  },
};
