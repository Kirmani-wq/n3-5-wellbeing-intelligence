import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

const fixtures = vi.hoisted(() => ({ read: vi.fn(), admin: { from: vi.fn() } }));
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => {
    const chain = {
      middleware: () => chain,
      inputValidator: () => chain,
      handler: (handler: unknown) => handler,
    };
    return chain;
  },
}));
vi.mock("@/integrations/supabase/auth-middleware", () => ({ requireSupabaseAuth: {} }));
vi.mock("@/lib/consent-service", () => ({ readCurrentConsents: fixtures.read }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: fixtures.admin }));
import { companionTurnFn, type CompanionTurnResult } from "@/lib/companion.functions";

type Handler = (input: {
  data: { content: string; threadId: string };
  context: { supabase: SupabaseClient<Database>; userId: string };
}) => Promise<CompanionTurnResult>;
const run = companionTurnFn as unknown as Handler;
function state(aiProcessing: boolean, memory: boolean) {
  return { rows: [], state: { aiProcessing, memory, insights: false, researchOptIn: false } };
}
function clientFixture({ fail = false, mirror = false, pause = false } = {}) {
  const calls: string[] = [];
  const writes: Record<string, unknown>[] = [];
  const from = vi.fn((table: string) => {
    calls.push(table);
    let payload: Record<string, unknown> = {};
    const chain = {
      select: () => chain,
      eq: () => chain,
      update: () => chain,
      insert: (value: Record<string, unknown>) => {
        payload = value;
        writes.push(value);
        return chain;
      },
      maybeSingle: () =>
        Promise.resolve({
          error: fail ? {} : null,
          data: fail
            ? null
            : table === "user_preferences"
              ? {
                  companion_style: "Warm & Socratic",
                  pause_learning: pause,
                  safety_region: "US",
                  remember_reflections: mirror,
                }
              : { id: "owned-thread" },
        }),
      single: () =>
        Promise.resolve({
          error: fail ? {} : null,
          data: fail
            ? null
            : {
                id: "msg",
                content: payload["content"],
                observation_tag: payload["observation_tag"] ?? null,
                created_at: "2026-11-25T12:00:00Z",
                safety_flag: payload["safety_flag"],
              },
        }),
      then: (resolve: (value: unknown) => unknown) =>
        Promise.resolve({ error: fail ? {} : null, count: 2 }).then(resolve),
    };
    return chain;
  });
  fixtures.admin.from.mockImplementation(from);
  return { client: { from } as unknown as SupabaseClient<Database>, calls, writes };
}
describe("Companion P0 server enforcement", () => {
  beforeEach(() => vi.clearAllMocks());
  it("AI consent off skips context even if the preference mirror is on", async () => {
    fixtures.read.mockResolvedValue(state(false, true));
    const f = clientFixture({ mirror: true });
    const result = await run({
      data: { content: "A quiet walk today", threadId: "owned-thread" },
      context: { supabase: f.client, userId: "owner" },
    });
    expect(result.consentBlocked).toBe(true);
    expect(result.contextCount).toBe(0);
    expect(f.calls).not.toContain("memory_items");
    expect(f.calls).not.toContain("wellbeing_statements");
  });
  it("AI processing does not imply memory consent", async () => {
    fixtures.read.mockResolvedValue(state(true, false));
    const f = clientFixture({ mirror: true });
    const result = await run({
      data: { content: "A quiet walk today", threadId: "owned-thread" },
      context: { supabase: f.client, userId: "owner" },
    });
    expect(result.consentBlocked).toBe(false);
    expect(result.contextCount).toBe(0);
    expect(f.calls).not.toContain("memory_items");
    expect(result.assistantMessage.content).toContain("no live AI model is connected yet");
  });
  it("an AI revocation during context lookup wins before the ordinary stub", async () => {
    fixtures.read
      .mockResolvedValueOnce(state(true, true))
      .mockResolvedValueOnce(state(false, false));
    const f = clientFixture();
    const result = await run({
      data: { content: "A quiet walk today", threadId: "owned-thread" },
      context: { supabase: f.client, userId: "owner" },
    });
    expect(f.calls).toContain("memory_items");
    expect(result.consentBlocked).toBe(true);
    expect(result.contextCount).toBe(0);
  });
  it("memory revocation discards previously counted context", async () => {
    fixtures.read
      .mockResolvedValueOnce(state(true, true))
      .mockResolvedValueOnce(state(true, false));
    const f = clientFixture();
    const result = await run({
      data: { content: "A quiet walk today", threadId: "owned-thread" },
      context: { supabase: f.client, userId: "owner" },
    });
    expect(result.contextCount).toBe(0);
    expect(result.assistantMessage.content).not.toContain("4 items");
  });
  it("learning pause never grants or revokes AI consent", async () => {
    fixtures.read.mockResolvedValue(state(true, true));
    const f = clientFixture({ pause: true });
    const result = await run({
      data: { content: "A quiet walk today", threadId: "owned-thread" },
      context: { supabase: f.client, userId: "owner" },
    });
    expect(result.consentBlocked).toBe(false);
    expect(f.calls).not.toContain("memory_items");
  });
  it("consent read failure does not process an ordinary reflection", async () => {
    fixtures.read.mockRejectedValue(new Error("consent unavailable"));
    const f = clientFixture();
    await expect(
      run({
        data: { content: "A quiet walk today", threadId: "owned-thread" },
        context: { supabase: f.client, userId: "owner" },
      }),
    ).rejects.toThrow("consent unavailable");
    expect(f.writes).toHaveLength(0);
  });
  it("crisis support precedes ordinary replies even with AI consent off", async () => {
    const f = clientFixture();
    const result = await run({
      data: { content: "I can't stay safe", threadId: "owned-thread" },
      context: { supabase: f.client, userId: "owner" },
    });
    expect(result.safetyTriggered).toBe(true);
    expect(result.assistantMessage.role).toBe("system_safety");
    expect(result.assistantMessage.content).toContain("988");
    expect(fixtures.read).not.toHaveBeenCalled();
  });
  it("all database reads/writes failing still return direct global support", async () => {
    const f = clientFixture({ fail: true });
    const result = await run({
      data: { content: "I want to die", threadId: "owned-thread" },
      context: { supabase: f.client, userId: "owner" },
    });
    expect(result.persisted).toBe(false);
    expect(result.safetyTriggered).toBe(true);
    expect(result.assistantMessage.content).toContain("local emergency services");
    expect(result.assistantMessage.content).toContain("https://findahelpline.com/");
    expect(fixtures.read).not.toHaveBeenCalled();
  });
});
