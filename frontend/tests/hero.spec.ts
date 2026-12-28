import { test, expect } from "@playwright/test";
test("hero rotates without controls and header stays visible", async ({
  page,
}) => {
  test.setTimeout(60000);
  await page.goto("/");
  await expect(page.locator("html")).toHaveCSS("scrollbar-width", "none");
  await expect(page.locator("#welcome button")).toHaveCount(0);
  await expect(page.getByAltText(/Conference stage/)).toBeVisible({
    timeout: 18000,
  });
  await page.mouse.wheel(0, 1200);
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(900);
  await expect
    .poll(() =>
      page.locator("header").evaluate((el) => el.getBoundingClientRect().top),
    )
    .toBe(0);
  await expect(page.locator("footer a[href='/book']")).toHaveCount(1);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await expect(
    page.getByAltText(/A guest at an evening reception/),
  ).toBeVisible();
});
