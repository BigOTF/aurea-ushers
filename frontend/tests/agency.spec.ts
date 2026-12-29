import { test, expect } from "@playwright/test";
test("about team and show staffing journey", async ({ page }) => {
  await page.goto("/about");
  await page.getByRole("button", { name: "VIP hosts" }).click();
  await expect(page.getByText(/A named host coordinates/)).toBeVisible();
  await page.getByText("Explore services").click();
  await page.locator('a[href="#live"]').click();
  await page.locator("#live").getByText("View event plan").click();
  await expect(
    page.getByRole("heading", { name: "Lagos live sessions" }),
  ).toBeVisible();
  await page.getByText("Plan a similar event").click();
  await page.waitForURL("**/book?service=live");
  await expect(
    page.getByRole("button", { name: "Live shows" }),
  ).toHaveAttribute("aria-pressed", "true");
});
