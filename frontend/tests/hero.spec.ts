import { test, expect } from "@playwright/test";
test("hero rotates without controls and header stays visible", async ({
  page,
}) => {
  test.setTimeout(60000);
  await page.goto("/");
  await expect(page.locator("html")).toHaveCSS("scrollbar-width", "none");
  await expect(page.locator("#welcome button")).toHaveCount(0);
  await expect(page.getByAltText(/Wedding reception seating/)).toBeVisible({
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
    page.locator("#welcome").getByAltText(/Clout Talk Concert/),
  ).toBeVisible();
});
for (const width of [375, 1440])
  test("cards stack at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 875 });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const first = page.locator("#staff-conference");
    await expect(first).toHaveCSS("position", "sticky");
    await page
      .locator("#jump-vip")
      .evaluate((el) =>
        window.scrollBy(0, el.getBoundingClientRect().top - 350),
      );
    await expect
      .poll(() => first.evaluate((el) => el.getBoundingClientRect().top))
      .toBeLessThan(210);
    await page
      .locator("#staff-vip img")
      .evaluate((el) => (el as HTMLImageElement).decode());
    await page.screenshot({ path: ".next/stack" + width + ".jpg" });
    await page.getByRole("button", { name: "Wedding ushering" }).click();
    await expect(
      page.getByRole("button", { name: "Wedding ushering" }),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(
      page.getByRole("link", { name: "Book Wedding ushering" }),
    ).toBeInViewport();
  });
