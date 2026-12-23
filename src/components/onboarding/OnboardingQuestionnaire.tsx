import { useId, useState } from "react";
import { ArrowLeft, ArrowRight, HeartHandshake } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  CONCERNS,
  RESPONSIBILITIES,
  TIME_OPTIONS,
  SLEEP_OPTIONS,
  ENERGY_OPTIONS,
  SUPPORT_OPTIONS,
  ACTIVITY_OPTIONS,
  CHANNELS,
  MAX_ANSWER_LENGTH,
  emptyOnboardingAnswers,
  validateOnboardingAnswers,
  type OnboardingAnswers,
} from "@/lib/onboarding";

const STEPS = [
  {
    title: "What would you like support with?",
    description:
      "Choose whatever feels relevant right now. You can change this as your needs change.",
  },
  {
    title: "What would you like to make room for?",
    description:
      "A goal, interest or something you miss doing. This helps shape meaningful actions.",
  },
  {
    title: "What does a typical day ask of you?",
    description:
      "This helps keep recommendations realistic for your responsibilities and available time.",
  },
  {
    title: "How are your sleep and energy?",
    description:
      "This helps tailor the pace of daily suggestions and evening support.",
  },
  {
    title: "How would you like Luma to support you?",
    description:
      "Choose the conversation styles that feel helpful. You can always change your mind.",
  },
  {
    title: "What helps, and what would you rather avoid?",
    description:
      "Luma should respect what you do not want, even if something helped in the past.",
  },
  {
    title: "How would you like to connect?",
    description:
      "Choose your preferred way to interact. Reminders and AI permissions are separate settings.",
  },
] as const;

function Options<T extends string>({
  title,
  values,
  selected,
  onToggle,
  multiple = false,
}: {
  title: string;
  values: readonly T[];
  selected: readonly T[];
  onToggle: (value: T) => void;
  multiple?: boolean;
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="mb-2 text-sm font-medium text-foreground">
        {title}
      </legend>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {values.map((value) => {
          const checked = selected.includes(value);
          return (
            <button
              key={value}
              type="button"
              aria-pressed={checked}
              onClick={() => onToggle(value)}
              className={`cursor-pointer rounded-xl border px-4 py-3 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-primary ${checked ? "border-primary bg-primary-soft text-foreground" : "border-border bg-card text-foreground hover:bg-surface-tinted"}`}
            >
              <span aria-hidden="true" className="mr-2 text-primary">
                {checked ? "✓" : multiple ? "＋" : "○"}
              </span>
              {value}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

function ShortAnswer({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  const id = useId();
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-medium">
        {label} (optional)
      </label>
      <textarea
        id={id}
        rows={3}
        value={value}
        maxLength={MAX_ANSWER_LENGTH}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full resize-y rounded-xl border border-input bg-background p-3 text-sm focus-visible:outline-2 focus-visible:outline-primary"
      />
      <p className="text-right text-xs text-muted-foreground">
        {value.length}/{MAX_ANSWER_LENGTH}
      </p>
    </div>
  );
}

function toggle<T extends string>(values: T[], value: T): T[] {
  return values.includes(value)
    ? values.filter((item) => item !== value)
    : [...values, value];
}

export interface OnboardingQuestionnaireProps {
  initialAnswers?: OnboardingAnswers;
  // The parent owns persistence and explicit data-use consent. This component
  // neither writes to storage nor sends answers to any service.
  onComplete: (answers: OnboardingAnswers) => void | Promise<void>;
  onSkip: () => void | Promise<void>;
}

export function OnboardingQuestionnaire({
  initialAnswers,
  onComplete,
  onSkip,
}: OnboardingQuestionnaireProps) {
  const [answers, setAnswers] = useState(() =>
    validateOnboardingAnswers(initialAnswers ?? emptyOnboardingAnswers()),
  );
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const titleId = useId();
  const lastStep = step === STEPS.length - 1;
  function update<K extends keyof OnboardingAnswers>(
    key: K,
    value: OnboardingAnswers[K],
  ) {
    setAnswers((previous) => ({ ...previous, [key]: value }));
  }
  async function finish(skip: boolean) {
    if (busy) return;
    setError("");
    setBusy(true);
    try {
      if (skip) {
        await onSkip();
        setAnswers(emptyOnboardingAnswers());
        setStep(0);
      } else {
        await onComplete(validateOnboardingAnswers(answers));
      }
    } catch {
      setError(
        "We couldn't continue. Your answers are still here. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      aria-labelledby={titleId}
      className="mx-auto w-full max-w-2xl space-y-5 rounded-3xl border border-border bg-card p-5 sm:p-8"
    >
      <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
        <span className="flex items-center gap-2">
          <HeartHandshake className="h-4 w-4 text-primary" /> Getting to know
          you
        </span>
        <span>
          Step {step + 1} of {STEPS.length}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label="Questionnaire progress"
        aria-valuemin={1}
        aria-valuemax={STEPS.length}
        aria-valuenow={step + 1}
        className="h-1.5 overflow-hidden rounded-full bg-muted"
      >
        <div
          className="h-full rounded-full bg-primary transition-all"
          style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
        />
      </div>
      <div aria-live="polite">
        <h1
          id={titleId}
          className="font-editorial text-2xl font-medium text-foreground sm:text-3xl"
        >
          {STEPS[step].title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {STEPS[step].description}
        </p>
      </div>
      <p className="text-xs text-muted-foreground">
        Every question is optional. Luma is an AI wellbeing companion, not a
        therapist or emergency service.
      </p>
      <fieldset disabled={busy} className="space-y-5">
        {step === 0 && (
          <>
            <Options
              title="Choose any that apply"
              values={CONCERNS}
              selected={answers.concerns}
              multiple
              onToggle={(value) => {
                setAnswers((previous) => {
                  const concerns = toggle(previous.concerns, value);
                  return {
                    ...previous,
                    concerns,
                    priority:
                      previous.priority && concerns.includes(previous.priority)
                        ? previous.priority
                        : "",
                  };
                });
              }}
            />
            {answers.concerns.length > 1 && (
              <Options
                title="What matters most right now? (optional)"
                values={answers.concerns}
                selected={answers.priority ? [answers.priority] : []}
                onToggle={(value) =>
                  update("priority", answers.priority === value ? "" : value)
                }
              />
            )}
          </>
        )}
        {step === 1 && (
          <ShortAnswer
            label="Something you want to do or enjoy"
            value={answers.goal}
            onChange={(value) => update("goal", value)}
            placeholder="e.g. Read again, start my assignments, spend time outdoors"
          />
        )}
        {step === 2 && (
          <>
            <Options
              title="Responsibilities"
              values={RESPONSIBILITIES}
              selected={answers.responsibilities}
              multiple
              onToggle={(value) =>
                update(
                  "responsibilities",
                  toggle(answers.responsibilities, value),
                )
              }
            />
            <Options
              title="Time for a small daily action"
              values={TIME_OPTIONS}
              selected={answers.availableTime ? [answers.availableTime] : []}
              onToggle={(value) =>
                update(
                  "availableTime",
                  answers.availableTime === value ? "" : value,
                )
              }
            />
          </>
        )}
        {step === 3 && (
          <>
            <Options
              title="Sleep recently"
              values={SLEEP_OPTIONS}
              selected={answers.sleep ? [answers.sleep] : []}
              onToggle={(value) =>
                update("sleep", answers.sleep === value ? "" : value)
              }
            />
            <Options
              title="Energy recently"
              values={ENERGY_OPTIONS}
              selected={answers.energy ? [answers.energy] : []}
              onToggle={(value) =>
                update("energy", answers.energy === value ? "" : value)
              }
            />
            <ShortAnswer
              label="Anything that helps you wind down"
              value={answers.windingDown}
              onChange={(value) => update("windingDown", value)}
              placeholder="e.g. A quiet room, reading, soft sounds"
            />
          </>
        )}
        {step === 4 && (
          <Options
            title="Support styles"
            values={SUPPORT_OPTIONS}
            selected={answers.support}
            multiple
            onToggle={(value) =>
              update("support", toggle(answers.support, value))
            }
          />
        )}
        {step === 5 && (
          <>
            <Options
              title="Things that have helped"
              values={ACTIVITY_OPTIONS}
              selected={answers.helpful}
              multiple
              onToggle={(value) => {
                setAnswers((previous) => {
                  const helpful = toggle(previous.helpful, value);
                  return {
                    ...previous,
                    helpful,
                    avoid: helpful.includes(value)
                      ? previous.avoid.filter((item) => item !== value)
                      : previous.avoid,
                  };
                });
              }}
            />
            <Options
              title="Things to avoid for now"
              values={ACTIVITY_OPTIONS}
              selected={answers.avoid}
              multiple
              onToggle={(value) => {
                setAnswers((previous) => {
                  const avoid = toggle(previous.avoid, value);
                  return {
                    ...previous,
                    avoid,
                    helpful: previous.helpful.filter(
                      (item) => !avoid.includes(item),
                    ),
                  };
                });
              }}
            />
          </>
        )}
        {step === 6 && (
          <>
            <Options
              title="Preferred format"
              values={CHANNELS}
              selected={answers.channel ? [answers.channel] : []}
              onToggle={(value) =>
                update("channel", answers.channel === value ? "" : value)
              }
            />
            <p className="rounded-xl border border-border bg-surface-tinted p-3 text-xs leading-relaxed text-muted-foreground">
              Completing this questionnaire does not grant permission for AI
              processing, memory, notifications or research. These choices
              remain separate.
            </p>
          </>
        )}
      </fieldset>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
        <Button
          type="button"
          variant="ghost"
          disabled={busy || step === 0}
          onClick={() => setStep((value) => value - 1)}
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        <Button
          type="button"
          variant="ghost"
          disabled={busy}
          onClick={() => void finish(true)}
        >
          Skip questionnaire
        </Button>
        <Button
          type="button"
          disabled={busy}
          onClick={() =>
            lastStep ? void finish(false) : setStep((value) => value + 1)
          }
        >
          {busy ? "Continuing…" : lastStep ? "Finish" : "Next"}{" "}
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </section>
  );
}
