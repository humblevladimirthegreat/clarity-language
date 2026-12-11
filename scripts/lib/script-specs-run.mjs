/**
 * Runs commands with `--help=json` side by side, for the `flags` lint's spec reader (scripts/lib/script-specs.ts),
 * which calls this file through one synchronous spawn. Reads `{ root, commands }` as JSON on stdin and prints, as
 * JSON, how each run ended (`{ code, stdout, stderr }`), in the order given.
 */
import { spawn } from "node:child_process";
import { availableParallelism } from "node:os";
import { delimiter, join } from "node:path";
import { fileURLToPath } from "node:url";

/** How long one `--help=json` may take on a busy machine before it counts as failed. */
const LIMIT_MS = 60_000;
const REPO_ROOT = fileURLToPath(new URL("../..", import.meta.url));

let input = "";
for await (const chunk of process.stdin) input += chunk;
const { root, commands } = JSON.parse(input);

// The repo's own tools (tsx) as well, for a root with no node_modules of its own, such as a test's fixture.
const PATH = [join(root, "node_modules", ".bin"), join(REPO_ROOT, "node_modules", ".bin"), process.env.PATH ?? ""].join(delimiter);
const env = { ...process.env, PATH, INIT_CWD: root };

function run(command) {
  return new Promise((done) => {
    const child = spawn("sh", ["-c", `${command} "$@"`, "sh", "--help=json"], { cwd: root, env, timeout: LIMIT_MS });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => void (stdout += chunk));
    child.stderr.on("data", (chunk) => void (stderr += chunk));
    child.on("error", (error) => done({ code: null, stdout, stderr: `${stderr}${error.message}` }));
    child.on("close", (code) => done({ code, stdout, stderr }));
  });
}

const results = new Array(commands.length);
let next = 0;
const worker = async () => {
  while (next < commands.length) {
    const i = next++;
    results[i] = await run(commands[i]);
  }
};
await Promise.all(Array.from({ length: Math.max(2, Math.floor(availableParallelism() / 2)) }, worker));
process.stdout.write(JSON.stringify(results));
