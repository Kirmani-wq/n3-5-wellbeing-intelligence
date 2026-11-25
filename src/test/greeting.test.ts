import { describe, expect, it } from "vitest";
import { INITIAL_PREFERENCES } from "@/data/demo-data";
import { extractFirstName, formatHomeGreeting, getProfileInitial } from "@/lib/greeting";

describe("time-aware Home greeting and profile name rules", () => {
  it("uses morning, afternoon, and evening based on local hour without inventing a fallback name", () => {
    expect(formatHomeGreeting(8, "")).toBe("Good morning");
    expect(formatHomeGreeting(14, null)).toBe("Good afternoon");
    expect(formatHomeGreeting(20, "   ")).toBe("Good evening");
  });

  it("appends only the user's actual first name when profile name is available", () => {
    expect(formatHomeGreeting(9, "Iqra Kirmani")).toBe("Good morning, Iqra");
    expect(formatHomeGreeting(15, "Sam")).toBe("Good afternoon, Sam");
    expect(formatHomeGreeting(19, "  Maya Patel  ")).toBe("Good evening, Maya");
    expect(extractFirstName("Iqra Kirmani")).toBe("Iqra");
    expect(getProfileInitial("Iqra Kirmani")).toBe("I");
    expect(getProfileInitial("")).toBeNull();
  });

  it("ships without any hardcoded fictional user name in default preferences", () => {
    expect(INITIAL_PREFERENCES.displayName).toBe("");
  });
});