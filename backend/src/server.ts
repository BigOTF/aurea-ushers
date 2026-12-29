import { quotes } from "./routers/quotes.js";
import { publicPortfolio } from "./routers/management.js";
import { Router } from "express";
import { staff } from "./routers/staff.js";
import { settings } from "./config/env.js";
import { createApp } from "./app.js";
import { connect, migrate } from "./database/connection.js";
import { intake } from "./routers/intake.js";
import { dispatch, configuredMailer } from "./services/notifications.js";
const config = settings();
const { db, close } = await connect(config);
if (!config.DATABASE_URL) await migrate(db);
const server = createApp(
  Router()
    .use((req, res, next) => {
      if (req.method === "POST")
        res.once("finish", () => {
          void drain();
          // A local API can share Neon with Render. Only the hosted worker knows the admin inbox.
          if (
            config.NODE_ENV === "development" &&
            config.MAIL_WORKER_ORIGIN &&
            !config.OWNER_EMAIL &&
            res.statusCode < 300
          ) {
            void fetch(new URL("/health", config.MAIL_WORKER_ORIGIN), {
              signal: AbortSignal.timeout(60000),
              redirect: "error",
            }).catch(() => console.warn("Hosted mail worker unavailable"));
          }
        });
      next();
    })
    .use("/staff", staff(db, config))
    .use(publicPortfolio(db))
    .use(quotes(db, config))
    .use(intake(db, config)),
).listen(
  config.PORT,
  config.NODE_ENV === "production" ? "0.0.0.0" : "127.0.0.1",
  () => console.log("API listening on " + config.PORT),
);
let running = false;
const send = configuredMailer(config);
let stopping = false;
async function drain() {
  if (!send || running || stopping) return;
  running = true;
  try {
    for (let n = 0; n < 12 && !stopping; n++) {
      if (!(await dispatch(db, send, Boolean(config.OWNER_EMAIL)))) break;
    }
  } catch {
    console.error("Notification queue unavailable");
  } finally {
    running = false;
  }
}
const timer = send ? setInterval(drain, 5000) : undefined;
void drain();
function shutdown() {
  if (stopping) return;
  stopping = true;
  clearInterval(timer);
  server.close(() => {
    void close();
  });
}
for (const signal of ["SIGINT", "SIGTERM"] as const)
  process.once(signal, shutdown);
if (process.send) {
  process.once("disconnect", shutdown);
  if (!process.connected) shutdown();
}
