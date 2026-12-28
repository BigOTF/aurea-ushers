import { Router } from "express";
import type { DB } from "../database/connection.js";
import type { Settings } from "../config/env.js";
import { kinds, schedule, submission } from "../validations/intake.js";
import { available } from "../services/scheduling.js";
import { submit } from "../services/submissions.js";
import { windowFor } from "../utils/time.js";
export function intake(db: DB, config: Settings) {
  const router = Router();
  router.post("/availability", async (req, res) => {
    res.json({
      available: await available(db, config, windowFor(schedule(req.body))),
    });
  });
  for (const kind of kinds)
    router.post("/" + kind, async (req, res) => {
      res.json(
        await submit(
          db,
          config,
          submission(kind, req.body, req.get("Idempotency-Key")),
        ),
      );
    });
  return router;
}
