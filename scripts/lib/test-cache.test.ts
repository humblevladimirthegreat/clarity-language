import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { sourceHash, type DocReads } from "./doc-reads.ts";
import { replay } from "./git-replay.ts";
import type { GitRun } from "./git-run.ts";
import { KINDS, SCENES } from "./git-scenes/test-cache.ts";
import { EMPTY_CACHE, blobHash, cacheMode, carriedTimes, fileKeys, parseLsFiles, readTree, selectRuns, updateCache, type KeyInputs, type RunOutcome } from "./test-cache.ts";
import { scanImports } from "./test-imports.ts";

describe("the tree", () => {
  it("hashes as git does, and reads ls-files output", () => {
    assert.equal(blobHash("hello\n"), "ce013625030ba8dba906f756967f9e9ca394464a");
    assert.deepEqual(
      [...parseLsFiles(["100644 aaa 0\tsrc/a b.ts", "120000 bbb 0\tlink", ""].join("\0"))],
      [
        ["src/a b.ts", "aaa"],
        ["link", "bbb"],
      ],
    );
  });

  it("holds what is on disk, whichever kind of change git reports", () => {
    for (const kind of KINDS) {
      const { tree, disk } = replay(SCENES, kind).result;
      assert.deepEqual(tree, disk, kind);
    }
  });

  it("is an error, so every check runs, when git's status cannot be read", () => {
    const cut: GitRun = (_cwd, ...args) => ({ ok: true, out: args[0] === "status" ? "M src/m.ts\0" : "" });
    assert.deepEqual(readTree("/r", cut), { error: 'git status --porcelain=v1 -z printed an entry it never prints: "M src/m.ts"' });
  });
});

describe("the key", () => {
  const sources: Record<string, string> = {
    "a.test.ts": 'import "./src/m.ts";',
    "b.test.ts": 'import "./src/other.ts";',
    "c.test.ts": 'import "./src/other.ts";',
    "src/m.ts": "",
    "src/other.ts": "",
    "blind.test.ts": "await import(name);",
    "unrecorded.test.ts": "",
    "docs-only.test.ts": "",
    "stale.test.ts": "",
  };
  const tests = ["a.test.ts", "b.test.ts", "c.test.ts", "blind.test.ts", "unrecorded.test.ts", "docs-only.test.ts", "stale.test.ts"];
  const entry = (test: string, reads: string[]) => ({ hash: sourceHash(sources[test]!), reads, tracked: true as const });
  const reads: DocReads = {
    "a.test.ts": entry("a.test.ts", []),
    "b.test.ts": entry("b.test.ts", ["data/x.csv"]),
    "c.test.ts": entry("c.test.ts", ["docs/grammar/", "data/absent.csv"]),
    "blind.test.ts": entry("blind.test.ts", []),
    "docs-only.test.ts": { hash: sourceHash(""), reads: [] },
    "stale.test.ts": { hash: "old", reads: [], tracked: true },
  };
  const base = new Map([...Object.keys(sources), "data/x.csv", "docs/grammar/clause.md", "package-lock.json"].map((path) => [path, `h-${path}`]));
  const inputs = (tree: Map<string, string>): KeyInputs => ({ tree, scan: (path) => scanImports(sources[path]!), reads, source: (test) => sources[test]!, node: "v24.0.0" });
  const edit = (...paths: string[]) => new Map([...base].map(([path, hash]) => [path, paths.includes(path) ? `${hash}-edited` : hash]));
  const passAll = (keys: ReturnType<typeof fileKeys>) => {
    const outcome: RunOutcome = { files: new Map(tests.map((test) => [test, 1])), tests: new Map(), failed: new Set() };
    return updateCache(EMPTY_CACHE, tests, keys, tests, outcome, new Set(tests));
  };

  it("runs again only the file that imports an edited source and the one that reads an edited data file", () => {
    const cache = passAll(fileKeys(tests, inputs(base)));
    const always = ["blind.test.ts", "unrecorded.test.ts", "docs-only.test.ts", "stale.test.ts"];
    assert.deepEqual(selectRuns(tests, fileKeys(tests, inputs(base)), cache), { run: always, skip: ["a.test.ts", "b.test.ts", "c.test.ts"] });
    assert.deepEqual(selectRuns(tests, fileKeys(tests, inputs(edit("src/m.ts", "data/x.csv"))), cache).skip, ["c.test.ts"]);
    // A file under a listed directory, a read of a file that comes into being, and a shared input.
    assert.deepEqual(selectRuns(tests, fileKeys(tests, inputs(edit("docs/grammar/clause.md"))), cache).skip, ["a.test.ts", "b.test.ts"]);
    assert.deepEqual(selectRuns(tests, fileKeys(tests, inputs(new Map([...base, ["data/absent.csv", "new"]]))), cache).skip, ["a.test.ts", "b.test.ts"]);
    assert.deepEqual(selectRuns(tests, fileKeys(tests, inputs(edit("package-lock.json"))), cache).skip, []);
  });

  it("runs every file again when the lookahead preload each shard loads, or the cache it imports, changes", () => {
    const tree = new Map([...base, ["scripts/lib/lookahead-preload.ts", "h-preload"], ["src/parse/lookahead-cache.ts", "h-cache"]]);
    const cache = passAll(fileKeys(tests, inputs(tree)));
    assert.deepEqual(selectRuns(tests, fileKeys(tests, inputs(tree)), cache).skip, ["a.test.ts", "b.test.ts", "c.test.ts"]);
    for (const path of ["scripts/lib/lookahead-preload.ts", "src/parse/lookahead-cache.ts"]) {
      const edited = new Map([...tree, [path, "edited"]]);
      assert.deepEqual(selectRuns(tests, fileKeys(tests, inputs(edited)), cache).skip, [], path);
    }
  });

  it("gives no key to a blind file, or one whose record is missing, of the docs only, or older than its source", () => {
    const keys = fileKeys(tests, inputs(base));
    assert.deepEqual(
      ["blind.test.ts", "unrecorded.test.ts", "docs-only.test.ts", "stale.test.ts"].map((test) => keys.get(test)),
      [
        { reason: "the import scan cannot see all it loads: blind.test.ts holds an import() of a path that is not a string literal" },
        { reason: "no record of the files it reads: npm run test-doc-reads -- --write FILE" },
        { reason: "no record of the files it reads: npm run test-doc-reads -- --write FILE" },
        { reason: "its record of the files it reads is older than it: npm run test-doc-reads -- --write FILE" },
      ],
    );
  });
});

describe("the stored results", () => {
  it("keeps a passing file's key and times, drops a failed or untrusted one, and carries a skipped one over", () => {
    const keys = new Map(["pass", "fail", "crashed", "skipped"].map((file) => [file, { key: `k-${file}` }]));
    const before = { version: EMPTY_CACHE.version, files: { skipped: { key: "k-skipped", seconds: 2, tests: { "skipped :: t": 2 } }, fail: { key: "k-fail", seconds: 1, tests: {} }, gone: { key: "k", seconds: 1, tests: {} } } };
    const outcome: RunOutcome = { files: new Map([["pass", 0.5], ["fail", 1], ["crashed", 1]]), tests: new Map([["pass :: t", 0.5], ["fail :: t", 1]]), failed: new Set(["fail"]) };
    const after = updateCache(before, ["pass", "fail", "crashed", "skipped"], keys, ["pass", "fail", "crashed"], outcome, new Set(["pass", "fail"]));
    assert.deepEqual(after.files, { pass: { key: "k-pass", seconds: 0.5, tests: { "pass :: t": 0.5 } }, skipped: before.files.skipped });
    assert.deepEqual(carriedTimes(after, ["skipped"]), { files: { skipped: 2 }, tests: { "skipped :: t": 2 } });
  });
});

describe("cacheMode", () => {
  it("skips only in a full run with no flag and no cache-off env var, and saves unless the run changes what tests do", () => {
    const full = { named: false, nodeFlags: false, noCache: false, budgets: false, env: { PATH: "/bin" } };
    assert.deepEqual(cacheMode(full), { use: true, save: true, why: null });
    assert.deepEqual(
      [{ named: true }, { nodeFlags: true }, { noCache: true }, { budgets: true }, { env: { TEST_BUDGETS: "1" } }, { env: { TEST_NO_CACHE: "1" } }, { env: { UPDATE_GOLDEN: "1" } }, { noCache: true, env: { AGEBEN_DEBUG: "1" } }, { env: { TEST_EVERY_CASE: "1" } }, { env: { TEST_NO_CACHE: "1", TEST_EVERY_CASE: "1" } }].map((change) => {
        const mode = cacheMode({ ...full, ...change });
        return `${mode.use} ${mode.save} ${mode.why}`;
      }),
      [
        "false false a run of named files",
        "false false a flag passed to node",
        "false true --no-cache",
        "false true --budgets, which needs every file's times",
        "false true TEST_BUDGETS is set",
        "false true TEST_NO_CACHE is set",
        "false false UPDATE_GOLDEN is set",
        "false false AGEBEN_DEBUG is set",
        "false false TEST_EVERY_CASE is set",
        "false false TEST_EVERY_CASE is set",
      ],
    );
  });
});
