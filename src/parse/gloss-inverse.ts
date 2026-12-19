/**
 * Morph gloss → Ageben ([glosses.md § Round trip](../../docs/meta/glosses.md#round-trip)).
 *
 * Leaves resolve through an index of glossed word forms (every published root
 * and compound under each role letter and ending, the closed join / hook
 * series, plus any extra forms the caller supplies — mid-word `x` compounds
 * and the numbers below are open-ended). Resumes, names, plain number words
 * (a count, rank or signed amount with one run of digits), quoted
 * pass-through, labeled brackets, and sentence marks invert structurally. Each candidate line is
 * re-glossed; only a line whose gloss matches the input is returned.
 */

import { type FormInventory, formOfJob, formsOfJobs, membersByJob, perInventory } from "../forms/inventory.js";
import type { ClassifyTables } from "./classify.js";
import { classify, overlayKey, SAME_ROLE_POS } from "./classify.js";
import { sameRoleLabel } from "./morph-gloss-labels.js";
import { morphGlossFor, morphGlossWords } from "./morph-gloss.js";
import { normalizeMorphLine } from "./morph-gloss-blocks.js";
import type { ParseResult } from "./types.js";
import { GlossLabelError, type MorphGlossContext } from "./morph-gloss-tables.js";
import { parseWords } from "./word.js";
import { codeInventory, hookedJoinHookSpellings, overlaySetOf, readCode, spellCode, spellFront, spellRole } from "./word-codes.js";
import type { OverlayRow } from "../lexicon-search.js";
import { pointBackHooks, timeHooks, timeJoins } from "./series.js";
import { GlossReader } from "./gloss-tree.js";
import { assemble, resolve } from "./gloss-assemble.js";
import { isParseRejection, tryParseWord } from "./try-parse.js";
import { shapeRowsOverridden } from "./word-shape-rows.js";

const POS = ["z", "d", "b", "v", "g", "w", "h", "th", "x", "y"] as const;
/** The endings a content root is glossed under when building the index, in the given inventory: **-l**, **-m**, **-n**. */
export const glossEndings = perInventory((inventory): readonly string[] => Object.values(membersByJob(inventory, "parser.ENDINGS")));
/** The join series in the given inventory, in the order the index tries them. */
const indexSeries = perInventory((inventory): readonly string[] =>
  formsOfJobs(inventory, "parser.JOIN_SERIES", ["and", "rank/more", "or-exactly-one", "not", "and/or", "in-order", "equal-rank", "anything-but", "everything-but", "rank/less"]),
);
/** Every ending a join word takes in the given inventory: the word endings less the name instance. */
const joinEndings = perInventory((inventory): readonly string[] =>
  Object.entries(membersByJob(inventory, "parser.WORD_ENDING_CONSTRUCTIONS")).flatMap(([job, form]) => (job === "nameInstance" ? [] : [form])),
);
const CONTEXTS: MorphGlossContext[] = [
  {},
  { hookJob: "extraNoun" },
  { hookJob: "discourse" },
  { hookJob: "span" },
  { restrictorListed: true },
  { fillAsk: true },
  { standaloneJoin: true },
  { kindReference: true },
];

/** Glossed word forms indexed by their gloss, for turning a morph gloss back into Ageben. */
export type GlossIndex = {
  /** The spellings the index was built in: the tables' inventory. */
  inventory: FormInventory;
  /** Leaf gloss → surface forms that produce it. */
  forms: Map<string, Set<string>>;
  /** Sense label (no PoS) → content roots, for resumes. */
  roots: Map<string, Set<string>>;
  /** Sake label → sake root (sakes.md#word-shape), for sake words. */
  sakes?: Map<string, string>;
  /** The hostless ability root (`ABIL`, can-and-cant.md#ability), for ability words. */
  ability?: string | undefined;
};

/** One gloss that several forms produce, so the gloss alone cannot say which form was meant. */
export type GlossCollision = { gloss: string; forms: string[] };

function add(map: Map<string, Set<string>>, key: string, value: string): void {
  let set = map.get(key);
  if (!set) map.set(key, (set = new Set()));
  set.add(value);
}

function glossOne(surface: string, tables: ClassifyTables, ctx: MorphGlossContext): string | undefined {
  try {
    const words = parseWords(surface, tables.wordParser);
    if (words.length !== 1) return undefined;
    const word = classify(words[0]!, tables);
    if (word.raw !== surface) return undefined;
    return morphGlossFor(word, tables, ctx);
  } catch (error) {
    // The index tries every spelling in every context: a rejected word, or one with no label in that context, adds nothing.
    if (isParseRejection(error) || error instanceof GlossLabelError) return undefined;
    throw error;
  }
}

/**
 * The gloss a join word takes as a fill-ask blank (questions.md#fill-ask: `zar` → `z-wh`), which its glosses elsewhere
 * (`z-something`) do not show; `undefined` when the surface is not one such word.
 */
export function fillAskGloss(surface: string, tables: ClassifyTables): string | undefined {
  return glossOne(surface, tables, { fillAsk: true });
}

/**
 * The gloss a restrictor takes with occasions before it or bare (restrictors.md#only-when-never-hal: `hal` →
 * `h-only-when` listed, `h-never` bare), which one surface's index entries do not tell apart; `undefined` when the
 * surface is not one such word.
 */
export function restrictorGloss(surface: string, tables: ClassifyTables, listed: boolean): string | undefined {
  return glossOne(surface, tables, listed ? { restrictorListed: true } : {});
}

/**
 * The gloss of a sake word (sakes.md#word-shape: `thuwatham` → `th-competence-met-for-a-while`; a feeling word,
 * how-you-feel.md#feeling-word, with its urge and duration); `undefined` when the surface is not one such word. The
 * index keeps sakes as roots (`GlossIndex.sakes`), not forms, so the realizer asks for one word's gloss here.
 */
export function sakeGloss(surface: string, tables: ClassifyTables): string | undefined {
  return glossOne(surface, tables, {});
}

/**
 * The gloss of one seam word the index keeps by its parts, not by its gloss: a say adverb (`hwuvol` →
 * `h-episode-event-REQUIRE-rule`, say-reasons.md) or an ability word (`hodaxal` → `h-ABIL-able`,
 * can-and-cant.md#ability); `undefined` when the surface is not one word.
 */
export function seamGloss(surface: string, tables: ClassifyTables): string | undefined {
  return glossOne(surface, tables, {});
}

/** Every content root × role letter × **-l/-m/-n**, and every closed join / hook form. */
export function buildGlossIndex(tables: ClassifyTables, extraLines: string[] = []): GlossIndex {
  const index: GlossIndex = { inventory: tables.inventory, forms: new Map(), roots: new Map(), sakes: sakeRoots(tables), ability: tables.hostlessAbilityRoot ?? undefined };
  for (const root of new Set<string>([...tables.published.keys(), ...tables.compounds.keys()])) indexRootForms(index, root, tables);
  indexSeriesForms(index, tables);
  indexHookedJoinForms(index, tables);
  indexSayForms(index, tables);
  indexSameRoleForms(index, tables);
  indexOverlayForms(index, tables);
  indexPronounForms(index, tables);
  indexLineForms(index, extraLines, tables);
  return index;
}

const bareIndexes = new WeakMap<ClassifyTables, GlossIndex>();

/** {@link buildGlossIndex} with no extra lines, built once per tables object and shared by every caller; read it, never add to it. */
export function bareGlossIndex(tables: ClassifyTables): GlossIndex {
  let index = bareIndexes.get(tables);
  if (!index) bareIndexes.set(tables, (index = buildGlossIndex(tables)));
  return index;
}

const seriesIndexes = new WeakMap<ClassifyTables, GlossIndex>();

/**
 * Only the closed join / hook forms: callers that spell a few roots add them with {@link indexRootForms}. Built once
 * per tables object and copied on every call, so a caller may add to its copy; built afresh and stored nowhere while
 * `withWordShapeRows` swaps the shape rows.
 */
export function seriesGlossIndex(tables: ClassifyTables): GlossIndex {
  if (shapeRowsOverridden()) return buildSeriesGlossIndex(tables);
  let index = seriesIndexes.get(tables);
  if (!index) seriesIndexes.set(tables, (index = buildSeriesGlossIndex(tables)));
  return copyGlossIndex(index);
}

/** A copy a caller may add to: new maps and sets, each in the same insertion order. */
function copyGlossIndex(index: GlossIndex): GlossIndex {
  const copySets = (map: Map<string, Set<string>>) => new Map([...map].map(([key, set]) => [key, new Set(set)]));
  return {
    inventory: index.inventory,
    forms: copySets(index.forms),
    roots: copySets(index.roots),
    ...(index.sakes && { sakes: new Map(index.sakes) }),
    ability: index.ability,
  };
}

function buildSeriesGlossIndex(tables: ClassifyTables): GlossIndex {
  const index: GlossIndex = { inventory: tables.inventory, forms: new Map(), roots: new Map(), sakes: sakeRoots(tables), ability: tables.hostlessAbilityRoot ?? undefined };
  indexSeriesForms(index, tables);
  indexHookedJoinForms(index, tables);
  indexSayForms(index, tables);
  indexSameRoleForms(index, tables);
  indexOverlayForms(index, tables);
  return index;
}

/** Each sake root under its sake label (lexicon-overlays.csv, sakes.md#word-shape): `competence` → `uwa`. */
function sakeRoots(tables: ClassifyTables): Map<string, string> {
  return new Map([...tables.sakeGloss].map(([root, label]) => [label, root]));
}

/**
 * Every pronoun (`closed.pronoun`) as the tables' inventory spells it, under each role letter (and `gl-` / hosted
 * `bl-`): the root forms cover **-l/-m/-n** with no `-x`, and a trade may spell a pronoun with or without its plural
 * `-x` (`uwen` → `uwenx`, which reads as *speaker*); its ending is written as the inventory spells it
 * (`spellCode`). A resume is written on the letters before its written ending and
 * `-x` (`zawanx … dawar`), so those letters are the root its sense label resumes.
 */
function indexPronounForms(index: GlossIndex, tables: ClassifyTables): void {
  for (const [job, form] of Object.entries(membersByJob(tables.inventory, "closed.pronoun"))) {
    const written = spellCode("closed.pronoun", formOfJob(codeInventory(), "closed.pronoun", job), tables.inventory);
    for (const prefix of [...POS, "gl", "bl"]) {
      const surface = `${spellFront(prefix, tables.inventory)}${written}`;
      const gloss = glossOne(surface, tables, {});
      if (!gloss) continue;
      add(index.forms, gloss, surface);
      add(index.roots, gloss.replace(/^(?:th|gl|bl|[zdbvgwhxy])-/, ""), form.replace(/[mn]x?$/, ""));
    }
  }
}

/** An overlay row's sense form as a word writes it: its job's code in the row's set, written as the inventory spells it (`spellCode`). */
function writtenSense(row: OverlayRow, inventory: FormInventory): string {
  const set = overlaySetOf(row.kind);
  return spellCode(set, readCode(set, row.senseForm, inventory) ?? row.senseForm, inventory);
}

/** The same-role words (same-role-words.md): a listed citation glosses as its relation only inside a clause. */
function indexSameRoleForms(index: GlossIndex, tables: ClassifyTables): void {
  for (const row of tables.overlays.values()) if (row.pos === SAME_ROLE_POS) add(index.forms, sameRoleLabel(row), writtenSense(row, tables.inventory));
}

/**
 * Every closed overlay sense form under its role letter (lexicon-overlays.csv): the root forms cover only **-l/-m/-n**,
 * so an overlay on **-r** (`thubor` PATTERN.weak, `thomar` MAY-who-knows) is indexed from its row, its ending written
 * as the inventory spells it (`writtenSense`). A `/ɡ/` overlay is
 * also indexed left-bound on `gl-` (left-bound-adjectives.md#left-bound-adjectives). A row whose gloss is a SMALLCAPS
 * label is also indexed under that label, which it takes only in context (spans-as-words.md#mention: `glegol` is
 * `gl-letters` alone and `gl-MENTION` before a cited span); the re-gloss check keeps it only where the line agrees.
 */
function indexOverlayForms(index: GlossIndex, tables: ClassifyTables): void {
  for (const row of tables.overlays.values()) {
    // A same-role row is a citation with no role letter, indexed apart (`indexSameRoleForms`).
    if (row.pos === SAME_ROLE_POS) continue;
    const written = writtenSense(row, tables.inventory);
    for (const front of [row.pos, ...(row.pos === "g" ? ["gl"] : [])]) {
      const surface = `${spellFront(front, tables.inventory)}${written}`;
      for (const ctx of CONTEXTS) {
        const gloss = glossOne(surface, tables, ctx);
        if (gloss) add(index.forms, gloss, surface);
      }
      if (/^[A-Z][A-Z.]*$/.test(row.gloss)) add(index.forms, `${front}-${row.gloss}`, surface);
    }
  }
}

function indexSeriesForms(index: GlossIndex, tables: ClassifyTables): void {
  for (const series of indexSeries(tables.inventory)) {
    for (const ending of joinEndings(tables.inventory)) {
      // A hosted `bl-` join is a whole landmark (`hewom blar`, `zexual blual`).
      for (const prefix of [...POS, "bl", ""]) {
        const surface = `${spellFront(prefix, tables.inventory)}${series}${ending}`;
        for (const ctx of CONTEXTS) {
          const gloss = glossOne(surface, tables, ctx);
          if (gloss) add(index.forms, gloss, surface);
        }
      }
    }
  }
}

const HOOK_VOWELS = ["a", "ao", "o", "oe", "u", "ua", "uo", "e", "ae", "ue"];

/**
 * Hooked joins (hooked-joins.md#hooked-joins): every hook on **-l**, **-m**, and point-back **-r** × every join on **-l**,
 * **-m**, **-r**, **-rx** under `/z/` `/d/` `/b/`; under `/h/`, the time hooks × the bare restrictors.
 */
function indexHookedJoinForms(index: GlossIndex, tables: ClassifyTables): void {
  // Every vowel pattern's hooks, and the hooks the inventory spells otherwise (a trade's `er` for the hook `em`).
  const hooks = [...new Set([
    ...HOOK_VOWELS.flatMap((vowels) => [`${vowels}l`, `${vowels}m`, `${vowels}r`]).filter(
      (hook) => !hook.endsWith("r") || pointBackHooks(tables.inventory).has(hook),
    ),
    ...hookedJoinHookSpellings(tables.inventory),
  ])];
  // A join's ending is a code, written as the inventory spells it (`zexam` *at and*, `zexan` when -m is written -n).
  const [l, m, r] = ["l", "m", "r"].map((code) => spellCode("parser.WORD_ENDING_CONSTRUCTIONS", code, tables.inventory));
  const joins = indexSeries(tables.inventory).flatMap((series) => [`${series}${l}`, `${series}${m}`, `${series}${r}`, `${series}${r}x`]);
  const spell = (pos: string, hook: string, join: string) => `${spellFront(pos, tables.inventory)}${hook.slice(0, -1)}${hook.endsWith("l") ? "" : hook.slice(-1)}x${join}`;
  const surfaces = [
    // `bl-`: a hooked join as a hook's landmark (`al blaexar bledohel`, hooked-joins.md#hooked-joins).
    ...["z", "d", "b", "bl"].flatMap((pos) => hooks.flatMap((hook) => joins.map((join) => spell(pos, hook, join)))),
    ...[...timeHooks(tables.inventory)].flatMap((hook) => [...timeJoins(tables.inventory)].map((join) => spell("h", hook, join))),
  ];
  for (const surface of surfaces) {
    for (const ctx of [{}, { fillAsk: true }, { standaloneJoin: true }] as MorphGlossContext[]) {
      const gloss = glossOne(surface, tables, ctx);
      if (gloss) add(index.forms, gloss, surface);
    }
  }
}

/** Say words (permission-consent.md#say-words): every reach × whose say × answer × ending on `/h/`, the ending spelled by the inventory. */
function indexSayForms(index: GlossIndex, tables: ClassifyTables): void {
  for (const reach of ["a", "e", "o", "u", "ao", "ae", "oe", "ua", "uo", "ue"]) {
    for (const part of ["z", "d", "b", "v"]) {
      for (const answer of ["a", "e", "o", "u"]) {
        for (const ending of ["l", "m", "r"]) {
          const surface = `${spellRole("h", tables.inventory)}w${reach}${part}${answer}${spellCode("parser.WORD_ENDING_CONSTRUCTIONS", ending, tables.inventory)}`;
          const gloss = glossOne(surface, tables, {});
          if (gloss) add(index.forms, gloss, surface);
        }
      }
    }
  }
}

/**
 * A listed hook compound's stem as `inventory` writes it. One the word parser reads as a root and an ending
 * (`owurolul`: `owurolu` and **-l**) ends in that ending's code, spelled as the inventory spells it; one it reads as a
 * cited root and a hook (`owuroluel`: `owurol` and `uel`) ends in its hook, written whole, as does a stem that is no
 * word on `/z/` (a number word's written form, `yragen`, which a reading on `/y/` gives as its root).
 */
export function listedCompoundForm(stem: string, inventory: FormInventory): string {
  if (tryParseWord(`z${stem}`)?.family.kind !== "content") return stem;
  return stem.slice(0, -1) + spellCode("parser.WORD_ENDING_CONSTRUCTIONS", stem.slice(-1), inventory);
}

/**
 * One content root under each role letter (and `gl-` / hosted `bl-`) and **-l/-m/-n**. A listed hook compound
 * (`owurolul`, hook-compounds.md) already ends in its hook, so it takes no ending; as a stem it is the compound less
 * its last letter, which a built word's ending then supplies (`guoxowurolul`).
 */
export function indexRootForms(index: GlossIndex, root: string, tables: ClassifyTables): void {
  const hooked = /[lmn]$/.test(root);
  // A listed compound's last letter is an ending code, written as the inventory spells it (`listedCompoundForm`).
  const written = hooked ? listedCompoundForm(root, tables.inventory) : root;
  for (const ending of hooked ? [""] : glossEndings(tables.inventory)) {
    for (const prefix of [...POS, "gl", "bl", ""]) {
      const surface = `${spellFront(prefix, tables.inventory)}${written}${ending}`;
      const gloss = glossOne(surface, tables, {});
      if (!gloss) continue;
      add(index.forms, gloss, surface);
      const body = gloss.replace(/^(?:th|gl|bl|[zdbvgwhxy])-/, "");
      add(index.roots, body, hooked ? root.slice(0, -1) : root);
    }
  }
}

/** Open-ended forms (numbers, mid-word `x`) as whole Ageben lines use them; `parses` holds lines already parsed. */
export function indexLineForms(index: GlossIndex, lines: readonly string[], tables: ClassifyTables, parses?: ReadonlyMap<string, ParseResult | undefined>): void {
  for (const line of lines) {
    try {
      for (const { raw, gloss } of morphGlossWords(line, tables, parses?.get(line))) {
        if (!gloss.includes("[") && !raw.includes("[")) add(index.forms, gloss, raw);
      }
    } catch (error) {
      // Rejected doc lines contribute nothing.
      if (!isParseRejection(error)) throw error;
    }
  }
}

/**
 * Context-free label collisions: one gloss for several content forms (glosses.md § Round trip), and a root sense that
 * is also a built word's front label ({@link builtFrontClashes}).
 */
export function glossCollisions(tables: ClassifyTables): GlossCollision[] {
  const forms = new Map<string, Set<string>>();
  // Each root + ending surface's gloss, read once here and again by builtFrontClashes.
  const glosses = new Map<string, string>();
  const roots = new Set<string>([...tables.published.keys(), ...tables.compounds.keys()]);
  for (const root of roots) {
    for (const ending of glossEndings(tables.inventory)) {
      for (const prefix of [...POS, "gl"]) {
        const surface = `${spellFront(prefix, tables.inventory)}${root}${ending}`;
        const gloss = glossOne(surface, tables, {});
        if (!gloss) continue;
        glosses.set(surface, gloss);
        add(forms, gloss, surface);
      }
    }
  }
  return [
    ...[...forms].filter(([, set]) => set.size > 1).map(([gloss, set]) => ({ gloss, forms: [...set].sort() })),
    ...builtFrontClashes(tables, roots, glosses),
  ].sort((a, b) => a.gloss.localeCompare(b.gloss));
}

/** Digitless number bodies before `x` (numeric-derivation.md#limit-polarity-stage): marker, then exponent spelling. */
const DIGITLESS_MARKERS = ["ra", "ru", "ro"];
const DIGITLESS_EXPONENTS = ["", "wa", "wu"];

/**
 * Numeric prefix bodies with a digit or an exponent that take a kind label (numeric-derivation.md): quasi-N, the wipes
 * and residues, the wiped rank, the comic bodies, a band, a digit with an exponent, a percent.
 */
const LABELED_BODIES = [
  "ruwuba", "ruwudo", "ramowa", "ramowu", "rumowa", "rumowu", "romowa",
  "rabawa", "rabawu", "rubawa", "rubawu", "robawa", "robawu", "ragewa", "rogewu",
  "rawage", "rawuba", "ruwage", "rawubayaza", "rageyo",
];

/**
 * A built word's front label read as a sense: a number body's kind label (`z-infinity-x-love`, `z-total-null-x-love`,
 * numeric-derivation.md) or a hook prefix's label (`z-by-x-love`) that is also a root's sense would name two words,
 * `LABEL-x-STEM`, so no root sense may equal one. Overlay senses (lexicon-overlays.csv) are grammar labels, not
 * root senses, and are left out. `glosses` holds each `prefix + root + ending` surface's gloss.
 */
function builtFrontClashes(
  tables: ClassifyTables,
  roots: ReadonlySet<string>,
  glosses: ReadonlyMap<string, string>,
): GlossCollision[] {
  const stem = [...tables.published.keys()][0];
  if (!stem) return [];
  const fronts = new Map<string, string>();
  const bodies = [
    ...DIGITLESS_MARKERS.flatMap((marker) => DIGITLESS_EXPONENTS.map((exp) => `${marker}${exp}`)),
    ...LABELED_BODIES,
    ...HOOK_VOWELS.map((vowels) => `${vowels}m`),
  ];
  for (const body of bodies) {
    const surface = `${spellRole("z", tables.inventory)}${body}x${stem}l`;
    const label = glossOne(surface, tables, {})?.match(/^z-(.+)-x-/)?.[1];
    if (label) fronts.set(label, surface);
  }
  const clashes = new Map<string, Set<string>>();
  for (const root of roots) {
    const senses = new Map<string, string>();
    const front = glossOne(`z${root}x${stem}l`, tables, {})?.match(/^z-(.+)-x-/)?.[1];
    if (front) senses.set(front, `z${root}x${stem}l`);
    for (const ending of glossEndings(tables.inventory)) {
      for (const prefix of [...POS, "gl"]) {
        if (tables.overlays.has(overlayKey(prefix === "gl" ? "g" : prefix, `${root}${ending}`))) continue;
        const surface = `${spellFront(prefix, tables.inventory)}${root}${ending}`;
        const body = glosses.get(surface)?.replace(/^(?:th|gl|bl|[zdbvgwhxy])-/, "");
        if (body) senses.set(body, surface);
      }
    }
    for (const [sense, surface] of senses) {
      const built = fronts.get(sense);
      if (built) for (const form of [built, surface]) add(clashes, sense, form);
    }
  }
  return [...clashes].map(([gloss, set]) => ({ gloss, forms: [...set].sort() }));
}

/**
 * Rebuild Ageben from a morph gloss line. Throws when no form sequence
 * re-glosses to exactly this line (a non-invertible gloss).
 */
export function glossToAgeben(gloss: string, tables: ClassifyTables, index: GlossIndex): string {
  const target = normalizeMorphLine(gloss);
  const pieces = assemble(new GlossReader(target).seq(false), index, tables);
  return resolve(pieces, tables, (w) => w, target)[0]!;
}
