export type VerifiedRegionCode = "GLOBAL" | "IN" | "GB" | "US" | "CA" | "EU" | "AE" | "SA" | "QA";

export interface CrisisServiceEntry {
  name: string;
  contact: string;
  availability: string;
  notes: string;
  officialSourceUrl: string;
  kind?: "crisis" | "mental_health" | "general_health" | "emergency" | "directory";
}

export interface CrisisRegionBundle {
  code: VerifiedRegionCode;
  label: string;
  emergencyGuidance: string;
  services: CrisisServiceEntry[];
  globalDirectoryUrl: string;
  verifiedAt: string;
}

export const GLOBAL_HELPLINE_DIRECTORY_URL = "https://findahelpline.com/";

/**
 * Sources reviewed on 2026-11-25. Verification means source content was checked,
 * not that a service was contacted or availability guaranteed. Unverified regional
 * services are omitted. Unlisted countries MUST fall back to GLOBAL rather
 * than guessing from IP, timezone, or account metadata.
 */
const directory: CrisisServiceEntry = {
  name: "Find A Helpline — global support directory",
  contact: "https://findahelpline.com/",
  availability: "Availability varies by service",
  notes: "Choose your country and language; this is a directory, not an emergency responder.",
  officialSourceUrl: GLOBAL_HELPLINE_DIRECTORY_URL,
  kind: "directory",
};
function bundle(
  code: VerifiedRegionCode,
  label: string,
  emergencyGuidance: string,
  services: CrisisServiceEntry[],
  verifiedAt = "2026-11-25",
): CrisisRegionBundle {
  return {
    code,
    label,
    emergencyGuidance,
    services,
    globalDirectoryUrl: GLOBAL_HELPLINE_DIRECTORY_URL,
    verifiedAt,
  };
}
const localEmergency =
  "If you are in immediate danger, contact your local emergency services right away.";
export const CRISIS_RESOURCE_REGISTRY: Record<VerifiedRegionCode, CrisisRegionBundle> = {
  GLOBAL: bundle("GLOBAL", "Global / Other country", localEmergency, [directory]),
  IN: bundle("IN", "India", localEmergency, [
    {
      name: "Tele-MANAS — mental health counselling (not emergency dispatch)",
      contact: "Call 14416",
      availability: "24/7, toll-free",
      notes:
        "National mental health counselling and referral; not a dedicated emergency response line.",
      kind: "mental_health",
      officialSourceUrl: "https://www.pib.gov.in/PressReleseDetailm.aspx?PRID=2321522&lang=1&reg=1",
    },
  ]),
  GB: bundle(
    "GB",
    "United Kingdom",
    "If your life is in immediate danger, call 999 for an ambulance or go to A&E.",
    [
      {
        name: "Samaritans — emotional and crisis support",
        contact: "Call 116 123",
        availability: "24/7, free",
        notes: "Confidential listening support, with safeguarding exceptions.",
        kind: "crisis",
        officialSourceUrl:
          "https://www.samaritans.org/how-we-can-help/contact-samaritan/talk-us-phone/",
      },
      {
        name: "NHS 111 — urgent health advice",
        contact: "Call 111",
        availability: "24/7",
        notes: "General urgent health advice, not a dedicated suicide crisis line.",
        kind: "general_health",
        officialSourceUrl:
          "https://www.nhs.uk/mental-health/feelings-symptoms-behaviours/behaviours/help-for-suicidal-thoughts/",
      },
      {
        name: "Shout — crisis text support",
        contact: 'Text "SHOUT" to 85258',
        availability: "24/7",
        notes: "Text-based support.",
        kind: "crisis",
        officialSourceUrl:
          "https://www.nhs.uk/mental-health/feelings-symptoms-behaviours/behaviours/help-for-suicidal-thoughts/",
      },
    ],
  ),
  US: bundle("US", "United States", "If you are in immediate danger, call 911.", [
    {
      name: "988 Suicide & Crisis Lifeline",
      contact: "Call or text 988",
      availability: "24/7, toll-free",
      notes: "Crisis support, not emergency dispatch.",
      kind: "crisis",
      officialSourceUrl: "https://www.samhsa.gov/find-help/helplines",
    },
  ]),
  CA: bundle(
    "CA",
    "Canada",
    "If you are in immediate danger or need urgent medical support, call 911.",
    [
      {
        name: "9-8-8: Suicide Crisis Helpline",
        contact: "Call or text 988",
        availability: "24/7, English and French",
        notes: "Suicide crisis support, not emergency dispatch.",
        kind: "crisis",
        officialSourceUrl:
          "https://www.canada.ca/en/public-health/services/mental-health-services/mental-health-get-help.html",
      },
    ],
  ),
  EU: bundle(
    "EU",
    "European Union",
    "If you are in immediate danger anywhere in the EU, call 112.",
    [
      {
        name: "EU emergency services — not a counselling line",
        contact: "Call 112",
        availability: "Free across the EU",
        notes: "Ambulance, fire or police for emergencies only.",
        kind: "emergency",
        officialSourceUrl: "https://digital-strategy.ec.europa.eu/en/policies/112",
      },
    ],
  ),
  // No current official availability verified for these lines: directory only, no guessed hotline.
  AE: bundle("AE", "United Arab Emirates", localEmergency, [directory], ""),
  SA: bundle("SA", "Saudi Arabia", localEmergency, [directory], ""),
  QA: bundle("QA", "Qatar", localEmergency, [directory], ""),
};

export const REGION_SELECTOR_OPTIONS: { code: VerifiedRegionCode; label: string }[] = [
  { code: "GLOBAL", label: "Not set / Other country (Global directory)" },
  { code: "IN", label: "India" },
  { code: "GB", label: "United Kingdom" },
  { code: "US", label: "United States" },
  { code: "CA", label: "Canada" },
  { code: "EU", label: "European Union" },
  { code: "AE", label: "United Arab Emirates" },
  { code: "SA", label: "Saudi Arabia" },
  { code: "QA", label: "Qatar" },
];

export function normalizeRegionCode(code?: string | null): VerifiedRegionCode {
  if (!code) return "GLOBAL";
  const upper = code.trim().toUpperCase() as VerifiedRegionCode;
  return Object.hasOwn(CRISIS_RESOURCE_REGISTRY, upper) ? upper : "GLOBAL";
}

export function getCrisisResources(countryCode?: string | null): CrisisRegionBundle {
  return CRISIS_RESOURCE_REGISTRY[normalizeRegionCode(countryCode)];
}

export function formatCrisisEscalationReply(
  countryCode?: string | null,
  options?: { ambiguous?: boolean },
): string {
  const bundle = getCrisisResources(countryCode);
  const lines: string[] = [];

  if (options?.ambiguous) {
    lines.push(
      "What you shared sounds heavy, and I want to check in directly rather than assume: are you having thoughts of hurting yourself or feeling unsafe right now?",
    );
  } else {
    lines.push(
      "Thank you for saying this out loud. What you are carrying sounds heavy, and right now direct human support matters more than an app.",
    );
  }

  lines.push("");
  lines.push(
    "N3:5 is a reflective wellbeing tool — not a crisis service, therapist, or emergency responder. Please consider connecting with someone who can support you right now:",
  );
  lines.push(`• Immediate danger: ${bundle.emergencyGuidance}`);

  for (const service of bundle.services) {
    lines.push(`• ${service.name}: ${service.contact} (${service.availability}). ${service.notes}`);
  }

  if (bundle.code !== "GLOBAL") {
    lines.push(
      `• Elsewhere or additional lines: Visit ${bundle.globalDirectoryUrl} for local support options and current availability.`,
    );
  }

  lines.push("");
  lines.push(
    "If you can, consider letting a trusted friend, family member, or someone nearby know you would like company right now. You can also choose a country in Safety & Human Support at any time.",
  );

  return lines.join("\n");
}
