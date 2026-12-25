import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { OnboardingQuestionnaire } from "./OnboardingQuestionnaire";
import { emptyOnboardingAnswers } from "@/lib/onboarding";

describe("onboarding questionnaire", () => {
  it("allows skipping without sharing answers", async () => {
    const onComplete = vi.fn();
    const onSkip = vi.fn();
    render(<OnboardingQuestionnaire onComplete={onComplete} onSkip={onSkip} />);
    fireEvent.click(
      screen.getByRole("button", { name: /Stress or overwhelm/ }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Skip questionnaire" }));
    await waitFor(() => expect(onSkip).toHaveBeenCalledWith());
    expect(onComplete).not.toHaveBeenCalled();
  });

  it("allows all seven steps to be left blank", async () => {
    const onComplete = vi.fn();
    render(
      <OnboardingQuestionnaire onComplete={onComplete} onSkip={vi.fn()} />,
    );
    for (let index = 0; index < 6; index++)
      fireEvent.click(screen.getByRole("button", { name: "Next" }));
    fireEvent.click(screen.getByRole("button", { name: "Finish" }));
    await waitFor(() =>
      expect(onComplete).toHaveBeenCalledWith(emptyOnboardingAnswers()),
    );
  });

  it("retains selections when navigating back, and removes a deselected priority", async () => {
    const onComplete = vi.fn();
    render(
      <OnboardingQuestionnaire onComplete={onComplete} onSkip={vi.fn()} />,
    );
    fireEvent.click(
      screen.getByRole("button", { name: /Stress or overwhelm/ }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Sleep" }));
    const buttons = screen.getAllByRole("button", { name: /Sleep/ });
    fireEvent.click(buttons[1]);
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(
      screen
        .getAllByRole("button", { name: /Sleep/ })[0]
        .getAttribute("aria-pressed"),
    ).toBe("true");
    fireEvent.click(screen.getAllByRole("button", { name: /Sleep/ })[0]);
    for (let index = 0; index < 6; index++)
      fireEvent.click(screen.getByRole("button", { name: "Next" }));
    fireEvent.click(screen.getByRole("button", { name: "Finish" }));
    await waitFor(() =>
      expect(onComplete).toHaveBeenCalledWith(
        expect.objectContaining({
          concerns: ["Stress or overwhelm"],
          priority: "",
        }),
      ),
    );
  });

  it("preserves answers and shows a retry notice if the parent fails", async () => {
    render(
      <OnboardingQuestionnaire
        onComplete={vi.fn().mockRejectedValue(new Error("offline"))}
        onSkip={vi.fn()}
      />,
    );
    for (let index = 0; index < 6; index++)
      fireEvent.click(screen.getByRole("button", { name: "Next" }));
    fireEvent.click(screen.getByRole("button", { name: /Voice/ }));
    fireEvent.click(screen.getByRole("button", { name: "Finish" }));
    expect((await screen.findByRole("alert")).textContent).toContain(
      "Please try again",
    );
    expect(
      screen
        .getByRole("button", { name: /Voice/ })
        .getAttribute("aria-pressed"),
    ).toBe("true");
  });
});
