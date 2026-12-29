import express, { type ErrorRequestHandler } from "express";
import { randomUUID } from "node:crypto";
import { rateLimit } from "express-rate-limit";
import { ApiError } from "../utils/api-error.js";
export function requestLog(
  log: (line: string) => void,
): express.RequestHandler {
  return (req, res, next) => {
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
  };
}
export function limits(limit: number): express.RequestHandler[] {
  return [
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
    express.json({
      limit: "16kb",
      inflate: false,
      type: (req) =>
        !/^\/staff\/portfolio\/?(?:\?|$)/i.test(req.url ?? "") &&
        !!(req as express.Request).is("application/json"),
    }),
  ];
}
export const handleError: ErrorRequestHandler = (err, _req, res, _next) => {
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
