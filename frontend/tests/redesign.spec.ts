import { test, expect } from "@playwright/test";
test("home stories and questions", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("blockquote")).toHaveCount(6);
  await expect(page.locator("[aria-hidden=false] figcaption img")).toHaveCount(
    6,
  );
  const reviews = page
    .locator("figure")
    .filter({ has: page.locator("blockquote") });
  const top = await reviews.first().boundingBox();
  const lower = await reviews.nth(1).boundingBox();
  expect(lower!.y - top!.y).toBeGreaterThan(30);
  expect(top!.height).toBeGreaterThanOrEqual(380);
  await expect(
    page.getByRole("link", { name: "Privacy policy" }),
  ).toHaveAttribute("href", "/privacy");
  await expect(
    page.getByRole("link", { name: "Terms & conditions" }),
  ).toHaveAttribute("href", "/terms");
  await page.getByRole("link", { name: "Our services", exact: true }).click();
  for (const [name, id] of [
    ["VIP hospitality", "vip"],
    ["Wedding ushering", "wedding"],
    ["Corporate events", "conference"],
  ]) {
    const button = page.getByRole("button", { name });
    await button.click();
    await expect(button).toHaveAttribute("aria-pressed", "true");
    // Wait for the native smooth scroll to finish before the next click.
    await expect
      .poll(() =>
        page
          .locator("#jump-" + id)
          .evaluate((el) => Math.round(el.getBoundingClientRect().top)),
      )
      .toBe(164);
  }
  await expect(
    page.getByRole("link", { name: "Book Corporate events" }),
  ).toHaveAttribute("href", "/book?service=conference");
  await page.getByRole("button", { name: /specific dress code/ }).click();
  await expect(page.getByText(/colour palette/)).toBeVisible();
});
for (const width of [375, 1440])
  test("responsive site " + width, async ({ page }) => {
    test.setTimeout(120000);
    await page.setViewportSize({ width, height: 875 });
    for (const route of [
      "",
      "about",
      "services",
      "portfolio",
      "book",
      "join",
      "faq",
      "contact",
      "portfolio/wedding",
    ]) {
      await page.goto("/" + route);
      await page.evaluate(() => document.fonts.ready);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        route,
      ).toBe(width);
      await expect(page.locator("html")).toHaveCSS("scrollbar-width", "none");
      if (
        [
          "",
          "about",
          "services",
          "portfolio",
          "book",
          "contact",
          "join",
          "faq",
        ].includes(route)
      ) {
        await page.evaluate(async () => {
          for (const img of document.images) img.loading = "eager";
          await Promise.all([...document.images].map((img) => img.decode()));
        });
        await page.screenshot({
          path: ".next/" + (route || "home") + width + ".jpg",
          fullPage: true,
        });
      }
    }
  });
