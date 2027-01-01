import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import { loadDefaultTables } from "../parse/default-tables.js";
import { memberText } from "../forms/set-jobs.js";
import { cli } from "./cli-args.js";
import { FindUsageError, parseFindArgs, passFiles, runPass, scanFile } from "./pass.js";
import { TERM_KEYS } from "./query.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
const here = dirname(fileURLToPath(import.meta.url));
const fixtureMd = join(here, "fixtures/map-write.md");
const fixtureTs = join(here, "fixtures/map-write.ts");

/** Two hooks, by job: the texts the edit flags insert. */
const [AT, FOR] = [memberText("parser.HOOK_EXTRA_NOUN", "at"), memberText("parser.HOOK_EXTRA_NOUN", "for")];

describe("parseFindArgs", () => {
  it("reads queries and paths", () => {
    const options = parseFindArgs(["--word", "role=v", "--seq", "role=w", "role=g", "--json", "docs"]);
    assert.deepEqual(
      options.queries.map((q) => q.kind),
      ["word", "seq"],
    );
    assert.equal(options.output, "json");
    assert.deepEqual(options.paths, ["docs"]);
  });

  it("lists a sample by default; --all lists every hit, --count only counts", () => {
    assert.equal(parseFindArgs(["--word", "role=v"]).all, false);
    assert.equal(parseFindArgs(["--word", "role=v", "--all"]).all, true);
    assert.equal(parseFindArgs(["--word", "role=v", "--count"]).output, "count");
  });

  it("throws a usage error for a bad command line", () => {
    assert.throws(() => parseFindArgs([]), FindUsageError);
    assert.throws(() => parseFindArgs(["--word", "role=v", "--write"]), /--write needs --map/);
    assert.throws(() => parseFindArgs(["--construction", "/(/"]), /bad --construction regex/);
    assert.throws(() => parseFindArgs(["--seq", "..."]), /--seq needs at least one term/);
  });

  it("reads the edit flags into one spec", () => {
    const seq = ["--seq", "role=z", "...", "role=v", "role=b"];
    const inserts = ["--insert-before", `1:${AT}`, "--insert-after", `2:${FOR}`, "--insert-after", "3:a:b"];
    const options = parseFindArgs([...seq, "--replace", "{raw}", "--order", "3,1,2", ...inserts, "--delete", "2", "--delete", "3"]);
    assert.deepEqual(options.edits, {
      replace: "{raw}",
      order: [3, 1, 2],
      insertBefore: [{ index: 1, text: AT }],
      insertAfter: [
        { index: 2, text: FOR },
        { index: 3, text: "a:b" },
      ],
      delete: [2, 3],
    });
    assert.deepEqual(parseFindArgs(["--word", "role=v"]).edits, { insertBefore: [], insertAfter: [], delete: [] });
    assert.equal(parseFindArgs(["--word", "role=b", "--delete", "1", "--write"]).write, true);
  });

  it("throws a usage error for a bad edit flag", () => {
    const seq = ["--seq", "role=z", "...", "role=v"];
    const bad = (args: string[], message: RegExp) => assert.throws(() => parseFindArgs(args), message);
    bad(["--word", "role=v", "--order", "1"], /--order needs --seq/);
    bad([...seq, "--seq", "role=b", "--order", "2,1"], /take one --word or --seq query; this run has 2/);
    bad([...seq, "--word", "role=b", "--delete", "1"], /take one --word or --seq query/);
    bad(["--construction", "x", "--delete", "1"], /take one --word or --seq query; this run has 0/);
    bad([...seq, "--order", "1,1"], /bad --order/);
    bad([...seq, "--order", "2,1,3"], /the query has 2 term/);
    bad([...seq, "--insert-after", ab("3:ol", "ol")], /term 3 is past the hit: the --seq query has 2/);
    bad(["--word", "role=v", "--delete", "2"], /term 2 is past the hit: a --word query has one term/);
    bad(["--word", "role=v", "--insert-before", ab("el")], ab(/bad --insert-before "el"/, "el"));
    bad(["--word", "role=v", "--delete", "0"], /--delete wants a 1-based term number/);
    bad(["--word", "role=v", "--write"], /--write needs --map or an edit flag/);
    bad(["--values", "role", "--replace", "x"], /do not take --map or the edit flags/);
    bad(["--diff", "HEAD", "--word", "role=v", "--delete", "1"], /--diff does not take/);
    bad(["--from", "HEAD", "--diff", "HEAD", "--word", "role=v", "--delete", "1"], /--from does not take --diff/);
  });

  it("reads ..., --same-clause, and the listing flags", () => {
    const options = parseFindArgs(["--same-clause", "--seq", "frame=binder", "...", "overlayKind=evidential"]);
    assert.equal(options.sameClause, true);
    const seq = options.queries[0]!;
    assert.ok(seq.kind === "seq" && seq.terms.length === 3 && seq.terms[1]!.length === 0);
    assert.deepEqual(parseFindArgs(["--values", "overlayKind"]).list, { kind: "values", key: "overlayKind" });
    assert.deepEqual(parseFindArgs(["--constructions"]).list, { kind: "constructions" });
  });

  it("makes queries in command-line order, --over F --under G side by side one pair", () => {
    const options = parseFindArgs(["--seq", "role=z", "role=v", "--over", "stance", "--under", "sake", "--word", "role=b", "--under", "force"]);
    assert.deepEqual(
      options.queries.map((q) => (q.kind === "scope" ? [q.over, q.under] : q.kind)),
      ["seq", ["stance", "sake"], "word", [undefined, "force"]],
    );
    assert.equal(parseFindArgs(["--word", "role=v", "--count", "--json"]).output, "json");
    assert.deepEqual(parseFindArgs(["--values", "role", "--constructions"]).list, { kind: "constructions" });
  });

  it("the help's key table names every term key", () => {
    const help = cli.help("find");
    for (const key of TERM_KEYS) assert.match(help, new RegExp(`^  ${key} `, "m"));
  });
});

describe("scanFile", () => {
  it("returns plain records for a dry-run map", () => {
    const options = parseFindArgs(["--word", "family=joinMarker,series=e|o", "--map", "series=e:o,o:e"]);
    const record = scanFile(fixtureMd, options, tables);
    assert.ok(record.results.length > 0);
    assert.ok(record.replacements.length > 0);
    assert.deepEqual(record.parseErrors, []);
    assert.deepEqual(structuredClone(record), record);
  });
});

describe("runPass", () => {
  it("merges file records in walk order", () => {
    const options = parseFindArgs(["--word", "family=joinMarker"]);
    const files = passFiles([fixtureTs, fixtureMd, fixtureTs]);
    assert.deepEqual(files, [fixtureTs, fixtureMd]);
    const merged = runPass(files, options, tables);
    const each = files.flatMap((file) => scanFile(file, options, tables).results);
    assert.deepEqual(merged.results, each);
  });

  it("tallies values instead of listing hits", () => {
    const options = parseFindArgs(["--values", "family"]);
    const record = runPass([fixtureMd], options, tables);
    assert.deepEqual(record.results, []);
    assert.ok((record.tally["joinMarker"] ?? 0) > 0);
  });
});
