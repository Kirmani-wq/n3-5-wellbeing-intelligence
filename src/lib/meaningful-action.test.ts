import { describe, expect, it } from "vitest";
import type { DailyHabit } from "@/types/wellbeing";
import {
  nextMeaningfulAction,
  selectMeaningfulAction,
} from "./meaningful-action";

function habit(
  id: string,
  lowCapacityFriendly: boolean,
  completed = false,
): DailyHabit {
  return {
    id,
    title: id,
    cue: "When ready",
    period: "midday",
    duration: "3 min",
    completed,
    lowCapacityFriendly,
    category: "Routine",
  };
}

describe("meaningful action", () => {
  const plan = [
    habit("done", true, true),
    habit("bigger", false),
    habit("gentle", true),
    habit("another", true),
  ];

  it("chooses an unfinished action from the existing plan", () => {
    expect(selectMeaningfulAction(plan, "steady", null)?.id).toBe("bigger");
  });

  it("respects a low-capacity day and never promotes an unsuitable action", () => {
    expect(selectMeaningfulAction(plan, "low", "bigger")?.id).toBe("gentle");
    expect(
      selectMeaningfulAction([habit("bigger", false)], "low", null),
    ).toBeUndefined();
  });

  it("keeps an explicitly completed selection visible", () => {
    expect(selectMeaningfulAction(plan, "steady", "done")?.completed).toBe(
      true,
    );
  });

  it("finds an alternative and wraps only among eligible unfinished activities", () => {
    expect(nextMeaningfulAction(plan, "low", "gentle")?.id).toBe("another");
    expect(nextMeaningfulAction(plan, "low", "another")?.id).toBe("gentle");
    expect(
      nextMeaningfulAction([habit("gentle", true)], "low", "gentle"),
    ).toBeUndefined();
  });

  it("does not invent an activity or mutate the routine", () => {
    expect(selectMeaningfulAction([], "steady", null)).toBeUndefined();
    expect(
      selectMeaningfulAction([habit("done", true, true)], "steady", null),
    ).toBeUndefined();
    expect(selectMeaningfulAction(plan, "steady", "removed")?.id).toBe(
      "bigger",
    );
    expect(plan.map((item) => item.completed)).toEqual([
      true,
      false,
      false,
      false,
    ]);
  });
});
