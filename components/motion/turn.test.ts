import { afterEach, describe, expect, it, vi } from "vitest";
import { FRAMES, frameAt, register } from "./turn";

describe("frameAt", () => {
  it("maps left, straight and right to the first, middle and last frame, and stays in range", () => {
    expect([-3, -1, 0, 1, 3].map(frameAt)).toEqual([0, 0, (FRAMES - 1) / 2, FRAMES - 1, FRAMES - 1]);
  });
});

describe("register", () => {
  afterEach(() => vi.unstubAllGlobals());
  it("loads nothing until the visitor moves, and falls back to the still when the sheet fails", async () => {
    const loaded: string[] = [];
    vi.stubGlobal("Image", class {
      set src(v: string) { loaded.push(v); }
      decode() { return Promise.reject(new Error("offline")); }
    });
    const el = document.createElement("span");
    el.innerHTML = "<img><span data-turn></span>";
    const stop = register(el, "/x-turn.webp");
    await new Promise((r) => setTimeout(r, 40));
    expect(loaded).toEqual([]);
    window.dispatchEvent(new Event("scroll"));
    await vi.waitFor(() => expect(loaded).toEqual(["/x-turn.webp"]));
    await new Promise((r) => setTimeout(r, 40));
    expect(el.querySelector("img")!.style.opacity).toBe("");
    stop();
    expect(loaded).toHaveLength(1);
  });
});
