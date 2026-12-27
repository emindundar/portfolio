/**
 * Turns the clay objects towards the pointer; on touch screens they turn as they scroll through the viewport.
 * One shared loop for all objects on the page: it starts with the first pointer or scroll event (never at page load),
 * loads the turn sheet of an object only when that object is near the viewport, and stops once everything has settled.
 */
export const FRAMES = 11; // frames in public/media/objects/*-turn.webp, scripts/objects/render.py

type Item = { el: HTMLElement; sheet: HTMLElement; still: HTMLElement; src: string; now: number; state: "idle" | "loading" | "ready" };

const items = new Set<Item>();
let pointer: number | null = null;
let raf = 0;

const clamp = (v: number) => Math.min(1, Math.max(-1, v));
/** -1 (looks left) … 1 (looks right) → frame index. */
export const frameAt = (turn: number) => Math.round(((clamp(turn) + 1) / 2) * (FRAMES - 1));

function load(item: Item) {
  item.state = "loading";
  const img = new Image();
  img.src = item.src;
  img.decode().then(
    () => {
      item.sheet.style.backgroundImage = `url(${item.src})`;
      item.sheet.style.opacity = "1";
      item.still.style.opacity = "0";
      item.state = "ready";
      wake();
    },
    () => {}, // The still stays.
  );
}

function frame() {
  let moving = false;
  for (const item of items) {
    const box = item.el.getBoundingClientRect();
    if (box.bottom < -200 || box.top > window.innerHeight + 200) continue;
    if (item.state === "idle") load(item);
    if (item.state !== "ready") continue;
    const target = pointer === null
      ? clamp(((box.top + box.height / 2) / window.innerHeight) * 2 - 1)
      : clamp((pointer - box.left - box.width / 2) / (window.innerWidth * 0.45));
    item.now += (target - item.now) * 0.14;
    if (Math.abs(target - item.now) > 0.01) moving = true;
    const f = frameAt(item.now);
    item.el.dataset.frame = String(f);
    item.sheet.style.backgroundPositionX = `${(f / (FRAMES - 1)) * 100}%`;
  }
  raf = moving ? requestAnimationFrame(frame) : 0;
}
function wake() {
  if (!raf) raf = requestAnimationFrame(frame);
}
function onPointer(e: PointerEvent) {
  if (e.pointerType !== "mouse") return;
  pointer = e.clientX;
  wake();
}

export function register(el: HTMLElement, src: string): () => void {
  const sheet = el.querySelector<HTMLElement>("[data-turn]");
  const still = el.querySelector<HTMLElement>("img");
  if (!sheet || !still) return () => {};
  const item: Item = { el, sheet, still, src, now: 0, state: "idle" };
  if (!items.size) {
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("scroll", wake, { passive: true });
  }
  items.add(item);
  return () => {
    items.delete(item);
    sheet.style.opacity = "0";
    still.style.opacity = "";
    if (items.size) return;
    window.removeEventListener("pointermove", onPointer);
    window.removeEventListener("scroll", wake);
    cancelAnimationFrame(raf);
    raf = 0;
  };
}
