import { sql } from "drizzle-orm";
import { settings } from "../config/env.js";
import { connect, migrate } from "./connection.js";
const config = settings();
const seed = process.argv.includes("--seed");
if (seed && (config.NODE_ENV === "production" || config.DATABASE_URL))
  throw Error("Synthetic seed is local only");
const { db, close } = await connect(config);
try {
  await migrate(db);
  if (seed)
    await db.execute(sql`WITH demo AS (
INSERT INTO submissions(kind,request_key,payload)
VALUES('bookings','00000000-0000-4000-8000-000000000010','{"name":"Sample organiser","email":"sample@example.com","service":"live","venue":"Sample Hall"}')
ON CONFLICT DO NOTHING RETURNING reference)
INSERT INTO bookings(reference,starts_at,ends_at,ushers,status) SELECT reference,now()+interval '14 days',now()+interval '14 days 4 hours',8,'confirmed' FROM demo`);
  console.log(seed ? "Local demo event ready" : "Migrations applied");
} finally {
  await close();
}
