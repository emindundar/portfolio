import { describe, it, expect, vi, beforeEach } from "vitest";
import { render } from "@testing-library/react";
import { useReducedMotion } from "./useReducedMotion";

vi.mock("./useReducedMotion", () => ({ useReducedMotion: vi.fn(() => false) }));
// The lazy SmoothScroll chunk is not under test here.
vi.mock("next/dynamic", () => ({ default: () => () => null }));

import { MotionProvider } from "./MotionProvider";

describe("motion decision signals", () => {
  beforeEach(() => {
    delete document.documentElement.dataset.motion;
    vi.mocked(useReducedMotion).mockReturnValue(false);
  });

  it("MotionProvider marks <html data-motion> with the live decision", () => {
    const { rerender } = render(<MotionProvider>x</MotionProvider>);
    expect(document.documentElement.dataset.motion).toBe("full");
    vi.mocked(useReducedMotion).mockReturnValue(true);
    rerender(<MotionProvider>x</MotionProvider>);
    expect(document.documentElement.dataset.motion).toBe("reduced");
  });
});
