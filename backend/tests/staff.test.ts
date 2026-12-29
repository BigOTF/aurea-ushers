import { firstAdmin, staffRole } from "../src/services/staff.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { generateKeyPair, exportJWK, createLocalJWKSet, SignJWT } from "jose";
import { Router } from "express";
import request from "supertest";
import { sql } from "drizzle-orm";
import { mkdtempSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { settings } from "../src/config/env.js";
import { connect, migrate } from "../src/database/connection.js";
import { createApp } from "../src/app.js";
import { staffGuard, requirePermission } from "../src/middleware/staff.js";
import { staff } from "../src/routers/staff.js";

test("staff endpoints verify identity, permissions and revocation", async (t) => {
  const issuer = "https://example.test",
    audience = "agency";
  const config = settings({
    NODE_ENV: "test",
    NEON_AUTH_ISSUER: issuer,
    NEON_AUTH_AUDIENCE: audience,
    NEON_AUTH_JWKS_URL: issuer + "/jwks",
  });
  const { db, close } = await connect(
    config,
    mkdtempSync(join(tmpdir(), "aurea-staff-")),
    55436,
  );
  t.after(close);
  await migrate(db);
  await firstAdmin(db, issuer, "first");
  assert.equal(await staffRole(db, issuer, "first"), "admin");
  await assert.rejects(firstAdmin(db, issuer, "another"), /already exists/);
  assert.equal(await staffRole(db, issuer, "another"), undefined);

  const disabled = request(createApp(staff(db, settings({})), () => {}));
  await disabled.get("/api/v1/session").expect(401);
  await disabled
    .get("/api/v1/session")
    .set("Authorization", "Bearer sample")
    .expect(503);
  const { publicKey, privateKey } = await generateKeyPair("ES256");
  const keys = createLocalJWKSet({ keys: [await exportJWK(publicKey)] });
  const sign = (aud = audience, exp = "10m", iss = issuer) =>
    new SignJWT({ role: "admin" })
      .setSubject("example")
      .setIssuer(iss)
      .setAudience(aud)
      .setExpirationTime(exp)
      .setProtectedHeader({ alg: "ES256" })
      .sign(privateKey);
  const router = Router();
  router.use(staffGuard(db, config, keys));
  router.get("/check", requirePermission("bookings"), (_, res) =>
    res.sendStatus(204),
  );
  const logs: string[] = [];
  const api = request(createApp(router, (l) => logs.push(l)));
  const get = (token: string) =>
    api.get("/api/v1/check").set("Authorization", "Bearer " + token);
  const token = await sign();
  const neon = settings({
    NEON_AUTH_ISSUER: "",
    NEON_AUTH_AUDIENCE: "",
    NEON_AUTH_JWKS_URL: issuer + "/neondb/auth/.well-known/jwks.json",
  });
  const branch = Router();
  branch.use(staffGuard(db, neon, keys));
  branch.get("/check", (_, res) => res.sendStatus(204));
  const branchGet = (value: string) =>
    request(createApp(branch, () => {}))
      .get("/api/v1/check")
      .set("Authorization", "Bearer " + value);
  await branchGet(token).expect(401);
  await branchGet(await sign(issuer, "10m", "https://other.test")).expect(401);
  await branchGet(await sign(issuer)).expect(403);
  for (const bad of [
    "invalid",
    await sign("other"),
    await sign(audience, "-1m"),
    await sign(audience, "10m", "https://other.test"),
  ])
    await get(bad).expect(401);
  await get(token).expect(403);
  await db.execute(
    sql`INSERT INTO staff_access(issuer,subject,role) VALUES (${issuer},'example','recruiter')`,
  );
  await get(token).expect(403);
  await db.execute(sql`UPDATE staff_access SET role='coordinator'`);
  await get(token).expect(204);
  await branchGet(await sign(issuer)).expect(204);
  await db.execute(sql`UPDATE staff_access SET active=false`);
  await get(token).expect(403);
  assert.ok(logs.every((line) => !line.includes(token)));
});
