import assert from "node:assert/strict";
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import { morphGlossLine } from "../parse/index.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import type { LexWord, Series } from "../parse/types.js";
import { CURRENT_PARSER, type FindParse } from "./examples.js";
import { OLD_JOIN, oldPage } from "./fixtures/from-old.js";
import { parseFindArgs, runPass, scanFile } from "./pass.js";
import type { ScopeParser } from "./scope-diff.js";
import { asSpelling } from "../forms/spelling.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
const here = dirname(fileURLToPath(import.meta.url));
const scratch = mkdtempSync(join(tmpdir(), "find-edit-pass-"));
after(() => rmSync(scratch, { recursive: true, force: true }));

const FIXTURES = ["edits.md", "edits.ts", "edits.tsv"] as const;
const PLAIN = ab("zazozon vowurol bezahol.");
const GAP = ab("zazozon vowurol ul blezahol.");
const JOIN = ab("zazozon zol vowurol.");

let copies = 0;

/** A fresh temp copy of a fixture, so `--write` never touches the tracked file. */
function fixtureCopy(name: string): string {
  const copy = join(scratch, `${copies++}-${name}`);
  copyFileSync(join(here, "fixtures", name), copy);
  return copy;
}

/** Runs `args` with `--write` on a temp copy of each edit fixture: the record and what the copy holds after. */
function writeEach(args: string[]) {
  return FIXTURES.map((name) => {
    const copy = fixtureCopy(name);
    const before = readFileSync(copy, "utf8");
    const record = scanFile(copy, parseFindArgs([...args, "--write"]), tables, scratch);
    return { name, before, record, written: readFileSync(copy, "utf8") };
  });
}

/**
 * Every fixture kind holds `expected` in place of `sentence` (and nothing else changed), with no review;
 * in Markdown the morph line under the example is regenerated. `refused` are the rewritten spans the
 * current parser refuses: each is a parse error, and its example is left as written.
 */
function assertWritten(args: string[], sentence: string, expected: string, refused: string[] = []) {
  for (const { name, before, record, written } of writeEach(args)) {
    assert.deepEqual(record.reviews, [], name);
    assert.deepEqual(
      record.parseErrors.map((e) => e.span.trim()),
      refused,
      name,
    );
    let want = before.replace(sentence, expected);
    if (name.endsWith(".md") && sentence === PLAIN) {
      want = want.replace(morphGlossLine(sentence, tables), morphGlossLine(expected, tables));
    }
    assert.equal(written, want, name);
  }
}

describe("edit flags through the pass", () => {
  it("--replace writes the template on each highlighted word", () => {
    assertWritten(["--word", ab("raw=blezahol", "blezahol"), "--replace", "d{root}{ending}"], GAP, GAP, [
      ab("zazozon vowurol ul dezahol."),
    ]);
    assertWritten(["--word", ab("raw=bezahol", "bezahol"), "--replace", "d{root}{ending}"], PLAIN, ab("zazozon vowurol dezahol."));
  });

  it("--order swaps a hit's terms and leaves a gap's words in place", () => {
    assertWritten(["--seq", "role=z", "role=v", "role=b", "--order", "2,1,3"], PLAIN, ab("vowurol zazozon bezahol."));
    assertWritten(["--seq", "role=z", "role=v", "...", ab("raw=ul", "ul"), "--order", "2,1,3"], GAP, ab("vowurol zazozon ul blezahol."));
  });

  it("--insert-before and --insert-after write next to the hit's term", () => {
    const seq = ["--seq", ab("raw=vowurol", "vowurol"), ab("raw=bezahol", "bezahol")];
    assertWritten([...seq, "--insert-before", ab("2:hadurom")], PLAIN, ab("zazozon vowurol hadurom bezahol."));
    assertWritten([...seq, "--insert-after", ab("1:hadurom")], PLAIN, ab("zazozon vowurol hadurom bezahol."));
  });

  it("--delete removes the term with one separator", () => {
    assertWritten(["--word", ab("raw=zol", "zol"), "--delete", "1"], JOIN, ab("zazozon vowurol."));
  });

  it("--replace '' removes each matched word with one separator, as --delete does", () => {
    assertWritten(["--word", ab("raw=zol", "zol"), "--replace", ""], JOIN, ab("zazozon vowurol."));
    assertWritten(["--word", ab("raw=bezahol", "bezahol"), "--replace", ""], PLAIN, ab("zazozon vowurol."));
  });

  it("--map with --order applies both to the original parse", () => {
    assertWritten(["--seq", "role=z", "role=z", "role=v", "--order", "3,1,2", "--map", "series=o:e"], JOIN, ab("vowurol zazozon zel."));
  });

  it("lists each rewritten example that has a free gloss, in the dry run and after --write", () => {
    const args = ["--seq", ab("raw=vowurol", "vowurol"), ab("raw=bezahol", "bezahol"), "--insert-before", ab("2:hadurom")];
    const expected = [{ line: 2, from: PLAIN, to: ab("zazozon vowurol hadurom bezahol."), gloss: ab("Azozon walks the station.", "Azozon") }];
    const dry = fixtureCopy("edits.tsv");
    const before = readFileSync(dry, "utf8");
    const record = scanFile(dry, parseFindArgs(args), tables, scratch);
    assert.deepEqual(record.freeGlosses.map(({ file: _, ...g }) => g), expected);
    assert.equal(readFileSync(dry, "utf8"), before, "a dry run writes nothing");
    const written = writeEach(args);
    assert.deepEqual(written.find((w) => w.name === "edits.tsv")!.record.freeGlosses.map(({ file: _, ...g }) => g), expected);
    // The Markdown and source fixtures hold no free gloss beside the example.
    for (const w of written.filter((w) => w.name !== "edits.tsv")) assert.deepEqual(w.record.freeGlosses, [], w.name);
  });

  it("leaves a struck-out example as written and reviews it, whatever the edit", () => {
    for (const args of [
      ["--seq", "role=z", "role=z", "role=v", "--order", "3,1,2"],
      ["--word", "series=o", "--map", "series=o:e"],
    ]) {
      const copy = fixtureCopy("never-rewrite.md");
      const before = readFileSync(copy, "utf8");
      const record = scanFile(copy, parseFindArgs([...args, "--write"]), tables, scratch);
      const written = readFileSync(copy, "utf8");
      assert.ok(written.includes(ab("~~`zazozon zol vowurol ol bluwen bel.`~~")), args.join(" "));
      assert.ok(written.includes(ab("<!-- lint: fragment --> `zazozon zol buwen`")), args.join(" "));
      assert.notEqual(written, before, "the plain example is rewritten");
      assert.ok(record.reviews.some((r) => r.line === 5 && r.message === "deliberately wrong: struck out"), args.join(" "));
      assert.ok(record.freeGlosses.every((g) => g.line !== 5));
    }
  });
});

/** Old join spellings the stub reads, each with its current same-length twin and old series letter. */
const OLD_WORDS: Record<string, { twin: string; series: string }> = { [OLD_JOIN]: { twin: ab("bel"), series: "i" } };

function isLexWord(node: object): node is LexWord {
  return "raw" in node && "family" in node && "reading" in node;
}

/** The parser at an older commit, as in `from.test.ts`: it reads `OLD_JOIN` as the join word `bel` with series `i`. */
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
  const copiesOf = new Map<object, LexWord>();
  const seen = new Set<object>();
  const restore = (node: unknown): unknown => {
    if (typeof node !== "object" || node === null) return node;
    if (isLexWord(node)) {
      const entry = node.at === undefined ? undefined : old.get(node.at);
      if (!entry || node.raw !== entry.twin || node.family.kind !== "joinMarker") return node;
      if (!copiesOf.has(node)) copiesOf.set(node, { ...node, raw: asSpelling(entry.raw), family: { ...node.family, series: entry.series as Series } });
      return copiesOf.get(node);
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

describe("--from with the edit flags", () => {
  const OLD = ab(`zazozon zol vowurol ol bluwen ${OLD_JOIN}.`);
  const oldCopy = (): string => {
    const copy = join(scratch, `${copies++}-from-old.md`);
    writeFileSync(copy, oldPage());
    return copy;
  };

  it("reorders the old form the REV parser matched and writes what the current parser reads", () => {
    const copy = oldCopy();
    const before = readFileSync(copy, "utf8");
    const args = ["--seq", ab("raw=zazozon", "zazozon"), ab("raw=zol", "zol"), "role=v", "...", "series=i", "--order", "3,1,2,4", "--map", "series=i:e"];
    const record = runPass([copy], parseFindArgs(["--from", "HEAD", ...args, "--write"]), tables, stub);
    assert.deepEqual(record.parseErrors, []);
    assert.equal(readFileSync(copy, "utf8"), before.replaceAll(OLD, ab("vowurol zazozon zol ol bluwen bel.")));
    assert.deepEqual(runPass([copy], parseFindArgs(["--from", "HEAD"]), tables, stub).results, []);
  });

  it("reports a reorder the current parser also refuses and leaves it as written", () => {
    const copy = oldCopy();
    const before = readFileSync(copy, "utf8");
    const args = ["--from", "HEAD", "--seq", ab("raw=zazozon", "zazozon"), ab("raw=zol", "zol"), "role=v", "--order", "3,1,2", "--write"];
    const record = runPass([copy], parseFindArgs(args), tables, stub);
    assert.deepEqual(
      record.parseErrors.map((e) => [e.line, e.reason]),
      [
        [3, "does not parse"],
        [11, "does not parse"],
      ],
    );
    // The examples with no old form reorder and parse; the two with the old word are left as written.
    const expected = before
      .replace(ab("`zazozon zol vowurol ol bluwen bel.`"), ab("`vowurol zazozon zol ol bluwen bel.`"))
      .replace(ab("`zazozon zol vowurol.`"), ab("`vowurol zazozon zol.`"));
    assert.equal(readFileSync(copy, "utf8"), expected);
  });

  it("leaves a struck-out example out of the broken listing", () => {
    const file = join(scratch, "from-struck.md");
    writeFileSync(file, `Old form: \`${OLD}\`\n\nNot ~~\`${OLD}\`~~ any more.\n`);
    const record = runPass([file], parseFindArgs(["--from", "HEAD"]), tables, stub);
    assert.deepEqual(
      record.results.map((r) => r.line),
      [1],
    );
  });
});
