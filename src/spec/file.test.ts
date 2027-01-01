import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { parseSpec, readSpec, sentenceOf } from "./file.js";
import { ab } from "../ageben-marks.js";

const here = dirname(fileURLToPath(import.meta.url));
const tables = loadDefaultTables();
const fixture = join(here, "fixtures", "ir.spec.ab");

describe("readSpec", () => {
  const spec = readSpec(fixture, tables);

  it("reads every sentence, its id its tag or its line", () => {
    assert.deepEqual(
      spec.sentences.map((s) => s.id),
      ["q1", "n1", "t1", "nr1", "r1", "d1", "w1", "s1", "f1", "tp1", "L45", "o1"],
    );
    assert.deepEqual(spec.sentences.map((s) => s.turn), [...spec.sentences.keys()]);
    assert.equal(spec.sentences.find((s) => s.id === "L45")?.text, ab("zalazun veruvol."));
    assert.deepEqual(spec.rejected, []);
    assert.equal(spec.path, fixture);
  });

  it("pairs each English line with the sentence before it", () => {
    assert.equal(spec.sentences[0]?.english, ab("What does Ahelan see?", "Ahelan"));
    assert.equal(spec.sentences.find((s) => s.id === "L45")?.english, ab("Alazun runs.", "Alazun"));
    assert.ok(spec.sentences.every((s) => s.english));
  });

  it("builds one log entry per sentence", () => {
    assert.deepEqual(spec.log.entries.map((e) => e.at), spec.sentences.map((s) => s.turn));
    assert.ok(spec.log.entries.every((e) => e.readings.length > 0));
  });
});

describe("parseSpec", () => {
  it("joins several English lines and skips comments and blanks", () => {
    const spec = parseSpec(ab("# a comment\n\n@ a\nzalazun veruvol.\n= Alazun\n= runs.\nzahelan vowurol.\n", "zalazun veruvol", "Alazun", "zahelan vowurol"), "x.ab", tables);
    assert.deepEqual(
      spec.sentences.map(({ id, line, english }) => ({ id, line, english })),
      [
        { id: "a", line: 4, english: ab("Alazun runs.", "Alazun") },
        { id: "L7", line: 7, english: undefined },
      ],
    );
  });

  it("keeps the speaker a `Name:` line sets", () => {
    const spec = parseSpec(ab("Ahelan: zalazun veruvol.\n"), "x.ab", tables);
    assert.equal(spec.sentences[0]?.text, ab("zalazun veruvol."));
    assert.equal(spec.log.entries[0]?.speaker, ab("Ahelan", "Ahelan"));
  });

  it("names the line of a `---`, `?` or stray English line, or a repeated id", () => {
    assert.throws(() => parseSpec(ab("zalazun veruvol.\n---\nzahelan vowurol.\n"), "x.ab", tables), /^Error: x\.ab:2: /);
    assert.throws(() => parseSpec(ab("zalazun veruvol.\n? zalazun veruvol.\n"), "x.ab", tables), /^Error: x\.ab:2: /);
    assert.throws(() => parseSpec(ab("= Alazun runs.\nzalazun veruvol.\n", "Alazun", "zalazun veruvol"), "x.ab", tables), /^Error: x\.ab:1: /);
    assert.throws(() => parseSpec(ab("@ a\nzalazun veruvol.\n@ a\nzahelan vowurol.\n", "zalazun veruvol", "zahelan vowurol"), "x.ab", tables), /^Error: x\.ab:4: .*line 2/);
  });

  it("lists a sentence the log rejects, with its id and line", () => {
    const spec = parseSpec(ab("zalazun veruvol.\n@ bad\nzalen veruvol.\n", "zalazun veruvol", "zalen veruvol"), "x.ab", tables);
    assert.deepEqual(spec.rejected, [
      { id: "bad", line: 3, error: ab("zalen: the topic pronoun needs a topic set by an /x/ word in the current talk — topic.md#topic-pronoun", "zalen") },
    ]);
    assert.deepEqual(
      spec.sentences.map((s) => s.id),
      ["L1", "bad"],
    );
  });
});

describe("sentenceOf", () => {
  const spec = readSpec(fixture, tables);

  it("gives the sentence of a reading id, a nested clause path included", () => {
    const entry = spec.log.entries[3]!;
    const id = entry.readings[0]!.id;
    assert.deepEqual([sentenceOf(spec, id), sentenceOf(spec, `${id}/m1/q2.0`)], [spec.sentences[entry.at], spec.sentences[entry.at]]);
  });

  it("gives none for a reading the log does not hold", () => {
    assert.equal(sentenceOf(spec, "t:99.0"), undefined);
  });
});
