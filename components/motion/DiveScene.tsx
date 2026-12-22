"use client";

import { lazy, Suspense, useEffect, useState } from "react";
import { useReducedMotion } from "./useReducedMotion";

/** Failed chunk: collapse the tall scroll track to the static list (see the `dive` variant in app/globals.css). */
function Off({ el }: { el: HTMLElement }) {
  return <span hidden ref={() => void el.setAttribute("data-dive", "off")} />;
}

const Impl = lazy<React.ComponentType<{ el: HTMLElement }>>(() =>
  import("./DiveScene.impl")
    .then((m) => ({ default: m.DiveSceneImpl }))
    .catch(() => ({ default: Off })),
);

/** Scroll track of the dive scene. The markup is server-rendered; the lazy impl only animates it. */
export function DiveScene({ children, className, labelledBy }: { children: React.ReactNode; className?: string; labelledBy: string }) {
  const [el, setEl] = useState<HTMLElement | null>(null);
  const [near, setNear] = useState(false);
  const reduced = useReducedMotion();
  // GSAP timeline, painter and about 3 MB of sprites: only for visitors who scroll, and not at page load.
  useEffect(() => {
    if (!el || reduced) return;
    const io = new IntersectionObserver(([entry]) => entry?.isIntersecting && setNear(true), { rootMargin: "100% 0px" });
    const watch = () => io.observe(el);
    if (window.scrollY > 0) watch();
    else window.addEventListener("scroll", watch, { once: true, passive: true });
    return () => {
      window.removeEventListener("scroll", watch);
      io.disconnect();
    };
  }, [el, reduced]);
  return (
    <>
      <section ref={setEl} data-dive="" aria-labelledby={labelledBy} className={className}>
        {children}
      </section>
      {!reduced && near && el && (
        <Suspense fallback={null}>
          <Impl el={el} />
        </Suspense>
      )}
    </>
  );
}
