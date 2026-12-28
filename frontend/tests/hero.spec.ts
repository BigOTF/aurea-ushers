import { test, expect } from "@playwright/test";

test("autoplay, pause, scroll and reduced motion", async ({ page }) => {
  test.setTimeout(60000);
  await page.goto("/");
  await expect(page.locator("html")).toHaveCSS("scrollbar-width", "none");
  await expect(page.getByAltText(/Conference guests/)).toBeVisible({ timeout: 18000 });
  await page.getByLabel("Pause slideshow").click();
  await expect(page.getByLabel("Play slideshow")).toBeVisible();
  await page.mouse.wheel(0, 600);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await expect(page.getByLabel("Pause slideshow")).toHaveCount(0);
  await expect(page.getByAltText(/Newlyweds/)).toBeVisible();
});
