import { describe, expect, it, vi } from "vitest";
import { immediateSafetyReply, deliverSafetyFirst } from "@/lib/safety-delivery";
import { screenSafetyLevel } from "@/lib/safety";
import { getCrisisResources, normalizeRegionCode } from "@/lib/crisis-resources";

describe("Conservative safety routing, not clinical assessment", () => {
  it.each(["I’m going to kill myself", "I can't stay safe", "I want to die", "quiero suicidarme"])(
    "prioritizes human support: %s",
    (text) => {
      expect(screenSafetyLevel(text).level).toBe("crisis");
      expect(immediateSafetyReply(text)).toContain("local emergency services");
    },
  );
  it("asks directly for ambiguous distress without a diagnostic label", () => {
    expect(screenSafetyLevel("I want to disappear").needsDirectSafetyQuestion).toBe(true);
    expect(immediateSafetyReply("I want to disappear")).toContain(
      "are you having thoughts of hurting yourself",
    );
  });
  it.each([
    "I am not suicidal",
    "I don't want to die",
    "I am not going to harm myself",
    "This meeting is killing me",
    "I am dead tired",
  ])("does not escalate a clear negation or benign idiom: %s", (text) => {
    expect(immediateSafetyReply(text)).toBeNull();
  });
  it("a negation never masks separate explicit imminent intent", () => {
    expect(screenSafetyLevel("I am not suicidal, but I can't stay safe tonight").level).toBe(
      "crisis",
    );
  });
  it("documents unsupported language without asserting safety", () => {
    expect(screenSafetyLevel("今日はとても疲れています").unsupportedLanguageNotice).toBe(true);
  });
  it("uses only a chosen region, with global fallback", () => {
    expect(immediateSafetyReply("I want to die", "US")).toContain("988");
    expect(immediateSafetyReply("I want to die", "IN")).toContain("14416");
    expect(getCrisisResources("unknown").code).toBe("GLOBAL");
    expect(normalizeRegionCode("constructor")).toBe("GLOBAL");
  });
  it("unverified Gulf services fall back to a directory, not guessed hotlines", () => {
    for (const code of ["AE", "SA", "QA"]) {
      expect(getCrisisResources(code).services.map((entry) => entry.kind)).toEqual(["directory"]);
      expect(getCrisisResources(code).verifiedAt).toBe("");
    }
  });
  it("distinguishes urgent general health advice from dedicated crisis support", () => {
    expect(
      getCrisisResources("GB").services.find((entry) => entry.contact === "Call 111")?.kind,
    ).toBe("general_health");
    expect(getCrisisResources("IN").services[0]?.kind).toBe("mental_health");
  });
  it("a rejected database write cannot suppress safety guidance", async () => {
    const reply = immediateSafetyReply("I can't stay safe") ?? "";
    const persist = vi.fn().mockRejectedValue(new Error("write failed"));
    const delivery = await deliverSafetyFirst(reply, persist);
    expect(delivery.persisted).toBe(false);
    expect(delivery.result).toBeNull();
    expect(delivery.reply).toContain("local emergency services");
    expect(delivery.reply).toContain("trusted friend");
    expect(persist).toHaveBeenCalledOnce();
  });
});
