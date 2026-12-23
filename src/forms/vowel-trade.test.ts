// test-process: own
/**
 * A trade of the vowel series committed to the tree (grammar-tables.md#code-table): three pairs of `form.vowelSeries`
 * trade spellings (`a` and `e`, `o` and `ue`, `u` and `ae`) in the form table itself, before anything reads it, so the
 * default inventory is the traded one, as after a committed trade, and the word parser is built from it, as
 * `npm run generate:word` would write it. Every reading, construction id and gloss stays as it was: a seam vowel is its
 * job in the word tree, and only its spelling moved. A hook takes its column's vowels, the closed hooks respelled with
 * them (test-trades.ts), and a join word, a bare restrictor and a number marker take theirs; the roots keep their
 * spellings. The file runs in a process of its own, since the trade is the process's default.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { VOWEL_SERIES_FORMS } from "../grammar/forms/vowel-series.js";
import { commitPartTrade } from "./test-trades.js";

// The trade, before any module that reads the form tables is loaded: each import below runs after it. A single vowel
// names its letter (`same`), so its traded member is written out.
const TRADED: Readonly<Record<string, string>> = { open: "e", front: "a", back: "ue", closeFront: "o", close: "ae", openFront: "u" };
const members: { job: string; form?: string; same?: string }[] = VOWEL_SERIES_FORMS.members;
members.forEach(({ job }, i) => {
  if (Object.hasOwn(TRADED, job)) members[i] = { job, form: TRADED[job]! };
});
await commitPartTrade({ vowels: { a: "e", e: "a", o: "ue", ue: "o", u: "ae", ae: "u" } });

const { defaultFormInventory } = await import("./inventory.js");
const { createClassifyTables } = await import("../parse/classify.js");
const { builtWordParser } = await import("./word-grammar.js");
const { memberOfText, memberText } = await import("./set-jobs.js");
const { parseWithTables } = await import("../parse/parse-core.js");
const { morphGlossLine } = await import("../parse/morph-gloss.js");
const { buildGlossIndex, glossToAgeben } = await import("../parse/gloss-inverse.js");
const { readText } = await import("../interpret/read.js");
const { formatReadings } = await import("../interpret/cli.js");
const { readData } = await import("../repo-paths.js");

const inventory = defaultFormInventory();
const tables = createClassifyTables(readData("lexicon-published.csv"), readData("lexicon-overlays.csv"), readData("lexicon-compounds.csv"), inventory, builtWordParser(inventory));

/** The construction ids of a word a seam vowel stands in, and those that name one by its job. */
const VOWEL_IDS = /^(sake|pointer|scope|resolve)\.|^word\.(xFamily|family\.(say|tag))/;

/** What a text gives: its morph gloss, the ids of its seam vowels and its readings. */
function valuesOf(text: string) {
  const parsed = parseWithTables(text, tables, { constructions: true });
  return {
    gloss: morphGlossLine(text, tables, { strict: true, parsed }),
    ids: parsed.constructions!.filter((id) => VOWEL_IDS.test(id)).join(" "),
    readings: formatReadings(readText(text, tables)).map((line) => line.trim()),
  };
}

// Each traded text, and what its untraded spelling (`… zwuzer vehohel.` for the first) gives on the tree as it stands, its
// readings spelled as the trade spells their words.
const CASES = [
  // A role pointer's reach and pointer.
  {
    text: "zazozon zalazun zel vowurol. zwaezar vehohel.",
    gloss: "[z-Azozon | z-Alazun | z-and] | v-walk . z-←episode-agent.same | v-sit",
    ids: "pointer.part.subject pointer.scope.close pointer.vowel.front resolve.pointer.bound word.xFamily.pointer",
    readings: ["t:0.0", "claim verb vowurol | z list zel(zazozon (named), zalazun (named))", "t:0.1", "claim verb vehohel | z pronoun zwaezar -> list zel(zazozon (named), zalazun (named))", 'link anaphor anaphor:pointer "zwaezar"'],
  },
  // A feeling word's stance and urge.
  {
    text: "zuwen vudurol thuwathemem.",
    gloss: "z-speaker | v-dance | th-competence-met-for-a-while-STAYING-LINGERING",
    ids: "sake.emotion sake.ending.open.abstract sake.stance.open word.xFamily.sake",
    readings: ["t:0.0", 'frame sake lexReading:sake "thuwathemem"', "claim verb vudurol | z speaker zuwen", 'link speaker slot:speaker "zuwen"'],
  },
  // A say word's reach and answer.
  {
    text: "zazozon vowurol hwaevem.",
    gloss: "z-Azozon | v-walk | h-episode-event-ALLOW-said",
    ids: "word.family.say",
    readings: ["t:0.0", 'frame say wordFamily:say "hwaevem" party speaker hwaevem', "claim verb vowurol | z zazozon (named)"],
  },
  // A tag.
  {
    text: "zodozel zwel vowurol. zwer vehohel.",
    gloss: "[z-dog | z-tag.A] | v-walk . z-←tag.A | v-sit",
    ids: "resolve.tag.bound word.family.tag",
    readings: ["t:0.0", 'frame binder slot:newMember "zodozel" hosted zodozel', "claim verb vowurol | z zodozel", 'link tag slot:tag "zwel"', "t:0.1", "claim verb vehohel | z pronoun zwer -> zodozel", 'link anaphor anaphor:tag "zwer"'],
  },
  // A label reach of two vowels.
  {
    text: "zazozon gonumuthol blalazun.",
    gloss: "z-Azozon | [g-angry-th-except-pair | bl-Alazun]",
    ids: "scope.vowel.closeFront word.xFamily.scope",
    readings: ["t:0.0", "claim verb - | z zazozon (named) | pred gonumuthol {adjective slot:adj gonumuthol of blalazun (named)}"],
  },
  // An ability.
  {
    text: "zalazun vozuyexal.",
    gloss: "z-Alazun | v-sing-unable-modifiable",
    ids: "word.xFamily.ability",
    readings: ["t:0.0", 'claim verb vozuyexal (ability xFamily:ability "vozuyexal") | z zalazun (named)'],
  },
  // A lateral's landmark.
  {
    text: "zodozel vehohel gazuhothal blohahal.",
    gloss: "z-dog | v-sit | [g-south-th-landmark | bl-house]",
    ids: "word.xFamily.lateral",
    readings: ["t:0.0", 'frame binder slot:newMember "zodozel" hosted zodozel', "claim verb vehohel | z zodozel | pred gazuhothal {adjective slot:adj gazuhothal of blohahal}"],
  },
  // A label reach after a hook prefix on a column the trade leaves.
  {
    text: "zalazun guoxuvuvuthael.",
    gloss: "z-Alazun | g-against-x-fight-th-episode",
    ids: "scope.vowel.close word.xFamily.hookPrefix",
    readings: ["t:0.0", "claim verb - | z zalazun (named) | pred guoxuvuvuthael {adjective slot:adj guoxuvuvuthael}"],
  },
  // A hook prefix and a hooked join on traded columns, and a hook word on another.
  {
    text: "zalazun goxuvuvul.",
    gloss: "z-Alazun | g-through-x-fight",
    ids: "word.xFamily.hookPrefix",
    readings: ["t:0.0", "claim verb - | z zalazun (named) | pred goxuvuvul {adjective slot:adj goxuvuvul}"],
  },
  {
    text: "zaxual bledohel vehohel.",
    gloss: "[z-at-x-everything | bl-table] | v-sit",
    ids: "",
    readings: ["t:0.0", 'frame binder joinSeries:everythingBut "zaxual" hosted list zaxual() {bound word:hookedJoin zaxual bledohel of bledohel}', "claim verb vehohel | z list zaxual() {bound word:hookedJoin zaxual bledohel of bledohel}"],
  },
  // A bare restrictor, and a join word on a pair.
  {
    text: "zazozon zalazun zul vehohel hel.",
    gloss: "[z-Azozon | z-Alazun | z-and/or] | v-sit | h-never",
    ids: "",
    readings: ["t:0.0", 'frame occasion lexReading:restrictor "hel"', "claim verb vehohel | z list zul(zazozon (named), zalazun (named))"],
  },
  {
    text: "zazozon vehohel ul blehohel.",
    gloss: "z-Azozon | v-sit | [on | bl-chair]",
    ids: "",
    readings: ["t:0.0", 'frame binder slot:newMember "blehohel" hosted blehohel', "claim verb vehohel | z zazozon (named)", "detail place hookJob:extraNoun ul of blehohel"],
  },
];

describe("a trade of three vowel series pairs committed to the tree", () => {
  it("spells each traded vowel and reads each spelling back as its job, the roots' letters as they were", () => {
    for (const [job, form] of Object.entries(TRADED)) {
      assert.equal(memberText("form.vowelSeries", job as never), form);
      assert.equal(memberOfText("form.vowelSeries", form), job);
    }
    assert.equal(memberText("form.letter", "openVowel"), "a");
  });

  it("spells each join series, bare restrictor, range vowel, number marker and hook from its vowels, so none keeps the old one", () => {
    const series = ["and", "rankMore", "not", "andOr", "anythingBut", "everythingBut"] as const;
    assert.deepEqual(series.map((job) => memberText("parser.JOIN_SERIES_CONSTRUCTIONS", job)), ["e", "ue", "ae", "u", "o", "ua"]);
    assert.deepEqual((["never", "always", "anytime", "preferredTime"] as const).map((job) => memberText("parser.TIME_JOINS", job)), ["el", "ual", "ar", "uer"]);
    assert.deepEqual((["secondEndOut", "bothEndsIn"] as const).map((job) => memberText("parser.SPAN_VOWELS", job)), ["o", "oe"]);
    assert.deepEqual((["plus", "minus", "rank", "rankFromEnd"] as const).map((job) => memberText("form.numberMarker", job)), ["re", "rae", "rue", "ruo"]);
    assert.deepEqual((["in", "inNamed", "at"] as const).map((job) => memberText("parser.HOOK_EXTRA_NOUN", job)), ["el", "en", "al"]);
  });

  const index = buildGlossIndex(tables);
  for (const { text, ...expected } of CASES) {
    it(`reads ${text} as its untraded spelling reads, and its gloss back to it`, () => {
      assert.deepEqual(valuesOf(text), expected);
      // A one-sentence gloss reads back with no closing period.
      assert.equal(glossToAgeben(expected.gloss, tables, index).replace(/\.$/, ""), text.replace(/\.$/, ""));
    });
  }
});
