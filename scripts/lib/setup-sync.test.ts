import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";

import { lockDrift } from "./lock-drift.ts";
import { parseProjectSettings } from "./project-settings.ts";
import { realSetup, type Setup, setupDue, setupLog, type SyncIo, syncCheckout } from "./setup-sync.ts";

type Entry = { version: string; resolved: string; integrity: string; optional?: boolean };

/** A lockfile entry for package `name` at `version`. */
function entry(name: string, version: string, optional = false): Entry {
  return { version, resolved: `https://registry.npmjs.org/${name}/-/${name}-${version}.tgz`, integrity: `sha512-${name}${version}`, ...(optional ? { optional } : {}) };
}

/** The lockfile's `packages`: the root entry, then each package under `node_modules/`. */
function packages(entries: Record<string, Entry>): Record<string, unknown> {
  const out: Record<string, unknown> = { "": { name: "app", version: "1.0.0" } };
  for (const [name, e] of Object.entries(entries)) out[`node_modules/${name}`] = e;
  return out;
}

/** Writes `<checkout>/package-lock.json` with `entries`. */
function writeLock(checkout: string, entries: Record<string, Entry>): void {
  writeFileSync(join(checkout, "package-lock.json"), JSON.stringify({ name: "app", lockfileVersion: 3, packages: packages(entries) }));
}

/** Installs `entries` into the node_modules directory `dir`: a folder for each, and the hidden lockfile (no root entry, as npm writes it). */
function installed(dir: string, entries: Record<string, Entry>): void {
  for (const name of Object.keys(entries)) mkdirSync(join(dir, name), { recursive: true });
  const all = packages(entries);
  delete all[""];
  writeFileSync(join(dir, ".package-lock.json"), JSON.stringify({ name: "app", lockfileVersion: 3, packages: all }));
}

const BASE = { a: entry("a", "1.0.0"), b: entry("b", "2.0.0"), "@s/c": entry("c", "3.0.0") };

describe("lockDrift", () => {
  let dir: string;
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "nm-sync-"));
  });
  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  it("is in step with no package-lock.json", () => {
    assert.deepEqual(lockDrift(dir), { stale: false, changed: [], missing: [] });
  });

  it("is stale when the hidden lockfile is missing, and names it and the packages with no folder", () => {
    writeLock(dir, BASE);
    mkdirSync(join(dir, "node_modules"));
    assert.deepEqual(lockDrift(dir), { stale: true, changed: ["node_modules/.package-lock.json"], missing: ["a", "b", "@s/c"] });
    rmSync(join(dir, "node_modules"), { recursive: true });
    assert.deepEqual(lockDrift(dir), { stale: true, changed: ["node_modules/.package-lock.json"], missing: ["a", "b", "@s/c"] });
  });

  it("is stale on an added package, a changed version or a changed integrity, in lockfile order", () => {
    installed(join(dir, "node_modules"), BASE);
    writeLock(dir, { ...BASE, d: entry("d", "4.0.0") });
    assert.deepEqual(lockDrift(dir), { stale: true, changed: ["d"], missing: ["d"] });
    writeLock(dir, { ...BASE, b: entry("b", "2.0.1") });
    assert.deepEqual(lockDrift(dir), { stale: true, changed: ["b"], missing: [] });
    writeLock(dir, { ...BASE, a: { ...BASE.a, integrity: "sha512-other" }, "@s/c": { ...BASE["@s/c"], resolved: "https://elsewhere/c.tgz" } });
    assert.deepEqual(lockDrift(dir), { stale: true, changed: ["a", "@s/c"], missing: [] });
  });

  it("is in step when only optional entries are missing", () => {
    installed(join(dir, "node_modules"), BASE);
    writeLock(dir, { ...BASE, fsevents: entry("fsevents", "2.3.3", true) });
    assert.deepEqual(lockDrift(dir), { stale: false, changed: [], missing: [] });
  });

  it("reads the hidden lockfile through a symlinked node_modules", () => {
    const target = join(dir, "main", "node_modules");
    installed(target, BASE);
    const wt = join(dir, "wt");
    mkdirSync(wt);
    symlinkSync(target, join(wt, "node_modules"));
    writeLock(wt, BASE);
    assert.deepEqual(lockDrift(wt), { stale: false, changed: [], missing: [] });
    writeLock(wt, { ...BASE, b: entry("b", "2.0.1") });
    assert.deepEqual(lockDrift(wt), { stale: true, changed: ["b"], missing: [] });
  });

  it("is stale on a listed package with no folder, a scoped or a nested one too, and names it", () => {
    const modules = join(dir, "node_modules");
    const entries = { ...BASE, "a/node_modules/n": entry("n", "5.0.0") };
    installed(modules, entries);
    writeLock(dir, entries);
    assert.deepEqual(lockDrift(dir), { stale: false, changed: [], missing: [] });
    rmSync(join(modules, "b"), { recursive: true });
    assert.deepEqual(lockDrift(dir), { stale: true, changed: ["b"], missing: ["b"] });
    rmSync(join(modules, "@s/c"), { recursive: true });
    rmSync(join(modules, "a/node_modules/n"), { recursive: true });
    assert.deepEqual(lockDrift(dir), { stale: true, changed: ["b", "@s/c", "n"], missing: ["b", "@s/c", "n"] });
  });

  it("is stale on an optional package npm's record lists that has no folder", () => {
    const entries = { ...BASE, fsevents: entry("fsevents", "2.3.3", true) };
    installed(join(dir, "node_modules"), entries);
    writeLock(dir, entries);
    rmSync(join(dir, "node_modules", "fsevents"), { recursive: true });
    assert.deepEqual(lockDrift(dir), { stale: true, changed: ["fsevents"], missing: ["fsevents"] });
  });

  it("looks for the folders through a symlinked node_modules", () => {
    const target = join(dir, "main", "node_modules");
    installed(target, BASE);
    const wt = join(dir, "wt");
    mkdirSync(wt);
    symlinkSync(target, join(wt, "node_modules"));
    writeLock(wt, BASE);
    rmSync(join(target, "@s/c"), { recursive: true });
    assert.deepEqual(lockDrift(wt), { stale: true, changed: ["@s/c"], missing: ["@s/c"] });
  });
});

/** The settings' setup of `command`, `inputs` and `installs`, as the settings file would hold it. */
function setupOf(setup: { command: string[]; inputs?: string[]; installs?: string }): Setup {
  return parseProjectSettings(JSON.stringify({ version: 1, name: "p", checks: { setup, full: { command: ["check"] } } })).checks.setup!;
}

describe("a setup that npm keeps the record of", () => {
  const SETUP = setupOf({ command: ["npm", "ci"], inputs: ["package-lock.json"], installs: "node_modules" });
  let dir: string;
  let main: string;
  let wt: string;
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "nm-sync-"));
    main = join(dir, "main");
    wt = join(dir, "wt");
    installed(join(main, "node_modules"), BASE);
    writeLock(main, BASE);
    writeFileSync(join(main, "node_modules", "kept.txt"), "kept");
    mkdirSync(wt);
    symlinkSync(join(main, "node_modules"), join(wt, "node_modules"));
  });
  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  /** A fake io: records log lines and setups, with a clock that moves 42 s per reading. */
  function fake(ok = true) {
    const lines: string[] = [];
    const calls: { checkout: string; log: string; linkGone: boolean }[] = [];
    let t = 0;
    const io: SyncIo = {
      log: (line) => lines.push(line),
      project: () => ({ checks: { setup: SETUP } as ReturnType<SyncIo["project"]>["checks"] }),
      setup: async (_setup, checkout, log) => {
        calls.push({ checkout, log, linkGone: !existsSync(join(checkout, "node_modules")) });
        return ok;
      },
      millis: () => (t += 42_000),
    };
    return { io, lines, calls };
  }

  it("runs nothing and logs nothing when in step", async () => {
    writeLock(wt, BASE);
    const { io, lines, calls } = fake();
    assert.deepEqual(await syncCheckout(io, "run-queue: s", wt, setupLog(main, "s")), { ok: true, ran: false });
    assert.deepEqual([lines, calls], [[], []]);
  });

  it("unlinks a stale link, leaves its target alone, runs the setup and logs the line and the time", async () => {
    writeLock(wt, { ...BASE, b: entry("b", "2.0.1") });
    const before = readFileSync(join(main, "node_modules", ".package-lock.json"), "utf8");
    const { io, lines, calls } = fake();
    const log = setupLog(main, "s");
    assert.deepEqual(await syncCheckout(io, "run-queue: s", wt, log), { ok: true, ran: true });
    assert.deepEqual(calls, [{ checkout: wt, log, linkGone: true }]);
    assert.equal(existsSync(join(wt, "node_modules")), false);
    assert.equal(readFileSync(join(main, "node_modules", ".package-lock.json"), "utf8"), before);
    assert.equal(readFileSync(join(main, "node_modules", "kept.txt"), "utf8"), "kept");
    assert.deepEqual(lines, [`run-queue: s node_modules out of step with package-lock.json (b); running npm ci in ${wt}`, `run-queue: s npm ci done in ${wt} (42 s)`]);
    assert.equal(log, join(main, "tmp", "logs", "queue", "s-setup.log"));
  });

  it("names the first three packages and counts the rest, and a folder of its own is left to the setup", async () => {
    writeLock(main, { ...BASE, d: entry("d", "1.0.0"), e: entry("e", "1.0.0"), f: entry("f", "1.0.0"), g: entry("g", "1.0.0"), h: entry("h", "1.0.0") });
    const { io, lines, calls } = fake();
    const log = setupLog(main, null);
    await syncCheckout(io, "run-queue:", main, log);
    assert.equal(log, join(main, "tmp", "logs", "queue", "setup.log"));
    assert.deepEqual(calls, [{ checkout: main, log, linkGone: false }]);
    assert.equal(lines[0], `run-queue: node_modules out of step with package-lock.json (d, e, f, +2 more); running npm ci in ${main}`);
  });

  it("returns the reason with the log path when the setup fails", async () => {
    writeLock(wt, { ...BASE, b: entry("b", "2.0.1") });
    const { io, lines } = fake(false);
    const log = setupLog(main, "s");
    assert.deepEqual(await syncCheckout(io, "run-queue: s", wt, log), { ok: false, reason: `npm ci failed in ${wt}; see ${log}` });
    assert.equal(lines.length, 1);
  });
});

describe("a setup of a project that is not Node's", () => {
  let dir: string;
  let main: string;
  let wt: string;
  const lines: string[] = [];
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "setup-sync-"));
    main = join(dir, "main");
    wt = join(dir, "wt");
    // The git folder of each: a main checkout's own, and one that a worktree's `.git` file names.
    mkdirSync(join(main, ".git", "worktrees", "wt"), { recursive: true });
    mkdirSync(wt);
    writeFileSync(join(wt, ".git"), `gitdir: ${join(main, ".git", "worktrees", "wt")}\n`);
    for (const checkout of [main, wt]) writeFileSync(join(checkout, "needs.txt"), "a 1\n");
    lines.length = 0;
  });
  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  /** `syncCheckout` in `checkout`, the setup's command really run: whether it ran, or the reason it failed. */
  async function sync(setup: Setup | undefined, checkout: string): Promise<boolean | string> {
    const io: SyncIo = { log: (line) => lines.push(line), project: () => ({ checks: { setup } as ReturnType<SyncIo["project"]>["checks"] }), setup: realSetup };
    const synced = await syncCheckout(io, "x:", checkout, join(dir, "setup.log"));
    return synced.ok ? synced.ran : synced.reason;
  }

  it("is judged by the inputs of the setup that filled the folder, through a link to it", async () => {
    const env = setupOf({ command: ["sh", "-c", "mkdir -p env && cat needs.txt >> env/has.txt"], inputs: ["needs.txt"], installs: "env" });
    assert.equal(setupDue(main, env), "has no env");
    assert.deepEqual([await sync(env, main), await sync(env, main)], [true, false]);
    symlinkSync(join(main, "env"), join(wt, "env"));
    assert.equal(await sync(env, wt), false, "the main checkout's folder serves the same inputs");
    writeFileSync(join(wt, "needs.txt"), "a 2\n");
    assert.equal(setupDue(wt, env), "changed since its setup (needs.txt)");
    assert.equal(await sync(env, wt), true);
    assert.deepEqual([main, wt].map((checkout) => readFileSync(join(checkout, "env", "has.txt"), "utf8")), ["a 1\n", "a 2\n"], "each checkout has its own");
    rmSync(join(main, "env"), { recursive: true });
    assert.equal(await sync(env, main), true, "a folder that went is filled again");
  });

  it("runs once in each checkout when it names no folder, and again when an input changes or goes", async () => {
    const mark = setupOf({ command: ["sh", "-c", "echo ran >> made.txt"], inputs: ["needs.txt"] });
    assert.deepEqual([await sync(mark, main), await sync(mark, main), await sync(mark, wt)], [true, false, true]);
    assert.equal(lines[0], `x: has no record of a setup; running sh -c 'echo ran >> made.txt' in ${main}`);
    rmSync(join(wt, "needs.txt"));
    assert.deepEqual([await sync(mark, wt), await sync(mark, wt)], [true, false]);
  });

  it("fails when the setup does, and when it leaves no folder that it should have filled, leaving no record", async () => {
    const red = setupOf({ command: ["sh", "-c", "exit 3"], inputs: ["needs.txt"] });
    const empty = setupOf({ command: ["true"], inputs: ["needs.txt"], installs: "env" });
    assert.equal(await sync(red, main), `sh -c 'exit 3' failed in ${main}; see ${join(dir, "setup.log")}`);
    assert.equal(setupDue(main, red), "has no record of a setup");
    assert.equal(await sync(empty, main), `true passed in ${main} and left no env, which the settings say it fills; see ${join(dir, "setup.log")}`);
  });

  it("is nothing when the settings name none", async () => {
    assert.deepEqual([await sync(undefined, wt), lines], [false, []]);
  });
});
