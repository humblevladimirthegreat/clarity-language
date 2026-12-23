/** Tests for src/forms/retie-data.ts: the three inventories respelled under a trade of `concrete` and `named`. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { FormsMap } from "./map.js";
import { formsRetieContext, respellWords } from "./retie.js";
import { respellClosedWordsCsv, respellCompoundsCsv, respellDataCsv, respellOverlaysCsv } from "./retie-data.js";

// The concrete and named word endings trade places: `l` ↔ `n`.
const TRADE = {
  set: "parser.WORD_ENDING_CONSTRUCTIONS",
  madeOf: { kind: "slot", slot: "ending" },
  moved: [
    { job: "concrete", from: "l", to: "n" },
    { job: "named", from: "n", to: "l" },
  ],
  added: [],
  removed: [],
} satisfies FormsMap["sets"][number];
const MAP: FormsMap = { rev: "HEAD", commit: "0".repeat(40), sets: [TRADE] };
const CTX = formsRetieContext(MAP, new Set());

const CLOSED = [
  "form,english,kind,anchor,cue,job",
  "uwen,*I* (the speaker),pronoun,pronouns.md#special-pronouns,🎤: the live voice of the person talking,speaker",
  "awan,*you* (the listener),pronoun,pronouns.md#special-pronouns,🎧: the one receiving the sound,listener",
  'uwenx,*I and my people* (not you),pronoun,plurality.md#person-role-x,"the speaker plus that person\'s people, without the listener",meAndMine',
  "yel,*?* (a question),turn,speech-moves.md#turns,❓: a cue,question",
  "",
].join("\n");

const OVERLAYS = [
  "sense_form,pos,emoji,kind,gloss,definition,mnemonic,anchor,job",
  "unam,th,🗳️,sake,autonomy,autonomy sake (choice / agency),ballot records choice; choice is agency and self-direction,sakes.md#word-shape,autonomy",
  "avel,h,🐣,phasal,already.lasting,ALREADY phasal (the change has happened); -l not expected to change back,hatched chick is already out of the shell,already-still-yet.md#stage-of-change,alreadyLasting",
  "abal,cite,🎒,clause_hinge,before,same-role before (A ahead of B; B is the whole of it),backpack holds what you need ahead; -l closes the line at B,same-role-words.md#before-and-after,sameRoleBefore",
  "",
].join("\n");

const COMPOUNDS = [
  "stem,left,join,right,concrete,abstract,mnemonic,core",
  "erulalogoba,erula,l,ogoba,raincoat,,rain specifying coat is weather-shell clothing,compounds.md#beginner-practice",
  "ebaheha,ebahe,,ha,bedroom,sanctum,bed + ha (a place that holds it) is the sleeping room; sanctum is a guarded inner place,",
  "owurolul,owuro,l,ul,leave,,walk cited -l plus from is leave,",
  "",
].join("\n");

describe("respellClosedWordsCsv", () => {
  const result = respellClosedWordsCsv(CLOSED, CTX);
  const lines = result.text.split("\n");

  it("respells each form that holds a moved ending, every other byte kept", () => {
    assert.equal(lines[1], "uwel,*I* (the speaker),pronoun,pronouns.md#special-pronouns,🎤: the live voice of the person talking,speaker");
    assert.equal(lines[3], 'uwelx,*I and my people* (not you),pronoun,plurality.md#person-role-x,"the speaker plus that person\'s people, without the listener",meAndMine');
    assert.equal(result.text, CLOSED.replace("\nuwen,", "\nuwel,").replace("\nawan,", "\nawal,").replace("\nuwenx,", "\nuwelx,").replace("\nyel,", "\nyen,"));
    assert.deepEqual(result.changes, [
      { line: 2, column: "form", from: "uwen", to: "uwel" },
      { line: 3, column: "form", from: "awan", to: "awal" },
      { line: 4, column: "form", from: "uwenx", to: "uwelx" },
      { line: 5, column: "form", from: "yel", to: "yen" },
    ]);
    assert.deepEqual(result.lines, []);
  });
});

describe("respellOverlaysCsv", () => {
  const result = respellOverlaysCsv(OVERLAYS, CTX);

  it("respells a sense form as the word its PoS letter writes, and a same-role word bare", () => {
    const lines = result.text.split("\n");
    assert.equal(lines[1], OVERLAYS.split("\n")[1]);
    assert.equal(lines[2], "aven,h,🐣,phasal,already.lasting,ALREADY phasal (the change has happened); -l not expected to change back,hatched chick is already out of the shell,already-still-yet.md#stage-of-change,alreadyLasting");
    assert.equal(lines[3], "aban,cite,🎒,clause_hinge,before,same-role before (A ahead of B; B is the whole of it),backpack holds what you need ahead; -l closes the line at B,same-role-words.md#before-and-after,sameRoleBefore");
    assert.deepEqual(result.changes.map((change) => [change.line, change.column, change.from, change.to]), [
      [3, "sense_form", "avel", "aven"],
      [4, "sense_form", "abal", "aban"],
    ]);
  });
});

describe("a row the inventory edit moved", () => {
  const edited = (set: string, moved: { job: string; from: string; to: string; roles?: string[] }[], kind: "words" | "senses") =>
    formsRetieContext({ ...MAP, sets: [{ set, madeOf: { kind }, moved, added: [], removed: [] }] }, new Set());

  it("keeps the spelling the edit gave it, where a second respelling would trade the two back", () => {
    const words = edited("closed.pronoun", [{ job: "speaker", from: "awan", to: "uwen" }, { job: "listener", from: "uwen", to: "awan" }], "words");
    assert.equal(respellClosedWordsCsv(CLOSED, words).text.split("\n").slice(0, 3).join("\n"), CLOSED.split("\n").slice(0, 3).join("\n"));
    const senses = edited("overlay.phasal", [{ job: "alreadyLasting", from: "aver", to: "avel", roles: ["h"] }, { job: "alreadyForNow", from: "avel", to: "aver", roles: ["h"] }], "senses");
    assert.equal(respellOverlaysCsv(OVERLAYS, senses).text, OVERLAYS);
  });
});

describe("respellCompoundsCsv", () => {
  const result = respellCompoundsCsv(COMPOUNDS, CTX);
  const lines = result.text.split("\n");
  const fields = (line: string) => line.split(",");

  it("leaves a dictionary compound and a tail-suffix row whole: the respeller reads their stems as one root", () => {
    assert.equal(lines[1], "erulalogoba,erula,l,ogoba,raincoat,,rain specifying coat is weather-shell clothing,compounds.md#beginner-practice");
    assert.equal(lines[2], COMPOUNDS.split("\n")[2]);
  });

  it("respells a hook compound by its parts: the stem by the respeller, the cited ending through the ending map", () => {
    const [stem, left, join, right, ...rest] = fields(lines[3]!);
    assert.equal(stem, respellWords("owurolul", CTX));
    assert.deepEqual([left, join, right, rest.join(",")], ["owuro", "n", "ul", "leave,,walk cited -l plus from is leave,"]);
  });

  it("respells a hook compound's hook through the hook set's moves", () => {
    const hooks: FormsMap = {
      ...MAP,
      sets: [TRADE, { set: "parser.EXTRA_NOUN_HOOKS", madeOf: { kind: "none" }, moved: [{ job: "from", from: "ul", to: "uz" }], added: [], removed: [] }],
    };
    const out = respellCompoundsCsv(COMPOUNDS, formsRetieContext(hooks, new Set()));
    const [, left, join, right] = fields(out.text.split("\n")[3]!);
    assert.deepEqual([left, join, right], ["owuro", "n", "uz"]);
  });

  it("dispatches by file name", () => {
    assert.equal(respellDataCsv("lexicon-compounds.csv", COMPOUNDS, CTX).text, result.text);
    assert.equal(respellDataCsv("closed-words.csv", CLOSED, CTX).text, respellClosedWordsCsv(CLOSED, CTX).text);
  });
});
