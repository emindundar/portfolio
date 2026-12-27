"use client";

import { useCallback, useEffect, useState, type ComponentType } from "react";
import { useTranslations } from "next-intl";
import type { TerminalData } from "@/lib/terminal";

export type PanelProps = { data: TerminalData; open: boolean; onClose: () => void };

/**
 * Nav button and Ctrl/⌘+K shortcut. The panel, its command engine and its data are downloaded on first use only.
 * A bare-letter shortcut is avoided on purpose: WCAG 2.1.4, and ` is a dead key on Turkish keyboards.
 */
export function Terminal({ locale }: { locale: string }) {
  const t = useTranslations("Terminal");
  const [loaded, setLoaded] = useState<{ Panel: ComponentType<PanelProps>; data: TerminalData } | null>(null);
  const [open, setOpen] = useState(false);

  const ready = loaded !== null;
  const show = useCallback(async () => {
    try {
      if (!ready) {
        const [{ TerminalPanel }, res] = await Promise.all([import("./TerminalPanel"), fetch(`/${locale}/terminal`)]);
        if (!res.ok) return;
        setLoaded({ Panel: TerminalPanel, data: await res.json() });
      }
      setOpen(true);
    } catch {
      // Failed chunk or request: the terminal stays closed; every other route to the content still works, and the next click retries.
    }
  }, [ready, locale]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key.toLowerCase() !== "k" || !(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey) return;
      // Leave the shortcut alone while typing (Ctrl+K deletes to the end of the line on macOS).
      if (e.target instanceof Element && e.target.closest("input, textarea, select, [contenteditable]")) return;
      e.preventDefault();
      void show();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [show]);

  return (
    <>
      <button
        type="button"
        onClick={show}
        aria-label={t("open")}
        aria-haspopup="dialog"
        aria-keyshortcuts="Control+K Meta+K"
        title={`${t("open")} (Ctrl/⌘+K)`}
        data-terminal-open
        className="min-h-11 min-w-8 font-sans text-muted hover:text-fg"
      >
        &gt;_
      </button>
      {loaded && <loaded.Panel data={loaded.data} open={open} onClose={() => setOpen(false)} />}
    </>
  );
}
