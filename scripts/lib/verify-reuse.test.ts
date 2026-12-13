import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";

import { LINT_JOBS } from "./changed-scope.ts";
import { replay } from "./git-replay.ts";
import { SCENES } from "./git-scenes/verify-reuse.ts";
import { EPICS_DIR, IDEAS_DIR, PLANS_ACTIVE_DIR, PLANS_ROOT, STORIES_DIR } from "./plan-paths.ts";
import { READER_JOBS, readerPaths, reusedBaseline, reusedKeys, reuseDecision, SINCE_REUSE_REL, sinceReuse, unkeyedFailure, type LastFull } from "./verify-reuse.ts";

const record: LastFull = { saved: "2026-12-01T00:00:00.000Z", head: "0123456789abcdef0123456789abcdef01234567", keys: ["tsc | x"] };

describe("reuseDecision", () => {
  it("reuses when only the backlog and plans changed", () => {
    assert.deepEqual(reuseDecision(record, [`${PLANS_ACTIVE_DIR}/plan.md`, `${IDEAS_DIR}/x.md`], [`${PLANS_ACTIVE_DIR}/y.md`, `${EPICS_DIR}/e.md`]), { reuse: true });
  });

  it("reuses when only docs/plans/ changed", () => {
    assert.deepEqual(reuseDecision(record, [`${PLANS_ROOT}active/plan.md`], [`${PLANS_ROOT}run-state/plan/notes.md`]), { reuse: true });
  });

  it("reuses when only tmp/ changed", () => {
    assert.deepEqual(reuseDecision(record, ["tmp/state/notes.json"], ["tmp/scratch/probe.ts"]), { reuse: true });
  });

  it("refuses when a docs/meta/ path changed, naming it", () => {
    const decision = reuseDecision(record, [`${PLANS_ACTIVE_DIR}/plan.md`, "docs/meta/interpreter.md"], []);
    assert.equal(decision.reuse, false);
    assert.match(!decision.reuse ? decision.reason : "", /docs\/meta\/interpreter\.md changed since 0123456789ab/);
  });

  it("refuses when several paths changed, counting the rest", () => {
    const decision = reuseDecision(record, ["docs/meta/interpreter.md", `${PLANS_ACTIVE_DIR}/plan.md`, "src/parser.ts", "scripts/verify.ts"], []);
    assert.equal(decision.reuse, false);
    assert.equal(!decision.reuse ? decision.reason : "", "docs/meta/interpreter.md and 2 more paths changed since 0123456789ab");
  });

  it("refuses when a src/ path is dirty", () => {
    const decision = reuseDecision(record, [], ["src/parser.ts"]);
    assert.equal(decision.reuse, false);
    assert.match(!decision.reuse ? decision.reason : "", /src\/parser\.ts has uncommitted changes/);
  });

  it("refuses when several paths are dirty, counting the rest", () => {
    const decision = reuseDecision(record, [], ["src/parser.ts", "tmp/scratch/probe.ts", "src/lexer.ts"]);
    assert.equal(decision.reuse, false);
    assert.equal(!decision.reuse ? decision.reason : "", "src/parser.ts and 1 more paths have uncommitted changes");
  });

  it("refuses with no record", () => {
    const decision = reuseDecision(undefined, [], []);
    assert.equal(decision.reuse, false);
    assert.match(!decision.reuse ? decision.reason : "", /no record/);
  });

  it("refuses when the recorded commit no longer exists", () => {
    const decision = reuseDecision(record, null, []);
    assert.equal(decision.reuse, false);
    assert.match(!decision.reuse ? decision.reason : "", /no longer exists/);
  });
});

describe("READER_JOBS", () => {
  it("names lint jobs build.mjs runs, under their build labels", () => {
    for (const job of READER_JOBS) assert.ok(LINT_JOBS.some((j) => j.label === job), job);
  });
});

describe("readerPaths", () => {
  it("keeps the backlog and plan paths, sorted and once each, and drops tmp/", () => {
    const story = `${STORIES_DIR}/s.md`;
    assert.deepEqual(readerPaths(["tmp/state/x.json", story, `${PLANS_ACTIVE_DIR}/p.md`, story]), [`${PLANS_ACTIVE_DIR}/p.md`, story].sort());
  });
});

describe("reusedKeys", () => {
  it("takes the reader jobs' keys from the rerun and keeps the record's other keys", () => {
    const old = ["tsc | src/a.ts | x", "lint anchors | docs/backlog/stories/s.md | gone", "lint meta docs | a.md | old", "test | t | y"];
    const rerun = ["lint anchors | docs/backlog/stories/s.md | broken link", "test | u | z"];
    assert.deepEqual(reusedKeys(old, rerun), ["tsc | src/a.ts | x", "test | t | y", "lint anchors | docs/backlog/stories/s.md | broken link", "test | u | z"]);
  });

  it("keeps a key once when the record and the rerun both hold it", () => {
    assert.deepEqual(reusedKeys(["test | t | y"], ["test | t | y"]), ["test | t | y"]);
  });
});

describe("unkeyedFailure", () => {
  it("is true only of a job's catch-all key", () => {
    assert.equal(unkeyedFailure("lint anchors | (failed) | Error: boom"), true);
    assert.equal(unkeyedFailure("lint anchors | docs/x.md | broken link"), false);
  });
});

describe("sinceReuse", () => {
  it("reads the word of a reuse judged at the commit asked about, and none for another commit or none written", () => {
    const root = mkdtempSync(join(tmpdir(), "since-reuse-"));
    try {
      assert.equal(sinceReuse(root, "abc"), null);
      mkdirSync(dirname(join(root, SINCE_REUSE_REL)), { recursive: true });
      writeFileSync(join(root, SINCE_REUSE_REL), JSON.stringify({ head: "abc", reusedFrom: "def", testKeys: 0 }));
      assert.deepEqual(sinceReuse(root, "abc"), { head: "abc", reusedFrom: "def", testKeys: 0 });
      assert.equal(sinceReuse(root, "other"), null);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});

describe("the shared store of full runs", () => {
  const { result: r } = replay(SCENES, "store");
  const lsTree = (rev: string) => [`ls-tree ${rev}:`, `ls-tree ${rev}:docs/`];

  it("files a full run under its inputs key beside verify-last-full.json, naming the checkout", () => {
    assert.deepEqual(r.files, {
      calls: [...lsTree(r.h1), "rev-parse --git-common-dir"],
      own: true,
      key: r.files.key,
      filed: [`${r.files.key}.json`],
      shared: { head: r.h1, keys: ["tsc | x"], checkout: "/work/other" },
    });
  });

  it("files nothing for a crash, or for a tracked change outside REUSABLE_ROOTS, and removes the checkout's record", () => {
    assert.deepEqual(r.fileNothing, { calls: [], afterCrash: false, afterDirty: false });
  });

  it("files nothing outside git", () => {
    assert.deepEqual(replay(SCENES, "noRepo").result, { calls: ["ls-tree HEAD:"], own: true, filed: [] });
  });

  it("keeps the newest 20 records", () => {
    assert.deepEqual(r.keeps, [`${r.files.key}.json`, ...Array.from({ length: 19 }, (_, i) => `old${i + 1}.json`)].sort());
  });

  it("finds no record for a commit that differs outside REUSABLE_ROOTS, and gives the own record's reason", () => {
    assert.deepEqual(r.noRecord, { pick: { reason: "no record of a full run" }, calls: [...lsTree(r.h3), "rev-parse --git-common-dir"] });
  });

  it("with --snapshot (no dirty paths judged), a tracked edit in the checkout does not block a reuse", () => {
    assert.deepEqual(r.dirtyPick, { reason: "src/a.ts has uncommitted changes" });
    assert.deepEqual("reason" in r.snapshotPick ? r.snapshotPick : { from: r.snapshotPick.from, changed: r.snapshotPick.changed }, { from: "own", changed: [] });
  });

  it("changedBetween: null when the commit is gone, the paths git diff names, and a throw when the diff fails", () => {
    assert.deepEqual(r.between, {
      gone: null,
      paths: ["a b.md", "src/a.ts"],
      calls: ["cat-file -e gone^{commit}", `cat-file -e ${r.h2}^{commit}`, `diff --name-only -z ${r.h2} ${r.h3}`],
      failed: r.between.failed,
    });
    assert.match(r.between.failed, new RegExp(`^git diff ${r.h2} nosuch failed in /`));
  });

  it("with no own record, reuses the shared store's record for HEAD's inputs key, and the baseline's head is HEAD", () => {
    const { pick, storeInGit } = r.reuse;
    assert.ok(!("reason" in pick) && pick.from === "shared" && pick.record.head === r.h1);
    if ("reason" in pick) return;
    assert.ok(storeInGit, "the store is in the repository's common git directory");
    assert.deepEqual(readerPaths(pick.changed), [`${PLANS_ACTIVE_DIR}/p.md`, `${STORIES_DIR}/s.md`].sort());
    assert.deepEqual(reusedBaseline(pick.record, r.h2, []), { keys: ["tsc | x"], head: r.h2, reusedFrom: r.h1 });
  });
});
