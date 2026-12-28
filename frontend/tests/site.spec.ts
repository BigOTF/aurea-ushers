import { test, expect } from "@playwright/test";
test("responsive brand", async ({ page }) => {
  for (const width of [375, 1440]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto("/");
    await expect(page.getByRole("heading").first()).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  }
});
test("menu closes and restores focus", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const menu = page.getByRole("button", { name: "Menu" });
  await menu.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await menu.click();
  await page.mouse.click(8, 150);
  await expect(page.getByRole("dialog")).toHaveCount(0);
});
test("homepage hero loads", async ({ page }) => {
  await page.goto("/");
  await expect
    .poll(() =>
      page
        .locator("main img")
        .first()
        .evaluate((img) => (img as HTMLImageElement).naturalWidth),
    )
    .toBeGreaterThan(0);
  await expect(page.getByText("Plan your event")).toHaveAttribute(
    "href",
    "/book",
  );
});
test("service preselection", async ({ page }) => {
  await page.goto("/services");
  await page.getByRole("link", { name: "Book VIP hospitality" }).click();
  await expect(
    page.getByText("VIP hospitality", { exact: true }).first(),
  ).toBeVisible();
});
test("filter, empty state and gallery", async ({ page }) => {
  await page.goto("/portfolio");
  await page.getByRole("button", { name: "VIP hospitality" }).click();
  await page.getByText("Show all events").click();
  await page.getByText("Dinner at dusk").click();
  await expect(page).toHaveURL(/portfolio\/dinner/);
  const btn = page
    .getByText("Enlarge photograph")
    .or(page.getByRole("button", { name: "Enlarge photograph" }));
  await btn.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(btn).toBeFocused();
  await page.goto("/portfolio/unknown");
  await expect(page.getByText("Page not found")).toBeVisible();
});
