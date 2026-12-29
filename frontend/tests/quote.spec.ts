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
          counter: status === "requested" ? "3500000" : null,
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

test("booking lookup keeps data private and an emailed link allows changes", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 820 });
  let changed = false;
  await page.route("**/api/v1/quotes", (route) => {
    const body = route.request().postDataJSON();
    if (body.action === "access")
      return route.fulfill({ status: 202, json: { ok: true } });
    if (body.action === "change") {
      expect(body.guests).toBe(250);
      expect(body.ushers).toBe(9);
      changed = true;
      return route.fulfill({ json: { ok: true } });
    }
    return route.fulfill({
      json: {
        status: "requested",
        start: "2030-01-02T10:00:00Z",
        end: "2030-01-02T16:00:00Z",
        event: {
          name: "Private organiser",
          service: "live",
          venue: "Lagos",
          guests: 200,
          ushers: 6,
        },
      },
    });
  });
  await page.goto("/quote");
  await page.getByLabel("Booking reference").fill("ABC1-2345-6789");
  await page.getByRole("button", { name: "Email my link" }).click();
  await expect(page.getByRole("status")).toContainText("check your email");
  await expect(page.getByText("Private organiser")).toHaveCount(0);
  await page.goto("/about");
  await page.goto("/quote#00000000-0000-4000-8000-000000000001");
  await page.getByRole("button", { name: "Request changes" }).click();
  await page.getByLabel("Guests", { exact: true }).fill("250");
  await page.getByLabel("Ushers", { exact: true }).fill("9");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    375,
  );
  await page.getByRole("button", { name: "Send changes" }).click();
  await expect(page.getByText("Changes awaiting review")).toBeVisible();
  expect(changed).toBeTruthy();
});
