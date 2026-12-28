import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { sql } from "drizzle-orm";
import request from "supertest";
import { connect, migrate } from "../src/database/connection.js";
import { settings } from "../src/config/env.js";
import { intake } from "../src/routers/intake.js";
import { spec } from "../src/config/openapi.js";
import { createApp } from "../src/app.js";
import { dispatch } from "../src/services/notifications.js";
test("public intake handles concurrency, invalid data, atomic persistence and mail retries", async (t) => {
  const config = settings({ NODE_ENV: "test" });
  const { db, close } = await connect(
    config,
    mkdtempSync(join(tmpdir(), "aurea-intake-")),
    55434,
  );
  t.after(close);
  await migrate(db);
  const logs: string[] = [];
  const api = request(createApp(intake(db, config), (l) => logs.push(l)));
  function post(path: string, body: object, key: string = randomUUID()) {
    return api
      .post("/api/v1/" + path)
      .set("Idempotency-Key", key)
      .send(body);
  }
  const example = (kind: string) =>
    spec.paths["/api/v1/" + kind].post.requestBody.content["application/json"]
      .example;
  const booking = {
    ...example("bookings"),
    date: "2099-01-02",
    time: "23:00",
    hours: 4,
  };
  const slot = { date: booking.date, time: booking.time, hours: 4, ushers: 20 };
  await post("availability", slot).expect(200, { available: true });
  await post("availability", { ...slot, ushers: 21 }).expect(200, {
    available: false,
  });
  await post("bookings", { ...booking, ushers: 21 }).expect(409);
  await post("bookings", { ...booking, date: "2020-01-01" }).expect(422);
  await post("bookings", { ...booking, date: "2099-02-30" }).expect(422);
  await post("bookings", { ...booking, price: 0 }).expect(422);
  await post("bookings", booking, "bad").expect(400);
  const key = randomUUID();
  const [a, b] = await Promise.all([
    post("bookings", booking, key).expect(200),
    post("bookings", booking, key).expect(200),
  ]);
  assert.deepEqual(a.body, b.body);
  assert.deepEqual(Object.keys(a.body).sort(), ["reference", "status"]);
  await post("bookings", { ...booking, venue: "Another venue" }, key).expect(
    409,
  );
  await post("availability", slot).expect(200, { available: true });
  await post("contacts", example("contacts")).expect(200);
  await post("applications", example("applications")).expect(200);
  await post("applications", example("contacts")).expect(422);
  assert(!logs.join("").includes(booking.email));
  const rows = await db.execute(sql`SELECT * FROM bookings`);
  assert.equal(rows.rowCount, 1);
  assert.equal(
    new Date(String(rows.rows[0]?.ends_at)).toISOString(),
    "2099-01-03T02:00:00.000Z",
  );
  for (const table of ["submissions", "history", "outbox"])
    assert.equal(
      (await db.execute(sql`SELECT * FROM ${sql.identifier(table)}`)).rowCount,
      3,
    );
  let last = "";
  await dispatch(db, async (j) => {
    last = j.reference;
    throw Error("provider unavailable");
  });
  const sent: string[] = [];
  const deliver = async (j: { reference: string }) => {
    sent.push(j.reference);
  };
  await Promise.all([dispatch(db, deliver), dispatch(db, deliver)]);
  assert.equal(new Set(sent).size, 2);
  assert(!sent.includes(last));
  assert.equal(await dispatch(db, deliver), false);
  await db.execute(sql`UPDATE outbox SET next_attempt=now()`);
  await dispatch(db, deliver);
  assert(sent.includes(last));
  assert.equal(await dispatch(db, deliver), false);
});
