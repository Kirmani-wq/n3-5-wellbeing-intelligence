# N3:5 Backend Architecture Assessment and Plan

Nothing changes in the app until this is approved. Screens, design, routes and interactions stay as they are. Each phase swaps what's behind the screens, not the screens themselves.

## What exists today (checked)

- One app-wide data store (`wellbeing-store.tsx` + `wellbeing-context.ts`) holds everything in the browser (key `n35-prototype-demo-v4`) and exposes about 25 actions (logCheckIn, addStatement, confirmHypothesis, updateInsightStatus, toggleHabit, sendCompanionMessage, updatePreferences, clearAiHypotheses, resetDemoState and others).
- Typed models in `src/types/wellbeing.ts`: WellbeingStatement (source confirmed/hypothesis), WellbeingInsight (confidence, status), DailyHabit, AdhdTaskPlan, DailyCheckIn, CompanionThread/Message, ProgressGoal, InterventionReflection, UserPreferences.
- Demo content and a canned local companion reply in `src/data/demo-data.ts`.
- Greeting already reads a profile name, with a neutral fallback.

### Reusable
- The context interface is a clean seam: screens only call `useWellbeing()`. We keep that interface and change what the provider does inside, so the UI doesn't change.
- The types map almost 1:1 to tables. The provenance model (confirmed vs hypothesis vs demo) already matches requirement 8.
- The 8 dimension IDs become a fixed enum in the database.
- `generateLocalCompanionReply` stays as the "no model yet" stand-in on the server.

### Problems to fix along the way
1. One big provider: every screen re-renders on every change, and there's no loading or error state. Move to per-area TanStack Query hooks behind the same context API.
2. The updates are synchronous and instant. Database writes need optimistic updates plus rollback.
3. IDs are made in the browser and timestamps are display strings. Switch to UUIDs from the database and ISO timestamps, formatted in the UI.
4. Demo and real data are mixed into one state. Real accounts need a separate, explicit demo mode.
5. The companion reply runs in the browser. It has to move to the server before any real model is added.
6. The "no auth/database" rule in AGENTS.md will be replaced once this plan is approved.

## A. System architecture

```text
Browser (existing screens)
  └─ useWellbeing() facade ──> TanStack Query hooks
        ├─ direct reads/writes (browser client, RLS-enforced)
        └─ server functions (createServerFn + requireSupabaseAuth)
              ├─ companion turn (safety screen -> stub/AI -> save)
              ├─ insight generation (later)
              ├─ export / permanent delete
              └─ Lovable AI Gateway (phase 5, key server-only)
Lovable Cloud: Postgres + Auth + Storage (exports)
```
- Simple CRUD (check-ins, habits, goals, statement edits) goes straight from the browser under RLS.
- Anything that involves AI, safety, export or deletion runs only in server functions.
- No Edge Functions and no secrets in the browser.

## B. Database schema (all in `public`, every row scoped by `user_id`)

| Table | Key columns |
|---|---|
| profiles | id = auth.users.id, display_name, timezone, onboarding_state, created_at |
| user_preferences | user_id PK, tone, pace default, reminder settings, voice_opt_in |
| consents | id, user_id, consent_type (memory, ai_processing, insights, research_none), granted bool, version, granted_at, revoked_at (append-only history) |
| wellbeing_dimensions | id enum (8 fixed), label, description (reference data, read-only) |
| wellbeing_statements | id, user_id, dimension_id, text, provenance (user_confirmed, ai_hypothesis), status (active, dismissed), source_message_id null, confirmed_at, created/updated |
| insights | id, user_id, title, body, confidence enum, status (active, confirmed, dismissed), user_note, dismiss_reason, provenance always ai_hypothesis, model_version |
| insight_evidence | insight_id, user_id, source_type (check_in, message, statement, reflection), source_id |
| check_ins | id, user_id, mood_label, mood_level, energy_level, note, logged_at |
| habits | id, user_id, title, cue, period, duration, low_capacity_friendly, archived |
| habit_completions | id, user_id, habit_id, completed_on (date), unique(habit_id, completed_on) |
| task_plans / task_steps | ADHD breakdown: title, why_heavy; steps text, minutes, done, position |
| goals | id, user_id, title, status, target notes |
| intervention_reflections | id, user_id, practice, context, helpfulness, note |
| companion_threads | id, user_id, title, created/updated |
| companion_messages | id, thread_id, user_id, role (user, assistant, system_safety), content, safety_flag, created_at |
| memory_items | id, user_id, content, dimension_id null, origin (user_saved, ai_suggested), approved bool, approved_at, source_message_id |
| safety_events | id, user_id, message_id, level (none, concern, crisis), action_taken, created_at (no extra content copied) |
| data_requests | id, user_id, type (export, delete), status, file_path, requested/completed |

- Every child table has a FK to its parent with ON DELETE CASCADE all the way to `auth.users`, so deleting an account removes everything.
- There are no diagnosis or score columns, and mood/energy are stored as the user reports them.
- A future B2B offering would live in a separate schema and module, with no foreign keys or policies that can reach these tables.

## C. Authentication
- Lovable Cloud Auth with email/password plus Google sign-in, and a password reset page.
- A `profiles` row is created automatically when someone signs up. The greeting will use `display_name`.
- Public pages: `/auth` and `/reset-password`. The 7 existing screens move under a signed-in-only section. URLs stay the same.
- Server functions check the signed-in user on every call. Roles aren't needed in B2C. If admin or support roles are ever needed, they get a separate `user_roles` table, never a column on profiles.

## D. AI integration (built now, no real model yet)
- One server function, `companionTurn(threadId, text)`, runs these steps in order:
  1. Check consent.
  2. Run a safety screen (keyword and pattern rules; later a model classifier).
  3. If it detects a crisis, return the escalation response and help resources, log a safety event, and skip the model.
  4. Otherwise build context: approved memory items and confirmed statements only, never unapproved hypotheses.
  5. Generate a reply. For now this is the stub reply; in phase 5 it becomes the Lovable AI Gateway.
  6. Run a check on the reply: no diagnosis or causation wording.
  7. Save both messages.
- The system prompt sets the boundaries: non-clinical, doesn't just agree, no diagnosis, points to the safety resources.
- Voice stays a "preview, not connected" placeholder.

## E. Memory and wellbeing intelligence
- **Memory:** nothing is remembered unless the user approves it. "Save to wellbeing" creates a confirmed statement. The AI can only *suggest* memory items (approved = false) for the user to accept or reject. Turning off memory consent stops new suggestions and stops memory being used as context.
- **Insights pipeline (phase 6):** a background job reads recent check-ins, reflections and confirmed statements, then writes `insights` marked as AI hypotheses, with a confidence level and evidence links. Users can confirm, correct (note) or dismiss them, and a dismissed pattern isn't suggested again.
- **Provenance in the UI:** the existing confirmed / hypothesis / demo badges map directly to the `provenance` column.

## F. Privacy and security
- Every table gets RLS: `auth.uid() = user_id` for select, insert, update and delete, with explicit access grants and no anonymous access. Dimensions are read-only for signed-in users.
- Only server code may write `insights` and `safety_events`. Users can update the status and notes on their own insights.
- Consent is checked on the server before any AI processing.
- **Export:** a server function builds a JSON bundle into private storage and gives a short-lived download link.
- **Permanent delete:** the user re-enters their password, then a server function deletes the account, which cascades to all data and storage files.
- No message content goes in logs, and secrets stay on the server only.
- Crisis resources are in the app itself and don't depend on the AI.

## G. Moving from browser storage to the database
- Demo mode stays available (signed out or "Explore demo") and keeps using the current browser storage with DEMO labels. Demo data is never uploaded automatically.
- Signed-in users start with an empty, real account and get proper empty-state screens.
- Optional later: a one-time "Import my prototype entries" offer. It would copy only entries the user created and mark them clearly. Demo seed rows are never imported.
- The same context interface has two implementations, demo and real, and the provider picks one based on whether someone is signed in.

## H. Phased roadmap

| Phase | Scope | Depends on |
|---|---|---|
| 0 | Approve plan, update AGENTS.md, enable Lovable Cloud | - |
| 1 | Auth, profiles, preferences, consents, signed-in section, sign-in pages | 0 |
| 2 | Core tables + RLS: statements, check-ins, habits/completions, task plans, goals, reflections; Query hooks behind the same facade | 1 |
| 3 | Companion threads/messages, `companionTurn` server function with stub reply, safety screen + safety events | 2 |
| 4 | Memory items + approval flow, "save to wellbeing", consent enforcement | 3 |
| 5 | Lovable AI Gateway for companion replies (on your go-ahead), output checks | 3, 4 |
| 6 | Insights pipeline + evidence + feedback loop | 2, 5 |
| 7 | Export, permanent delete, settings wired to real data | 1-4 |
| 8 | Security scan, RLS tests, end-to-end checks on each screen | all |

Each phase ships with tests for its rules (data isolation, consent gating, the crisis path, delete cascade).

## Assumptions (tell me if any are wrong)
- Sign-in: email/password plus Google.
- Crisis resources: UK by default (Samaritans 116 123, NHS 111, 999), with region settings later.
- Free-text notes rely on Lovable Cloud's standard encryption at rest. No extra field-level encryption at first.
