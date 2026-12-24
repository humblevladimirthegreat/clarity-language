/**
 * Words built in codes, spelled once (code-respell.ts): under an inventory that trades two members of a set of each
 * code table part, a word built in codes is respelled as that inventory writes it.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { CODE_TABLE, type CodePart } from "./code-table.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { built, endingPart, frontParts, part } from "./built.js";
import { codeTables, respellerInventory, spellBuilt } from "./code-respell.js";
import { ENDING, ROLE } from "../grammar/jobs.generated.js";
import { HOSTED } from "./leaf-front.js";
import { stemOn } from "../parse/gloss-inverse.js";
import { defaultFormInventory, type FormInventory } from "./inventory.js";
import { inventoryMovedBy } from "./moved-inventory.js";
import { DEFAULT_INVENTORY, respellWord, respellWordAlone } from "./respell.js";
import { spellingMoves, asSpelling } from "./spelling.js";

const tables = loadDefaultTables();
const swap = (inventory: FormInventory, set: string, a: string, b: string) => inventoryMovedBy(inventory, new Map([[set, spellingMoves([[a, b], [b, a]])]]), `${set}: ${a} and ${b} traded`);
const traded = (set: string, a: string, b: string) => swap(defaultFormInventory(), set, a, b);

/** One case per code table part: the set, the two members traded, a word built in codes and its traded spelling. */
const CASES: Record<CodePart, [set: string, a: string, b: string, word: string, spelled: string]> = {
  word: ["closed.turn", "yol", "yal", "yol", "yal"],
  sense: ["overlay.evidential", "eyom", "eyol", "theyom", "theyol"],
  rootEnding: ["closed.pronoun", "uwen", "awan", "zuwen", "zawan"],
  series: ["parser.JOIN_SERIES", "ua", "oe", "zual", "zoel"],
  ending: ["parser.WORD_ENDING_CONSTRUCTIONS", "l", "m", "zazozol", "zazozom"],
  seriesEnding: ["parser.TIME_JOINS", "al", "am", "hal", "ham"],
  hook: ["parser.HOOK_EXTRA_NOUN", "ar", "er", "ar", "er"],
  roleLetter: ["form.roleLetter", "z", "d", "zazozon", "dazozon"],
  seamVowel: ["form.vowelSeries", "a", "e", "dowurolahathal", "dowurolahathel"],
};

describe("code respell", () => {
  it("has a case for every part the code table holds", () => {
    assert.deepEqual([...new Set(CODE_TABLE.map((row) => row.part))].sort(), Object.keys(CASES).sort());
  });
  for (const [part, [set, a, b, word, spelled]] of Object.entries(CASES)) {
    it(`respells a ${part} member as an inventory that trades ${set} writes it`, () => {
      const to = respellerInventory(traded(set, a, b), tables.overlays.values());
      assert.equal(respellWord(word, DEFAULT_INVENTORY, to), spelled);
    });
  }
  it("keeps a holder's host's ending as its code under an ending trade, and trades the host with its sense member", () => {
    const endings = respellerInventory(traded("parser.WORD_ENDING_CONSTRUCTIONS", "l", "m"), tables.overlays.values());
    assert.deepEqual([respellWordAlone("theyom", DEFAULT_INVENTORY, endings), respellWordAlone("theyomazozor", DEFAULT_INVENTORY, endings)], ["theyol", "theyomazozor"]);
    const senses = respellerInventory(traded("overlay.evidential", "eyom", "eyol"), tables.overlays.values());
    assert.equal(respellWordAlone("theyomazozor", DEFAULT_INVENTORY, senses), "theyolazozor");
  });
  it("trades a linker resumed on -r as the linker it resumes is spelled", () => {
    const to = respellerInventory(traded("closed.linker", "xezem", "xahom"), tables.overlays.values());
    assert.deepEqual([respellWordAlone("xezem", DEFAULT_INVENTORY, to), respellWordAlone("xezer", DEFAULT_INVENTORY, to)], ["xahom", "xahor"]);
    const both = respellerInventory(swap(traded("closed.linker", "xezem", "xahom"), "parser.WORD_ENDING_CONSTRUCTIONS", "m", "r"), tables.overlays.values());
    assert.deepEqual([respellWordAlone("xezem", DEFAULT_INVENTORY, both), respellWordAlone("xezer", DEFAULT_INVENTORY, both)], ["xahor", "xahom"], "each on the ending as the inventory spells it");
  });
  it("spells a built word under the tables' inventory, glossing it under the code tables", () => {
    const moved = { ...tables, inventory: traded("form.roleLetter", "z", "d") };
    const name = built(frontParts(ROLE.subject), part("root", "azozo"), endingPart(ENDING.named));
    assert.equal(spellBuilt(name, moved), "dazozon");
    assert.equal(spellBuilt(name, tables), "zazozon");
    assert.equal(codeTables(moved).inventory, defaultFormInventory());
    assert.equal(codeTables(tables), tables);
  });
  it("spells a built word from its sequence under an inventory that trades a series, an ending and a role letter", () => {
    const inventory = swap(swap(swap(defaultFormInventory(), "parser.JOIN_SERIES", "ua", "oe"), "parser.WORD_ENDING_CONSTRUCTIONS", "l", "m"), "form.roleLetter", "z", "b");
    const moved = { ...tables, inventory };
    const join = [part("series", "ua"), endingPart(ENDING.concrete)];
    const words = [
      built(frontParts(ROLE.subject), join),
      built(frontParts(HOSTED), join),
      built(frontParts(ROLE.subject), part("root", "azozo"), endingPart(ENDING.concrete)),
      // Its letters read as the root `ua` on another part, so only the sequence says which part they are.
      built(frontParts(ROLE.subject), part("root", "ua"), endingPart(ENDING.concrete)),
    ];
    assert.deepEqual(words.map((word) => spellBuilt(word, moved)), ["boem", "zloem", "bazozom", "buam"]);
  });
  it("spells a listed hook compound by the root, ending and hook its builder gives, and finds none in a root's letters", () => {
    const moved = { ...tables, inventory: swap(swap(defaultFormInventory(), "parser.WORD_ENDING_CONSTRUCTIONS", "l", "m"), "parser.HOOK_EXTRA_NOUN", "um", "el") };
    const [stem, ending] = [part("root", "owurolu"), endingPart(ENDING.concrete)];
    const leave = stemOn([stem], ending, tables);
    assert.deepEqual(leave.map(({ slot, text }) => `${slot}:${text}`), ["root:owuro", "leftEnding:l", "hook:ul"]);
    assert.deepEqual(stemOn([stem], endingPart(ENDING.resume), tables).map(({ slot }) => slot), ["root", "ending"]);
    // The endings' trade spells *from* `um` and *near* `el`, and the hooks' then trades the two.
    assert.equal(spellBuilt(built(frontParts(ROLE.verb), leave), moved), "vowuromel");
    assert.equal(spellBuilt(built(frontParts(ROLE.verb), stem, ending), moved), "vowurolum");
  });
  it("reads an overlay row's traded sense form back to its code in the code tables", () => {
    const inventory = traded("overlay.evidential", "eyom", "eyol");
    const rows = [...tables.overlays.values()].map((row) => (row.kind === "evidential" && row.senseForm === "eyom" ? { ...row, senseForm: asSpelling("eyol") } : row.kind === "evidential" && row.senseForm === "eyol" ? { ...row, senseForm: asSpelling("eyom") } : row));
    const moved = { ...tables, inventory, overlays: new Map(rows.map((row) => [`${row.pos}\0${row.senseForm}`, row])) };
    const senses = [...codeTables(moved).overlays.values()].filter((row) => row.kind === "evidential").map((row) => `${row.pos}${row.senseForm}`);
    assert.deepEqual(senses.sort(), [...tables.overlays.values()].filter((row) => row.kind === "evidential").map((row) => `${row.pos}${row.senseForm}`).sort());
  });
});
