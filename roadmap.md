# N3:5 P0 & P1 Hardening Roadmap

## P0 — Privacy, Consent, Timezone, Safety
- [ ] P0-1: Genuine opt-in consent (additive migration for defaults, `seq` ordering, `source`/`reason` provenance, legacy revocation backfill, server-side enforcement, UI persistence/error states, unit tests)
- [ ] P0-2: Correct IANA timezone handling (remove `Europe/London` default, server-side `pg_timezone_names` validation, UTC fallback, preserve valid existing zones, browser capture at signup, timezone-consistent date grouping/check-ins/habits, settings selector, unit tests)
- [ ] P0-3: Crisis & safety hardening (verified country/region resource registry with global fallback, optional region selection with no IP/metadata guessing, improved deterministic safety net with negation/ambiguity handling & documented limitations, non-suppressible crisis delivery on DB write error, updated SafetyDialog, unit tests)

## P1 — Cloud Reliability, Persistence, Memory Foundations, Isolation
- [ ] P1-4: Cloud failure visibility & recoverability (check all snapshot query errors, distinguish loading/empty/failed/auth-expired states, bounded transient retry, optimistic rollback, confirmed-only success feedback + draft retention, duplicate submission prevention, redacted error logging, unit tests)
- [ ] P1-5: Deterministic approved-only memory retrieval service (no LLM connection, explicit consent checks, user-scoped bounded queries, exclude unapproved/dismissed/hypotheses, wire into companion stub, unit tests)
- [ ] P1-6: Account data isolation & privacy workflow verification (audit all 19 public tables + storage, block client forgery on `companion_messages`/`wellbeing_statements`/`memory_items`/`consents`, enforce child-row ownership, export user-scoping & completeness, OAuth recent-auth + password re-auth + verified storage cleanup on delete, isolation & workflow tests)

## Quality Gates
- [ ] Inspect generated SQL migrations & confirm all RLS policies remain enabled and linter is clean
- [ ] Run full test suite (`bunx vitest run`), lint (`bun run lint`), build (`bun run build`), and verify `/tmp/observability/build-errors.log`
- [ ] Browser verification of Demo Mode + signed-in Cloud Mode flows across routes without altering visual design