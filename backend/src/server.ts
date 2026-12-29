import { publicPortfolio } from "./routers/management.js";
import { Router } from "express";
import { staff } from "./routers/staff.js";
import { settings } from "./config/env.js";
import { createApp } from "./app.js";
import { connect, migrate } from "./database/connection.js";
import { intake } from "./routers/intake.js";
import { dispatch, mailer } from "./services/notifications.js";
const config = settings();
const { db, close } = await connect(config);
if (!config.DATABASE_URL) await migrate(db);
const server = createApp(
  Router()
    .use("/staff", staff(db, config))
    .use(publicPortfolio(db))
    .use(intake(db, config)),
).listen(
  config.PORT,
  config.NODE_ENV === "production" ? "0.0.0.0" : "127.0.0.1",
  () => console.log("API listening on " + config.PORT),
);
let running = false;
const send = config.MAIL_RELAY_SECRET ? mailer(config) : undefined;
const timer = send
  ? setInterval(async () => {
      if (running) return;
      running = true;
      try {
        await dispatch(db, send);
      } catch {
        console.error("Notification queue unavailable");
      } finally {
        running = false;
      }
    }, 2000)
  : undefined;
let stopping = false;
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
