import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";
import { WELLBEING_DIMENSIONS } from "@/data/demo-data";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches all seven N3:5 prototype routes instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const paths = ["/", "/companion", "/wellbeing", "/insights", "/habits", "/progress", "/settings"];
    for (const path of paths) {
      const matches = router.matchRoutes(path);
      expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
    }
  });

  it("defines all eight personal wellbeing profile dimensions", () => {
    expect(WELLBEING_DIMENSIONS).toHaveLength(8);
    expect(WELLBEING_DIMENSIONS.map((d) => d.title)).toEqual([
      "Experiences",
      "Functional Impact",
      "Context & Triggers",
      "Behavioural Patterns",
      "Emotional Patterns",
      "Personal Strengths",
      "Intervention Response",
      "Goals & Preferences",
    ]);
  });
});
