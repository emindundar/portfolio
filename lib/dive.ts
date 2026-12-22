// Timeline and geometry of the home page scene (components/home/AppDive.tsx). Pure: no DOM, no GSAP.
// The scene shows the Astro app: Pilo, its colours and star figures come from emindundar/astro-biometric-life-radar.

/** Must match the `dive` custom variant in app/globals.css. */
export const DIVE_QUERY = "(scripting: enabled) and (prefers-reduced-motion: no-preference) and (min-height: 30rem)";

export const SHEET_COLS = 8;
/** Sprite sheets in public/media/dive, built by scripts/dive/pack.py. `ms` = time per frame while idling. */
export const SHEETS = {
  high: { frames: 40, size: 400, ms: 50 },
  low: { frames: 20, size: 400, ms: 160 },
  give: { frames: 40, size: 400, ms: 50 },
  gaze: { frames: 20, size: 400, ms: 100 },
  cheer: { frames: 40, size: 400, ms: 50 },
  props: { frames: 12, size: 240, ms: 0 },
  eye: { frames: 28, size: 512, ms: 0 },
} as const;
export type SheetName = keyof typeof SHEETS;

export function frameRect(name: SheetName, frame: number) {
  const { frames, size } = SHEETS[name];
  const i = Math.min(frames - 1, Math.max(0, Math.round(frame)));
  return { x: (i % SHEET_COLS) * size, y: Math.floor(i / SHEET_COLS) * size, size };
}

/** Every value runs 0 → 1 (open and figure also run back / further). */
export type DiveState = {
  /** 0 = the phone from outside, 1 = inside its screen. */
  open: number;
  /** Energy from tired to full. */
  energy: number;
  /** The twelve houses fly in, circle Pilo and leave past the camera. */
  houses: number;
  /** Pilo looks up and fills the view. */
  gaze: number;
  /** Camera move into the eye. */
  eye: number;
  /** Seven stars arrive one after another. */
  stars: number;
  /** Figure the stars draw: 0, 1, 2 (FIGURES). */
  figure: number;
  /** Back outside: the sky is on the phone, Pilo cheers. */
  end: number;
};

export const START: DiveState = { open: 0, energy: 0, houses: 0, gaze: 0, eye: 0, stars: 0, figure: 0, end: 0 };

/** Caption indexes: 0 intro, 1 energy, 2 topic, 3 advice, 4 sky, 5 outro; null = nothing in the way of the camera. */
export type Caption = 0 | 1 | 2 | 3 | 4 | 5 | null;
type Keyframe = { to: Partial<DiveState>; duration: number; ease: string; caption: Caption };

const hold = (duration: number, caption: Caption): Keyframe => ({ to: {}, duration, ease: "none", caption });

export const KEYFRAMES: Keyframe[] = [
  hold(0.4, 0),
  { to: { open: 1 }, duration: 1.4, ease: "power2.inOut", caption: 0 },
  hold(0.3, 1),
  { to: { energy: 1 }, duration: 1.2, ease: "none", caption: 1 },
  hold(0.4, 1),
  { to: { houses: 1 }, duration: 2.6, ease: "none", caption: 2 },
  hold(1.3, 3),
  { to: { gaze: 1 }, duration: 0.9, ease: "power1.in", caption: null },
  { to: { eye: 1 }, duration: 1.6, ease: "none", caption: null },
  { to: { stars: 1 }, duration: 2, ease: "none", caption: 4 },
  hold(0.4, 4),
  { to: { figure: 1 }, duration: 0.8, ease: "power2.inOut", caption: 4 },
  hold(0.3, 4),
  { to: { figure: 2 }, duration: 0.8, ease: "power2.inOut", caption: 4 },
  hold(0.4, 4),
  { to: { end: 1, open: 0 }, duration: 1.6, ease: "power2.inOut", caption: 5 },
  hold(0.8, 5),
];

export const DURATION = KEYFRAMES.reduce((sum, k) => sum + k.duration, 0);

export function captionAt(progress: number): Caption {
  let t = progress * DURATION;
  for (const k of KEYFRAMES) {
    if (t < k.duration) return k.caption;
    t -= k.duration;
  }
  return 5;
}

export const clamp = (v: number) => Math.min(1, Math.max(0, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export type Layout = { cx: number; cy: number; phoneW: number; phoneH: number; pilo: number; cover: number };

/** `top` = height hidden by the site header. Text sits left of the stage from 768px, below it on phones. */
export function layoutOf(w: number, h: number, top: number): Layout {
  const wide = w >= 768;
  // On phones the section title has its own line above the stage.
  if (!wide) top += 36;
  const room = wide ? h - top : (h - top) * 0.58;
  const phoneH = Math.min(room * 0.88, 720);
  return {
    cx: wide ? w * 0.71 : w / 2,
    cy: top + room / 2,
    phoneW: phoneH * (9 / 19.5),
    phoneH,
    pilo: wide ? Math.min(room * 0.8, w * 0.46) : Math.min(room * 0.86, w * 0.9),
    cover: Math.max(w, h),
  };
}

/** The app's screen: phone-sized when open = 0, larger than the viewport when open = 1. */
export function screenRect(l: Layout, w: number, h: number, open: number) {
  // Far enough for the bezel to leave the viewport even though the phone is off centre.
  const full = 1.12 * Math.max(w / l.phoneW, h / l.phoneH);
  const k = full ** open;
  const drift = open * open;
  return { cx: lerp(l.cx, w / 2, drift), cy: lerp(l.cy, h / 2, drift), w: l.phoneW * k, h: l.phoneH * k, k };
}

export type Pose = "high" | "low" | "give" | "gaze";

/** Pilo's pose, and how far it ducks (0…0.3) around the moment it changes: no two poses are ever blended. */
export function poseAt({ open, energy, houses, gaze }: DiveState): { pose: Pose; squash: number } {
  // Outside Pilo plays; inside the day starts tired. Each change: [value, where it switches, half width].
  const changes = [
    [open, 0.45, 0.12],
    [energy, 0.5, 0.08],
    [houses, 0.9, 0.05],
    [gaze, 0.12, 0.1],
  ] as const;
  const squash = Math.max(...changes.map(([v, at, half]) => clamp(1 - Math.abs(v - at) / half))) * 0.3;
  const pose = gaze > 0.12 ? "gaze" : houses > 0.9 ? "give" : energy > 0.5 || open < 0.45 ? "high" : "low";
  return { pose, squash };
}

export type HousePose = { x: number; y: number; scale: number; front: boolean; opacity: number };

/** Position of house `i` in units of Pilo's size, seen from the front with perspective. */
export function housePose(i: number, t: number): HousePose {
  // Arrive from behind the camera, circle Pilo, leave past the camera again.
  const swing = 1 - Math.sin(Math.PI * clamp(t));
  const radius = 0.62 + 1.5 * swing ** 2;
  const angle = ((i / 12) * 360 + t * 300) * (Math.PI / 180);
  const z = Math.cos(angle) * radius;
  const scale = 1.7 / Math.max(0.25, 1.7 - z);
  const opacity = clamp((1.45 - z) / 0.35) * clamp(Math.min(t, 1 - t) / 0.08);
  return { x: Math.sin(angle) * radius * scale, y: (0.08 + 0.05 * Math.sin(angle * 2)) * scale, scale, front: z > 0, opacity };
}

export type Figure = { points: readonly (readonly [number, number])[]; edges: readonly (readonly [number, number])[] };

/** Three of the app's twelve figures (lib/src/features/sky/figures.dart): tea glass, cat, sailing boat. 100 × 100 square. */
export const FIGURES: readonly [Figure, Figure, Figure] = [
  {
    points: [[30, 28], [60, 56], [33, 90], [76, 7], [70, 28], [40, 56], [67, 90]],
    edges: [[0, 4], [4, 1], [1, 6], [6, 2], [2, 5], [5, 0], [3, 2]],
  },
  {
    points: [[20, 62], [80, 62], [40, 32], [50, 86], [60, 32], [22, 12], [78, 12]],
    edges: [[5, 2], [2, 4], [4, 6], [6, 1], [1, 3], [3, 0], [0, 5]],
  },
  {
    points: [[28, 86], [88, 64], [50, 64], [12, 64], [80, 46], [72, 86], [50, 10]],
    edges: [[3, 2], [2, 1], [1, 5], [5, 0], [0, 3], [6, 2], [6, 4], [4, 2]],
  },
];
export const STARS = 7;

/** 0…1 fall of star `i`, then 0…1 for the lines it reaches out with. */
export function starPhase(i: number, stars: number) {
  const t = stars * STARS - i;
  return { fall: clamp(t / 0.6), draw: clamp((t - 0.6) / 0.4) };
}

export function starAt(i: number, figure: number): [number, number] {
  const from = Math.min(FIGURES.length - 1, Math.floor(figure));
  const a = FIGURES[from]?.points[i] ?? [50, 50];
  const b = FIGURES[Math.min(FIGURES.length - 1, from + 1)]?.points[i] ?? a;
  const t = figure - from;
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
}
