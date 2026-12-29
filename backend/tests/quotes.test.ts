import { test } from "node:test";
import assert from "node:assert/strict";
import { sql } from "drizzle-orm";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import request from "supertest";
import { settings } from "../src/config/env.js";
import { connect, migrate } from "../src/database/connection.js";
import { createApp } from "../src/app.js";
import { quotes } from "../src/routers/quotes.js";
import { operate, overview } from "../src/services/operations.js";
import { dispatch, mailer } from "../src/services/notifications.js";
test("private offers, counter, revised quote, acceptance and decline", async (t) => {
  const folder = mkdtempSync(join(tmpdir(), "aurea-offers-"));
  const config = settings({
    NODE_ENV: "test",
    STAFF_URL: "https://agency.invalid/staff",
  });
  const { db, close } = await connect(config, folder, 55447);
  t.after(async () => {
    await close();
    rmSync(folder, { recursive: true, force: true });
  });
  await migrate(db);
  const api = request(createApp(quotes(db, config), () => {}));
  const post = (token: string, action: string, extra = {}) =>
    api.post("/api/v1/quotes").send({ token, action, ...extra });
  async function create() {
    const {
      rows: [row],
    } = await db.execute<{
      reference: string;
    }>(sql`WITH s AS (INSERT INTO submissions(request_key,kind,payload)VALUES(gen_random_uuid(),'bookings','{"service":"live","email":"host@example.org","name":"Host","hours":4}') RETURNING reference)
INSERT INTO bookings(reference,starts_at,ends_at,ushers) SELECT reference,now()+interval '1 day',now()+interval '28 hours',2 FROM s RETURNING reference`);
    return row!.reference;
  }
  async function offer(reference: string) {
    await operate(
      db,
      config,
      { action: "quote", reference, kobo: 500000, note: "Transport included" },
      "staff",
    );
    let text = "";
    while (
      await dispatch(
        db,
        mailer(config, {
          sendMail: async (mail) => {
            text = String(mail.text);
            if (String(mail.subject).includes("staffing quote"))
              assert.match(String(mail.html), /Review and respond/);
          },
        }),
      )
    ) {}
    assert.match(text, /Transport included/);
    return text.split("/quote#")[1]!.split("\n")[0]!;
  }
  const ref = await create(),
    first = await offer(ref);
  await post(ref, "view").expect(404);
  const view = await post(first, "view").expect(200);
  assert.equal(view.body.note, "Transport included");
  assert.equal(view.body.event.email, undefined);
  await post(first, "counter", { kobo: 400000, note: "Please review" }).expect(
    200,
  );
  assert.equal((await overview(db, config)).items[0]?.counter, "400000");
  await post(first, "accept", { kobo: 500000 }).expect(409);
  const revised = await offer(ref);
  await post(first, "view").expect(404);
  await post(revised, "accept", { kobo: 1 }).expect(409);
  await post(revised, "accept", { kobo: 500000 }).expect(200);
  await post(revised, "decline").expect(409);
  assert.equal((await overview(db, config)).items[0]?.status, "held");
  const change = { date: "2033-01-10", time: "15:00", guests: 210, ushers: 4 };
  await post(revised, "change", change).expect(200);
  await post(revised, "change", change).expect(409);
  const pending = (await overview(db, config)).items[0]!;
  assert.equal(pending.status, "held");
  assert.deepEqual(pending.change, change);
  await operate(
    db,
    config,
    {
      reference: ref,
      action: "approveChange",
      revision: Number(pending.revision),
      status: "held",
    },
    "staff",
  );
  const updated = (await overview(db, config)).items[0]!;
  assert.equal((updated.payload as { guests: number }).guests, 210);
  assert.equal(updated.change, null);
  await post(revised, "view").expect(404);
  await api
    .post("/api/v1/quotes")
    .send({ action: "access", reference: view.body.reference })
    .expect(202);
  const second = await offer(await create());
  await post(second, "decline").expect(200);
  assert.equal((await overview(db, config)).items[0]?.status, "declined");
  for (const decision of ["accept", "original", "decline"] as const) {
    const reference = await create();
    const key = await offer(reference);
    await post(key, "counter", { kobo: 400000, note: "Budget" }).expect(200);
    const op = {
      action: "decide" as const,
      reference,
      decision,
      reason: "Staffing and travel costs",
      version: 1,
    };
    await operate(db, config, op, "staff");
    await assert.rejects(operate(db, config, op, "staff"));
    const result = (await overview(db, config)).items.find(
      (e) => e.reference === reference,
    )!;
    assert.equal(
      result.status,
      decision === "accept"
        ? "held"
        : decision === "original"
          ? "quoted"
          : "declined",
    );
    assert.equal(result.kobo, decision === "accept" ? "400000" : "500000");
    if (decision === "original") {
      const { rows } = await db.execute<{ quote_token: string }>(
        sql`select quote_token from bookings where reference=${reference}`,
      );
      await post(rows[0]!.quote_token, "counter", {
        kobo: 300000,
        note: "Again",
      }).expect(409);
      await post(rows[0]!.quote_token, "accept", { kobo: 500000 }).expect(200);
      assert.equal(
        (await overview(db, config)).items.find(
          (e) => e.reference === reference,
        )?.counter,
        null,
      );
    }
  }
});
