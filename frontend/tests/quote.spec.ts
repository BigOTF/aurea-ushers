import { test, expect } from "@playwright/test";
for (const [action, label, confirm, result] of [
  ["accept", "Accept quote", "Confirm acceptance", "Quote accepted"],
  ["decline", "Decline", "Confirm decline", "You declined"],
  ["counter", "Suggest a price", "Send counteroffer", "Your offer"],
]) {
  test("private quote " + action, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 820 });
    let status = "quoted";
    const token = "00000000-0000-4000-8000-000000000001";
    await page.route("**/api/v1/quotes", (route) => {
      const body = route.request().postDataJSON();
      expect(body.token).toBe(token);
      if (body.action !== "view") {
        expect(body.action).toBe(action);
        if (action === "counter") expect(body.kobo).toBe(3500000);
        status =
          action === "counter"
            ? "requested"
            : action === "accept"
              ? "held"
              : "declined";
        return route.fulfill({ json: { ok: true } });
      }
      return route.fulfill({
        json: {
          status,
          reference: "1234-1234-1234",
          note: "Includes transport",
          start: "2030-01-02T10:00:00Z",
          end: "2030-01-02T16:00:00Z",
          kobo: "4000000",
          event: {
            service: "live",
            venue: "Lagos",
            name: "Guest",
            guests: 140,
            ushers: 6,
          },
          reply: status === "requested" ? "countered" : status,
          counter: "3500000",
          deadline: "2030-01-02T10:00:00Z",
        },
      });
    });
    await page.goto("/quote#" + token);
    await expect(page.getByText("Includes transport")).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      /noindex/,
    );
    await page.getByRole("button", { name: label, exact: true }).click();
    if (action === "counter")
      await page.getByLabel(/proposed total/).fill("35000");
    await page.getByRole("button", { name: confirm }).click();
    await expect(page.getByRole("status")).toContainText(result);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(375);
  });
}
