import assert from "node:assert/strict";
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import type { LexWord, Series } from "../parse/types.js";
import { CURRENT_PARSER, type FindParse } from "./examples.js";
import { OLD_JOIN, oldPage } from "./fixtures/from-old.js";
import { FindUsageError, parseFindArgs, runPass } from "./pass.js";
import { poolPass } from "./pool.js";
import type { ScopeParser } from "./scope-diff.js";
import { asSpelling } from "../forms/spelling.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
const scratch = mkdtempSync(join(tmpdir(), "find-from-"));
after(() => rmSync(scratch, { recursive: true, force: true }));
const fixture = join(scratch, "from-old.md");
writeFileSync(fixture, oldPage());

/** Old join spellings the stub reads, each with its current same-length twin and old series letter. */
const OLD_WORDS: Record<string, { twin: string; series: string }> = { [OLD_JOIN]: { twin: ab("bel"), series: "i" } };

function isLexWord(node: object): node is LexWord {
  return "raw" in node && "family" in node && "reading" in node;
}

/**
 * A stand-in for the parser at an older commit: it reads `OLD_JOIN` as the join word `bel` with series `i`.
 * It parses the text with each old word swapped for its twin, then puts each old word's spelling and
 * series back on a copy of the twin's word, so the words splice and highlight as the source spells them.
 */
const stubParse: FindParse = (text, t, options) => {
  const old = new Map<number, (typeof OLD_WORDS)[string] & { raw: string }>();
  const twinText = text
    .split(" ")
    .map((chunk, i) =>
      chunk.replace(/^[a-z]+/, (core) => {
        const entry = OLD_WORDS[core];
        if (!entry) return core;
        old.set(i, { ...entry, raw: core });
        return entry.twin;
      }),
    )
    .join(" ");
  const result = CURRENT_PARSER.parse(twinText, t, options);
  const copies = new Map<object, LexWord>();
  const seen = new Set<object>();
  const restore = (node: unknown): unknown => {
    if (typeof node !== "object" || node === null) return node;
    if (isLexWord(node)) {
      const entry = node.at === undefined ? undefined : old.get(node.at);
      if (!entry || node.raw !== entry.twin || node.family.kind !== "joinMarker") return node;
      if (!copies.has(node)) copies.set(node, { ...node, raw: asSpelling(entry.raw), family: { ...node.family, series: entry.series as Series } });
      return copies.get(node);
    }
    if (seen.has(node)) return node;
    seen.add(node);
    const record = node as Record<string, unknown>;
    for (const key of Object.keys(record)) record[key] = restore(record[key]);
    return node;
  };
  return restore(result);
};

const stub: ScopeParser = { tables, ...CURRENT_PARSER, parse: stubParse };

/** A fresh copy of the fixture, so `--write` never touches the one the listings read. */
function fixtureCopy(name: string): string {
  const copy = join(scratch, name);
  copyFileSync(fixture, copy);
  return copy;
}

describe("--from arguments", () => {
  it("reads REV and lets a listing run take no query", () => {
    const options = parseFindArgs(["--from", "HEAD"]);
    assert.equal(options.from, "HEAD");
    assert.deepEqual(options.queries, []);
    assert.throws(() => parseFindArgs(["--from"]), /--from needs a value \(REV\)/);
    assert.throws(() => parseFindArgs(["--from", "HEAD", "--map", "series=i:e"]), /give at least one/);
  });

  it("refuses --diff and --batch", () => {
    assert.throws(() => parseFindArgs(["--from", "HEAD", "--diff", "HEAD"]), /--from does not take --diff/);
    assert.throws(() => parseFindArgs(["--from", "HEAD", "--batch", fixture]), FindUsageError);
    assert.throws(() => parseFindArgs(["--from", "HEAD", "--batch", fixture]), /--batch does not take .*--from/);
  });
});

describe("--from listing", () => {
  const BROKEN = ab(`zazozon zol vowurol ol bluwen ${OLD_JOIN}.`);

  it("lists exactly the examples that parse at REV and not now, with the current reason", () => {
    const record = runPass([fixture], parseFindArgs(["--from", "HEAD"]), tables, stub);
    assert.deepEqual(
      record.results.map((r) => [r.line, r.text, r.reason]),
      [
        [3, BROKEN, "does not parse"],
        [11, BROKEN, "does not parse"],
      ],
    );
  });

  it("narrows the listing to examples a query matches at REV", () => {
    const shown = BROKEN.replace(`${OLD_JOIN}.`, `[${OLD_JOIN}.]`);
    const old = runPass([fixture], parseFindArgs(["--from", "HEAD", "--word", "series=i"]), tables, stub);
    assert.deepEqual(
      old.results.map((r) => [r.line, r.shown]),
      [
        [3, shown],
        [11, shown],
      ],
    );
    const none = runPass([fixture], parseFindArgs(["--from", "HEAD", "--word", "series=e"]), tables, stub);
    assert.deepEqual(none.results, []);
  });

  it("matches the same inline through the pool", async () => {
    const options = parseFindArgs(["--from", "HEAD", "--jobs", "1"]);
    const pooled = await poolPass([fixture], options, "unused-inline", { ...stub, sawScope: () => false, module: "", sha: "" });
    assert.deepEqual(pooled, runPass([fixture], options, tables, stub));
  });
});

describe("--from with --map", () => {
  it("rewrites the old form the REV parser matched and checks it with the current parser", () => {
    const copy = fixtureCopy("from-map.md");
    const before = readFileSync(copy, "utf8");
    const options = parseFindArgs(["--from", "HEAD", "--word", "series=i", "--map", "series=i:e", "--write"]);
    const record = runPass([copy], options, tables, stub);
    assert.deepEqual(
      record.replacements.map((r) => [r.line, r.from, r.to]),
      [
        [3, OLD_JOIN, ab("bel")],
        [11, OLD_JOIN, ab("bel")],
      ],
    );
    assert.deepEqual(record.parseErrors, []);
    assert.equal(readFileSync(copy, "utf8"), before.replaceAll(ab(`bluwen ${OLD_JOIN}.`), ab("bluwen bel.")));
    const after = runPass([copy], parseFindArgs(["--from", "HEAD"]), tables, stub);
    assert.deepEqual(after.results, []);
  });

  it("leaves a rewrite the current parser also refuses as written and lists it", () => {
    const copy = fixtureCopy("from-bad.md");
    const before = readFileSync(copy, "utf8");
    const options = parseFindArgs(["--from", "HEAD", "--word", "series=i", "--map", "series=i:y", "--write"]);
    const record = runPass([copy], options, tables, stub);
    assert.equal(record.replacements.length, 2);
    assert.deepEqual(
      record.parseErrors.map((e) => [e.line, e.reason]),
      [
        [3, "does not parse"],
        [11, "does not parse"],
      ],
    );
    assert.equal(readFileSync(copy, "utf8"), before);
  });

  it("finds nothing to rewrite with the current parser alone", () => {
    const copy = fixtureCopy("from-now.md");
    const before = readFileSync(copy, "utf8");
    const record = runPass([copy], parseFindArgs(["--word", "series=i", "--map", "series=i:e", "--write"]), tables);
    assert.deepEqual(record.replacements, []);
    assert.equal(readFileSync(copy, "utf8"), before);
  });
});
