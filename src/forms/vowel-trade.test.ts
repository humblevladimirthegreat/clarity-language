// test-process: own
/**
 * A trade of the vowel series committed to the tree (form-tables.md#code-table): three pairs of `form.vowelSeries`
 * trade spellings (`a` and `e`, `o` and `ue`, `u` and `ae`) in the form table itself, before anything reads it, so the
 * default inventory is the traded one, as after a committed trade, and the word parser is built from it, as
 * `npm run generate:word` would write it. Every reading, construction id and gloss stays as it was: a seam vowel is its
 * job in the word tree, and only its spelling moved. A hook takes its column's vowels, and a join word, a bare restrictor and
 * a number marker theirs, the closed words and overlay senses respelled with them (test-trades.ts); the roots keep their
 * spellings. The file runs in a process of its own, since the trade is the process's default.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { LETTER_FORMS } from "../grammar/forms/letter.js";
import { VOWEL_SERIES_FORMS } from "../grammar/forms/vowel-series.js";
import type { SetJobs } from "../grammar/jobs.generated.js";
import type { JobTrade } from "./test-spelling.js";
import { commitPartTrade } from "./test-trades.js";

/** The trades, each a set and the jobs of its two members. */
const TRADES = [
  ["form.vowelSeries", "open", "front"],
  ["form.vowelSeries", "back", "closeFront"],
  ["form.vowelSeries", "close", "openFront"],
] as const satisfies readonly JobTrade[];

// The trade, before any module that reads the form tables is loaded: each import below runs after it. A single vowel
// names its letter (`same`), so its traded member is written out.
const letters: readonly { job: string; form?: string }[] = LETTER_FORMS.members;
const rootVowel = letters.find(({ job }) => job === "openVowel")!.form!;
const members: { job: string; form?: string; same?: string }[] = VOWEL_SERIES_FORMS.members;
const before = Object.fromEntries(members.map(({ job, form, same }) => [job, form ?? letters.find((letter) => `form.letter.${letter.job}` === same)!.form!]));
/** Each vowel's spelling after the trade, by job. */
const vowel = { ...before, ...Object.fromEntries(TRADES.flatMap(([, a, b]) => [[a, before[b]!], [b, before[a]!]])) } as Record<SetJobs["form.vowelSeries"], string>;
const TRADED = TRADES.flatMap(([, a, b]) => [a, b]);
members.forEach(({ job }, i) => {
  const traded = TRADED.find((one) => one === job);
  if (traded) members[i] = { job, form: vowel[traded] };
});
const VOWEL_MOVES = Object.fromEntries(TRADED.map((job) => [before[job]!, vowel[job]]));
const tradedOverlays = await commitPartTrade({ vowels: VOWEL_MOVES, series: VOWEL_MOVES });

const { defaultFormInventory } = await import("./inventory.js");
const { createClassifyTables } = await import("../parse/classify.js");
const { builtWordParser } = await import("./word-grammar.js");
const { memberOfText, memberText } = await import("./set-jobs.js");
const { parseWithTables } = await import("../parse/parse-core.js");
const { morphGlossLine } = await import("../parse/morph-gloss.js");
const { buildGlossIndex, glossToAgeben } = await import("../parse/gloss-inverse.js");
const { readText } = await import("../interpret/read.js");
const { formatReadings } = await import("../interpret/cli.js");
const { ConstructionError } = await import("../parse/enforce.js");
const { readData } = await import("../repo-paths.js");
const { written } = await import("./test-spelling.js");
const { onEnding } = await import("./word-endings.js");
const { ENDING } = await import("../grammar/jobs.generated.js");

const inventory = defaultFormInventory();
const tables = createClassifyTables(readData("lexicon-published.csv"), tradedOverlays(readData("lexicon-overlays.csv")), readData("lexicon-compounds.csv"), inventory, builtWordParser(inventory));

/** The construction ids of a word a seam vowel stands in, and those that name one or a hook by its job. */
const VOWEL_IDS = /^(sake|pointer|scope|resolve|hook|rangeMember)\.|^word\.(xFamily|family\.(say|tag))/;

/** What a text gives: its morph gloss, the ids of its seam vowels and its readings. */
function valuesOf(text: string) {
  const parsed = parseWithTables(text, tables, { constructions: true });
  return {
    gloss: morphGlossLine(text, tables, { strict: true, parsed }),
    ids: parsed.constructions!.filter((id) => VOWEL_IDS.test(id)).join(" "),
    readings: formatReadings(readText(text, tables)).map((line) => line.trim()),
  };
}

/** A text written as it reads after the trades, as the tree spells it. */
const traded = (text: string): string => written(text, ...TRADES);

/** A reading line as the tree spells its words, each alone: most stand in quotes or parentheses. */
const asSpelled = (line: string): string => line.replace(/[a-z]+/g, (word) => traded(word));

/** A gloss as the tree spells its names; its English stays, since a hook's (`on`) is spelled like an Ageben word. */
const withNames = (gloss: string): string => gloss.replace(/[A-Z][a-z]+/g, (name) => traded(`z-${name}`).slice(2));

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
  // An act word and a list verb, each its data file's word on its traded vowels.
  {
    text: "yuem zazozon vowurol.",
    gloss: "y-request | z-Azozon | v-walk",
    ids: "",
    readings: ["t:0.0", 'frame force edge:force "yuem"', "claim verb vowurol | z zazozon (named)"],
  },
  {
    text: "zazozon daledel ven.",
    gloss: "z-Azozon | d-apple | v-includes",
    ids: "",
    readings: ["t:0.0", 'frame binder slot:newMember "daledel" hosted daledel', "claim verb ven | z zazozon (named) | d daledel"],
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
    ids: "hook.against scope.vowel.close word.xFamily.hookPrefix",
    readings: ["t:0.0", "claim verb - | z zalazun (named) | pred guoxuvuvuthael {adjective slot:adj guoxuvuvuthael}"],
  },
  // A hook prefix and a hooked join on traded columns, and a hook word on another.
  {
    text: "zalazun goxuvuvul.",
    gloss: "z-Alazun | g-through-x-fight",
    ids: "hook.through word.xFamily.hookPrefix",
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
    ids: "hook.instance",
    readings: ["t:0.0", 'frame binder slot:newMember "blehohel" hosted blehohel', "claim verb vehohel | z zazozon (named)", "detail place hookJob:extraNoun ul of blehohel"],
  },
  // The plain hooks between same-role words.
  {
    text: "zuvayal el zazozon vowurol.",
    gloss: "z-family | including | z-Azozon | v-walk",
    ids: "hook.add",
    readings: ["t:0.0", 'frame binder slot:newMember "zuvayal" hosted zuvayal', "claim verb vowurol | z zuvayal", "detail hook hookJob:clause el of zazozon (named)"],
  },
  // A hook with a time reading before a stand-in.
  {
    text: "zazozon vehohel el blerl zalazun vowurol.",
    gloss: "z-Azozon | v-sit | [in | bl-that-clause] | z-Alazun | v-walk",
    ids: "hook.add",
    readings: ["t:0.0", "claim verb vehohel | z zazozon (named)", "detail place hookJob:extraNoun el of clause t:0.0/d", 'link standIn lexReading:standIn "blerl" -> t:0.0/d', "t:0.0/d", "claim verb vowurol | z zalazun (named)"],
  },
  // Range hooks, by the column of the range's vowels, one on **-r**, between numbers whose markers trade too.
  {
    text: "zahelan debodolx graewal ol grezal vayebel.",
    gloss: "z-Ahelan | [d-baguette-x | g-minus-infinity] | through-excluding | g-five | v-see",
    ids: "hook.through",
    readings: ["t:0.0", 'frame binder slot:newMember "debodolx" hosted debodolx (indefinite group) {adjective lexReading:number graewal {range hookJob:span ol of number grezal}}', "claim verb vayebel | z zahelan (named) | d debodolx (indefinite group) {adjective lexReading:number graewal {range hookJob:span ol of number grezal}}"],
  },
  {
    text: "zazozon dogozelx gregel or grezal vayebel.",
    gloss: "z-Azozon | [d-cat-x | g-three] | some.through-excluding | g-five | v-see",
    ids: "rangeMember.throughThere",
    readings: ["t:0.0", 'frame binder slot:newMember "dogozelx" hosted dogozelx (indefinite group) {adjective lexReading:number gregel {range hookJob:span or of number grezal}}', "claim verb vayebel | z zazozon (named) | d dogozelx (indefinite group) {adjective lexReading:number gregel {range hookJob:span or of number grezal}}"],
  },
  // Point-back hooks.
  {
    text: "zahelan vezuvel ar.",
    gloss: "z-Ahelan | v-sleep | there",
    ids: "hook.backToMain",
    readings: ["t:0.0", "claim verb vezuvel | z zahelan (named)", 'link hookResume hookJob:resume "ar"'],
  },
  {
    text: "zazozon vowurol bazozon er.",
    gloss: "z-Azozon | v-walk | b-Azozon | in.there",
    ids: "hook.addToEarlier",
    readings: ["t:0.0", "claim verb vowurol | z zazozon (named) | b bazozon (named)", 'link hookResume hookJob:resume "er"'],
  },
  // A stacked point-back, which takes the latest landmark its own column named before a later one.
  {
    text: "zazozon vowurol ol blohahal el blehohel. zalazun vowurol or.",
    gloss: "z-Azozon | v-walk | [through | [bl-house | [in | bl-chair]]] . z-Alazun | v-walk | through.there",
    ids: "hook.add hook.through hook.throughThere",
    readings: ["t:0.0", 'frame binder slot:newMember "blohahal" hosted blohahal {place hookJob:extraNoun el of blehohel}', 'frame binder slot:newMember "blehohel" hosted blehohel', "order slot:newMember > slot:newMember (rule)", "claim verb vowurol | z zazozon (named)", "detail place hookJob:extraNoun ol of blohahal {place hookJob:extraNoun el of blehohel}", "t:0.1", "claim verb vowurol | z zalazun (named)", 'link hookResume hookJob:resume "or" -> t:0.0'],
  },
].map((one) => ({ ...one, text: traded(one.text), gloss: withNames(one.gloss), readings: one.readings.map(asSpelled) }));

// A traded text a row rejects by its hook's column, and the rejection its untraded spelling (`zazozon ael zalazun
// vowurol.`) gets.
const REJECTED = [{ text: traded("zazozon ul zalazun vowurol."), rejection: "hookSameRoleStack" }];

describe("a trade of three vowel series pairs committed to the tree", () => {
  it("spells each traded vowel and reads each spelling back as its job, the roots' letters as they were", () => {
    for (const job of TRADED) {
      assert.equal(memberText("form.vowelSeries", job), vowel[job]);
      assert.equal(memberOfText("form.vowelSeries", vowel[job]), job);
    }
    assert.equal(memberText("form.letter", "openVowel"), rootVowel);
  });

  it("spells each join series, bare restrictor, range vowel, number marker and hook from its vowels, so none keeps the old one", () => {
    const series = ["and", "rankMore", "not", "andOr", "anythingBut", "everythingBut"] as const;
    assert.deepEqual(series.map((job) => memberText("parser.JOIN_SERIES", job)), [vowel.open, vowel.back, vowel.close, vowel.openFront, vowel.closeFront, vowel.closeOpen]);
    assert.deepEqual((["never", "always", "anytime", "preferredTime"] as const).map((job) => memberText("parser.TIME_JOINS", job)), [onEnding(vowel.open, ENDING.concrete), onEnding(vowel.closeOpen, ENDING.concrete), onEnding(vowel.front, ENDING.resume), onEnding(vowel.back, ENDING.resume)]);
    assert.deepEqual((["secondEndOut", "bothEndsIn"] as const).map((job) => memberText("parser.SPAN_VOWELS", job)), [vowel.closeFront, vowel.backFront]);
    const marker = memberText("form.letter", "approximant");
    assert.deepEqual((["plus", "minus", "rank", "rankFromEnd"] as const).map((job) => memberText("form.numberMarker", job)), [vowel.open, vowel.close, vowel.back, vowel.closeBack].map((its) => `${marker}${its}`));
    assert.deepEqual((["in", "inNamed", "at"] as const).map((job) => memberText("parser.HOOK_EXTRA_NOUN", job)), [onEnding(vowel.open, ENDING.concrete), onEnding(vowel.open, ENDING.named), onEnding(vowel.front, ENDING.concrete)]);
  });

  for (const { text, rejection } of REJECTED) {
    it(`rejects ${text} as its untraded spelling is rejected`, () => {
      assert.throws(() => parseWithTables(text, tables), (error) => error instanceof ConstructionError && error.rejection === rejection);
    });
  }

  const index = buildGlossIndex(tables);
  for (const { text, ...expected } of CASES) {
    it(`reads ${text} as its untraded spelling reads, and its gloss back to it`, () => {
      assert.deepEqual(valuesOf(text), expected);
      // A one-sentence gloss reads back with no closing period.
      assert.equal(glossToAgeben(expected.gloss, tables, index).replace(/\.$/, ""), text.replace(/\.$/, ""));
    });
  }
});
