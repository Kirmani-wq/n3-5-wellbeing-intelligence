# N3:5 P0 integration report

## Scope

Continued from `850550a8ccc222f02d4682ebd53a114e8e3d1eb6`. Existing 0002 and all previously committed helper work were preserved. No visual system change, demo upload, LLM, insights pipeline, P1 cloud-reliability rollout, or export/deletion audit was undertaken. The existing memory helper received only the P0 authoritative-consent gate correction; it is not connected to an external model or newly exposed endpoint.

## Consent

- Separate AI processing, long-term memory, and optional insights controls use the current persisted consent rows, not preferences. Research remains off/unavailable; no research programme was introduced.
- Each explicit action is stamped in the database with current time, fixed `v2-opt-in` version, `user_action` source and grant/revoke reason. Clients cannot forge privileged provenance or future dates. Preferences are synchronized mirrors only.
- Only proven current-version explicit grants are accepted. Signup/default/legacy/unverified grants fail closed. Each category is read independently so a busy category cannot hide another category's revocation.
- Subsequent companion processing and existing memory retrieval reread uncached consent; intervening revocation discards optional context. AI-off still permits private note storage and essential deterministic safety support, not ordinary stub processing.
- Browser checks confirmed grant/revoke survives reload, memory does not imply AI processing, and failed saves/loads show errors instead of success/prechecked controls.

## Timezone

- Email signup sends the detected browser IANA timezone to the existing validated signup trigger. Missing/invalid values fall back to UTC. Valid existing profile timezones are not overwritten.
- Settings saves a validated timezone. Cloud check-in date keys, progress/chart labels, thread/reflection clock/date labels and habit completion day keys use it. Historical timestamps and completion dates are not rewritten. Prototype-only fixed demo dates remain untouched; existing streak-like visuals are demo labels, not a new cloud streak engine.
- An isolated check-in at `2026-11-25T20:00:00Z` grouped as `2026-11-26` under `Asia/Kolkata` and read back through Progress.
- **Incomplete:** automatic device capture for a newly created OAuth account. Such accounts retain UTC and can choose their timezone in Settings. Complete email-confirmation and Google OAuth signup journeys were not exercised.

## Safety resources and delivery

- Both demo and cloud companion paths show immediate deterministic human-support guidance before the request; server safety messages take precedence over ordinary replies even with optional consent off.
- Preference, conversation and metadata write failures cannot suppress safety guidance. A server result explicitly identifies unsuccessful persistence. Classified/system writes use privileged access only after authenticating the caller and verifying owned parent thread.
- Region selection is optional, explicitly chosen, and independent of IP/timezone/account metadata. Unknown regions use Find A Helpline and local emergency services. Negated spans no longer suppress separate explicit imminent-danger statements. Ambiguous phrases ask a direct question. Limitations remain documented; this is not a clinical assessment.
- **Source content checked on 2026-11-25:** [Samaritans](https://www.samaritans.org/how-we-can-help/contact-samaritan/talk-us-phone/), [NHS urgent support and Shout](https://www.nhs.uk/mental-health/feelings-symptoms-behaviours/behaviours/help-for-suicidal-thoughts/), [US SAMHSA 988](https://www.samhsa.gov/find-help/helplines), [Canada 988](https://www.canada.ca/en/public-health/services/mental-health-services/mental-health-get-help.html), [India Tele-MANAS 14416](https://www.pib.gov.in/PressReleseDetailm.aspx?PRID=2321522&lang=1&reg=1), [EU emergency 112](https://digital-strategy.ec.europa.eu/en/policies/112), [global directory](https://findahelpline.com/).
- Tele-MANAS is labelled mental-health counselling, NHS 111 general urgent health advice, and EU 112 emergency services—not all are dedicated suicide crisis lines. Removed the unconfirmed India alternate number/emergency registry entry, EU-wide 116123 assumption and unverified UAE/Saudi/Qatar numbers/hours. Those Gulf selections now provide the global directory/local emergency guidance without a verified-service claim.
- Verification means source text was inspected, not that phone lines were called or current service availability guaranteed. India's 112 source could not be fetched, so its number was omitted rather than falsely verified.

## Migrations and database verification

- `0002_n35_p0_p1_consent_timezone_isolation_hardening.sql`: unchanged. SHA-256 `4325114c0722682fb30b72d8d885a0fc6920521c72de01c0b757040d29d3aff9` matches connected migration history.
- Added/applied `0003_n35_p0_consent_action_stamps.sql` and `0004_n35_p0_consent_preference_mirrors.sql` using the managed migration tool. Both hashes match connected history and the live functions/defaults were inspected. No destructive SQL or resets.
- All 19 public tables retain RLS. Database linter reported no issues. This is not a claim that the deferred full P1 isolation/storage/export audit was completed.
- Live isolated signup rows were inspected: all four categories start false with `signup_default` provenance.

## Verification

| Check | Actual outcome |
|---|---|
| `bunx vitest run` | 67 passed, 8 test files passed |
| `bun run lint` | Failed: 1,415 formatting errors, 8 warnings in unchanged baseline code |
| Baseline `bun run --cwd /tmp/n35-baseline lint` | Failed: 1,480 errors, 8 warnings before this work |
| `bunx eslint <all changed TS/TSX files>` | Passed: 0 errors, 1 existing fast-refresh warning |
| Platform automatic typecheck + production build | Latest log: `build OK`; manual typecheck/build commands were not run |
| Database linter | No issues |
| `git diff --check` | Passed |
| Playwright signed-in P0 checks | Grant/revoke/read-back, error feedback, timezone/progress grouping, crisis persistence/read-back and blocked-request safety passed; no page errors in captured flow |
| Playwright demo/mobile | Local safety guidance rendered at 390px without cloud consent/persistence |

Existing `/`, Companion, Wellbeing, Insights, Habits, Progress, Settings and Auth opened successfully; every existing content route retains its app-specific head metadata. No claim of exhaustive auth-provider, all-interaction or pixel-perfect regression testing.

## Files changed

- Consent: `src/lib/consent.ts`, `consent-service.ts`, `consent.functions.ts`; `src/components/settings/CloudConsentControls.tsx`.
- Timezone/preferences: `src/lib/timezone.ts`, `profile-preferences.functions.ts`, `wellbeing-cloud.ts`; `src/components/settings/CloudTimezoneControl.tsx`; `src/routes/auth.tsx`, `settings.tsx`.
- Safety and P0 integration: `src/lib/crisis-resources.ts`, `safety.ts`, `safety-delivery.ts`, `companion.functions.ts`, `memory-retrieval.ts`; `src/components/layout/SafetyDialog.tsx`; `src/state/use-cloud-wellbeing.ts`, `wellbeing-context.ts`, `wellbeing-store.tsx`; `src/types/wellbeing.ts`.
- Tests: `src/lib/safety.test.ts`, `consent.test.ts`, `timezone.test.ts`, `safety-delivery.test.ts`, `companion.functions.test.ts`, `memory-consent.test.ts`.
- Managed migrations: 0003, 0004 and their generated journal/snapshot metadata. Existing 0002 was not edited.
- Documentation: `AGENTS.md`, `roadmap.md`, this report. `src/lib/redaction.ts` was preserved unchanged.

## Remaining P0/quality blockers

1. New OAuth-account device timezone initialization is incomplete; UTC fallback and explicit Settings selection are available.
2. Full-project lint remains red due to baseline formatting debt. Unrelated files were deliberately not mass-reformatted under this scope.
3. Email confirmation/Google OAuth signup journeys were not verified end-to-end. No live AI model was connected.