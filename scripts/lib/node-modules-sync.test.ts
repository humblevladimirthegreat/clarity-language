import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";

import { lockDrift } from "./lock-drift.ts";
import { npmCiLog, type SyncIo, syncCheckout } from "./node-modules-sync.ts";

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

describe("syncCheckout", () => {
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

  /** A fake io: records log lines and `npmCi` calls, with a clock that moves 42 s per reading. */
  function fake(ok = true) {
    const lines: string[] = [];
    const calls: { checkout: string; log: string; linkGone: boolean }[] = [];
    let t = 0;
    const io: SyncIo = {
      log: (line) => lines.push(line),
      npmCi: async (checkout, log) => {
        calls.push({ checkout, log, linkGone: !existsSync(join(checkout, "node_modules")) });
        return ok;
      },
      now: () => (t += 42_000),
    };
    return { io, lines, calls };
  }

  it("runs nothing and logs nothing when in step", async () => {
    writeLock(wt, BASE);
    const { io, lines, calls } = fake();
    assert.deepEqual(await syncCheckout(io, "s", wt, npmCiLog(main, "s")), { ok: true, ran: false });
    assert.deepEqual([lines, calls], [[], []]);
  });

  it("unlinks a stale link, leaves its target alone, runs npm ci and logs the line and the time", async () => {
    writeLock(wt, { ...BASE, b: entry("b", "2.0.1") });
    const before = readFileSync(join(main, "node_modules", ".package-lock.json"), "utf8");
    const { io, lines, calls } = fake();
    const log = npmCiLog(main, "s");
    assert.deepEqual(await syncCheckout(io, "s", wt, log), { ok: true, ran: true });
    assert.deepEqual(calls, [{ checkout: wt, log, linkGone: true }]);
    assert.equal(existsSync(join(wt, "node_modules")), false);
    assert.equal(readFileSync(join(main, "node_modules", ".package-lock.json"), "utf8"), before);
    assert.equal(readFileSync(join(main, "node_modules", "kept.txt"), "utf8"), "kept");
    assert.deepEqual(lines, [`run-queue: s node_modules out of step with package-lock.json (b); running npm ci in ${wt}`, `run-queue: s npm ci done in ${wt} (42 s)`]);
    assert.equal(log, join(main, "tmp", "logs", "queue", "s-npm-ci.log"));
  });

  it("names the first three packages and counts the rest, with no id for the main checkout", async () => {
    writeLock(main, { ...BASE, d: entry("d", "1.0.0"), e: entry("e", "1.0.0"), f: entry("f", "1.0.0"), g: entry("g", "1.0.0"), h: entry("h", "1.0.0") });
    const { io, lines, calls } = fake();
    const log = npmCiLog(main, null);
    assert.deepEqual(await syncCheckout(io, null, main, log), { ok: true, ran: true });
    assert.equal(log, join(main, "tmp", "logs", "queue", "npm-ci.log"));
    assert.deepEqual(calls, [{ checkout: main, log, linkGone: false }]);
    assert.deepEqual(lines, [`run-queue: node_modules out of step with package-lock.json (d, e, f, +2 more); running npm ci in ${main}`, `run-queue: npm ci done in ${main} (42 s)`]);
  });

  it("returns the reason with the log path when npm ci fails", async () => {
    writeLock(wt, { ...BASE, b: entry("b", "2.0.1") });
    const { io, lines } = fake(false);
    const log = npmCiLog(main, "s");
    assert.deepEqual(await syncCheckout(io, "s", wt, log), { ok: false, reason: `npm ci failed in ${wt} (package.json and package-lock.json may disagree); see ${log}` });
    assert.deepEqual(lines, [`run-queue: s node_modules out of step with package-lock.json (b); running npm ci in ${wt}`]);
  });
});
