import express, { type ErrorRequestHandler, type Router } from "express";
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
export const spec = JSON.parse(
  readFileSync(new URL("../openapi.json", import.meta.url), "utf8"),
);
export class ApiError extends Error {
  constructor(
    public status: number,
    code: string,
  ) {
    super(code);
  }
}
export function createApp(
  routes?: Router,
  log: (line: string) => void = console.info,
  limit = 60,
) {
  const app = express();
  app.disable("x-powered-by");
  app.use(helmet());
  app.use((req, res, next) => {
    const id = randomUUID(),
      start = Date.now();
    res.set({ "Cache-Control": "no-store", "X-Request-Id": id });
    res.on("finish", () =>
      log(
        JSON.stringify({
          id,
          method: req.method,
          status: res.statusCode,
          ms: Date.now() - start,
        }),
      ),
    );
    next();
  });
  app.get("/health", (_, res) => res.json({ ok: true }));
  app.get("/openapi.json", (_, res) => res.json(spec));
  app.use(
    "/api/v1",
    rateLimit({
      windowMs: 60000,
      limit,
      standardHeaders: "draft-7",
      legacyHeaders: false,
      message: { error: "rate_limited" },
    }),
    (req, res, next) => {
      if (req.method === "POST" && !req.is("application/json"))
        return next(new ApiError(415, "json_required"));
      next();
    },
    express.json({ limit: "16kb", inflate: false }),
  );
  if (routes) app.use("/api/v1", routes);
  app.use((_req, res) => {
    res.status(404).json({ error: "not_found" });
  });
  const handle: ErrorRequestHandler = (err, _req, res, _next) => {
    if (err instanceof ApiError) {
      res.status(err.status).json({ error: err.message });
      return;
    }
    if ([400, 413, 415].includes(err.status)) {
      res.status(err.status).json({ error: "invalid_body" });
      return;
    }
    res.status(503).json({ error: "temporarily_unavailable" });
  };
  app.use(handle);
  return app;
}
