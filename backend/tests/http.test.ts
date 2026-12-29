import { test } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { settings } from "../src/config/env.js";
import { createApp } from "../src/app.js";
test("API defaults and configuration fail closed", () => {
  assert.equal(settings({}).CAPACITY, 20);
  for (const opts of [
    { PORT: "bad" },
    { NODE_ENV: "production" },
    { MAIL_RELAY_SECRET: "short" },
    { MAIL_RELAY_SECRET: "a".repeat(48) },
    { BUFFER_MINUTES: "-1" },
  ])
    assert.throws(() => settings(opts));
});
test("request boundaries and private logging", async () => {
  const lines: string[] = [];
  const client = request(createApp(undefined, (line) => lines.push(line), 3));
  await client.get("/health").expect("Cache-Control", "no-store").expect(200);
  await client.get("/openapi.json").expect(200);
  await client.get("/unknown").expect(404);
  await client
    .post("/api/v1/contacts?private=secret")
    .send("secret")
    .expect(415);
  await client.post("/api/v1/contacts").type("json").send("{").expect(400);
  await client
    .post("/api/v1/contacts")
    .send({ name: "x".repeat(17000) })
    .expect(413);
  await client.post("/api/v1/contacts").send({}).expect(429);
  assert(!lines.join("").includes("secret"));
});
