/** Tests for src/forms/map.ts: a revision's inventory from its texts, the map between two inventories, the map as a respeller inventory. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { OverlayRow } from "../lexicon-search.js";
import { asSpelling } from "./spelling.js";
import { partIndex } from "./drill-sets.js";
import { DEFAULT_INVENTORY, respellText } from "./respell.js";
import type { FormTable } from "../grammar/types.js";
import { formTableOfSource, formsMap, mapChanges, mapInventory, parseFormsMap, serializeFormsMap, spellingInventory, type SpellingInventory } from "./map.js";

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
      "closed.turn": { a: "yal", b: "yel", c: "yol" },
      "overlay.want": { lasting: "alol", theseDays: "alom" },
      "parser.ENDINGS": { concrete: "l", abstract: "m", named: "n" },
      "parser.SAME": { one: "da" },
    },
    overlays: [overlay("alol", "th"), overlay("alom", "th"), overlay("alom", "cite")],
  };
  const to: SpellingInventory = {
    sets: {
      "closed.turn": { a: "yel", b: "yal", d: "yul" },
      "overlay.want": { lasting: "alom", theseDays: "alol" },
      "parser.ENDINGS": { concrete: "m", abstract: "l", named: "n" },
      "parser.SAME": { one: "da" },
    },
    overlays: [],
  };
  const map = formsMap("HEAD", "abc", from, to, () => partIndex(["yel zazozon vowurol.", "yal zanal walom zazozon vowurol."]));

  it("maps each moved job, apart from the jobs only one side has, with each set's made-of", () => {
    assert.deepEqual(map.sets.map((s) => [s.set, s.madeOf]), [
      ["closed.turn", { kind: "words" }],
      ["overlay.want", { kind: "senses" }],
      ["parser.ENDINGS", { kind: "slot", slot: "ending" }],
    ]);
    assert.deepEqual(map.sets[0]!.added, [{ job: "d", to: "yul" }]);
    assert.deepEqual(map.sets[0]!.removed, [{ job: "c", from: "yol" }]);
    assert.deepEqual(map.sets[1]!.moved, [
      { job: "lasting", from: "alol", to: "alom", roles: ["th"] },
      { job: "theseDays", from: "alom", to: "alol", roles: ["th"] },
    ]);
    assert.deepEqual(mapChanges(map).slice(0, 2), [["closed.turn", "a", "yal", "yel"], ["closed.turn", "b", "yel", "yal"]]);
    assert.deepEqual(parseFormsMap(serializeFormsMap(map)), map);
    assert.deepEqual(formsMap("HEAD", "abc", from, from, () => assert.fail("no index for an empty map")).sets, []);
  });

  it("gives the respeller's inventory: whole words, an ending slot, overlay senses keyed by role letter", () => {
    const inventory = mapInventory(map);
    assert.deepEqual([...inventory.words], [["yal", "yel"], ["yel", "yal"]]);
    assert.deepEqual([...inventory.slots.ending!], [["l", "m"], ["m", "l"]]);
    assert.deepEqual([...inventory.senses], [["thalol", "alom"], ["thalom", "alol"]]);
    const clash = { ...map, sets: [...map.sets, { ...map.sets[0]!, set: "closed.other", moved: [{ job: "a", from: "yal", to: "yul" }] }] };
    assert.throws(() => mapInventory(clash), /closed\.turn moves the word yal to yel, closed\.other to yul/);
  });

  it("moves a hook in a hook compound too, for a set that spells its hooks and for one that names them", () => {
    for (const set of ["parser.HOOK_EXTRA_NOUN", "parser.HOOK_IN_CLAUSE"]) {
      const moved = [{ job: "leave", from: "ul", to: "um" }, { job: "recede", from: "um", to: "ul" }];
      const inventory = mapInventory({ rev: "HEAD", commit: "abc", sets: [{ set, madeOf: { kind: "words" }, moved, added: [], removed: [] }] });
      assert.deepEqual([...inventory.slots.hook!], [["ul", "um"], ["um", "ul"]], set);
      assert.equal(respellText("zazozon vowurol ul blohahal. zazozon dezahol vowurolul.", DEFAULT_INVENTORY, inventory), "zazozon vowurol um blohahal. zazozon dezahol vowurolum.", set);
    }
    assert.deepEqual(mapInventory(map).slots.hook, undefined);
  });
});
