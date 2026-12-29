import { management } from "./management.js";
import { operations } from "./operations.js";
import { Router } from "express";
import type { DB } from "../database/connection.js";
import type { Settings } from "../config/env.js";
import { staffGuard } from "../middleware/staff.js";
export function staff(db: DB, config: Settings) {
  const router = Router();
  router.use(staffGuard(db, config));
  router.get("/session", (_, res) => {
    const { role, permissions } = res.locals.staff;
    res.json({ role, permissions });
  });
  router.use("/operations", operations(db, config));
  router.use(management(db));
  return router;
}
