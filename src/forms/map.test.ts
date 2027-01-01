/** Tests for src/forms/map.ts: a revision's inventory from its texts, the map between two inventories, the map as a respeller inventory. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { OverlayRow } from "../lexicon-search.js";
import { asSpelling } from "./spelling.js";
import { partIndex } from "./drill-sets.js";
import { DEFAULT_INVENTORY, respellText } from "./respell.js";
import type { FormTable } from "../grammar/claim-types.js";
import { formTableOfSource, formsMap, mapChanges, mapInventory, parseFormsMap, serializeFormsMap, spellingInventory, type SpellingInventory } from "./map.js";
import { memberText } from "./set-jobs.js";
import { written } from "./test-spelling.js";
import { onEnding } from "./word-endings.js";
import { ENDING } from "../grammar/jobs.generated.js";

// The two inventories below give invented jobs (`a`, `lasting`) the tree's own spellings, since the map reads its texts with the tree's parser.
const [STATEMENT, QUESTION] = [memberText("closed.turn", "statement"), memberText("closed.turn", "question")];
const [COMMAND, PROHIBITION] = [memberText("closed.turn", "command"), memberText("closed.turn", "prohibition")];
const [LASTING, THESE_DAYS] = [memberText("overlay.want", "wantLasting"), memberText("overlay.want", "wantTheseDays")];
const [CONCRETE, ABSTRACT, NAMED] = [onEnding("", ENDING.concrete), onEnding("", ENDING.abstract), onEnding("", ENDING.named)];
const STANCE = memberText("form.roleLetter", "stance");

describe("forms map", () => {
  it("reads a revision's form tables from their text and resolves them against its own tables and data", () => {
    const tableOf = (text: string, path: string): FormTable => formTableOfSource(text, path) ?? assert.fail(`${path} is a job list`);
    const table = tableOf(
      'import type { FormTable } from "../types.js";\n\nexport const X_FORMS = {\n  name: "parser.X",\n  members: [\n' +
        '    { job: "command", same: "closed.turn.command" },\n    { job: "rest", same: "closed.turn.command", part: "rootEnding" },\n  ],\n} satisfies FormTable;\n',
      "src/grammar/forms/x.ts",
    );
    const part = { name: "form.y" as const, members: [{ job: "long", form: "dazo" }] };
    const letters = { name: "form.roleLetter" as const, members: [{ job: "act", form: "y" }] };
    const inventory = spellingInventory(
      [table, part, letters],
      "form,english,kind,anchor,cue,job\nyul,command,turn,speech-moves.md#turns,cue,command\n",
      "sense_form,pos,emoji,kind,gloss,definition,mnemonic,anchor,job\nalom,th,🌠,want,WANT-these-days,want these days,a star,want-and-decide.md#want,wantTheseDays\n",
    );
    assert.deepEqual(inventory.sets, {
      "closed.turn": { command: "yul" },
      "overlay.want": { wantTheseDays: "alom" },
      "parser.X": { command: "yul", rest: "ul" },
      "form.y": { long: "dazo" },
      "form.roleLetter": { act: "y" },
    });
    const joined = tableOf('export const J = {\n  name: "parser.J",\n  members: [{ job: "both", parts: ["form.y.long", "\'q\'"] }],\n} satisfies FormTable;\n', "j.ts");
    assert.equal(spellingInventory([joined, part], "form,english,kind,anchor,cue,job\n", "sense_form,pos,emoji,kind,gloss,definition,mnemonic,anchor,job\n").sets["parser.J"]!["both"], "dazoq");
    const cued = '{ job: "both", parts: ["form.y.long"], cue: "add" }';
    assert.deepEqual(formTableOfSource(`export const J = { name: "parser.J", members: [${cued}] };`, "j.ts")?.members, [{ job: "both", parts: ["form.y.long"], cue: "add" }]);
    assert.throws(() => formTableOfSource('export const J = { name: "parser.J", members: [{ job: "both", form: "a", cue: true }] };', "j.ts"), /is none of \{ job, form \}/);
    assert.throws(() => formTableOfSource('export const J = { name: "parser.J", members: [{ job: "both", parts: [] }] };', "j.ts"), /is none of \{ job, form \}/);
    assert.throws(() => formTableOfSource('export const J = { name: "parser.J", members: [{ job: "both", same: "form.y.long", part: "half" }] };', "j.ts"), /is none of \{ job, form \}/);
    assert.throws(() => formTableOfSource("export const X = { name: NAME, members: [] };", "x.ts"), /x\.ts:1 is no literal/);
    const glyphs = formTableOfSource('export const G = {\n  name: "form.g",\n  written: true,\n  members: [{ job: "dot", form: "." }],\n} as const;\n', "g.ts");
    assert.deepEqual(glyphs, { name: "form.g", written: true, members: [{ job: "dot", form: "." }] });
    assert.equal(formTableOfSource('export const L = {\n  name: "parser.L",\n  of: "closed.turn",\n  jobs: ["command"],\n} satisfies JobList;\n', "l.ts"), undefined, "a job list spells nothing");
    assert.throws(() => formTableOfSource('export const G = { name: "form.g", written: false, members: [] };', "g.ts"), /g\.ts:1 is no form table/);
  });

  const overlay = (senseForm: string, pos: string): OverlayRow => ({ senseForm: asSpelling(senseForm), pos, kind: "want" }) as OverlayRow;
  const from: SpellingInventory = {
    sets: {
      "closed.turn": { a: STATEMENT, b: QUESTION, c: COMMAND },
      "overlay.want": { lasting: LASTING, theseDays: THESE_DAYS },
      "parser.ENDINGS": { concrete: CONCRETE, abstract: ABSTRACT, named: NAMED },
      "parser.SAME": { one: "da" },
    },
    overlays: [overlay(LASTING, STANCE), overlay(THESE_DAYS, STANCE), overlay(THESE_DAYS, "cite")],
  };
  const to: SpellingInventory = {
    sets: {
      "closed.turn": { a: QUESTION, b: STATEMENT, d: PROHIBITION },
      "overlay.want": { lasting: THESE_DAYS, theseDays: LASTING },
      "parser.ENDINGS": { concrete: ABSTRACT, abstract: CONCRETE, named: NAMED },
      "parser.SAME": { one: "da" },
    },
    overlays: [],
  };
  const map = formsMap("HEAD", "abc", from, to, () => partIndex(["yel zazozon vowurol.", "yal zanal walom zazozon vowurol."].map((text) => written(text))));

  it("maps each moved job, apart from the jobs only one side has, with each set's made-of", () => {
    assert.deepEqual(map.sets.map((s) => [s.set, s.madeOf]), [
      ["closed.turn", { kind: "words" }],
      ["overlay.want", { kind: "senses" }],
      ["parser.ENDINGS", { kind: "slot", slot: "ending" }],
    ]);
    assert.deepEqual(map.sets[0]!.added, [{ job: "d", to: PROHIBITION }]);
    assert.deepEqual(map.sets[0]!.removed, [{ job: "c", from: COMMAND }]);
    assert.deepEqual(map.sets[1]!.moved, [
      { job: "lasting", from: LASTING, to: THESE_DAYS, roles: [STANCE] },
      { job: "theseDays", from: THESE_DAYS, to: LASTING, roles: [STANCE] },
    ]);
    assert.deepEqual(mapChanges(map).slice(0, 2), [["closed.turn", "a", STATEMENT, QUESTION], ["closed.turn", "b", QUESTION, STATEMENT]]);
    assert.deepEqual(parseFormsMap(serializeFormsMap(map)), map);
    assert.deepEqual(formsMap("HEAD", "abc", from, from, () => assert.fail("no index for an empty map")).sets, []);
  });

  it("gives the respeller's inventory: whole words, an ending slot, overlay senses keyed by role letter", () => {
    const inventory = mapInventory(map);
    assert.deepEqual([...inventory.words], [[STATEMENT, QUESTION], [QUESTION, STATEMENT]]);
    assert.deepEqual([...inventory.slots.ending!], [[CONCRETE, ABSTRACT], [ABSTRACT, CONCRETE]]);
    assert.deepEqual([...inventory.senses], [[STANCE + LASTING, THESE_DAYS], [STANCE + THESE_DAYS, LASTING]]);
    const clash = { ...map, sets: [...map.sets, { ...map.sets[0]!, set: "closed.other", moved: [{ job: "a", from: STATEMENT, to: PROHIBITION }] }] };
    assert.throws(() => mapInventory(clash), new RegExp(`closed\\.turn moves the word ${STATEMENT} to ${QUESTION}, closed\\.other to ${PROHIBITION}`));
  });

  it("moves a hook in a hook compound too, for a set that spells its hooks and for one that names them", () => {
    const [from, awayFrom] = [memberText("parser.HOOK_EXTRA_NOUN", "from"), memberText("parser.HOOK_EXTRA_NOUN", "awayFrom")];
    for (const set of ["parser.HOOK_EXTRA_NOUN", "parser.HOOK_IN_CLAUSE"]) {
      const moved = [{ job: "leave", from, to: awayFrom }, { job: "recede", from: awayFrom, to: from }];
      const inventory = mapInventory({ rev: "HEAD", commit: "abc", sets: [{ set, madeOf: { kind: "words" }, moved, added: [], removed: [] }] });
      assert.deepEqual([...inventory.slots.hook!], [[from, awayFrom], [awayFrom, from]], set);
      assert.equal(respellText(written("zazozon vowurol ul blohahal. zazozon dezahol vowurolul."), DEFAULT_INVENTORY, inventory), written("zazozon vowurol um blohahal. zazozon dezahol vowurolum."), set);
    }
    assert.deepEqual(mapInventory(map).slots.hook, undefined);
  });
});
