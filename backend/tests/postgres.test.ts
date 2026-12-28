import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { sql } from "drizzle-orm";
import { connect, migrate } from "../src/database/connection.js";
import { windowFor } from "../src/utils/time.js";
import { placeHold, available } from "../src/services/scheduling.js";
import { settings } from "../src/config/env.js";
const config = settings({ NODE_ENV: "test" });
test("PostgreSQL migrations, constraints, competing holds and expiry", async (t) => {
  const { db, close } = await connect(
    config,
    mkdtempSync(join(tmpdir(), "aurea-test-")),
    55433,
  );
  t.after(close);
  await migrate(db);
  await migrate(db);
  const at = (time: string, ushers = 20) =>
    windowFor({ time, date: "2099-01-02", hours: 2, ushers });
  const w = at("10:00", 12);
  async function quote(count: number) {
    const { rows } = await db.execute<{
      reference: string;
    }>(sql`WITH r AS (INSERT INTO submissions(request_key,kind,payload) VALUES(gen_random_uuid(),'bookings','{}') RETURNING reference)
INSERT INTO bookings(reference,starts_at,ends_at,ushers,status) SELECT reference,${w.start},${w.end},${count},'quoted' FROM r RETURNING reference`);
    return rows[0]!.reference;
  }
  await assert.rejects(quote(-1));
  const ids = await Promise.all([quote(12), quote(12)]);
  const outcomes = await Promise.allSettled(
    ids.map((id) => placeHold(db, config, id)),
  );
  assert.equal(outcomes.filter((o) => o.status === "fulfilled").length, 1);
  assert.equal(await available(db, config, at("13:59")), false);
  assert.equal(await available(db, config, at("14:00")), true);
  assert.equal(await available(db, config, at("10:00", 8)), true);
  assert.equal(await available(db, config, at("10:00", 9)), false);
  await db.execute(
    sql`UPDATE bookings SET hold_until=now()-interval '1 second' WHERE status='held'`,
  );
  assert.equal(await available(db, config, at("10:00")), true);
});
