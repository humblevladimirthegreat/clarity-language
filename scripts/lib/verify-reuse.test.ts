import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, realpathSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";

import { LINT_JOBS } from "./changed-scope.ts";
import { gitCalls, gitFail, mockGit, type GitMock } from "./git-mock.ts";
import { git as realGit } from "./git-run.ts";
import { EPICS_DIR, IDEAS_DIR, PLANS_ACTIVE_DIR, PLANS_ROOT, STORIES_DIR } from "./plan-paths.ts";
import { readSharedRecord, treeInputsKey, VERIFY_STORE } from "./shared-store.ts";
import {
  changedBetween,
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

/**
 * A mocked git of commits `revs`, each naming the blob of its one file outside REUSABLE_ROOTS (`src.ts`; its `docs/`
 * holds only `docs/backlog/`), with its common git directory at `common`; `changed` answers `git diff FROM TO`.
 */
function fakeRepo(common: string, revs: Record<string, string>, changed: Record<string, string[]> = {}): GitMock {
  return mockGit({
    "rev-parse --git-common-dir": `${common}\n`,
    "ls-tree": (args) => {
      const [rev, dir] = args[1]!.split(":");
      if (!(rev! in revs)) return gitFail(`fatal: Not a valid object name ${args[1]}`);
      return dir === "" ? `100644 blob ${revs[rev!]}\tsrc.ts\n040000 tree t1\tdocs\n` : "040000 tree t2\tbacklog\n";
    },
    "cat-file -e": (args) => (args[2]!.replace("^{commit}", "") in revs ? "" : gitFail("fatal: Not a valid object name")),
    "diff --name-only -z": (args) => changed[`${args[3]} ${args[4]}`]!.map((path) => `${path}\0`).join(""),
  });
}

const LS_TREE = (rev: string) => [`ls-tree ${rev}:`, `ls-tree ${rev}:docs/`];

describe("the shared store of full runs", () => {
  let root = "";
  let common = "";
  const store = () => join(common, VERIFY_STORE.name);
  const filed = () => (existsSync(store()) ? readdirSync(store()).filter((name) => name.endsWith(".json")) : []);

  beforeEach(() => {
    const dir = mkdtempSync(join(tmpdir(), "verify-reuse-"));
    root = join(dir, "checkout");
    common = join(dir, "git");
    mkdirSync(root);
  });
  afterEach(() => rmSync(dirname(root), { recursive: true, force: true }));

  it("files a full run under its inputs key beside verify-last-full.json, naming the checkout", () => {
    const git = fakeRepo(common, { h1: "b1" });
    recordFullRun(root, { head: "h1", dirty: [], keys: ["tsc | x"], crashed: false }, "/work/other", git);
    assert.deepEqual(gitCalls(git), [...LS_TREE("h1"), "rev-parse --git-common-dir"]);
    assert.ok(existsSync(join(root, LAST_FULL_REL)));
    const key = treeInputsKey(root, "h1", REUSABLE_ROOTS, git)!;
    assert.deepEqual(filed(), [`${key}.json`]);
    const shared = readSharedRecord<LastFull>(root, VERIFY_STORE, key, git)!;
    assert.deepEqual({ head: shared.head, keys: shared.keys, checkout: shared.checkout }, { head: "h1", keys: ["tsc | x"], checkout: "/work/other" });
  });

  it("files nothing for a crash, or for a tracked change outside REUSABLE_ROOTS, and removes the checkout's record", () => {
    const git = fakeRepo(common, { h1: "b1" });
    recordFullRun(root, { head: "h1", dirty: [], keys: [], crashed: false }, root, git);
    git.mock.resetCalls();
    recordFullRun(root, { head: "h1", dirty: [], keys: [], crashed: true }, root, git);
    assert.equal(existsSync(join(root, LAST_FULL_REL)), false);
    recordFullRun(root, { head: "h1", dirty: [`${PLANS_ACTIVE_DIR}/p.md`, "src/a.ts"], keys: [], crashed: false }, root, git);
    assert.equal(existsSync(join(root, LAST_FULL_REL)), false);
    assert.deepEqual(gitCalls(git), []);
  });

  it("files nothing outside git", () => {
    const git = mockGit({ "ls-tree": gitFail("fatal: not a git repository") });
    recordFullRun(root, { head: "h1", dirty: [], keys: [], crashed: false }, root, git);
    assert.deepEqual(gitCalls(git), ["ls-tree h1:"]);
    assert.ok(existsSync(join(root, LAST_FULL_REL)));
    assert.deepEqual(filed(), []);
  });

  it("keeps the newest 20 records", () => {
    mkdirSync(store(), { recursive: true });
    for (let i = 0; i < 20; i++) {
      writeFileSync(join(store(), `old${i}.json`), "{}\n");
      utimesSync(join(store(), `old${i}.json`), 1000 + i, 1000 + i);
    }
    recordFullRun(root, { head: "h1", dirty: [], keys: [], crashed: false }, root, fakeRepo(common, { h1: "b1" }));
    assert.equal(filed().length, 20);
    assert.equal(filed().includes("old0.json"), false);
    assert.equal(filed().includes("old1.json"), true);
  });

  it("finds no record for a commit that differs outside REUSABLE_ROOTS, and gives the own record's reason", () => {
    const git = fakeRepo(common, { h1: "b1", h2: "b2" });
    recordFullRun(root, { head: "h1", dirty: [], keys: [], crashed: false }, root, git);
    rmSync(join(root, LAST_FULL_REL));
    git.mock.resetCalls();
    assert.deepEqual(pickRecord(ownCandidate(root, "h2", git), () => sharedCandidate(root, "h2", git), []), { reason: "no record of a full run" });
    assert.deepEqual(gitCalls(git), [...LS_TREE("h2"), "rev-parse --git-common-dir"]);
  });

  it("with --snapshot (no dirty paths judged), a tracked edit in the checkout does not block a reuse", () => {
    const git = fakeRepo(common, { h1: "b1" }, { "h1 h1": [] });
    recordFullRun(root, { head: "h1", dirty: [], keys: [], crashed: false }, root, git);
    assert.ok("reason" in pickRecord(ownCandidate(root, "h1", git), () => sharedCandidate(root, "h1", git), ["src/a.ts"]));
    const pick = pickRecord(ownCandidate(root, "h1", git), () => sharedCandidate(root, "h1", git), []);
    assert.deepEqual("reason" in pick ? pick : { from: pick.from, changed: pick.changed }, { from: "own", changed: [] });
  });

  it("changedBetween: null when the commit is gone, the paths git diff names, and a throw when the diff fails", () => {
    const git = fakeRepo(common, { h1: "b1", h2: "b2" }, { "h1 h2": ["src/a.ts", "a b.md"] });
    assert.equal(changedBetween(root, "gone", "h2", git), null);
    assert.deepEqual(changedBetween(root, "h1", "h2", git), ["src/a.ts", "a b.md"]);
    assert.deepEqual(gitCalls(git), ["cat-file -e gone^{commit}", "cat-file -e h1^{commit}", "diff --name-only -z h1 h2"]);
    const failing = mockGit({ "cat-file": "", diff: gitFail("fatal: bad revision") });
    assert.throws(() => changedBetween(root, "h1", "h2", failing), /git diff h1 h2 failed in /);
  });

  // The wiring: the real runner against a real repository, whose common git directory holds the store.
  it("with no own record, reuses the shared store's record for HEAD's inputs key, and the baseline's head is HEAD", () => {
    const repo = realpathSync(root);
    const run = (...args: string[]) => {
      const r = realGit(repo, ...args);
      assert.ok(r.ok, r.out);
      return r.out;
    };
    const commit = (files: Record<string, string>) => {
      for (const [path, text] of Object.entries(files)) {
        mkdirSync(dirname(join(repo, path)), { recursive: true });
        writeFileSync(join(repo, path), text);
      }
      run("add", "-A");
      run("-c", "user.name=test", "-c", "user.email=test@example.com", "-c", "commit.gpgsign=false", "commit", "--quiet", "-m", "c");
      return run("rev-parse", "HEAD");
    };
    run("init", "--quiet", "-b", "main");
    const first = commit({ "src/a.ts": "a\n", [`${STORIES_DIR}/s.md`]: "s\n" });
    recordFullRun(repo, { head: first, dirty: [], keys: ["tsc | x"], crashed: false });
    rmSync(join(repo, LAST_FULL_REL));
    const head = commit({ [`${STORIES_DIR}/s.md`]: "changed\n", [`${PLANS_ACTIVE_DIR}/p.md`]: "p\n" });
    const pick = pickRecord(ownCandidate(repo, head), () => sharedCandidate(repo, head), []);
    assert.ok(!("reason" in pick) && pick.from === "shared" && pick.record.head === first);
    if ("reason" in pick) return;
    assert.ok(existsSync(join(repo, ".git", VERIFY_STORE.name)), "the store is in the repository's common git directory");
    assert.deepEqual(readerPaths(pick.changed), [`${PLANS_ACTIVE_DIR}/p.md`, `${STORIES_DIR}/s.md`].sort());
    assert.deepEqual(reusedBaseline(pick.record, head, []), { keys: ["tsc | x"], head, reusedFrom: first });
  });
});
