import { mkdir, writeFile } from "node:fs/promises";
import { spawn } from "node:child_process";
import path from "node:path";

const [, , taskNameArg, commandArg] = process.argv;

if (!taskNameArg || !commandArg) {
  console.error('Uso: bun run scripts/run-task.mjs <task-name> "<command>"');
  process.exit(1);
}

const safeTaskName = taskNameArg.replace(/[^a-z0-9-_]/gi, "-").toLowerCase();
const timestamp = new Date().toISOString().replace(/[.:]/g, "-");
const logsDir = path.resolve(process.cwd(), "logs");
const logPath = path.join(logsDir, `${timestamp}-${safeTaskName}.log`);

await mkdir(logsDir, { recursive: true });

const child = spawn(commandArg, {
  shell: true,
  env: process.env,
  cwd: process.cwd(),
});

let fullOutput = "";

child.stdout.on("data", (chunk) => {
  const text = chunk.toString();
  fullOutput += text;
  process.stdout.write(text);
});

child.stderr.on("data", (chunk) => {
  const text = chunk.toString();
  fullOutput += text;
  process.stderr.write(text);
});

child.on("close", async (code) => {
  const header = [
    `task: ${taskNameArg}`,
    `command: ${commandArg}`,
    `date: ${new Date().toISOString()}`,
    `exitCode: ${code ?? -1}`,
    "",
    "--- output ---",
    "",
  ].join("\n");

  await writeFile(logPath, `${header}${fullOutput}`, "utf8");
  process.stdout.write(`\n[log] ${logPath}\n`);
  process.exit(code ?? 1);
});
