"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils/cn";
import { register } from "./turn";
import { useReducedMotion } from "./useReducedMotion";

/**
 * The 3D clay object of a project (scripts/objects). Decorative: whatever stands next to it carries the name.
 * A still in the server HTML and under reduced motion; otherwise it turns towards the pointer (see turn.ts).
 */
export function ClayObject({ slug, className, drift, eager }: { slug: string; className?: string; /** Seconds: floats, out of step with the others. */ drift?: number; eager?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced || !ref.current) return;
    return register(ref.current, `/media/objects/${slug}-turn.webp`);
  }, [reduced, slug]);
  return (
    <span
      ref={ref}
      data-clay={slug}
      aria-hidden="true"
      style={drift === undefined ? undefined : ({ "--drift": `${-drift}s` } as React.CSSProperties)}
      className={cn("pointer-events-none relative block aspect-square select-none", drift !== undefined && "drift", className)}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- one small pre-built still */}
      <img src={`/media/objects/${slug}.webp`} alt="" width={400} height={400} loading={eager ? "eager" : "lazy"} decoding="async" draggable={false} className="block h-full w-full" />
      <span data-turn className="absolute inset-0 bg-[length:1100%_100%] opacity-0" />
    </span>
  );
}
