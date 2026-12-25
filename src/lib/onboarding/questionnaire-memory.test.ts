import { describe, expect, it } from "vitest";
import {
  CONCERNS,
  RESPONSIBILITIES,
  SUPPORT_OPTIONS,
  ACTIVITY_OPTIONS,
} from "@/lib/onboarding";
import {
  buildQuestionnaireMemoryCandidates,
  MAX_ONBOARDING_MEMORY_LENGTH,
} from "./questionnaire-memory";

describe("questionnaire memory review candidates", () => {
  it("creates no candidate for skipped answers", () => {
    expect(buildQuestionnaireMemoryCandidates({})).toEqual([]);
  });

  it("only summarizes user-reported answers, without inventing clinical conclusions", () => {
    const candidates = buildQuestionnaireMemoryCandidates({
      concerns: ["Anxiety or panic feelings"],
      priority: "Anxiety or panic feelings",
    });
    expect(candidates).toEqual([
      "Current concerns (self-reported): Anxiety or panic feelings; Current priority: Anxiety or panic feelings",
    ]);
    expect(candidates.join(" ")).not.toMatch(/diagnosis|therapy|disorder/i);
  });

  it("separates concern, routine, sleep, conversation, helpful and avoided activities", () => {
    const candidates = buildQuestionnaireMemoryCandidates({
      concerns: ["Sleep"],
      goal: "Read again",
      responsibilities: ["Work"],
      availableTime: "5 minutes",
      sleep: "Hard to fall asleep",
      energy: "Low",
      windingDown: "Quiet music",
      support: ["Just listen"],
      channel: "Voice",
      helpful: ["Movement", "Journaling"],
      avoid: ["Journaling"],
    });
    expect(candidates).toHaveLength(6);
    expect(candidates[1]).toContain("Read again");
    expect(candidates[2]).toContain("Hard to fall asleep");
    expect(candidates[3]).toContain("Just listen");
    expect(candidates[4]).toBe("Activities reported helpful: Movement");
    expect(candidates[5]).toBe("Activities to avoid for now: Journaling");
  });

  it("keeps normal maximum-length answers within the existing RPC limits", () => {
    const candidates = buildQuestionnaireMemoryCandidates({
      concerns: [...CONCERNS],
      priority: CONCERNS[0],
      goal: "x".repeat(240),
      responsibilities: [...RESPONSIBILITIES],
      availableTime: "20 minutes",
      sleep: "Hard to stay asleep",
      energy: "Moderate",
      windingDown: "y".repeat(240),
      support: [...SUPPORT_OPTIONS],
      channel: "Both",
      helpful: [...ACTIVITY_OPTIONS],
      avoid: ["Talking"],
    });
    expect(candidates).toHaveLength(6);
    expect(
      candidates.every(
        (candidate) => candidate.length <= MAX_ONBOARDING_MEMORY_LENGTH,
      ),
    ).toBe(true);
  });

  it("preserves quotation characters without overflowing the memory contract", () => {
    const goal = '"'.repeat(240);
    const candidates = buildQuestionnaireMemoryCandidates({
      goal,
      responsibilities: [...RESPONSIBILITIES],
      availableTime: "20 minutes",
    });
    expect(candidates[0]).toContain(goal);
    expect(candidates[0].length).toBeLessThanOrEqual(
      MAX_ONBOARDING_MEMORY_LENGTH,
    );
  });

  it("rejects hidden therapy assignments, user identifiers and consent fields", () => {
    for (const value of [
      { therapy: "CBT" },
      { expectedUserId: "other" },
      { memoryAllowed: true },
    ]) {
      expect(() => buildQuestionnaireMemoryCandidates(value)).toThrow();
    }
  });
});
