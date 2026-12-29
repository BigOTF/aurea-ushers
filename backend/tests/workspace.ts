import { management, publicPortfolio } from "../src/routers/management.js";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve, join } from "node:path";
import assert from "node:assert/strict";
import { sql } from "drizzle-orm";
import { settings } from "../src/config/env.js";
import { connect, migrate } from "../src/database/connection.js";
import { createApp } from "../src/app.js";
import { operations } from "../src/routers/operations.js";
import { staffGuard } from "../src/middleware/staff.js";
import { Router } from "express";
import { SignJWT, generateKeyPair, createLocalJWKSet, exportJWK } from "jose";
import {
  chromium,
  expect,
} from "../../frontend/node_modules/@playwright/test/index.mjs";
const issuer = "https://staff.invalid";
const { publicKey, privateKey } = await generateKeyPair("ES256");
const token = await new SignJWT({})
  .setIssuer(issuer)
  .setSubject("tester")
  .setAudience(issuer)
  .setExpirationTime("10m")
  .setProtectedHeader({ alg: "ES256" })
  .sign(privateKey);
const config = settings({
  NODE_ENV: "test",
  NEON_AUTH_JWKS_URL: issuer + "/keys",
});
const directory = mkdtempSync(join(tmpdir(), "aurea-workspace-"));
const { db, close } = await connect(config, directory, 55437);
try {
  await migrate(db);
  await db.execute(
    sql`INSERT INTO staff_access(issuer,subject,role) VALUES (${issuer},'tester','coordinator')`,
  );
  await db.execute(sql`WITH req AS (INSERT INTO submissions(kind,request_key,payload) VALUES ('bookings',gen_random_uuid(),'{"name":"Sample Guest","service":"conference","email":"sample@example.org","phone":"08000000000","venue":"Lagos","guests":200,"ushers":20}') RETURNING reference)
INSERT INTO bookings(reference,starts_at,ends_at,ushers) SELECT reference,now()+interval '1 day',now()+interval '28 hours',20 FROM req`);
  const routes = Router();
  routes.use(
    staffGuard(
      db,
      config,
      createLocalJWKSet({ keys: [await exportJWK(publicKey)] }),
    ),
  );
  routes.get("/session", (_, res) => res.json(res.locals.staff));
  routes.use("/operations", operations(db, config));
  routes.use(management(db));
  const api = createApp(
    Router().use("/staff", routes).use(publicPortfolio(db)),
  ).listen(4021, "127.0.0.1");
  await once(api, "listening");
  const next = spawn(
    process.execPath,
    [
      "--import",
      "./tests/fixture-auth.mjs",
      "node_modules/next/dist/bin/next",
      "start",
      "-H",
      "127.0.0.1",
      "-p",
      "3229",
    ],
    {
      cwd: resolve("../frontend"),
      env: {
        ...process.env,
        API_ORIGIN: "http://127.0.0.1:4021",
        NEON_AUTH_BASE_URL: issuer + "/auth",
        NEON_AUTH_COOKIE_SECRET: "isolated-local-test-cookie-secret-only",
        TEST_STAFF_JWT: token,
      },
      stdio: "inherit",
    },
  );
  try {
    const browser = await chromium.launch({
      channel: process.env.BROWSER_CHANNEL || "msedge",
    });
    try {
      const page = await browser.newPage({
        viewport: { width: 1300, height: 940 },
      });
      page.setDefaultTimeout(12000);
      await page.context().addCookies([
        {
          name: "__Secure-neon-auth.session_token",
          value: "fixture",
          domain: "localhost",
          path: "/",
          secure: true,
        },
      ]);
      for (let i = 0; i < 30; i++) {
        if (next.exitCode !== null) throw Error("Next failed");
        try {
          await page.goto("http://localhost:3229/staff");
          break;
        } catch {
          await new Promise((r) => setTimeout(r, 500));
        }
      }
      const button = (name: string) =>
        page.getByRole("button", { name, exact: true });
      await expect(
        page.getByRole("heading", { name: "Event inbox" }),
      ).toBeVisible({ timeout: 10000 });
      const code = await page
        .getByText(/^[A-F0-9]{4}-[A-F0-9]{4}-[A-F0-9]{4}$/)
        .innerText();
      const search = page.getByLabel("Search requests");
      await search.fill(code);
      await expect(
        page.getByRole("heading", { name: "Sample Guest" }),
      ).toBeVisible();
      await search.clear();
      await button("Requested").click();
      await page.getByLabel("Quote amount").fill("150000.50");
      await button("Send quote").click();
      await expect(page.getByRole("checkbox")).toBeVisible();
      await expect(button("All")).toHaveAttribute("aria-pressed", "true");
      await db.execute(
        sql`UPDATE bookings SET status='requested',client_reply='countered',counter_kobo=13000000,client_note='Budget',replied_at=now(),revision=revision+1 WHERE status='quoted'`,
      );
      await expect(button("View in inbox")).toBeVisible({ timeout: 35000 });
      await button("View in inbox").click();
      await expect(button("Keep original price")).toBeVisible();
      await expect(button("Decline offer")).toBeVisible();
      await button("Accept offer").click();
      await button("Accept and place hold").click();
      await page.getByLabel("Usher’s full name").fill("Example Staff");
      await button("Add usher").click();
      await button("Assign Example Staff").click();
      await expect(button("Remove Example Staff")).toBeVisible({
        timeout: 12000,
      });
      await page.screenshot({ path: "../frontend/.next/staff-workspace.jpg" });
      await button("Team").click();
      await expect(
        page.getByText("Example Staff", { exact: true }),
      ).toBeVisible();
      await page.setViewportSize({ width: 375, height: 812 });
      await button("Toggle navigation").click();
      await button("Calendar").click();
      await expect(page.getByRole("grid")).toBeVisible();
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth),
        375,
      );
      await button("Toggle navigation").click();
      await button("Inbox").click();
      await expect(page.getByText("Sample Guest").first()).toBeVisible();
      await page.screenshot({ path: "../frontend/.next/staff-mobile.png" });
      await page.getByText("Sample Guest").first().click();
      await button("Remove Example Staff").click();
      await expect(button("Assign Example Staff")).toBeVisible();
      assert.equal(
        (await db.execute(sql`select count(*) from assignments`)).rows[0].count,
        "0",
      );

      await button("Reschedule").click();
      await page.getByRole("button", { name: /next month/i }).click();
      await page
        .getByRole("gridcell")
        .filter({ hasText: /^12$/ })
        .getByRole("button")
        .click();
      await button("Save new time").click();
      await expect(page.getByText(/Event moved/)).toBeVisible();
      await button("Cancel booking").click();
      await page
        .getByLabel("Cancellation reason")
        .fill("Requested by organiser");
      await button("Confirm cancellation").click();
      await expect(
        page.getByText(/Cancelled · Requested by organiser/),
      ).toBeVisible();
      await db.execute(
        sql`UPDATE staff_access SET role='admin' WHERE subject='tester'`,
      );
      await db.execute(
        sql`INSERT INTO submissions(kind,request_key,payload) VALUES('applications',gen_random_uuid(),'{"name":"Sample Applicant","email":"sample@example.org","location":"Lagos","phone":"08000000000","availability":"Weekends","message":"Guest registration"}')`,
      );
      await page.reload();
      await button("Toggle navigation").click();
      await page.getByRole("link", { name: "Recruitment" }).click();
      await page.getByRole("button", { name: /Sample Applicant/ }).click();
      await page.getByRole("button", { name: /^shortlisted$/i }).click();
      await expect(page.getByText("Decision saved")).toBeVisible();
      await button("Toggle navigation").click();
      await page.getByRole("link", { name: "Portfolio" }).click();
      // Start the media scenario in a fresh API rate window.
      await page.waitForTimeout(61000);
      const plans = page.getByRole("region", { name: "Event plans" });
      await expect(plans).toHaveCSS("scrollbar-width", "none");
      await expect(button("New plan")).toHaveCSS("cursor", "pointer");
      await expect(plans.getByRole("article")).toHaveCount(6);
      await page.setViewportSize({ width: 1440, height: 940 });
      await plans
        .locator("img")
        .evaluateAll((nodes) =>
          Promise.all(nodes.map((n) => (n as HTMLImageElement).decode())),
        );
      await page.waitForTimeout(650);
      await page.screenshot({ path: "../frontend/.next/library.jpg" });
      await page.setViewportSize({ width: 375, height: 812 });
      await plans
        .getByRole("button", { name: /Lagos live sessions/ })
        .first()
        .click();
      const upload = page.getByLabel("Upload photos and videos");
      await upload.setInputFiles("../frontend/public/staff/desk.webp");
      await expect(page.getByLabel("Description").first()).toBeVisible({
        timeout: 20000,
      });
      const bytes = await page.evaluate(async () => {
        const canvas = document.createElement("canvas");
        document.body.append(canvas);
        canvas.width = 320;
        canvas.height = 240;
        const ctx = canvas.getContext("2d")!;
        const recorder = new MediaRecorder(canvas.captureStream(15), {
          mimeType: "video/webm;codecs=vp8",
        });
        const chunks: Blob[] = [];
        recorder.ondataavailable = (e) => chunks.push(e.data);
        const done = new Promise<void>(
          (resolve) => (recorder.onstop = () => resolve()),
        );
        recorder.start();
        for (let i = 0; i < 18; i++) {
          ctx.fillStyle = i % 2 ? "black" : "white";
          ctx.fillRect(0, 0, 320, 240);
          await new Promise((r) => setTimeout(r, 100));
        }
        recorder.stop();
        await done;
        return Array.from(new Uint8Array(await new Blob(chunks).arrayBuffer()));
      });
      await upload.setInputFiles({
        name: "show.webm",
        mimeType: "video/webm",
        buffer: Buffer.from(bytes),
      });
      await expect(page.getByLabel("Description")).toHaveCount(2);
      await upload.setInputFiles(Array(8).fill("../frontend/public/staff/desk.webp"));
      await expect(page.getByText("10 files")).toBeVisible({timeout:30000});
      await button("Previous").click();
      await expect(page.getByLabel("Description")).toHaveCount(8);
      await button("Next").click();
      await expect(page.getByLabel("Description")).toHaveCount(2);
      await page.getByLabel("Title").fill("Edited show");
      await page.screenshot({
        path: "../frontend/.next/plan.png",
        fullPage: true,
      });
      await button("Unpublish and save").click();
      await expect(page.getByText("Draft saved")).toBeVisible();
      const publicPlans = async () =>
        JSON.stringify(
          await (await fetch("http://127.0.0.1:4021/api/v1/portfolio")).json(),
        );
      assert.ok(!(await publicPlans()).includes("Edited show"));
      await button("Publish plan").click();
      await expect(
        page.getByText("Published", { exact: true }).last(),
      ).toBeVisible();
      await expect.poll(publicPlans).toContain("Edited show");
      await page.goto("http://localhost:3229/portfolio/concert");
      await expect(
        page.getByRole("heading", { name: "Edited show" }),
      ).toBeVisible();
      await expect
        .poll(() =>
          page
            .locator('img[src*="/api/media/"]')
            .first()
            .evaluate((v) => (v as HTMLImageElement).naturalWidth),
        )
        .toBeGreaterThan(0);
      const url = await page
        .locator("video")
        .first()
        .evaluate((v) => v.src);
      const response = await page.request.get(url.split("#")[0]!, {
        headers: { Range: "bytes=0-" },
      });
      const body = await response.body();
      assert.ok(body.equals(Buffer.from(bytes)));
      await page.getByRole("button", { name: /Open show/ }).click();
      const player = page.getByRole("dialog").locator("video");
      await player.evaluate(async (v) => {
        v.muted = true;
        try {
          await v.play();
        } catch {
          throw Error(v.error?.message || "No playback");
        }
      });
      await expect
        .poll(() => player.evaluate((v) => v.readyState))
        .toBeGreaterThan(0);
      await page.goto("http://localhost:3229/staff?view=portfolio");
      await button("Delete Edited show").click();
      await button("Cancel").click();
      await button("Delete Edited show").click();
      await button("Delete plan").click();
      await expect.poll(publicPlans).not.toContain("Edited show");
      await expect(page.getByText("Plan deleted")).toBeVisible();
      await button("Toggle navigation").click();
      await page.getByRole("link", { name: "Activity log" }).click();
      await expect(page.getByText("Requested by organiser")).toBeVisible();
      await expect(page.getByText("Email · Queued").first()).toBeVisible();
      await expect(page.getByText("Email · Superseded").first()).toBeVisible();
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth),
        375,
      );
      console.log("Staff workspace flow passed");
    } finally {
      await browser.close();
    }
  } finally {
    next.kill();
    api.close();
  }
} finally {
  await close();
  rmSync(directory, { recursive: true, force: true });
}
