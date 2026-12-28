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
for (const [width, height] of [
  [1332, 588],
  [375, 812],
]) {
  test(
    "manual scroll tracks the front card in both directions at " + width,
    async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto("/");
      await page.evaluate(() => document.fonts.ready);
      const tabs = page.getByRole("group", { name: "Event types" });
      const cards = page.locator("#services article");
      const selected = tabs.locator("[aria-pressed=true]");
      const names = [
        "Corporate events",
        "VIP hospitality",
        "Private celebrations",
        "Wedding ushering",
      ];
      const stops = await page
        .locator('[id^="jump-"]')
        .evaluateAll((nodes) =>
          nodes.map((el) => el.getBoundingClientRect().top + window.scrollY),
        );
      for (const i of [0, 1, 2, 3, 2, 1, 0]) {
        const y = stops[i] - (width < 768 ? 200 : 164);
        await page.evaluate((top) => window.scrollTo(0, top), y);
        await expect(selected).toHaveText(names[i]);
        await expect(cards.nth(i)).toHaveCSS("position", "sticky");
        await expect
          .poll(() =>
            cards.nth(i).evaluate((el) => {
              const b = el.getBoundingClientRect();
              return el.contains(
                document.elementFromPoint(
                  b.x + b.width / 2,
                  b.y + b.height / 2,
                ),
              );
            }),
          )
          .toBe(true);
        if (i === 1) {
          await page.evaluate((top) => window.scrollTo(0, top), y - 120);
          await expect(selected).toHaveText(names[1]);
          const pinned = await cards.first().boundingBox();
          const incoming = await cards.nth(1).boundingBox();
          expect(pinned!.y + pinned!.height).toBeGreaterThan(incoming!.y);
          await page.screenshot({ path: ".next/scroll-" + width + ".jpg" });
        }
      }
    },
  );
}
