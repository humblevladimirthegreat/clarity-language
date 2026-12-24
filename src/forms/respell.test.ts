import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { isTreeRoot } from "../parse/default-tables.js";
import { tryParseWord } from "../parse/try-parse.js";
import type { MorphWord } from "../parse/types.js";
import { parseWord } from "./word.js";
import { formsCorpus, formsSource } from "./corpus.js";
import { UnspelledWord, wordParts } from "./parts.js";
import { DEFAULT_INVENTORY, respellerParts, respellText, respellWord, SLOT_TRADES, slotSpelledAs, textWords, type Inventory, type TradeSlot } from "./respell.js";
import { grammar as shapeRows } from "../grammar/shape-rows.js";
import { ROLE } from "../grammar/jobs.generated.js";
import { asSpelling } from "./spelling.js";

/** A word's parts as `slot:letters`, a hook written short with its value in brackets. */
function shown(raw: string): string {
  return wordParts(parseWord(raw))
    .map((part) => `${part.slot}:${part.letters}${part.value === part.letters ? "" : `(${part.value})`}`)
    .join(" ");
}

// One word of each family the word grammar builds, and its located parts.
const PARTS: [string, string][] = [
  ["zodozel", "pos:z root:odoze ending:l"],
  ["zual", "pos:z series:ua ending:l"],
  ["zexual", "pos:z hook:e(el) seam:x series:ua ending:l"],
  ["zemxuam", "pos:z hook:em seam:x series:ua ending:m"],
  ["yal", "pos:y series:a ending:l"],
  ["barl", "pos:b series:a ending:rl"],
  ["uwen", "root:uwe ending:n"],
  ["habal", "pos:h root:aba ending:l"],
  ["ael", "hook:ael"],
  ["hwuvam", "pos:h seam:w reach:u part:v answer:a ending:m"],
  ["zwal", "pos:z seam:w tag:a ending:l"],
  ["zwuzer", "pos:z seam:w reach:u part:z pointer:e ending:r"],
  ["gwezuduyexal", "pos:g seam:w reach:e part:z root:uduye seam:x stance:a ending:l"],
  ["hodaxol", "pos:h root:oda seam:x stance:o ending:l"],
  ["thuwatham", "pos:th root:uwa seam:th stance:a ending:m"],
  ["zragemxezuyel", "pos:z marker:ra digits:ge seam:mx root:ezuye ending:l"],
  ["guoxowurolul", "pos:g hook:uo(uol) seam:x root:owurolu ending:l"],
  ["zuexavuvuthol", "pos:z hook:ue(uel) seam:x root:avuvu seam:th reach:o ending:l"],
  ["awalalul", "root:awalalu ending:l"],
  ["glawal", "pos:g bound:l root:awa ending:l"],
  ["blawahal", "pos:b bound:l root:awaha ending:l"],
  ["d[azozon]", "pos:d span:[azozon]"],
  ["@<Sam>", "endingMark:@ span:<Sam>"],
  ["z<Sam>l", "pos:z foreign:<Sam> ending:l"],
  ["ragel", "marker:ra digits:ge ending:l"],
  ["z+3", "pos:z marker:+ digits:3"],
  ["z~+3", "pos:z endingMark:~ marker:+ digits:3"],
];

const SERIES_UE: Inventory = { name: "series ua:ue", words: new Map(), senses: new Map(), slots: { series: new Map([["ua", "ue"]]) } };
const HOOK_OM: Inventory = { name: "hook el:om", words: new Map(), senses: new Map(), slots: { hook: new Map([["el", "om"]]) } };
const SENSE_ABAM: Inventory = { name: "abal:abam", words: new Map(), senses: new Map([["habal", "abam"]]), slots: {} };

describe("wordParts", () => {
  for (const [raw, parts] of PARTS) {
    it(`lays out ${raw}`, () => assert.equal(shown(raw), parts));
  }

  it("throws on a field it cannot place, and on letters no field explains", () => {
    const misplaced: MorphWord = { raw: asSpelling("zual"), pos: ROLE.subject, ending: "concrete", family: { kind: "joinMarker", series: "anythingBut" } };
    assert.throws(() => wordParts(misplaced), (error) => error instanceof UnspelledWord && error.word === "zual");
    const leftover: MorphWord = { raw: asSpelling("zualx"), pos: ROLE.subject, ending: "concrete", family: { kind: "joinMarker", series: "everythingBut" } };
    assert.throws(() => wordParts(leftover), UnspelledWord);
  });
});

/** The set each slot that is its own trades by: the code table's for a part it reads, else the form table that spells it. */
const SLOT_SETS: Partial<Record<TradeSlot, string>> = {
  pos: "form.roleLetter",
  series: "parser.JOIN_SERIES",
  ending: "parser.WORD_ENDING_CONSTRUCTIONS",
  seamVowel: "form.vowelSeries",
  seam: "form.wordMark",
  marker: "form.numberMarker",
};

/** The slot each named part of the shape rows is laid out in, where a set in `SLOT_SETS` spells it. */
const PART_SLOTS: Readonly<Record<string, TradeSlot>> = {
  pos: "pos", part: "part", series: "series", ending: "ending", horizon: "horizon", reach: "reach", stance: "stance",
  pointer: "pointer", locus: "locus", answer: "answer", vowels: "tag", approx: "seam", marker: "marker", label: "marker", m: "marker",
};

/** The parts of a hook, which the respeller spells as one slot (`spellHook`, respell.ts). */
const HOOK_PIECES: ReadonlySet<string> = new Set(["HookPrefixVowels vowels", "HookPrefix zone", "HookedJoinHook end"]);
/** The rule that reads a seam vowel: a part that names it as its shape is spelled by that rule's set. */
const SEAM_VOWEL_RULE = "SeamVowel";

/** Each named part of the shape rows that a set in `SLOT_SETS` spells, as its rule, its name and the set, a part of the shape `SeamVowel` by that rule's set. */
function namedSetParts(): { rule: string; name: string; set: string }[] {
  const sets = new Set(Object.values(SLOT_SETS));
  const out: { rule: string; name: string; set: string }[] = [];
  const seamSets: string[] = [];
  const walk = (node: unknown, rule: string): void => {
    if (typeof node !== "object" || node === null) return;
    const { name, set, shape } = node as { name?: unknown; set?: unknown; shape?: unknown };
    if (typeof name === "string") {
      if (shape === SEAM_VOWEL_RULE) out.push({ rule, name, set: SEAM_VOWEL_RULE });
      else if (typeof set === "string" && sets.has(set)) {
        if (rule === SEAM_VOWEL_RULE) seamSets.push(set);
        else out.push({ rule, name, set });
      }
    }
    for (const child of Object.values(node)) walk(child, rule);
  };
  for (const row of shapeRows.wordShapes) walk(row.shape.parts, row.id.slice(0, row.id.lastIndexOf(".")));
  assert.equal(seamSets.length, 1, "SeamVowel reads one set");
  return out.map((part) => (part.set === SEAM_VOWEL_RULE ? { ...part, set: seamSets[0]! } : part));
}

/** What the shape rows say otherwise than `spelledAs`: a part in no known slot, or in one that trades by another set. */
function slotFindings(spelledAs: (slot: TradeSlot) => TradeSlot): string[] {
  return namedSetParts().flatMap(({ rule, name, set }) => {
    if (HOOK_PIECES.has(`${rule} ${name}`)) return [];
    const slot = PART_SLOTS[name];
    if (!slot) return [`${rule} ${name}: in no slot`];
    const by = SLOT_SETS[spelledAs(slot)];
    return by === set ? [] : [`${rule} ${name}: read from ${set}, traded by ${by ?? "no set"}`];
  });
}

describe("slotSpelledAs", () => {
  it("trades each slot by the set the shape rows read its field from", () => {
    assert.deepEqual(slotFindings(slotSpelledAs), []);
    // A slot left on its own map is found.
    assert.deepEqual(slotFindings((slot) => (slot === "horizon" ? slot : slotSpelledAs(slot))), ["ValueCompound horizon: read from parser.WORD_ENDING_CONSTRUCTIONS, traded by no set"]);
  });

  it("finds a row for every slot a trade moves, but for the two of a hook compound, which no row reads", () => {
    const read = new Set(namedSetParts().filter(({ rule, name }) => !HOOK_PIECES.has(`${rule} ${name}`)).map(({ name }) => PART_SLOTS[name]));
    // `seamVowel` is the map the seam vowels' slots share, and no part of a word.
    const moved = (Object.keys(SLOT_TRADES) as TradeSlot[]).filter((slot) => "by" in SLOT_TRADES[slot] && slot !== "seamVowel");
    assert.deepEqual(moved.filter((slot) => !read.has(slot)).sort(), ["hook", "leftEnding"]);
    assert.deepEqual([slotSpelledAs("leftEnding"), slotSpelledAs("hook")], ["ending", "hook"]);
  });
});

describe("respell", () => {
  it("trades a slot's value", () => {
    assert.equal(respellWord("zual", DEFAULT_INVENTORY, SERIES_UE), "zuel");
    assert.equal(respellWord("zexual", DEFAULT_INVENTORY, SERIES_UE), "zexuel");
    assert.equal(respellWord("zexual", DEFAULT_INVENTORY, HOOK_OM), "zomxual");
    // A hook before an `x` seam takes the written form of the hook it becomes: `em`, written whole, as `el` goes short.
    const hookEmEl: Inventory = { name: "hook em:el", words: new Map(), senses: new Map(), slots: { hook: new Map([["em", "el"]]) } };
    assert.equal(respellWord("zemxuam", DEFAULT_INVENTORY, hookEmEl), "zexuam");
    // A bare restrictor `parser.TIME_JOINS` spells is its series and ending, so a series trade moves it too.
    assert.equal(respellWord("hual", DEFAULT_INVENTORY, SERIES_UE), "huel");
  });

  it("trades a part consonant and a span's front as role letters", () => {
    const roles: Inventory = { name: "z:b d:g", words: new Map(), senses: new Map(), slots: { pos: new Map([["z", "b"], ["d", "g"], ["v", "w"]]) } };
    assert.equal(respellWord("zwuzer", DEFAULT_INVENTORY, roles), "bwuber");
    assert.equal(respellWord("hwuvam", DEFAULT_INVENTORY, roles), "hwuwam");
    // The front of a cite span, a nested aside's and a hosted span's (`bl` is `b` then the hosted `l`), with its words.
    assert.equal(respellText("zazozon d[zalazun vezuvel] vezuyol.", DEFAULT_INVENTORY, roles), "bazozon g[balazun wezuvel] wezuyol.");
    assert.equal(respellText("zazozon d[ azozon th(zodozel |] vezuyol.", DEFAULT_INVENTORY, roles), "bazozon g[ azozon th(bodozel |] wezuyol.");
    const hosted: Inventory = { name: "b:d", words: new Map(), senses: new Map(), slots: { pos: new Map([["b", "d"]]) } };
    assert.equal(respellText("zazozon gorel bl[azozon].", DEFAULT_INVENTORY, hosted), "zazozon gorel dl[azozon].");
  });

  it("trades a sense form at word level", () => {
    assert.equal(respellWord("habal", DEFAULT_INVENTORY, SENSE_ABAM), "habam");
  });

  it("trades a hooked join's hook with the hook word, written as a hooked join writes it", () => {
    const hooks: Inventory = { name: "al:am um:ael", words: new Map([["al", "am"], ["um", "ael"]]), senses: new Map(), slots: {} };
    assert.equal(respellWord("zaxual", DEFAULT_INVENTORY, hooks), "zamxual");
    assert.equal(respellWord("humxal", DEFAULT_INVENTORY, hooks), "haexal");
    assert.equal(respellWord("al", DEFAULT_INVENTORY, hooks), "am");
  });

  it("spells a hook compound at its cited ending and its hook, each by its part", () => {
    // `concrete` and `named` of the word endings trade places: `l` ↔ `n`.
    const endings: Inventory = { name: "l:n n:l", words: new Map(), senses: new Map(), slots: { ending: new Map([["l", "n"], ["n", "l"]]) } };
    // Read as a root on the hook's last letter (`owurolu` + `l`), a hook compound is laid out as its root, cited ending and hook.
    assert.equal(respellerParts(parseWord("vowurolul")).map((part) => `${part.slot}:${part.letters}`).join(" "), "pos:v root:owuro leftEnding:l hook:ul");
    assert.equal(respellWord("owurolul", DEFAULT_INVENTORY, endings), "owuronun");
    assert.equal(respellText("zazozon dezahol vowurolul.", DEFAULT_INVENTORY, endings), "zazozol dezahon vowuronun.");
    assert.equal(respellText("zazozon dabowum vowuroluel.", DEFAULT_INVENTORY, endings), "zazozol dabowum vowuronuen.");
    assert.equal(respellText("zalazun guoxowurolul.", DEFAULT_INVENTORY, endings), "zalazul guoxowuronun.");
    // With the tree's roots, only a stem whose left root is one splits: `theyomalel` (*CLUES-star*) has the shape of
    // `eyoma` + `l` + `el`, but `eyoma` is no root, so its ending is traded as any word's is.
    const withRoots: Inventory = { ...endings, isRoot: isTreeRoot };
    assert.equal(respellWord("vowurolul", DEFAULT_INVENTORY, withRoots), "vowuronun");
    assert.equal(respellWord("theyomalel", DEFAULT_INVENTORY, withRoots), "theyomalen");
    // A hook prefix is its vowels and its zone, each spelled by its own map, and the seam stands for the concrete ending.
    const parts: Inventory = { name: "parts", words: new Map(), senses: new Map(), slots: { ending: new Map([["l", "m"], ["m", "l"]]), seamVowel: new Map([["e", "uo"], ["uo", "e"]]) } };
    assert.deepEqual(["guoxavuvul", "gemxohahal", "vowuroluol"].map((word) => respellWord(word, DEFAULT_INVENTORY, parts)), ["gexavuvum", "guolxohaham", "vowuromem"]);
    // A hook the hook map moves takes its new spelling, the cited ending its own.
    const hooks: Inventory = { name: "ul:um", words: new Map(), senses: new Map(), slots: { hook: new Map([["ul", "um"], ["um", "ul"]]) } };
    assert.equal(respellWord("vowurolul", DEFAULT_INVENTORY, hooks), "vowurolum");
    assert.equal(respellWord("vowurolul", DEFAULT_INVENTORY, DEFAULT_INVENTORY), "vowurolul");
  });

  it("spells a holder's or a lateral's anchor as its noun is spelled", () => {
    const pronoun: Inventory = { name: "zayan:ayanx", words: new Map(), senses: new Map([["zayan", "ayanx"], ["zawan", "awanx"]]), slots: {} };
    assert.equal(respellText("zayan theyomayan thagom vowurol.", DEFAULT_INVENTORY, pronoun), "zayanx theyomayanx thagom vowurol.");
    assert.equal(respellText("yol vowurol hewuhothawan.", DEFAULT_INVENTORY, pronoun), "yol vowurol hewuhothawanx.");
  });

  it("spells a resume as the word of its own kind it resumes, else the latest of any kind", () => {
    const degree: Inventory = { name: "welazem:wohalal", words: new Map([["welazem", "wohalal"]]), senses: new Map(), slots: {} };
    // `welazer` is a `/w/` word, so it resumes `welazem`, not the later `gelazem` (resume-sense.md#resume-sense).
    assert.equal(respellText("zazozon welazem gelazem. zalazun welazer gugowul.", DEFAULT_INVENTORY, degree), "zazozon wohalal gelazem. zalazun wohalar gugowul.");
    // `gelazer` has no `/ɡ/` word of its stem before it, so it resumes `welazem`; `delazer`, a noun, the latest of any kind.
    assert.equal(respellText("zarowel welazem gerulol. zuzewel gelazer.", DEFAULT_INVENTORY, degree), "zarowel wohalal gerulol. zuzewel gohalar.");
    assert.equal(respellText("zazozon welazem gelazem. zalazun delazer vayebel.", DEFAULT_INVENTORY, degree), "zazozon wohalal gelazem. zalazun delazer vayebel.");
  });

  it("spells a resume as its antecedent is spelled, whatever its role letter", () => {
    const linker: Inventory = { name: "xezem:xugohul", words: new Map([["xezem", "xugohul"]]), senses: new Map(), slots: {} };
    const text = "zalazun veruvol. xezem zazozon vehohel. xezer zahelan vowurol.";
    assert.equal(respellText(text, DEFAULT_INVENTORY, linker), "zalazun veruvol. xugohul zazozon vehohel. xugohur zahelan vowurol.");
    const hinge: Inventory = { name: "thohem:oval", words: new Map(), senses: new Map([["thohem", "oval"]]), slots: {} };
    assert.equal(respellText("thohem blerulal. dohel. hoher.", DEFAULT_INVENTORY, hinge), "thoval blerulal. dohel. hoher.");
    assert.equal(respellText("thohem blerulal. doher.", DEFAULT_INVENTORY, hinge), "thoval blerulal. dovar.");
    // A resume with no earlier word of its stem, and a word the trade spells itself, keep their own spelling.
    assert.equal(respellText("xezer zahelan vowurol.", DEFAULT_INVENTORY, linker), "xezer zahelan vowurol.");
    // A join on -r is its unspecified member, no resume of the join word before it.
    const relation: Inventory = { name: "gan:aon", words: new Map(), senses: new Map([["gan", "aon"]]), slots: {} };
    assert.equal(respellText("zugedal gan blar.", DEFAULT_INVENTORY, relation), "zugedal gaon blar.");
  });

  it("spells a holder compound's traded host", () => {
    const evidential: Inventory = { name: "theyom:eyor", words: new Map(), senses: new Map([["theyom", "eyor"]]), slots: {} };
    assert.equal(respellText("zalazun theyomazozon vudurul.", DEFAULT_INVENTORY, evidential), "zalazun theyorazozon vudurul.");
    assert.equal(respellText("zalazun theyomeyel vudurul.", DEFAULT_INVENTORY, evidential), "zalazun theyoreyel vudurul.");
    assert.equal(respellText("zalazun thebamazozon vudurul.", DEFAULT_INVENTORY, evidential), "zalazun thebamazozon vudurul.");
    // Only a `/th/` overlay hosts a holder: a word on another letter that opens with a traded form is no holder compound.
    const mood: Inventory = { name: "gadam:aham", words: new Map(), senses: new Map([["gadam", "aham"]]), slots: {} };
    assert.equal(respellText("zazozon waram gadamul vowurol.", DEFAULT_INVENTORY, mood), "zazozon waram gadamul vowurol.");
  });

  it("keeps what lies between words, and a word that does not parse, and respells a cite's words", () => {
    assert.equal(respellText("{ zual } habal. -l d[zual]", DEFAULT_INVENTORY, SERIES_UE), "{ zuel } habal. -l d[zuel]");
  });

  it("parses under the default inventory only", () => {
    assert.throws(() => respellWord("zual", SERIES_UE, DEFAULT_INVENTORY), /only the default inventory/);
  });

  // Totality: every word of the doc examples and the row witnesses spells back as written.
  it("spells every corpus word back under the default inventory", () => {
    const words = new Map<string, { source: string; reject: boolean }>();
    for (const item of formsCorpus()) {
      for (const { word, inSpan } of textWords(item.text)) {
        const seen = words.get(word);
        // A cite may quote a fragment that is no word (`d[odoze]`), so a span's word is held to parse no more than a reject's.
        const reject = item.kind === "reject" || Boolean(inSpan);
        if (!seen || (seen.reject && !reject)) words.set(word, { source: formsSource(item), reject });
      }
    }
    const failures: string[] = [];
    for (const [word, { source, reject }] of words) {
      if (!tryParseWord(word)) {
        // A reject witness may hold a word the word grammar refuses: it is no word, so there is nothing to spell.
        if (!reject) failures.push(`${word} (${source}): does not parse`);
        continue;
      }
      try {
        const back = respellWord(word, DEFAULT_INVENTORY, DEFAULT_INVENTORY);
        if (back !== word) failures.push(`${word} (${source}): spells back as ${back}`);
      } catch (error) {
        if (!(error instanceof UnspelledWord)) throw error;
        failures.push(`${word} (${source}): ${error.reason}`);
      }
    }
    assert.deepEqual(failures, [], `${failures.length} of ${words.size} words do not spell back:\n${failures.join("\n")}`);
  });
});
