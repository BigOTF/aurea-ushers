import { test, expect } from "@playwright/test";
test("home stories and questions", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Next photograph").click();
  await expect(
    page.getByAltText("Conference guests listening to a speaker"),
  ).toBeVisible();
  await expect(page.locator("blockquote")).toHaveCount(3);
  await page.getByRole("button", { name: "Corporate events" }).click();
  await expect(page.getByText("Book this service")).toHaveAttribute(
    "href",
    "/book?service=conference",
  );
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
      if (["", "about"].includes(route)) {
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
