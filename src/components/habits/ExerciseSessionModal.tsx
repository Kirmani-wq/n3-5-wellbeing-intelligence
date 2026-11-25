import { useEffect, useState } from "react";
import { CheckCircle2, Pause, Play, RotateCcw } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { GuidedExercise } from "@/types/wellbeing";

const BREATH_PHASES = [
  { label: "Inhale softly", seconds: 4, scale: "scale-110" },
  { label: "Rest gently", seconds: 4, scale: "scale-110" },
  { label: "Exhale unhurried", seconds: 6, scale: "scale-85" },
];

export function ExerciseSessionModal({
  exercise,
  onClose,
}: {
  exercise: GuidedExercise | null;
  onClose: () => void;
}) {
  const [running, setRunning] = useState(false);
  const [breathPhaseIdx, setBreathPhaseIdx] = useState(0);
  const [breathCountdown, setBreathCountdown] = useState(4);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [focusSeconds, setFocusSeconds] = useState(15 * 60);

  useEffect(() => {
    setRunning(false);
    setBreathPhaseIdx(0);
    setBreathCountdown(4);
    setCompletedSteps([]);
    setFocusSeconds(15 * 60);
  }, [exercise?.id]);

  useEffect(() => {
    if (!exercise || !running) return;
    if (exercise.kind === "breathing") {
      const id = window.setInterval(() => {
        setBreathCountdown((prev) => {
          if (prev > 1) return prev - 1;
          setBreathPhaseIdx((idx) => {
            const nextIdx = (idx + 1) % BREATH_PHASES.length;
            const nextPhase = BREATH_PHASES[nextIdx];
            setBreathCountdown(nextPhase?.seconds ?? 4);
            return nextIdx;
          });
          return 1;
        });
      }, 1000);
      return () => window.clearInterval(id);
    }
    if (exercise.kind === "focus") {
      const id = window.setInterval(() => {
        setFocusSeconds((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
      return () => window.clearInterval(id);
    }
    return undefined;
  }, [exercise, running]);

  if (!exercise) return null;

  const currentPhase = BREATH_PHASES[breathPhaseIdx] ?? BREATH_PHASES[0]!;
  const mins = String(Math.floor(focusSeconds / 60)).padStart(2, "0");
  const secs = String(focusSeconds % 60).padStart(2, "0");

  const toggleStep = (idx: number) => {
    setCompletedSteps((prev) => (prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]));
  };

  return (
    <Dialog open={Boolean(exercise)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg rounded-3xl border-border bg-card p-6 sm:p-7">
        <DialogHeader className="space-y-1.5 text-left">
          <div className="flex items-center gap-2">
            <Badge variant="sky">{exercise.categoryLabel}</Badge>
            <span className="text-xs text-muted-foreground">{exercise.duration}</span>
          </div>
          <DialogTitle className="font-editorial text-2xl font-medium text-foreground">
            {exercise.title}
          </DialogTitle>
          <DialogDescription className="text-sm leading-relaxed text-muted-foreground">
            {exercise.description}
          </DialogDescription>
        </DialogHeader>

        {exercise.kind === "breathing" && (
          <div className="my-4 flex flex-col items-center rounded-2xl border border-border bg-surface-tinted py-7">
            <div className="relative flex h-36 w-36 items-center justify-center">
              <div
                className={`absolute inset-2 rounded-full bg-primary-soft transition-transform duration-1000 ease-in-out ${
                  running ? currentPhase.scale : "scale-95"
                }`}
              />
              <div className="relative z-10 flex flex-col items-center text-center">
                <span className="font-editorial text-3xl font-medium text-primary-soft-foreground">
                  {running ? breathCountdown : "4-4-6"}
                </span>
                <span className="mt-1 text-xs font-medium text-primary-soft-foreground/85">
                  {running ? currentPhase.label : "Ready when you are"}
                </span>
              </div>
            </div>
            <div className="mt-5 flex items-center gap-2">
              <Button size="sm" onClick={() => setRunning((r) => !r)}>
                {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {running ? "Pause breath" : "Begin breathing"}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setRunning(false);
                  setBreathPhaseIdx(0);
                  setBreathCountdown(4);
                }}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </Button>
            </div>
          </div>
        )}

        {exercise.kind === "focus" && (
          <div className="my-4 flex flex-col items-center rounded-2xl border border-border bg-surface-tinted py-6">
            <span className="font-editorial text-4xl font-medium tracking-tight text-foreground">
              {mins}:{secs}
            </span>
            <p className="mt-1 text-xs text-muted-foreground">
              Permission to stop when the container ends — no streak pressure.
            </p>
            <div className="mt-4 flex items-center gap-2">
              <Button size="sm" onClick={() => setRunning((r) => !r)}>
                {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {running ? "Pause" : "Start 15-min container"}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setRunning(false);
                  setFocusSeconds(15 * 60);
                }}
              >
                Reset
              </Button>
            </div>
          </div>
        )}

        <div className="mt-2 space-y-2">
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Unhurried steps
          </p>
          <ul className="space-y-2">
            {exercise.steps.map((step, idx) => {
              const done = completedSteps.includes(idx);
              return (
                <li key={step}>
                  <button
                    type="button"
                    onClick={() => toggleStep(idx)}
                    className={`flex w-full cursor-pointer items-start gap-3 rounded-xl border p-3 text-left text-sm transition-colors ${
                      done
                        ? "border-primary/25 bg-primary-soft/55 text-foreground/75"
                        : "border-border bg-background/60 text-foreground hover:bg-surface-tinted"
                    }`}
                  >
                    <CheckCircle2
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        done ? "text-primary" : "text-muted-foreground/45"
                      }`}
                    />
                    <span className={done ? "line-through" : ""}>{step}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="mt-4 flex justify-end">
          <Button variant="outline" onClick={onClose}>
            Done for now
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}