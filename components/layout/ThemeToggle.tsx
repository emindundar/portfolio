"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { applyTheme, currentTheme, THEME_EVENT, type Theme } from "@/lib/theme";

export function ThemeToggle() {
  const t = useTranslations("Nav");
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    // Read the DOM theme after mount so server and first client render match (hydration-safe);
    // the terminal can change it too, hence the event.
    const sync = () => setTheme(currentTheme());
    sync();
    window.addEventListener(THEME_EVENT, sync);
    return () => window.removeEventListener(THEME_EVENT, sync);
  }, []);

  function toggle() {
    applyTheme((theme ?? currentTheme()) === "dark" ? "light" : "dark");
  }

  const label = theme === "light" ? t("themeDark") : t("themeLight");

  return (
    <button type="button" onClick={toggle} aria-label={`${t("theme")}: ${label}`} className="font-mono text-muted hover:text-fg">
      [{label}]
    </button>
  );
}
