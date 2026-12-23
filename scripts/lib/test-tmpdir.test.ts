import assert from "node:assert/strict";
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, describe, it } from "node:test";

import { holdRunTmp, makeRunTmp, RUN_TMP_PREFIX, sweepRunTmps, TSX_CACHES } from "./test-tmpdir.ts";

describe("test run temp folders", () => {
  const top = mkdtempSync(join(tmpdir(), "test-tmpdir-"));
  after(() => rmSync(top, { recursive: true, force: true }));
  const tsx = `tsx-${process.geteuid?.()}`;

  /** A temp folder and the named checkouts, each a real folder outside it. */
  function scene(name: string, ...checkouts: string[]): { base: string; roots: string[] } {
    const base = join(top, name, "tmp");
    mkdirSync(base, { recursive: true });
    const roots = checkouts.map((checkout) => join(top, name, checkout));
    for (const root of roots) mkdirSync(root);
    return { base, roots };
  }

  /** The run folder made for `checkout`, and the cache folder it links to. */
  function made(checkout: string, base: string): { dir: string; cache: string } {
    const dir = makeRunTmp(checkout, base);
    assert.ok(dir !== null);
    assert.ok(lstatSync(join(dir, tsx)).isSymbolicLink());
    return { dir, cache: realpathSync(join(dir, tsx)) };
  }

  it("gives two checkouts two cache folders, and one checkout the same one each run", () => {
    const { base, roots } = scene("two", "a", "b");
    const a = made(roots[0]!, base);
    const b = made(roots[1]!, base);
    assert.notEqual(a.cache, b.cache);
    assert.equal(made(roots[0]!, base).cache, a.cache);
    assert.equal(readFileSync(`${a.cache}.path`, "utf8"), realpathSync(roots[0]!));
  });

  it("keeps the cache when the run folder is removed", () => {
    const { base, roots } = scene("keep", "a");
    const { dir, cache } = made(roots[0]!, base);
    writeFileSync(join(dir, tsx, "entry"), "x");
    rmSync(dir, { recursive: true, force: true });
    assert.ok(existsSync(join(cache, "entry")));
  });

  it("points TMPDIR at the run's folder and removes it on exit; a run inside it makes none and leaves it in place", () => {
    const { base, roots } = scene("nested", "a", "b");
    const fake = () => {
      const exits: (() => void)[] = [];
      const env: NodeJS.ProcessEnv = {};
      const once = (_event: string, listener: () => void) => exits.push(listener);
      return { env, exits, proc: { env, pid: process.pid, once } as unknown as Pick<NodeJS.Process, "env" | "pid" | "once"> };
    };
    const outer = fake();
    holdRunTmp(roots[0]!, base, outer.proc);
    const dir = outer.env["TMPDIR"]!;
    assert.ok(dir.startsWith(join(base, RUN_TMP_PREFIX)));

    const before = readdirSync(dir);
    const inner = fake();
    holdRunTmp(roots[1]!, dir, inner.proc);
    assert.equal(makeRunTmp(roots[1]!, dir), null);
    assert.equal(inner.env["TMPDIR"], undefined);
    assert.equal(inner.exits.length, 0);
    assert.deepEqual(readdirSync(dir), before);

    assert.equal(outer.exits.length, 1);
    outer.exits[0]!();
    assert.ok(!existsSync(dir));
  });

  it("sweeps the folders of runs that are gone or a day old, and keeps a live run's", () => {
    const { base, roots } = scene("sweep", "a");
    const now = Date.now();
    const live = made(roots[0]!, base);
    const gone = join(base, `${RUN_TMP_PREFIX}999999999-abc`);
    const old = join(base, `${RUN_TMP_PREFIX}${process.pid}-old`);
    mkdirSync(gone);
    mkdirSync(old);
    const dayAgo = new Date(now - 25 * 60 * 60 * 1000);
    utimesSync(old, dayAgo, dayAgo);
    const removed = sweepRunTmps(base, now);
    assert.ok(existsSync(live.dir) && existsSync(live.cache));
    assert.ok(!existsSync(gone) && !existsSync(old));
    assert.ok(removed.includes(`${RUN_TMP_PREFIX}999999999-abc`));
  });

  it("sweeps the cache of a checkout that is gone, and nothing else", () => {
    const { base, roots } = scene("caches", "a", "b", "c");
    const kept = made(roots[0]!, base).cache;
    const gone = made(roots[1]!, base).cache;
    const half = made(roots[2]!, base).cache;
    writeFileSync(join(gone, "entry"), "x");
    rmSync(roots[1]!, { recursive: true });
    rmSync(roots[2]!, { recursive: true });
    // As another run's write, read halfway, leaves it.
    writeFileSync(`${half}.path`, "");
    const unnamed = join(base, TSX_CACHES, "0123456789ab");
    mkdirSync(unnamed);
    const shared = join(base, tsx);
    mkdirSync(shared);
    writeFileSync(join(base, "0123456789ab.path"), roots[1]!);
    sweepRunTmps(base);
    assert.ok(!existsSync(gone) && !existsSync(`${gone}.path`));
    for (const path of [kept, `${kept}.path`, half, unnamed, shared, join(base, "0123456789ab.path")]) assert.ok(existsSync(path), path);
  });

  it("throws, removing no cache, when a checkout's path fails in another way than ENOENT", () => {
    const { base, roots } = scene("unreadable", "a", "a/b");
    const { cache } = made(roots[1]!, base);
    rmSync(roots[0]!, { recursive: true });
    writeFileSync(roots[0]!, "a file where a folder was");
    assert.throws(() => sweepRunTmps(base), { code: "ENOTDIR" });
    assert.ok(existsSync(cache));
  });
});
