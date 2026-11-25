const EMAIL_PATTERN = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const JWT_PATTERN = /eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/g;
const BEARER_PATTERN = /Bearer\s+[A-Za-z0-9._~+/-]+=*/gi;
const SUPABASE_KEY_PATTERN = /\bsb_(publishable|secret)_[A-Za-z0-9_-]+/g;
const SECRET_FIELD_PATTERN =
  /\b(password|passwd|secret|token|authorization|apikey|api_key|cookie)\s*[:=]\s*["']?[^\s"',;}]+["']?/gi;

const SENSITIVE_META_KEYS = new Set([
  "content",
  "note",
  "text",
  "message",
  "reflection",
  "prompt",
  "password",
  "currentPassword",
  "newPassword",
  "token",
  "accessToken",
  "refreshToken",
  "email",
  "displayName",
  "userNote",
]);

export function redactSensitiveText(input: string): string {
  return input
    .replace(BEARER_PATTERN, "Bearer [REDACTED]")
    .replace(JWT_PATTERN, "[REDACTED_JWT]")
    .replace(SUPABASE_KEY_PATTERN, "[REDACTED_KEY]")
    .replace(SECRET_FIELD_PATTERN, "$1=[REDACTED]")
    .replace(EMAIL_PATTERN, "[REDACTED_EMAIL]")
    .slice(0, 500);
}

export function extractSafeErrorSummary(error: unknown): {
  code?: string;
  status?: number;
  message: string;
} {
  if (error instanceof Response) {
    return { status: error.status, message: `HTTP ${error.status}` };
  }
  if (error instanceof Error) {
    const extra = error as Error & { code?: unknown; status?: unknown };
    const summary: { code?: string; status?: number; message: string } = {
      message: redactSensitiveText(error.message || error.name),
    };
    if (typeof extra.code === "string") summary.code = extra.code;
    if (typeof extra.status === "number") summary.status = extra.status;
    return summary;
  }
  if (error && typeof error === "object") {
    const obj = error as Record<string, unknown>;
    const rawMsg = typeof obj["message"] === "string" ? obj["message"] : "Unknown error";
    const summary: { code?: string; status?: number; message: string } = {
      message: redactSensitiveText(rawMsg),
    };
    if (typeof obj["code"] === "string") summary.code = obj["code"];
    if (typeof obj["status"] === "number") summary.status = obj["status"];
    return summary;
  }
  return { message: redactSensitiveText(String(error ?? "Unknown error")) };
}

export function sanitizeTelemetryContext(
  context: Record<string, unknown>,
): Record<string, unknown> {
  const safe: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(context)) {
    if (SENSITIVE_META_KEYS.has(key)) {
      safe[key] = "[REDACTED]";
    } else if (typeof value === "string") {
      safe[key] = redactSensitiveText(value);
    } else if (typeof value === "number" || typeof value === "boolean" || value === null) {
      safe[key] = value;
    }
  }
  return safe;
}

export function logSafeError(
  scope: string,
  error: unknown,
  meta?: Record<string, unknown>,
): void {
  const summary = extractSafeErrorSummary(error);
  const safeMeta = meta ? sanitizeTelemetryContext(meta) : undefined;
  if (safeMeta && Object.keys(safeMeta).length > 0) {
    console.error(`[N3:5:${scope}]`, summary, safeMeta);
  } else {
    console.error(`[N3:5:${scope}]`, summary);
  }
}