import { spawn } from "node:child_process";
import { once } from "node:events";
import { fileURLToPath } from "node:url";

const backend = fileURLToPath(new URL("../../backend/", import.meta.url));
const api = spawn(process.execPath, ["--import", "tsx", "src/server.ts"], {
  cwd: backend,
  stdio: ["inherit", "inherit", "inherit", "ipc"],
});
const web = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "dev"],
  { stdio: "inherit" },
);
// Both processes receive Ctrl+C from the foreground terminal.
for (const signal of ["SIGINT", "SIGTERM"])
  process.on(signal, () => {
    if (process.platform !== "win32") {
      api.kill(signal);
      web.kill(signal);
    }
  });
const [code] = await Promise.race([once(api, "exit"), once(web, "exit")]);
if (api.connected) api.disconnect();
if (web.exitCode === null && !web.killed) web.kill("SIGTERM");
process.exitCode = code ?? 0;
