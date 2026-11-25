export const FALLBACK_TIMEZONE = "UTC";

const IANA_SHAPE_REGEX = /^[A-Za-z_]+(?:\/[A-Za-z0-9_+-]+){1,2}$/;

let cachedSupportedZones: Set<string> | null = null;

function getSupportedIanaSet(): Set<string> | null {
  if (cachedSupportedZones) return cachedSupportedZones;
  try {
    const intlAny = Intl as typeof Intl & { supportedValuesOf?: (key: string) => string[] };
    if (typeof intlAny.supportedValuesOf === "function") {
      const list = intlAny.supportedValuesOf("timeZone");
      const set = new Set<string>(list);
      set.add("UTC");
      set.add("Etc/UTC");
      cachedSupportedZones = set;
      return set;
    }
  } catch {
    // Fall back to DateTimeFormat probe
  }
  return null;
}

export function isValidIanaTimezone(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed || trimmed === "Factory") return false;
  if (trimmed !== "UTC" && !IANA_SHAPE_REGEX.test(trimmed)) return false;

  const supported = getSupportedIanaSet();
  if (supported) {
    return supported.has(trimmed);
  }

  try {
    new Intl.DateTimeFormat("en-US", { timeZone: trimmed });
    return true;
  } catch {
    return false;
  }
}

export function normalizeTimezone(value: unknown): string {
  if (isValidIanaTimezone(value)) {
    return value.trim();
  }
  return FALLBACK_TIMEZONE;
}

export function detectBrowserTimezone(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return normalizeTimezone(tz);
  } catch {
    return FALLBACK_TIMEZONE;
  }
}

export function getIsoDateInTimezone(input: Date | string, timeZone: string): string {
  const date = typeof input === "string" ? new Date(input) : input;
  if (Number.isNaN(date.getTime())) {
    return getIsoDateInTimezone(new Date(), timeZone);
  }
  const safeZone = normalizeTimezone(timeZone);
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: safeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const year = parts.find((p) => p.type === "year")?.value ?? "1970";
  const month = parts.find((p) => p.type === "month")?.value ?? "01";
  const day = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${year}-${month}-${day}`;
}

export function formatRelativeDateInTimezone(
  iso: string,
  timeZone: string,
  now: Date = new Date(),
): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "Recent";
  const safeZone = normalizeTimezone(timeZone);
  if (getIsoDateInTimezone(parsed, safeZone) === getIsoDateInTimezone(now, safeZone)) {
    return "Today";
  }
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: safeZone,
    day: "numeric",
    month: "short",
  }).format(parsed);
}

export function formatClockInTimezone(iso: string, timeZone: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "";
  const safeZone = normalizeTimezone(timeZone);
  return new Intl.DateTimeFormat(undefined, {
    timeZone: safeZone,
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsed);
}

export function getHourInTimezone(date: Date, timeZone: string): number {
  const safeZone = normalizeTimezone(timeZone);
  const hourPart = new Intl.DateTimeFormat("en-US", {
    timeZone: safeZone,
    hour: "2-digit",
    hourCycle: "h23",
  })
    .formatToParts(date)
    .find((p) => p.type === "hour")?.value;
  const parsed = Number.parseInt(hourPart ?? "", 10);
  return Number.isFinite(parsed) ? parsed % 24 : date.getHours();
}

export const COMMON_TIMEZONE_OPTIONS: string[] = [
  "UTC",
  "Asia/Kolkata",
  "Asia/Dubai",
  "Asia/Riyadh",
  "Asia/Qatar",
  "Europe/London",
  "Europe/Berlin",
  "Europe/Paris",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "America/Toronto",
  "Asia/Singapore",
  "Asia/Tokyo",
  "Australia/Sydney",
];