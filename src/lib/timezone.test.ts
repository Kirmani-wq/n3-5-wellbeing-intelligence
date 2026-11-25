import { describe, expect, it, vi } from "vitest";
import {
  detectBrowserTimezone,
  getIsoDateInTimezone,
  getHourInTimezone,
  isValidIanaTimezone,
  normalizeTimezone,
  formatRelativeDateInTimezone,
} from "@/lib/timezone";

describe("Stored IANA calendar days", () => {
  it.each(["UTC", "Asia/Kolkata", "Europe/London", "America/New_York", "Etc/UTC"])(
    "preserves valid existing %s",
    (zone) => {
      expect(isValidIanaTimezone(zone)).toBe(true);
      expect(normalizeTimezone(zone)).toBe(zone);
    },
  );
  it.each(["", "invalid", "Factory", "Europe/NotAPlace", undefined, null])(
    "invalid/missing %s falls back to UTC",
    (zone) => {
      expect(isValidIanaTimezone(zone)).toBe(false);
      expect(normalizeTimezone(zone)).toBe("UTC");
    },
  );
  it("detects a supported browser zone", () => {
    expect(isValidIanaTimezone(detectBrowserTimezone())).toBe(true);
  });
  it("falls back when device detection fails", () => {
    const probe = vi.spyOn(Intl, "DateTimeFormat").mockImplementationOnce(() => {
      throw new Error("Unavailable");
    });
    expect(detectBrowserTimezone()).toBe("UTC");
    probe.mockRestore();
  });
  it("does not truncate UTC timestamps into the wrong India calendar day", () => {
    expect(getIsoDateInTimezone("2026-11-25T20:00:00Z", "Asia/Kolkata")).toBe("2026-11-26");
  });
  it("preserves the previous calendar day west of UTC", () => {
    expect(getIsoDateInTimezone("2026-11-26T01:00:00Z", "America/Los_Angeles")).toBe("2026-11-25");
  });
  it("groups today by stored timezone, not the device day", () => {
    expect(
      formatRelativeDateInTimezone(
        "2026-11-25T23:30:00Z",
        "Asia/Kolkata",
        new Date("2026-11-26T01:00:00Z"),
      ),
    ).toBe("Today");
  });
  it("handles DST transitions without shifting the calendar day", () => {
    expect(getIsoDateInTimezone("2026-03-08T07:30:00Z", "America/New_York")).toBe("2026-03-08");
    expect(getHourInTimezone(new Date("2026-03-08T07:30:00Z"), "America/New_York")).toBe(3);
  });
});
