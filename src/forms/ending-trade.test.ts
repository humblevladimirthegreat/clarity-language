// test-process: own
/**
 * A trade of two word endings committed to the tree (form-tables.md#code-table): `concrete` and `named` of
 * `parser.WORD_ENDING_CONSTRUCTIONS` trade spellings in the form table itself, before anything reads it, so the default
 * inventory is the traded one, as after a committed trade, and the word parser is built from it, as
 * `npm run generate:word` would write it, and the closed words and overlay senses are respelled with it (test-trades.ts).
 * Every reading and row key stays as it was: a word's ending is its job, and
 * only its spelling moved. A name's gloss label is the name as written, so it takes the traded ending (`zazozol` is
 * `z-Azozol`), and the glosser reads it back to the traded word. The file runs in a process of its own, since the trade
 * is the process's default.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { WORD_ENDING_CONSTRUCTIONS_FORMS } from "../grammar/forms/word-ending-constructions.js";
import { commitPartTrade } from "./test-trades.js";

// The trade, before any module that reads the form tables is loaded: each import below runs after it.
const members: { job: string; form?: string }[] = WORD_ENDING_CONSTRUCTIONS_FORMS.members;
const concrete = members.find((member) => member.job === "concrete")!;
const named = members.find((member) => member.job === "named")!;
const [concreteLetter, namedLetter] = [named.form!, concrete.form!];
[concrete.form, named.form] = [concreteLetter, namedLetter];
const tradedOverlays = await commitPartTrade({ endings: { [namedLetter]: concreteLetter, [concreteLetter]: namedLetter } });

const { defaultFormInventory } = await import("./inventory.js");
const { createClassifyTables } = await import("../parse/classify.js");
const { builtWordParser } = await import("./word-grammar.js");
const { ENDING } = await import("../grammar/jobs.generated.js");
const { memberOfText, memberText } = await import("./set-jobs.js");
const { parseWithTables } = await import("../parse/parse-core.js");
const { morphGlossLine } = await import("../parse/morph-gloss.js");
const { readText } = await import("../interpret/read.js");
const { formatReadings } = await import("../interpret/cli.js");
const { readData } = await import("../repo-paths.js");
const { visitResult } = await import("../parse/ast-walk.js");
const { buildGlossIndex, glossToAgeben } = await import("../parse/gloss-inverse.js");
const { nameLabel } = await import("./name-labels.js");
const { asSpelling } = await import("./spelling.js");
const { slotDomains } = await import("../round-trip/variants.js");
const { coveredByEndingNote } = await import("../flashcards.js");
const { keywordStem } = await import("../claritish-keywords.js");
const { holderHost } = await import("../english-helper/detectors.js");
const { DEFAULT_SELF_NAME, DEFAULT_SELF_ROOT } = await import("../learner-name.js");
const { unreadableOldRoots } = await import("../retie/map.js");
const { looksLikeFullSpelledWord } = await import("../lint/ageben-words.js");
const { onEnding } = await import("./word-endings.js");
const { wordShapeHit } = await import("./word-shape-rows.js");
const { written } = await import("./test-spelling.js");

const inventory = defaultFormInventory();
const tables = createClassifyTables(readData("lexicon-published.csv"), tradedOverlays(readData("lexicon-overlays.csv")), readData("lexicon-compounds.csv"), inventory, builtWordParser(inventory));

/** A text written as it reads after the trade, as the tree spells it. */
const traded = (text: string): string => written(text, ["parser.WORD_ENDING_CONSTRUCTIONS", "concrete", "named"]);

/** A gloss as the tree spells its names; its other words are English (`on`), which a hook can be spelled like. */
const tradedNames = (gloss: string): string => gloss.replace(/[A-Z][a-z]+/g, (name) => traded(name));

/** A reading line as the tree spells its words, each alone: most stand in quotes or parentheses. */
const tradedWords = (line: string): string => line.replace(/[a-z]+/g, (word) => traded(word));

/** What a text gives: each word's ending, its morph gloss, the word constructions it used, and its readings. */
function valuesOf(text: string) {
  const parsed = parseWithTables(text, tables, { constructions: true });
  const endings: string[] = [];
  visitResult(parsed, { word: (word) => endings.push(word.ending ?? "none") });
  return {
    endings,
    gloss: morphGlossLine(text, tables, { strict: true, parsed }),
    words: parsed.constructions!.filter((id) => id.startsWith("word.")),
    readings: formatReadings(readText(text, tables)).map((line) => line.trim()),
  };
}

// Each traded text, and what its untraded spelling gives on the tree as it stands (`zazozon vowurol.` for the first),
// its readings spelled as the trade spells their words.
const CASES = [
  {
    text: "zazozol vowuron.",
    endings: ["named", "concrete"],
    gloss: "z-Azozol | v-walk",
    words: ["word.ending.concrete", "word.ending.named", "word.family.content", "word.reading.ordinary"],
    readings: ["t:0.0", "claim verb vowuron | z zazozol (named)"],
  },
  {
    text: "zazozon vowuron.",
    endings: ["concrete", "concrete"],
    gloss: "z-swan | v-walk",
    words: ["word.ending.concrete", "word.family.content", "word.reading.ordinary"],
    readings: ["t:0.0", 'frame binder slot:newMember "zazozon" hosted zazozon', "claim verb vowuron | z zazozon"],
  },
  {
    text: "zazozol vowuron hwuvan.",
    endings: ["named", "concrete", "concrete"],
    gloss: "z-Azozol | v-walk | h-episode-event-ALLOW-rule",
    words: ["word.ending.concrete", "word.ending.named", "word.family.content", "word.family.say", "word.reading.ordinary"],
    readings: ["t:0.0", 'frame say wordFamily:say "hwuvan"', "claim verb vowuron | z zazozol (named)"],
  },
  // A hook word, a hooked join's hook, whose concrete ending the seam stands for, and a hook prefix's.
  {
    text: "zazozol vehohen aen blehohen.",
    endings: ["named", "concrete", "concrete", "concrete"],
    gloss: "z-Azozol | v-sit | [on | bl-chair]",
    words: ["word.bl", "word.ending.concrete", "word.ending.named", "word.family.content", "word.family.hook", "word.reading.ordinary"],
    readings: ["t:0.0", 'frame binder slot:newMember "blehohen" hosted blehohen', "claim verb vehohen | z zazozol (named)", "detail place hookJob:extraNoun aen of blehohen"],
  },
  {
    text: "zexuan bledohen vehohen.",
    endings: ["concrete", "concrete"],
    gloss: "[z-at-x-everything | bl-table] | v-sit",
    words: ["word.bl", "word.ending.concrete", "word.family.content", "word.family.joinMarker", "word.hookedJoin", "word.reading.join", "word.reading.ordinary"],
    readings: ["t:0.0", 'frame binder joinSeries:everythingBut "zexuan" hosted list zexuan() {bound word:hookedJoin zexuan bledohen of bledohen}', "claim verb vehohen | z list zexuan() {bound word:hookedJoin zexuan bledohen of bledohen}"],
  },
  {
    text: "zalazul guexuvuvun.",
    endings: ["named", "concrete"],
    gloss: "z-Alazul | g-through-x-fight",
    words: ["word.ending.concrete", "word.ending.named", "word.family.content", "word.family.x", "word.reading.ordinary", "word.xFamily.hookPrefix"],
    readings: ["t:0.0", "claim verb - | z zalazul (named) | pred guexuvuvun {adjective slot:adj guexuvuvun}"],
  },
  // An act and a polar word, a list verb's sense form, and a linker with a listener pronoun: each word of a data file on its traded ending.
  {
    text: "yen zazozol vowuron. yaon.",
    endings: ["concrete", "named", "concrete", "concrete"],
    gloss: "y-question | z-Azozol | v-walk . y-yes",
    words: ["word.ending.concrete", "word.ending.named", "word.family.content", "word.family.joinMarker", "word.reading.ordinary"],
    readings: ["t:0.0", 'frame force edge:force "yen"', "claim verb vowuron | z zazozol (named)", "t:1.0", "claim verb -", 'link polar edge:polar "yaon" -> t:0.0'],
  },
  {
    text: "zazozol daleden val.",
    endings: ["named", "concrete", "named"],
    gloss: "z-Azozol | d-apple | v-includes",
    words: ["word.ending.concrete", "word.ending.named", "word.family.content", "word.family.joinMarker", "word.reading.ordinary"],
    readings: ["t:0.0", 'frame binder slot:newMember "daleden" hosted daleden', "claim verb val | z zazozol (named) | d daleden"],
  },
  {
    text: "zazozol vowuron. xahon zawal vehohen.",
    endings: ["named", "concrete", "concrete", "named", "concrete"],
    gloss: "z-Azozol | v-walk . x-it-follows | z-listener | v-sit",
    words: ["word.ending.concrete", "word.ending.named", "word.family.content", "word.reading.ordinary"],
    readings: ["t:0.0", "claim verb vowuron | z zazozol (named)", "t:0.1", "claim verb vehohen | z listener zawal", 'link listener slot:listener "zawal"', 'link linker unit:linker "xahon" -> t:0.0'],
  },
  // A holder: its host's own ending inside the word, and its anchor's at the end.
  {
    text: "zalazul thebanazozol vudurun.",
    endings: ["named", "named", "concrete"],
    gloss: "z-Alazul | th-REPORTED.strong-Azozol | v-departure",
    words: ["word.ending.concrete", "word.ending.named", "word.family.content", "word.reading.ordinary", "word.xFamily.holder"],
    readings: [
      "t:0.0",
      'frame holder xFamily:holder "thebanazozol" party thebanazozol (named)',
      'frame stance overlay:evidential:stance "thebanazozol" member channel holderHost',
      "order xFamily:holder > overlay:evidential:stance:channel (wordShape)",
      "claim verb vudurun | z zalazul (named)",
    ],
  },
].map((one) => ({ ...one, text: traded(one.text), gloss: tradedNames(one.gloss), readings: one.readings.map((text) => tradedWords(text)) }));

describe("a trade of the concrete and the named ending committed to the tree", () => {
  it("spells concrete as named was and named as concrete was, and reads each spelling back as its job", () => {
    assert.deepEqual([memberText("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.concrete), memberText("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.named)], [concreteLetter, namedLetter]);
    assert.deepEqual([memberOfText("parser.WORD_ENDING_CONSTRUCTIONS", concreteLetter), memberOfText("parser.WORD_ENDING_CONSTRUCTIONS", namedLetter)], [ENDING.concrete, ENDING.named]);
  });

  it("spells each composed ending and degree word from its parts, so none keeps the old letter", () => {
    const endings = ["nameInstance", "standInLocked", "standInOpen", "standInNamed", "standInBack"] as const;
    const [open, resume, back] = [memberText("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.abstract), memberText("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.resume), memberText("form.letter", "dentalFricative")];
    assert.deepEqual(endings.map((job) => memberText("parser.WORD_ENDING_CONSTRUCTIONS", job)), [`${concreteLetter}${namedLetter}`, `${resume}${concreteLetter}`, `${resume}${open}`, `${resume}${namedLetter}`, `${resume}${back}`]);
    assert.deepEqual([memberText("parser.DEGREE_WORDS", "extremely"), memberText("parser.DEGREE_WORDS", "very")], ["wohalan", "welazem"].map((text) => traded(text)));
  });

  it("spells each hook from its column's vowels and its ending, and the approximate seam from its parts", () => {
    const hooks = ["in", "inNamed", "amid", "inThere", "toward", "towardNamed"] as const;
    assert.deepEqual(hooks.map((job) => memberText("parser.HOOK_EXTRA_NOUN", job)), ["an", "al", "am", "ar", "oen", "oel"].map((text) => traded(text)));
    assert.deepEqual([memberText("parser.HOOK_EXTRA_NOUN", "outOfThere"), memberText("form.wordMark", "approximateSeam")], [traded("uar"), `${memberText("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.abstract)}x`]);
  });

  it("spells each bare restrictor from its vowel and its ending", () => {
    assert.deepEqual((["never", "always", "neverAsFarAsKnown", "sometimes"] as const).map((job) => memberText("parser.TIME_JOINS", job)), ["an", "uan", "am", "ar"].map((text) => traded(text)));
  });

  for (const { text, ...expected } of CASES) {
    it(`reads ${text} as its untraded spelling reads, each word with its traded spelling's job`, () => {
      assert.deepEqual(valuesOf(text), expected);
    });
  }

  it("labels a name with the traded ending, a house-cast name too", () => {
    assert.equal(nameLabel("onure", inventory), traded("Onurel"));
    assert.equal(nameLabel("azozo", inventory), traded("Azozol"));
  });

  it("keeps the round trip's hook variants in the order of their members, so the cap keeps the same ones", () => {
    const domains = slotDomains(["al", "am", "an", "aon"].map((hook) => traded(`zazozol vowuron ${hook} blezahon.`)), tables);
    assert.deepEqual(domains.get("form|hook"), ["an", "am", "al", "aon"].map((text) => traded(text)));
  });

  it("finds the ending of a form with no parse by its job: a flashcard's, a keyword's, a holder's host, a name instance", () => {
    const { concrete, abstract, named, resume, nameInstance } = ENDING;
    assert.deepEqual([concrete, resume, abstract, named].map((ending) => coveredByEndingNote({ kind: "evidential", senseForm: asSpelling(onEnding("uge", ending)) })), [true, true, false, false]);
    assert.deepEqual([concrete, named].map((ending) => keywordStem(onEnding("hwuva", ending))), ["uv", onEnding("hwuva", named)]);
    assert.deepEqual([concrete, named].map((ending) => holderHost(`${onEnding("theyo", ending)}${onEnding("azozo", named)}`)), [onEnding("theyo", concrete), undefined]);
    assert.deepEqual([onEnding("dazozo", nameInstance), onEnding(onEnding("dazozo", named), concrete)].map(looksLikeFullSpelledWord), [true, false]);
  });

  it("builds the words the retie map tries, and the name of a slot no one has filled, on the traded endings", () => {
    const tried: string[] = [];
    unreadableOldRoots(new Map([["ogoze", "ahaza"]]), (word) => tried.push(word) > 1);
    assert.deepEqual(tried, [`zogoze${concreteLetter}`, "zogoze"]);
    assert.equal(DEFAULT_SELF_NAME, `${DEFAULT_SELF_ROOT}${namedLetter}`);
  });

  it("refuses a hook's ending before a seam by the row that names its job", () => {
    const { concrete, named, resume } = ENDING;
    // A hook on an ending before its seam, then the rest of the word on its concrete ending: a hooked join, and a hook prefix.
    const join = (hook: typeof concrete | typeof named) => `${onEnding("zo", hook)}x${onEnding("ua", concrete)}`;
    const prefix = (hook: typeof concrete | typeof named | typeof resume) => `${onEnding("gue", hook)}x${onEnding("avuvu", concrete)}`;
    assert.deepEqual([join(concrete), join(named)], ["zonxuan", "zolxuan"].map((word) => traded(word)));
    assert.deepEqual([concrete, named].map((hook) => wordShapeHit(join(hook))?.id), ["reserved.hookedJoin.lx", "reserved.hookedJoin.nEnding"]);
    assert.deepEqual([concrete, named, resume].map((hook) => wordShapeHit(prefix(hook))?.id), ["reserved.hookPrefix.lx", "reserved.hookPrefix.named", "reserved.hookPrefix.resume"]);
  });

  // Each name label the glosser writes, read back to its words: a house-cast name, a name instance (both endings),
  // a resumed name, a greeting, a name compound, and a name that is not house cast.
  const ROUND_TRIPS = [
    ["zazozol vowuron.", "z-Azozol | v-walk"],
    ["zalazul dazozonl vayeben.", "z-Alazul | d-Azozol.instance | v-see"],
    ["zalazul vowuron. zalazur vayeben.", "z-Alazul | v-walk . z-←Alazul | v-see"],
    ["yazozoxol.", "y-Azozol-minutes"],
    ["zazozoxalazul vowuron.", "z-Azozol-x-Alazul | v-walk"],
    ["zonurel vowuron.", "z-Onurel | v-walk"],
  ].map(([text, gloss]) => [traded(text!), tradedNames(gloss!)] as const);
  const index = buildGlossIndex(tables);
  for (const [text, gloss] of ROUND_TRIPS) {
    it(`glosses ${text} as ${gloss} and reads the gloss back to it`, () => {
      assert.equal(morphGlossLine(text, tables, { strict: true }), gloss);
      // A one-sentence gloss reads back with no closing period.
      assert.equal(glossToAgeben(gloss, tables, index).replace(/\.$/, ""), text.replace(/\.$/, ""));
    });
  }
});
