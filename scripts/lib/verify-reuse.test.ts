import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, realpathSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";

import { LINT_JOBS } from "./changed-scope.ts";
import { EPICS_DIR, IDEAS_DIR, PLANS_ACTIVE_DIR, PLANS_ROOT, STORIES_DIR } from "./plan-paths.ts";
import { readSharedRecord, sharedStoreDir, treeInputsKey, VERIFY_STORE } from "./shared-store.ts";
import {
  LAST_FULL_REL,
  ownCandidate,
  pickRecord,
  READER_JOBS,
  readerPaths,
  recordFullRun,
  REUSABLE_ROOTS,
  reusedBaseline,
  reusedKeys,
  reuseDecision,
  sharedCandidate,
  SINCE_REUSE_REL,
  sinceReuse,
  unkeyedFailure,
  type LastFull,
} from "./verify-reuse.ts";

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

// A throwaway repository: the shared store lives in its own common git directory, so nothing reaches the clone's.
describe("the shared store of full runs", () => {
  let repo = "";
  const git = (...args: string[]) => {
    const out = spawnSync("git", args, { cwd: repo, encoding: "utf8" });
    assert.equal(out.status, 0, out.stderr);
    return out.stdout.trim();
  };
  const commit = (files: Record<string, string>) => {
    for (const [path, text] of Object.entries(files)) {
      mkdirSync(dirname(join(repo, path)), { recursive: true });
      writeFileSync(join(repo, path), text);
    }
    git("add", "-A");
    git("-c", "user.name=test", "-c", "user.email=test@example.com", "-c", "commit.gpgsign=false", "commit", "--quiet", "--allow-empty", "-m", "c");
    return git("rev-parse", "HEAD");
  };
  const store = () => sharedStoreDir(repo, VERIFY_STORE)!;
  const filed = () => (existsSync(store()) ? readdirSync(store()).filter((name) => name.endsWith(".json")) : []);

  beforeEach(() => {
    repo = realpathSync(mkdtempSync(join(tmpdir(), "verify-reuse-")));
    git("init", "--quiet", "-b", "main");
    commit({ "src/a.ts": "a\n", [`${STORIES_DIR}/s.md`]: "s\n" });
  });
  afterEach(() => rmSync(repo, { recursive: true, force: true }));

  it("files a full run under its inputs key beside verify-last-full.json, naming the checkout", () => {
    const head = git("rev-parse", "HEAD");
    recordFullRun(repo, { head, dirty: [], keys: ["tsc | x"], crashed: false }, "/work/other");
    assert.ok(existsSync(join(repo, LAST_FULL_REL)));
    const key = treeInputsKey(repo, head, REUSABLE_ROOTS)!;
    assert.deepEqual(filed(), [`${key}.json`]);
    const shared = readSharedRecord<LastFull>(repo, VERIFY_STORE, key)!;
    assert.deepEqual({ head: shared.head, keys: shared.keys, checkout: shared.checkout }, { head, keys: ["tsc | x"], checkout: "/work/other" });
  });

  it("files nothing for a crash, or for a tracked change outside REUSABLE_ROOTS, and removes the checkout's record", () => {
    const head = git("rev-parse", "HEAD");
    recordFullRun(repo, { head, dirty: [], keys: [], crashed: false });
    rmSync(store(), { recursive: true });
    recordFullRun(repo, { head, dirty: [], keys: [], crashed: true });
    assert.equal(existsSync(join(repo, LAST_FULL_REL)), false);
    recordFullRun(repo, { head, dirty: [`${PLANS_ACTIVE_DIR}/p.md`, "src/a.ts"], keys: [], crashed: false });
    assert.equal(existsSync(join(repo, LAST_FULL_REL)), false);
    assert.deepEqual(filed(), []);
  });

  it("keeps the newest 20 records", () => {
    mkdirSync(store(), { recursive: true });
    for (let i = 0; i < 20; i++) {
      writeFileSync(join(store(), `old${i}.json`), "{}\n");
      utimesSync(join(store(), `old${i}.json`), 1000 + i, 1000 + i);
    }
    recordFullRun(repo, { head: git("rev-parse", "HEAD"), dirty: [], keys: [], crashed: false });
    assert.equal(filed().length, 20);
    assert.equal(filed().includes("old0.json"), false);
    assert.equal(filed().includes("old1.json"), true);
  });

  it("with no own record, reuses the shared store's record for HEAD's inputs key, and the baseline's head is HEAD", () => {
    const first = git("rev-parse", "HEAD");
    recordFullRun(repo, { head: first, dirty: [], keys: ["tsc | x"], crashed: false });
    rmSync(join(repo, LAST_FULL_REL));
    const head = commit({ [`${STORIES_DIR}/s.md`]: "changed\n", [`${PLANS_ACTIVE_DIR}/p.md`]: "p\n" });
    assert.equal(treeInputsKey(repo, head, REUSABLE_ROOTS), treeInputsKey(repo, first, REUSABLE_ROOTS), "a change under REUSABLE_ROOTS keeps the key");
    const pick = pickRecord(ownCandidate(repo, head), () => sharedCandidate(repo, head), []);
    assert.ok(!("reason" in pick) && pick.from === "shared" && pick.record.head === first);
    if ("reason" in pick) return;
    assert.deepEqual(readerPaths(pick.changed), [`${PLANS_ACTIVE_DIR}/p.md`, `${STORIES_DIR}/s.md`].sort());
    assert.deepEqual(reusedBaseline(pick.record, head, []), { keys: ["tsc | x"], head, reusedFrom: first });
  });

  it("finds no record for a commit that differs outside REUSABLE_ROOTS, and gives the own record's reason", () => {
    recordFullRun(repo, { head: git("rev-parse", "HEAD"), dirty: [], keys: [], crashed: false });
    rmSync(join(repo, LAST_FULL_REL));
    const head = commit({ "src/a.ts": "b\n" });
    assert.equal(sharedCandidate(repo, head), undefined);
    assert.deepEqual(pickRecord(ownCandidate(repo, head), () => sharedCandidate(repo, head), []), { reason: "no record of a full run" });
  });

  it("with --snapshot (no dirty paths judged), a tracked edit in the checkout does not block a reuse", () => {
    const head = git("rev-parse", "HEAD");
    recordFullRun(repo, { head, dirty: [], keys: [], crashed: false });
    writeFileSync(join(repo, "src/a.ts"), "edited\n");
    const dirty = ["src/a.ts"];
    assert.ok("reason" in pickRecord(ownCandidate(repo, head), () => sharedCandidate(repo, head), dirty));
    assert.equal((pickRecord(ownCandidate(repo, head), () => sharedCandidate(repo, head), []) as { from: string }).from, "own");
  });
});
