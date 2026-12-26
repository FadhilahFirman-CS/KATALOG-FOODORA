import { spawn } from "node:child_process";
import path from "node:path";

const children = [];

function startProcess(label, command, args) {
  const child = spawn(command, args, {
    stdio: ["ignore", "inherit", "inherit"],
    env: process.env,
  });

  child.on("exit", (code) => {
    if (code !== null && code !== 0) {
      console.error(`[${label}] exited with code ${code}`);
    }
  });

  children.push(child);
  return child;
}

const tsxCli = path.resolve("node_modules/tsx/dist/cli.mjs");
const viteBin = path.resolve("node_modules/vite/bin/vite.js");

console.log("Starting FOODORA Backend (Hono :8787) and Frontend (Vite :5173)...");

startProcess("API", process.execPath, [tsxCli, "watch", "src/server/index.ts"]);
startProcess("WEB", process.execPath, [viteBin]);

function shutdown() {
  for (const child of children) {
    if (!child.killed) {
      child.kill("SIGTERM");
    }
  }
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
