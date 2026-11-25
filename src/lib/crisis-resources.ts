export type VerifiedRegionCode =
  | "GLOBAL"
  | "IN"
  | "GB"
  | "US"
  | "CA"
  | "EU"
  | "AE"
  | "SA"
  | "QA";

export interface CrisisServiceEntry {
  name: string;
  contact: string;
  availability: string;
  notes: string;
  officialSourceUrl: string;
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
 * Central, verified crisis & mental health support registry.
 * Every country entry below has been verified against official government or
 * primary provider sources. Unlisted countries MUST fall back to GLOBAL rather
 * than guessing from IP, timezone, or account metadata.
 */
export const CRISIS_RESOURCE_REGISTRY: Record<VerifiedRegionCode, CrisisRegionBundle> = {
  GLOBAL: {
    code: "GLOBAL",
    label: "Global / Other country",
    emergencyGuidance:
      "If you are in immediate physical danger, contact your local emergency services right away.",
    services: [
      {
        name: "Find A Helpline (Global Verified Directory)",
        contact: "findahelpline.com",
        availability: "Free, confidential helplines across 176+ countries",
        notes: "Find verified phone, text, and online crisis support in your country and language.",
        officialSourceUrl: "https://findahelpline.com/",
      },
    ],
    globalDirectoryUrl: GLOBAL_HELPLINE_DIRECTORY_URL,
    verifiedAt: "2026-11-25",
  },
  IN: {
    code: "IN",
    label: "India",
    emergencyGuidance: "If you are in immediate danger, call 112 (Emergency Response Support System).",
    services: [
      {
        name: "Tele-MANAS (Ministry of Health & Family Welfare)",
        contact: "Call 14416 or 1800-891-4416",
        availability: "24/7, free and confidential",
        notes: "National mental health counselling available in around 20 languages.",
        officialSourceUrl: "https://telemanas.mohfw.gov.in/",
      },
      {
        name: "ERSS National Emergency Number",
        contact: "Call 112",
        availability: "24/7 across all Indian States and UTs",
        notes: "Unified emergency response for police, medical, and urgent danger.",
        officialSourceUrl: "https://www.112.gov.in/",
      },
    ],
    globalDirectoryUrl: GLOBAL_HELPLINE_DIRECTORY_URL,
    verifiedAt: "2026-11-25",
  },
  GB: {
    code: "GB",
    label: "United Kingdom",
    emergencyGuidance: "If your life is in immediate danger, call 999 or go to A&E.",
    services: [
      {
        name: "Samaritans",
        contact: "Call 116 123",
        availability: "24/7, free and confidential",
        notes: "Listening support from any phone, without credit needed.",
        officialSourceUrl: "https://www.samaritans.org/how-we-can-help/contact-samaritan/talk-us-phone/",
      },
      {
        name: "NHS 111",
        contact: "Call 111",
        availability: "24/7",
        notes: "Urgent mental health support and clinical guidance.",
        officialSourceUrl:
          "https://www.nhs.uk/mental-health/feelings-symptoms-behaviours/behaviours/help-for-suicidal-thoughts/",
      },
      {
        name: "Shout Text Line",
        contact: 'Text "SHOUT" to 85258',
        availability: "24/7, free and confidential",
        notes: "Text-based crisis support if you prefer not to speak on the phone.",
        officialSourceUrl:
          "https://www.nhs.uk/mental-health/feelings-symptoms-behaviours/behaviours/help-for-suicidal-thoughts/",
      },
    ],
    globalDirectoryUrl: GLOBAL_HELPLINE_DIRECTORY_URL,
    verifiedAt: "2026-11-25",
  },
  US: {
    code: "US",
    label: "United States",
    emergencyGuidance: "If you are in immediate danger, call 911.",
    services: [
      {
        name: "988 Suicide & Crisis Lifeline (SAMHSA)",
        contact: "Call or text 988",
        availability: "24/7, free and confidential",
        notes: "Trained crisis counselors available by phone or text nationwide.",
        officialSourceUrl: "https://www.samhsa.gov/find-help/helplines",
      },
    ],
    globalDirectoryUrl: GLOBAL_HELPLINE_DIRECTORY_URL,
    verifiedAt: "2026-11-25",
  },
  CA: {
    code: "CA",
    label: "Canada",
    emergencyGuidance: "If you are in immediate danger, call 911.",
    services: [
      {
        name: "9-8-8: Suicide Crisis Helpline",
        contact: "Call or text 988",
        availability: "24/7, free and bilingual (English & French)",
        notes: "Confidential suicide prevention and crisis support across Canada.",
        officialSourceUrl:
          "https://www.canada.ca/en/public-health/services/mental-health-services/mental-health-get-help.html",
      },
    ],
    globalDirectoryUrl: GLOBAL_HELPLINE_DIRECTORY_URL,
    verifiedAt: "2026-11-25",
  },
  EU: {
    code: "EU",
    label: "European Union",
    emergencyGuidance: "If you are in immediate danger anywhere in the EU, call 112.",
    services: [
      {
        name: "EU Single Emergency Number",
        contact: "Call 112",
        availability: "24/7, free across all EU member states",
        notes: "Connects to local ambulance, medical, and emergency services.",
        officialSourceUrl:
          "https://europa.eu/youreurope/citizens/travel/security-and-emergencies/emergency/faq/index_en.htm",
      },
      {
        name: "European Emotional Support Helpline",
        contact: "Call 116 123 (where active) or check findahelpline.com",
        availability: "Free; country availability varies across EU member states",
        notes: "Use Find A Helpline to confirm your local country crisis number.",
        officialSourceUrl:
          "https://europa.eu/youreurope/citizens/travel/security-and-emergencies/emergency/faq/index_en.htm",
      },
    ],
    globalDirectoryUrl: GLOBAL_HELPLINE_DIRECTORY_URL,
    verifiedAt: "2026-11-25",
  },
  AE: {
    code: "AE",
    label: "United Arab Emirates",
    emergencyGuidance: "If you are in immediate danger, call 999 (or local emergency services).",
    services: [
      {
        name: "National Mental Support Line",
        contact: "Call or WhatsApp 800-HOPE (8004673)",
        availability: "8:00 AM – 8:00 PM daily (12:00 PM – 12:00 AM during Ramadan)",
        notes: "Confidential mental support for UAE residents; use Find A Helpline or 999 outside hours.",
        officialSourceUrl: "https://hope.hw.gov.ae/",
      },
    ],
    globalDirectoryUrl: GLOBAL_HELPLINE_DIRECTORY_URL,
    verifiedAt: "2026-11-25",
  },
  SA: {
    code: "SA",
    label: "Saudi Arabia",
    emergencyGuidance:
      "If you are in immediate medical danger, call 997 (ambulance) or 911 (unified emergency where active).",
    services: [
      {
        name: "Ministry of Health 937 Service Center",
        contact: "Call 937",
        availability: "24/7",
        notes: "Official MoH medical consultation and health support.",
        officialSourceUrl: "https://www.moh.gov.sa/en/937/pages/default.aspx",
      },
      {
        name: "National Center for Mental Health Promotion (Qareboon)",
        contact: "Call 920033360 or use the Qareboon app",
        availability: "Official free psychological counseling service",
        notes: "Supervised psychological and mental health counseling in Arabic.",
        officialSourceUrl: "https://my.gov.sa/en/services/116567",
      },
    ],
    globalDirectoryUrl: GLOBAL_HELPLINE_DIRECTORY_URL,
    verifiedAt: "2026-11-25",
  },
  QA: {
    code: "QA",
    label: "Qatar",
    emergencyGuidance: "If you are in immediate danger, call 999.",
    services: [
      {
        name: "National Mental Health Helpline (Hamad Medical Corporation)",
        contact: "Call 16000 (select Arabic or English, press 4 for Mental Health)",
        availability: "9:00 AM – 5:00 PM, Saturday to Thursday (free & confidential)",
        notes: "Staffed by mental health professionals; use 999 or Find A Helpline outside hours.",
        officialSourceUrl:
          "https://www.hamad.qa/EN/Hospitals-and-services/HMC-Mental-Health-Service/Documents/Mental-Health-Helpline-Part3-EN.pdf",
      },
    ],
    globalDirectoryUrl: GLOBAL_HELPLINE_DIRECTORY_URL,
    verifiedAt: "2026-11-25",
  },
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
  return upper in CRISIS_RESOURCE_REGISTRY ? upper : "GLOBAL";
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
    lines.push(`• ${service.name}: ${service.contact} (${service.availability}).`);
  }

  if (bundle.code !== "GLOBAL") {
    lines.push(
      `• Elsewhere or additional lines: Visit ${bundle.globalDirectoryUrl} for verified free helplines worldwide.`,
    );
  }

  lines.push("");
  lines.push(
    "If you can, consider letting a trusted friend, family member, or someone nearby know you would like company right now. You can also choose a country in Safety & Human Support at any time.",
  );

  return lines.join("\n");
}