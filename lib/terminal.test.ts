import { describe, it, expect } from "vitest";
import en from "@/messages/en.json";
import tr from "@/messages/tr.json";
import { COMMANDS, complete, fold, run, type Context, type TerminalData } from "./terminal";

const data: TerminalData = {
  projects: [
    { slug: "geotrack", title: "GeoTrack", year: 2026, facets: ["mobile", "backend"], stack: ["Flutter", "Node.js"] },
    { slug: "gymai", title: "GymAI", year: 2025, facets: ["mobile", "ai"], stack: ["Flutter", "Google Gemini API"] },
    { slug: "karaoke-sync", title: "Karaoke", year: 2025, facets: ["web"], stack: ["Next.js"] },
  ],
  whoami: ["Emin"],
  skills: [{ title: "Web", items: ["Next.js", "CSS"] }],
  channels: [{ label: "GitHub", text: "github.com/x", href: "https://github.com/x" }],
};
const ctx: Context = { data, locale: "en", theme: "dark", t: (k, v) => (v ? `${k}:${Object.values(v).join()}` : k) };
const exec = (input: string, over: Partial<Context> = {}) => run(input, { ...ctx, ...over });
const slugs = (input: string) => exec(input).lines.flatMap((l) => l.lead ?? []);

describe("run", () => {
  it("lists every command in help, each described in both languages", () => {
    expect(slugs("help")).toEqual([...COMMANDS]);
    for (const m of [en, tr]) expect(Object.keys(m.Terminal.help).sort()).toEqual([...COMMANDS].sort());
  });

  it("filters projects by facet (with or without --f) and by technology", () => {
    expect(slugs("projects")).toHaveLength(3);
    expect(slugs("projects --f ai")).toEqual(["gymai"]);
    expect(slugs("projects ai")).toEqual(["gymai"]);
    expect(slugs("projects FLUTTER")).toEqual(["geotrack", "gymai"]);
    expect(slugs("projects google gemini")).toEqual(["gymai"]);
    expect(exec("projects cobol").lines[0]).toEqual({ text: "noProjects:cobol", tone: "error" });
  });

  it("opens projects and pages", () => {
    expect(exec("open geotrack").effect).toEqual({ type: "navigate", path: "/work/geotrack" });
    expect(exec("open home").effect).toEqual({ type: "navigate", path: "/" });
    expect(exec("open").effect).toBeUndefined();
    const miss = exec("open geotrak");
    expect(miss.effect).toBeUndefined();
    expect(miss.lines[1]?.cmd).toBe("open geotrack");
  });

  it("toggles or sets theme and language, and rejects unknown values", () => {
    expect(exec("theme").effect).toEqual({ type: "theme", theme: "light" });
    expect(exec("theme koyu").effect).toEqual({ type: "theme", theme: "dark" });
    expect(exec("theme pink").effect).toBeUndefined();
    expect(exec("lang").effect).toEqual({ type: "lang", locale: "tr" });
    expect(exec("lang de").effect).toBeUndefined();
    expect(exec("cv", { locale: "tr" }).effect).toEqual({ type: "cv", locale: "tr" });
    expect(exec("cv en", { locale: "tr" }).effect).toEqual({ type: "cv", locale: "en" });
  });

  it("accepts Turkish names in any case", () => {
    expect(exec("İLETİŞİM").lines).toEqual(exec("contact").lines);
    expect(exec("ÇIKIŞ").effect).toEqual({ type: "close" });
    expect(fold("Işık Ağaç")).toBe("isik agac");
  });

  it("suggests close commands and survives odd input", () => {
    expect(exec("projcts").lines[1]?.cmd).toBe("projects");
    for (const w of ["constructor", "__proto__", "toString"]) {
      expect(exec(w).lines[0]?.tone).toBe("error");
      expect(exec(`open ${w}`).effect).toBeUndefined();
      expect(exec(`theme ${w}`).effect).toBeUndefined();
    }
    expect(exec("   ")).toEqual({ lines: [] });
  });
});

describe("complete", () => {
  it.each([
    ["pro", "projects"],
    ["open geo", "open geotrack"],
    ["open g", "open g"],
    ["projects a", "projects ai"],
    ["lang t", "lang tr"],
    ["c", "c"],
    ["zzz", "zzz"],
    ["", ""],
    ["open ", "open "],
    ["help", "help"],
  ])("%j → %j", (input, expected) => {
    expect(complete(input, data)).toBe(expected);
  });
});
