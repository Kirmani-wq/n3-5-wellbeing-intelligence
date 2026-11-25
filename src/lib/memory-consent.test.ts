import { describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
const current = vi.hoisted(() => vi.fn());
vi.mock("@/lib/consent-service", () => ({ readCurrentConsents: current }));
import { retrieveApprovedCompanionContext } from "@/lib/memory-retrieval";

function state(aiProcessing: boolean, memory: boolean) {
  return { state: { aiProcessing, memory, insights: false, researchOptIn: false } };
}
function fixture() {
  const tables: string[] = [];
  const from = (table: string) => {
    tables.push(table);
    const chain = {
      select: () => chain,
      eq: () => chain,
      not: () => chain,
      order: () => chain,
      maybeSingle: () =>
        Promise.resolve({
          data: { pause_learning: false, remember_reflections: false },
          error: null,
        }),
      limit: () => Promise.resolve({ data: [], error: null }),
    };
    return chain;
  };
  return { tables, client: { from } as unknown as SupabaseClient<Database> };
}
describe("P0 consent gates on the existing memory helper", () => {
  it("AI consent off prevents any memory queries", async () => {
    current.mockResolvedValue(state(false, true));
    const f = fixture();
    const result = await retrieveApprovedCompanionContext({ supabase: f.client, userId: "owner" });
    expect(result.status).toBe("ai_consent_off");
    expect(f.tables).toEqual(["user_preferences"]);
    expect(result.totalCount).toBe(0);
  });
  it("memory consent is independently required", async () => {
    current.mockResolvedValue(state(true, false));
    const f = fixture();
    const result = await retrieveApprovedCompanionContext({ supabase: f.client, userId: "owner" });
    expect(result.status).toBe("memory_consent_off");
    expect(f.tables).toEqual(["user_preferences"]);
  });
  it("revocation during retrieval returns no context", async () => {
    current.mockResolvedValueOnce(state(true, true)).mockResolvedValueOnce(state(true, false));
    const f = fixture();
    const result = await retrieveApprovedCompanionContext({ supabase: f.client, userId: "owner" });
    expect(f.tables).toContain("memory_items");
    expect(result.status).toBe("memory_consent_off");
    expect(result.memoryItems).toEqual([]);
    expect(result.confirmedStatements).toEqual([]);
  });
});
