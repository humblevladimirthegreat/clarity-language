import assert from "node:assert/strict";
import { type ChildProcess, execFileSync, spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, describe, it } from "node:test";

import { REPO_ROOT } from "./lib/repo-paths.ts";
import { migrateWrite } from "./lib/backlog-migrate.ts";
import { forgetStore, storeFor } from "./lib/backlog-store-for.ts";
import { mainCheckout } from "./lib/checkouts.ts";
import { END_SIGNALS, instancePath, STARTER_CHECK_MS } from "./lib/runner-ui-lifetime.ts";
import { tsxChild } from "./lib/tsx-child.ts";

// test-process: own
// test-git: real: the server and its doctor child, real processes, read a real store in a temp git checkout, which migrate's empty store makes

/** The server's script, run as its start command runs it: one `node` with the tsx loader. */
const SCRIPT = join(REPO_ROOT, "runner", "src", "runner-ui.ts");
/**
 * The server's environment: with the unit cap set, the status asks no git of this checkout for the main checkout's `.env`;
 * without `CLAUDECODE`, a test run from a Claude Code session starts the server as the user does.
 */
const ENV: NodeJS.ProcessEnv = { ...process.env, MAX_WORKERS: "4", CLAUDECODE: undefined };
/** The same, as a Claude Code session has it. */
const SESSION_ENV: NodeJS.ProcessEnv = { ...ENV, CLAUDECODE: "1" };
/** A pid no process has: above the kernel's largest (/proc/sys/kernel/pid_max). */
const DEAD_PID = 2 ** 30;

/** Every process a test started, and every temp checkout, for the cleanup after a failure. */
const pids: number[] = [];
const roots: string[] = [];

after(() => {
  for (const pid of pids) if (alive(pid)) process.kill(pid, "SIGKILL");
  for (const root of roots) rmSync(root, { recursive: true, force: true });
});

/** A temp git checkout with an empty backlog store, as `migrate --write` makes one. */
function checkout(): string {
  const root = mkdtempSync(join(tmpdir(), "runner-ui-process-"));
  roots.push(root);
  execFileSync("git", ["init", "-q", "-b", "main", root]);
  execFileSync("git", ["-C", root, "-c", "user.name=t", "-c", "user.email=t@t", "-c", "commit.gpgsign=false", "commit", "-q", "--allow-empty", "-m", "start"]);
  const made = migrateWrite(mainCheckout(root), { views: () => ({}) });
  assert.equal(made.did, "empty", made.lines.join("\n"));
  storeFor(root).close();
  forgetStore(root);
  return root;
}

/** Process `pid`'s parent, and whether it lives (a zombie does not), from /proc; null once it is gone. */
function procOf(pid: number): { ppid: number; live: boolean } | null {
  let stat: string;
  try {
    stat = readFileSync(`/proc/${pid}/stat`, "utf8");
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== "ENOENT" && (e as NodeJS.ErrnoException).code !== "ESRCH") throw e;
    return null;
  }
  const [state, ppid] = stat.slice(stat.lastIndexOf(")") + 2).split(" ");
  return { ppid: Number(ppid), live: state !== "Z" };
}

const alive = (pid: number): boolean => procOf(pid)?.live === true;

/** The live children of process `pid`, each with its command line. */
function childrenOf(pid: number): { pid: number; command: string }[] {
  const out: { pid: number; command: string }[] = [];
  for (const name of readdirSync("/proc")) {
    if (!/^\d+$/.test(name) || procOf(Number(name))?.ppid !== pid) continue;
    try {
      out.push({ pid: Number(name), command: readFileSync(`/proc/${name}/cmdline`, "utf8").split("\0").join(" ") });
    } catch (e) {
      // A child that exited between the two reads is not one.
      if ((e as NodeJS.ErrnoException).code !== "ENOENT" && (e as NodeJS.ErrnoException).code !== "ESRCH") throw e;
    }
  }
  return out;
}

/** What `held` gives once it holds, polled each 10 ms; fails naming `what` after `ms` on the monotonic clock, since a VM's wall clock can jump seconds. */
async function until<T>(what: string, ms: number, held: () => T | null | undefined | false): Promise<T> {
  const by = performance.now() + ms;
  for (;;) {
    const got = held();
    if (got !== null && got !== undefined && got !== false) return got;
    if (performance.now() > by) assert.fail(`${what}: not within ${ms} ms`);
    await new Promise((done) => setTimeout(done, 10));
  }
}

/** A port no server holds now. */
function freePort(): Promise<number> {
  return new Promise((done, fail) => {
    const probe = createServer();
    probe.once("error", fail);
    probe.listen(0, "127.0.0.1", () => {
      const { port } = probe.address() as { port: number };
      probe.close(() => done(port));
    });
  });
}

/** A process's stdout lines as they come, its stderr, its exit, and the end of its stdout (once every writer is gone). */
type Watched = { proc: ChildProcess; lines: string[]; err: string[]; exited: Promise<{ code: number | null; signal: string | null }>; closed: Promise<void> };

function watched(proc: ChildProcess): Watched {
  pids.push(proc.pid!);
  const lines: string[] = [];
  const err: string[] = [];
  let rest = "";
  proc.stdout!.setEncoding("utf8").on("data", (chunk: string) => {
    rest += chunk;
    for (let at = rest.indexOf("\n"); at >= 0; at = rest.indexOf("\n")) {
      lines.push(rest.slice(0, at));
      rest = rest.slice(at + 1);
    }
  });
  proc.stderr!.setEncoding("utf8").on("data", (chunk: string) => err.push(chunk));
  const exited = new Promise<{ code: number | null; signal: string | null }>((done) => proc.on("exit", (code, signal) => done({ code, signal })));
  const closed = new Promise<void>((done) => proc.stdout!.on("close", () => done()));
  return { proc, lines, err, exited, closed };
}

/** The server's process for the checkout at `root`, started with `args` as its start command starts it. */
function launch(root: string, args: string[], env: NodeJS.ProcessEnv): Watched {
  const { command, args: argv } = tsxChild(SCRIPT, [...args, "--root", root]);
  return watched(spawn(command, argv, { cwd: REPO_ROOT, env, stdio: ["ignore", "pipe", "pipe"] }));
}

/** The server for the checkout at `root`, started with `args` (`launch`), once it says its URL. */
async function start(root: string, args: string[], env = ENV): Promise<Watched & { url: string }> {
  const s = launch(root, args, env);
  const url = await until("the URL line", 20_000, () => s.lines[0] ?? (s.proc.exitCode !== null && assert.fail(`exited ${s.proc.exitCode}: ${s.err.join("")}`)));
  assert.match(url, /^runner-ui: http:\/\/127\.0\.0\.1:\d+\/$/);
  return { ...s, url: url.slice("runner-ui: ".length) };
}

/** The log lines that end the server, without their time stamp. */
const endings = (lines: string[]): string[] => lines.map((l) => l.replace(/^\d\d:\d\d:\d\d runner-ui: /, "")).filter((l) => l.startsWith("exiting "));

describe("the runner UI as a real process", { concurrency: 3 }, () => {
  for (const mode of ["read-only", "plain"] as const) {
    for (const signal of END_SIGNALS) {
      it(`${signal} ends the ${mode} server, its doctor child and every other child`, async () => {
        const root = checkout();
        const s = await start(root, mode === "read-only" ? ["--read-only"] : ["--port", String(await freePort())]);
        const pid = s.proc.pid!;
        // Its answer never comes: the signal closes the connection while the doctor runs.
        const status = fetch(`${s.url}api/status`).catch(() => null);
        await until("the doctor child", 10_000, () => childrenOf(pid).find((c) => c.command.includes("backlog-doctor.ts")));
        // The doctor and the rest: esbuild's service, which the page's bundle started.
        const children = childrenOf(pid);
        process.kill(pid, signal);
        const exit = await s.exited;
        await status;
        await until("every child gone", 3000, () => children.every((c) => !alive(c.pid)));
        assert.deepEqual({ exit, endings: endings(s.lines), file: existsSync(instancePath(root)) }, { exit: { code: 0, signal: null }, endings: [`exiting 0: got ${signal}; ended 1 child process`], file: false });
      });
    }
  }

  it("refuses a Claude Code session's writing start: exits 2 and serves nothing", async () => {
    const s = launch(checkout(), ["--port", String(await freePort())], SESSION_ENV);
    const exit = await s.exited;
    await s.closed;
    assert.deepEqual(
      { exit, lines: s.lines, err: s.err.join("") },
      { exit: { code: 2, signal: null }, lines: [], err: "runner-ui: a Claude Code session does not start the runner UI but with --read-only; the user starts it\n" },
    );
  });

  it("starts read-only from a Claude Code session", async () => {
    const s = await start(checkout(), ["--read-only"], SESSION_ENV);
    const status = await fetch(`${s.url}api/status`);
    const { readOnly } = (await status.json()) as { readOnly: boolean };
    process.kill(s.proc.pid!, "SIGTERM");
    await s.exited;
    assert.deepEqual({ code: status.status, readOnly }, { code: 200, readOnly: true });
  });

  it("a read-only server whose starter exits ends itself within the check's interval and a margin", async () => {
    const root = checkout();
    const { command, args } = tsxChild(SCRIPT, ["--read-only", "--root", root]);
    // The starter: a parent that starts the server on its own stdout and waits until it is killed.
    const starter = `const s = require("node:child_process").spawn(process.argv[1], JSON.parse(process.argv[2]), { stdio: ["ignore", "inherit", "inherit"] }); console.log("server " + s.pid); setInterval(() => {}, 60000);`;
    const parent = watched(spawn(process.execPath, ["-e", starter, command, JSON.stringify(args)], { cwd: REPO_ROOT, env: ENV, stdio: ["ignore", "pipe", "pipe"] }));
    const server = Number((await until("the server's pid", 10_000, () => parent.lines.find((l) => l.startsWith("server ")))).slice("server ".length));
    pids.push(server);
    await until("the server's URL", 20_000, () => parent.lines.find((l) => l.startsWith("runner-ui: http://")));
    const file = JSON.parse(readFileSync(instancePath(root), "utf8")) as { pid: number };
    parent.proc.kill("SIGKILL");
    await until("the server gone", STARTER_CHECK_MS + 3000, () => !alive(server));
    // The server held the starter's stdout until it exited.
    await parent.closed;
    assert.equal(file.pid, server);
    assert.match(endings(parent.lines).join("\n"), new RegExp(`^exiting 0: its starter, pid ${parent.proc.pid}, is (no longer its parent \\(pid \\d+ is\\)|gone)$`));
    assert.equal(existsSync(instancePath(root)), false);
  });

  it("keeps one read-only server per checkout: a dead server's file is replaced, and a second start prints the live one's URL and exits 0", async () => {
    const root = checkout();
    mkdirSync(dirname(instancePath(root)), { recursive: true });
    writeFileSync(instancePath(root), `${JSON.stringify({ pid: DEAD_PID, port: 1, startedAt: "2026-01-01T00:00:00.000Z" })}\n`);
    const first = await start(root, ["--read-only"]);
    const held = JSON.parse(readFileSync(instancePath(root), "utf8")) as { pid: number; port: number };
    const second = await start(root, ["--read-only"]);
    const secondExit = await second.exited;
    process.kill(first.proc.pid!, "SIGTERM");
    await first.exited;
    assert.deepEqual(
      { held: [held.pid, `http://127.0.0.1:${held.port}/`], second: [second.url, secondExit.code], file: existsSync(instancePath(root)) },
      { held: [first.proc.pid, first.url], second: [first.url, 0], file: false },
    );
  });
});
