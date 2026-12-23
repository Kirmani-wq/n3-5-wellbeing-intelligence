# Luma onboarding questionnaire — first implementation increment

This branch adds the reusable questionnaire and the validated self-reported
answer contract. The seven optional screens cover concerns, goals,
responsibilities and time, sleep and energy, preferred conversational support,
helpful and avoided activities, and text/voice preference. The questionnaire
does not determine diagnoses, therapies, risk scores or AI permissions.

The component does not write browser storage, call the network or integrate
with authentication. The parent must provide onComplete and onSkip callbacks.
Do not mount this component on the live signup flow before the next integration
and privacy checks. Reminder windows and quiet-hour settings are deferred.

Next integration:
- Add a private answer record or additive account preference fields, with
  authenticated ownership, validated writes, account export and deletion.
- Offer the questionnaire on first authenticated entry (email confirmation
  and OAuth), with a persisted skip/completion marker and no answers on skip.
- Explain optional storage and allow users to edit, clear and reset answers
  in My Wellbeing. Keep AI processing and memory grants separate and off by
  default. Do not send saved answers to Luma without the relevant permission.
- Integrate minimum necessary confirmed answers into the existing consented
  context pipeline; verify current user request and safety take precedence.
- Test full, partial, skipped, failed, resumed and revoked-consent paths
  with synthetic accounts in staging before rollout.

Local checks (from the frontend repository):
`bun run test src/lib/onboarding.test.ts src/components/onboarding/OnboardingQuestionnaire.test.tsx`
`bun run build`

Validation in isolated React/TypeScript harness: 10 new tests passed, and
all 22 targeted tests including the earlier meaningful-action/appearance
tests passed. Subset TypeScript check passed. Full repository build, live
signup, private storage and browser visual review are not yet verified.
