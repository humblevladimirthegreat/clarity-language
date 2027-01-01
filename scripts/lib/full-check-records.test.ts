import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, describe, it } from "node:test";

import { type DocReads, sourceHash } from "./doc-reads.ts";
import { readRecords } from "./full-check-records.ts";
import { NotRun, type Tree } from "./full-check-run.ts";

const root = mkdtempSync(join(tmpdir(), "full-check-records-"));
after(() => rmSync(root, { recursive: true, force: true }));
const at: Tree["at"] = () => assert.fail("no check here asks for another checkout");
const TESTS = "scripts/lib/test-doc-reads.json";
const write = (path: string, text: string) => {
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), text);
};
const entry = (test: string, ...reads: string[]) => ({ [test]: { hash: sourceHash(test), reads, tracked: true as const } });

/** A checkout whose record of each test is `was`, and where the recorder writes `now` and prints `out`. */
function checkout(was: DocReads, now: DocReads, out = "test-doc-reads: recorded 1 test file(s)\n"): { tree: Tree; asked: string[] } {
  for (const test of Object.keys(was)) write(test, test);
  write(TESTS, JSON.stringify(was));
  const asked: string[] = [];
  const npm: Tree["npm"] = async (args) => {
    asked.push(args.join(" "));
    write(TESTS, JSON.stringify(now));
    return { code: 0, signal: null, stdout: out, out };
  };
  return { tree: { root, at, npm }, asked };
}

/** The check over the fixture, whose one file a name can stand for is a data file. */
const read = (tree: Tree, cases?: Parameters<typeof readRecords>[1]) => readRecords(tree, cases, () => ["data/new.csv"]);

describe("full-check read-records", () => {
  it("fails on a file a test reads and its record lacks, passes one only the record names or every key holds, and puts the record back", async () => {
    const was = { ...entry("a.test.ts", "docs/", "gone.md"), ...entry("b.test.ts", "x.md") };
    const { tree } = checkout(was, { ...entry("a.test.ts", "docs/meta/new.md"), ...entry("b.test.ts", "x.md", "data/y.csv", "package.json") });
    assert.deepEqual(await read(tree), {
      failures: [
        {
          case: "b.test.ts reads data/y.csv",
          text: "b.test.ts reads data/y.csv, which its record lacks (npm run test-doc-reads -- --write b.test.ts)",
          named: { by: "test", values: ["b.test.ts"] },
        },
      ],
      note: undefined,
    });
    assert.equal(readFileSync(join(root, TESTS), "utf8"), JSON.stringify(was));
  });

  it("passes a file the record's modules have come to import or to name, and leaves out a test whose script imports a computed path", async () => {
    write("hook.mjs", 'import "./new.mjs";');
    write("new.mjs", 'read("new.csv");');
    write("launch.mjs", "await import(name);");
    const was = { ...entry("a.test.ts", "hook.mjs"), "b.test.ts": { ...entry("b.test.ts", "./")["b.test.ts"]!, scripts: ["launch.mjs"] } };
    const { tree } = checkout(was, { ...entry("a.test.ts", "hook.mjs", "new.mjs", "data/new.csv"), ...entry("b.test.ts", "x.md") });
    assert.deepEqual(await read(tree), { failures: [], note: "1 test(s) with no key, which always run, not compared" });
  });

  it("leaves out a test whose record is older than its source, which no cache skips, and fails on one that failed while recorded", async () => {
    const was = { ...entry("a.test.ts"), "b.test.ts": { hash: "old", reads: [], tracked: true as const } };
    const { tree, asked } = checkout(was, { ...entry("a.test.ts"), ...entry("b.test.ts", "x.md") }, "test-doc-reads: recorded 2 test file(s)\n  failed while recording (entry kept): a.test.ts\n  failed while recording (entry kept): b.test.ts\n");
    const named = { by: "test", values: ["a.test.ts"] };
    const failure = { case: "a.test.ts failed while recorded", text: "a.test.ts failed while it was recorded, so what it reads is not known", named };
    assert.deepEqual(await read(tree), { failures: [failure], note: "1 test(s) with no key, which always run, not compared" });
    assert.deepEqual(await read(tree, [failure, { case: "c", text: "", named: { by: "test", values: ["c.test.ts"] } }]), { failures: [failure], note: undefined });
    assert.deepEqual(asked, ["test-doc-reads -- --write --jobs 4 --all", "test-doc-reads -- --write --jobs 4 a.test.ts"]);
  });

  it("with --only, records that test, or each test whose key leads to the file, says how many, and does not run when none does", async () => {
    write("lib.mjs", "");
    write("uses.mjs", 'import "./lib.mjs";');
    const was = { ...entry("a.test.ts", "uses.mjs"), ...entry("b.test.ts", "x.md"), "c.test.ts": { hash: "old", reads: ["lib.mjs"], tracked: true as const } };
    const { tree, asked } = checkout(was, { ...was, ...entry("a.test.ts", "uses.mjs", "y.md") });
    const only = (file: string) => readRecords(tree, undefined, () => [], file);
    const note = (file: string) => `1 test(s) compared for ${file}; one with no key always runs, and is left out`;
    const found = await only("lib.mjs");
    assert.deepEqual([found.failures.map((one) => one.case), found.note], [["a.test.ts reads y.md"], note("lib.mjs")]);
    assert.deepEqual(await only("b.test.ts"), { failures: [], note: note("b.test.ts") });
    assert.deepEqual(asked, ["test-doc-reads -- --write --jobs 4 a.test.ts", "test-doc-reads -- --write --jobs 4 b.test.ts"]);
    await assert.rejects(only("c.test.ts"), /c\.test\.ts has no key/);
    await assert.rejects(only("other.mjs"), /no test with a key leads to other\.mjs/);
    assert.equal(asked.length, 2);
  });

  it("does not count a recorder that stopped short, and still puts the record back", async () => {
    const was = entry("a.test.ts");
    const { tree } = checkout(was, {}, "Error: out of memory\n");
    await assert.rejects(read(tree), NotRun);
    assert.equal(readFileSync(join(root, TESTS), "utf8"), JSON.stringify(was));
  });
});
