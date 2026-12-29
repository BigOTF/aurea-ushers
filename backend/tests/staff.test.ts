import { operations } from "../src/routers/operations.js";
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
  router.use("/ops", operations(db, config));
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
  const list = () =>
    api.get("/api/v1/ops").set("Authorization", "Bearer " + token);
  const post = (body: object) =>
    api
      .post("/api/v1/ops")
      .set("Authorization", "Bearer " + token)
      .send(body);
  await list().expect(403);
  await post({ action: "add", name: "Sample" }).expect(403);
  await db.execute(sql`UPDATE staff_access SET role='coordinator'`);
  await get(token).expect(204);
  await branchGet(await sign(issuer)).expect(204);
  await t.test(
    "operations enforce acceptance, capacity, buffer conflicts, headcount and expiry",
    async () => {
      await db.execute(
        sql`INSERT INTO submissions(kind,request_key,payload) VALUES('contacts',gen_random_uuid(),'{}'),('applications',gen_random_uuid(),'{}')`,
      );
      const inbox = (await list().expect(200)).body;
      assert.equal(inbox.items.length, 1);
      await post({
        action: "review",
        reference: inbox.items[0].reference,
      }).expect(200);
      const quote = async (start: string) => {
        const result =
          await db.execute(sql`WITH r AS (INSERT INTO submissions(kind,request_key,payload) VALUES ('bookings',gen_random_uuid(),'{}') RETURNING reference)
INSERT INTO bookings(reference,starts_at,ends_at,ushers) SELECT reference,${start}::timestamptz,${start}::timestamptz+interval '2 hours',1 FROM r RETURNING reference`);
        const reference = result.rows[0]!.reference;
        const q = {
          action: "quote",
          reference,
          note: "Two hours",
          kobo: 1250050,
        };
        await post({ ...q, kobo: -1 }).expect(422);
        await post(q).expect(200);
        await post(q).expect(409);
        const hold = { action: "hold", reference, kobo: q.kobo };
        await post(hold).expect(422);
        await post({ ...hold, accepted: true, kobo: 5 }).expect(409);
        await post({ ...hold, accepted: true }).expect(200);
        return reference;
      };
      const a = await quote("2099-01-01T10:00Z"),
        b = await quote("2099-01-01T13:59Z");
      await post({ action: "add", name: "Sample One" }).expect(200);
      await post({ action: "add", name: "sample one" }).expect(409);
      await post({ action: "add", name: "Sample Two" }).expect(200);
      const roster = (await list()).body.roster;
      const assign = (reference: unknown, usher = roster[0].id) =>
        post({ action: "assign", reference, usher });
      const results = await Promise.all([assign(a), assign(b)]);
      assert.deepEqual(results.map((r) => r.status).sort(), [200, 409]);
      const [first, second] = results[0].status === 200 ? [a, b] : [b, a];
      await assign(first, roster[1].id).expect(409);
      await post({
        action: "remove",
        reference: first,
        usher: roster[0].id,
      }).expect(200);
      await assign(first).expect(200);
      await db.execute(
        sql`UPDATE bookings SET hold_until=now()-interval '1 minute' WHERE reference=${first}`,
      );
      await assign(second).expect(200);
      const third = await quote("2099-01-03T10:00Z");
      await assign(third).expect(200);
      const change = {
        action: "reschedule",
        status: "held",
        revision: 0,
        reference: third,
        time: "11:00",
        date: "2099-01-01",
      };
      await post(change).expect(409);
      const fetchThird = async () =>
        (await list()).body.items.find(
          (e: { reference: string }) => e.reference === third,
        );
      assert.equal(
        new Date((await fetchThird()).start).toISOString(),
        "2099-01-03T10:00:00.000Z",
      );
      await post({ ...change, date: "2099-01-04", time: "23:00" }).expect(200);
      assert.equal(
        new Date((await fetchThird()).end).toISOString(),
        "2099-01-05T00:00:00.000Z",
      );
      assert.equal((await fetchThird()).assigned.length, 1);
      const cancel = {
        action: "cancel",
        reference: third,
        status: "held",
        revision: 0,
        reason: "Venue closed",
      };
      await post(cancel).expect(409);
      await post({ ...cancel, revision: 1, reason: " " }).expect(422);
      await post({ ...cancel, revision: 1 }).expect(200);
      assert.equal((await fetchThird()).assigned.length, 0);
      assert.equal((await fetchThird()).status, "cancelled");
      assert.ok(
        (await list()).body.items.some(
          (i: { status: string }) => i.status === "expired",
        ),
      );
    },
  );
  await db.execute(sql`UPDATE staff_access SET active=false`);
  await get(token).expect(403);
  assert.ok(logs.every((line) => !line.includes(token)));
});
