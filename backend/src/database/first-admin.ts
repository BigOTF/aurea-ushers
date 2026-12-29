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
  await firstAdmin(db, config.NEON_AUTH_ISSUER, id);
  console.log(
    "First staff administrator registered. Remove FIRST_ADMIN_USER_ID from the environment.",
  );
} finally {
  await close();
}
