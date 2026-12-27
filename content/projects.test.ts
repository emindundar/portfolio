// @vitest-environment node
import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const dir = "content/projects";
const slugs = [...new Set(readdirSync(dir).map((f) => f.split(".")[0] ?? ""))];

describe("project content integrity", () => {
  it("has exactly seven projects", () => {
    expect([...slugs].sort()).toEqual(["bio-astral", "cursor-notion-mcp", "geotrack", "gymai", "karaoke-sync", "kipgoz", "notifyx"]);
  });
  it.each(slugs)("%s has meta, en and tr files", (slug) => {
    for (const f of [`${slug}.meta.json`, `${slug}.en.mdx`, `${slug}.tr.mdx`]) expect(existsSync(join(dir, f)), f).toBe(true);
  });
  it.each(slugs)("%s mdx bodies use the fixed section headings in order", (slug) => {
    const en = readFileSync(join(dir, `${slug}.en.mdx`), "utf8");
    const tr = readFileSync(join(dir, `${slug}.tr.mdx`), "utf8");
    const heads = (s: string) => [...s.matchAll(/^## (.+)$/gm)].map((m) => (m[1] ?? "").trim());
    expect(heads(en)).toEqual(["Problem", "Role", "Architecture", "Decisions", "Outcome"]);
    expect(heads(tr)).toEqual(["Problem", "Rol", "Mimari", "Kararlar", "Sonuç"]);
  });
  it.each(slugs)("%s cover assets exist when declared", (slug) => {
    const meta = JSON.parse(readFileSync(join(dir, `${slug}.meta.json`), "utf8"));
    if (!meta.cover) return;
    const base = join("public", meta.cover.src.replace(/^\//, ""));
    if (meta.cover.type === "image") expect(existsSync(`${base}-640.webp`), `${base}-640.webp`).toBe(true);
    else {
      expect(existsSync(`${base}.mp4`)).toBe(true);
      expect(existsSync(join("public", "media", slug, "poster-1280.webp"))).toBe(true);
    }
  });
});

const DIAGRAM = /<FlowDiagram\b[\s\S]*?\/>/g;

const metas = slugs.map((slug) => JSON.parse(readFileSync(join(dir, `${slug}.meta.json`), "utf8")) as {
  slug: string;
  featured?: boolean;
  order: number;
  cover?: { src: string };
  gallery?: { src: string; alt: { en: string; tr: string } }[];
});

describe("project content cross-references", () => {
  it("every services.json caseSlug is a project slug", () => {
    const services = JSON.parse(readFileSync("content/services.json", "utf8")) as { caseSlug: string }[];
    for (const s of services) expect(slugs, s.caseSlug).toContain(s.caseSlug);
  });
  it("every declared cover.src is a key in the media manifest", () => {
    const manifest = JSON.parse(readFileSync("lib/media-manifest.json", "utf8")) as Record<string, unknown>;
    for (const m of metas) if (m.cover) expect(Object.keys(manifest), m.slug).toContain(m.cover.src);
  });
  it("every gallery image is in the media manifest with its file on disk and a distinct alt per locale", () => {
    const manifest = JSON.parse(readFileSync("lib/media-manifest.json", "utf8")) as Record<string, { widths?: number[] }>;
    for (const m of metas)
      for (const g of m.gallery ?? []) {
        const widths = manifest[g.src]?.widths ?? [];
        expect(widths.length, `${m.slug}: ${g.src}`).toBeGreaterThan(0);
        for (const w of widths) expect(existsSync(join("public", `${g.src}-${w}.webp`)), `${g.src}-${w}.webp`).toBe(true);
        expect(g.alt.en.length, `${g.src} alt.en`).toBeGreaterThanOrEqual(5);
        expect(g.alt.tr.length, `${g.src} alt.tr`).toBeGreaterThanOrEqual(5);
        expect(g.alt.tr, `${g.src}: tr alt is a translation`).not.toBe(g.alt.en);
      }
    expect(metas.find((m) => m.slug === "gymai")?.gallery?.map((g) => g.src)).toEqual(["/media/gymai/poster", "/media/gymai/screens-right"]);
  });
  it("gymai thesis poster is the cropped one (header with names and e-mail addresses cut off)", () => {
    // The uncropped 746×1054 source renders at 640×904; the crop starts below the header block.
    const manifest = JSON.parse(readFileSync("lib/media-manifest.json", "utf8")) as Record<string, { height: number }>;
    expect(manifest["/media/gymai/poster"]?.height).toBeLessThan(900);
  });
  it.each(slugs)("%s has exactly one flow diagram of 3-6 steps inside the architecture section, in both languages", (slug) => {
    const counts = (["en", "tr"] as const).map((loc) => {
      const src = readFileSync(join(dir, `${slug}.${loc}.mdx`), "utf8");
      const [start, end] = loc === "en" ? ["## Architecture", "## Decisions"] : ["## Mimari", "## Kararlar"];
      const found = src.match(DIAGRAM) ?? [];
      expect(found, `${slug}.${loc}`).toHaveLength(1);
      const at = src.indexOf(found[0] ?? "");
      expect(at, `${slug}.${loc}: after the architecture heading`).toBeGreaterThan(src.indexOf(start));
      expect(at, `${slug}.${loc}: before the decisions heading`).toBeLessThan(src.indexOf(end));
      expect(found[0], `${slug}.${loc}: label`).toMatch(/label="[^"]{5,}"/);
      const steps = JSON.parse(/steps=\{(\[[\s\S]*?\])\}/.exec(found[0] ?? "")?.[1] ?? "[]") as string[];
      expect(steps.length, `${slug}.${loc}`).toBeGreaterThanOrEqual(3);
      expect(steps.length, `${slug}.${loc}`).toBeLessThanOrEqual(6);
      return steps.length;
    });
    expect(counts[0], `${slug}: same number of steps in en and tr`).toBe(counts[1]);
  });
  it("featured set is geotrack, kipgoz, gymai, karaoke-sync, bio-astral", () => {
    expect(metas.filter((m) => m.featured).map((m) => m.slug).sort()).toEqual(["bio-astral", "geotrack", "gymai", "karaoke-sync", "kipgoz"]);
  });
  it("every project has its clay object: still, turn sheet and OG picture", () => {
    for (const { slug } of metas) {
      for (const file of [`public/media/objects/${slug}.webp`, `public/media/objects/${slug}-turn.webp`, `assets/objects/${slug}.png`]) {
        expect(existsSync(file), file).toBe(true);
      }
    }
  });
  it("order values are 1..7 and unique", () => {
    expect(metas.map((m) => m.order).sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });
  it.each(slugs.flatMap((slug) => [`${slug}.en.mdx`, `${slug}.tr.mdx`]))("%s body is 180-350 words", (file) => {
    // Prose only: front matter, headings and the <FlowDiagram … /> element (labels, not sentences) are not counted.
    const body = readFileSync(join(dir, file), "utf8").replace(/^---[\s\S]*?---/, "").replace(/^## .+$/gm, "").replace(DIAGRAM, "");
    const words = body.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
    expect(words, file).toBeGreaterThanOrEqual(180);
    expect(words, file).toBeLessThanOrEqual(350);
  });
});

const SUFFIX = " — Emin Dündar";
const front = (file: string, key: string): string | undefined => {
  const fm = /^---\n([\s\S]*?)\n---/.exec(readFileSync(join(dir, file), "utf8"))?.[1] ?? "";
  return new RegExp(`^${key}: (.+)$`, "m").exec(fm)?.[1]?.trim();
};

describe("project search metadata", () => {
  const files = slugs.flatMap((slug) => [`${slug}.en.mdx`, `${slug}.tr.mdx`]);
  it.each(files)("%s has a 120-160 character description distinct from the summary", (file) => {
    const description = front(file, "description");
    expect(description, file).toBeDefined();
    expect(description!.length, file).toBeGreaterThanOrEqual(120);
    expect(description!.length, file).toBeLessThanOrEqual(160);
    expect(description, file).not.toBe(front(file, "summary"));
  });
  it.each(files)("%s meta title (seoTitle ?? title) fits 70 characters with the site suffix", (file) => {
    const title = front(file, "seoTitle") ?? front(file, "title") ?? "";
    expect(title.length, file).toBeGreaterThan(0);
    expect((title + SUFFIX).length, `${file}: ${title}`).toBeLessThanOrEqual(70);
  });
  it.each(files)("%s seoTitle, when present, keeps the product name of the title first", (file) => {
    const seo = front(file, "seoTitle");
    if (!seo) return;
    const product = (front(file, "title") ?? "").split(" — ")[0]!;
    expect(seo.startsWith(`${product} — `), file).toBe(true);
  });
});
