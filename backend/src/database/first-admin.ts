import { sql } from "drizzle-orm";
import { settings } from "../config/env.js";
import { connect } from "./connection.js";
import { firstAdmin } from "../services/staff.js";
const config = settings();
const id = process.env.FIRST_ADMIN_USER_ID?.trim();
if (!config.DATABASE_URL || !config.NEON_AUTH_ISSUER || !id || id.includes("@"))
  throw Error(
    "Set DATABASE_URL, Neon Auth settings and FIRST_ADMIN_USER_ID to the approved Neon user ID.",
  );
const { db, close } = await connect(config);
try {
  const match = await db.execute(
    sql`SELECT 1 FROM neon_auth."user" WHERE id::text=${id}`,
  );
  if (match.rowCount !== 1)
    throw Error("No matching Neon Auth user on this branch.");
  await firstAdmin(db, config.NEON_AUTH_ISSUER, id);
  console.log(
    "First staff administrator registered. Remove FIRST_ADMIN_USER_ID from the environment.",
  );
} finally {
  await close();
}
