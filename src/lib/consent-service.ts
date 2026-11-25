import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { resolveLatestConsents, type ConsentType } from "@/lib/consent";

export const CONSENT_CATEGORIES: readonly ConsentType[] = [
  "ai_processing",
  "memory",
  "insights",
  "research_none",
];

/** Uncached reads, one latest row per category; busy history cannot hide another category. */
export async function readCurrentConsents(client: SupabaseClient<Database>, userId: string) {
  const results = await Promise.all(
    CONSENT_CATEGORIES.map((type) =>
      client
        .from("consents")
        .select("*")
        .eq("user_id", userId)
        .eq("consent_type", type)
        .order("granted_at", { ascending: false })
        .order("seq", { ascending: false })
        .limit(1),
    ),
  );
  if (results.some((result) => result.error))
    throw new Error("Could not load your consent choices. Please retry.");
  const rows = results.flatMap((result) => result.data ?? []);
  return { rows, state: resolveLatestConsents(rows) };
}

export async function persistConsentAction(
  client: SupabaseClient<Database>,
  userId: string,
  type: ConsentType,
  granted: boolean,
) {
  if (!CONSENT_CATEGORIES.includes(type) || typeof granted !== "boolean")
    throw new Error("Invalid consent choice.");
  // Database trigger stamps timestamp, version, provenance and reason. Never accept these from callers.
  const { error } = await client
    .from("consents")
    .insert({ user_id: userId, consent_type: type, granted });
  if (error) throw new Error("Could not save your consent choice. Please retry.");
  return readCurrentConsents(client, userId);
}
