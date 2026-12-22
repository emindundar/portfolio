// Terminal command engine: pure, no DOM, no React. The panel renders `lines` and performs `effect`.
import { FACETS, type Facet } from "@/content/facet-list";
import type { Locale } from "@/i18n/routing";
import type { Theme } from "@/lib/theme";

export type TerminalProject = { slug: string; title: string; year: number; facets: Facet[]; stack: string[] };
export type TerminalData = {
  projects: TerminalProject[];
  whoami: string[];
  skills: { title: string; items: string[] }[];
  channels: { label: string; text: string; href: string }[];
};

export type Line = {
  text: string;
  tone?: "input" | "muted" | "error";
  /** Fixed-width first column. */
  lead?: string;
  /** External link (new tab). */
  href?: string;
  /** Clicking the line runs this command. */
  cmd?: string;
};

export type Effect =
  | { type: "navigate"; path: string }
  | { type: "theme"; theme: Theme }
  | { type: "lang"; locale: Locale }
  | { type: "cv"; locale: Locale }
  | { type: "grid" }
  | { type: "clear" }
  | { type: "close" };

export type Result = { lines: Line[]; effect?: Effect };
export type Translate = (key: string, values?: Record<string, string>) => string;
export type Context = { data: TerminalData; locale: Locale; theme: Theme; t: Translate };

export const COMMANDS = ["help", "whoami", "projects", "open", "skills", "cv", "contact", "theme", "lang", "grid", "clear", "exit"] as const;
export type Command = (typeof COMMANDS)[number];

const PAGES: Record<string, string> = {
  home: "/",
  work: "/work",
  about: "/about",
  services: "/services",
  contact: "/contact",
  colophon: "/colophon",
};

/** Keys are already folded (see `fold`). */
const ALIASES: Record<string, Command> = {
  "?": "help", yardim: "help",
  ls: "projects", projeler: "projects",
  cd: "open", ac: "open",
  beceriler: "skills",
  iletisim: "contact",
  tema: "theme",
  dil: "lang",
  izgara: "grid",
  temizle: "clear",
  quit: "exit", cikis: "exit",
};

const THEME_WORDS: Record<string, Theme> = { dark: "dark", koyu: "dark", light: "light", acik: "light" };

/** Case- and diacritic-insensitive form, safe for Turkish (İ, I, ı, ş, ç…). */
export function fold(s: string): string {
  return s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/ı/g, "i");
}

const asLocale = (s: string | undefined): Locale | null => (s === "en" || s === "tr" ? s : null);

/** Own keys only: visitors can type "constructor". */
function lookup<T>(table: Record<string, T>, key: string): T | null {
  return Object.hasOwn(table, key) ? (table[key] ?? null) : null;
}

function resolve(word: string): Command | null {
  if ((COMMANDS as readonly string[]).includes(word)) return word as Command;
  return lookup(ALIASES, word);
}

/** Levenshtein distance, for "did you mean". */
function distance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (const [i, ca] of [...a].entries()) {
    let left = i + 1;
    const next = [left];
    for (const [j, cb] of [...b].entries()) {
      left = Math.min((row[j + 1] ?? 0) + 1, left + 1, (row[j] ?? 0) + (ca === cb ? 0 : 1));
      next.push(left);
    }
    row = next;
  }
  return row.at(-1) ?? 0;
}

function closest(word: string, options: readonly string[]): string | undefined {
  const [best] = options.map((o) => ({ o, d: distance(word, o) })).sort((a, b) => a.d - b.d);
  return best && best.d <= 2 && best.d < word.length ? best.o : undefined;
}

function notFound(key: string, word: string, guess: string | undefined, t: Translate, prefix = ""): Result {
  const lines: Line[] = [{ text: t(key, { word }), tone: "error" }];
  if (guess) lines.push({ text: t("didYouMean", { guess: prefix + guess }), cmd: prefix + guess });
  return { lines };
}

function projects(args: string[], { data, t }: Context): Result {
  // `projects --f ai`, `projects ai` and `projects flutter` all work.
  const query = args.filter((a) => a !== "--f" && a !== "-f").join(" ");
  const isFacet = (FACETS as readonly string[]).includes(query);
  const hits = data.projects.filter(
    (p) => !query || (isFacet ? p.facets.includes(query as Facet) : p.stack.some((s) => fold(s).includes(query))),
  );
  if (hits.length === 0) return { lines: [{ text: t("noProjects", { query }), tone: "error" }, { text: t("facets", { list: FACETS.join(", ") }), tone: "muted" }] };
  return {
    lines: [
      ...hits.map((p) => ({ lead: p.slug, text: `${p.title} (${p.year})`, cmd: `open ${p.slug}` })),
      { text: t("openHint"), tone: "muted" as const },
    ],
  };
}

export function run(input: string, ctx: Context): Result {
  const { data, locale, theme, t } = ctx;
  const [word = "", ...args] = fold(input).trim().split(/\s+/);
  if (!word) return { lines: [] };
  if (word === "sudo") return { lines: [{ text: t("sudo") }], effect: { type: "navigate", path: "/contact" } };

  const command = resolve(word);
  const arg: string | undefined = args[0];
  switch (command) {
    case "help":
      return {
        lines: [
          ...COMMANDS.map((c) => ({ lead: c, text: t(`help.${c}`), cmd: c === "open" ? undefined : c })),
          { text: t("keys"), tone: "muted" },
        ],
      };
    case "whoami":
      return { lines: data.whoami.map((text) => ({ text })) };
    case "projects":
      return projects(args, ctx);
    case "open": {
      if (!arg) return { lines: [{ text: t("openUsage"), tone: "error" }] };
      const project = data.projects.find((p) => p.slug === arg);
      if (project) return { lines: [{ text: project.title, tone: "muted" }], effect: { type: "navigate", path: `/work/${arg}` } };
      const path = lookup(PAGES, arg);
      if (path) return { lines: [], effect: { type: "navigate", path } };
      return notFound("unknownPage", arg, closest(arg, openTargets(data)), t, "open ");
    }
    case "skills":
      return { lines: data.skills.map((s) => ({ lead: s.title, text: s.items.join(", ") })) };
    case "cv": {
      const l = arg ? asLocale(arg) : locale;
      if (!l) return { lines: [{ text: t("langUsage", { command: "cv" }), tone: "error" }] };
      return { lines: [{ text: t("cvOpening"), href: `/${l}/cv` }], effect: { type: "cv", locale: l } };
    }
    case "contact":
      return {
        lines: [
          ...data.channels.map((c) => ({ lead: c.label, text: c.text, href: c.href })),
          { text: t("contactForm"), cmd: "open contact" },
        ],
      };
    case "theme": {
      const next = arg ? lookup(THEME_WORDS, arg) : theme === "dark" ? "light" : "dark";
      if (!next) return { lines: [{ text: t("themeUsage"), tone: "error" }] };
      return { lines: [{ text: t(next === "dark" ? "themeDark" : "themeLight"), tone: "muted" }], effect: { type: "theme", theme: next } };
    }
    case "lang": {
      const next = arg ? asLocale(arg) : locale === "en" ? "tr" : "en";
      if (!next) return { lines: [{ text: t("langUsage", { command: "lang" }), tone: "error" }] };
      return { lines: [], effect: { type: "lang", locale: next } };
    }
    case "grid":
      return { lines: [{ text: t("grid"), tone: "muted" }], effect: { type: "grid" } };
    case "clear":
      return { lines: [], effect: { type: "clear" } };
    case "exit":
      return { lines: [], effect: { type: "close" } };
    default:
      return notFound("unknown", word, closest(word, COMMANDS), t);
  }
}

function openTargets(data: TerminalData): string[] {
  return [...data.projects.map((p) => p.slug), ...Object.keys(PAGES)];
}

/** Tab completion: the longest unambiguous extension of `input`; unchanged when there is none. */
export function complete(input: string, data: TerminalData): string {
  const text = fold(input).trimStart();
  const cut = text.lastIndexOf(" ") + 1;
  const head = text.slice(0, cut);
  const tail = text.slice(cut);
  if (!text) return input;
  let options: readonly string[] = COMMANDS;
  if (head) {
    const command = resolve(head.trim().split(/\s+/)[0] ?? "");
    options =
      command === "open" ? openTargets(data)
      : command === "projects" ? FACETS
      : command === "theme" ? ["dark", "light"]
      : command === "lang" || command === "cv" ? ["en", "tr"]
      : [];
  }
  const hits = options.filter((o) => o.startsWith(tail));
  let prefix = hits[0] ?? "";
  if (!prefix || (head && !tail)) return input;
  for (const hit of hits) while (!hit.startsWith(prefix)) prefix = prefix.slice(0, -1);
  return prefix.length > tail.length ? head + prefix : input;
}
