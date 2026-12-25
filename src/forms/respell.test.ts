import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { isTreeRoot } from "../parse/default-tables.js";
import { tryParseWord } from "../parse/try-parse.js";
import type { MorphWord } from "../parse/types.js";
import { parseWord } from "./word.js";
import { formsCorpus, formsSource } from "./corpus.js";
import { OPAQUE_SLOTS, UnspelledWord, wordParts, type PartSlot } from "./parts.js";
import { DEFAULT_INVENTORY, respellerParts, respellText, respellWord, SLOT_TRADES, slotSpelledAs, textWords, type Inventory, type TradeSlot } from "./respell.js";
import { grammar as shapeRows } from "../grammar/shape-rows.js";
import { ENDING, ROLE } from "../grammar/jobs.generated.js";
import { memberOfText, memberOfTextIn, memberText, type JobSet, type MemberJob } from "./set-jobs.js";
import { asSpelling } from "./spelling.js";
import { written } from "./test-spelling.js";
import { onEnding } from "./word-endings.js";

/** The set each slot that is its own trades by: the code table's for a part it reads, else the form table that spells it. */
const SLOT_SETS: Partial<Record<TradeSlot, JobSet>> = {
  pos: "form.roleLetter",
  series: "parser.JOIN_SERIES",
  ending: "parser.WORD_ENDING_CONSTRUCTIONS",
  seamVowel: "form.vowelSeries",
  seam: "form.wordMark",
  marker: "form.numberMarker",
};

/** The sets that spell each located part's letters: a slot of `SLOT_SETS` by its own, and those no trade of a slot moves. */
const LETTER_SETS: Partial<Record<PartSlot, readonly JobSet[]>> = {
  marker: ["form.numberMarker", "form.writtenMarker"],
  hook: ["parser.HOOK_EXTRA_NOUN"],
  bound: ["form.wordMark"],
  endingMark: ["form.numberEndingMark"],
  digits: ["form.digit"],
};

/** A part's letters by job, or as written where no set spells them (a root, a span, a writing digit). */
function jobOf(slot: PartSlot, letters: string): string {
  const own = OPAQUE_SLOTS.has(slot) ? undefined : SLOT_SETS[slotSpelledAs(slot as TradeSlot)];
  const sets = LETTER_SETS[slot] ?? (own ? [own] : []);
  return sets.map((set) => memberOfTextIn(set, letters)).find((job) => job !== undefined) ?? letters;
}

/** A word's parts as `slot:job`, a hook written short as its vowels with the hook in brackets. */
function shown(raw: string): string {
  return wordParts(parseWord(raw))
    .map(({ slot, letters, value }) => `${slot}:${value === letters ? jobOf(slot, letters) : `${memberOfText("form.vowelSeries", letters)}(${jobOf(slot, value)})`}`)
    .join(" ");
}

/** The hook compound *owurolul* less its last letter, which the word grammar reads as a root on that letter (`respellerParts`). */
const CITED = written("owurolul").slice(0, -1);
// One word of each family the word grammar builds, and its located parts by job.
const PARTS = ([
  ["zodozel", "pos:subject root:odoze ending:concrete"],
  ["zual", "pos:subject series:everythingBut ending:concrete"],
  ["zexual", "pos:subject hook:front(at) seam:compoundSeam series:everythingBut ending:concrete"],
  ["zemxuam", "pos:subject hook:near seam:compoundSeam series:everythingBut ending:abstract"],
  ["yal", "pos:act series:and ending:concrete"],
  ["barl", "pos:extraNoun series:and ending:standInLocked"],
  ["uwen", "root:uwe ending:named"],
  ["habal", "pos:adverb root:aba ending:concrete"],
  ["ael", "hook:on"],
  ["hwuvam", "pos:adverb seam:roleMarker reach:close part:verb answer:open ending:abstract"],
  ["zwal", "pos:subject seam:roleMarker tag:open ending:concrete"],
  ["zwuzer", "pos:subject seam:roleMarker reach:close part:subject pointer:front ending:resume"],
  ["gwezuduyexal", "pos:adjective seam:roleMarker reach:front part:subject root:uduye seam:compoundSeam stance:open ending:concrete"],
  ["hodaxol", "pos:adverb root:oda seam:compoundSeam stance:back ending:concrete"],
  ["thuwatham", "pos:stance root:uwa seam:reachSeam stance:open ending:abstract"],
  ["zragemxezuyel", "pos:subject marker:plus digits:three seam:approximateSeam root:ezuye ending:concrete"],
  ["guoxowurolul", `pos:adjective hook:closeBack(against) seam:compoundSeam root:${CITED} ending:concrete`],
  ["zuexavuvuthol", "pos:subject hook:closeFront(through) seam:compoundSeam root:avuvu seam:reachSeam reach:back ending:concrete"],
  ["awalalul", "root:awalalu ending:concrete"],
  ["glawal", "pos:adjective bound:hosted root:awa ending:concrete"],
  ["blawahal", "pos:extraNoun bound:hosted root:awaha ending:concrete"],
  ["d[azozon]", `pos:object span:${written("[azozon]")}`],
  ["@<Sam>", "endingMark:named span:<Sam>"],
  ["ragel", "marker:plus digits:three ending:concrete"],
  ["z+3", "pos:subject marker:plus digits:3"],
  ["z~+3", "pos:subject endingMark:abstract marker:plus digits:3"],
] satisfies [string, string][]).map(([word, parts]) => [written(word), parts] as const);

const seriesText = (job: MemberJob<"parser.JOIN_SERIES">): string => memberText("parser.JOIN_SERIES", job);
const hookText = (job: MemberJob<"parser.HOOK_EXTRA_NOUN">): string => memberText("parser.HOOK_EXTRA_NOUN", job);
const roleText = (job: MemberJob<"form.roleLetter">): string => memberText("form.roleLetter", job);
const vowelText = (job: MemberJob<"form.vowelSeries">): string => memberText("form.vowelSeries", job);
const hingeText = (job: MemberJob<"overlay.clauseHinge">): string => memberText("overlay.clauseHinge", job);
const [CONCRETE, ABSTRACT, NAMED] = [ENDING.concrete, ENDING.abstract, ENDING.named].map((ending) => onEnding("", ending)) as [string, string, string];

/** The map that trades two spellings. */
const swap = (a: string, b: string): Map<string, string> => new Map([[a, b], [b, a]]);

// Each inventory is named by the spellings the tests are written in (test-spelling.ts), and maps its members by job.
const SERIES_UE: Inventory = { name: "series ua:ue", words: new Map(), senses: new Map(), slots: { series: new Map([[seriesText("everythingBut"), seriesText("anythingBut")]]) } };
const HOOK_OM: Inventory = { name: "hook el:om", words: new Map(), senses: new Map(), slots: { hook: new Map([[hookText("at"), hookText("usedBy")]]) } };
const SENSE_ABAM: Inventory = { name: "abal:abam", words: new Map(), senses: new Map([[written("habal"), hingeText("before")]]), slots: {} };

/** A word, and a text, of the tests' spelling, respelled under `to`. */
const wordAs = (word: string, to: Inventory): string => respellWord(written(word), DEFAULT_INVENTORY, to);
const textAs = (text: string, to: Inventory): string => respellText(written(text), DEFAULT_INVENTORY, to);

describe("wordParts", () => {
  // `written` leaves a word on a foreign payload as it is, so this one is built from its parts.
  const foreign = [`${roleText("subject")}<Sam>${CONCRETE}`, "pos:subject foreign:<Sam> ending:concrete"] as const;
  for (const [raw, parts] of [...PARTS, foreign]) {
    it(`lays out ${raw}`, () => assert.equal(shown(raw), parts));
  }

  it("throws on a field it cannot place, and on letters no field explains", () => {
    const everythingBut = written("zual");
    const misplaced: MorphWord = { raw: asSpelling(everythingBut), pos: ROLE.subject, ending: "concrete", family: { kind: "joinMarker", series: "anythingBut" } };
    assert.throws(() => wordParts(misplaced), (error) => error instanceof UnspelledWord && error.word === everythingBut);
    const leftover: MorphWord = { raw: asSpelling(`${everythingBut}x`), pos: ROLE.subject, ending: "concrete", family: { kind: "joinMarker", series: "everythingBut" } };
    assert.throws(() => wordParts(leftover), UnspelledWord);
  });
});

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
  const sets = new Set<string>(Object.values(SLOT_SETS));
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
    assert.equal(wordAs("zual", SERIES_UE), written("zuel"));
    assert.equal(wordAs("zexual", SERIES_UE), written("zexuel"));
    assert.equal(wordAs("zexual", HOOK_OM), written("zomxual"));
    // A hook before an `x` seam takes the written form of the hook it becomes: `em`, written whole, as `el` goes short.
    const hookEmEl: Inventory = { name: "hook em:el", words: new Map(), senses: new Map(), slots: { hook: new Map([[hookText("near"), hookText("at")]]) } };
    assert.equal(wordAs("zemxuam", hookEmEl), written("zexuam"));
    // A bare restrictor `parser.TIME_JOINS` spells is its series and ending, so a series trade moves it too.
    assert.equal(wordAs("hual", SERIES_UE), written("huel"));
  });

  it("trades a part consonant and a span's front as role letters", () => {
    const roles: Inventory = { name: "z:b d:g", words: new Map(), senses: new Map(), slots: { pos: new Map([[roleText("subject"), roleText("extraNoun")], [roleText("object"), roleText("adjective")], [roleText("verb"), roleText("nextDescriber")]]) } };
    assert.equal(wordAs("zwuzer", roles), written("bwuber"));
    // No say word is on `w`, so `written` cannot read what `hwuvam` becomes and it is put together from its parts.
    const sayWord = [roleText("adverb"), memberText("form.wordMark", "roleMarker"), vowelText("close"), roleText("nextDescriber"), vowelText("open"), ABSTRACT].join("");
    assert.equal(wordAs("hwuvam", roles), sayWord);
    // The front of a cite span, a nested aside's and a hosted span's (`bl` is `b` then the hosted `l`), with its words.
    assert.equal(textAs("zazozon d[zalazun vezuvel] vezuyol.", roles), written("bazozon g[balazun wezuvel] wezuyol."));
    assert.equal(textAs("zazozon d[ azozon th(zodozel |] vezuyol.", roles), written("bazozon g[ azozon th(bodozel |] wezuyol."));
    // No word is hosted on `d`, so `written` cannot read the front `dl` and it is put in by its parts.
    const bound = memberText("form.wordMark", "hosted");
    const hosted: Inventory = { name: "b:d", words: new Map(), senses: new Map(), slots: { pos: new Map([[roleText("extraNoun"), roleText("object")]]) } };
    assert.equal(textAs("zazozon gorel bl[azozon].", hosted), written("zazozon gorel bl[azozon].").replace(`${roleText("extraNoun")}${bound}[`, `${roleText("object")}${bound}[`));
  });

  it("trades a sense form at word level", () => {
    assert.equal(wordAs("habal", SENSE_ABAM), written("habam"));
  });

  it("trades a hooked join's hook with the hook word, written as a hooked join writes it", () => {
    const hooks: Inventory = { name: "al:am um:ael", words: new Map([[hookText("in"), hookText("amid")], [hookText("awayFrom"), hookText("on")]]), senses: new Map(), slots: {} };
    assert.equal(wordAs("zaxual", hooks), written("zamxual"));
    assert.equal(wordAs("humxal", hooks), written("haexal"));
    assert.equal(wordAs("al", hooks), written("am"));
  });

  it("spells a hook compound at its cited ending and its hook, each by its part", () => {
    // `concrete` and `named` of the word endings trade places: `l` ↔ `n`.
    const endings: Inventory = { name: "l:n n:l", words: new Map(), senses: new Map(), slots: { ending: swap(CONCRETE, NAMED) } };
    const traded = ["parser.WORD_ENDING_CONSTRUCTIONS", "concrete", "named"] as const;
    // Read as a root on the hook's last letter (`owurolu` + `l`), a hook compound is laid out as its root, cited ending and hook.
    assert.equal(respellerParts(parseWord(written("vowurolul"))).map((part) => `${part.slot}:${jobOf(part.slot, part.letters)}`).join(" "), "pos:verb root:owuro leftEnding:concrete hook:from");
    assert.equal(wordAs("owurolul", endings), written("owuronun", traded));
    assert.equal(textAs("zazozon dezahol vowurolul.", endings), written("zazozol dezahon vowuronun.", traded));
    assert.equal(textAs("zazozon dabowum vowuroluel.", endings), written("zazozol dabowum vowuronuen.", traded));
    assert.equal(textAs("zalazun guoxowurolul.", endings), written("zalazul guoxowuronun.", traded));
    // With the tree's roots, only a stem whose left root is one splits: `theyomalel` (*CLUES-star*) has the shape of
    // `eyoma` + `l` + `el`, but `eyoma` is no root, so its ending is traded as any word's is.
    const withRoots: Inventory = { ...endings, isRoot: isTreeRoot };
    assert.equal(wordAs("vowurolul", withRoots), written("vowuronun", traded));
    assert.equal(wordAs("theyomalel", withRoots), written("theyomalen", traded));
    // A hook prefix is its vowels and its zone, each spelled by its own map, and the seam stands for the concrete ending.
    const parts: Inventory = { name: "parts", words: new Map(), senses: new Map(), slots: { ending: swap(CONCRETE, ABSTRACT), seamVowel: swap(vowelText("front"), vowelText("closeBack")) } };
    const tradedParts = [["parser.WORD_ENDING_CONSTRUCTIONS", "concrete", "abstract"], ["form.vowelSeries", "front", "closeBack"]] as const;
    assert.deepEqual(["guoxavuvul", "gemxohahal", "vowuroluol"].map((word) => wordAs(word, parts)), ["gexavuvum", "guolxohaham", "vowuromem"].map((word) => written(word, ...tradedParts)));
    // A hook the hook map moves takes its new spelling, the cited ending its own.
    const hooks: Inventory = { name: "ul:um", words: new Map(), senses: new Map(), slots: { hook: swap(hookText("from"), hookText("awayFrom")) } };
    assert.equal(wordAs("vowurolul", hooks), written("vowurolum"));
    assert.equal(wordAs("vowurolul", DEFAULT_INVENTORY), written("vowurolul"));
  });

  it("spells a holder's or a lateral's anchor as its noun is spelled", () => {
    const pronoun: Inventory = { name: "zayan:ayanx", words: new Map(), senses: new Map([[written("zayan"), memberText("closed.pronoun", "allOfUs")], [written("zawan"), memberText("closed.pronoun", "youAll")]]), slots: {} };
    assert.equal(textAs("zayan theyomayan thagom vowurol.", pronoun), written("zayanx theyomayanx thagom vowurol."));
    assert.equal(textAs("yol vowurol hewuhothawan.", pronoun), written("yol vowurol hewuhothawanx."));
  });

  it("spells a resume as the word of its own kind it resumes, else the latest of any kind", () => {
    const degree: Inventory = { name: "welazem:wohalal", words: new Map([[memberText("parser.DEGREE_WORDS", "very"), memberText("parser.DEGREE_WORDS", "extremely")]]), senses: new Map(), slots: {} };
    // `welazer` is a `/w/` word, so it resumes `welazem`, not the later `gelazem` (resume-sense.md#resume-sense).
    assert.equal(textAs("zazozon welazem gelazem. zalazun welazer gugowul.", degree), written("zazozon wohalal gelazem. zalazun wohalar gugowul."));
    // `gelazer` has no `/ɡ/` word of its stem before it, so it resumes `welazem`; `delazer`, a noun, the latest of any kind.
    assert.equal(textAs("zarowel welazem gerulol. zuzewel gelazer.", degree), written("zarowel wohalal gerulol. zuzewel gohalar."));
    assert.equal(textAs("zazozon welazem gelazem. zalazun delazer vayebel.", degree), written("zazozon wohalal gelazem. zalazun delazer vayebel."));
  });

  it("spells a resume as its antecedent is spelled, whatever its role letter", () => {
    const linker: Inventory = { name: "xezem:xugohul", words: new Map([[memberText("closed.linker", "however"), memberText("closed.linker", "onTheContrary")]]), senses: new Map(), slots: {} };
    const text = "zalazun veruvol. xezem zazozon vehohel. xezer zahelan vowurol.";
    assert.equal(textAs(text, linker), written("zalazun veruvol. xugohul zazozon vehohel. xugohur zahelan vowurol."));
    const hinge: Inventory = { name: "thohem:oval", words: new Map(), senses: new Map([[written("thohem"), hingeText("soThatOnly")]]), slots: {} };
    assert.equal(textAs("thohem blerulal. dohel. hoher.", hinge), written("thoval blerulal. dohel. hoher."));
    assert.equal(textAs("thohem blerulal. doher.", hinge), written("thoval blerulal. dovar."));
    // A resume with no earlier word of its stem, and a word the trade spells itself, keep their own spelling.
    assert.equal(textAs("xezer zahelan vowurol.", linker), written("xezer zahelan vowurol."));
    // A join on -r is its unspecified member, no resume of the join word before it.
    const relation: Inventory = { name: "gan:aon", words: new Map(), senses: new Map([[written("gan"), memberText("overlay.joinRelation", "startWith")]]), slots: {} };
    assert.equal(textAs("zugedal gan blar.", relation), written("zugedal gaon blar."));
  });

  it("spells a holder compound's traded host", () => {
    const evidential: Inventory = { name: "theyom:eyor", words: new Map(), senses: new Map([[written("theyom"), memberText("overlay.evidential", "cluesWeak")]]), slots: {} };
    assert.equal(textAs("zalazun theyomazozon vudurul.", evidential), written("zalazun theyorazozon vudurul."));
    assert.equal(textAs("zalazun theyomeyel vudurul.", evidential), written("zalazun theyoreyel vudurul."));
    assert.equal(textAs("zalazun thebamazozon vudurul.", evidential), written("zalazun thebamazozon vudurul."));
    // Only a `/th/` overlay hosts a holder: a word on another letter that opens with a traded form is no holder compound.
    const mood: Inventory = { name: "gadam:aham", words: new Map(), senses: new Map([[written("gadam"), memberText("overlay.ofRelation", "origin")]]), slots: {} };
    assert.equal(textAs("zazozon waram gadamul vowurol.", mood), written("zazozon waram gadamul vowurol."));
  });

  it("keeps what lies between words, and a word that does not parse, and respells a cite's words", () => {
    assert.equal(textAs("{ zual } habal. -l d[zual]", SERIES_UE), written("{ zuel } habal. -l d[zuel]"));
  });

  it("parses under the default inventory only", () => {
    assert.throws(() => respellWord(written("zual"), SERIES_UE, DEFAULT_INVENTORY), /only the default inventory/);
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
