import { test, expect, type Page } from "@playwright/test";

const scene = (page: Page) => page.locator("section[data-dive]");

async function scrollTo(page: Page, progress: number) {
  await scene(page).evaluate((el: HTMLElement, p) => {
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo(0, top + (el.offsetHeight - window.innerHeight) * p);
  }, progress);
}

test.describe("dive scene", () => {
  test("scrolling tells the story step by step and back", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/en");
    await expect(page.locator("html")).toHaveAttribute("data-motion", "full");
    for (const [p, step, heading] of [[0.2, "1", "Energy"], [0.35, "2", "Topic"], [0.44, "3", "Advice"], [0.75, "4", "Sky"], [0.2, "1", "Energy"]] as const) {
      await scrollTo(page, p);
      await expect(scene(page)).toHaveAttribute("data-dive-step", step);
      await expect(scene(page).getByRole("heading", { name: heading }).locator("..")).toHaveCSS("opacity", "1");
      await expect(scene(page).locator("[data-dive-caption][data-active]")).toHaveCount(1);
    }
    await scrollTo(page, 1);
    await expect(scene(page)).toHaveAttribute("data-dive-step", "5");
  });

  test("draws on the canvas", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/en");
    await scrollTo(page, 0.2);
    // Inside the app its background covers the whole canvas.
    await expect
      .poll(() => scene(page).locator("canvas").evaluate((c: HTMLCanvasElement) => c.getContext("2d")?.getImageData(2, c.height - 2, 1, 1).data[3]))
      .toBe(255);
  });

  test("nothing is downloaded before the first scroll", async ({ page }) => {
    const sprites: string[] = [];
    page.on("request", (r) => {
      if (/\/media\/dive\/(?!still)/.test(r.url())) sprites.push(r.url());
    });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/en");
    await expect(page.locator("html")).toHaveClass(/\blenis\b/);
    await page.waitForLoadState("networkidle");
    expect(sprites).toEqual([]);
    await scrollTo(page, 0);
    await expect.poll(() => sprites.length).toBeGreaterThan(0);
  });

  test("Pilo is there before its animation has loaded", async ({ page }) => {
    await page.route(/\/media\/dive\/(?!still)/, (route) => route.abort());
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/en");
    await scrollTo(page, 0.2);
    // Pilo's skin is the only strongly yellow thing on the stage.
    const yellow = () =>
      scene(page).locator("canvas").evaluate((c: HTMLCanvasElement) => {
        const d = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
        let n = 0;
        for (let i = 0; i < d.length; i += 4 * 97) if (d[i]! > 220 && d[i + 1]! > 170 && d[i + 2]! < 140) n++;
        return n;
      });
    await expect.poll(yellow).toBeGreaterThan(50);
  });

  test("the skip link jumps past the scene", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/en");
    await scrollTo(page, 0.2);
    await expect(scene(page)).toHaveAttribute("data-dive-step", "1");
    await scene(page).getByRole("link", { name: "Skip the animation" }).click();
    await expect.poll(() => scene(page).evaluate((el) => el.getBoundingClientRect().bottom), { timeout: 5000 }).toBeLessThan(200);
  });

  test("reduced motion: a still and a readable list, no tall track, no sprites", async ({ page }) => {
    const sprites: string[] = [];
    page.on("request", (r) => {
      if (/\/media\/dive\/(?!still)/.test(r.url())) sprites.push(r.url());
    });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/tr");
    await expect(page.locator("html")).toHaveAttribute("data-motion", "reduced");
    await scene(page).scrollIntoViewIfNeeded();
    for (const name of ["Enerji", "Konu", "Öğüt", "Gökyüzü"]) await expect(scene(page).getByRole("heading", { name })).toBeVisible();
    await expect(scene(page).getByRole("img", { name: /Pilo/ })).toBeVisible();
    await expect(scene(page).locator("canvas")).toBeHidden();
    expect(await scene(page).evaluate((el: HTMLElement) => el.offsetHeight / window.innerHeight)).toBeLessThan(2.5);
    expect(sprites).toEqual([]);
  });

  test("without JavaScript the section is the static list", async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto("/en");
    await expect(scene(page).getByRole("heading", { name: "Sky" })).toBeVisible();
    await expect(scene(page).getByRole("link", { name: "Skip the animation" })).toBeHidden();
    await ctx.close();
  });
});
