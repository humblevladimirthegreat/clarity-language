// test-process: own
/**
 * A trade of the closed-word, overlay-sense and pronoun sets committed to the tree (grammar-tables.md#code-table): two
 * members of each trade spellings, in the form tables themselves and in the overlay rows of lexicon-overlays.csv,
 * before anything reads them, so the default inventory is the traded one, as after a committed trade: `question` and
 * `statement` of `closed.turn` (`yel`, `yal`), `please` and `pleaseDont` of `closed.stance` (`yom`, `yum`), `yes` and
 * `no` of `closed.polar` (`yaol`, `yuol`), `clues` and `deduced` of `overlay.evidential` (`eyom`, `anam`), `include` and `startWith` of `overlay.joinRelation`
 * and `includes` and `startsWith` of `overlay.listVerb` (`an`, `aon`), and
 * `speaker` and `listener` of `closed.pronoun` (`uwen`, `awan`); and of the hook sets, `add` and `instance` of
 * `closed.discourseHook` (`al`, `ael`, with the `parser.HOOK_EXTRA_NOUN` members `in` and `on` spelled alike),
 * `inThere` and `there` of `closed.pointBackHook` (`ar`, `er`), `toward` and `through` of `parser.HOOK_EXTRA_NOUN`
 * (`oel`, `uel`) and `towardThere` and `againstThere` of `parser.RANGE_MEMBER_CONSTRUCTIONS` (`oer`, `uor`). Every
 * reading, row key, classification key, gloss and rejection stays as it was: each word holds its member's job, a hook
 * its member's column and ending (hook-members.ts `hookParts`), and only its spelling moved. The file runs in a
 * process of its own, since the trade is the process's default.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { DATA_FORMS } from "../grammar/data-forms.generated.js";
import { HOOK_EXTRA_NOUN_FORMS } from "../grammar/forms/hook-extra-noun.js";
import { RANGE_MEMBER_CONSTRUCTIONS_FORMS } from "../grammar/forms/range-member-constructions.js";

/** The traded pairs of jobs, by set, with the spellings the tree gives them. */
const TRADES: readonly { set: keyof typeof DATA_FORMS; pair: readonly [string, string]; before: readonly [string, string] }[] = [
  { set: "closed.turn", pair: ["question", "statement"], before: ["yel", "yal"] },
  { set: "closed.stance", pair: ["please", "pleaseDont"], before: ["yom", "yum"] },
  { set: "closed.polar", pair: ["yes", "no"], before: ["yaol", "yuol"] },
  { set: "overlay.evidential", pair: ["clues", "deduced"], before: ["eyom", "anam"] },
  { set: "overlay.joinRelation", pair: ["include", "startWith"], before: ["an", "aon"] },
  { set: "overlay.listVerb", pair: ["includes", "startsWith"], before: ["an", "aon"] },
  { set: "closed.pronoun", pair: ["speaker", "listener"], before: ["uwen", "awan"] },
  { set: "closed.discourseHook", pair: ["add", "instance"], before: ["al", "ael"] },
  { set: "closed.pointBackHook", pair: ["inThere", "there"], before: ["ar", "er"] },
];

const hook = (vowels: string, ending: string) => [`form.vowelSeries.${vowels}`, `parser.WORD_ENDING_CONSTRUCTIONS.${ending}`];

/** The traded pairs of the hook sets held in a form table of their own, by their table, with the parts the tree spells each by. */
const TABLE_TRADES = [
  { table: HOOK_EXTRA_NOUN_FORMS, pair: ["in", "on"], before: [hook("open", "concrete"), hook("openFront", "concrete")] },
  { table: HOOK_EXTRA_NOUN_FORMS, pair: ["toward", "through"], before: [hook("backFront", "concrete"), hook("closeFront", "concrete")] },
  { table: RANGE_MEMBER_CONSTRUCTIONS_FORMS, pair: ["towardThere", "againstThere"], before: [hook("backFront", "resume"), hook("closeBack", "resume")] },
] as const;

// The trade, before any module that reads the form tables is loaded: each import below runs after it.
for (const { set, pair: [a, b], before } of TRADES) {
  const forms = DATA_FORMS[set] as unknown as Record<string, string>;
  assert.deepEqual([forms[a], forms[b]], before, "the test trades the tree's spellings");
  [forms[a], forms[b]] = [forms[b]!, forms[a]!];
}
for (const { table, pair, before } of TABLE_TRADES) {
  const members = table.members as unknown as { job: string; parts: readonly string[] }[];
  const [a, b] = pair.map((job) => members.find((member) => member.job === job)!);
  assert.deepEqual([a!.parts, b!.parts], before, "the test trades the tree's parts");
  [a!.parts, b!.parts] = [b!.parts, a!.parts];
}

const { defaultFormInventory } = await import("./inventory.js");
const { createClassifyTables } = await import("../parse/classify.js");
const { builtWordParser } = await import("./word-grammar.js");
const { parseWithTables } = await import("../parse/parse-core.js");
const { morphGlossLine } = await import("../parse/morph-gloss.js");
const { readText } = await import("../interpret/read.js");
const { formatReadings } = await import("../interpret/cli.js");
const { constructionKey } = await import("../interpret/classes.js");
const { readData } = await import("../repo-paths.js");
const { formOfJob } = await import("./inventory.js");
const { ConstructionError } = await import("../parse/enforce.js");

/** lexicon-overlays.csv with each traded overlay row's sense form (its first column) spelled as the trade spells its job (its last). */
function tradedOverlays(csv: string): string {
  const inventory = defaultFormInventory();
  const traded = TRADES.filter(({ set }) => set.startsWith("overlay."));
  return csv
    .split("\n")
    .map((line) => {
      const job = line.slice(line.lastIndexOf(",") + 1).trim();
      const kind = line.split(",")[3]?.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase());
      const trade = traded.find(({ set, pair }) => set === `overlay.${kind}` && pair.includes(job));
      return trade ? `${formOfJob(inventory, trade.set, job)}${line.slice(line.indexOf(","))}` : line;
    })
    .join("\n");
}

const inventory = defaultFormInventory();
const tables = createClassifyTables(readData("lexicon-published.csv"), tradedOverlays(readData("lexicon-overlays.csv")), readData("lexicon-compounds.csv"), inventory, builtWordParser(inventory));

/** The construction ids that name an act, polar, overlay or hook word by its job. */
const MEMBER_IDS = /^(force|polar|overlay|hook|rangeMember)\./;

/** The rejection a text's parse throws, or undefined when it parses. */
function rejectionOf(text: string): string | undefined {
  try {
    parseWithTables(text, tables);
  } catch (error) {
    if (error instanceof ConstructionError) return error.rejection;
    throw error;
  }
  return undefined;
}

/** What a text gives: its morph gloss, its members' construction ids and their classification keys, and its readings. */
function valuesOf(text: string) {
  const parsed = parseWithTables(text, tables, { constructions: true });
  const ids = parsed.constructions!.filter((id) => MEMBER_IDS.test(id));
  return {
    gloss: morphGlossLine(text, tables, { strict: true, parsed }),
    ids,
    keys: [...new Set(ids.flatMap((id) => constructionKey(id, []) ?? []))].sort(),
    readings: formatReadings(readText(text, tables)).map((line) => line.trim()),
  };
}

// Each traded text, and what its untraded spelling gives on the tree as it stands (`yel zazozon vowurol.` for the
// first), its readings spelled as the trade spells their words.
const CASES = [
  { text: "yal zazozon vowurol.", gloss: "y-question | z-Azozon | v-walk", ids: ["force.orExactlyOne"], keys: ["edge:force"], readings: ["t:0.0", "frame force edge:force \"yal\"", "claim verb vowurol | z zazozon (named)"] },
  { text: "yel zazozon vowurol.", gloss: "y-statement | z-Azozon | v-walk", ids: ["force.and"], keys: ["edge:force"], readings: ["t:0.0", "frame force edge:force \"yel\"", "claim verb vowurol | z zazozon (named)"] },
  { text: "yum zazozon vowurol.", gloss: "y-request | z-Azozon | v-walk", ids: ["force.rankMore", "force.soft"], keys: ["edge:force"], readings: ["t:0.0", "frame force edge:force \"yum\"", "claim verb vowurol | z zazozon (named)"] },
  { text: "yom zazozon vowurol.", gloss: "y-soft-prohibition | z-Azozon | v-walk", ids: ["force.not", "force.soft"], keys: ["edge:force"], readings: ["t:0.0", "frame force edge:force \"yom\"", "claim verb vowurol | z zazozon (named)"] },
  { text: "yal zazozon vowurol. yaol.", gloss: "y-question | z-Azozon | v-walk . y-no", ids: ["force.orExactlyOne", "polar.starter"], keys: ["edge:force", "edge:polar"], readings: ["t:0.0", "frame force edge:force \"yal\"", "claim verb vowurol | z zazozon (named)", "t:1.0", "claim verb -", "link polar edge:polar \"yaol\" -> t:0.0"] },
  { text: "yal zazozon vowurol. yuol.", gloss: "y-question | z-Azozon | v-walk . y-yes", ids: ["force.orExactlyOne", "polar.starter"], keys: ["edge:force", "edge:polar"], readings: ["t:0.0", "frame force edge:force \"yal\"", "claim verb vowurol | z zazozon (named)", "t:1.0", "claim verb -", "link polar edge:polar \"yuol\" -> t:0.0"] },
  { text: "thanam zalazun vowurol.", gloss: "th-CLUES | z-Alazun | v-walk", ids: ["overlay.clues.stance"], keys: [], readings: ["t:0.0", "frame stance overlay:evidential:stance \"thanam\" member channel", "claim verb vowurol | z zalazun (named)"] },
  { text: "theyom zalazun vowurol.", gloss: "th-DEDUCED | z-Alazun | v-walk", ids: ["overlay.deduced.stance"], keys: [], readings: ["t:0.0", "frame stance overlay:evidential:stance \"theyom\" member channel", "claim verb vowurol | z zalazun (named)"] },
  { text: "zugedal gaon bluwedal.", gloss: "z-cupcake | [g-including | bl-peanut]", ids: ["overlay.include.adjective"], keys: [], readings: ["t:0.0", "frame binder slot:newMember \"zugedal\" hosted zugedal", "claim verb - | z zugedal | pred gaon {relation lexReading:joinRelation job:include gaon of bluwedal}"] },
  { text: "zazozon daledel vaon.", gloss: "z-Azozon | d-apple | v-includes", ids: ["overlay.includes.verb"], keys: [], readings: ["t:0.0", "frame binder slot:newMember \"daledel\" hosted daledel", "claim verb vaon | z zazozon (named) | d daledel"] },
  { text: "zawan vayebel duwen.", gloss: "z-speaker | v-see | d-listener", ids: [], keys: [], readings: ["t:0.0", "claim verb vayebel | z speaker zawan | d listener duwen", "link speaker slot:speaker \"zawan\"", "link listener slot:listener \"duwen\""] },
  { text: "zuwen vowurol.", gloss: "z-listener | v-walk", ids: [], keys: [], readings: ["t:0.0", "claim verb vowurol | z listener zuwen", "link listener slot:listener \"zuwen\""] },
  { text:  "zuvayal ael zazozon vowurol.", "gloss": "z-family | including | z-Azozon | v-walk", "ids": ["hook.add"], "keys": ["edge:hook"], "readings": ["t:0.0", "frame binder slot:newMember \"zuvayal\" hosted zuvayal", "claim verb vowurol | z zuvayal", "detail hook hookJob:clause ael of zazozon (named)"] },
  { text:  "zazozon vehohel al blehohel.", "gloss": "z-Azozon | v-sit | [on | bl-chair]", "ids": ["hook.instance"], "keys": ["edge:hook"], "readings": ["t:0.0", "frame binder slot:newMember \"blehohel\" hosted blehohel", "claim verb vehohel | z zazozon (named)", "detail place hookJob:extraNoun al of blehohel"] },
  { text:  "zazozon vehohel ael blarl zalazun vowurol.", "gloss": "z-Azozon | v-sit | [in | bl-that-clause] | z-Alazun | v-walk", "ids": ["hook.add"], "keys": ["edge:hook"], "readings": ["t:0.0", "claim verb vehohel | z zazozon (named)", "detail place hookJob:extraNoun ael of clause t:0.0/d", "link standIn lexReading:standIn \"blarl\" -> t:0.0/d", "t:0.0/d", "claim verb vowurol | z zalazun (named)"] },
  { text:  "zazozon vowurol uel blarl zalazun vezuvel.", "gloss": "z-Azozon | v-walk | [toward | bl-that-clause] | z-Alazun | v-sleep", "ids": ["hook.toward"], "keys": ["wordFamily:hook"], "readings": ["t:0.0", "claim verb vowurol | z zazozon (named)", "detail place hookJob:extraNoun uel of clause t:0.0/d", "link standIn lexReading:standIn \"blarl\" -> t:0.0/d", "t:0.0/d", "claim verb vezuvel | z zalazun (named)"] },
  { text:  "zahelan debodolx gruwal uel grazal vayebel.", "gloss": "z-Ahelan | [d-baguette-x | g-minus-infinity] | through | g-five | v-see", "ids": ["hook.toward"], "keys": ["wordFamily:hook"], "readings": ["t:0.0", "frame binder slot:newMember \"debodolx\" hosted debodolx (indefinite group) {adjective lexReading:number gruwal {range hookJob:span uel of number grazal}}", "claim verb vayebel | z zahelan (named) | d debodolx (indefinite group) {adjective lexReading:number gruwal {range hookJob:span uel of number grazal}}"] },
  { text:  "zazozon dogozelx gragel uor grazal vayebel.", "gloss": "z-Azozon | [d-cat-x | g-three] | some.through | g-five | v-see", "ids": ["rangeMember.towardThere"], "keys": ["word:rangeMember"], "readings": ["t:0.0", "frame binder slot:newMember \"dogozelx\" hosted dogozelx (indefinite group) {adjective lexReading:number gragel {range hookJob:span uor of number grazal}}", "claim verb vayebel | z zazozon (named) | d dogozelx (indefinite group) {adjective lexReading:number gragel {range hookJob:span uor of number grazal}}"] },
  { text:  "zazozon oer zahelan vezuvel.", "gloss": "z-Azozon | some.strictly-between | z-Ahelan | v-sleep", "ids": ["rangeMember.againstThere"], "keys": ["word:rangeMember"], "readings": ["t:0.0", "claim verb vezuvel | z zazozon (named)", "detail range hookJob:span oer of zahelan (named)"] },
  { text:  "zahelan vezuvel er.", "gloss": "z-Ahelan | v-sleep | there", "ids": ["hook.backToMain"], "keys": ["edge:hook"], "readings": ["t:0.0", "claim verb vezuvel | z zahelan (named)", "link hookResume hookJob:resume \"er\""] },
  { text:  "zazozon vowurol bazozon ar.", "gloss": "z-Azozon | v-walk | b-Azozon | in.there", "ids": ["hook.addToEarlier"], "keys": ["edge:hook"], "readings": ["t:0.0", "claim verb vowurol | z zazozon (named) | b bazozon (named)", "link hookResume hookJob:resume \"ar\""] },
  { text:  "zazozon vowurol oel blohahal. zalazun vowurol uer.", "gloss": "z-Azozon | v-walk | [through | bl-house] . z-Alazun | v-walk | through.there", "ids": ["hook.through", "hook.throughThere"], "keys": ["wordFamily:hook"], "readings": ["t:0.0", "frame binder slot:newMember \"blohahal\" hosted blohahal", "claim verb vowurol | z zazozon (named)", "detail place hookJob:extraNoun oel of blohahal", "t:0.1", "claim verb vowurol | z zalazun (named)", "link hookResume hookJob:resume \"uer\" -> t:0.0"] },
  { text:  "zazozon vehohel al blehohel. zalazun vehohel aer.", "gloss": "z-Azozon | v-sit | [on | bl-chair] . z-Alazun | v-sit | on.it", "ids": ["hook.instance", "hook.onIt"], "keys": ["edge:hook", "wordFamily:hook"], "readings": ["t:0.0", "frame binder slot:newMember \"blehohel\" hosted blehohel", "claim verb vehohel | z zazozon (named)", "detail place hookJob:extraNoun al of blehohel", "t:0.1", "claim verb vehohel | z zalazun (named)", "link hookResume hookJob:resume \"aer\" -> t:0.0"] },
];

// A traded text a row rejects, and the rejection its untraded spelling (`zazozon ael zalazun vowurol.`) gets.
const REJECTED = [{ text: "zazozon al zalazun vowurol.", rejection: "hookSameRoleStack" }];

describe("a trade of two members of each closed-word, overlay-sense, pronoun and hook set committed to the tree", () => {
  it("spells each traded member with the other's spelling", () => {
    assert.deepEqual(TRADES.map(({ set, pair }) => pair.map((job) => formOfJob(inventory, set, job))), TRADES.map(({ before }) => [before[1], before[0]]));
  });

  it("spells each traded hook member of a form table with the other's spelling", () => {
    assert.deepEqual(
      TABLE_TRADES.map(({ table, pair }) => pair.map((job) => formOfJob(inventory, table.name, job))),
      [["ael", "al"], ["uel", "oel"], ["uor", "oer"]],
    );
  });

  for (const { text, rejection } of REJECTED) {
    it(`rejects ${text} as its untraded spelling is rejected`, () => {
      assert.equal(rejectionOf(text), rejection);
    });
  }

  for (const { text, ...expected } of CASES) {
    it(`reads ${text} as its untraded spelling reads, each member with its traded spelling's job`, () => {
      assert.deepEqual(valuesOf(text), expected);
    });
  }
});
