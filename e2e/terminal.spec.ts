import { test, expect, type Page } from "@playwright/test";

const dialog = (page: Page) => page.getByRole("dialog", { name: "terminal" });

async function openTerminal(page: Page, path = "/en") {
  await page.goto(path);
  await expect(page.locator("html")).toHaveAttribute("data-motion", /.+/);
  await page.locator("[data-terminal-open]").click();
  await expect(dialog(page)).toBeVisible();
}
async function type(page: Page, command: string) {
  const input = dialog(page).getByRole("textbox");
  await input.fill(command);
  await input.press("Enter");
}

test.describe("terminal", () => {
  test("the panel is downloaded on first use only", async ({ page }) => {
    const scripts: string[] = [];
    page.on("request", (r) => r.resourceType() === "script" && scripts.push(r.url()));
    await page.goto("/en");
    await expect(page.locator("html")).toHaveAttribute("data-motion", /.+/);
    await page.waitForLoadState("networkidle");
    const before = scripts.length;
    await page.locator("[data-terminal-open]").click();
    await expect(dialog(page)).toBeVisible();
    expect(scripts.length).toBeGreaterThan(before);
  });

  test("a failed data request leaves the page usable and the next click retries", async ({ page }) => {
    await page.route("**/en/terminal", (r) => r.abort(), { times: 1 });
    await page.goto("/en");
    await expect(page.locator("html")).toHaveAttribute("data-motion", /.+/);
    const failed = page.waitForEvent("requestfailed", (r) => r.url().endsWith("/en/terminal"));
    await page.locator("[data-terminal-open]").click();
    await failed;
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.locator("[data-terminal-open]").click();
    await expect(dialog(page)).toBeVisible();
  });

  test("filters and opens a project from the output", async ({ page }) => {
    await openTerminal(page);
    await type(page, "projects ai");
    const rows = dialog(page).getByRole("log").getByRole("button");
    await expect(rows).toHaveCount(2);
    await rows.filter({ hasText: "gymai" }).click();
    await expect(page).toHaveURL(/\/en\/work\/gymai$/);
    await expect(dialog(page)).toBeHidden();
  });

  test("theme command changes the page and the nav toggle together", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await openTerminal(page);
    await type(page, "theme light");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("button", { name: "Theme: Dark" })).toBeVisible();
  });

  test("lang keeps the page", async ({ page }) => {
    await openTerminal(page, "/en/about");
    await type(page, "lang tr");
    await expect(page).toHaveURL(/\/tr\/about$/);
  });

  test("shortcut, completion, history, Escape and focus return", async ({ page, isMobile }) => {
    test.skip(isMobile, "hardware keyboard");
    await page.goto("/en");
    await expect(page.locator("html")).toHaveAttribute("data-motion", /.+/);
    const opener = page.locator("[data-terminal-open]");
    await opener.focus();
    await page.keyboard.press("Control+k");
    const input = dialog(page).getByRole("textbox");
    await expect(input).toBeFocused();
    await input.fill("who");
    await input.press("Tab");
    await expect(input).toHaveValue("whoami");
    await input.press("Enter");
    await expect(dialog(page).getByRole("log")).toContainText("Emin Dündar — Istanbul");
    await input.press("ArrowUp");
    await expect(input).toHaveValue("whoami");
    // Nothing left to complete: Tab must leave the field.
    await input.press("Tab");
    await expect(input).not.toBeFocused();
    await page.keyboard.press("Escape");
    await expect(dialog(page)).toBeHidden();
    await expect(opener).toBeFocused();
  });

  test("tr: localized, fits 360px, quick commands work without typing", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await openTerminal(page, "/tr");
    await dialog(page).getByRole("button", { name: "skills" }).click();
    await expect(dialog(page).getByRole("log")).toContainText("Süreç otomasyonu");
    expect(await dialog(page).getByRole("log").evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    await page.keyboard.press("Escape");
    const box = (await page.getByRole("banner").boundingBox())!;
    expect(box.height).toBeLessThanOrEqual(98);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  });
});
