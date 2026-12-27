import { readFileSync } from "node:fs";
import { join } from "node:path";

const dir = join(process.cwd(), "assets", "fonts");

// Read synchronously at module scope. Under cacheComponents an image route is prerendered only if it finishes without
// waiting on uncached I/O: a readFile inside the function is a dynamic hole, and a module-scope readFile promise raced
// the prerender (the locale image came out static in one build and dynamic in the next).
const display = readFileSync(join(dir, "Gabarito-Bold.ttf"));
const text = readFileSync(join(dir, "Figtree-SemiBold.ttf"));

export async function ogFonts() {
  return [
    { name: "Gabarito", data: display, weight: 700 as const, style: "normal" as const },
    { name: "Figtree", data: text, weight: 600 as const, style: "normal" as const },
  ];
}
