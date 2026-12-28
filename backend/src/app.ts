import express, { type Router } from "express";
import helmet from "helmet";
import { spec } from "./config/openapi.js";
import { handleError, limits, requestLog } from "./middleware/http.js";
export function createApp(
  routes?: Router,
  log: (line: string) => void = console.info,
  limit = 60,
) {
  const app = express();
  app.set("trust proxy", "loopback");
  app.disable("x-powered-by");
  app.use(helmet(), requestLog(log));
  app.get("/health", (_, res) => res.json({ ok: true }));
  app.get("/openapi.json", (_, res) => res.json(spec));
  app.use("/api/v1", ...limits(limit));
  if (routes) app.use("/api/v1", routes);
  app.use((_req, res) => {
    res.status(404).json({ error: "not_found" });
  });
  app.use(handleError);
  return app;
}
