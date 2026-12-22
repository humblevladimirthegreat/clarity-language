/**
 * Stage 2 of the parse: give each word from the word grammar its reading, from the lexicon tables (published
 * roots, overlays, dictionary compounds) and the closed families (joins, stand-ins, restrictors, numbers, foreign
 * payloads). A word no rule reads is unknown (an unlisted root) or ordinary.
 */

import { assertNever, invariant } from "../assert.js";
import {
  parseCompoundCsv,
  potentialCompoundSplits,
  type CompoundRow,
} from "../lexicon-compounds.js";
import {
  type OverlayRow,
  type PublishedRow,
  parseOverlayCsv,
  parsePublishedCsv,
  senseFormRoot,
} from "../lexicon-search.js";

import {
  derivedHookGloss,
  hookCompoundCode,
  hookCompoundEnding,
  readHookCompound,
  type HookCompoundParts,
} from "./hook-compounds.js";
import type { Ending, LexOverlay, LexReading, LexWord, MorphWord, OverlaySet, Pos } from "./types.js";
import { memberJob, memberOfCode } from "./set-jobs.js";
import { hookMembersOfSpelling, hookParts, sameHookMembers } from "./hook-members.js";
import { type PronounParts, pronounParts } from "./pronoun-parts.js";
import type { ClosedPronounJob } from "../grammar/sets.generated.js";
import { CLOSED, closedDerived, withLexiconClosedRoots } from "../closed-roots.js";
import { defaultFormInventory, type FormInventory, jobOfFormIn } from "../forms/inventory.js";
import { stanceGrade } from "./overlay-grade.js";
import { joinSeriesOf } from "./series.js";
import { codeInventory, codeSets, type NonRolePos, overlayKey, type OverlayRole, overlaySetOf, readCode, wholeWordParts } from "./word-codes.js";
import { spellsWordsAsDefault } from "./word-blocks.js";
import { DEFAULT_WORD_PARSER, type WordParser } from "./word.js";
import { ENDING, endingCode, endingJob, endingOfCode, endingSpelling } from "./ending-jobs.js";
import { isSeries, SERIES, seriesCode, seriesOfCode, seriesSpelling, type Series } from "./series-jobs.js";
import { isPartsSet, partsOf } from "./series-parts.js";
import { ROLE, roleOfCodeIn } from "./role-jobs.js";

function sakeRootsFromOverlays(overlays: Iterable<OverlayRow>): Set<string> {
  const roots = new Set<string>();
  for (const overlay of overlays) {
    if (overlay.kind === "sake") {
      roots.add(senseFormRoot(overlay.senseForm));
    }
  }
  return roots;
}

function sakeGlossFromOverlays(overlays: Iterable<OverlayRow>): Map<string, string> {
  const gloss = new Map<string, string>();
  for (const overlay of overlays) {
    if (overlay.kind !== "sake") continue;
    const root = senseFormRoot(overlay.senseForm);
    if (!gloss.has(root)) gloss.set(root, overlay.gloss);
  }
  return gloss;
}

function hostlessAbilityRootFromOverlays(overlays: Iterable<OverlayRow>): string | null {
  for (const overlay of overlays) {
    if (overlay.kind === "ability") {
      return senseFormRoot(overlay.senseForm);
    }
  }
  return null;
}

/**
 * The one-vowel join series a restrictor takes on `-r` (restrictors.md: `ar`, `er`, `ur`, `or`); every series takes
 * one on `-l` and `-m`.
 */
const RESUME_RESTRICTOR_SERIES: ReadonlySet<Series> = new Set([SERIES.and, SERIES.orExactlyOne, SERIES.not, SERIES.rankMore]);

/**
 * The lexicon tables classification reads, keyed for lookup: published roots, overlay rows by role (its job) and sense
 * form (`overlayKey`), dictionary compounds, and the sake and hostless-ability hosts the overlays register.
 */
export type ClassifyTables = {
  overlays: Map<string, OverlayTableRow>;
  published: Map<string, PublishedRow>;
  compounds: Map<string, CompoundRow>;
  sakeRoots: Set<string>;
  /** The gloss of each sake host root, from its first sake overlay row. */
  sakeGloss: Map<string, string>;
  /** The left root of an ability word with no host of its own, from the ability overlay row; null with none. */
  hostlessAbilityRoot: string | null;
  /** The spelling inventory the engines run on: every closed form by its set and job (`src/forms/inventory.ts`). */
  inventory: FormInventory;
  /** The word parser that spells words as `inventory` does: the generated default, or one built in memory (word-grammar.ts). */
  wordParser: WordParser;
};

export { overlayKey } from "./word-codes.js";

/**
 * An overlay row as the tables hold it: its `pos` letters read once as the role they spell, by job (`ROLE.stance`), or
 * kept for a row that names no role (`cite`, `gl`, `bl`). Ids, keys and lookups name the row by `role`, never by `pos`.
 */
export type OverlayTableRow = OverlayRow & { role: OverlayRole };

/** The overlay rows' `pos` values that name no role. */
const NON_ROLE_POS: ReadonlySet<string> = new Set<NonRolePos>(["cite", "gl", "bl"]);

/**
 * An overlay row with its role read from its `pos` letters, which the CSV spells as the default inventory does under
 * any trade (a trade moves the words, not the table's letters).
 */
export function overlayTableRow(row: OverlayRow): OverlayTableRow {
  if (NON_ROLE_POS.has(row.pos)) return { ...row, role: row.pos as NonRolePos };
  const role = roleOfCodeIn(row.pos);
  invariant(role !== undefined, () => `overlay row ${row.pos}${row.senseForm}: ${row.pos} spells no role`);
  return { ...row, role };
}

function overlayFromRow(row: OverlayTableRow): LexOverlay {
  const grade = stanceGrade(row);
  invariant(row.job, () => `overlay row ${row.pos}${row.senseForm} has no job`);
  return {
    job: memberJob(overlaySetOf(row.kind) as OverlaySet, row.job),
    senseForm: row.senseForm,
    pos: row.pos,
    role: row.role,
    kind: row.kind,
    gloss: row.gloss,
    definition: row.definition,
    mnemonic: row.mnemonic,
    anchor: row.anchor,
    ...(grade ? { grade } : {}),
  };
}

function overlaySenseForm(word: MorphWord): string | null {
  const { family, ending } = word;
  if (!ending) return null;

  if (family.kind === "content" && family.roots.length === 1) {
    return family.roots[0]! + endingCode(ending);
  }

  if (family.kind === "joinMarker") {
    return seriesCode(family.series) + endingCode(ending);
  }

  return null;
}

/**
 * An overlay word with its stem and ending as its job's code, the default sense form (`readCode`), so every rule
 * that reads the word's ending or series reads its job; the word as it is when its code is its spelling.
 */
function overlayCodeShape(word: MorphWord, kind: string, senseForm: string, tables: ClassifyTables): MorphWord {
  const { family } = word;
  if (family.kind === "joinMarker" && isPartsSet(overlaySetOf(kind))) return joinOverlayShape(word, family, kind, senseForm, tables);
  const code = readCode(overlaySetOf(kind), senseForm, tables.inventory);
  if (code === undefined || code === senseForm) return word;
  const split = /^(.*[aeiou])([lmnr])$/.exec(code);
  invariant(split, () => `an overlay's default sense form is a stem and a one-letter ending: ${kind} ${code}`);
  const [stem, ending] = [split[1]!, endingOfCode(split[2]!)];
  if (family.kind === "content") return { ...word, family: { ...family, roots: [stem] }, ending };
  invariant(family.kind === "joinMarker", () => `an overlay word is a content or join word: ${word.raw}`);
  // An overlay kind with no parts by job (series-parts.ts) on a join stem: its series read off its default letters.
  return { ...word, family: { ...family, series: seriesOfCode(stem) }, ending };
}

/**
 * A list verb's or join relation's overlay word (`van`, `gan`) with the series and ending its overlay's job names
 * (series-parts.ts), never those its sense form's letters spell, so a trade of the series or the endings, which leaves
 * the overlay rows' sense forms as they are, changes no reading.
 */
function joinOverlayShape(
  word: MorphWord,
  family: Extract<MorphWord["family"], { kind: "joinMarker" }>,
  kind: string,
  senseForm: string,
  tables: ClassifyTables,
): MorphWord {
  const set = overlaySetOf(kind);
  // The sense form as this parse's inventory spells it, so a trade of the overlay set itself moves the job.
  const code = readCode(set, senseForm, tables.inventory);
  const job = code === undefined ? undefined : jobOfFormIn(codeInventory(), set, code);
  const parts = job !== undefined && isPartsSet(set) ? partsOf(set, job) : undefined;
  invariant(parts, () => `series-parts.ts names no parts for the join overlay ${set} ${senseForm}`);
  return parts.series === family.series && parts.ending === word.ending ? word : { ...word, family: { ...family, series: parts.series }, ending: parts.ending };
}

/** True when the word is a closed overlay sense form for its PoS (`thewar` REPORTED.weak, not a resume). */
export function hasClosedOverlay(word: MorphWord, tables: ClassifyTables): boolean {
  const senseForm = overlaySenseForm(word);
  return Boolean(senseForm && word.pos && tables.overlays.has(overlayKey(word.pos, senseForm)));
}

function overlayReading(overlay: OverlayTableRow): LexReading {
  if (overlay.kind === "list_verb") return "listVerb";
  if (overlay.kind === "join_relation") return "joinRelation";
  if (overlay.kind === "ability") return "ability";
  if (overlay.kind === "sake") return "sake";
  return "overlay";
}

/** Whether a word's overlay is an *as of* clause hinge (its gloss starts `as-of.`). */
export function isAsOfOverlay(word: { overlay?: { kind: string; gloss: string } }): boolean {
  return word.overlay?.kind === "clause_hinge" && word.overlay.gloss.startsWith("as-of.");
}

/** A restrictor (restrictors.md): an `/h/` or `/w/` join word of a join series on `-l` or `-m`, or of a one-vowel series on `-r`. */
function isRestrictor(word: MorphWord, inventory: FormInventory = defaultFormInventory()): boolean {
  const { family, pos, ending } = word;
  if (family.kind !== "joinMarker" || !pos || !ending) return false;
  if (pos !== ROLE.adverb && pos !== ROLE.nextDescriber) return false;
  if (!isSeries(family.series)) return false;
  const close = endingJob(ending);
  return close === "concrete" || close === "abstract" || (close === "resume" && RESUME_RESTRICTOR_SERIES.has(family.series));
}

const JOIN_ENDING_GLOSS: Partial<Record<Ending, string>> = {
  [ENDING.concrete]: "closed",
  [ENDING.abstract]: "open",
  [ENDING.named]: "named",
  [ENDING.resume]: "unspecified member",
  [ENDING.standInLocked]: "stand-in locked",
  [ENDING.standInOpen]: "stand-in open",
};

const NAMED_STAND_IN_SERIES: ReadonlySet<Series> = new Set([
  SERIES.and, SERIES.rankMore, SERIES.orExactlyOne, SERIES.not, SERIES.andOr, SERIES.anythingBut, SERIES.inOrder, SERIES.rankLess,
  SERIES.everythingBut,
]);

/** Fence-join gloss (not restrictors, list verbs, or `/y/` force/polar). */
export function joinFenceGloss(series: Series, ending: Ending | undefined, inventory: FormInventory): string {
  const job = joinSeriesOf(codeInventory())[seriesCode(series)]?.english ?? `join ${series}`;
  const close = ending ? JOIN_ENDING_GLOSS[ending] : undefined;
  return close ? `${job} (${close})` : job;
}

/** The three stand-in kinds `standInKind` tells apart: forward, back, and named. */
export type StandInKind = "forward" | "back" | "named";

/** The stand-in series, the four of one vowel (`STAND_IN_CONSTRUCTIONS`). */
export const STAND_IN_SERIES: ReadonlySet<Series> = new Set([SERIES.and, SERIES.rankMore, SERIES.orExactlyOne, SERIES.not]);

/**
 * Which stand-in a word is, if any: forward (`darl` / `barl` / …, the slot the next sentence fills),
 * back (`darth` / `durth` / …, that same content already said), or a lexicalized name
 * (`-rn`: one vowel on any role letter, `varn` / `darn`, or two vowels on `/v/` or a noun letter, `vaorn` / `daorn`).
 */
export function standInKind(word: MorphWord, inventory: FormInventory = defaultFormInventory()): StandInKind | undefined {
  if (word.family.kind !== "joinMarker") return undefined;
  if (word.pos === ROLE.joiner || word.pos === ROLE.act || !word.pos) return undefined;
  const { series } = word.family;
  if (word.pos !== ROLE.verb && STAND_IN_SERIES.has(series)) {
    if (word.ending === ENDING.standInLocked || word.ending === ENDING.standInOpen) return "forward";
    if (word.ending === ENDING.standInBack) return "back";
  }
  if (!NAMED_STAND_IN_SERIES.has(series)) return undefined;
  // Two vowels take `-rn` on `/v/` (`vaorn` confirm) and on a noun letter (`daorn` a confirmation); with `-n` they are
  // the list verb (`vaon`, list-verbs.md#list-verbs) or the name of a list (`daon`).
  const named = word.ending === ENDING.standInNamed && (STAND_IN_SERIES.has(series) || word.pos === ROLE.verb || isNounLetter(word.pos));
  return named ? "named" : undefined;
}

function isNounLetter(pos: Pos | undefined): boolean {
  return pos === ROLE.subject || pos === ROLE.object || pos === ROLE.extraNoun;
}

const IMPLIED_SUBJECT_SERIES: ReadonlySet<Series> = new Set([SERIES.rankMore, SERIES.not, SERIES.andOr, SERIES.anythingBut, SERIES.everythingBut]);

/** A named stand-in whose content sentence may leave its subject out, as after `dorl` (stand-in-roles.md#speech-act-verbs). */
export function allowsImpliedSubject(word: MorphWord): boolean {
  return word.family.kind === "joinMarker" && IMPLIED_SUBJECT_SERIES.has(word.family.series);
}

/** Whether a word is a forward stand-in (`darl`, `barl`, …), whose content the next sentence gives. */
export const isStandIn = (word: MorphWord): boolean => standInKind(word) === "forward";
/** Whether a word is a back stand-in (`darth`, `durth`, …), whose content was already said. */
export const isBackStandIn = (word: MorphWord): boolean => standInKind(word) === "back";
/** Whether a word is a named stand-in in **-rn** (`varn`, `darn`, `vaorn`). */
export const isNamedStandIn = (word: MorphWord): boolean => standInKind(word) === "named";

/**
 * A named stand-in on a noun letter (`zarn`, `darn`, `baorn`): the sentence right after its phrase is its content, as
 * after `darl` (stand-in-roles.md#speech-act-verbs). With no sentence after it, it is a plain noun.
 */
export const isNamedNounStandIn = (word: LexWord): boolean => word.reading === "standInNamed" && isNounLetter(word.pos);

/** The word a dependent hangs on is a stand-in the dependent fills (`darl`, `varn`, `darn`), not a slot. */
export const fillsStandIn = (word: LexWord): boolean => word.reading === "standIn" || isNamedNounStandIn(word);

/**
 * Soft *we*, the `softWe` pronoun in a noun role (collectives.md#addressing-several-people),
 * the *we* term with a hedge on whether you really share the act, never a first mention of a kind.
 */
export const isSoftWe = (word: LexWord): boolean => isNounLetter(word.pos) && word.pronoun === "softWe";

function isFenceJoin(word: MorphWord): boolean {
  if (word.family.kind !== "joinMarker") return false;
  if (!word.pos || word.pos === ROLE.act) return false;
  if (standInKind(word)) return false;
  return !isRestrictor(word);
}

/**
 * A hook compound's left root, when `known` is given and the word reads as a hook compound on a known root;
 * `undefined` with no `known` or no hook compound.
 */
function hookCompoundLexiconRoots(
  word: MorphWord,
  known?: ReadonlySet<string>,
  inventory?: FormInventory,
): string[] | undefined {
  if (!known) return undefined;
  invariant(inventory, "a hook compound's left root is read with an inventory, which names its hook");
  const parts = readHookCompound(word, (root) => known.has(root), inventory);
  return parts ? [parts.leftRoot] : undefined;
}

/**
 * The open roots a word takes from the lexicon inventories: a hook compound's left root, a content word's roots, or
 * an `x` word's roots on the side its family reads. Closed families (joins, spans, numbers, foreign payloads) give none.
 */
export function lexiconContentRoots(
  word: MorphWord,
  known?: ReadonlySet<string>,
  inventory?: FormInventory,
): string[] {
  const hooked = hookCompoundLexiconRoots(word, known, inventory);
  if (hooked) return hooked;
  const { family } = word;
  switch (family.kind) {
    case "content":
      return family.roots;
    case "x":
      if ((family.xFamily === "role" || family.xFamily === "hookPrefix" || family.xFamily === "numeric") && family.rightRoots?.length) {
        return family.rightRoots;
      }
      if (family.xFamily === "compound") {
        return [...family.leftRoots, ...(family.rightRoots ?? [])];
      }
      return family.leftRoots;
    case "hookCompound":
      return [family.leftRoot];
    case "number":
    case "hook":
    case "joinMarker":
    case "writingSpan":
    case "foreign":
    case "tag":
    case "say":
      return [];
    default:
      return assertNever(family, "word family");
  }
}

const knownRootsCache = new WeakMap<ClassifyTables, ReadonlySet<string>>();

/** Published lemmas, dictionary-compound stems, and overlay host roots. */
export function knownLexiconRoots(tables: ClassifyTables): ReadonlySet<string> {
  let known = knownRootsCache.get(tables);
  if (!known) {
    const roots = new Set<string>(tables.published.keys());
    for (const stem of tables.compounds.keys()) {
      roots.add(stem);
    }
    for (const row of tables.overlays.values()) {
      roots.add(senseFormRoot(row.senseForm));
    }
    knownRootsCache.set(tables, roots);
    known = roots;
  }
  return known;
}

/** Content hosts missing from `known`. */
export function unknownLexiconContentRoots(
  word: MorphWord,
  known: ReadonlySet<string>,
  inventory: FormInventory,
): string[] {
  return lexiconContentRoots(word, known, inventory).filter((root) => !known.has(root));
}

function publishedGlossForRoots(
  tables: ClassifyTables,
  roots: string[],
  compoundStems = false,
): { gloss: { concrete?: string; abstract?: string }; allFound: boolean } | undefined {
  if (roots.length === 0) return undefined;
  const literals: string[] = [];
  const abstracts: string[] = [];
  let allFound = true;
  let any = false;
  for (const root of roots) {
    const row = tables.published.get(root);
    if (!row) {
      // A listed compound stem fills a root slot too (`zwazanalawebol`, a role compound on `read`).
      const compound = compoundStems ? tables.compounds.get(root) : undefined;
      if (!compound) {
        allFound = false;
        continue;
      }
      any = true;
      literals.push(compound.concrete || root);
      if (compound.abstract) abstracts.push(compound.abstract);
      continue;
    }
    any = true;
    literals.push(row.concrete || root);
    if (row.abstract) abstracts.push(row.abstract);
  }
  if (!any) return undefined;
  const gloss: { concrete?: string; abstract?: string } = {};
  if (literals.length) gloss.concrete = literals.join(" · ");
  if (abstracts.length) gloss.abstract = abstracts.join(" · ");
  return { gloss, allFound };
}

function compoundLemmaGloss(row: CompoundRow): { concrete?: string; abstract?: string } {
  const gloss: { concrete?: string; abstract?: string } = {};
  if (row.concrete) gloss.concrete = row.concrete;
  if (row.abstract) gloss.abstract = row.abstract;
  return gloss;
}

/**
 * A hook compound's sense: its dictionary row, or the left root's sense + the hook's derived event (`walk-leave`).
 * A left root with no row, or a row or listed compound with no English, throws.
 */
export function hookCompoundGloss(
  parts: HookCompoundParts,
  pos: MorphWord["pos"],
  tables: ClassifyTables,
): { concrete: string; abstract?: string } {
  const listed = tables.compounds.get(hookCompoundCode(parts));
  if (listed) {
    const gloss = compoundLemmaGloss(listed);
    if (!gloss.concrete) throw new Error(`compound row ${parts.stem} has no concrete English`);
    return { ...gloss, concrete: gloss.concrete };
  }
  const published = tables.published.get(parts.leftRoot);
  if (!published) throw new Error(`hook compound ${parts.stem}: left root ${parts.leftRoot} has no lexicon row`);
  const bank = parts.leftEnding === ENDING.abstract ? published.posEnglish.abstract : published.posEnglish.concrete;
  const packed = pos && bank ? bank[pos] : undefined;
  const leftSense =
    packed ||
    (parts.leftEnding === ENDING.abstract
      ? published.abstract || published.concrete
      : published.concrete || published.abstract);
  if (!leftSense) throw new Error(`lexicon row ${parts.leftRoot} has no English`);
  return { concrete: `${leftSense}-${derivedHookGloss(parts.hook)}` };
}

function classifyHookCompound(word: MorphWord, tables: ClassifyTables): LexWord | undefined {
  const parts = readHookCompound(word, (root) => tables.published.has(root), tables.inventory);
  if (!parts) return undefined;
  const listed = tables.compounds.get(hookCompoundCode(parts));
  const gloss = hookCompoundGloss(parts, word.pos, tables);
  return {
    ...word,
    ending: hookCompoundEnding(parts.hook),
    family: { kind: "content", roots: [parts.leftRoot] },
    rootGloss: gloss,
    reading: "ordinary",
    dictionaryCompound: Boolean(listed),
    hookCompound: parts,
  };
}

function compoundsFromRows(rows: CompoundRow[]): Map<string, CompoundRow> {
  const compounds = new Map<string, CompoundRow>();
  for (const row of rows) {
    if (row.stem) compounds.set(row.stem, row);
  }
  return compounds;
}

function finishTables(
  published: Map<string, PublishedRow>,
  overlays: Map<string, OverlayTableRow>,
  compounds: Map<string, CompoundRow>,
  inventory: FormInventory,
  wordParser: WordParser | undefined,
): ClassifyTables {
  const overlayList = [...overlays.values()];
  const sakeRoots = sakeRootsFromOverlays(overlayList);
  const sakeGloss = sakeGlossFromOverlays(overlayList);
  const hostlessAbilityRoot = hostlessAbilityRootFromOverlays(overlayList);
  return { overlays, published, compounds, sakeRoots, sakeGloss, hostlessAbilityRoot, inventory, wordParser: wordParser ?? defaultWordParserFor(inventory) };
}

/**
 * The generated default parser, for an inventory whose word grammar is the default's; an inventory that spells a part of
 * a word otherwise needs its own, from `wordParserFor` (word-grammar.ts), which only tools and tests reach.
 */
function defaultWordParserFor(inventory: FormInventory): WordParser {
  if (!spellsWordsAsDefault(inventory)) {
    throw new Error(`inventory ${inventory.name} spells words otherwise than the default: pass its word parser, wordParserFor(inventory) from src/parse/word-grammar.ts`);
  }
  return DEFAULT_WORD_PARSER;
}

/**
 * Build the classification tables from the published, overlay and compound CSV texts (an empty compound text gives no
 * compounds) and the spelling inventory, the default one when none is given, with the word parser that spells words as
 * the inventory does: the generated default when none is given, which throws for an inventory whose words differ.
 */
export function createClassifyTables(
  publishedCsv: string,
  overlayCsv: string,
  compoundCsv: string,
  inventory: FormInventory = defaultFormInventory(),
  wordParser?: WordParser,
): ClassifyTables {
  const publishedRows = parsePublishedCsv(publishedCsv);
  const overlayRows = parseOverlayCsv(overlayCsv);
  const compoundRows = compoundCsv.trim() ? parseCompoundCsv(compoundCsv) : [];

  const published = new Map<string, PublishedRow>();
  for (const row of publishedRows) {
    if (row.root) published.set(row.root, row);
  }

  const overlays = new Map<string, OverlayTableRow>();
  for (const row of overlayRows.map(overlayTableRow)) {
    overlays.set(overlayKey(row.role, row.senseForm), row);
  }

  return finishTables(published, overlays, compoundsFromRows(compoundRows), inventory, wordParser);
}

/** Build the classification tables from rows already parsed; the same as `createClassifyTables` without the CSV step. */
export function createClassifyTablesFromRows(
  publishedRows: PublishedRow[],
  overlayRows: OverlayRow[],
  compoundRows: CompoundRow[],
  inventory: FormInventory = defaultFormInventory(),
  wordParser?: WordParser,
): ClassifyTables {
  const published = new Map<string, PublishedRow>();
  for (const row of publishedRows) {
    if (row.root) published.set(row.root, row);
  }

  const overlays = new Map<string, OverlayTableRow>();
  for (const row of overlayRows.map(overlayTableRow)) {
    overlays.set(overlayKey(row.role, row.senseForm), row);
  }

  return finishTables(published, overlays, compoundsFromRows(compoundRows), inventory, wordParser);
}

/** Sake and hostless-ability rows register `x` hosts; the sake / ability word on that host uses the row. */
function hostOverlay(word: MorphWord, tables: ClassifyTables): { hostOverlay?: LexOverlay } {
  const host = word.family.kind === "x" ? word.family.leftRoots[0] : undefined;
  const row = host && word.pos ? tables.overlays.get(overlayKey(word.pos, `${host}${endingCode(ENDING.abstract)}`)) : undefined;
  return row && (row.kind === "sake" || row.kind === "ability") ? { hostOverlay: overlayFromRow(row) } : {};
}

/** Channels whose hosted `/b/` may be a clause: the grounds, by clues, by pattern, or the premises (evidentiality.md#evidence-clause). */
export const GROUNDS_CHANNELS: ReadonlySet<string> = new Set(["CLUES", "PATTERN", "DEDUCED"]);

/** A CLUES, PATTERN or DEDUCED `/th/` channel, with or without a holder seam (`thevem`, `thabelazawan`). */
export function isGroundsChannel(word: LexWord, tables: ClassifyTables): boolean {
  if (word.pos !== ROLE.stance) return false;
  const family = word.family;
  const row =
    family.kind === "x" && family.xFamily === "holder"
      ? tables.overlays.get(overlayKey(ROLE.stance, `${family.leftRoots[0]}${family.grade}`))
      : word.overlay
        ? { kind: word.overlay.kind, gloss: word.overlay.gloss }
        : undefined;
  return row?.kind === "evidential" && GROUNDS_CHANNELS.has(row.gloss.split(".")[0]!);
}

/** Closed `/h/` kinds that cover the whole clause: tries, ability, the books (can-and-cant.md#intention-adverbs). A say word does too. */
const CLAUSE_ADVERB_KINDS = new Set(["attempt", "ability", "residue", "former_climate"]);

/**
 * An `/h/` intention adverb (ATTEMPT, hostless ability, a say word) or a books word (RESIDUE, FORMER):
 * it covers the whole clause wherever it sits, and the grammar treats it like a `/th/` word (can-and-cant.md#intention-adverbs).
 */
export function isClauseAdverb(word: LexWord): boolean {
  if (word.pos !== ROLE.adverb) return false;
  if (word.family.kind === "say") return true;
  if (word.reading === "ability") return word.hostOverlay?.kind === "ability";
  return !!word.overlay && CLAUSE_ADVERB_KINDS.has(word.overlay.kind);
}

/** Closed `/th/` or clause-adverb kinds a rank fence takes as its bar: each sets a value to rank against (bars.md#bars). */
const BAR_OVERLAY_KINDS = new Set(["evidential", "former_climate", "notional", "plan", "want", "ability"]);

/**
 * A `/th/` word or clause adverb that can be a rank fence's bar: a met sake word, an ability word, a channel, FORMER,
 * NOTIONAL, PLAN, WANT, a say word that allows or requires, a holder on one of those, or a speaker attitude (an ordinary
 * content root on `/th/`). Hinges, MAY, MIRATIVE, DECISION, ATTEMPT, and a say word's no or *their call* set no value.
 */
export function isBarStance(word: LexWord, tables: ClassifyTables): boolean {
  if (word.pos !== ROLE.stance && !isClauseAdverb(word)) return false;
  const family = word.family;
  // A say word sets a value when it allows or requires (permission-consent.md#say-words); a no or *their call* sets none.
  if (family.kind === "say") return family.answer === "a" || family.answer === "o";
  if (word.reading === "sake") return family.kind === "x" && family.stanceVowel === "a" && !family.horizon;
  if (word.reading === "ability") return true;
  const row =
    family.kind === "x" && family.xFamily === "holder"
      ? tables.overlays.get(overlayKey(ROLE.stance, `${family.leftRoots[0]}${family.grade}`))
      : word.overlay
        ? tables.overlays.get(overlayKey(word.pos!, word.overlay.senseForm))
        : undefined;
  if (row) return BAR_OVERLAY_KINDS.has(row.kind);
  return word.reading === "ordinary" && family.kind === "content";
}

/** Closed `/th/` or clause-adverb kinds `uom` takes as its zone: each has content an event can go against (contrary-to.md#contrary-to-stance). */
const ZONE_OVERLAY_KINDS = new Set(["evidential", "plan", "decision", "want"]);

/**
 * A `/th/` word or clause adverb that can be the zone of `uom` *contrary to*: a channel (or a holder on one), PLAN,
 * DECISION, WANT, a say word's no or requirement, or hope (`theguyom`, the one speaker attitude taught there). Sakes,
 * a say word's yes or *their call*, hinges, MAY, NOTIONAL, MIRATIVE, RESIDUE, FORMER, CAUSE, ATTEMPT, and ability say
 * nothing an event can contradict; every other speaker attitude is open (unassigned-reserved.md).
 */
export function isZoneStance(word: LexWord, tables: ClassifyTables): boolean {
  if (word.pos !== ROLE.stance && !isClauseAdverb(word)) return false;
  const family = word.family;
  // A ban or a requirement can be gone against; a yes lifts a restriction, and *their call* sets none (D-49).
  if (family.kind === "say") return family.answer === "u" || family.answer === "o";
  const row =
    family.kind === "x" && family.xFamily === "holder"
      ? tables.overlays.get(overlayKey(ROLE.stance, `${family.leftRoots[0]}${family.grade}`))
      : word.overlay
        ? tables.overlays.get(overlayKey(word.pos!, word.overlay.senseForm))
        : undefined;
  if (row) return ZONE_OVERLAY_KINDS.has(row.kind);
  return isZoneHope(word);
}

/** Hope as a speaker attitude, `theguyom`: the hope root on `/th/` with `-m` (feelings.md#speaker-attitude). */
export function isZoneHope(word: LexWord): boolean {
  const family = word.family;
  return word.reading === "ordinary" && family.kind === "content" && family.roots.length === 1 && family.roots[0] === CLOSED.crossedFingers && word.ending === ENDING.abstract;
}

/** Arrow-rose roots (viewpoint.md#the-eight-arrow-roots); `DIR th e` on these is a landmark lateral. */
export const arrowRoots = closedDerived(
  () =>
    new Set([
      CLOSED.north,
      CLOSED.northeast,
      CLOSED.east,
      CLOSED.southeast,
      CLOSED.south,
      CLOSED.southwest,
      CLOSED.west,
      CLOSED.northwest,
    ]),
);

/** `DIR th e` parses as a sake shape; on an arrow root it is the landmark's own facing (pair reach). */
function landmarkLateral(word: MorphWord): MorphWord | undefined {
  const family = word.family;
  if (family.kind !== "x" || family.xFamily !== "sake" || family.stanceVowel !== "e" || family.horizon) return undefined;
  if (family.leftRoots.length !== 1 || !arrowRoots().has(family.leftRoots[0]!)) return undefined;
  return {
    ...word,
    family: {
      kind: "x",
      xFamily: "lateral",
      leftRoots: family.leftRoots,
      rightRoots: [],
      landmark: true,
      reachVowel: family.stanceVowel,
    },
  };
}

/** `ROOT th V` on any root outside the eight sake roots is label reach (label-seams.md#reach-vowels). */
function labelReach(word: MorphWord, tables: ClassifyTables): MorphWord | undefined {
  const family = word.family;
  if (family.kind !== "x" || family.xFamily !== "sake") return undefined;
  if (family.leftRoots.every((root) => tables.sakeRoots.has(root))) return undefined;
  return { ...word, family: { ...family, xFamily: "scope" } };
}

/**
 * `ROOT th V C V` + ending: the emotion tail on a sake root (how-you-feel.md#feeling-word);
 * on any other root the same letters are a viewpoint lateral `DIR th ANCHOR` (viewpoint.md#a-side-of-a-facing-person).
 */
function tailLateral(word: MorphWord, tables: ClassifyTables): MorphWord | undefined {
  const family = word.family;
  if (family.kind !== "x" || family.xFamily !== "sake" || !family.horizon) return undefined;
  if (family.leftRoots.every((root) => tables.sakeRoots.has(root))) return undefined;
  if (family.leftRoots.length !== 1 || (family.locus?.length ?? 0) !== 1) return undefined;
  const anchor = `${family.stanceVowel}${endingCode(family.horizon)}${family.locus}`;
  return { ...word, family: { kind: "x", xFamily: "lateral", leftRoots: family.leftRoots, rightRoots: [anchor] } };
}

/** Overlay kinds whose `/th/` word can take a holder after its grade letter (holder.md#naming-a-holder). */
export const HOLDER_HOST_KINDS = new Set(["evidential", "may"]);

/** Each `/th/` overlay a one-root content word's root opens with, its grade letter after it and a holder's vowel next. */
function seamHosts(word: MorphWord, tables: ClassifyTables): { host: string; grade: "l" | "m" | "r"; holder: string; kind: string }[] {
  const family = word.family;
  if (word.pos !== ROLE.stance || family.kind !== "content" || family.roots.length !== 1) return [];
  const root = family.roots[0]!;
  if (tables.published.has(root)) return [];
  const hosts = [];
  for (let cut = 1; cut < root.length - 2; cut++) {
    const host = root.slice(0, cut);
    const grade = root[cut]!;
    const holder = root.slice(cut + 1);
    if (grade !== endingCode(ENDING.concrete) && grade !== endingCode(ENDING.abstract) && grade !== endingCode(ENDING.resume)) continue;
    if (!/^[aeou]/.test(holder)) continue;
    const row = tables.overlays.get(overlayKey(ROLE.stance, `${host}${grade}`));
    if (row) hosts.push({ host, grade: grade as "l" | "m" | "r", holder, kind: row.kind });
  }
  return hosts;
}

/**
 * `HOST GRADE NAME` on `/th/`: an evidential or MAY root, its own **-l / -m / -r** as the seam,
 * then whose view the clause reports (`thevemazawan`). The word grammar sees one long content root.
 */
function holderSeam(word: MorphWord, tables: ClassifyTables): MorphWord | undefined {
  const seam = seamHosts(word, tables).find((hit) => HOLDER_HOST_KINDS.has(hit.kind));
  if (!seam) return undefined;
  const { host, grade, holder } = seam;
  return { ...word, family: { kind: "x", xFamily: "holder", leftRoots: [host], rightRoots: [holder], grade } };
}

/**
 * A seam on a `/th/` overlay that is no holder host (`thagomazozon`, `thememazozon`, `theyumazozon`): only a channel
 * or MAY takes a holder (holder.md#what-the-holder-covers). A host's seam was already read as a holder, so a hit left
 * on a content word is on a non-host.
 */
export function isNonHostSeam(word: MorphWord, tables: ClassifyTables): boolean {
  return seamHosts(word, tables).length > 0;
}

/**
 * A holder host + seam with `w` after it (`theyomwar`): a tag in the holder slot. The
 * seam letter would end a syllable mid-word, so it is never a holder (D-56).
 */
export function isHolderSeamW(word: MorphWord, tables: ClassifyTables): boolean {
  const family = word.family;
  if (word.pos !== ROLE.stance || family.kind !== "content" || family.roots.length !== 1) return false;
  const root = family.roots[0]!;
  const match = /^(.+?)([lmr])w[aeou]/.exec(root);
  if (!match) return false;
  const row = tables.overlays.get(overlayKey(ROLE.stance, `${match[1]}${match[2]}`));
  return !!row && HOLDER_HOST_KINDS.has(row.kind);
}

/**
 * The word shape `classify` reads, before lexicon lookup: a lateral, landmark lateral or label reach
 * where the word grammar alone saw a sake shape (`gewezatheman` = *west* `th` *speaker*).
 */
export function classifiedShape(word: MorphWord, tables: ClassifyTables): MorphWord {
  return withLexiconClosedRoots(tables.published, () => classifiedShapeIn(word, tables));
}

/**
 * A hook prefix whose stem is a hook-compound citation (`guexowurelul` *anti-leaving*, hook-compounds.md#hook-prefixes). The word
 * parser reads the citation as one long root; split it the way a plain hook compound splits.
 */
function hookPrefixOnHookCompound(word: MorphWord, tables: ClassifyTables): MorphWord | undefined {
  const family = word.family;
  if (family.kind !== "x" || family.xFamily !== "hookPrefix" || family.reachVowel || family.rightRoots?.length !== 1) return undefined;
  const stem: MorphWord = { ...word, family: { kind: "content", roots: family.rightRoots } };
  const parts = readHookCompound(stem, (root) => tables.published.has(root), tables.inventory);
  if (!parts) return undefined;
  return { ...word, ending: hookCompoundEnding(parts.hook), family: { ...family, rightRoots: [parts.leftRoot], stemHook: { leftEnding: parts.leftEnding, hook: parts.hook } } };
}

function classifiedShapeIn(word: MorphWord, tables: ClassifyTables): MorphWord {
  const shaped =
    actWordShape(word, tables) ??
    pronounShape(word, tables) ??
    hookShape(word, tables) ??
    restrictorShape(word, tables) ??
    tailLateral(word, tables) ??
    landmarkLateral(word) ??
    labelReach(word, tables) ??
    hookPrefixOnHookCompound(word, tables) ??
    word;
  const held = holderSeam(shaped, tables) ?? shaped;
  return anchorPronounShape(held, tables) ?? held;
}

/**
 * A pronoun (a `rootEnding` set of the code table, `closed.pronoun`) holds its job (`pronoun`), found by its spelling,
 * and takes the root, ending and plural `-x` that job names (pronoun-parts.ts), so the gloss, the rows and the reader
 * read its job, and a trade that gives the job a spelling with or without `-x` reads no plural. `raw` keeps the word as
 * written; undefined for any other word.
 */
function pronounShape(word: MorphWord, tables: ClassifyTables): MorphWord | undefined {
  const family = word.family;
  if (family.kind !== "content" || family.roots.length !== 1) return undefined;
  const job = pronounJobOf(word, family.roots[0]!, tables);
  if (job === undefined) return undefined;
  const parts = pronounParts(job);
  return { ...withPronounParts(word, parts, { kind: "content", roots: [parts.root] }), pronoun: job };
}

/**
 * A holder or a viewpoint lateral whose anchor, written as its noun would be (`theyom` + `ayan`, `hewuhoth` + `awan`;
 * holder.md#naming-a-holder, viewpoint.md#a-side-of-a-facing-person), is a pronoun takes the parts of the pronoun's job
 * as `pronounShape` does: the anchor's root, and the word's ending and plural `-x`, which are the anchor's. The word is
 * no pronoun, so it holds no `pronoun`; undefined when it is already written as those parts.
 */
function anchorPronounShape(word: MorphWord, tables: ClassifyTables): MorphWord | undefined {
  const family = word.family;
  if (family.kind !== "x" || (family.xFamily !== "holder" && family.xFamily !== "lateral") || family.rightRoots?.length !== 1) return undefined;
  const job = pronounJobOf(word, family.rightRoots[0]!, tables);
  if (job === undefined) return undefined;
  const parts = pronounParts(job);
  if (parts.root === family.rightRoots[0] && parts.ending === word.ending && parts.plural === Boolean(word.plural)) return undefined;
  return withPronounParts(word, parts, { ...family, rightRoots: [parts.root] });
}

/** The job of the pronoun on `root` with the word's ending and plural, as the tables' inventory spells it. */
function pronounJobOf(word: MorphWord, root: string, tables: ClassifyTables): ClosedPronounJob | undefined {
  if (word.resumeSense) return undefined;
  const found = readCode(codeSets("rootEnding"), `${root}${word.ending ? endingCode(word.ending) : ""}${word.plural ? "x" : ""}`, tables.inventory);
  return found === undefined ? undefined : memberOfCode("closed.pronoun", found);
}

/** The word with a pronoun's ending and plural, and `family` built on its root. */
function withPronounParts(word: MorphWord, parts: PronounParts, family: MorphWord["family"]): MorphWord {
  const { plural: _, ...rest } = word;
  return { ...rest, ...(parts.plural ? { plural: true } : {}), family, ending: parts.ending };
}

/**
 * A hook word holds its member in each `hook` set of the code table its spelling is in (hook-members.ts), found by
 * the word as written in the tables' inventory, and its first member's ending (`hookParts`). Every rule, gloss and reader
 * of a hook reads the member of the set its position reads, so a trade of one set changes no reading of another. The
 * hook sets spell a hook word whole, so its members are read from the word as written (`raw`), not from the letters the
 * word parser gives (the row `HookForm.1`'s codes, whose ending the parser of an inventory that trades the endings
 * already reads as its code: `al` as `ar` when **-r** is written **-l**). A hooked join's hook needs no shape: the word
 * parser of the inventory gives it as its code (`HookedJoinHook`, word.peggy). `raw` keeps the word as written;
 * undefined for any other word, or one whose members are already those.
 */
function hookShape(word: MorphWord, tables: ClassifyTables): MorphWord | undefined {
  const family = word.family;
  if (family.kind !== "hook") return undefined;
  const members = hookMembersOfSpelling(word.raw, tables.inventory);
  if (Object.keys(members).length === 0) return undefined;
  // The ending is the member's (hook-members.ts `hookParts`), not the letters': a trade within a set may move it.
  const { ending } = hookParts(members);
  if (sameHookMembers(members, family.members) && ending === word.ending) return undefined;
  return { ...word, family: { kind: "hook", members }, ending };
}

/**
 * A join word whose series and ending spell a member of a `seriesEnding` set of the code table on its role letter (a
 * bare restrictor on `/h/`, `parser.TIME_JOINS`, restrictors.md#restrictors: `hal`, and a time's hooked join
 * `hamxual`) takes the series and ending its job names (`wholeWordParts`, series-parts.ts), so a trade of the set, of
 * the series or of the endings changes no reading; undefined for any other word, or one whose parts are already those.
 */
function restrictorShape(word: MorphWord, tables: ClassifyTables): MorphWord | undefined {
  const family = word.family;
  if (word.pos === undefined || family.kind !== "joinMarker" || word.ending === undefined) return undefined;
  const written = seriesSpelling(family.series, tables.inventory) + endingSpelling(word.ending, tables.inventory);
  const parts = wholeWordParts(codeSets("seriesEnding"), written, tables.inventory, { pos: word.pos });
  return parts === undefined || (parts.series === family.series && parts.ending === word.ending) ? undefined : { ...word, family: { ...family, series: parts.series }, ending: parts.ending };
}

/**
 * An act, stance or polar word (a `word` set of the code table: `closed.turn`, `closed.stance`, `closed.polar`) takes
 * the series and ending its job names (`wholeWordParts`, series-parts.ts), never those its letters spell: every rule,
 * enforce check and reader that reads an act word's series or ending reads its job so, and a trade of the word's set,
 * of the series or of the endings changes no reading. `raw` keeps the word as written; undefined for any other word,
 * or one whose parts are already those.
 */
function actWordShape(word: MorphWord, tables: ClassifyTables): MorphWord | undefined {
  if (word.pos === undefined || word.family.kind !== "joinMarker") return undefined;
  const parts = wholeWordParts(codeSets("word"), word.raw, tables.inventory, { pos: word.pos });
  if (parts === undefined) return undefined;
  const { series, ending } = parts;
  invariant(ending === ENDING.concrete || ending === ENDING.abstract || ending === ENDING.resume, () => `an act word ends in a concrete, abstract or resume ending: ${word.raw}`);
  if (series === word.family.series && ending === word.ending) return undefined;
  return { ...word, family: { ...word.family, series }, ending };
}

/** One reading a word can take. `match` builds the classified word, or returns `undefined` when the rule does not apply. */
type ClassifyRule = {
  source: ClassifyHit["source"] | ((word: LexWord) => ClassifyHit["source"]);
  match: (word: MorphWord, tables: ClassifyTables) => LexWord | undefined;
};

/** A single content root or hook-compound shape: the words a compound lemma or hook compound can read. */
function hookCompoundCandidate(word: MorphWord): boolean {
  return word.family.kind === "hookCompound" || (word.family.kind === "content" && word.family.roots.length === 1);
}

/**
 * Every reading rule, in priority order. `classify` takes the first that matches;
 * `classifyHits` reports every match (the ambiguity checker).
 */
const CLASSIFY_RULES: ClassifyRule[] = [
  {
    source: "overlay",
    match(word, tables) {
      const senseForm = overlaySenseForm(word);
      if (!senseForm || !word.pos) return undefined;
      const row = tables.overlays.get(overlayKey(word.pos, senseForm));
      // Sake overlays register hosts for `x`+vowel sake words, and the mention marker reads only before a span
      // (`markMentions`); the bare spelling is ordinary.
      if (!row || row.kind === "sake" || row.kind === "mention") return undefined;
      return { ...overlayCodeShape(word, row.kind, senseForm, tables), overlay: overlayFromRow(row), reading: overlayReading(row) };
    },
  },
  {
    source: "number",
    match: (word) =>
      word.family.kind === "number" || (word.family.kind === "x" && word.family.xFamily === "numeric")
        ? { ...word, reading: "number" }
        : undefined,
  },
  {
    source: "sake",
    match: (word, tables) =>
      word.family.kind === "x" && word.family.xFamily === "sake" ? { ...word, ...hostOverlay(word, tables), reading: "sake" } : undefined,
  },
  {
    source: "ability",
    match(word, tables) {
      if (word.family.kind !== "x" || word.family.xFamily !== "ability") return undefined;
      if (word.ending === ENDING.named && (!word.pos || word.pos === ROLE.act)) return { ...word, reading: "greeting" };
      return { ...word, ...hostOverlay(word, tables), reading: "ability" };
    },
  },
  { source: "restrictor", match: (word, tables) => (isRestrictor(word, tables.inventory) ? { ...word, reading: "restrictor" } : undefined) },
  { source: "standIn", match: (word) => (isStandIn(word) ? { ...word, reading: "standIn" } : undefined) },
  {
    source: "standInNamed",
    match: (word, tables) => (isNamedStandIn(word) && !hasClosedOverlay(word, tables) ? { ...word, reading: "standInNamed" } : undefined),
  },
  { source: "standInBack", match: (word) => (isBackStandIn(word) ? { ...word, reading: "standInBack" } : undefined) },
  {
    source: "join",
    match: (word, tables) =>
      isFenceJoin(word) && word.family.kind === "joinMarker"
        ? { ...word, reading: "join", rootGloss: { concrete: joinFenceGloss(word.family.series, word.ending, tables.inventory) } }
        : undefined,
  },
  {
    source: "compoundLemma",
    match(word, tables) {
      const family = word.family;
      const row = family.kind === "content" && family.roots.length === 1 ? tables.compounds.get(family.roots[0]!) : undefined;
      if (!row) return undefined;
      return {
        ...word,
        rootGloss: compoundLemmaGloss(row),
        reading: missingAbstractSense(word, tables) ? "unknown" : "ordinary",
        dictionaryCompound: true,
      };
    },
  },
  {
    source: (word) => (word.dictionaryCompound ? "compoundLemma" : "published"),
    match: (word, tables) => (hookCompoundCandidate(word) ? classifyHookCompound(word, tables) : undefined),
  },
  {
    source: "published",
    match(word, tables) {
      // A hook compound already read its left root; it is not a second published reading.
      if (hookCompoundCandidate(word) && classifyHookCompound(word, tables)) return undefined;
      const roots = lexiconContentRoots(word, knownLexiconRoots(tables), tables.inventory);
      // A plain content word on a compound stem is a compound lemma (read above); only an `x` word fills a slot with one.
      const published = publishedGlossForRoots(tables, roots, word.family.kind === "x");
      if (!published) return undefined;
      return {
        ...word,
        rootGloss: published.gloss,
        reading: published.allFound && !missingAbstractSense(word, tables) ? "ordinary" : "unknown",
      };
    },
  },
  {
    source: "foreign",
    match: (word) => (word.family.kind === "foreign" || word.family.kind === "writingSpan" ? { ...word, reading: "unknown" } : undefined),
  },
];

/** A word no rule reads: an unlisted root, or a plain word. */
function classifyUnlisted(word: MorphWord, tables: ClassifyTables): LexWord {
  const roots = lexiconContentRoots(word, knownLexiconRoots(tables), tables.inventory);
  if (roots.length > 0) {
    const potentialCompounds = potentialCompoundsFor(word, tables);
    return potentialCompounds ? { ...word, reading: "unknown", potentialCompounds } : { ...word, reading: "unknown" };
  }
  return { ...word, reading: "ordinary" };
}

/** Classify one word: the first rule that reads it gives its reading, else it is unknown or ordinary. */
export function classify(word: MorphWord, tables: ClassifyTables): LexWord {
  return withLexiconClosedRoots(tables.published, () => classifyIn(word, tables));
}

function classifyIn(word: MorphWord, tables: ClassifyTables): LexWord {
  const shaped = classifiedShape(word, tables);
  for (const rule of CLASSIFY_RULES) {
    const read = rule.match(shaped, tables);
    if (read) return read;
  }
  return classifyUnlisted(shaped, tables);
}

/** Candidate dictionary-compound splits for an unknown single content root. */
function potentialCompoundsFor(
  word: MorphWord,
  tables: ClassifyTables,
): LexWord["potentialCompounds"] {
  if (word.family.kind !== "content" || word.family.roots.length !== 1) return undefined;
  const stem = word.family.roots[0]!;
  if (knownLexiconRoots(tables).has(stem)) return undefined;
  const splits = potentialCompoundSplits(stem, (root) => tables.published.has(root));
  if (splits.length === 0) return undefined;
  return splits.map((split) => {
    const left = tables.published.get(split.left);
    const right = tables.published.get(split.right);
    const leftSense =
      split.join === "m"
        ? left?.abstract || left?.concrete || split.left
        : split.join === "l"
          ? left?.concrete || split.left
          : split.left;
    const rightSense = right?.concrete || right?.abstract || split.right;
    return { ...split, gloss: `${leftSense}-${split.join} ${rightSense}` };
  });
}

/**
 * Content word on **-m** whose root has no abstract sense (published abstract,
 * packed abstract role English, or compound abstract) — an unknown word.
 * Closed overlays are classified before this and never reach it.
 */
export function missingAbstractSense(word: MorphWord, tables: ClassifyTables): string | undefined {
  if (word.ending !== ENDING.abstract || word.family.kind !== "content") return undefined;
  for (const root of word.family.roots) {
    const compound = tables.compounds.get(root);
    if (compound) {
      if (!compound.abstract) return root;
      continue;
    }
    const row = tables.published.get(root);
    if (!row) continue;
    const packed = word.pos ? row.posEnglish.abstract[word.pos] : undefined;
    if (!row.abstract && !packed) return root;
  }
  return undefined;
}

/**
 * The mention marker (spans-as-words.md#mention): a `gl-` word right before a written span, spelled as the 🔤 root
 * on **-l** (a word or phrase) or **-n** (a name-string). Anywhere else the same spelling is the ordinary adjective.
 */
export function markMentions(words: LexWord[], tables: ClassifyTables): LexWord[] {
  return words.map((word, i) => {
    if (!word.gl || words[i + 1]?.family.kind !== "writingSpan") return word;
    const senseForm = overlaySenseForm(word);
    const row = senseForm ? tables.overlays.get(overlayKey(ROLE.adjective, senseForm)) : undefined;
    return row?.kind === "mention" ? { ...word, overlay: overlayFromRow(row), reading: "mention" } : word;
  });
}

/** Classify a sentence's words, record each one's position (`at`), and mark mentions (`markMentions`). */
export function classifyAll(words: MorphWord[], tables: ClassifyTables): LexWord[] {
  return markMentions(words.map((word, at) => ({ ...classify(word, tables), at })), tables);
}

/**
 * Overlay `pos` of a same-role relation word (same-role-words.md): a closed list of relation roots that stand in a
 * clause as a citation, with no role letter, between two phrases of one role.
 */
export const SAME_ROLE_POS = "cite";

/** The letters an overlay row is written with before its sense form: its role letter (`h` + `abam`), none for a same-role word. */
export function overlayPrefix(pos: string): string {
  return pos === SAME_ROLE_POS ? "" : pos;
}

/** An overlay row as it is written: `habam`, or the bare `abam` for a same-role word. */
export function overlaySpelling(row: { pos: string; senseForm: string }): string {
  return `${overlayPrefix(row.pos)}${row.senseForm}`;
}

/** Role letters that make a sentence a clause: a listed citation there is a same-role word, not a one-phrase fragment. */
const CLAUSE_ROLE_POS = new Set<Pos>([ROLE.subject, ROLE.object, ROLE.extraNoun, ROLE.verb, ROLE.adverb, ROLE.stance]);

/** The same-role row a bare word spells with `ending` (its own by default): `abam` on 🎒, whatever ending it was written with. */
export function sameRoleRow(word: MorphWord, tables: ClassifyTables, ending: Ending | undefined = word.ending): OverlayTableRow | undefined {
  if (word.pos || word.plural || word.family.kind !== "content" || word.family.roots.length !== 1 || !ending) return undefined;
  return tables.overlays.get(overlayKey(SAME_ROLE_POS, `${word.family.roots[0]}${endingCode(ending)}`));
}

/** A bare word on a same-role root with any ending: the ending decides whether it has a reading. */
export function isSameRoleRoot(word: MorphWord, tables: ClassifyTables): boolean {
  return !!(sameRoleRow(word, tables, ENDING.abstract) ?? sameRoleRow(word, tables, ENDING.concrete));
}

/** Sentences (`sentenceOf[i]` is word `i`'s) with a word of a clause role: a listed citation there is a same-role word. */
export function clauseSentences(words: readonly LexWord[], sentenceOf: readonly number[]): Set<number> {
  return new Set(words.flatMap((word, i) => (word.pos && CLAUSE_ROLE_POS.has(word.pos) ? [sentenceOf[i]!] : [])));
}

/**
 * A listed citation on **-l** / **-m** in a sentence that is a clause is a same-role word (`zazozon abam zahelan
 * vowurol.`); alone, or with only what describes it, it stays the root's ordinary citation (`abam.`, questions.md#fill-ask).
 */
export function markSameRoleWords(words: LexWord[], sentenceOf: readonly number[], tables: ClassifyTables): LexWord[] {
  const clauses = clauseSentences(words, sentenceOf);
  return words.map((word, i) => {
    const row = clauses.has(sentenceOf[i]!) ? sameRoleRow(word, tables) : undefined;
    return row ? { ...word, overlay: overlayFromRow(row), reading: "sameRole" } : word;
  });
}

/** Independent classify sources that apply (ignores first-match short-circuit). */
export type ClassifyHit = {
  /** The rule that gave the reading. */
  source:
    | "overlay"
    | "number"
    | "sake"
    | "ability"
    | "restrictor"
    | "standIn"
    | "standInNamed"
    | "standInBack"
    | "join"
    | "compoundLemma"
    | "published"
    | "foreign";
  reading: LexReading;
};

/**
 * Every rule that reads a word, with its source and reading, not only the first one `classify` takes; the ambiguity
 * check reports a word that more than one rule reads.
 */
export function classifyHits(word: MorphWord, tables: ClassifyTables): ClassifyHit[] {
  return withLexiconClosedRoots(tables.published, () => classifyHitsIn(word, tables));
}

function classifyHitsIn(word: MorphWord, tables: ClassifyTables): ClassifyHit[] {
  const shaped = classifiedShape(word, tables);
  const hits: ClassifyHit[] = [];
  for (const rule of CLASSIFY_RULES) {
    const read = rule.match(shaped, tables);
    if (read) hits.push({ source: typeof rule.source === "function" ? rule.source(read) : rule.source, reading: read.reading });
  }
  return hits;
}
