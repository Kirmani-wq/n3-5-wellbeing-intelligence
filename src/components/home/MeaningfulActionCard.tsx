import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Check, Sprout } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  selectMeaningfulAction,
  nextMeaningfulAction,
} from "@/lib/meaningful-action";
import { getIsoDateInTimezone } from "@/lib/timezone";
import { useWellbeing } from "@/state/wellbeing-store";

type Choice = {
  day: string;
  habitId: string | null;
  dismissed: boolean;
};

export function MeaningfulActionCard() {
  const { habits, pace, mode, preferences, isLoadingCloud, toggleHabit } =
    useWellbeing();
  const [choice, setChoice] = useState<Choice | null>(null);
  const day = getIsoDateInTimezone(new Date(), preferences.timezone ?? "UTC");
  const todayChoice = choice?.day === day ? choice : null;
  const action = selectMeaningfulAction(
    habits,
    pace,
    todayChoice?.habitId ?? null,
  );
  const alternative = action
    ? nextMeaningfulAction(habits, pace, action.id)
    : undefined;

  function choose(habitId: string | null, dismissed = false) {
    setChoice({ day, habitId, dismissed });
  }

  return (
    <section
      className="surface-sage-tint p-6"
      aria-labelledby="meaningful-action-title"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary-soft-foreground">
            <Sprout className="h-4 w-4" aria-hidden="true" />
          </span>
          <h2
            id="meaningful-action-title"
            className="font-editorial text-lg font-medium text-foreground"
          >
            Today's meaningful action
          </h2>
        </div>
        {mode === "demo" && <Badge variant="demo">Demo</Badge>}
      </div>

      {isLoadingCloud ? (
        <p className="mt-4 text-sm text-muted-foreground" role="status">
          Loading your daily plan…
        </p>
      ) : todayChoice?.dismissed ? (
        <div className="mt-4 space-y-3">
          <p className="text-sm text-muted-foreground">
            Take your time. You can return whenever you're ready.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => choose(null)}
          >
            Show suggestion
          </Button>
        </div>
      ) : action ? (
        <div className="mt-4">
          <p className="text-xs font-medium text-muted-foreground">
            From your daily plan · {action.duration}
          </p>
          <p className="mt-1 font-editorial text-lg font-medium leading-snug text-foreground">
            {action.title}
          </p>
          {action.cue && (
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              {action.cue}
            </p>
          )}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {action.completed ? (
              <>
                <span
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-primary"
                  role="status"
                >
                  <Check className="h-4 w-4" aria-hidden="true" /> Completed
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => toggleHabit(action.id)}
                >
                  Undo
                </Button>
              </>
            ) : (
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  choose(action.id);
                  toggleHabit(action.id);
                }}
              >
                <Check className="h-4 w-4" aria-hidden="true" />
                Mark done
              </Button>
            )}
            {alternative && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => choose(alternative.id)}
              >
                Choose another
              </Button>
            )}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => choose(action.id, true)}
            >
              Not now
            </Button>
          </div>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          <p className="text-sm leading-relaxed text-muted-foreground">
            {habits.length === 0
              ? "Start with one small thing that matters to you. Add it to your daily plan when you're ready."
              : habits.every((habit) => habit.completed)
                ? "Your planned activities are complete. It's okay to pause here."
                : "No unfinished activity matches your current pace. You can rest or adjust your daily plan."}
          </p>
          <Button asChild variant="outline" size="sm">
            <Link to="/habits">Open Daily Habits</Link>
          </Button>
        </div>
      )}
    </section>
  );
}
