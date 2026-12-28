import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("sitemap, tablet layout, accessibility and initial payload", async ({
  page,
  request,
}) => {
  test.setTimeout(240000);
  await page.setViewportSize({ width: 820, height: 1000 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const xml = await (await request.get("/sitemap.xml")).text();
  expect((await request.get("/robots.txt")).status()).toBe(200);
  const routes = Array.from(
    xml.matchAll(/<loc>(.*?)<\/loc>/g),
    (m) => new URL(m[1]).pathname,
  );
  expect(routes.length).toBe(14);
  const titles = new Set();
  for (const path of routes) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator('meta[name="description"]')).toHaveCount(1);
    titles.add(await page.title());
    await page.evaluate(() => document.fonts.ready);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
      path,
    ).toBe(820);
    await page.keyboard.press("Tab");
    await expect(page.getByText("Skip to content")).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("main")).toBeFocused();
    const bytes = await page.evaluate(() =>
      performance
        .getEntriesByType("resource")
        .reduce((n, e) => n + (e as PerformanceResourceTiming).transferSize, 0),
    );
    expect(bytes, path).toBeLessThan(5000000);
    const report = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect
      .soft(
        report.violations.map((v) => [v.id, v.nodes[0].target]),
        path,
      )
      .toEqual([]);
  }
  expect(titles.size).toBe(routes.length);
});
