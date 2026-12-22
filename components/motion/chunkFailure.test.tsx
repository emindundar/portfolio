import { describe, it, expect, vi } from "vitest";
import { render, screen, act } from "@testing-library/react";

vi.mock("./useReducedMotion", () => ({ useReducedMotion: () => false }));
// Simulate a failed lazy chunk (network error / stale deploy): importing the impl rejects.
vi.mock("./SplitReveal.impl", () => {
  throw new Error("chunk load failed");
});
vi.mock("./SectionReveal.impl", () => {
  throw new Error("chunk load failed");
});
vi.mock("./Magnetic.impl", () => {
  throw new Error("chunk load failed");
});
vi.mock("./DiveScene.impl", () => {
  throw new Error("chunk load failed");
});
vi.mock("./WorkFlip.impl", () => {
  throw new Error("chunk load failed");
});

import { SplitReveal } from "./SplitReveal";
import { SectionReveal } from "./SectionReveal";
import { Magnetic } from "./Magnetic";
import { WorkFlip } from "./WorkFlip";
import { DiveScene } from "./DiveScene";

describe("motion wrappers when the lazy chunk fails", () => {
  it("keep rendering the static content instead of throwing", async () => {
    render(
      <>
        <SplitReveal as="h1">Headline</SplitReveal>
        <SectionReveal>
          <p>Section body</p>
        </SectionReveal>
        <Magnetic>
          <a href="#x">Link</a>
        </Magnetic>
      </>,
    );
    // Let the rejected imports settle and React resolve the Suspense boundaries.
    await act(async () => {
      await new Promise((r) => setTimeout(r, 0));
    });
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Headline");
    expect(screen.getByText("Section body")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Link" })).toHaveAttribute("href", "#x");
  });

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
    // jsdom has no IntersectionObserver: report the scene as near at once.
    vi.stubGlobal("IntersectionObserver", class {
      constructor(private cb: (entries: { isIntersecting: boolean }[]) => void) {}
      observe() {
        this.cb([{ isIntersecting: true }]);
      }
      disconnect() {}
    });
    const { container } = render(<DiveScene labelledBy="t"><h2 id="t">Scene</h2></DiveScene>);
    window.dispatchEvent(new Event("scroll"));
    await vi.waitFor(() => expect(container.querySelector("section")).toHaveAttribute("data-dive", "off"));
    expect(screen.getByRole("heading", { name: "Scene" })).toBeInTheDocument();
    vi.unstubAllGlobals();
  });
});
