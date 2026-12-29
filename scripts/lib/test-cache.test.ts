import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

import { sourceHash, type DocReads } from "./doc-reads.ts";
import { replay } from "./git-replay.ts";
import type { GitRun } from "./git-run.ts";
import { KINDS, SCENES } from "./git-scenes/test-cache.ts";
import { EMPTY_CACHE, blobHash, cacheMode, carriedTimes, fileKeys, readTree, scanModule, selectRuns, updateCache, type KeyInputs, type RunOutcome } from "./test-cache.ts";

describe("the tree", () => {
  it("hashes as git does", () => {
    assert.equal(blobHash("hello\n"), "ce013625030ba8dba906f756967f9e9ca394464a");
  });

  it("holds what is on disk, whichever kind of change git reports", () => {
    for (const kind of KINDS) {
      const { tree, disk } = replay(SCENES, kind).result;
      assert.deepEqual(tree, disk, kind);
    }
  });

  it("is an error, so every check runs, when git's status or its index cannot be read", () => {
    const cut: GitRun = (_cwd, ...args) => ({ ok: true, out: args[0] === "status" ? "M src/m.ts\0" : "" });
    assert.deepEqual(readTree("/r", cut), { error: 'git status --porcelain=v1 -z printed an entry it never prints: "M src/m.ts"' });
    const cutIndex: GitRun = (_cwd, ...args) => ({ ok: true, out: args[0] === "ls-files" ? "100644 aaa 0\tsrc/m.ts" : "" });
    assert.deepEqual(readTree("/r", cutIndex), { error: 'git ls-files -z printed an entry it never prints: "100644 aaa 0\\tsrc/m.ts"' });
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
  const inputs = (tree: Map<string, string>): KeyInputs => ({ tree, scan: (path) => scanModule(sources[path]!), reads, source: (test) => sources[test]!, node: "v24.0.0" });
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

  it("runs a file again when a file added after its record was made changes: one in a folder it lists, or one its script imports since", () => {
    const files: Record<string, string> = { "lists.test.ts": "", "starts.test.ts": "", "covers.test.ts": "", "hooks/run.mjs": 'import "../lib/new.mjs";', "lib/new.mjs": 'import "./deep.mjs";', "lib/deep.mjs": "" };
    const names = ["lists.test.ts", "starts.test.ts", "covers.test.ts"];
    const record = (test: string, listed: string[], scripts?: string[]) => ({ hash: sourceHash(files[test]!), reads: listed, ...(scripts ? { scripts } : {}), tracked: true as const });
    // The last one also lists the script's folder, which leaves the script out of its reads.
    const records: DocReads = { "lists.test.ts": record("lists.test.ts", ["data/"]), "starts.test.ts": record("starts.test.ts", ["hooks/run.mjs"]), "covers.test.ts": record("covers.test.ts", ["hooks/"], ["hooks/run.mjs"]) };
    const before = new Map([...Object.keys(files), "data/new.csv"].map((path) => [path, `h-${path}`]));
    const keysOf = (tree: Map<string, string>) => fileKeys(names, { tree, scan: (path) => scanModule(files[path]!), reads: records, source: (test) => files[test]!, node: "v24.0.0" });
    const cache = updateCache(EMPTY_CACHE, names, keysOf(before), names, { files: new Map(names.map((name) => [name, 1])), tests: new Map(), failed: new Set() }, new Set(names));
    const runs = (path: string) => selectRuns(names, keysOf(new Map([...before, [path, "edited"]])), cache).run;
    assert.deepEqual(selectRuns(names, keysOf(before), cache).run, []);
    assert.deepEqual(runs("data/new.csv"), ["lists.test.ts"]);
    assert.deepEqual(runs("lib/new.mjs"), ["starts.test.ts", "covers.test.ts"]);
    assert.deepEqual(runs("lib/deep.mjs"), ["starts.test.ts", "covers.test.ts"]);
  });

  it("keys the test of procedure-at-edit, whose hook lists the meta pages through git, on a page added since its record", () => {
    const test = ".runner/node_modules/story-runner/src/hooks/procedure-at-edit.test.ts";
    const page = "docs/meta/added-since.md";
    const recordedReads = (JSON.parse(readFileSync(new URL("./test-doc-reads.json", import.meta.url), "utf8")) as DocReads)[test]!;
    const keyOf = (...added: [string, string][]) =>
      fileKeys([test], { tree: new Map([[test, "h"], ...added]), scan: () => scanModule(""), reads: { [test]: { ...recordedReads, hash: sourceHash("") } }, source: () => "", node: "v24.0.0" }).get(test);
    const [before, added, edited] = [keyOf(), keyOf([page, "h"]), keyOf([page, "h-edited"])];
    assert.ok("key" in before!);
    assert.notDeepEqual(added, before, "the page is in the key");
    assert.notDeepEqual(edited, added, "a change to the page changes the key");
    assert.deepEqual(keyOf(["docs/grammar/added-since.md", "h"]), before, "a page of another folder is not");
  });

  it("keys a file on each file its code names, and on none a comment, a list or a quoted note names", () => {
    const files: Record<string, string> = { "a.test.ts": 'import "./src/load.ts";', "src/load.ts": '// the page of "new.txt");\ncites(["listed.csv", 1]); note("by the key (`noted.csv`)"); read(join(DATA, "new.csv")); read(`${root}/data/deep/newer.csv`); read(`plain.csv`);' };
    const cover = ["data/new.csv", "data/deep/newer.csv", "data/plain.csv", "other/newer.csv", "data/new.txt", "data/listed.csv", "data/noted.csv"];
    const tree = new Map([...Object.keys(files), ...cover].map((path) => [path, `h-${path}`]));
    const record = { hash: sourceHash(files["a.test.ts"]!), reads: [], tracked: true as const };
    const keyOf = (edited?: string) => fileKeys(["a.test.ts"], { tree: edited ? new Map([...tree, [edited, "edited"]]) : tree, scan: (path) => scanModule(files[path]!), reads: { "a.test.ts": record }, source: (test) => files[test]!, node: "v24.0.0" }).get("a.test.ts");
    assert.ok("key" in keyOf()!);
    assert.deepEqual(cover.filter((path) => JSON.stringify(keyOf(path)) !== JSON.stringify(keyOf())), ["data/new.csv", "data/deep/newer.csv", "data/plain.csv"]);
  });

  it("runs a file again when a file its code named and did not read at its recording changes, once a module it imports has changed to read it", () => {
    const files = { "a.test.ts": 'import "./src/steps.ts";', "src/steps.ts": 'import { load } from "./load.ts";\nexport const steps = [];', "src/load.ts": 'export const load = () => read("data/x.csv");' };
    // The record of the first run, which called no `load`.
    const reads: DocReads = { "a.test.ts": { hash: sourceHash(files["a.test.ts"]), reads: [], tracked: true } };
    const keysOf = (now: Record<string, string>, csv: string) =>
      fileKeys(["a.test.ts"], { tree: new Map([...Object.entries(now).map(([path, text]): [string, string] => [path, blobHash(text)]), ["data/x.csv", csv]]), scan: (path) => scanModule(now[path]!), reads, source: (test) => now[test]!, node: "v24.0.0" });
    const calls = { ...files, "src/steps.ts": 'import { load } from "./load.ts";\nexport const steps = [load()];' };
    const cache = updateCache(EMPTY_CACHE, ["a.test.ts"], keysOf(calls, "h"), ["a.test.ts"], { files: new Map([["a.test.ts", 1]]), tests: new Map(), failed: new Set() }, new Set(["a.test.ts"]));
    assert.deepEqual(selectRuns(["a.test.ts"], keysOf(calls, "h"), cache).skip, ["a.test.ts"]);
    assert.deepEqual(selectRuns(["a.test.ts"], keysOf(calls, "h-edited"), cache).run, ["a.test.ts"]);
  });

  it("gives no key to a file whose script imports a computed path", () => {
    const record = { "a.test.ts": { ...entry("a.test.ts", ["src/launch.mjs"]) } };
    const tree = new Map([...base, ["src/launch.mjs", "h"]]);
    const keys = fileKeys(["a.test.ts"], { ...inputs(tree), scan: (path) => scanModule(path === "src/launch.mjs" ? "await import(name);" : sources[path]!), reads: record });
    assert.deepEqual(keys.get("a.test.ts"), { reason: "the import scan cannot see all it loads: src/launch.mjs holds an import() of a path that is not a string literal" });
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
