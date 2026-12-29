import { Router } from "express";
import { publicPortfolio } from "../src/routers/management.js";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve, join } from "node:path";
import assert from "node:assert/strict";
import { sql } from "drizzle-orm";
import { settings } from "../src/config/env.js";
import { connect, migrate } from "../src/database/connection.js";
import { createApp } from "../src/app.js";
import { intake } from "../src/routers/intake.js";

const cwd = resolve("../frontend");
const origin = "http://127.0.0.1:4019";
const manifest = JSON.parse(
  readFileSync(join(cwd, ".next/routes-manifest.json"), "utf8"),
);
assert.ok(
  manifest.rewrites.afterFiles.some(
    (r: { destination: string }) => r.destination === origin + "/api/v1/:path*",
  ),
  "Build the frontend with API_ORIGIN=http://127.0.0.1:4019 first",
);
const config = settings({ NODE_ENV: "test" });
const directory = mkdtempSync(join(tmpdir(), "aurea-e2e-"));
const { db, close } = await connect(config, directory, 55435);
try {
  await migrate(db);
  const server = createApp(
    Router().use(publicPortfolio(db)).use(intake(db, config)),
  ).listen(4019, "127.0.0.1");
  await once(server, "listening");
  try {
    const child = spawn(
      process.execPath,
      [
        "node_modules/@playwright/test/cli.js",
        "test",
        "--timeout=120000",
        "--workers=1",
        "--reporter=list",
      ],
      {
        cwd,
        stdio: "inherit",
        env: { ...process.env, LIVE_INTAKE: "1", API_ORIGIN: origin },
      },
    );
    const [code] = await once(child, "exit");
    assert.equal(code, 0);
    const rows = await db.execute(
      sql`select kind from submissions order by kind`,
    );
    assert.deepEqual(
      rows.rows.map((r) => r.kind),
      ["applications", "bookings", "contacts"],
    );
    console.log("Verified exactly one submission per form");
  } finally {
    server.close();
  }
} finally {
  await close();
  rmSync(directory, { recursive: true, force: true });
}
