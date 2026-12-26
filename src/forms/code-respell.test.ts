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
import { defaultFormInventory } from "./inventory.js";
import { DEFAULT_INVENTORY, respellWord, respellWordAlone } from "./respell.js";
import { memberSpelling, memberText } from "./set-jobs.js";
import { inventoryTraded, written, type JobTrade } from "./test-spelling.js";
import { onEnding } from "./word-endings.js";

const tables = loadDefaultTables();
const traded = (...trades: readonly JobTrade[]) => inventoryTraded(defaultFormInventory(), ...trades);
const ENDINGS = ["parser.WORD_ENDING_CONSTRUCTIONS", "concrete", "abstract"] as const;
const CLUES = ["overlay.evidential", "clues", "cluesStrong"] as const;
const LINKERS = ["closed.linker", "however", "therefore"] as const;

/** One case per code table part: the set and the two members traded, a word built in codes and its traded spelling. */
const CASES: Record<CodePart, [trade: JobTrade, word: string, spelled: string]> = {
  word: [["closed.turn", "command", "statement"], "yol", "yal"],
  sense: [CLUES, "theyom", "theyol"],
  rootEnding: [["closed.pronoun", "speaker", "listener"], "zuwen", "zawan"],
  series: [["parser.JOIN_SERIES", "everythingBut", "equalRank"], "zual", "zoel"],
  ending: [ENDINGS, "zazozol", "zazozom"],
  seriesEnding: [["parser.TIME_JOINS", "never", "neverAsFarAsKnown"], "hal", "ham"],
  hook: [["parser.HOOK_EXTRA_NOUN", "inThere", "there"], "ar", "er"],
  roleLetter: [["form.roleLetter", "subject", "object"], "zazozon", "dazozon"],
  seamVowel: [["form.vowelSeries", "open", "front"], "dowurolahathal", "dowurolahathel"],
};

describe("code respell", () => {
  it("has a case for every part the code table holds", () => {
    assert.deepEqual([...new Set(CODE_TABLE.map((row) => row.part))].sort(), Object.keys(CASES).sort());
  });
  for (const [part, [trade, word, spelled]] of Object.entries(CASES)) {
    it(`respells a ${part} member as an inventory that trades ${trade[0]} writes it`, () => {
      const to = respellerInventory(traded(trade), tables.overlays.values());
      assert.equal(respellWord(written(word), DEFAULT_INVENTORY, to), written(spelled));
    });
  }
  it("trades a holder's host's ending with the endings, and the host with its sense member", () => {
    const endings = respellerInventory(traded(ENDINGS), tables.overlays.values());
    assert.deepEqual([respellWordAlone(written("theyom"), DEFAULT_INVENTORY, endings), respellWordAlone(written("theyomazozor"), DEFAULT_INVENTORY, endings)], ["theyol", "theyolazozor"].map((word) => written(word)));
    const senses = respellerInventory(traded(CLUES), tables.overlays.values());
    assert.equal(respellWordAlone(written("theyomazozor"), DEFAULT_INVENTORY, senses), written("theyolazozor"));
    // Its role letter moves too, as a word built in codes has it.
    const roles = traded(["form.roleLetter", "stance", "subject"], ENDINGS);
    const holder = built(frontParts(ROLE.stance), part("root", "eyo"), endingPart(ENDING.abstract), part("root", "azozo"), endingPart(ENDING.resume));
    const moved = `${memberText("form.roleLetter", "subject")}${written("theyolazozor").slice(memberText("form.roleLetter", "stance").length)}`;
    assert.deepEqual([respellWordAlone(written("theyomazozor"), DEFAULT_INVENTORY, respellerInventory(roles, tables.overlays.values())), spellBuilt(holder, { ...tables, inventory: roles })], [moved, moved]);
  });
  it("spells a built holder's host as the sense form it is, and its anchor as its noun", () => {
    const word = built(frontParts(ROLE.stance), part("root", "eyo"), endingPart(ENDING.abstract), part("root", "azozo"), endingPart(ENDING.named));
    assert.equal(spellBuilt(word, { ...tables, inventory: traded(ENDINGS) }), written("theyolazozon"));
    assert.equal(spellBuilt(word, { ...tables, inventory: traded(["parser.WORD_ENDING_CONSTRUCTIONS", "abstract", "named"]) }), written("theyonazozom"));
  });
  it("trades a linker resumed on -r as the linker it resumes is spelled", () => {
    const to = respellerInventory(traded(LINKERS), tables.overlays.values());
    assert.deepEqual([respellWordAlone(written("xezem"), DEFAULT_INVENTORY, to), respellWordAlone(written("xezer"), DEFAULT_INVENTORY, to)], ["xahom", "xahor"].map((word) => written(word)));
    const both = respellerInventory(traded(LINKERS, ["parser.WORD_ENDING_CONSTRUCTIONS", "abstract", "resume"]), tables.overlays.values());
    assert.deepEqual([respellWordAlone(written("xezem"), DEFAULT_INVENTORY, both), respellWordAlone(written("xezer"), DEFAULT_INVENTORY, both)], ["xahor", "xahom"].map((word) => written(word)), "each on the ending as the inventory spells it");
  });
  it("spells a built word under the tables' inventory, glossing it under the code tables", () => {
    const moved = { ...tables, inventory: traded(["form.roleLetter", "subject", "object"]) };
    const name = built(frontParts(ROLE.subject), part("root", "azozo"), endingPart(ENDING.named));
    assert.equal(spellBuilt(name, moved), written("dazozon"));
    assert.equal(spellBuilt(name, tables), written("zazozon"));
    assert.equal(codeTables(moved).inventory, defaultFormInventory());
    assert.equal(codeTables(tables), tables);
  });
  it("spells a built word from its sequence under an inventory that trades a series, an ending and a role letter", () => {
    const inventory = traded(["parser.JOIN_SERIES", "everythingBut", "equalRank"], ENDINGS, ["form.roleLetter", "subject", "extraNoun"]);
    const moved = { ...tables, inventory };
    const join = [part("series", memberText("parser.JOIN_SERIES", "everythingBut")), endingPart(ENDING.concrete)];
    const words = [
      built(frontParts(ROLE.subject), join),
      built(frontParts(HOSTED), join),
      built(frontParts(ROLE.subject), part("root", "azozo"), endingPart(ENDING.concrete)),
      // Its letters read as the root `ua` on another part, so only the sequence says which part they are.
      built(frontParts(ROLE.subject), part("root", "ua"), endingPart(ENDING.concrete)),
    ];
    // The second and the last are put together from their members: no word is hosted on `z`, and `written` would read the
    // last one's root as the series.
    const [subject, extraNoun] = [memberText("form.roleLetter", "subject"), memberText("form.roleLetter", "extraNoun")];
    const hosted = `${subject}${memberText("form.wordMark", "hosted")}${memberText("parser.JOIN_SERIES", "equalRank")}`;
    assert.deepEqual(words.map((word) => spellBuilt(word, moved)), [written("boem"), onEnding(hosted, ENDING.abstract), written("bazozom"), onEnding(`${extraNoun}ua`, ENDING.abstract)]);
  });
  it("spells a listed hook compound by the root, ending and hook its builder gives, and finds none in a root's letters", () => {
    const moved = { ...tables, inventory: traded(ENDINGS, ["parser.HOOK_EXTRA_NOUN", "from", "near"]) };
    // The hook compound less its last letter, which reads as a root on that letter.
    const [stem, ending] = [part("root", written("owurolul").slice(0, -1)), endingPart(ENDING.concrete)];
    const leave = stemOn([stem], ending, tables);
    assert.deepEqual(leave.map(({ slot, text }) => `${slot}:${text}`), ["root:owuro", `leftEnding:${onEnding("", ENDING.concrete)}`, `hook:${memberText("parser.HOOK_EXTRA_NOUN", "from")}`]);
    assert.deepEqual(stemOn([stem], endingPart(ENDING.resume), tables).map(({ slot }) => slot), ["root", "ending"]);
    // The endings' trade spells *from* `um` and *near* `el`, and the hooks' then trades the two.
    assert.equal(spellBuilt(built(frontParts(ROLE.verb), leave), moved), written("vowuromel"));
    assert.equal(spellBuilt(built(frontParts(ROLE.verb), stem, ending), moved), written("vowurolum"));
  });
  it("reads an overlay row's traded sense form back to its code in the code tables", () => {
    const inventory = traded(CLUES);
    const [clues, cluesStrong] = [memberSpelling("overlay.evidential", "clues", defaultFormInventory()), memberSpelling("overlay.evidential", "cluesStrong", defaultFormInventory())];
    const rows = [...tables.overlays.values()].map((row) => (row.kind === "evidential" && row.senseForm === clues ? { ...row, senseForm: cluesStrong } : row.kind === "evidential" && row.senseForm === cluesStrong ? { ...row, senseForm: clues } : row));
    const moved = { ...tables, inventory, overlays: new Map(rows.map((row) => [`${row.pos}\0${row.senseForm}`, row])) };
    const senses = [...codeTables(moved).overlays.values()].filter((row) => row.kind === "evidential").map((row) => `${row.pos}${row.senseForm}`);
    assert.deepEqual(senses.sort(), [...tables.overlays.values()].filter((row) => row.kind === "evidential").map((row) => `${row.pos}${row.senseForm}`).sort());
  });
});
