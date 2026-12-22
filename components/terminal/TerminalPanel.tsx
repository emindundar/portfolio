"use client";

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { useReducedMotion } from "@/components/motion/useReducedMotion";
import { complete, run, type Effect, type Line } from "@/lib/terminal";
import { applyTheme, currentTheme } from "@/lib/theme";
import { cn } from "@/lib/utils/cn";
import type { PanelProps } from "./Terminal";

const MAX_LINES = 300;
const SHORTCUTS = ["help", "whoami", "projects", "skills", "cv", "contact"];

function OutputLine({ line, newTab, onRun }: { line: Line; newTab: string; onRun: (cmd: string) => void }) {
  const body = (
    <>
      {line.lead && <span className="w-44 shrink-0 text-accent">{line.lead}</span>}
      <span className="min-w-0 break-words">{line.text}</span>
    </>
  );
  const row = "flex flex-col gap-x-4 py-1 text-left sm:flex-row";
  if (line.href) {
    const external = !line.href.startsWith("mailto:");
    return (
      <a href={line.href} {...(external && { target: "_blank", rel: "noreferrer noopener" })} className={cn(row, "underline decoration-line underline-offset-4 hover:decoration-accent")}>
        {body}
        {external && <span className="sr-only"> ({newTab})</span>}
      </a>
    );
  }
  if (line.cmd) {
    const { cmd } = line;
    return (
      <button type="button" onClick={() => onRun(cmd)} className={cn(row, "w-full hover:bg-surface")}>
        {body}
      </button>
    );
  }
  return (
    <p className={cn(row, line.tone === "muted" && "text-muted", line.tone === "input" && "pt-3 text-muted")}>
      {line.tone === "error" && <span aria-hidden="true" className="text-accent">!</span>}
      {body}
    </p>
  );
}

export function TerminalPanel({ data, open, onClose }: PanelProps) {
  const t = useTranslations("Terminal");
  const newTab = useTranslations("Common")("newTab");
  const locale = useLocale() as "en" | "tr";
  const router = useRouter();
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const dialog = useRef<HTMLDialogElement>(null);
  const output = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const [lines, setLines] = useState<Line[]>([]);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [cursor, setCursor] = useState(0);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open && !el.open) {
      el.showModal();
      field.current?.focus();
    } else if (!open && el.open) el.close(); // native close() returns focus to the opener
  }, [open]);

  useEffect(() => {
    const el = output.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines]);

  function perform(effect: Effect) {
    switch (effect.type) {
      case "navigate":
        onClose();
        router.push(effect.path);
        break;
      case "theme":
        applyTheme(effect.theme);
        break;
      case "lang":
        onClose();
        router.replace(pathname, { locale: effect.locale });
        break;
      case "cv":
        // A blocked popup is fine: the printed line is the same link.
        window.open(`/${effect.locale}/cv`, "_blank", "noopener");
        break;
      case "grid":
        document.documentElement.toggleAttribute("data-grid");
        break;
      case "clear":
        setLines([]);
        break;
      case "close":
        onClose();
    }
  }

  function execute(raw: string) {
    const command = raw.trim();
    setInput("");
    if (!command) return;
    const entries = [...history, command];
    setHistory(entries);
    setCursor(entries.length);
    // Keys come from the pure engine, so the literal-key typing of useTranslations does not apply.
    const translate = (key: string, values?: Record<string, string>) => t(key as Parameters<typeof t>[0], values);
    const { lines: out, effect } = run(command, { data, locale, theme: currentTheme(), t: translate });
    setLines((prev) => [...prev, { text: `> ${command}`, tone: "input" as const }, ...out].slice(-MAX_LINES));
    if (effect) perform(effect);
    field.current?.focus();
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Tab" && !e.shiftKey) {
      // Only swallowed when it completes something, so Tab still leaves the field (WCAG 2.1.2).
      const next = complete(input, data);
      if (next === input) return;
      e.preventDefault();
      setInput(next);
    } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const next = Math.min(history.length, Math.max(0, cursor + (e.key === "ArrowUp" ? -1 : 1)));
      setCursor(next);
      setInput(history[next] ?? "");
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    execute(input);
  }

  return (
    <dialog
      ref={dialog}
      aria-label={t("title")}
      data-terminal
      data-lenis-prevent
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className={cn(
        "m-0 w-full max-w-none border-b border-accent bg-bg p-0 font-mono text-sm text-fg backdrop:bg-bg/70",
        !reduced && "transition-transform duration-200 ease-out starting:-translate-y-full",
      )}
    >
      <div className="flex h-[70dvh] flex-col">
        <div className="flex items-center justify-between border-b border-line px-4 md:px-6">
          <p className="text-muted">emindundar — {t("title")}</p>
          <button type="button" onClick={onClose} className="min-h-11 text-muted hover:text-fg">
            [{t("close")}]
          </button>
        </div>
        <div ref={output} role="log" aria-label={t("output")} tabIndex={0} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-3 -outline-offset-2 md:px-6">
          <p className="py-1">{t("welcome")}</p>
          {lines.map((line, i) => (
            <OutputLine key={i} line={line} newTab={newTab} onRun={execute} />
          ))}
        </div>
        <div role="group" aria-label={t("shortcuts")} className="flex shrink-0 gap-2 overflow-x-auto px-4 py-2 md:px-6">
          {SHORTCUTS.map((c) => (
            <button key={c} type="button" onClick={() => execute(c)} className="min-h-11 shrink-0 border border-line px-3 -outline-offset-2 hover:border-fg">
              {c}
            </button>
          ))}
        </div>
        <form onSubmit={onSubmit} className="flex shrink-0 items-center gap-2 border-t border-line px-4 md:px-6">
          <span aria-hidden="true" className="text-accent">&gt;</span>
          {/* 16px: iOS zooms into smaller fields. */}
          <input
            ref={field}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            aria-label={t("input")}
            placeholder={t("placeholder")}
            autoCapitalize="none"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="go"
            className="min-h-12 min-w-0 flex-1 bg-transparent px-1 text-base caret-accent -outline-offset-2 placeholder:text-muted"
          />
        </form>
      </div>
    </dialog>
  );
}
