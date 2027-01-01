import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import { loadDefaultTables } from "../parse/default-tables.js";
import { readBatchLines, splitBatchFlags } from "./batch.js";
import { batchQueryOptions, FindUsageError, parseFindArgs, passFiles, runBatchPass, runPass } from "./pass.js";
import { poolBatch } from "./pool.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
const here = dirname(fileURLToPath(import.meta.url));
const fixtureMd = join(here, "fixtures/map-write.md");
const fixtureTs = join(here, "fixtures/map-write.ts");
const dir = mkdtempSync(join(tmpdir(), "find-batch-"));
let files = 0;

/** Writes `text` to a fresh batch file and returns its path. */
function batchFile(text: string): string {
  const file = join(dir, `batch-${files++}.tsv`);
  writeFileSync(file, text);
  return file;
}

describe("splitBatchFlags", () => {
  it("splits on whitespace and keeps quoted spaces and bars", () => {
    assert.deepEqual(splitBatchFlags(`--seq 'frame=binder|occasion' ... "raw=a b"`), [
      "--seq",
      "frame=binder|occasion",
      "...",
      "raw=a b",
    ]);
  });

  it("escapes only \\\" and \\\\ inside double quotes, and keeps other backslashes", () => {
    assert.deepEqual(splitBatchFlags(`"a\\"b" 'c\\d' /^x\\./ ''`), [`a"b`, "c\\d", "/^x\\./", ""]);
  });

  it("refuses an unclosed quote", () => {
    assert.throws(() => splitBatchFlags("--word 'role=v"), /unclosed ' quote/);
  });
});

describe("readBatchLines", () => {
  it("skips blank and # lines and numbers the rest from 1", () => {
    const lines = readBatchLines("# queries\n\nverbs\t--word role=v\n  # indented comment\njoins\t--word family=joinMarker\n");
    assert.deepEqual(lines, [
      { line: 3, label: "verbs", args: ["--word", "role=v"] },
      { line: 5, label: "joins", args: ["--word", "family=joinMarker"] },
    ]);
  });

  it("refuses a repeated label, an empty label, a line without a tab, and a line without flags", () => {
    assert.throws(() => readBatchLines("a\t--word role=v\na\t--word role=z"), (e: Error & { line?: number }) => e.line === 2);
    assert.throws(() => readBatchLines("\t--word role=v"), /empty label/);
    assert.throws(() => readBatchLines("a --word role=v"), /no tab/);
    assert.throws(() => readBatchLines("a\t  "), /no flags/);
  });
});

describe("--batch", () => {
  it("reads each line's query flags and keeps the shared ones from the command line", () => {
    const file = batchFile("verbs\t--word role=v\ntally\t--values family\nseq\t--same-clause --seq role=w ... role=g\n");
    const options = parseFindArgs(["--batch", file, "--count", "--jobs", "2", "docs"]);
    assert.deepEqual(
      options.batch!.map((q) => q.label),
      ["verbs", "tally", "seq"],
    );
    assert.equal(options.output, "count");
    assert.equal(options.jobs, 2);
    assert.deepEqual(options.paths, ["docs"]);
    const seq = batchQueryOptions(options, options.batch![2]!);
    assert.equal(seq.sameClause, true);
    assert.equal(seq.output, "count");
    assert.deepEqual(batchQueryOptions(options, options.batch![1]!).list, { kind: "values", key: "family" });
  });

  it("names FILE:LINE for a bad line", () => {
    const flag = batchFile("# x\nverbs\t--word role=v --json\n");
    assert.throws(() => parseFindArgs(["--batch", flag]), new RegExp(`${flag}:2: --json goes on the command line`));
    const dup = batchFile("a\t--word role=v\na\t--word role=z\n");
    assert.throws(() => parseFindArgs(["--batch", dup]), new RegExp(`${dup}:2: label a is already used`));
    const path = batchFile("a\t--word role=v docs\n");
    assert.throws(() => parseFindArgs(["--batch", path]), /:1: docs is not a flag.*paths go on the command line/);
    const bad = batchFile("a\t--values nope\n");
    assert.throws(() => parseFindArgs(["--batch", bad]), /:1: --values wants one of role, /);
    const edits = ["--replace x", "--order 2,1", ab("--insert-before 1:el", "el"), ab("--insert-after 1:el", "el"), "--delete 1"];
    for (const rejected of ["--map series=e:o", "--write", "--diff HEAD", "--check-ambiguity", "--batch x", ...edits]) {
      const file = batchFile(`a\t--word role=v ${rejected}\n`);
      assert.throws(() => parseFindArgs(["--batch", file]), FindUsageError, rejected);
    }
  });

  it("refuses query flags and rewrite flags on the command line beside it", () => {
    const file = batchFile("verbs\t--word role=v\n");
    assert.throws(() => parseFindArgs(["--batch", file, "--word", "role=z"]), /--word goes in the batch file/);
    assert.throws(() => parseFindArgs(["--batch", file, "--same-clause"]), /--same-clause goes in the batch file/);
    assert.throws(() => parseFindArgs(["--batch", file, "--map", "series=e:o"]), /--batch does not take --map/);
    for (const edit of [["--replace", "x"], ["--order", "2,1"], ["--insert-before", ab("1:el", "el")], ["--insert-after", ab("1:el", "el")], ["--delete", "1"]]) {
      assert.throws(() => parseFindArgs(["--batch", file, ...edit]), new RegExp(`--batch does not take .*${edit[0]}`));
    }
    assert.throws(() => parseFindArgs(["--batch", file, "--diff", "HEAD"]), /--batch does not take/);
    assert.throws(() => parseFindArgs(["--batch", batchFile("# nothing\n")]), /holds no query lines/);
    assert.throws(() => parseFindArgs(["--batch"]), /--batch needs a value \(FILE\)/);
  });

  it("gives each label the record a single run with its flags gives", async () => {
    const lines: [string, string][] = [
      ["joins", "--word family=joinMarker"],
      ["hooks", "--word family=hook"],
      ["tally", "--values family"],
      ["ids", "--constructions"],
      ["none", "--construction no.such.id"],
    ];
    const file = batchFile(lines.map(([label, flags]) => `${label}\t${flags}`).join("\n"));
    const files = passFiles([fixtureTs, fixtureMd]);
    const options = parseFindArgs(["--batch", file]);
    const batch = runBatchPass(files, options, tables);
    assert.equal(batch.length, lines.length);
    lines.forEach(([label, flags], i) => {
      assert.deepEqual(batch[i], runPass(files, parseFindArgs(flags.split(" ")), tables), label);
    });
    assert.ok(batch[0]!.results.length > 0);
    assert.deepEqual(await poolBatch(files, parseFindArgs(["--batch", file, "--jobs", "1"]), "unused-inline"), batch);
  });
});
