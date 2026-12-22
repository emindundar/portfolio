"use client";

import { captionAt, DIVE_QUERY, KEYFRAMES, START } from "@/lib/dive";
import { THEME_EVENT } from "@/lib/theme";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/motion";
import { createDivePainter } from "@/components/canvas/divePainter";

/** Loops (Pilo's hoop) stop this long after the last scroll: nothing moves on its own for more than 5 s (WCAG 2.2.2). */
const IDLE_MS = 4000;

// Effect-only. The scroll position scrubs one state object; the painter draws it on the canvas.
export function DiveSceneImpl({ el }: { el: HTMLElement }) {
  useGSAP(
    () => {
      const stage = el.querySelector<HTMLElement>("[data-dive-stage]");
      const canvas = el.querySelector("canvas");
      const captions = gsap.utils.toArray<HTMLElement>("[data-dive-caption]", el);
      const painter = canvas && createDivePainter(canvas);
      if (!stage || !painter) return;

      const mm = gsap.matchMedia();
      mm.add(DIVE_QUERY, () => {
        const state = { ...START };
        let awakeUntil = 0;
        let visible = false;
        let clock = 0;

        const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.6 } });
        for (const { to, duration, ease } of KEYFRAMES) tl.to(state, { ...to, duration, ease });

        const wake = () => {
          awakeUntil = performance.now() + IDLE_MS;
        };
        const measure = () => {
          painter.resize(document.querySelector("header")?.getBoundingClientRect().bottom ?? 0);
          wake();
        };
        const frame = (_time: number, delta: number) => {
          if (!visible || performance.now() > awakeUntil) return;
          clock += Math.min(delta, 100);
          painter.draw(state, clock);
          const caption = captionAt(tl.progress());
          const step = String(caption ?? "none");
          if (el.dataset.diveStep === step) return;
          el.dataset.diveStep = step; // CSS (poster) and e2e signal
          captions.forEach((c, i) => c.toggleAttribute("data-active", i === caption));
          // Inside the sky the app is dark in both themes.
          stage.toggleAttribute("data-night", caption === 4 || caption === null);
        };

        const view = ScrollTrigger.create({
          trigger: el,
          start: "top bottom",
          end: "bottom top",
          onToggle: ({ isActive }) => {
            visible = isActive;
            wake();
          },
        });
        visible = view.isActive;
        measure();
        painter.load(wake);
        gsap.ticker.add(frame);
        window.addEventListener("scroll", wake, { passive: true });
        window.addEventListener("resize", measure);
        window.addEventListener(THEME_EVENT, wake);

        return () => {
          gsap.ticker.remove(frame);
          window.removeEventListener("scroll", wake);
          window.removeEventListener("resize", measure);
          window.removeEventListener(THEME_EVENT, wake);
          delete el.dataset.diveStep;
          stage.removeAttribute("data-night");
          captions.forEach((c, i) => c.toggleAttribute("data-active", i === 0));
        };
      });
      return () => mm.revert();
    },
    { dependencies: [el], revertOnUpdate: true },
  );
  return null;
}
