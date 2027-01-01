import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import { builtText, part, textParts } from "../forms/built.js";
import { codeTables } from "../forms/code-respell.js";
import { inventoryMovedBy } from "../forms/moved-inventory.js";
import { defaultFormInventory } from "../forms/inventory.js";
import { parseOverlayCsv, parsePublishedCsv } from "../lexicon-search.js";
import { extractMorphPairs } from "../lint/morph-gloss-docs.js";
import { readData } from "../repo-paths.js";
import { createClassifyTablesFromRows } from "./classify.js";
import { bareGlossIndex, buildGlossIndex, closedGloss, fillAskGloss, type GlossIndex, glossToAgeben, indexLineForms, indexRootForms, restrictorGloss, seriesGlossIndex } from "./gloss-inverse.js";
import { loadDefaultTables } from "./default-tables.js";
import { tryCorpusParse } from "./corpus-parse.js";
import { morphGlossLine } from "./morph-gloss.js";
import { normalizeAgeben } from "./morph-gloss-blocks.js";
import { wordParserFor } from "../forms/word-grammar.js";
import { withWordShapeRows } from "../forms/word-shape-rows.js";
import { spellingMoves } from "../forms/spelling.js";
import { ab } from "../ageben-marks.js";

// test-shard-group: doc-example-index

const tables = loadDefaultTables();

function docLines(dir: string, into: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (name.startsWith(".") || name === "node_modules") continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) docLines(path, into);
    else if (path.endsWith(".md")) {
      for (const pair of extractMorphPairs(readFileSync(path, "utf8"))) into.push(pair.ageben);
    }
  }
  return into;
}

/** Whitespace-only differences (incl. padding inside written brackets) and a final period are not distinct forms. */
function canonical(ageben: string): string {
  return ageben
    .normalize("NFC")
    .trim()
    .replace(/\s+/g, " ")
    .replace(/([[({<]) /g, "$1")
    .replace(/ ([\])}>])/g, "$1")
    .replace(/\.$/, "");
}

/** A copy of each set, keys and members in their order. */
function copySets<T>(map: Map<string, Set<T>>): Map<string, Set<T>> {
  return new Map([...map].map(([key, set]) => [key, new Set(set)]));
}

const lines = [...new Set(docLines("docs/grammar"))];
const bare = buildGlossIndex(tables);
const index: GlossIndex = { ...bare, forms: copySets(bare.forms), roots: copySets(bare.roots) };
/** Each doc line's parse, as the gloss path parses it (`parseForGloss`), read from the corpus cache for the index and the corpus test's gloss. */
const parses = new Map(lines.map((line) => [line, tryCorpusParse(normalizeAgeben(line), tables)] as const));
indexLineForms(index, lines, tables, parses);

/** Doc lines the bare index (no doc lines) does not spell (`npm run spell-docs`). Only falls: lower it when a spell unit lands. */
const SPELL_MISS_CEILING = 0;

function roundTrip(ageben: string): string {
  return glossToAgeben(morphGlossLine(ageben, tables), tables, index);
}

describe("glossToAgeben", () => {
  it("rebuilds each spec example exactly", () => {
    for (const ageben of [
      ab("zazozon vuhuyol d@[onuren alazun]."),
      ab("zedudal zogudal zol { hewem blazozon } vowurol."),
      ab("zazozon dalazun vayebel. zwudarx veruvol."),
      ab("zogozelx gragel."),
      ab("zazozon vuhuyol d[zazozor vowurol]. dedudal en dogudal."),
    ]) {
      assert.equal(canonical(roundTrip(ageben)), canonical(ageben), ageben);
    }
  });

  // One pass over the corpus checks both: a line the bare index already spells back exactly has lost nothing in its
  // gloss, so only the others are spelled again with the docs' own forms, which must give the line back exactly.
  it("round-trips every morph-glossed example in docs/grammar, and the bare index spells each", () => {
    const failures: string[] = [];
    const unspelled: string[] = [];
    for (const ageben of lines) {
      let gloss: string;
      try {
        const parsed = parses.get(ageben);
        gloss = morphGlossLine(ageben, tables, parsed ? { parsed } : {});
      } catch {
        continue; // Unknown words are reported by lint:ageben, not here.
      }
      try {
        if (canonical(glossToAgeben(gloss, tables, bare)) === canonical(ageben)) continue;
      } catch {
        unspelled.push(ageben);
      }
      try {
        const back = glossToAgeben(gloss, tables, index);
        if (canonical(back) !== canonical(ageben)) failures.push(`${ageben} → ${gloss} → ${back}`);
      } catch (error) {
        failures.push(`${ageben} → ${gloss} → ${(error as Error).message}`);
      }
    }
    assert.deepEqual(failures, []);
    assert.ok(unspelled.length <= SPELL_MISS_CEILING, `${unspelled.length} doc lines do not spell with the bare index (ceiling ${SPELL_MISS_CEILING}); run npm run spell-docs`);
  });

  // Each row: a gloss no doc line spells, and the line the bare index spells it as, which glosses back to it.
  it("spells a gloss with no doc line to copy from, and the line glosses back to it", () => {
    const cases: [string, string][] = [
      [ab("z-Alazun | d-three | v-see . z-Azozon | d-←three | v-see", "Alazun", "Azozon"), ab("zalazun dragel vayebel. zazozon drager vayebel.")],
      [ab("[z-Azozon | z-Alazun | z-rank/more | g-amount] | v-walk", "Azozon", "Alazun"), ab("zazozon zalazun zol gral vowurol")],
      ["[z-tea | g-one-12th-of] | v-sit", ab("zedudal g-12 vehohel")],
      [ab("x-Azozon | h-RESIDUE | h-←as-of.ledger | v-walk", "Azozon"), ab("xazozon haram henar vowurol")],
      ["[th-PATTERN | bl-later.about] | v-rain", ab("thubom blram verulal")],
      ["h-role-agent-teach", ab("hwozeduyol")],
      ["g-against-x-house-x-walk", ab("guoxohahaxowurol")],
      ["z-book | g-_--e-", ab("zanal gruewul")],
      [ab("z-Azozon | [d-dog | g-some-label] | v-see", "Azozon"), ab("zazozon dodozel g_ vayebel")],
      [ab("[z-Azozon | g-some-rank-from-end] | v-see", "Azozon"), ab("zazozon gruol vayebel")],
      ["z-minus-zero-e-minus-one-x-debt", ab("zruwubayamoxaram")],
      ["z-minus-gazillion-x-disorder", ab("zrubawaxazulam")],
      ["z-umpteenth-first-x-disorder", ab("zrobawuxazulam")],
      ["z-three-gazillion-x-disorder", ab("zragewaxazulam")],
      ["th-three-x-speech", ab("thragexezuyol")],
      [ab("z-Alazun | v-←run-able", "Alazun"), ab("zalazun veruvoxar")],
      ["z-←loyalty.pinned | v-walk", ab("zodozerm vowurol")],
      [ab("z-Ahelan-x-Azozon | v-walk", "Ahelan", "Azozon"), ab("zahelaxazozon vowurol")],
    ];
    assert.deepEqual(
      cases.map(([gloss]) => {
        const spelled = glossToAgeben(gloss, tables, bare);
        return [morphGlossLine(spelled, tables), spelled];
      }),
      cases,
    );
  });

  it("rejects a gloss no Ageben line produces", () => {
    assert.throws(() => glossToAgeben("z-dog | v-not-a-real-sense", tables, index));
  });

  // A speech-act gloss is its `-rn` verb's alone: the list verb `vaon` and the join `vaol` are no confirming.
  it(ab("indexes a speech-act verb's gloss under its -rn word only", "-rn"), () => {
    assert.deepEqual([...(bare.forms.get("v-confirm") ?? [])].map(builtText), [ab("vaorn")]);
    assert.deepEqual([...(bare.forms.get("v-state") ?? [])].map(builtText), [ab("varn")]);
  });

  it("rejects a stray bracket instead of looping (a role letter on a bracket)", () => {
    assert.throws(() => glossToAgeben("y-command | d-[red | dog] | v-construct", tables, index), /unbalanced bracket/);
  });
});

describe("fillAskGloss", () => {
  it("glosses a join word as the blank it asks for, and nothing else as one", () => {
    assert.deepEqual([ab("zar"), ab("gur"), ab("zodozel")].map((surface) => fillAskGloss([part("written", surface)], tables)), ["z-wh", "g-wh-else", "z-dog"]);
  });
});

describe("restrictorGloss", () => {
  it("glosses a restrictor by whether occasions come before it", () => {
    const cases: [string, boolean][] = [[ab("hal"), true], [ab("hal"), false], [ab("wual"), false], [ab("hoexual"), false], [ab("hamxual"), false]];
    assert.deepEqual(
      cases.map(([surface, afterOccasions]) => restrictorGloss([part("written", surface)], tables, afterOccasions)),
      ["h-only-when", "h-never", "w-always", "h-toward-x-always", "h-amid-x-always"],
    );
  });
});

describe("bareGlossIndex: hooked joins filled on lookup", () => {
  it("finds what the eager index finds for a hooked join key under each front, with two hooks traded", () => {
    // `el` (at) and `uel` (through) traded, as a drill trades a set: the index keeps codes, each under its job's label.
    const inventory = inventoryMovedBy(defaultFormInventory(), new Map([["parser.HOOK_EXTRA_NOUN", spellingMoves([[ab("el"), ab("uel")], [ab("uel"), ab("el")]])]]), ab("el and uel traded", "el", "uel"));
    const traded = createClassifyTablesFromRows([], parseOverlayCsv(readData("lexicon-overlays.csv")), [], inventory, wordParserFor(inventory));
    const lazy = bareGlossIndex(traded);
    const eager = buildGlossIndex(traded);
    const keyOf = (surface: string) => [...eager.forms].find(([, forms]) => [...forms].some((form) => builtText(form) === surface))?.[0];
    // A hooked join in codes under each front; `zarxal` (`z-in.there-x-…`) starts with the label `in` of `zaxal` too.
    const keys = [ab("zexal"), ab("dexal"), ab("bexal"), ab("blexal"), ab("hexal"), ab("zarxal")].map((surface) => keyOf(surface)!);
    assert.equal(new Set(keys).size, keys.length);
    const forms = (index: GlossIndex) => [...keys, "z-through-x-no-such-join"].map((key) => [key, [...(index.forms.get(key) ?? [])]]);
    assert.deepEqual(forms(lazy), forms(eager));
  });
});

/** A whole map as a walk lists it. */
const walk = <T>(map: Map<string, Set<T>>): [string, T[]][] => [...map].map(([key, set]) => [key, [...set]]);

describe("bareGlossIndex: shared across tables with the same code tables", () => {
  it("answers as an index built whole under each of two traded sets, each with its own pronouns", () => {
    const overlays = parseOverlayCsv(readData("lexicon-overlays.csv"));
    // The roots the pronouns begin with, whose rows give a resumed pronoun its sense.
    const hosts = parsePublishedCsv(readData("lexicon-published.csv")).filter((row) => [ab("uwen"), ab("awan")].some((form) => form.startsWith(row.root)));
    const tradedTables = (set: string, a: string, b: string) => {
      const inventory = inventoryMovedBy(defaultFormInventory(), new Map([[set, spellingMoves([[a, b], [b, a]])]]), `${set}: ${a} and ${b} traded`);
      return createClassifyTablesFromRows(hosts, overlays, [], inventory, wordParserFor(inventory));
    };
    // Two drill sets: the pronouns `uwen` and `awan` traded, and the hooks `el` and `uel`; neither moves a code row.
    const pronouns = tradedTables("closed.pronoun", ab("uwen"), ab("awan"));
    const hooks = tradedTables("parser.HOOK_EXTRA_NOUN", ab("el"), ab("uel"));
    assert.equal(codeTables(pronouns), codeTables(hooks));
    // Each bare index walked or asked before the next is made, so a pronoun form one adds to a shared map would reach the other.
    const lazyPronouns = bareGlossIndex(pronouns);
    const walked = [walk(lazyPronouns.forms), walk(lazyPronouns.roots)];
    const lazyHooks = bareGlossIndex(hooks);
    const [eagerPronouns, eagerHooks] = [buildGlossIndex(pronouns), buildGlossIndex(hooks)];
    // The senses whose resumed root is `awa` only where the pronouns are traded (`speaker`: `uwen`, written `awan`).
    const moved = [...eagerPronouns.roots].filter(([key, roots]) => roots.has("awa") && !eagerHooks.roots.get(key)?.has("awa")).map(([key]) => key);
    assert.ok(moved.includes("speaker"));
    assert.deepEqual(moved.map((key) => [[...lazyHooks.roots.get(key)!], [...lazyPronouns.roots.get(key)!]]), moved.map((key) => [[...eagerHooks.roots.get(key)!], [...eagerPronouns.roots.get(key)!]]));
    assert.deepEqual(walked, [walk(eagerPronouns.forms), walk(eagerPronouns.roots)]);
    assert.deepEqual([walk(lazyHooks.forms), walk(lazyHooks.roots)], [walk(eagerHooks.forms), walk(eagerHooks.roots)]);
  });
});

describe("seriesGlossIndex", () => {
  const content = (built: GlossIndex) => ({ forms: walk(built.forms), roots: walk(built.roots), sakes: built.sakes });

  it("hands each call an equal index that a caller may add to", () => {
    const first = seriesGlossIndex(tables);
    const second = seriesGlossIndex(tables);
    assert.notEqual(first, second);
    assert.notEqual(first.forms, second.forms);
    assert.deepEqual(content(first), content(second));
    const root = tables.published.keys().next().value!;
    const before = first.forms.size;
    indexRootForms(first, root, tables);
    assert.ok(first.forms.size > before);
    assert.deepEqual(content(seriesGlossIndex(tables)), content(second));
  });

  it("keeps what a caller adds before a walk, to a closed key and to a new one, in that caller's index alone", () => {
    const [zadded, znew] = [[part("written", "zadded")], [part("written", "znew")]];
    const plain = seriesGlossIndex(tables);
    const added = seriesGlossIndex(tables);
    added.forms.get("z-by-x-wh")!.add(zadded);
    added.forms.set("z-new", new Set([znew]));
    assert.equal(added.forms.has("z-no-such"), false);
    assert.equal(plain.forms.get("z-by-x-wh")!.has(zadded), false);
    const expected = walk(plain.forms).map(([key, forms]) => [key, key === "z-by-x-wh" ? [...forms, zadded] : forms]);
    assert.deepEqual(walk(added.forms), [...expected, ["z-new", [znew]]]);
  });

  it("finds by lookup what a walk lists, the hooked joins among them", () => {
    const walked = walk(seriesGlossIndex(tables).forms);
    const asked = seriesGlossIndex(tables);
    assert.ok(walked.some(([key]) => key === "z-by-x-wh"));
    assert.deepEqual(walked.map(([key]) => [key, [...asked.forms.get(key)!]]), walked);
  });

  it("builds afresh and keeps nothing while the shape rows are swapped", () => {
    const own = { ...tables, sakeGloss: new Map(tables.sakeGloss) };
    const [sakeRoot, sakeLabel] = own.sakeGloss.entries().next().value!;
    const inside = withWordShapeRows([], () => seriesGlossIndex(own));
    assert.deepEqual(content(inside), content(seriesGlossIndex(tables)));
    // Had the swapped call stored its index, this call would still show the sake it no longer has.
    own.sakeGloss.delete(sakeRoot);
    assert.equal(seriesGlossIndex(own).sakes?.has(sakeLabel), false);
    // Outside the swap the index is kept: a later change to the tables is not seen.
    own.sakeGloss.set(sakeRoot, sakeLabel);
    assert.equal(seriesGlossIndex(own).sakes?.has(sakeLabel), false);
    // An index made outside would keep a form glossed under the swapped rows.
    const outside = seriesGlossIndex(tables);
    assert.throws(() => withWordShapeRows([], () => outside.forms.get("y-question")), /made outside withWordShapeRows/);
  });
});

describe("closedGloss", () => {
  it("gives a closed word the gloss the index files it under, and a content word none", () => {
    assert.deepEqual([ab("yel"), ab("yaol"), ab("vaorn"), ab("blarl"), ab("zodozel")].map((surface) => closedGloss(textParts(surface), tables)), ["y-question", "y-yes", "v-confirm", "bl-that-clause", undefined]);
  });
});
