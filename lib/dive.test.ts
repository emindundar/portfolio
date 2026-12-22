import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { captionAt, FIGURES, frameRect, housePose, KEYFRAMES, layoutOf, poseAt, screenRect, SHEET_COLS, SHEETS, START, starAt, starPhase, STARS, DIVE_QUERY } from "./dive";
import type { SheetName } from "./dive";

const names = Object.keys(SHEETS) as SheetName[];

describe("dive scene", () => {
  it("has every sprite sheet on disk, within the texture limit of phones", () => {
    for (const n of names) {
      expect(existsSync(`public/media/dive/${n}.webp`), n).toBe(true);
      expect(SHEETS[n].size * SHEET_COLS, n).toBeLessThanOrEqual(4096);
    }
  });
  it("frameRect walks the rows and clamps", () => {
    expect(frameRect("high", 0)).toEqual({ x: 0, y: 0, size: 400 });
    expect(frameRect("high", 9)).toEqual({ x: 400, y: 400, size: 400 });
    expect(frameRect("high", 999)).toEqual({ x: 2800, y: 1600, size: 400 });
    expect(frameRect("high", -1)).toEqual({ x: 0, y: 0, size: 400 });
  });
  it("CSS and script agree on when the scene runs", () => {
    expect(readFileSync("app/globals.css", "utf8")).toContain(`@media ${DIVE_QUERY}`);
  });
  it("shows the captions in story order and none during the move into the eye", () => {
    const seen = Array.from({ length: 401 }, (_, i) => captionAt(i / 400));
    expect(seen.filter((c, i) => c !== seen[i - 1])).toEqual([0, 1, 2, 3, null, 4, 5]);
  });
  it("ends outside the phone again", () => {
    const end = KEYFRAMES.reduce((s, k) => ({ ...s, ...k.to }), START);
    expect(end).toMatchObject({ open: 0, end: 1, stars: 1 });
  });
  it.each([[1280, 800, 65], [390, 780, 97], [360, 640, 97], [1920, 1080, 65], [820, 1180, 65]])("%ix%i: the phone fits, then covers the viewport", (w, h, top) => {
    const l = layoutOf(w, h, top);
    const out = screenRect(l, w, h, 0);
    expect(out.cy - out.h / 2).toBeGreaterThan(top);
    expect(out.cy + out.h / 2).toBeLessThan(h);
    expect(out.cx + out.w / 2).toBeLessThan(w);
    const inside = screenRect(l, w, h, 1);
    expect(inside.cx - inside.w / 2).toBeLessThanOrEqual(0);
    expect(inside.cx + inside.w / 2).toBeGreaterThanOrEqual(w);
    expect(inside.cy - inside.h / 2).toBeLessThanOrEqual(0);
    expect(inside.cy + inside.h / 2).toBeGreaterThanOrEqual(h);
  });
  it("houses are invisible at both ends and finite in between", () => {
    for (let i = 0; i < 12; i++) {
      expect(housePose(i, 0).opacity).toBe(0);
      expect(housePose(i, 1).opacity).toBe(0);
      for (let t = 0; t <= 1; t += 0.05) expect(housePose(i, t).scale).toBeLessThan(7);
    }
  });
  it("Pilo changes pose only while ducking", () => {
    expect(poseAt(START)).toEqual({ pose: "high", squash: 0 });
    expect(poseAt({ ...START, open: 1 }).pose).toBe("low");
    expect(poseAt({ ...START, open: 1, energy: 0.5 }).squash).toBeCloseTo(0.3);
    expect(poseAt({ ...START, open: 1, energy: 1 })).toEqual({ pose: "high", squash: 0 });
    expect(poseAt({ ...START, open: 1, energy: 1, houses: 1 })).toEqual({ pose: "give", squash: 0 });
    expect(poseAt({ ...START, open: 1, energy: 1, houses: 1, gaze: 0.5 })).toEqual({ pose: "gaze", squash: 0 });
  });
  it("figures have seven stars and lines only between them; stars land one after another", () => {
    for (const f of FIGURES) {
      expect(f.points).toHaveLength(STARS);
      for (const e of f.edges) for (const p of e) expect(p).toBeLessThan(STARS);
    }
    expect(starPhase(0, 0)).toEqual({ fall: 0, draw: 0 });
    expect(starPhase(1, 1 / 7).fall).toBeCloseTo(0);
    expect(starPhase(6, 1).draw).toBeCloseTo(1);
    expect(starAt(0, 0)).toEqual([30, 28]);
    expect(starAt(0, 0.5)).toEqual([25, 45]);
    expect(starAt(0, 2)).toEqual([28, 86]);
  });
});
