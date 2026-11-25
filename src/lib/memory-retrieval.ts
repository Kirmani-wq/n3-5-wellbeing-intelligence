import { readCurrentConsents } from "@/lib/consent-service";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type { DimensionId } from "@/types/wellbeing";

export const DEFAULT_MAX_MEMORY_ITEMS = 12;
export const HARD_MAX_MEMORY_ITEMS = 25;
export const DEFAULT_MAX_CONFIRMED_STATEMENTS = 16;
export const HARD_MAX_CONFIRMED_STATEMENTS = 32;

export interface RetrievedMemoryItem {
  id: string;
  content: string;
  dimensionId: DimensionId | null;
  approvedAt: string;
}

export interface RetrievedConfirmedStatement {
  id: string;
  dimensionId: DimensionId;
  text: string;
  confirmedAt: string;
}

export interface ApprovedContextRetrievalResult {
  status: "ready" | "ai_consent_off" | "memory_consent_off";
  aiAllowed: boolean;
  memoryAllowed: boolean;
  memoryItems: RetrievedMemoryItem[];
  confirmedStatements: RetrievedConfirmedStatement[];
  totalCount: number;
}

interface RawMemoryRow {
  id: string;
  user_id?: string;
  content: string;
  dimension_id: DimensionId | null;
  approved?: boolean;
  dismissed?: boolean;
  approved_at: string | null;
}

interface RawStatementRow {
  id: string;
  user_id?: string;
  dimension_id: DimensionId;
  text: string;
  provenance?: string;
  status?: string;
  confirmed_at: string | null;
}

interface RawPrefsRow {
  remember_reflections?: boolean | null;
  pause_learning?: boolean | null;
}

function clampLimit(requested: number | undefined, fallback: number, hardMax: number): number {
  if (typeof requested !== "number" || !Number.isFinite(requested)) return fallback;
  return Math.max(1, Math.min(hardMax, Math.floor(requested)));
}

/**
 * Server-side deterministic retrieval foundation (Phase P1 — NO LLM connection).
 * Fetches ONLY the requesting user's explicitly approved memory items and
 * user-confirmed wellbeing statements, gated on live authoritative consent rows.
 */
export async function retrieveApprovedCompanionContext(params: {
  supabase: SupabaseClient<Database>;
  userId: string;
  maxMemoryItems?: number;
  maxConfirmedStatements?: number;
}): Promise<ApprovedContextRetrievalResult> {
  const { supabase, userId } = params;
  if (!userId || typeof userId !== "string") {
    throw new Error("Authenticated user identity is required to retrieve personal context.");
  }

  const memoryLimit = clampLimit(
    params.maxMemoryItems,
    DEFAULT_MAX_MEMORY_ITEMS,
    HARD_MAX_MEMORY_ITEMS,
  );
  const statementLimit = clampLimit(
    params.maxConfirmedStatements,
    DEFAULT_MAX_CONFIRMED_STATEMENTS,
    HARD_MAX_CONFIRMED_STATEMENTS,
  );

  // 1. Read authoritative live consent history & preferences for this user only
  const [consentsRes, prefsRes] = await Promise.all([
    readCurrentConsents(supabase, userId),
    supabase
      .from("user_preferences")
      .select("remember_reflections, pause_learning")
      .eq("user_id", userId)
      .maybeSingle(),
  ]);

  if (prefsRes.error) {
    throw new Error("Could not verify current privacy consents before preparing context.");
  }

  const resolved = consentsRes.state;
  const prefs = (prefsRes.data ?? null) as RawPrefsRow | null;

  // 2. When AI processing consent is OFF, prepare zero AI context at all
  if (!resolved.aiProcessing) {
    return {
      status: "ai_consent_off",
      aiAllowed: false,
      memoryAllowed: false,
      memoryItems: [],
      confirmedStatements: [],
      totalCount: 0,
    };
  }

  // 3. When memory consent is OFF or learning is paused, return zero memory/statement context
  const memoryAllowed = resolved.memory && prefs?.pause_learning !== true;

  if (!memoryAllowed) {
    return {
      status: "memory_consent_off",
      aiAllowed: true,
      memoryAllowed: false,
      memoryItems: [],
      confirmedStatements: [],
      totalCount: 0,
    };
  }

  // 4. Bounded, deterministic, minimum-field queries strictly scoped to userId
  const [memRes, stmtRes] = await Promise.all([
    supabase
      .from("memory_items")
      .select("id, user_id, content, dimension_id, approved, dismissed, approved_at")
      .eq("user_id", userId)
      .eq("approved", true)
      .eq("dismissed", false)
      .not("approved_at", "is", null)
      .order("approved_at", { ascending: false })
      .order("id", { ascending: true })
      .limit(memoryLimit),
    supabase
      .from("wellbeing_statements")
      .select("id, user_id, dimension_id, text, provenance, status, confirmed_at")
      .eq("user_id", userId)
      .eq("provenance", "user_confirmed")
      .eq("status", "active")
      .not("confirmed_at", "is", null)
      .order("confirmed_at", { ascending: false })
      .order("id", { ascending: true })
      .limit(statementLimit),
  ]);

  if (memRes.error || stmtRes.error) {
    throw new Error("Could not retrieve approved personal context.");
  }

  // 5. Defensive post-query guard: enforce ownership, approval, confirmed provenance, and bounds
  const memoryItems: RetrievedMemoryItem[] = ((memRes.data ?? []) as RawMemoryRow[])
    .filter(
      (row) =>
        row.user_id === userId &&
        row.approved === true &&
        row.dismissed !== true &&
        typeof row.approved_at === "string" &&
        row.approved_at.length > 0 &&
        typeof row.content === "string" &&
        row.content.trim().length > 0,
    )
    .slice(0, memoryLimit)
    .map((row) => ({
      id: row.id,
      content: row.content.trim(),
      dimensionId: row.dimension_id ?? null,
      approvedAt: row.approved_at as string,
    }));

  const confirmedStatements: RetrievedConfirmedStatement[] = (
    (stmtRes.data ?? []) as RawStatementRow[]
  )
    .filter(
      (row) =>
        row.user_id === userId &&
        row.provenance === "user_confirmed" &&
        row.status === "active" &&
        typeof row.confirmed_at === "string" &&
        row.confirmed_at.length > 0 &&
        typeof row.text === "string" &&
        row.text.trim().length > 0,
    )
    .slice(0, statementLimit)
    .map((row) => ({
      id: row.id,
      dimensionId: row.dimension_id,
      text: row.text.trim(),
      confirmedAt: row.confirmed_at as string,
    }));

  // A revocation during retrieval wins; never return context based on a stale read.
  const current = await readCurrentConsents(supabase, userId);
  if (!current.state.aiProcessing || !current.state.memory) {
    return {
      status: !current.state.aiProcessing ? "ai_consent_off" : "memory_consent_off",
      aiAllowed: current.state.aiProcessing,
      memoryAllowed: false,
      memoryItems: [],
      confirmedStatements: [],
      totalCount: 0,
    };
  }
  return {
    status: "ready",
    aiAllowed: true,
    memoryAllowed: true,
    memoryItems,
    confirmedStatements,
    totalCount: memoryItems.length + confirmedStatements.length,
  };
}
