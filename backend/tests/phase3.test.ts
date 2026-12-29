import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { sql } from "drizzle-orm";
import { Router } from "express";
import request from "supertest";
import { generateKeyPair, SignJWT, createLocalJWKSet, exportJWK } from "jose";
import { settings } from "../src/config/env.js";
import { connect, migrate } from "../src/database/connection.js";
import { createApp } from "../src/app.js";
import { spec } from "../src/config/openapi.js";
import { staffGuard } from "../src/middleware/staff.js";
import { intake } from "../src/routers/intake.js";
import { operations } from "../src/routers/operations.js";
import { management, publicPortfolio } from "../src/routers/management.js";
import { dispatch, mailer } from "../src/services/notifications.js";

test("staff roles, private activity and notification lifecycle", async (t) => {
  const issuer = "https://staff.invalid";
  const config = settings({
    NODE_ENV: "test",
    NEON_AUTH_JWKS_URL: issuer + "/jwks",
    SMTP_HOST: "smtp.invalid",
    SMTP_USER: "fixture",
    SMTP_PASS: "fixture",
    MAIL_FROM: "test@example.org",
    OWNER_EMAIL: "owner@example.org",
    STAFF_URL: "https://staff.invalid/staff",
  });
  const folder = mkdtempSync(join(tmpdir(), "aurea-audit-"));
  const { db, close } = await connect(config, folder, 55438);
  t.after(async () => {
    await close();
    rmSync(folder, { recursive: true, force: true });
  });
  await migrate(db);
  const { publicKey, privateKey } = await generateKeyPair("ES256");
  const keys = createLocalJWKSet({ keys: [await exportJWK(publicKey)] });
  const auth = Router()
    .use(staffGuard(db, config, keys))
    .use("/operations", operations(db, config))
    .use(management(db));
  const api = request(
    createApp(
      Router()
        .use("/staff", auth)
        .use(publicPortfolio(db))
        .use(intake(db, config)),
      () => {},
      200,
    ),
  );
  const base = "/api/v1/staff/";
  const jwt = async (role: string) => {
    await db.execute(
      sql`INSERT INTO staff_access(issuer,subject,role) VALUES(${issuer},${role},${role})`,
    );
    return (
      "Bearer " +
      (await new SignJWT({})
        .setSubject(role)
        .setIssuer(issuer)
        .setAudience(issuer)
        .setExpirationTime("5m")
        .setProtectedHeader({ alg: "ES256" })
        .sign(privateKey))
    );
  };
  const admin = await jwt("admin"),
    recruiter = await jwt("recruiter"),
    coordinator = await jwt("coordinator");
  const read = (path: string, token = admin) =>
    api.get(base + path).set("Authorization", token);
  const write = (path: string, body: object, token = admin) =>
    api
      .post(base + path)
      .set("Authorization", token)
      .send(body);
  for (const path of ["operations", "recruitment", "portfolio", "activity"]) {
    await api.get(base + path).expect(401);
    await read(path).expect(200);
    for (const [token, allowed] of [
      [recruiter, "recruitment"],
      [coordinator, "operations"],
    ] as const) {
      await read(path, token).expect(path === allowed ? 200 : 403);
      if (path !== allowed && path !== "activity")
        await write(path, {}, token).expect(403);
    }
  }
  const { body: plans } = await read("portfolio");
  const entry = {
    ...plans[0].content,
    id: "test-plan",
    name: "Draft test",
    published: false,
    version: 0,
  };
  await write("portfolio", entry).expect(200);
  await write("portfolio", entry).expect(409);
  await write("portfolio", { ...entry, image: "../invalid" }).expect(422);
  const live = async () =>
    JSON.stringify((await api.get("/api/v1/portfolio")).body);
  assert.ok(!(await live()).includes("Draft test"));
  await write("portfolio", { ...entry, version: 1, published: true }).expect(
    200,
  );
  assert.ok((await live()).includes("Draft test"));
  const submit = async (kind: string) => {
    const example =
      spec.paths["/api/v1/" + kind].post.requestBody.content["application/json"]
        .example;
    const response = await api
      .post("/api/v1/" + kind)
      .set("Idempotency-Key", randomUUID())
      .send(
        kind === "bookings"
          ? { ...example, date: "2099-04-10", ushers: 2 }
          : example,
      )
      .expect(200);
    return response.body.reference;
  };
  const reference = await submit("bookings");
  const candidate = await submit("applications");
  assert.equal((await read("operations", coordinator)).body.items.length, 1);
  assert.equal((await read("recruitment", recruiter)).body.length, 1);
  const decision = { reference: candidate, from: "new", to: "shortlisted" };
  await write("recruitment", decision, recruiter).expect(200);
  await write("recruitment", decision, recruiter).expect(409);
  const delivered: string[] = [],
    keysUsed: string[] = [];
  const alerts: string[] = [];
  const transport = {
    async sendMail(message: import("nodemailer").SendMailOptions) {
      assert.ok(
        Array.isArray(message.to) &&
          typeof message.to[0] === "string" &&
          message.to[0].includes("@"),
      );
      assert.ok(typeof message.text === "string");
      assert.ok(message.messageId);

      if (message.to[0] === "owner@example.org") {
        alerts.push(message.text);
        return;
      }
      keysUsed.push(message.messageId);
      if (keysUsed.length === 1)
        throw new Error("SMTP temporarily unavailable");
      delivered.push(message.text);
      return;
    },
  };
  const send = mailer(config, transport);
  const flush = async () => {
    while (await dispatch(db, send)) {}
  };
  await flush();
  assert.equal(delivered.length, 1);
  assert.equal(alerts.length, 2);
  assert.ok(alerts.some((m) => m.includes("New quote request")));
  assert.ok(alerts.some((m) => m.includes("?view=recruitment")));
  await db.execute(sql`UPDATE outbox SET next_attempt=now()`);
  await flush();
  assert.equal(keysUsed[0], keysUsed[2]);
  const kobo = 1250050;
  const op = (change: object) =>
    write("operations", { reference, ...change }, coordinator).expect(200);
  await op({ action: "quote", kobo, note: "Agency quote" });
  await flush();
  assert.ok(delivered.at(-1)?.includes("12,500.50"));
  assert.match(delivered.at(-1)!, /Agency quote[\s\S]*Venue:[\s\S]*Ushers: 2/);
  await op({ action: "hold", accepted: true, kobo });
  await flush();
  assert.ok(delivered.at(-1)?.includes("temporary hold"));
  const move = { action: "reschedule", status: "held", time: "12:45" };
  await op({ ...move, revision: 0, date: "2099-04-11" });
  await flush();
  assert.ok(delivered.at(-1)?.includes("12:45"));
  await op({ ...move, revision: 1, date: "2099-04-12" });
  await op({
    action: "cancel",
    revision: 2,
    status: "held",
    reason: "Internal reason",
  });
  await flush();
  assert.equal(delivered.length, 6);
  assert.ok(delivered.at(-1)?.includes("cancelled"));
  assert.ok(!delivered.join("").includes("Internal reason"));
  const log = (await read("activity")).body;
  assert.equal(log.filter((e: any) => e.delivery === "Sent").length, 8);
  assert.equal(log.filter((e: any) => e.delivery === "Superseded").length, 1);
  assert.ok(
    log.some(
      (e: any) =>
        e.action === "cancelled" &&
        e.actor === "coordinator" &&
        e.detail.reason === "Internal reason",
    ),
  );
  assert.ok(
    log.some(
      (e: any) => e.actor === "recruiter" && e.detail.to === "shortlisted",
    ),
  );
  assert.equal(
    log.filter((e: any) => e.kind === "portfolio" && e.actor === "admin")
      .length,
    2,
  );
  assert.ok(!JSON.stringify(log).includes("@"));
});
