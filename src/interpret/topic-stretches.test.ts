import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { readText } from "./read.js";
import { topicStretches, type TopicStretch } from "./topic-stretches.js";
import type { Term } from "./types.js";

const tables = loadDefaultTables();

const stretchesOf = (text: string): TopicStretch[] => topicStretches(readText(text, tables));

/** Each stretch as its topic word (or null), its reading ids and its topic pronouns' spellings. */
const summary = (stretches: TopicStretch[]): [string | null, string[], string[]][] =>
  stretches.map((stretch) => [
    stretch.topic ? stretch.topic.link.words[0]!.raw : null,
    stretch.readings.map((reading) => reading.id),
    stretch.pronouns.map((term) => (term.kind === "pronoun" ? term.word.raw : term.kind)),
  ]);

describe("topicStretches", () => {
  it("gives no stretches for no readings", () => {
    assert.deepEqual(topicStretches([]), []);
  });

  it("keeps a passage with no topic word in one stretch with no topic", () => {
    assert.deepEqual(summary(stretchesOf("zazozon vowurol. zalazun veruvol.")), [[null, ["t:0.0", "t:0.1"], []]]);
  });

  it("keeps one topic over the sentences after it", () => {
    const stretches = stretchesOf("xazozon zalen vowurol. zalazun veruvol. zalen vehohel.");
    assert.deepEqual(summary(stretches), [["xazozon", ["t:0.0", "t:0.1", "t:0.2"], ["zalen", "zalen"]]]);
    assert.equal(stretches[0]!.topic!.root, "azozo");
    assert.equal(stretches[0]!.topic!.link.key, "unit:linker");
  });

  it("opens a stretch with no topic at a clearing linker", () => {
    for (const clear of ["xavedam", "xevewom"]) {
      const stretches = stretchesOf(`xazozon zazozon vowurol. ${clear} zodozel veruvol.`);
      assert.deepEqual(summary(stretches), [
        ["xazozon", ["t:0.0"], []],
        [null, ["t:0.1"], []],
      ]);
    }
  });

  it("goes back to an earlier topic on a return", () => {
    const stretches = stretchesOf("xazozon zalen vowurol. xalazun zalen veruvol. xazozor zalen vehohel.");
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
    const stretches = stretchesOf("xalazun zalen varuyol. xavedam zazozon danal vayebel. xalazur zalen vezuyol.");
    assert.deepEqual(
      stretches.map((stretch) => stretch.topic?.root ?? null),
      ["alazu", null, "alazu"],
    );
    assert.equal(stretches[2]!.topic, stretches[0]!.topic);
  });

  it("opens a stretch on its own topic when a return names an earlier word that was no topic", () => {
    const stretches = stretchesOf("zazozon vowurol. zalazun veruvol. xowuror zazozon dodozel vayebel.");
    assert.deepEqual(summary(stretches), [
      [null, ["t:0.0", "t:0.1"], []],
      ["xowuror", ["t:0.2"], []],
    ]);
    const topic = stretches[1]!.topic!;
    assert.equal(topic.root, "owuro");
    assert.equal(topic.label, "walk");
  });

  it("sets no topic on a return that resumes a sentence linker", () => {
    assert.deepEqual(summary(stretchesOf("zalazun vuvuvul. xahom zazozon veruvol. xahor zahelan vehohel.")), [
      [null, ["t:0.0", "t:0.1", "t:0.2"], []],
    ]);
  });

  it("opens a topic span's stretch on its span word", () => {
    const stretches = stretchesOf("glegol x[odoze] zalen gamezem.");
    assert.equal(stretches.length, 1);
    assert.equal(stretches[0]!.topic!.link.key, "unit:linker");
    assert.equal(stretches[0]!.topic!.link.values?.["payload"], "odoze");
    assert.equal(stretches[0]!.pronouns.length, 1);
  });

  it("holds each topic pronoun bound to the stretch's topic", () => {
    const stretches = stretchesOf("xazozon zalen dalazun vayebel. zalazur vezuyol balen. zalen veruvol.");
    assert.equal(stretches.length, 1);
    const [stretch] = stretches;
    assert.deepEqual(
      stretch!.pronouns.map((term) => (term.kind === "pronoun" ? term.word.raw : term.kind)),
      ["zalen", "balen", "zalen"],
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
