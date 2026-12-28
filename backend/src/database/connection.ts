import { execFile } from "node:child_process";
import { promisify } from "node:util";
import pg from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { sql } from "drizzle-orm";
import {
  existsSync,
  readFileSync,
  readdirSync,
  mkdirSync,
  writeFileSync,
} from "node:fs";
import { randomBytes } from "node:crypto";
import { resolve } from "node:path";
import type { Settings } from "../config/env.js";
export type DB = ReturnType<typeof drizzle>;
export type Query = Pick<DB, "execute">;

export async function connect(
  settings: Settings,
  directory = ".local",
  port = 55432,
) {
  let stop = async () => {};
  let opts: pg.PoolConfig;
  if (settings.DATABASE_URL) {
    const url = new URL(settings.DATABASE_URL);
    if (!["localhost", "127.0.0.1", "[::1]"].includes(url.hostname))
      url.searchParams.set("sslmode", "verify-full");
    opts = { connectionString: url.href };
  } else {
    if (settings.NODE_ENV === "production")
      throw Error("Production requires DATABASE_URL");
    const { default: Embedded } = await import("embedded-postgres");
    const databaseDir = resolve(directory, "pg");
    mkdirSync(directory, { recursive: true });
    const key = resolve(directory, "password");
    if (!existsSync(key))
      writeFileSync(key, randomBytes(32).toString("hex"), {
        mode: 0o600,
        flag: "wx",
      });
    const password = readFileSync(key, "utf8");
    const cluster = new Embedded({
      databaseDir,
      password,
      port,
      user: "postgres",
      authMethod: "scram-sha-256",
      initdbFlags: ["--encoding=UTF8", "--locale=C"],
      postgresFlags: ["-h", "127.0.0.1"],
      onLog: () => {},
    });
    if (!existsSync(resolve(databaseDir, "PG_VERSION")))
      await cluster.initialise();
    await cluster.start();
    // Use PostgreSQL's fast shutdown on Windows so worker processes exit cleanly.
    if (process.platform === "win32") {
      let shutdown: Promise<void> | undefined;
      cluster.stop = () =>
        (shutdown ??= promisify(execFile)(
          resolve(
            "node_modules/@embedded-postgres/windows-x64/native/bin/pg_ctl.exe",
          ),
          ["stop", "-D", databaseDir, "-m", "fast", "-w"],
          { windowsHide: true },
        ).then(() => {}));
    }
    stop = () => cluster.stop();
    opts = {
      host: "127.0.0.1",
      port,
      password,
      user: "postgres",
      database: "postgres",
    };
  }
  const pool = new pg.Pool({
    ...opts,
    max: 8,
    connectionTimeoutMillis: 5000,
    statement_timeout: 8000,
  });
  pool.on("error", () => console.error("PostgreSQL connection interrupted"));
  const db = drizzle(pool);
  return {
    db,
    close: async () => {
      await pool.end();
      await stop();
    },
  };
}

export async function migrate(db: DB) {
  const dir = new URL("../../migrations/", import.meta.url);
  await db.transaction(async (tx) => {
    await tx.execute(sql`SELECT pg_advisory_xact_lock(731080)`);
    await tx.execute(
      sql`CREATE TABLE IF NOT EXISTS aurea_migrations(name text PRIMARY KEY, applied_at timestamptz DEFAULT now())`,
    );
    for (const name of readdirSync(dir)
      .filter((n) => /^\d+_.+\.sql$/.test(n))
      .sort()) {
      if (
        (
          await tx.execute(
            sql`SELECT 1 FROM aurea_migrations WHERE name=${name}`,
          )
        ).rowCount
      )
        continue;
      await tx.execute(sql.raw(readFileSync(new URL(name, dir), "utf8")));
      await tx.execute(
        sql`INSERT INTO aurea_migrations(name) VALUES (${name})`,
      );
    }
  });
}
