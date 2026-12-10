import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

const apiProc = spawn(process.execPath, [path.join(__dirname, "index.js")], {
  cwd: rootDir,
  stdio: "inherit",
});

const viteProc = spawn(
  process.execPath,
  [path.join(rootDir, "node_modules", "vite", "bin", "vite.js")],
  {
    cwd: rootDir,
    stdio: "inherit",
  },
);

function shutdown(signal) {
  apiProc.kill(signal);
  viteProc.kill(signal);
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

apiProc.on("exit", (code) => {
  if (code && code !== 0) {
    viteProc.kill("SIGTERM");
    process.exit(code);
  }
});

viteProc.on("exit", (code) => {
  apiProc.kill("SIGTERM");
  process.exit(code ?? 0);
});
