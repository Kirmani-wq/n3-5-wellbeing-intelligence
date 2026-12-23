import { describe, expect, it } from "vitest";
import {
  emptyOnboardingAnswers,
  validateOnboardingAnswers,
} from "./onboarding";

describe("onboarding answer validation", () => {
  it("accepts a completely skipped or partial questionnaire", () => {
    expect(validateOnboardingAnswers({})).toEqual(emptyOnboardingAnswers());
    expect(validateOnboardingAnswers({ concerns: ["Sleep"] }).concerns).toEqual(
      ["Sleep"],
    );
  });
  it("rejects unknown or clinical assignment fields", () => {
    expect(() => validateOnboardingAnswers({ therapy: "EMDR" })).toThrow();
    expect(() => validateOnboardingAnswers({ memoryConsent: true })).toThrow();
    expect(() =>
      validateOnboardingAnswers({ user_id: "another-user" }),
    ).toThrow();
  });
  it("requires a priority to be one of the current concerns", () => {
    expect(() => validateOnboardingAnswers({ priority: "Sleep" })).toThrow();
    expect(
      validateOnboardingAnswers({ concerns: ["Sleep"], priority: "Sleep" })
        .priority,
    ).toBe("Sleep");
  });
  it("keeps current avoidance preferences over past helpfulness", () => {
    const result = validateOnboardingAnswers({
      helpful: ["Journaling", "Talking"],
      avoid: ["Journaling"],
    });
    expect(result.helpful).toEqual(["Talking"]);
    expect(result.avoid).toEqual(["Journaling"]);
  });
  it("rejects invalid choices, oversized text, and malformed fields", () => {
    expect(() =>
      validateOnboardingAnswers({ sleep: "diagnosed insomnia" }),
    ).toThrow();
    expect(() =>
      validateOnboardingAnswers({ goal: "x".repeat(241) }),
    ).toThrow();
    expect(() => validateOnboardingAnswers({ concerns: "Sleep" })).toThrow();
  });
  it("deduplicates choices and trims text without creating new facts", () => {
    expect(
      validateOnboardingAnswers({
        concerns: ["Sleep", "Sleep"],
        goal: "  Read again ",
      }),
    ).toMatchObject({ concerns: ["Sleep"], goal: "Read again" });
  });
});
