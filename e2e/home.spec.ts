import { test, expect, type Page } from "@playwright/test";

test.describe("home page", () => {
  test("hero headline is in the server HTML and accessible", async ({ page }) => {
    const res = await page.request.get("/en");
    const html = await res.text();
    expect(html).toContain("Software consultant, mobile and web developer.");
    await page.goto("/en");
    await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName("Emin Dündar Software consultant, mobile and web developer.");
  });

  test("the code font (40 KB) is not loaded: nothing on the page uses it", async ({ page }) => {
    await page.goto("/en");
    await page.waitForLoadState("networkidle");
    const loaded = await page.evaluate(() => [...document.fonts].filter((f) => f.status !== "unloaded").map((f) => f.family));
    expect(loaded.some((f) => /gabarito/i.test(f))).toBe(true);
    expect(loaded.filter((f) => /jetbrains/i.test(f))).toEqual([]);
  });

  test("capabilities list shows five facets with counts", async ({ page }) => {
    await page.goto("/en");
    const cells = page.getByTestId("capability");
    await expect(cells).toHaveCount(5);
    await expect(cells.first()).toContainText("Mobile");
    await expect(cells.first()).toContainText("5 projects");
    await expect(cells.first()).toHaveAttribute("href", /\/en\/work\?f=mobile$/);
  });

  test("featured list links to the project page", async ({ page }) => {
    await page.goto("/en");
    const first = page.getByTestId("project").first();
    await expect(first).toContainText("GeoTrack");
    await expect(first.getByRole("link")).toHaveAttribute("href", /\/en\/work\/geotrack$/);
  });

  test("each featured project shows a cover or its object", async ({ page }) => {
    await page.goto("/en");
    const cards = page.getByTestId("project");
    await expect(cards).toHaveCount(5);
    for (const card of await cards.all()) {
      await card.scrollIntoViewIfNeeded();
      await expect(card.locator("img").first()).toBeVisible();
    }
    const loaded = () => cards.locator("img").evaluateAll((els) => els.every((e) => (e as HTMLImageElement).naturalWidth > 0));
    await expect.poll(loaded).toBe(true);
  });

  const clay = (page: Page, slug: string) => page.getByRole("list", { name: "Projects" }).locator(`[data-clay="${slug}"]`);
  const sheets = (page: Page) => {
    const urls: string[] = [];
    page.on("request", (r) => {
      if (r.url().includes("-turn.webp")) urls.push(r.url());
    });
    return urls;
  };

  test("each project hangs in the hero as a link with its name", async ({ page, isMobile }) => {
    await page.goto("/en");
    const links = page.getByRole("list", { name: "Projects" }).getByRole("link");
    await expect(links).toHaveCount(isMobile ? 6 : 7);
    for (const name of ["GeoTrack", "Kipgöz", "GymAI", "Karaoke Sync", "Astro", "NotifyX"]) {
      await expect(page.getByRole("list", { name: "Projects" }).getByRole("link", { name, exact: true })).toBeVisible();
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  });

  test("objects turn towards the pointer; their frames load only once it moves", async ({ page, isMobile }) => {
    test.skip(isMobile, "mouse");
    const urls = sheets(page);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/en");
    await expect(page.locator("html")).toHaveClass(/\blenis\b/);
    await page.waitForLoadState("networkidle");
    expect(urls).toEqual([]);
    const pilo = clay(page, "bio-astral");
    await page.mouse.move(2, 300);
    await expect.poll(async () => Number(await pilo.getAttribute("data-frame"))).toBeLessThan(3);
    await page.mouse.move(page.viewportSize()!.width - 2, 300);
    await expect.poll(async () => Number(await pilo.getAttribute("data-frame"))).toBeGreaterThan(7);
    await expect(pilo.locator("img")).toHaveCSS("opacity", "0");
  });

  test("on a phone the objects turn with the scroll", async ({ page, isMobile }) => {
    test.skip(!isMobile, "touch");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/en");
    await expect(page.locator("html")).toHaveClass(/\blenis\b/);
    const pilo = clay(page, "bio-astral");
    await page.evaluate(() => window.scrollTo(0, 60));
    await expect(pilo).toHaveAttribute("data-frame", /\d/);
    const before = Number(await pilo.getAttribute("data-frame"));
    await page.evaluate(() => window.scrollTo(0, 340));
    await expect.poll(async () => Number(await pilo.getAttribute("data-frame"))).toBeLessThan(before);
  });

  test("reduced motion: objects are still pictures", async ({ page }) => {
    const urls = sheets(page);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/en");
    await expect(page.locator("html")).toHaveAttribute("data-motion", "reduced");
    await page.mouse.move(5, 300);
    await page.evaluate(() => window.scrollTo(0, 200));
    await page.waitForLoadState("networkidle");
    expect(urls).toEqual([]);
    await expect(clay(page, "bio-astral")).toHaveCSS("animation-name", "none");
    await expect(clay(page, "bio-astral").locator("img")).toBeVisible();
  });

  test("keyboard: Tab reaches the hero CTA with the accent focus ring", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard on desktop");
    await page.goto("/en");
    await expect(page.locator("html")).toHaveAttribute("data-motion", /reduced|full/);
    const cta = page.getByRole("link", { name: /view projects/i });
    const isFocused = () => cta.evaluate((el) => el === document.activeElement);
    for (let i = 0; i < 20 && !(await isFocused()); i++) await page.keyboard.press("Tab");
    await expect(cta).toBeFocused();
    // Justified sleep: the button's transition-colors also animates outline-color (200 ms); read it once settled.
    await page.waitForTimeout(250);
    const ring = await cta.evaluate((el) => {
      const accent = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim();
      const probe = document.createElement("span");
      probe.style.color = accent;
      document.body.appendChild(probe);
      const accentRgb = getComputedStyle(probe).color;
      probe.remove();
      const cs = getComputedStyle(el);
      return { width: cs.outlineWidth, style: cs.outlineStyle, color: cs.outlineColor, accentRgb };
    });
    expect(ring.style).toBe("solid");
    expect(ring.width).toBe("2px");
    expect(ring.color).toBe(ring.accentRgb);
  });

  test("turkish home renders translated sections", async ({ page }) => {
    await page.goto("/tr");
    await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName("Emin Dündar Yazılım danışmanı, mobil ve web geliştirici.");
    await expect(page.getByText("Yetkinlikler")).toBeVisible();
    await expect(page.getByTestId("capability").first()).toContainText("5 proje");
    await expect(page.getByTestId("project")).toHaveCount(5);
  });
});
