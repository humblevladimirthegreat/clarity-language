// test-process: own
/**
 * A trade of the join series and of the time joins committed to the tree (grammar-tables.md#code-table): three pairs of
 * `parser.JOIN_SERIES` trade spellings (`a` and `e`, `o` and `uo`, `ua` and `ue`), which the series sets that name it by
 * `same` (`parser.KIND_SERIES`, `parser.RANK_SERIES`, `parser.STAND_IN_CONSTRUCTIONS`, …) follow, and `never` and
 * `always` of `parser.TIME_JOINS` trade theirs, each member the parts of the other in the form tables themselves, before
 * anything reads them: the default inventory is the traded one, as after a committed trade, and the word parser is built
 * from it, as `npm run generate:word` would write it. A time join is made of the vowel series and not of the join series,
 * and the act, stance and polar words and the list verbs' and join relations' sense forms are spelled whole, so all keep
 * their spellings and their words read by job (series-parts.ts).
 * Every reading, row key, classification key and gloss stays as it was: a join word's series is its job, and only its
 * spelling moved. The file runs in a process of its own, since the trade is the process's default.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { JOIN_SERIES_FORMS } from "../grammar/forms/join-series.js";
import { TIME_JOINS_FORMS } from "../grammar/forms/time-joins.js";


/** Trades the parts of each pair of jobs in a form table's members, after checking the tree makes them of the vowels `before`. */
function trade(members: { job: string; parts: string[] }[], pairs: readonly (readonly [string, string])[], before: readonly string[]): void {
  const byJob = new Map(members.map((member) => [member.job, member]));
  const found = pairs.flat().map((job) => byJob.get(job)!);
  assert.deepEqual(found.map((member) => member.parts[0]), before.map((job) => `form.vowelSeries.${job}`), "the test trades the tree's parts");
  for (const [a, b] of pairs) [byJob.get(a)!.parts, byJob.get(b)!.parts] = [byJob.get(b)!.parts, byJob.get(a)!.parts];
}

// The trade, before any module that reads the form tables is loaded: each import below runs after it.
trade(JOIN_SERIES_FORMS.members, [["and", "or-exactly-one"], ["rank/more", "rank/less"], ["everything-but", "anything-but"]], ["open", "front", "back", "closeBack", "closeOpen", "closeFront"]);
trade(TIME_JOINS_FORMS.members, [["never", "always"]], ["open", "closeOpen"]);

const { defaultFormInventory } = await import("./inventory.js");
const { createClassifyTables } = await import("../parse/classify.js");
const { builtWordParser } = await import("./word-grammar.js");
const { SERIES } = await import("../grammar/jobs.generated.js");
const { memberOfText, memberText } = await import("./set-jobs.js");
const { parseWithTables } = await import("../parse/parse-core.js");
const { morphGlossLine } = await import("../parse/morph-gloss.js");
const { readText } = await import("../interpret/read.js");
const { formatReadings } = await import("../interpret/cli.js");
const { constructionKey } = await import("../interpret/classes.js");
const { readData } = await import("../repo-paths.js");
const { visitResult } = await import("../parse/ast-walk.js");

const inventory = defaultFormInventory();
const tables = createClassifyTables(readData("lexicon-published.csv"), readData("lexicon-overlays.csv"), readData("lexicon-compounds.csv"), inventory, builtWordParser(inventory));

/** The construction ids that name a series, a time join or a whole-spelled join word by its job. */
const SERIES_IDS = /^(join|joinSeries|standIn|force|restrictor|polar|overlay)\./;

/** What a text gives: each join word's series, its morph gloss, the series' construction ids and their classification keys, and its readings. */
function valuesOf(text: string) {
  const parsed = parseWithTables(text, tables, { constructions: true });
  const series: string[] = [];
  visitResult(parsed, { word: (word) => void (word.family.kind === "joinMarker" && series.push(word.family.series)) });
  const ids = parsed.constructions!.filter((id) => SERIES_IDS.test(id));
  return {
    series,
    gloss: morphGlossLine(text, tables, { strict: true, parsed }),
    ids,
    keys: [...new Set(ids.flatMap((id) => constructionKey(id, []) ?? []))].sort(),
    readings: formatReadings(readText(text, tables)).map((line) => line.trim()),
  };
}

// Each traded text, and what its untraded spelling gives on the tree as it stands (`zazozon zalazun zol gahunom.` for
// the first; `hal` for `hual`, and an act, polar, stance or overlay word as it is), its readings spelled as the trade
// spells their words.
const CASES = [
  {
    text: "zazozon zalazun zuol gahunom.",
    series: [],
    gloss: "[z-Azozon | z-Alazun | z-rank/more | g-intensity]",
    ids: ["join.rankMore"],
    keys: ["joinSeries:rankMore"],
    readings: ["t:0.0", "claim verb - | z list zuol(zazozon (named), zalazun (named)) shared scale adjective slot:adj gahunom", "link shared shared:scale \"zuol\""],
  },
  {
    text: "zazozon zalazun zol gamahum.",
    series: [],
    gloss: "[z-Azozon | z-Alazun | z-rank/less | g-challenge]",
    ids: ["join.rankLess"],
    keys: ["joinSeries:rankLess"],
    readings: ["t:0.0", "frame binder joinSeries:rankLess \"zol\" hosted list zol(zazozon (named), zalazun (named)) shared scale adjective slot:adj gamahum", "claim verb - | z list zol(zazozon (named), zalazun (named)) shared scale adjective slot:adj gamahum", "link shared shared:scale \"zol\""],
  },
  {
    text: "thanal zuel gwozeduyol veduyol.",
    series: [],
    gloss: "th-DEDUCED.strong | [z-everything | g-role-agent-teach] | v-teach",
    ids: ["join.everythingBut", "overlay.deducedStrong.stance"],
    keys: ["joinSeries:everythingBut"],
    readings: ["t:0.0", "frame stance overlay:evidential:stance \"thanal\" member channel", "frame binder joinSeries:everythingBut \"zuel\" hosted list zuel() shared kind adjective slot:adj gwozeduyol", "order overlay:evidential:stance:channel > joinSeries:everythingBut (rule)", "claim verb veduyol | z list zuel() shared kind adjective slot:adj gwozeduyol", "link shared shared:kind \"zuel\""],
  },
  {
    text: "zazozon zedudal zogudal zual vayebel.",
    series: [],
    gloss: "[z-Azozon | z-tea | z-coffee | z-anything-but] | v-see",
    ids: ["join.anythingBut"],
    keys: ["joinSeries:anythingBut"],
    readings: ["t:0.0", "claim verb vayebel | z list zual(zazozon (named), zedudal, zogudal)"],
  },
  {
    text: "zazozon vayebel derl zalazun vowurol.",
    series: ["and", "and"],
    gloss: "z-Azozon | v-see | d-that-clause | z-Alazun | v-walk",
    ids: ["standIn.that"],
    keys: ["lexReading:standIn"],
    readings: ["t:0.0", "claim verb vayebel | z zazozon (named) | d clause t:0.0/d", "link standIn lexReading:standIn \"derl\" -> t:0.0/d", "t:0.0/d", "claim verb vowurol | z zalazun (named)"],
  },
  {
    text: "zazozon vayebel darl zalazun vowurol.",
    series: ["orExactlyOne", "orExactlyOne"],
    gloss: "z-Azozon | v-see | d-whether-clause | z-Alazun | v-walk",
    ids: ["standIn.whether"],
    keys: ["lexReading:standIn"],
    readings: ["t:0.0", "claim verb vayebel | z zazozon (named) | d clause t:0.0/d", "link standIn lexReading:standIn \"darl\" -> t:0.0/d", "t:0.0/d", "claim verb vowurol | z zalazun (named)"],
  },
  {
    text: "zazozon damedel dowodel dal vayebel.",
    series: [],
    gloss: "z-Azozon | [d-mango | d-watermelon | d-or-exactly-one] | v-see",
    ids: ["join.orExactlyOne"],
    keys: ["joinSeries:orExactlyOne"],
    readings: ["t:0.0", "claim verb vayebel | z zazozon (named) | d list dal(damedel, dowodel)"],
  },
  {
    text: "zazozon duwedal dubudal del vumewel.",
    series: [],
    gloss: "z-Azozon | [d-peanut | d-butter | d-and] | v-find",
    ids: ["join.and"],
    keys: ["joinSeries:and"],
    readings: ["t:0.0", "frame binder slot:newMember \"duwedal\" hosted list del(duwedal, dubudal)", "claim verb vumewel | z zazozon (named) | d list del(duwedal, dubudal)"],
  },
  {
    text: "zazozon vowurol herulal hual.",
    series: ["and"],
    gloss: "z-Azozon | v-walk | h-rain | h-only-when",
    ids: ["restrictor.onlyWhen"],
    keys: ["lexReading:restrictor"],
    readings: ["t:0.0", "frame occasion lexReading:restrictor \"hual\" occasions \"herulal\"", "claim verb vowurol | z zazozon (named)", "detail adverb unit:adverb herulal"],
  },
  {
    text: "zazozon vowurol hual.",
    series: ["and"],
    gloss: "z-Azozon | v-walk | h-never",
    ids: ["restrictor.onlyWhen"],
    keys: ["lexReading:restrictor"],
    readings: ["t:0.0", "frame occasion lexReading:restrictor \"hual\"", "claim verb vowurol | z zazozon (named)"],
  },
  {
    text: "zahelan vozuyel hal.",
    series: ["everythingBut"],
    gloss: "z-Ahelan | v-sing | h-always",
    ids: ["restrictor.always"],
    keys: ["lexReading:restrictor"],
    readings: ["t:0.0", "frame occasion lexReading:restrictor \"hal\"", "claim verb vozuyel | z zahelan (named)"],
  },
  {
    text: "yel zer vowurol.",
    series: ["orExactlyOne"],
    gloss: "y-question | z-wh | v-walk",
    ids: ["force.orExactlyOne", "join.and"],
    keys: ["edge:force", "joinSeries:and"],
    readings: ["t:0.0", "frame force edge:force \"yel\"", "claim verb vowurol | z blank zer"],
  },
  {
    text: "yel zazozon vowurol. yuol.",
    series: ["orExactlyOne", "rankLess"],
    gloss: "y-question | z-Azozon | v-walk . y-no",
    ids: ["force.orExactlyOne", "polar.starter"],
    keys: ["edge:force", "edge:polar"],
    readings: ["t:0.0", "frame force edge:force \"yel\"", "claim verb vowurol | z zazozon (named)", "t:1.0", "claim verb -", "link polar edge:polar \"yuol\" -> t:0.0"],
  },
  {
    text: "yom zazozon vowurol.",
    series: ["rankMore"],
    gloss: "y-request | z-Azozon | v-walk",
    ids: ["force.rankMore", "force.soft"],
    keys: ["edge:force"],
    readings: ["t:0.0", "frame force edge:force \"yom\"", "claim verb vowurol | z zazozon (named)"],
  },
  {
    text: "zazozon daledel van.",
    series: ["and"],
    gloss: "z-Azozon | d-apple | v-includes",
    ids: ["overlay.includes.verb"],
    keys: [],
    readings: ["t:0.0", "frame binder slot:newMember \"daledel\" hosted daledel", "claim verb van | z zazozon (named) | d daledel"],
  },
  {
    text: "zazozon han blalazun vowurol.",
    series: ["and"],
    gloss: "z-Azozon | [h-including | bl-Alazun] | v-walk",
    ids: ["overlay.include.adverb"],
    keys: [],
    readings: ["t:0.0", "claim verb vowurol | z zazozon (named)", "detail relation lexReading:joinRelation job:include han of blalazun (named)"],
  },
];

describe("a trade of three join series pairs and of never and always committed to the tree", () => {
  it("spells each traded series and reads each spelling back as its job", () => {
    assert.deepEqual([SERIES.and, SERIES.orExactlyOne, SERIES.rankMore, SERIES.rankLess, SERIES.everythingBut, SERIES.anythingBut].map((series) => memberText("parser.JOIN_SERIES_CONSTRUCTIONS", series)), ["e", "a", "uo", "o", "ue", "ua"]);
    assert.deepEqual(["e", "a", "uo", "o", "ue", "ua"].map((code) => memberOfText("parser.JOIN_SERIES_CONSTRUCTIONS", code)), [SERIES.and, SERIES.orExactlyOne, SERIES.rankMore, SERIES.rankLess, SERIES.everythingBut, SERIES.anythingBut]);
  });

  for (const { text, ...expected } of CASES) {
    it(`reads ${text} as its untraded spelling reads, each join word with its traded spelling's job`, () => {
      assert.deepEqual(valuesOf(text), expected);
    });
  }
});
