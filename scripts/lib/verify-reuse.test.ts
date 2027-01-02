import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

import { LINT_JOBS } from "./changed-scope.ts";
import { replay } from "./git-replay.ts";
import { SCENES } from "./git-scenes/verify-reuse.ts";
import { EPICS_DIR, IDEAS_DIR, PLANS_ACTIVE_DIR, PLANS_ROOT, STORIES_DIR } from "../../.runner/node_modules/story-runner/src/exports/backlog-paths.ts";
import type { JobRecord } from "./build-job-cache.ts";
import { LAST_FULL_REL, READER_JOBS, readerPaths, recordFullRun, reusedBaseline, reusedKeys, reuseDecision, unkeyedFailure, unlistedReaders, type LastFull } from "./verify-reuse.ts";

const record: LastFull = { saved: "2026-12-01T00:00:00.000Z", head: "0123456789abcdef0123456789abcdef01234567", keys: ["tsc | x"] };

describe("reuseDecision", () => {
  it("reuses when only the backlog, plans or tmp/ changed", () => {
    for (const [changed, dirty] of [
      [[`${PLANS_ACTIVE_DIR}/plan.md`, `${IDEAS_DIR}/x.md`], [`${PLANS_ACTIVE_DIR}/y.md`, `${EPICS_DIR}/e.md`]],
      [[`${PLANS_ROOT}active/plan.md`], [`${PLANS_ROOT}run-state/plan/notes.md`]],
      [["tmp/state/notes.json"], ["tmp/scratch/probe.ts"]],
    ]) assert.deepEqual(reuseDecision(record, changed!, dirty!), { reuse: true });
  });

  it("refuses, naming the first path and counting the rest, or why it has no record to reuse", () => {
    const cases: [Parameters<typeof reuseDecision>, string][] = [
      [[record, [`${PLANS_ACTIVE_DIR}/plan.md`, "docs/meta/interpreter.md"], []], "docs/meta/interpreter.md changed since 0123456789ab"],
      [[record, ["docs/meta/interpreter.md", `${PLANS_ACTIVE_DIR}/plan.md`, "src/parser.ts", "scripts/verify.ts"], []], "docs/meta/interpreter.md and 2 more paths changed since 0123456789ab"],
      [[record, [], ["src/parser.ts"]], "src/parser.ts has uncommitted changes"],
      [[record, [], ["src/parser.ts", "tmp/scratch/probe.ts", "src/lexer.ts"]], "src/parser.ts and 1 more paths have uncommitted changes"],
      [[undefined, [], []], "no record of a full run"],
      [[record, null, []], "the last full run's commit 0123456789ab no longer exists"],
    ];
    for (const [args, reason] of cases) assert.deepEqual(reuseDecision(...args), { reuse: false, reason });
  });
});

describe("READER_JOBS", () => {
  it("names lint jobs build.mjs runs, under their build labels", () => {
    for (const job of READER_JOBS) assert.ok(LINT_JOBS.some((j) => j.label === job), job);
  });

  it("holds each job whose record reads the backlog or plan folders, or the build names it", () => {
    const record = (...reads: string[]): JobRecord => ({ reads, bundles: [], spawns: [], trees: ["./"], git: false, tmp: [], net: [] });
    const lines = unlistedReaders({
      "lint anchors": record(`${STORIES_DIR}/s.md`),
      "lint game": record("docs/meta/wizard-game.md", "docs/"),
      "lint sidebar": record(`${PLANS_ACTIVE_DIR}/p.md`, `${STORIES_DIR}/`, "docs/grammar/clause.md"),
    });
    assert.equal(lines.length, 1);
    assert.ok(lines[0]!.includes(`READER_JOBS leaves out \`lint sidebar\`, which reads ${STORIES_DIR}/ and 1 more paths`), lines[0]);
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

describe("recordFullRun", () => {
  it("keeps the jobs a run never reached, so a reuse of it fails as it did", () => {
    const root = mkdtempSync(join(tmpdir(), "record-full-run-"));
    const saved = (missed: string[]) => {
      recordFullRun(root, { head: "abc", dirty: [], keys: [], missed, crashed: false }, root, () => ({ ok: false, out: "", reason: "other" }));
      return (JSON.parse(readFileSync(join(root, LAST_FULL_REL), "utf8")) as LastFull).missed;
    };
    try {
      assert.deepEqual(saved(["lint ageben", "test"]), ["lint ageben", "test"]);
      assert.equal(saved([]), undefined);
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
      calls: ["cat-file -e gone^{commit}", `cat-file -e ${r.h2}^{commit}`, `diff --name-only --no-renames -z ${r.h2} ${r.h3} --`],
      failed: r.between.failed,
    });
    assert.match(r.between.failed, new RegExp(`^git diff --name-only --no-renames -z ${r.h2} nosuch -- failed in /`));
  });

  it("refuses a reuse once a code file moved into the plans, by its old path", () => {
    const { ran, pick } = replay(SCENES, "movedOut").result;
    assert.deepEqual(pick, { reason: `src/a.ts changed since ${ran.slice(0, 12)}` });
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
