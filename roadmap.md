# N3:5 P0 & P1 Hardening Roadmap

## P0 — Privacy, Consent, Timezone, Safety
- [x] P0-1: Genuine opt-in consent (authoritative independent AI/memory/insights controls; database-stamped actions; legacy grants rejected; grant/revoke and failed-save/read browser checks; research stays unavailable/off)
- [ ] P0-2: Correct IANA timezone handling (remove `Europe/London` default, server-side `pg_timezone_names` validation, UTC fallback, preserve valid existing zones, browser capture at signup, timezone-consistent date grouping/check-ins/habits, settings selector, unit tests)
  - [x] Email signup browser capture, validated Settings timezone, stored-zone check-in/progress labels and habit completion calendar keys; timezone persistence and midnight-boundary check verified.
  - [ ] Automatic browser timezone capture for newly created OAuth accounts is not implemented; those retain safe UTC and can explicitly select their timezone in Settings. Full email confirmation/OAuth signup journeys were not exercised.
- [x] P0-3: Crisis & safety integration (checked source-based registry; removed unverified Gulf numbers and EU-wide counselling number; optional explicit region; documented deterministic limitations; immediate browser safety plus server fallback; blocked-request and mobile-demo checks)

## P1 — Cloud Reliability, Persistence, Memory Foundations, Isolation
- [ ] P1-4: Cloud failure visibility & recoverability (check all snapshot query errors, distinguish loading/empty/failed/auth-expired states, bounded transient retry, optimistic rollback, confirmed-only success feedback + draft retention, duplicate submission prevention, redacted error logging, unit tests)
- [ ] P1-5: Deterministic approved-only memory retrieval service (no LLM connection, explicit consent checks, user-scoped bounded queries, exclude unapproved/dismissed/hypotheses, wire into companion stub, unit tests)
- [ ] P1-6: Account data isolation & privacy workflow verification (audit all 19 public tables + storage, block client forgery on `companion_messages`/`wellbeing_statements`/`memory_items`/`consents`, enforce child-row ownership, export user-scoping & completeness, OAuth recent-auth + password re-auth + verified storage cleanup on delete, isolation & workflow tests)

## Quality Gates
- [x] Inspect generated SQL migrations & confirm all 19 public tables retain RLS and database linter reports no issues; 0002 hash matches connected history, additive 0003/0004 confirmed.
- [ ] Run full test suite (`bunx vitest run`), lint (`bun run lint`), build (`bun run build`), and verify `/tmp/observability/build-errors.log`
  - [x] Full tests: 67 passed across 8 files; changed-file ESLint passes with one existing warning; automatic typecheck/production build reports `build OK`.
  - [ ] Full-project lint remains blocked by 1,415 pre-existing formatting errors (baseline: 1,480 errors). Manual build/typecheck commands were not run; platform checks ran automatically.
- [ ] Browser verification of Demo Mode + signed-in Cloud Mode flows across routes without altering visual design
  - [x] P0-only browser flows: persisted grant/revoke, independent categories, failed consent save/load, timezone reload, UTC-boundary progress, saved crisis message read-back, failed-request guidance, mobile demo safety, existing route opening.
  - [ ] Full P1 interaction/export/deletion/auth-provider regression audit deferred by explicit scope.