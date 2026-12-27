import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const dir = join(process.cwd(), "assets", "objects");

// Synchronous and at module scope for the same reason as the fonts (see fonts.ts).
const OBJECTS = new Map(
  readdirSync(dir).map((f) => [f.replace(/\.png$/, ""), `data:image/png;base64,${readFileSync(join(dir, f)).toString("base64")}`]),
);

/** The clay object of a project; Pilo when it has none. */
export function ogObject(slug: string): string {
  return OBJECTS.get(slug) ?? OBJECTS.get("bio-astral")!;
}
