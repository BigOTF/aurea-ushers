import { sql } from "drizzle-orm";
import type { DB } from "../database/connection.js";
export const grants = {
  admin: ["bookings", "contacts", "recruitment", "portfolio", "access"],
  coordinator: ["bookings", "contacts"],
  recruiter: ["recruitment"],
} as const;
export type Role = keyof typeof grants;
export type Permission = (typeof grants)[Role][number];
export async function staffRole(db: DB, issuer: string, subject: string) {
  const result = await db.execute<{ role: Role }>(
    sql`SELECT role FROM staff_access WHERE issuer=${issuer} AND subject=${subject} AND active`,
  );
  return result.rows[0]?.role;
}

export async function firstAdmin(db: DB, issuer: string, subject: string) {
  await db.transaction(async (tx) => {
    await tx.execute(sql`LOCK TABLE staff_access IN SHARE ROW EXCLUSIVE MODE`);
    const existing = await tx.execute(sql`SELECT 1 FROM staff_access LIMIT 1`);
    if (existing.rowCount)
      throw Error("Staff access already exists. Initial setup is disabled.");
    await tx.execute(
      sql`INSERT INTO staff_access(issuer,subject,role) VALUES (${issuer},${subject},'admin')`,
    );
  });
}
