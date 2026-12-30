/** Tests for src/forms/retie-data.ts: the three inventories respelled under a trade of `concrete` and `named`. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { FormsMap } from "./map.js";
import { formsRetieContext, respellWords } from "./retie.js";
import { respellClosedWordsCsv, respellCompoundsCsv, respellDataCsv, respellOverlaysCsv } from "./retie-data.js";
import { memberText } from "./set-jobs.js";
import { written, type JobTrade } from "./test-spelling.js";

// The concrete and named word endings trade places.
const ENDINGS: JobTrade = ["parser.WORD_ENDING_CONSTRUCTIONS", "concrete", "named"];
const [CONCRETE, NAMED] = [memberText("parser.WORD_ENDING_CONSTRUCTIONS", "concrete"), memberText("parser.WORD_ENDING_CONSTRUCTIONS", "named")];

/** A row whose Ageben stands in `«…»`, as the tree spells it before the trade or after it. What stands outside is English, a job or a root. */
const spelled = (text: string, ...trades: readonly JobTrade[]): string => text.replace(/«([^»]*)»/g, (_, ageben: string) => written(ageben, ...trades));
const before = (text: string): string => spelled(text);
const after = (text: string): string => spelled(text, ENDINGS);
/** A sense form, read as the word its PoS letter writes (`h` + *avel*). */
const sense = (word: string, ...trades: readonly JobTrade[]): string => written(word, ...trades).slice(1);

const TRADE = {
  set: "parser.WORD_ENDING_CONSTRUCTIONS",
  madeOf: { kind: "slot", slot: "ending" },
  moved: [
    { job: "concrete", from: CONCRETE, to: NAMED },
    { job: "named", from: NAMED, to: CONCRETE },
  ],
  added: [],
  removed: [],
} satisfies FormsMap["sets"][number];
const MAP: FormsMap = { rev: "HEAD", commit: "0".repeat(40), sets: [TRADE] };
const CTX = formsRetieContext(MAP, new Set());

const CLOSED = [
  "form,english,kind,anchor,cue,job",
  "«uwen»,*I* (the speaker),pronoun,pronouns.md#special-pronouns,🎤: the live voice of the person talking,speaker",
  "«awan»,*you* (the listener),pronoun,pronouns.md#special-pronouns,🎧: the one receiving the sound,listener",
  '«uwenx»,*I and my people* (not you),pronoun,plurality.md#person-role-x,"the speaker plus that person\'s people, without the listener",meAndMine',
  "«yel»,*?* (a question),turn,speech-moves.md#turns,❓: a cue,question",
  "",
].map(before).join("\n");

const OVERLAYS = [
  "sense_form,pos,emoji,kind,gloss,definition,mnemonic,anchor,job",
  `${sense("gexal")},g,➕,relation,including,including («gonulal» after it),set join a+${NAMED} on /g/; mill-${NAMED} and u+v stay,joins.md#set-and-rank,including`,
  "unam,th,🗳️,sake,autonomy,autonomy sake (choice / agency),ballot records choice; choice is agency and self-direction,sakes.md#word-shape,autonomy",
  `${sense("havel")},h,🐣,phasal,already.lasting,ALREADY phasal (the change has happened); -${CONCRETE} not expected to change back,hatched chick is already out of the shell,already-still-yet.md#stage-of-change,alreadyLasting`,
  `«abal»,cite,🎒,clause_hinge,before,same-role before (A ahead of B; B is the whole of it),backpack holds what you need ahead; -${CONCRETE} closes the line at B,same-role-words.md#before-and-after,sameRoleBefore`,
  "",
].map(before).join("\n");

/** The hook of `owurolul`. */
const FROM = memberText("parser.HOOK_EXTRA_NOUN", "from");

const COMPOUNDS = [
  "stem,left,join,right,concrete,abstract,mnemonic,core",
  `erula${CONCRETE}ogoba,erula,concrete,ogoba,raincoat,,rain specifying coat is weather-shell clothing,compounds.md#beginner-practice`,
  "ebaheha,ebahe,,ha,bedroom,sanctum,bed + ha (a place that holds it) is the sleeping room; sanctum is a guarded inner place,",
  `«owurolul»,owuro,concrete,${FROM},leave,,walk cited -${CONCRETE} plus from is leave,`,
  "",
].map(before).join("\n");

describe("respellClosedWordsCsv", () => {
  const result = respellClosedWordsCsv(CLOSED, CTX);
  const lines = result.text.split("\n");

  it("respells each form that holds a moved ending, every other byte kept", () => {
    assert.equal(lines[1], after("«uwel»,*I* (the speaker),pronoun,pronouns.md#special-pronouns,🎤: the live voice of the person talking,speaker"));
    assert.equal(lines[3], after('«uwelx»,*I and my people* (not you),pronoun,plurality.md#person-role-x,"the speaker plus that person\'s people, without the listener",meAndMine'));
    assert.equal(result.text, [["«uwen»", "«uwel»"], ["«awan»", "«awal»"], ["«uwenx»", "«uwelx»"], ["«yel»", "«yen»"]].reduce((text, [from, to]) => text.replace(`\n${before(from!)},`, `\n${after(to!)},`), CLOSED));
    assert.deepEqual(result.changes, [
      { line: 2, column: "form", from: before("«uwen»"), to: after("«uwel»") },
      { line: 3, column: "form", from: before("«awan»"), to: after("«awal»") },
      { line: 4, column: "form", from: before("«uwenx»"), to: after("«uwelx»") },
      { line: 5, column: "form", from: before("«yel»"), to: after("«yen»") },
    ]);
    assert.deepEqual(result.lines, []);
  });
});

describe("a cue that names a vowel bare", () => {
  const [IN_ORDER, AND_OR] = [memberText("parser.JOIN_SERIES", "inOrder"), memberText("parser.JOIN_SERIES", "andOr")];
  const trade = (set: string): FormsMap["sets"][number] => ({ set, madeOf: { kind: "none" }, moved: [{ job: set === "parser.JOIN_SERIES" ? "inOrder" : "openBack", from: IN_ORDER, to: AND_OR }, { job: set === "parser.JOIN_SERIES" ? "andOr" : "openFront", from: AND_OR, to: IN_ORDER }], added: [], removed: [] });
  const cues = (sets: string[]): string[] => {
    const csv = ["form,english,kind,anchor,cue,job", `awan,*in fact*,discourse-hook,discourse-hooks.md#stacked-discourse,\`${IN_ORDER}\` ≈ a hook's,goFurther`, `uwen,*yes*,polar,questions.md#polar-particle,\`${AND_OR}\` ≈ a join's; ${AND_OR} in no span,yes`, ""].join("\n");
    const ctx = formsRetieContext({ ...MAP, sets: sets.map(trade) }, new Set());
    return respellClosedWordsCsv(csv, ctx).text.split("\n").slice(1, 3).map((line) => line.split(",")[4]!);
  };

  it("moves it with the set its kind of word is made of: a hook's with the vowel series, an answer word's with the join series", () => {
    const [hook, moved] = [`\`${IN_ORDER}\` ≈ a hook's`, `\`${AND_OR}\` ≈ a hook's`];
    const [join, joinMoved] = [`\`${AND_OR}\` ≈ a join's; ${AND_OR} in no span`, `\`${IN_ORDER}\` ≈ a join's; ${AND_OR} in no span`];
    assert.deepEqual(cues(["form.vowelSeries", "parser.JOIN_SERIES"]), [moved, joinMoved]);
    assert.deepEqual(cues(["parser.JOIN_SERIES"]), [hook, joinMoved]);
    assert.deepEqual(cues(["form.vowelSeries"]), [moved, join]);
  });
});

describe("respellOverlaysCsv", () => {
  const result = respellOverlaysCsv(OVERLAYS, CTX);

  it("moves the endings and the words that a row's notes name, and no part of a hyphenated word or of a sum", () => {
    const note = (form: string, word: string, ending: string): string => after(`${form},g,➕,relation,including,including («${word}» after it),set join a+${ending} on /g/; mill-${NAMED} and u+v stay,joins.md#set-and-rank,including`);
    assert.equal(result.text.split("\n")[1], note(sense("gexan", ENDINGS), "gonulan", CONCRETE));
  });

  it("respells a sense form as the word its PoS letter writes, and a same-role word bare", () => {
    const lines = result.text.split("\n");
    assert.equal(lines[2], OVERLAYS.split("\n")[2]);
    assert.equal(lines[3], `${sense("haven", ENDINGS)},h,🐣,phasal,already.lasting,ALREADY phasal (the change has happened); -${NAMED} not expected to change back,hatched chick is already out of the shell,already-still-yet.md#stage-of-change,alreadyLasting`);
    assert.equal(lines[4], after(`«aban»,cite,🎒,clause_hinge,before,same-role before (A ahead of B; B is the whole of it),backpack holds what you need ahead; -${NAMED} closes the line at B,same-role-words.md#before-and-after,sameRoleBefore`));
    assert.deepEqual(result.changes.filter(({ column }) => column === "sense_form").slice(1).map((change) => [change.line, change.column, change.from, change.to]), [
      [4, "sense_form", sense("havel"), sense("haven", ENDINGS)],
      [5, "sense_form", before("«abal»"), after("«aban»")],
    ]);
  });
});

describe("a row the inventory edit moved", () => {
  const edited = (set: string, moved: { job: string; from: string; to: string; roles?: string[] }[], kind: "words" | "senses") =>
    formsRetieContext({ ...MAP, sets: [{ set, madeOf: { kind }, moved, added: [], removed: [] }] }, new Set());

  it("keeps the spelling the edit gave it, where a second respelling would trade the two back", () => {
    const words = edited("closed.pronoun", [{ job: "speaker", from: before("«awan»"), to: before("«uwen»") }, { job: "listener", from: before("«uwen»"), to: before("«awan»") }], "words");
    assert.equal(respellClosedWordsCsv(CLOSED, words).text.split("\n").slice(0, 3).join("\n"), CLOSED.split("\n").slice(0, 3).join("\n"));
    const senses = edited("overlay.phasal", [{ job: "alreadyLasting", from: sense("haver"), to: sense("havel"), roles: ["h"] }, { job: "alreadyForNow", from: sense("havel"), to: sense("haver"), roles: ["h"] }], "senses");
    assert.equal(respellOverlaysCsv(OVERLAYS, senses).text, OVERLAYS);
  });
});

describe("respellCompoundsCsv", () => {
  const result = respellCompoundsCsv(COMPOUNDS, CTX);
  const lines = result.text.split("\n");
  const fields = (line: string) => line.split(",");

  it("respells a dictionary compound's stem at its join, which names its ending by its job, and leaves a tail-suffix row whole", () => {
    assert.equal(lines[1], `erula${NAMED}ogoba,erula,concrete,ogoba,raincoat,,rain specifying coat is weather-shell clothing,compounds.md#beginner-practice`);
    assert.equal(lines[2], COMPOUNDS.split("\n")[2]);
  });

  it("respells a hook compound by its parts: the stem by the respeller, the cited ending through the ending map", () => {
    const [stem, left, join, right, ...rest] = fields(lines[3]!);
    assert.equal(stem, respellWords(written("owurolul"), CTX));
    assert.deepEqual([left, join, right, rest.join(",")], ["owuro", "concrete", FROM, `leave,,walk cited -${NAMED} plus from is leave,`]);
  });

  it("respells a hook compound's hook through the hook set's moves", () => {
    const hooks: FormsMap = {
      ...MAP,
      sets: [TRADE, { set: "parser.HOOK_EXTRA_NOUN", madeOf: { kind: "none" }, moved: [{ job: "from", from: FROM, to: "uz" }], added: [], removed: [] }],
    };
    const out = respellCompoundsCsv(COMPOUNDS, formsRetieContext(hooks, new Set()));
    const [, left, join, right] = fields(out.text.split("\n")[3]!);
    assert.deepEqual([left, join, right], ["owuro", "concrete", "uz"]);
  });

  it("stops on a join that names no ending", () => {
    assert.throws(() => respellCompoundsCsv(COMPOUNDS.replace(",concrete,ogoba", ",l,ogoba"), CTX), /l is no ending's job/);
  });

  it("dispatches by file name", () => {
    assert.equal(respellDataCsv("lexicon-compounds.csv", COMPOUNDS, CTX).text, result.text);
    assert.equal(respellDataCsv("closed-words.csv", CLOSED, CTX).text, respellClosedWordsCsv(CLOSED, CTX).text);
  });
});
