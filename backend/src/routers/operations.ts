import { Router } from "express";
import type { DB } from "../database/connection.js";
import type { Settings } from "../config/env.js";
import { requirePermission } from "../middleware/staff.js";
import { ApiError } from "../utils/api-error.js";
import { overview, operate } from "../services/operations.js";
import { operation } from "../validations/operations.js";
export function operations(db: DB, config: Settings) {
  const router = Router();
  router.use(requirePermission("bookings"), requirePermission("contacts"));
  router.get("/", async (_, res) => {
    res.json(await overview(db, config));
  });
  router.post("/", async (req, res) => {
    const result = operation.safeParse(req.body);
    if (!result.success) throw new ApiError(422, "invalid_operation");
    await operate(db, config, result.data, res.locals.staff.subject);
    res.json({ ok: true });
  });
  return router;
}
