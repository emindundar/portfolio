export const THEMES = ["dark", "light"] as const;
export type Theme = (typeof THEMES)[number];
export const THEME_COOKIE = "theme";

export function parseTheme(v: unknown): Theme | null {
  return v === "dark" || v === "light" ? v : null;
}

/**
 * Runs in the browser before hydration. ThemeScript stringifies this function into an inline
 * <script>, so it MUST stay self-contained: no references to module-level identifiers, no helpers.
 */
export function applyThemeFromCookie(cookieName: string): void {
  for (const raw of document.cookie.split(";")) {
    const pair = raw.trim();
    if (pair.indexOf(cookieName + "=") === 0) {
      const v = pair.slice(cookieName.length + 1);
      if (v === "dark" || v === "light") document.documentElement.setAttribute("data-theme", v);
      return;
    }
  }
}

/** Fired on `window` after applyTheme, so every theme control shows the same state. */
export const THEME_EVENT = "themechange";

export function currentTheme(): Theme {
  const attr = parseTheme(document.documentElement.getAttribute("data-theme"));
  if (attr) return attr;
  return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

export function applyTheme(theme: Theme): void {
  document.documentElement.setAttribute("data-theme", theme);
  document.cookie = themeCookieString(theme);
  window.dispatchEvent(new Event(THEME_EVENT));
}

export function themeCookieString(t: Theme): string {
  return `${THEME_COOKIE}=${t}; Path=/; Max-Age=31536000; SameSite=Lax`;
}
