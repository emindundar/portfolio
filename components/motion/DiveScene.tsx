"use client";

import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "./useReducedMotion";

/** Failed chunk: collapse the tall scroll track to the static list (see the `dive` variants in app/globals.css). */
function Off({ el }: { el: HTMLElement }) {
  return <span hidden ref={() => void el.setAttribute("data-dive", "off")} />;
}

const Impl = lazy<React.ComponentType<{ el: HTMLElement }>>(() =>
  import("./DiveScene.impl")
    .then((m) => ({ default: m.DiveSceneImpl }))
    .catch(() => ({ default: Off })),
);

/**
 * Scroll track of the dive scene, closed until the visitor starts it with a `[data-dive-start]` button inside;
 * `[data-dive-close]` or Escape ends it. The markup is server-rendered; the lazy impl (GSAP timeline, painter and about
 * 3 MB of sprites) loads on start and only animates it.
 */
export function DiveScene({ children, className, labelledBy }: { children: React.ReactNode; className?: string; labelledBy: string }) {
  const [el, setEl] = useState<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  const touched = useRef(false);
  const reduced = useReducedMotion();

  // The section changes height by several screens: go to its start and keep the focus on the button that undoes the step.
  useEffect(() => {
    if (!el || !touched.current) return;
    el.querySelector<HTMLElement>(open ? "[data-dive-close]" : "[data-dive-start]")?.focus({ preventScroll: true });
    const header = open ? 0 : 80;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - header, behavior: "instant" });
  }, [el, open]);

  const toggle = (next: boolean) => {
    touched.current = true;
    setOpen(next);
  };

  return (
    <>
      {/* The controls are real <button>s in the server-rendered children; the section only listens for their events. */}
      <section
        ref={setEl}
        data-dive={open ? "" : "idle"}
        aria-labelledby={labelledBy}
        className={className}
        onClick={(e) => {
          if (!(e.target instanceof Element)) return;
          if (e.target.closest("[data-dive-start]")) toggle(true);
          else if (e.target.closest("[data-dive-close]")) toggle(false);
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape" && open) toggle(false);
        }}
      >
        {children}
      </section>
      {!reduced && open && el && (
        <Suspense fallback={null}>
          <Impl el={el} />
        </Suspense>
      )}
    </>
  );
}
