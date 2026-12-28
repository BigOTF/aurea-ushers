import { readFileSync } from "node:fs";
export const spec = JSON.parse(
  readFileSync(new URL("../../openapi.json", import.meta.url), "utf8"),
);
