import type { DailyHabit, EnergyPace } from "@/types/wellbeing";

function fitsPace(habit: DailyHabit, pace: EnergyPace): boolean {
  return pace !== "low" || habit.lowCapacityFriendly;
}

export function pendingMeaningfulActions(
  habits: DailyHabit[],
  pace: EnergyPace,
): DailyHabit[] {
  return habits.filter((habit) => !habit.completed && fitsPace(habit, pace));
}

export function selectMeaningfulAction(
  habits: DailyHabit[],
  pace: EnergyPace,
  selectedId: string | null,
): DailyHabit | undefined {
  // Retain a deliberate selection, including its completed state, unless
  // the habit is removed or today's chosen capacity no longer permits it.
  return (
    habits.find((habit) => habit.id === selectedId && fitsPace(habit, pace)) ??
    pendingMeaningfulActions(habits, pace)[0]
  );
}

export function nextMeaningfulAction(
  habits: DailyHabit[],
  pace: EnergyPace,
  currentId: string,
): DailyHabit | undefined {
  const pending = pendingMeaningfulActions(habits, pace);
  const currentIndex = pending.findIndex((habit) => habit.id === currentId);
  if (pending.length === 0) return undefined;
  const next = pending[(currentIndex + 1) % pending.length];
  return next?.id === currentId ? undefined : next;
}
