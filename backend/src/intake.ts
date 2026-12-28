import { Router } from "express";
import { sql } from "drizzle-orm";
import Ajv from "ajv";
import formats from "ajv-formats";
import { z } from "zod";
import { spec, ApiError } from "./app.js";
import type { Settings } from "./config.js";
import type { DB } from "./db.js";
import type { components } from "./contract.js";
import { record, available, windowFor } from "./scheduling.js";

const ajv = new Ajv({ ownProperties: true });
formats(ajv);
type Models = components["schemas"];
const validator = <K extends keyof Models>(name: K) =>
  ajv.compile<Models[K]>(spec.components.schemas[name]);
const slot = validator("Slot");
const writes = {
  bookings: validator("Booking"),
  contacts: validator("Contact"),
  applications: validator("Application"),
};
function normalize(body: unknown) {
  if (!body || Array.isArray(body) || typeof body !== "object")
    throw new ApiError(422, "invalid_fields");
  return Object.fromEntries(
    Object.entries(body).map(([k, v]) => {
      if (typeof v === "string" && v.includes("\0"))
        throw new ApiError(422, "invalid_fields");
      return [k, typeof v === "string" ? v.trim() : v];
    }),
  );
}
export function intake(db: DB, config: Settings) {
  const router = Router();
  router.post("/availability", async (req, res) => {
    const body = normalize(req.body);
    if (!slot(body)) throw new ApiError(422, "invalid_schedule");
    res.json({ available: await available(db, config, windowFor(body)) });
  });
  for (const kind of Object.keys(writes) as (keyof typeof writes)[]) {
    const validate = writes[kind];
    router.post("/" + kind, async (req, res) => {
      const key = z.uuid().safeParse(req.get("Idempotency-Key"));
      if (!key.success) throw new ApiError(400, "invalid_request_key");
      const body = normalize(req.body);
      if (!validate(body) || !/^\d{7,15}$/.test(body.phone.replace(/\D/g, "")))
        throw new ApiError(422, "invalid_fields");
      const payload = JSON.stringify(body);
      const status = kind === "bookings" ? "requested" : "received";
      const receipt = await db.transaction(async (tx) => {
        const created = await tx.execute<{
          reference: string;
        }>(sql`INSERT INTO submissions(request_key,kind,payload)
VALUES(${key.data},${kind},${payload}::jsonb) ON CONFLICT(request_key) DO NOTHING RETURNING reference`);
        const row = created.rows[0];
        if (!row) {
          const prior = await tx.execute<{ reference: string }>(
            sql`SELECT reference FROM submissions WHERE request_key=${key.data} AND kind=${kind} AND payload=${payload}::jsonb`,
          );
          if (!prior.rows[0]) throw new ApiError(409, "key_conflict");
          return { ...prior.rows[0], status };
        }
        if ("service" in body) {
          const event = windowFor(body);
          if (!(await available(tx, config, event)))
            throw new ApiError(409, "capacity_unavailable");
          await tx.execute(
            sql`INSERT INTO bookings(reference,starts_at,ends_at,ushers) VALUES(${row.reference},${event.start},${event.end},${event.ushers})`,
          );
        }
        await record(tx, row.reference, status);
        return { ...row, status };
      });
      res.json(receipt);
    });
  }
  return router;
}
