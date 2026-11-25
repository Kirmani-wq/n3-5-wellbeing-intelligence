import { describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import {
  DEFAULT_OPT_OUT_CONSENTS,
  resolveLatestConsents,
  type ConsentRowLike,
} from "@/lib/consent";
import { readCurrentConsents, persistConsentAction } from "@/lib/consent-service";

const grant: ConsentRowLike = {
  consent_type: "memory",
  granted: true,
  granted_at: "2026-11-25T12:00:00Z",
  seq: 1,
  source: "user_action",
  version: "v2-opt-in",
};
function clientFixture(failure = false) {
  const rows: ConsentRowLike[] = [];
  const inserted = vi.fn(
    (input: { consent_type: ConsentRowLike["consent_type"]; granted: boolean }) => {
      if (!failure)
        rows.push({
          ...grant,
          consent_type: input.consent_type,
          granted: input.granted,
          seq: rows.length + 1,
        });
      return Promise.resolve({ error: failure ? { message: "private error" } : null });
    },
  );
  const from = vi.fn(() => {
    // Each independent query gets its own category scope.
    let category = "";
    const chain = {
      select: () => chain,
      eq: (key: string, value: string) => {
        if (key === "consent_type") category = value;
        return chain;
      },
      order: () => chain,
      limit: () =>
        Promise.resolve({
          data: rows.filter((row) => row.consent_type === category).slice(-1),
          error: failure ? {} : null,
        }),
      insert: inserted,
    };
    return chain;
  });
  return { client: { from } as unknown as SupabaseClient<Database>, inserted, from };
}
describe("Authoritative optional consent", () => {
  it("missing new-account choices all default off", () => {
    expect(resolveLatestConsents([])).toEqual({
      aiProcessing: false,
      memory: false,
      insights: false,
      researchOptIn: false,
    });
    expect(DEFAULT_OPT_OUT_CONSENTS).toEqual(resolveLatestConsents([]));
  });
  it("signup defaults never grant consent", () => {
    expect(resolveLatestConsents([{ ...grant, source: "signup_default" }]).memory).toBe(false);
  });
  it("rejects legacy and unverifiable grants", () => {
    expect(resolveLatestConsents([{ ...grant, source: "legacy_unverified" }]).memory).toBe(false);
    expect(resolveLatestConsents([{ ...grant, version: "v1" }]).memory).toBe(false);
    expect(
      resolveLatestConsents([
        { consent_type: "memory", granted: true, granted_at: grant.granted_at },
      ]).memory,
    ).toBe(false);
  });
  it("allows an individual explicit current-version grant", () => {
    expect(resolveLatestConsents([grant]).memory).toBe(true);
  });
  it("latest revocation wins over older grants regardless of input order", () => {
    const revoke = { ...grant, granted: false, granted_at: "2026-11-25T13:00:00Z" };
    expect(resolveLatestConsents([revoke, grant]).memory).toBe(false);
  });
  it("sequence breaks timestamp ties", () => {
    expect(resolveLatestConsents([grant, { ...grant, granted: false, seq: 2 }]).memory).toBe(false);
  });
  it("AI processing and memory are independent", () => {
    expect(resolveLatestConsents([grant])).toEqual({
      aiProcessing: false,
      memory: true,
      insights: false,
      researchOptIn: false,
    });
    expect(resolveLatestConsents([{ ...grant, consent_type: "ai_processing" }])).toEqual({
      aiProcessing: true,
      memory: false,
      insights: false,
      researchOptIn: false,
    });
  });
  it("insights consent does not imply AI processing or research", () => {
    expect(resolveLatestConsents([{ ...grant, consent_type: "insights" }])).toEqual({
      aiProcessing: false,
      memory: false,
      insights: true,
      researchOptIn: false,
    });
  });
  it("a later unverified row fails closed rather than reviving a prior grant", () => {
    expect(
      resolveLatestConsents([grant, { ...grant, seq: 2, source: "migration_revocation" }]).memory,
    ).toBe(false);
  });
  it("persists separate actions then reads authoritative grant/revoke state", async () => {
    const { client, inserted } = clientFixture();
    expect((await persistConsentAction(client, "owner", "memory", true)).state.memory).toBe(true);
    expect((await persistConsentAction(client, "owner", "memory", false)).state.memory).toBe(false);
    expect(inserted).toHaveBeenCalledWith({
      user_id: "owner",
      consent_type: "memory",
      granted: true,
    });
    expect(Object.keys(inserted.mock.calls[0]?.[0] ?? {})).toEqual([
      "user_id",
      "consent_type",
      "granted",
    ]);
  });
  it("failed persistence cannot return a successful choice", async () => {
    const { client } = clientFixture(true);
    await expect(persistConsentAction(client, "owner", "memory", true)).rejects.toThrow(
      "Could not save",
    );
  });
  it("failed consent reads fail closed", async () => {
    await expect(readCurrentConsents(clientFixture(true).client, "owner")).rejects.toThrow(
      "Could not load",
    );
  });
});
