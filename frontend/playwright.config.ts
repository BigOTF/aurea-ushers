import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  use: {
    channel: process.env.BROWSER_CHANNEL || "msedge",
    baseURL: "http://127.0.0.1:3217",
  },
  webServer: {
    command: "node node_modules/next/dist/bin/next start -H 127.0.0.1 -p 3217",
    url: "http://127.0.0.1:3217",
  },
});
