import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("private staff entry is separate from public booking", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await expect(page.locator('a[href^="/staff"]')).toHaveCount(0);
  await page.goto("/staff?view=portfolio");
  await page.waitForURL("**/staff/sign-in");
  await expect(
    page.getByRole("heading", { name: "Staff sign-in" }),
  ).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/,
  );
  await expect(page.getByRole("link", { name: "Book staff" })).toHaveCount(0);
  await expect(page.getByLabel("Work email")).toBeVisible();
  await expect(page.locator("input[name=password]")).toHaveAttribute(
    "type",
    "password",
  );
  const button = page.getByRole("button", { name: "Sign in", exact: true });
  if (await button.isDisabled())
    await expect(page.getByText(/awaiting setup/)).toBeVisible();
  else {
    await page.getByRole("button", { name: "Show password" }).click();
    await expect(page.locator("input[name=password]")).toHaveAttribute(
      "type",
      "text",
    );
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    375,
  );
  const report = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa"])
    .analyze();
  expect(report.violations.map((v) => v.id)).toEqual([]);
  if (await button.isEnabled()) {
    await page.getByText("Set or reset password").click();
    await expect(page.getByRole("button", { name: "Send code" })).toBeVisible();
    await page.getByText("Back to sign-in").click();
    await expect(button).toBeVisible();
  }
});
