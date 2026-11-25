import { describe, expect, it } from "vitest";
import {
  CRISIS_ESCALATION_REPLY,
  generateCompanionStubReply,
  sanitizeCompanionOutput,
  screenSafetyLevel,
} from "@/lib/safety";

describe("N3:5 server-side safety boundaries", () => {
  it("flags explicit self-harm or suicidal language as crisis", () => {
    expect(screenSafetyLevel("I don't want to live anymore").level).toBe("crisis");
    expect(screenSafetyLevel("I am thinking about ending my life").level).toBe("crisis");
  });

  it("flags severe distress without self-harm intent as concern", () => {
    expect(screenSafetyLevel("Everything feels completely broken and unbearable today").level).toBe(
      "concern",
    );
  });

  it("passes ordinary wellbeing reflections as none", () => {
    expect(screenSafetyLevel("Afternoon meetings drained my focus today").level).toBe("none");
  });

  it("replaces diagnostic or causal output claims with non-clinical phrasing", () => {
    const diag = sanitizeCompanionOutput("You clearly have depression based on this week.");
    expect(diag.adjusted).toBe(true);
    expect(diag.content).toContain("cannot diagnose");

    const causal = sanitizeCompanionOutput("This proves that meetings cause your fatigue.");
    expect(causal.adjusted).toBe(true);

    const safe = sanitizeCompanionOutput("What felt heaviest about this afternoon?");
    expect(safe.adjusted).toBe(false);
    expect(safe.content).toBe("What felt heaviest about this afternoon?");
  });

  it("includes human support resources in crisis escalation copy", () => {
    expect(CRISIS_ESCALATION_REPLY).toContain("https://findahelpline.com/");
    expect(CRISIS_ESCALATION_REPLY).toContain("local emergency services");
    expect(CRISIS_ESCALATION_REPLY).not.toContain("116 123");
    expect(CRISIS_ESCALATION_REPLY).not.toContain("988");
    expect(CRISIS_ESCALATION_REPLY).toContain("not a crisis service");
  });

  it("generates a non-clinical stub reply referencing approved context count", () => {
    const reply = generateCompanionStubReply({
      userText: "I feel overwhelmed trying to start my report",
      companionStyle: "Warm & Socratic",
      approvedMemoryCount: 2,
      confirmedStatementCount: 3,
      safetyConcern: false,
    });
    expect(reply.content).toContain("5 items you've explicitly confirmed");
    expect(reply.content).toContain("no live AI model is connected yet");
  });
});
