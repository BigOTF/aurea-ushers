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
  await page.waitForURL("**/book?service=vip");
  await expect(
    page.getByRole("button", { name: "VIP hospitality" }),
  ).toHaveAttribute("aria-pressed", "true");
});
test("filter, VIP plan and gallery", async ({ page }) => {
  await page.goto("/portfolio");
  await page.getByRole("button", { name: "VIP hospitality" }).click();
  await expect(page.getByText("Artists’ preview night")).toBeVisible();
  await expect(page.getByText("Dinner at dusk")).toHaveCount(0);
  await page.getByRole("button", { name: "All events" }).click();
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
test("booking validation, overnight review and edit", async ({ page }) => {
  if (!process.env.LIVE_INTAKE)
    await page.route("**/api/v1/availability", (route) =>
      route.fulfill({
        json: {
          available: Number(route.request().postDataJSON().ushers) <= 20,
        },
      }),
    );
  await page.goto("/book?service=wedding");
  const next = page.getByRole("button", { name: "Continue" });
  await next.click();
  await expect(page.getByText("Choose a date")).toBeVisible();
  await page.getByRole("button", { name: /next month/i }).click();
  await page
    .getByRole("gridcell")
    .filter({ hasText: /^12$/ })
    .getByRole("button")
    .click();
  const start = page.getByRole("button", { name: /Start time/ });
  await start.click();
  const clock = page.getByRole("dialog", { name: "Start time" });
  await expect(clock).toHaveCSS("max-width", "304px");
  await expect(clock.getByText("Start time in Lagos")).toHaveCount(0);
  await clock.getByLabel("Minute", { exact: true }).fill("65");
  await expect(clock.getByText("Set time")).toBeDisabled();
  await clock.getByLabel("Minute", { exact: true }).fill("14");
  await clock.getByRole("radio", { name: "AM", exact: true }).click();
  await expect(clock.getByLabel("Minute", { exact: true })).toHaveValue("14");
  await page.mouse.click(8, 150);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await start.click();
  await clock.getByLabel("Hour", { exact: true }).fill("11");
  await page.screenshot({ path: ".next/clock.jpg" });
  await page.getByRole("button", { name: "Set time", exact: true }).click();
  await expect(start).toContainText("11:00 PM");
  await page.getByLabel("Venue address").fill("Island, Lagos");
  await next.dblclick();
  await page.getByLabel("Guest count").fill("200");
  await page.getByLabel("Number of ushers").fill("20");
  await page.getByText("Back", { exact: true }).click();
  await expect(page.getByLabel("Venue address")).toHaveValue("Island, Lagos");
  await next.click();
  await expect(page.getByLabel("Guest count")).toHaveValue("200");
  await page.getByLabel("Number of ushers").fill("21");
  const availability = page.waitForRequest("**/api/v1/availability");
  await next.click();
  expect(Object.keys((await availability).postDataJSON()).sort()).toEqual([
    "date",
    "hours",
    "time",
    "ushers",
  ]);
  await expect(page.getByText(/team size is unavailable/)).toBeVisible();
  await page.getByLabel("Number of ushers").fill("20");
  await page.route("**/api/v1/availability", (r) => r.abort(), { times: 1 });
  await next.click();
  await expect(page.getByText(/temporarily offline/)).toBeVisible();
  await page.getByRole("button", { name: "Retry" }).click();
  await page.getByLabel("Full name").fill("Example Guest");
  await page.getByLabel("Email").fill("guest@example.com");
  await page.getByLabel("Phone").fill("08000000000");
  await page.getByText("Review details").click();
  await page.screenshot({ path: ".next/review.jpg", fullPage: true });
  await expect(page.getByText(/Ends in Lagos on 13 .*03:00/)).toBeVisible();
  await expect(page.getByText("Dress code (optional)")).toHaveCount(0);
  await page.getByRole("button", { name: "Edit Staffing" }).click();
  await expect(page.getByLabel("Number of ushers")).toHaveValue("20");
  if (!process.env.LIVE_INTAKE) {
    await page.route("**/api/v1/bookings", (route) =>
      route.fulfill({
        json: {
          status: "requested",
          reference: "5a6bf12f-ee33-475f-b6d7-75cbd1492aac",
        },
      }),
    );
    await page
      .context()
      .grantPermissions(["clipboard-write", "clipboard-read"]);
  }
  await next.click();
  await page.getByText("Review details").click();
  await page.getByRole("button", { name: "Request quote" }).click();
  await expect(page.getByText("Booking request received")).toBeVisible();
  expect(page.url()).not.toContain("guest");
  if (!process.env.LIVE_INTAKE) {
    await expect(page.getByText("5A6B-F12F-EE33")).toBeInViewport();
    await expect(page.getByText("Booking request received")).toBeFocused();
    await page.screenshot({ path: ".next/receipt.jpg" });
    await page.getByRole("button", { name: "Copy", exact: true }).click();
    await expect
      .poll(() => page.evaluate(() => navigator.clipboard.readText()))
      .toBe("5A6B-F12F-EE33");
    const download = page.waitForEvent("download");
    await page.getByText("Download").click();
    expect((await download).suggestedFilename()).toBe(
      "Aurea-5A6B-F12F-EE33.txt",
    );
  }
});
test("FAQ opens and closes", async ({ page }) => {
  await page.goto("/faq");
  const q = page.getByRole("button", { name: /Does selecting/ });
  await q.click();
  await expect(q).toHaveAttribute("aria-expanded", "true");
  await q.click();
  await expect(q).toHaveAttribute("aria-expanded", "false");
});
for (const path of ["contact", "join"])
  test(path + " validates locally and restores edits", async ({ page }) => {
    await page.goto("/" + path);
    const preview = page.getByRole("button", { name: /Preview/ });
    await preview.click();
    await expect(page.getByText("Enter your name")).toBeVisible();
    await page.getByLabel("Full name").fill("Example Guest");
    await page.getByLabel("Email").fill("guest@example.com");
    await page.getByLabel("Phone").fill("08000000000");
    if (path === "join") {
      await page.getByLabel("City").fill("Lagos");
      await page.getByLabel("Availability").fill("Weekends");
    }
    await page.locator("textarea").fill("Sample enquiry");
    await preview.click();
    await expect(
      page.getByText(/Review your details before sending/),
    ).toBeVisible();
    await page.getByText("Edit details").click();
    await expect(page.locator("textarea")).toHaveValue("Sample enquiry");
    if (process.env.LIVE_INTAKE) {
      await preview.click();
      const send = page.getByRole("button", {
        name: /Send (message|application)/,
      });
      if (path === "contact") {
        let key = "";
        await page.route(
          "**/api/v1/contacts",
          async (route) => {
            key = route.request().headers()["idempotency-key"];
            const result = await route.fetch();
            expect(result.ok()).toBeTruthy();
            await new Promise((resolve) => setTimeout(resolve, 13000));
            await route.abort();
          },
          { times: 1 },
        );
        await send.click();
        await expect(page.getByText(/confirm delivery/)).toBeVisible({
          timeout: 20000,
        });
        const retry = page.waitForRequest("**/api/v1/contacts");
        await send.click();
        expect((await retry).headers()["idempotency-key"]).toBe(key);
      } else await send.click();
      await expect(page.getByText("Submission received")).toBeVisible();
      expect(await page.locator("body").innerText()).not.toContain(
        "guest@example.com",
      );
      expect(
        await page.evaluate(() =>
          JSON.stringify([localStorage, sessionStorage]),
        ),
      ).not.toContain("guest@example.com");
    }
  });
