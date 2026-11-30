// Runs a short script under scripts/lib/heavy-lock.mjs, never a build. Each test points
// HEAVY_LOCK_PATH at a temp file, so it never contends with a real build's heavy.lock.
import assert from "node:assert/strict";
import { type ChildProcess, spawn, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, before, describe, it } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

const MODULE = pathToFileURL(join(dirname(fileURLToPath(import.meta.url)), "heavy-lock.mjs")).href;
const HAS_FLOCK = !spawnSync("flock", ["--version"], { stdio: "ignore" }).error;

// Takes the lock (shared when SHARED is set), logs `<name> start`, sleeps for argv[3] ms, logs `<name> end`.
const HOLDER = `import { appendFileSync } from "node:fs";
import { holdHeavyLock } from ${JSON.stringify(MODULE)};
await holdHeavyLock(process.cwd(), { shared: Boolean(process.env.SHARED) });
const [, , name, ms] = process.argv;
appendFileSync(process.env.LOG, name + " start\\n");
await new Promise((r) => setTimeout(r, Number(ms)));
appendFileSync(process.env.LOG, name + " end\\n");
`;

let dir = "";
const logPath = () => join(dir, "log.txt");
const lines = () => (existsSync(logPath()) ? readFileSync(logPath(), "utf8").trim().split("\n") : []);

function holder(name: string, ms: number, env: Record<string, string> = {}): { child: ChildProcess; done: Promise<{ code: number | null; out: string }> } {
  const child = spawn(process.execPath, [join(dir, "holder.mjs"), name, String(ms)], {
    cwd: dir,
    stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env, HEAVY_LOCK_HELD: "", HEAVY_LOCK_PATH: join(dir, "heavy.lock"), LOG: logPath(), ...env },
  });
  let out = "";
  child.stdout?.on("data", (d) => (out += d));
  child.stderr?.on("data", (d) => (out += d));
  const done = new Promise<{ code: number | null; out: string }>((resolve) => child.on("close", (code) => resolve({ code, out })));
  return { child, done };
}

async function until(test: () => boolean, ms = 10_000): Promise<void> {
  const end = Date.now() + ms;
  while (!test()) {
    if (Date.now() > end) throw new Error(`timed out; log: ${lines().join(" | ")}`);
    await new Promise((r) => setTimeout(r, 25));
  }
}

describe("heavy lock", { skip: HAS_FLOCK ? false : "no flock on this system" }, () => {
  before(() => {
    dir = mkdtempSync(join(tmpdir(), "heavy-lock-"));
    writeFileSync(join(dir, "holder.mjs"), HOLDER);
  });
  after(() => rmSync(dir, { recursive: true, force: true }));

  it("a second holder waits for the first, then runs", async () => {
    rmSync(logPath(), { force: true });
    const a = holder("a", 800);
    await until(() => lines().includes("a start"));
    const b = holder("b", 0);
    const [ra, rb] = await Promise.all([a.done, b.done]);
    assert.equal(ra.code, 0);
    assert.equal(rb.code, 0);
    assert.deepEqual(lines(), ["a start", "a end", "b start", "b end"]);
    assert.match(rb.out, /^waiting for another checkout's build or checks to finish \(.*heavy\.lock\)$/m);
    assert.doesNotMatch(ra.out, /waiting/);
  });

  it("two shared holders run side by side", async () => {
    rmSync(logPath(), { force: true });
    const a = holder("a", 800, { SHARED: "1" });
    await until(() => lines().includes("a start"));
    const b = holder("b", 0, { SHARED: "1" });
    const rb = await b.done;
    assert.equal(rb.code, 0);
    assert.deepEqual(lines(), ["a start", "b start", "b end"]);
    assert.doesNotMatch(rb.out, /waiting/);
    await a.done;
  });

  it("a heavy run waits for a shared holder, and a shared holder waits for a heavy run", async () => {
    rmSync(logPath(), { force: true });
    const check = holder("check", 800, { SHARED: "1" });
    await until(() => lines().includes("check start"));
    const build = holder("build", 800);
    await until(() => lines().includes("build start"));
    const late = holder("late", 0, { SHARED: "1" });
    const [, rb, rl] = await Promise.all([check.done, build.done, late.done]);
    assert.deepEqual(lines(), ["check start", "check end", "build start", "build end", "late start", "late end"]);
    assert.match(rb.out, /^waiting for another checkout's build or checks to finish/m);
    assert.match(rl.out, /^waiting for another checkout's build to finish/m);
  });

  it("HEAVY_LOCK_HELD=1 takes no lock", async () => {
    rmSync(logPath(), { force: true });
    const a = holder("a", 800);
    await until(() => lines().includes("a start"));
    const b = holder("b", 0, { HEAVY_LOCK_HELD: "1" });
    const rb = await b.done;
    assert.equal(rb.code, 0);
    assert.deepEqual(lines(), ["a start", "b start", "b end"]);
    assert.doesNotMatch(rb.out, /waiting/);
    await a.done;
  });

  it("a killed holder frees the lock and stops the script under it", async () => {
    rmSync(logPath(), { force: true });
    const a = holder("a", 30_000);
    await until(() => lines().includes("a start"));
    a.child.kill("SIGTERM");
    const ra = await a.done;
    assert.notEqual(ra.code, 0);
    const start = Date.now();
    const rb = await holder("b", 0).done;
    assert.equal(rb.code, 0);
    assert.ok(Date.now() - start < 5000, "the second holder got the lock at once");
    assert.deepEqual(lines(), ["a start", "b start", "b end"]);
  });

  it("outside git, with no HEAVY_LOCK_PATH, runs unlocked", async () => {
    rmSync(logPath(), { force: true });
    const a = holder("a", 800);
    await until(() => lines().includes("a start"));
    const b = holder("b", 0, { HEAVY_LOCK_PATH: "", GIT_CEILING_DIRECTORIES: dirname(dir) });
    const rb = await b.done;
    assert.equal(rb.code, 0);
    assert.deepEqual(lines(), ["a start", "b start", "b end"]);
    await a.done;
  });
});
