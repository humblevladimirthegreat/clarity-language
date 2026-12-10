import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";

import { checkoutLabel, checkoutMemory } from "./machine-load-checkouts.ts";
import { takeSample } from "./machine-load.ts";

describe("checkoutLabel", () => {
  it("names the main checkout, a run worktree and a unit worktree, and nothing outside the clone", () => {
    assert.equal(checkoutLabel("/repo", "/repo"), "main");
    assert.equal(checkoutLabel("/repo/tmp/scratch", "/repo"), "main");
    assert.equal(checkoutLabel("/repo/.claude/worktrees/story/src", "/repo"), "run/story");
    assert.equal(checkoutLabel("/repo/tmp/worktrees/story.U1", "/repo"), "unit/story.U1");
    assert.equal(checkoutLabel("/repo/tmp/worktrees", "/repo"), "main");
    assert.equal(checkoutLabel("/repo2/src", "/repo"), null);
    assert.equal(checkoutLabel("/home/me", "/repo"), null);
  });
});

describe("checkoutMemory", () => {
  let dir = "";
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "machine-load-checkouts-"));
  });
  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  /** A fixture process: its cwd link and, when given, `smaps_rollup` Pss or `status` VmRSS. */
  function proc(pid: string, cwd: string | null, mem: { pss?: number; rss?: number }): void {
    const pidDir = join(dir, "proc", pid);
    mkdirSync(pidDir, { recursive: true });
    if (cwd !== null) symlinkSync(cwd, join(pidDir, "cwd"));
    if (mem.pss !== undefined) writeFileSync(join(pidDir, "smaps_rollup"), `Rss:   ${(mem.pss * 2).toString()} kB\nPss:   ${mem.pss} kB\n`);
    if (mem.rss !== undefined) writeFileSync(join(pidDir, "status"), `Name: node\nVmRSS:   ${mem.rss} kB\n`);
  }

  it("sums each checkout's processes, counts units with a process, and skips the rest", () => {
    const root = join(dir, "repo");
    mkdirSync(root);
    proc("1", root, { pss: 100 });
    proc("2", join(root, "tmp/worktrees/r.U1"), { pss: 200 });
    proc("3", join(root, "tmp/worktrees/r.U1/src"), { rss: 50 });
    proc("4", join(root, "tmp/worktrees/r.U2"), { pss: 300 });
    proc("5", join(root, ".claude/worktrees/r"), { pss: 400 });
    proc("6", "/elsewhere", { pss: 999 });
    proc("7", null, { pss: 999 });
    proc("8", join(root, "tmp/worktrees/r.U3"), {});
    writeFileSync(join(dir, "proc", "meminfo"), "MemTotal: 1 kB\n");
    assert.deepEqual(checkoutMemory(join(dir, "proc"), root), {
      units: 2,
      checkoutKb: { main: 100, "run/r": 400, "unit/r.U1": 250, "unit/r.U2": 300 },
    });
  });

  it("gives nothing when the proc folder is missing", () => {
    assert.deepEqual(checkoutMemory(join(dir, "none"), dir), { units: 0, checkoutKb: {} });
  });

  it("takeSample adds the fields before overload only when given a main checkout", () => {
    const root = join(dir, "repo");
    mkdirSync(root);
    proc("1", join(root, "tmp/worktrees/U1"), { pss: 10 });
    const procDir = join(dir, "proc");
    const now = new Date("2026-12-07T10:00:00Z");
    const without = takeSample({ procDir, now }).sample;
    assert.equal("units" in without, false);
    const withRoot = takeSample({ procDir, mainRoot: root, now }).sample;
    assert.equal(withRoot.units, 1);
    assert.deepEqual(withRoot.checkoutKb, { "unit/U1": 10 });
    assert.deepEqual(Object.keys(withRoot).slice(-3), ["units", "checkoutKb", "overload"]);
  });
});
