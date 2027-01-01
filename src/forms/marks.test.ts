/** Tests for src/forms/marks.ts and src/forms/unmarked.ts: each case in a test that a trade once got wrong is found with no mark, and moves with one. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { FormsMap } from "./map.js";
import { respellMarks } from "./marks.js";
import { formsRetieContext } from "./retie.js";
import { memberText } from "./set-jobs.js";
import { bare, markedBy } from "./test-marks.js";
import { written, type JobTrade } from "./test-spelling.js";
import { unmarkedContext, unmarkedIn } from "./unmarked.js";

/** `concrete` and `named` of the word endings trade places. */
const TRADE: JobTrade = ["parser.WORD_ENDING_CONSTRUCTIONS", "concrete", "named"];
/** The two endings as the tree spells them: after the trade, a word's concrete ending is `NAMED` and its named one `CONCRETE`. */
const [CONCRETE, NAMED] = [memberText("parser.WORD_ENDING_CONSTRUCTIONS", "concrete"), memberText("parser.WORD_ENDING_CONSTRUCTIONS", "named")];

/** An ending made of others, as a map moves it with its parts. */
const composed = (job: "nameInstance" | "standInLocked" | "standInNamed"): { job: string; from: string; to: string } => {
  const from = memberText("parser.WORD_ENDING_CONSTRUCTIONS", job);
  return { job, from, to: [...from].map((letter) => (letter === CONCRETE ? NAMED : letter === NAMED ? CONCRETE : letter)).join("") };
};
const MAP: FormsMap = {
  rev: "HEAD",
  commit: "0".repeat(40),
  sets: [{ set: "parser.WORD_ENDING_CONSTRUCTIONS", madeOf: { kind: "slot", slot: "ending" }, moved: [{ job: "concrete", from: CONCRETE, to: NAMED }, { job: "named", from: NAMED, to: CONCRETE }, ...(["nameInstance", "standInLocked", "standInNamed"] as const).map(composed)], added: [], removed: [] }],
};

/** A text whose Ageben stands in `«…»`, as the tree spells it before the trade or after it; `‹…›` is the text's own `« »`. */
const spelled = (text: string, ...trades: readonly JobTrade[]): string => text.replace(/«([^»]*)»/g, (_, ageben: string) => written(ageben, ...trades)).replace(/‹/g, "«").replace(/›/g, "»");
const before = (text: string): string => spelled(text);
const after = (text: string): string => spelled(text, TRADE);

const HOMOGRAPHS = ["on", "an", "al", "hal", "dal", "val", "van", "xun"];
const ENGLISH = new Set(["the", ...HOMOGRAPHS, ...HOMOGRAPHS.map((word) => written(word)), "then", "warn", "eval", "dual", written("dual"), "barrel", "global", "never", "call", "ending", "takes", "even", "or", "digits", "words", "denial", "list", "marks", "join", "as", "no", "blank", "clashes", "with", "first"]);
const ctx = formsRetieContext(MAP, ENGLISH);
const reads = unmarkedContext(ENGLISH, new Set(["azozo"]));
const NAMES = new Map([[before("«Azozon»"), after("«Azozol»")]]);

const marked = (source: string): string => markedBy(source, reads);
/** Each line of a test to the line after the tool's marks and the retie, the marks taken off. */
const moves = (pairs: readonly (readonly [string, string])[], names = NAMES): void => {
  const { text, lines } = respellMarks(marked(pairs.map(([old]) => before(old)).join("\n")), "x.test.ts", ctx, names);
  assert.deepEqual(bare(text).split("\n"), pairs.map(([, next]) => after(next)));
  assert.deepEqual(lines, []);
};
/** What the finder says of each unmarked text: its parts, or `whole`. */
const found = (source: string): (string | string[])[] => unmarkedIn(before(source), "x.test.ts", reads).map(({ parts }) => (parts.length === 0 ? "whole" : parts));
/** The same with a word it may not take for Ageben. */
const doubtful = (source: string): string[] => unmarkedIn(before(source), "x.test.ts", reads).flatMap((one) => one.doubtful);

describe("the marks", () => {
  it("move what they mark and no other text of a test", () => {
    const source = (word: string, kept: string): string => `a(ab("${word}"), "${kept}", notAgeben("${kept}"), ab("${word} and ${kept}", "${word}"));`;
    const [old, next] = [before("«azozon»"), after("«azozol»")];
    const kept = before("«yel»");
    assert.equal(respellMarks(source(old, kept), "x.test.ts", ctx, NAMES).text, source(next, kept));
  });

  it("move a word beside a sign no sentence has there, and nothing of a tag or a payload", () => {
    const payload = `d<${before("«onuren»")}>`;
    const glued = [
      ['ab(/^«zalazun» «vowuvom»\\.$/);', 'ab(/^«zalazul» «vowuvom»\\.$/);'],
      ['ab("<«blodozel»> g:«ul»(«zalazun») «zalazun»@page");', 'ab("<«blodozen»> g:«un»(«zalazul») «zalazul»@page");'],
      [`ab('<p class="ageben" id="a">«zalazun»</p> ${payload} «vowurol».');`, `ab('<p class="ageben" id="a">«zalazul»</p> ${payload} «vowuron».');`],
      ['ab("«zazozon» d[«zalazun» th(«hugowul» |]");', 'ab("«zazozol» d[«zalazul» th(«hugowun» |]");'],
    ] as const;
    const { text, lines } = respellMarks(glued.map(([old]) => before(old)).join("\n"), "x.test.ts", ctx, new Map());
    assert.deepEqual(text.split("\n"), glued.map(([, next]) => after(next)));
    assert.deepEqual(lines, []);
  });

  it("throw on a mark of what is no text as written", () => {
    assert.throws(() => respellMarks("ab(word);", "x.test.ts", ctx, NAMES), /x\.test\.ts:1: ab\(…\) takes a string/);
  });
});

describe("a test's Ageben with no mark", () => {
  it("is found as a sentence, a word, a wrong form beside one, and a template round its payload's gap", () => {
    moves([
      ['const a = "«zazozon dodozel dal vayebel.»";', 'const a = "«zazozol dodozen dan vayeben.»";'],
      ['const b = "the first call, then the last on hold";', 'const b = "the first call, then the last on hold";'],
      ["say(`«yol dual gavonal gwedovonal» bl<${folder}> «vanalayebel».`);", "say(`«yon duan gavonan gwedovonan» bl<${folder}> «vananayeben».`);"],
      ['log("warn", "«zazozon vowurol.»");', 'log("warn", "«zazozol vowuron.»");'],
    ]);
  });

  it("is found as an ending alone by the word beside it, in a list of them, and after a payload", () => {
    moves([
      [`tag("«zwal»", "${CONCRETE}");`, `tag("«zwan»", "${NAMED}");`],
      [`const b = { raw: "«zazozon»", ending: "${NAMED}" };`, `const b = { raw: "«zazozol»", ending: "${CONCRETE}" };`],
      [`const c = lookup("bank", "${NAMED}");`, `const c = lookup("bank", "${NAMED}");`],
      [`const d = ["${CONCRETE}", "m", "${NAMED}"];`, `const d = ["${NAMED}", "m", "${CONCRETE}"];`],
      [`isWord("z<Sam>${NAMED}");`, `isWord("z<Sam>${CONCRETE}");`],
    ]);
  });

  it("is found as an object's key, with what reads it", () => {
    moves([
      ['const gifts = { «azozon»: ["book"], rel: "in" };', 'const gifts = { «azozol»: ["book"], rel: "in" };'],
      ["equal(gifts.«azozon», gifts.rel);", "equal(gifts.«azozol», gifts.rel);"],
    ]);
  });

  it("is found as a word spelled like English where the test writes other Ageben, and no setting or job is", () => {
    moves([
      ['check(hook("«ul»"), hook("«on»"));', 'check(hook("«un»"), hook("«ol»"));'],
      ['equal(word, "«hal»");', 'equal(word, "«han»");'],
      ['found.some((one) => one.spelling === "«yel»");', 'found.some((one) => one.spelling === "«yen»");'],
      ['emitter("on");', 'emitter("on");'],
    ]);
    assert.deepEqual(found('const row = { jobs: ["on", "in"] };'), []);
  });

  it("is found as the parts of a text that holds English, a label, a sign or quote marks", () => {
    moves([
      ['const a = "give: «zezuyon dual vewal hwuvul.»";', 'const a = "give: «zezuyol duan vewan hwuvun.»";'],
      ['const b = "«tholezem > hal», «tholezem» > joinSeries:not, joinSeries:not > «hal»";', 'const b = "«tholezem > han», «tholezem» > joinSeries:not, joinSeries:not > «han»";'],
      ['const c = "Asserted | «azozon» | «zwuzel»→«zazozon»";', 'const c = "Asserted | «azozol» | «zwuzen»→«zazozol»";'],
      ['const d = "At most 1 call for each of ‹«dual godozel»› (2 now).";', 'const d = "At most 1 call for each of ‹«duan godozen»› (2 now).";'],
      ["const e = \"node scripts/reading.mjs '«yalazun.»' 2>&1\";", "const e = \"node scripts/reading.mjs '«yalazul.»' 2>&1\";"],
      ['const f = "all of «zazozon»\'s denial, which don\'t move";', 'const f = "all of «zazozol»\'s denial, which don\'t move";'],
      ['const g = "z-«Azozon» | v-walk";', 'const g = "z-«Azozol» | v-walk";'],
      ["match(says, /^For ‹«dual godozel»›: \\d+/);", "match(says, /^For ‹«duan godozen»›: \\d+/);"],
    ]);
  });

  it("is found as a form that a title names in English, one after a rewrite's gap, and one that `/` sets beside another", () => {
    assert.deepEqual(found('it("clashes with «hal» on the first call", f);'), [[before("«hal»")]]);
    assert.deepEqual(found('it("an in-sentence «xun»\'s denial has no mark", f);'), [[before("«xun»")]]);
    assert.deepEqual(found('spec({ replace: "{pos}«al»" });'), [[before("«al»")]]);
    assert.deepEqual(found('const held = ["form «on» / «en» = as-said", "come on / off the page"];').flat().sort(), ["en", "on"].map((word) => before(`«${word}»`)).sort());
    assert.deepEqual(doubtful('const a = "«zazozon» on the call";'), ["on"]);
  });

  it("is found as a bare ending in a title or a message, and no option of a command", () => {
    const title = (ending: string): string => `it("marks a join -${ending} as no blank", f);`;
    moves([[title(CONCRETE), title(NAMED)], ['run("ls", "-l");', 'run("ls", "-l");'], [`count("wc -${CONCRETE} for a trailing newline");`, `count("wc -${CONCRETE} for a trailing newline");`]]);
    assert.deepEqual(found(`throws(read, /never the call ending -${NAMED}/);`), [[`-${NAMED}`]]);
  });

  it("is found in a page's code spans, its comments and its headings' ids", () => {
    moves([
      ['const ids = pageIds("## Rather (`«uel»`)");', 'const ids = pageIds("## Rather (`«uen»`)");'],
      ['deepEqual(ids, ["rather-«uel»"]);', 'deepEqual(ids, ["rather-«uen»"]);'],
      ['const a = "<!-- `«zububun»` -->";', 'const a = "<!-- `«zububul»` -->";'],
      [`match(report, /\`«zazozon vowurol»\\.\`: no word «dezahol», ends in \`-${CONCRETE}\`/);`, `match(report, /\`«zazozol vowuron»\\.\`: no word «dezahon», ends in \`-${NAMED}\`/);`],
    ]);
  });

  it("is none once it has its mark, and a text marked as no Ageben is none", () => {
    const source = before('a("«zazozon vowurol.»", "takes «godozel» there", `«yel» ${b("«azozon»")}`);');
    assert.deepEqual(unmarkedIn(marked(source), "x.test.ts", reads), []);
    assert.deepEqual(found('a(notAgeben("«azozon»"));'), []);
  });
});
