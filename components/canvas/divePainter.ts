import { clamp, FIGURES, frameRect, housePose, layoutOf, poseAt, lerp, screenRect, SHEETS, STARS, starAt, starPhase } from "@/lib/dive";
import type { DiveState, Layout, SheetName } from "@/lib/dive";

// The app's own palette (lib/src/ui/mood.dart): this canvas is a picture of the app, not site UI.
type Rgb = readonly [number, number, number];
const NIGHT: Rgb = [29, 24, 65];
const MOODS: Record<"light" | "dark", { low: Rgb; mid: Rgb; high: Rgb; hill: string }> = {
  light: { low: [206, 204, 244], mid: [176, 225, 208], high: [249, 203, 184], hill: "rgb(255 255 255 / 0.35)" },
  dark: { low: [42, 33, 72], mid: [10, 52, 56], high: [62, 31, 50], hill: "rgb(255 255 255 / 0.07)" },
};
const STAR_COLORS: readonly Rgb[] = [[244, 193, 118], [136, 215, 185], [178, 180, 243]];

const mix = (a: Rgb, b: Rgb, t: number): Rgb => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const css = (c: Rgb, alpha = 1) => `rgb(${c[0].toFixed(0)} ${c[1].toFixed(0)} ${c[2].toFixed(0)} / ${alpha.toFixed(3)})`;

/** Deterministic far stars in a unit cube, so scrolling back shows the same sky. */
const DUST = Array.from({ length: 220 }, (_, i) => {
  const r = (n: number) => {
    const v = Math.sin((i + 1) * n) * 43758.5453;
    return v - Math.floor(v);
  };
  return { x: r(12.9898) * 2 - 1, y: r(78.233) * 2 - 1, z: r(37.719), s: 0.5 + r(4.581) };
});

export function createDivePainter(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("2d");
  if (!context) return null;
  const ctx = context;
  const sheets: Partial<Record<SheetName, HTMLImageElement>> = {};
  /** One small frame that stands in for any pose whose sheet is still on its way. */
  let still: HTMLImageElement | null = null;
  let w = 0;
  let h = 0;
  let layout: Layout = layoutOf(1, 1, 0);

  /** First what the first screen needs, then the rest in the order of the story. */
  function load(onLoad: () => void) {
    const first = new Image();
    first.src = "/media/dive/still.webp";
    first.decode().then(
      () => {
        still = first;
        onLoad();
      },
      () => {},
    );
    for (const name of ["high", "low", "props", "give", "gaze", "eye", "cheer"] as const) {
      const img = new Image();
      img.src = `/media/dive/${name}.webp`;
      img.decode().then(
        () => {
          sheets[name] = img;
          onLoad();
        },
        () => {}, // a missing sheet leaves its character out, the rest of the scene goes on
      );
    }
  }

  function resize(top: number) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    layout = layoutOf(w, h, Math.max(0, Math.min(top, h / 3)));
  }

  function sprite(name: SheetName, frame: number, x: number, y: number, size: number, alpha = 1) {
    const img = sheets[name];
    if (alpha <= 0) return;
    if (!img) {
      if (still && name !== "props" && name !== "eye") ctx.drawImage(still, x - size / 2, y - size / 2, size, size);
      return;
    }
    const r = frameRect(name, frame);
    ctx.globalAlpha = alpha;
    ctx.drawImage(img, r.x, r.y, r.size, r.size, x - size / 2, y - size / 2, size, size);
    ctx.globalAlpha = 1;
  }

  const looped = (name: "high" | "low" | "give" | "gaze" | "cheer", clock: number) =>
    Math.floor(clock / SHEETS[name].ms) % SHEETS[name].frames;

  function dust(cx: number, cy: number, reach: number, travel: number, speed: number, alpha: number) {
    for (const d of DUST) {
      const z = (((d.z - travel) % 1) + 1) % 1;
      const k = 0.32 / (z + 0.12);
      const x = cx + d.x * reach * k;
      const y = cy + d.y * reach * k;
      if (x < -20 || y < -20 || x > w + 20 || y > h + 20) continue;
      const a = alpha * Math.min(1, (1 - z) * 1.3) * Math.min(1, z * 12);
      const size = d.s * Math.min(3, 0.5 + k);
      if (speed > 0.02) {
        const back = 0.32 / (z + 0.12 + speed * 0.16);
        ctx.strokeStyle = css([255, 255, 255], a * 0.8);
        ctx.lineWidth = size;
        ctx.beginPath();
        ctx.moveTo(cx + d.x * reach * back, cy + d.y * reach * back);
        ctx.lineTo(x, y);
        ctx.stroke();
      } else {
        ctx.fillStyle = css([255, 255, 255], a * 0.75);
        ctx.fillRect(x - size / 2, y - size / 2, size, size);
      }
    }
  }

  function star(x: number, y: number, r: number, color: Rgb) {
    const glow = ctx.createRadialGradient(x, y, 0, x, y, r * 2.8);
    glow.addColorStop(0, css(color, 0.6));
    glow.addColorStop(1, css(color, 0));
    ctx.fillStyle = glow;
    ctx.fillRect(x - r * 3, y - r * 3, r * 6, r * 6);
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = Math.PI * (i / 5 - 0.5);
      const k = i % 2 ? r * 0.55 : r;
      ctx.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k);
    }
    ctx.closePath();
    ctx.lineJoin = "round";
    ctx.lineWidth = r * 0.35;
    ctx.fillStyle = ctx.strokeStyle = css(mix(color, [255, 255, 255], 0.45));
    ctx.stroke();
    ctx.fill();
  }

  function figure(cx: number, cy: number, side: number, state: DiveState, clock: number) {
    const unit = side / 360;
    const place = (i: number): [number, number] => {
      const [x, y] = starAt(i, state.figure);
      return [cx + (x / 100 - 0.5) * side, cy + (y / 100 - 0.5) * side];
    };
    ctx.lineCap = "round";
    ctx.lineWidth = Math.max(1.5, 3 * unit);
    FIGURES.forEach(({ edges }, f) => {
      const alpha = clamp(1 - Math.abs(state.figure - f) * 2.2);
      if (!alpha) return;
      ctx.strokeStyle = css([255, 255, 255], alpha * lerp(0.5, 0.9, clamp(state.stars * 7 - 6)));
      for (const [a, b] of edges) {
        // The later star of the two reaches out to the other.
        const [late, early] = a > b ? [a, b] : [b, a];
        const { draw } = starPhase(late, state.stars);
        if (!draw) continue;
        const [x0, y0] = place(late);
        const [x1, y1] = place(early);
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(lerp(x0, x1, draw), lerp(y0, y1, draw));
        ctx.stroke();
      }
    });
    for (let i = 0; i < STARS; i++) {
      const { fall, draw } = starPhase(i, state.stars);
      if (!fall) continue;
      const color = STAR_COLORS[i % STAR_COLORS.length] ?? NIGHT;
      const [x, y] = place(i);
      if (fall < 1) {
        // A shooting star from the upper left, with its tail.
        const sx = x - side * 1.1;
        const sy = y - side * 0.9;
        const t = fall * fall;
        const tail = Math.max(0, t - 0.3);
        const [ax, ay, tx, ty] = [lerp(sx, x, t), lerp(sy, y, t), lerp(sx, x, tail), lerp(sy, y, tail)];
        const g = ctx.createLinearGradient(tx, ty, ax, ay);
        g.addColorStop(0, css(color, 0));
        g.addColorStop(1, css(color));
        const width = ctx.lineWidth;
        ctx.strokeStyle = g;
        ctx.lineWidth = 6 * unit;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(ax, ay);
        ctx.stroke();
        ctx.lineWidth = width;
        star(ax, ay, 11 * unit, color);
      } else {
        const twinkle = 1 + 0.06 * Math.sin(clock / 400 + i * 2);
        star(x, y, 12 * unit * twinkle * (1 + 0.6 * Math.sin(Math.PI * draw)), color);
      }
    }
  }

  function draw(state: DiveState, clock: number) {
    const styles = getComputedStyle(document.documentElement);
    const theme = styles.colorScheme.includes("light") ? "light" : "dark";
    const mood = MOODS[theme];
    const { open, energy, houses, gaze, eye, end } = state;
    ctx.clearRect(0, 0, w, h);

    const s = screenRect(layout, w, h, open);
    const inSky = eye > 0.55 || end > 0;
    const outside = 1 - open;

    ctx.save();
    ctx.translate(s.cx, s.cy);
    ctx.rotate((end > 0 ? 0.07 : -0.07) * outside);
    ctx.translate(-s.cx, -s.cy);

    // Phone body
    const radius = s.w * 0.13;
    const bezel = s.w * 0.035;
    ctx.beginPath();
    ctx.roundRect(s.cx - s.w / 2 - bezel, s.cy - s.h / 2 - bezel, s.w + 2 * bezel, s.h + 2 * bezel, radius + bezel);
    ctx.fillStyle = "#050507";
    ctx.fill();
    ctx.lineWidth = Math.max(1, s.w * 0.006);
    ctx.strokeStyle = styles.getPropertyValue("--line");
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(s.cx - s.w / 2, s.cy - s.h / 2, s.w, s.h, radius);
    ctx.clip();

    // App background
    const moodColor = energy < 0.5 ? mix(mood.low, mood.mid, energy * 2) : mix(mood.mid, mood.high, energy * 2 - 1);
    const back = mix(moodColor, NIGHT, end > 0 ? 1 : clamp(gaze * 1.2));
    ctx.fillStyle = css(back);
    ctx.fillRect(0, 0, w, h);

    if (!inSky || eye < 1) {
      const x = lerp(lerp(layout.cx, w / 2, gaze), w / 2, eye);
      const y = lerp(lerp(layout.cy, layout.cy + (h / 2 - layout.cy) * 0.4, open), h / 2, gaze);
      const size = lerp(lerp(layout.phoneW * 1.02, layout.pilo, open), layout.cover * 1.02, gaze ** 1.5);

      if (end === 0 && gaze < 1) {
        ctx.fillStyle = mood.hill;
        ctx.globalAlpha = 1 - gaze;
        ctx.beginPath();
        ctx.ellipse(x, y + size * 0.26 + h, Math.max(size * 1.3, w * open), h, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      if (gaze > 0) dust(w / 2, h / 2, layout.cover * 0.7, 0, 0, gaze * (1 - eye));

      const poses = houses > 0 && houses < 1 ? Array.from({ length: 12 }, (_, i) => ({ i, ...housePose(i, houses) })) : [];
      const house = (p: (typeof poses)[number]) =>
        sprite("props", p.i, x + p.x * size, y + p.y * size, size * 0.24 * p.scale, p.opacity * (p.front ? 1 : 0.75));
      poses.filter((p) => !p.front).forEach(house);

      if (end === 0) {
        const settled = clamp((gaze - 0.85) / 0.15);
        if (eye === 0) {
          const { pose, squash } = poseAt(state);
          // Feet stay on the floor while it ducks into the next pose.
          ctx.save();
          ctx.translate(x, y + size * 0.36);
          ctx.scale(1 + squash * 0.5, 1 - squash);
          // Ends on frame 0, the first frame of the camera move.
          sprite(pose, gaze > 0.8 ? 0 : looped(pose, clock), 0, -size * 0.36, size, 1 - settled);
          ctx.restore();
          sprite("eye", 0, x, y, size, settled);
        } else {
          // Blend neighbouring frames: 28 stills become a continuous move.
          const f = eye * 1.25 * (SHEETS.eye.frames - 1);
          const zoomOut = 1 - clamp((eye - 0.72) / 0.25);
          const i = Math.floor(f);
          const part = f - i;
          const step = 1.147; // zoom between two rendered frames (scripts/dive/render.py)
          sprite("eye", i, x, y, size * step ** part, zoomOut);
          if (i < SHEETS.eye.frames - 1) sprite("eye", i + 1, x, y, size * step ** (part - 1), zoomOut * part);
        }
      }
      poses.filter((p) => p.front).sort((a, b) => a.scale - b.scale).forEach(house);
    }

    if (eye > 0.5) {
      const arrive = clamp((eye - 0.5) / 0.5);
      const speed = Math.sin(Math.PI * clamp((eye - 0.5) / 0.5 * 0.9 + state.stars * 0.1));
      const travel = eye * 1.6 + state.stars * 0.25 + state.figure * 0.08 + end * -0.5;
      const cx = lerp(w / 2, s.cx, end);
      const cy = lerp(h / 2, s.cy, end);
      dust(cx, cy, lerp(layout.cover * 0.7, layout.phoneH * 0.6, end), travel, end > 0 ? 0 : speed, arrive);
      if (state.stars > 0) {
        const side = lerp(layout.pilo * 0.86, layout.phoneW * 0.78, end);
        figure(layout.cx, lerp(layout.cy, layout.cy - layout.phoneH * 0.18, end), side, state, clock);
      }
      if (end > 0) {
        const rise = clamp((end - 0.45) / 0.55);
        sprite("cheer", looped("cheer", clock), layout.cx, layout.cy + layout.phoneH * lerp(0.7, 0.29, rise), layout.phoneW * 0.8);
      }
    }
    ctx.restore();
  }

  return { load, resize, draw };
}
