import assert from "node:assert/strict";
import { type ChildProcess, execFileSync, spawn } from "node:child_process";
import { closeSync, existsSync, mkdtempSync, openSync, rmSync } from "node:fs";
import { devNull, tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, describe, it } from "node:test";
import { fileURLToPath } from "node:url";

// @ts-expect-error: a plain .mjs hook with no type declarations
import { SYSCALLS, diagnose, shouldDiagnose } from "./diagnose-background.mjs";

// Hook runs here must not land in the real hook-fire log.
process.env["HOOK_FIRE_LOG"] = devNull;

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const hook = join(root, "runner", "src", "hooks", "diagnose-background.mjs");
const dir = mkdtempSync(join(tmpdir(), "diagnose-bg-"));
const started: ChildProcess[] = [];
// Looked up on the PATH, not asked for its version: importing this file starts no process.
const hasFlock = (process.env["PATH"] ?? "").split(":").some((folder) => existsSync(join(folder, "flock")));
const skip = process.platform !== "linux" || !(process.arch in SYSCALLS) ? "needs /proc and a known architecture" : false;

after(() => {
  for (const child of started) {
    try {
      process.kill(-child.pid!, "SIGKILL");
    } catch {
      // Already gone.
    }
  }
  rmSync(dir, { recursive: true, force: true });
});

/** Starts `script` under sh in its own process group, its stdout and stderr on a new output file; returns that file. */
function startShell(name: string, script: string, stdin: "pipe" | "ignore" = "ignore"): string {
  const output = join(dir, `${name}.output`);
  const fd = openSync(output, "w");
  started.push(spawn("sh", ["-c", script], { stdio: [stdin, fd, fd], detached: true }));
  closeSync(fd);
  return output;
}

/** Diagnoses `output` until the text matches `pattern`, for up to five seconds; returns the last text. */
async function diagnoseUntil(output: string, pattern: RegExp): Promise<string | null> {
  let text: string | null = null;
  for (let i = 0; i < 50 && !(text && pattern.test(text)); i++) {
    await new Promise((resolve) => setTimeout(resolve, 100));
    text = diagnose("t1", output, 3000);
  }
  return text;
}

describe("diagnose-background", { skip }, () => {
  it("names a process blocked on a stdin nothing in the command writes, and says to stop the task", async () => {
    const output = startShell("stdin", "cat; echo done", "pipe");
    const text = await diagnoseUntil(output, /blocked reading stdin/);
    assert.match(text ?? "", /^Background task t1, moved to the background after its 3s timeout/);
    assert.match(text ?? "", /`cat`: blocked reading stdin \((?:pipe|socket):\[\d+\]\)/);
    assert.match(text ?? "", /never finishes: stop the task with TaskStop t1/);
  });

  it("reads a pipeline as one process feeding another, and a sleep as sleeping", async () => {
    const output = startShell("pipe", "sleep 30 | cat; echo done");
    const text = await diagnoseUntil(output, /reading the output of pid \d+ `sleep 30`/);
    assert.match(text ?? "", /`cat`: reading the output of pid \d+ `sleep 30`\./);
    assert.match(text ?? "", /`sleep 30`: sleeping\./);
    assert.doesNotMatch(text ?? "", /never finishes/);
  });

  it("reads a stdin as fed when a process of the command holds its writer on another fd: a socket's peer, a pipe on fd 3", async () => {
    // esbuild's service under tsx: node spawns the child with a stdin socketpair and keeps the peer, never on fd 1.
    const node = `${JSON.stringify(process.execPath)} -e 'require("child_process").spawn("cat", [], { stdio: ["pipe", "inherit", "inherit"] }); setInterval(() => {}, 1000)'`;
    const socket = await diagnoseUntil(startShell("socket", node), /reading the output of pid \d+/);
    assert.match(socket ?? "", /`cat`: reading the output of pid \d+ `\S*node -e/);
    assert.doesNotMatch(socket ?? "", /never finishes/);
    // bash runs its last command in its own process, so `sleep 30` holds the pipe's write end on fd 3.
    const fd3 = await diagnoseUntil(startShell("fd3", `bash -c 'exec 3> >(cat); sleep 30'`), /reading the output of pid \d+/);
    assert.match(fd3 ?? "", /`cat`: reading the output of pid \d+ `sleep 30`/);
    assert.doesNotMatch(fd3 ?? "", /never finishes/);
  });

  it("ends with how to stop a script behind a grep, though none of its processes is stuck", async () => {
    const script = `${JSON.stringify(process.execPath)} -e 'setInterval(() => {}, 1000)' 2>&1 | grep -v "^$"; echo done`;
    const text = await diagnoseUntil(startShell("grep", script), /`grep -v[^`]*`: reading the output of pid \d+/);
    assert.match(text ?? "", /`grep -v[^`]*`: reading the output of pid \d+/);
    assert.match(text ?? "", /\nTo stop it: TaskStop t1, in the same message as your next call; `pkill -f` is refused here\.$/);
    assert.doesNotMatch(text ?? "", /never finishes/);
  });

  it("names the holder of a lock a process waits for", { skip: !hasFlock && "needs flock" }, async () => {
    const lock = join(dir, "heavy.lock");
    started.push(spawn("flock", [lock, "sleep", "30"], { stdio: "ignore", detached: true }));
    await new Promise((resolve) => setTimeout(resolve, 200));
    const output = startShell("lock", `flock ${lock} true; echo done`);
    const text = await diagnoseUntil(output, /waiting for the lock/);
    assert.match(text ?? "", new RegExp(`waiting for the lock on ${lock}, held by pid \\d+ \`flock ${lock} sleep 30\``));
  });

  it("says nothing for a finished call or one whose processes are gone", () => {
    assert.equal(diagnose("t1", join(dir, "none.output"), 3000), null);
    const quiet = execFileSync("node", [hook], { input: JSON.stringify({ tool_response: { stdout: "ok" } }), encoding: "utf8" });
    assert.equal(quiet, "");
  });
});

describe("which calls diagnose-background reads", () => {
  const response = { backgroundTaskId: "t1", backgroundOutputPath: "/tmp/t1.output" };
  it("reads a call the tool moved to the background, and not one started there", () => {
    assert.equal(shouldDiagnose({ tool_input: { command: "npm test" }, tool_response: { ...response, timedOutAfterMs: 120000 } }), true);
    assert.equal(shouldDiagnose({ tool_input: { command: "npm run verify", run_in_background: true }, tool_response: response }), false);
    assert.equal(shouldDiagnose({ tool_input: { command: "ls" }, tool_response: { stdout: "ok" } }), false);
  });
});
