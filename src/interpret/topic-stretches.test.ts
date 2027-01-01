import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { readText } from "./read.js";
import { topicStretches, type TopicStretch } from "./topic-stretches.js";
import type { Term } from "./types.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();

const stretchesOf = (text: string): TopicStretch[] => topicStretches(readText(text, tables), tables.inventory);

/** Each stretch as its topic word (or null), its reading ids and its topic pronouns' spellings. */
const summary = (stretches: TopicStretch[]): [string | null, string[], string[]][] =>
  stretches.map((stretch) => [
    stretch.topic ? stretch.topic.link.words[0]!.raw : null,
    stretch.readings.map((reading) => reading.id),
    stretch.pronouns.map((term) => (term.kind === "pronoun" ? term.word.raw : term.kind)),
  ]);

describe("topicStretches", () => {
  it("gives no stretches for no readings", () => {
    assert.deepEqual(topicStretches([], tables.inventory), []);
  });

  it("keeps a passage with no topic word in one stretch with no topic", () => {
    assert.deepEqual(summary(stretchesOf(ab("zazozon vowurol. zalazun veruvol."))), [[null, ["t:0.0", "t:0.1"], []]]);
  });

  it("keeps one topic over the sentences after it", () => {
    const stretches = stretchesOf(ab("xazozon zalen vowurol. zalazun veruvol. zalen vehohel."));
    assert.deepEqual(summary(stretches), [[ab("xazozon"), ["t:0.0", "t:0.1", "t:0.2"], [ab("zalen"), ab("zalen")]]]);
    assert.deepEqual([stretches[0]!.topic!.root, stretches[0]!.topic!.link.key], ["azozo", "unit:linker"]);
  });

  it("opens a stretch with no topic at a clearing linker", () => {
    for (const clear of [ab("xavedam"), ab("xevewom")]) {
      const stretches = stretchesOf(ab(`xazozon zazozon vowurol. ${clear} zodozel veruvol.`));
      assert.deepEqual(summary(stretches), [
        [ab("xazozon"), ["t:0.0"], []],
        [null, ["t:0.1"], []],
      ]);
    }
  });

  it("goes back to an earlier topic on a return", () => {
    const stretches = stretchesOf(ab("xazozon zalen vowurol. xalazun zalen veruvol. xazozor zalen vehohel."));
    assert.deepEqual(
      stretches.map((stretch) => [stretch.topic?.root, stretch.readings.map((reading) => reading.id)]),
      [
        ["azozo", ["t:0.0"]],
        ["alazu", ["t:0.1"]],
        ["azozo", ["t:0.2"]],
      ],
    );
    assert.equal(stretches[2]!.topic, stretches[0]!.topic, "the return reopens the first stretch's topic");
  });

  it("goes back past a clear to the topic before it", () => {
    const stretches = stretchesOf(ab("xalazun zalen varuyol. xavedam zazozon danal vayebel. xalazur zalen vezuyol."));
    assert.deepEqual(
      stretches.map((stretch) => stretch.topic?.root ?? null),
      ["alazu", null, "alazu"],
    );
    assert.equal(stretches[2]!.topic, stretches[0]!.topic);
  });

  it("opens a stretch on its own topic when a return names an earlier word that was no topic", () => {
    const stretches = stretchesOf(ab("zazozon vowurol. zalazun veruvol. xowuror zazozon dodozel vayebel."));
    assert.deepEqual(summary(stretches), [
      [null, ["t:0.0", "t:0.1"], []],
      [ab("xowuror"), ["t:0.2"], []],
    ]);
    assert.deepEqual([stretches[1]!.topic!.root, stretches[1]!.topic!.label], ["owuro", "walk"]);
  });

  it("sets no topic on a return that resumes a sentence linker", () => {
    assert.deepEqual(summary(stretchesOf(ab("zalazun vuvuvul. xahom zazozon veruvol. xahor zahelan vehohel."))), [
      [null, ["t:0.0", "t:0.1", "t:0.2"], []],
    ]);
  });

  it("opens a topic span's stretch on its span word", () => {
    assert.deepEqual(
      stretchesOf(ab("glegol x[odoze] zalen gamezem.")).map((s) => [s.topic?.link.key, s.topic?.link.values?.["payload"], s.pronouns.length]),
      [["unit:linker", "odoze", 1]],
    );
  });

  it("holds each topic pronoun bound to the stretch's topic", () => {
    const stretches = stretchesOf(ab("xazozon zalen dalazun vayebel. zalazur vezuyol balen. zalen veruvol."));
    assert.equal(stretches.length, 1);
    const [stretch] = stretches;
    assert.deepEqual(
      stretch!.pronouns.map((term) => (term.kind === "pronoun" ? term.word.raw : term.kind)),
      [ab("zalen"), ab("balen"), ab("zalen")],
    );
    const anaphors = stretch!.readings.flatMap((reading) => reading.links.filter((link) => link.key === "anaphor:topic"));
    for (const term of stretch!.pronouns as Extract<Term, { kind: "pronoun" }>[]) {
      assert.equal(term.sort, "topic");
      const anaphor = anaphors.find((link) => link.words[0] === term.word);
      assert.ok(anaphor?.bind, `${term.word.raw} has its anaphor link`);
      assert.equal(anaphor.bind.antecedent, stretch!.topic!.link.words[0], `${term.word.raw} is bound to the topic word`);
    }
  });
});
