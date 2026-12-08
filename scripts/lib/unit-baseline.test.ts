// Runs on a temp git repo with a unit worktree made the way `unit-worktree add` makes one (git
// worktree add, recordUnitOwner, unit-fork.json), never on this checkout. The wait test points
// HEAVY_LOCK_PATH and HEAVY_SLOTS_DIR at a temp folder, so it never holds a real heavy lock; every
// child it starts has a time limit, so a wait that never ends fails the test instead of hanging it.
import assert from "node:assert/strict";
import { type ChildProcess, spawn, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, afterEach, before, describe, it } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

import { recordUnitOwner } from "./heavy-lock.mjs";
import { readUnitBaseline, unitBaselinePath } from "./unit-baseline.ts";

const HERE = dirname(fileURLToPath(import.meta.url));
const HEAVY_LOCK = pathToFileURL(join(HERE, "heavy-lock.mjs")).href;
const UNIT_BASELINE = pathToFileURL(join(HERE, "unit-baseline.ts")).href;
const HAS_FLOCK = !spawnSync("flock", ["--version"], { stdio: "ignore" }).error;
const BASELINE = join("tmp", "state", "verify-baseline.json");

// Takes the heavy lock exclusive (as a running baseline does), prints `held`, and when its stdin
// closes writes argv[3] to the file argv[2] before it lets the lock go.
const HOLDER = `import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { holdHeavyLock } from ${JSON.stringify(HEAVY_LOCK)};
await holdHeavyLock(process.cwd());
console.log("held");
await new Promise((r) => process.stdin.on("end", r).resume());
mkdirSync(dirname(process.argv[2]), { recursive: true });
writeFileSync(process.argv[2], process.argv[3]);
`;

// What verify.ts does in a scoped run: the heavy lock shared, then the baseline.
const PROBE = `import { holdHeavyLock } from ${JSON.stringify(HEAVY_LOCK)};
import { readUnitBaseline } from ${JSON.stringify(UNIT_BASELINE)};
await holdHeavyLock(process.cwd(), { shared: true });
console.log(readUnitBaseline(process.cwd()).text ?? "no baseline");
`;

describe("unit baseline", () => {
  let repo = "";
  let unit = "";
  let fork = "";
  const git = (cwd: string, ...args: string[]): string => {
    const run = spawnSync("git", ["-c", "user.name=test", "-c", "user.email=test@example.com", "-c", "commit.gpgsign=false", ...args], { cwd, encoding: "utf8" });
    assert.equal(run.status, 0, `git ${args.join(" ")}: ${run.stderr}`);
    return run.stdout.trim();
  };
  const baselineText = (head: string, key: string): string => `${JSON.stringify({ saved: "2026-01-01", fast: false, keys: [key], head })}\n`;
  const writeBaseline = (root: string, text: string): void => {
    mkdirSync(join(root, "tmp", "state"), { recursive: true });
    writeFileSync(join(root, BASELINE), text);
  };

  before(() => {
    repo = realpathSync(mkdtempSync(join(tmpdir(), "unit-baseline-")));
    git(repo, "init", "--quiet", "-b", "main");
    git(repo, "commit", "--quiet", "--allow-empty", "-m", "init");
    fork = git(repo, "rev-parse", "HEAD");
    unit = join(repo, "tmp", "worktrees", "U1");
    git(repo, "worktree", "add", "--quiet", "-b", "unit/U1", unit);
    recordUnitOwner(unit, repo);
    mkdirSync(join(unit, "tmp", "state"), { recursive: true });
    writeFileSync(join(unit, "tmp", "state", "unit-fork.json"), `${JSON.stringify({ head: fork })}\n`);
    // The worker's commit: the unit's HEAD is no longer the fork.
    git(unit, "commit", "--quiet", "--allow-empty", "-m", "work");
  });
  afterEach(() => {
    for (const root of [repo, unit]) rmSync(join(root, BASELINE), { force: true });
  });
  after(() => rmSync(repo, { recursive: true, force: true }));

  it("a unit with no baseline of its own reads its parent's", () => {
    const text = baselineText(fork, "parent");
    writeBaseline(repo, text);
    assert.equal(unitBaselinePath(unit), join(repo, BASELINE));
    const read = readUnitBaseline(unit);
    assert.equal(read.path, join(repo, BASELINE));
    assert.equal(read.text, text);
    assert.equal(read.warning, null);
  });

  it("the unit's own baseline wins over its parent's", () => {
    writeBaseline(repo, baselineText(fork, "parent"));
    const own = baselineText(fork, "own");
    writeBaseline(unit, own);
    assert.equal(unitBaselinePath(unit), join(unit, BASELINE));
    assert.equal(readUnitBaseline(unit).text, own);
  });

  it("a checkout that is not a unit reads its own path, even with no file there", () => {
    assert.equal(unitBaselinePath(repo), join(repo, BASELINE));
    assert.deepEqual(readUnitBaseline(repo), { path: join(repo, BASELINE), text: null, warning: null });
  });

  it("warns when the parent's baseline is not from the fork, and not when it is", () => {
    const other = "0123456789abcdef0123456789abcdef01234567";
    writeBaseline(repo, baselineText(other, "parent"));
    assert.equal(readUnitBaseline(unit).warning, `baseline from ${other.slice(0, 12)}, the unit forked from ${fork.slice(0, 12)}`);
    // Outside a unit nothing changes: no warning.
    assert.equal(readUnitBaseline(repo).warning, null);
    writeBaseline(repo, baselineText(fork, "parent"));
    assert.equal(readUnitBaseline(unit).warning, null);
  });

  it("warns that the parent checkout reruns a baseline with no head", () => {
    writeBaseline(repo, JSON.stringify({ result: "parent" }));
    assert.equal(readUnitBaseline(unit).warning, "baseline has no head: the parent checkout runs verify -- --baseline --reuse");
  });

  describe("while the parent's baseline runs", { skip: HAS_FLOCK ? false : "no flock on this system" }, () => {
    let dir = "";
    const started: ChildProcess[] = [];
    /** Runs `node <args>` in `cwd` on the temp lock and slots, killed after 60 s. */
    const run = (args: string[], cwd: string) => {
      const child = spawn(process.execPath, args, {
        cwd,
        stdio: ["pipe", "pipe", "pipe"],
        timeout: 60_000,
        env: {
          ...process.env,
          HEAVY_LOCK_HELD: "",
          HEAVY_CHECKOUT_HELD: "",
          HEAVY_LOCK_PATH: join(dir, "heavy.lock"),
          HEAVY_SLOTS: "",
          HEAVY_SLOTS_DIR: join(dir, "slots"),
          HEAVY_RUN_LOG: "",
          HEAVY_SLOT_POLL_MS: "50",
        },
      });
      started.push(child);
      let out = "";
      let err = "";
      let finished = false;
      child.stdout?.on("data", (d) => (out += d));
      child.stderr?.on("data", (d) => (err += d));
      child.stdin?.on("error", () => {}); // a killed child's pipe
      const done = new Promise<number | null>((resolve) =>
        child.on("close", (code) => {
          finished = true;
          resolve(code);
        }),
      );
      return { out: () => out, err: () => err, finished: () => finished, release: () => child.stdin?.end(), done };
    };
    const until = async (test: () => boolean, what: string): Promise<void> => {
      const end = Date.now() + 30_000;
      while (!test()) {
        if (Date.now() > end) throw new Error(`timed out waiting for ${what}`);
        await new Promise((r) => setTimeout(r, 25));
      }
    };

    before(() => {
      dir = mkdtempSync(join(tmpdir(), "unit-baseline-lock-"));
      writeFileSync(join(dir, "holder.mjs"), HOLDER);
      writeFileSync(join(dir, "probe.mjs"), PROBE);
    });
    afterEach(async () => {
      const left = started.splice(0);
      for (const child of left) {
        child.stdin?.end();
        if (child.exitCode === null && child.signalCode === null) child.kill("SIGTERM");
      }
    });
    after(() => rmSync(dir, { recursive: true, force: true }));

    it("a scoped read in the unit waits for the parent's baseline and reads the finished file", async () => {
      const text = baselineText(fork, "finished");
      const holder = run([join(dir, "holder.mjs"), join(repo, BASELINE), text], repo);
      await until(() => holder.out().includes("held") || holder.finished(), "the holder");
      assert.match(holder.out(), /held/, holder.err());
      const probe = run(["--import", import.meta.resolve("tsx"), join(dir, "probe.mjs")], unit);
      await until(() => /waiting/.test(probe.err()) || probe.finished(), "the probe to wait");
      assert.equal(probe.out(), "", "the probe read before the baseline ended");
      assert.equal(probe.finished(), false);
      holder.release();
      assert.equal(await holder.done, 0);
      assert.equal(await probe.done, 0, probe.err());
      assert.equal(probe.out(), text + "\n");
    });
  });
});
