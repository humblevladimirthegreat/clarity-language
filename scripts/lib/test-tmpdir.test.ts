import assert from "node:assert/strict";
import { existsSync, lstatSync, mkdirSync, mkdtempSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, describe, it } from "node:test";

import { makeRunTmp, RUN_TMP_PREFIX, sweepRunTmps } from "./test-tmpdir.ts";

describe("test run temp folders", () => {
  const base = mkdtempSync(join(tmpdir(), "test-tmpdir-"));
  after(() => rmSync(base, { recursive: true, force: true }));
  const tsx = `tsx-${process.geteuid?.()}`;

  it("makes a run folder that links to the shared tsx cache, and removing it keeps the cache", () => {
    const dir = makeRunTmp(base);
    writeFileSync(join(base, tsx, "entry"), "x");
    assert.ok(lstatSync(join(dir, tsx)).isSymbolicLink());
    assert.ok(existsSync(join(dir, tsx, "entry")));
    rmSync(dir, { recursive: true, force: true });
    assert.ok(existsSync(join(base, tsx, "entry")));
  });

  it("a run folder made inside a run folder links to the real cache", () => {
    const outer = makeRunTmp(base);
    const inner = makeRunTmp(outer);
    assert.ok(existsSync(join(inner, tsx, "entry")));
  });

  it("sweeps the folders of runs that are gone or a day old, and keeps a live run's", () => {
    const now = Date.now();
    const live = makeRunTmp(base);
    const gone = join(base, `${RUN_TMP_PREFIX}999999999-abc`);
    const old = join(base, `${RUN_TMP_PREFIX}${process.pid}-old`);
    mkdirSync(gone);
    mkdirSync(old);
    const dayAgo = new Date(now - 25 * 60 * 60 * 1000);
    utimesSync(old, dayAgo, dayAgo);
    const removed = sweepRunTmps(base, now);
    assert.ok(existsSync(live));
    assert.ok(!existsSync(gone) && !existsSync(old));
    assert.ok(removed.includes(`${RUN_TMP_PREFIX}999999999-abc`));
    assert.ok(existsSync(join(base, tsx)));
  });
});
