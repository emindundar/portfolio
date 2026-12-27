import { describe, it, expect, vi } from "vitest";
import { render, screen, act } from "@testing-library/react";

vi.mock("./useReducedMotion", () => ({ useReducedMotion: () => false }));
// Simulate a failed lazy chunk (network error / stale deploy): importing the impl rejects.
vi.mock("./DiveScene.impl", () => {
  throw new Error("chunk load failed");
});
vi.mock("./WorkFlip.impl", () => {
  throw new Error("chunk load failed");
});

import { WorkFlip } from "./WorkFlip";
import { DiveScene } from "./DiveScene";

describe("motion wrappers when the lazy chunk fails", () => {
  it("WorkFlip still marks the list ready, and follows the facet", async () => {
    const { container, rerender } = render(
      <>
        <WorkFlip facet="ai" />
        <ol data-work-list />
      </>,
    );
    await act(async () => {
      await new Promise((r) => setTimeout(r, 0));
    });
    const list = container.querySelector("[data-work-list]");
    expect(list).toHaveAttribute("data-work-ready", "ai");
    rerender(
      <>
        <WorkFlip facet="all" />
        <ol data-work-list />
      </>,
    );
    expect(list).toHaveAttribute("data-work-ready", "all");
  });

  it("DiveScene switches its tall scroll track off", async () => {
    vi.stubGlobal("scrollTo", () => {});
    const { container } = render(<DiveScene labelledBy="t"><h2 id="t">Scene</h2><button data-dive-start>Start</button></DiveScene>);
    expect(container.querySelector("section")).toHaveAttribute("data-dive", "idle");
    act(() => screen.getByRole("button", { name: "Start" }).click());
    await vi.waitFor(() => expect(container.querySelector("section")).toHaveAttribute("data-dive", "off"));
    expect(screen.getByRole("heading", { name: "Scene" })).toBeInTheDocument();
    vi.unstubAllGlobals();
  });
});
