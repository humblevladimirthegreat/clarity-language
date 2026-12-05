// The parser's rejections that it reads from the grammar rows (src/grammar/): one generic check per row shape, and one
// dispatcher that runs the rows by where they say they run. A row with a rejection and an `at` runs at each position
// it names (`enforceAt`); a row whose partner has a `scope` runs over that scope (`enforceScope`). The sites
// (enforce-structure.ts) hand over the word and name no row. A row whose `count` names a counted scope runs over the
// scope's units (`enforceCount`). A `word` row is still run by its id (`enforceWordRow`).
import { expandFiles } from "../grammar/expand.js";
import { GRAMMAR_FILES } from "../grammar/index.js";
import { CLOSED } from "../closed-roots.js";
import { GRAMMAR_SETS, type SetName } from "../grammar/sets.generated.js";
import type { ConstructionRow, Partner, Position, Scope, Slot, WordKind, WordRule } from "../grammar/types.js";
import { type ClassifyTables, isHolderSeamW, isNonHostSeam, isStandIn, isZoneStance } from "./classify.js";
import type { RejectionId } from "../grammar/ids.generated.js";
import { ConstructionError } from "./enforce.js";
import { type HookJob, mixedSpanEnds } from "./hook-jobs.js";
import { isLinkerWord } from "./tokens.js";
import type { LexWord, Unit } from "./types.js";
import { BODY_FIELDS, bodyMatches } from "./number-body.js";

/** A rule a row names as `predicate`: a test no row field can state, kept as code under the row's id. */
type WordPredicate = (word: LexWord, tables: ClassifyTables) => boolean;

/** The named predicates, by the id a row's `predicate` gives. */
const PREDICATES: Record<string, WordPredicate> = {
  // Host + seam + `w`: where the seam sits depends on a lexicon lookup of each cut of the root (holder.md#naming-a-holder).
  isHolderSeamW,
  // A seam on a `/th/` overlay that is no holder host: the same lookup, on the hosts the classifier did not take.
  isNonHostSeam,
  // A same-role word: the classifier reads the root that way only in a clause (same-role-words.md), and no slot field names a reading.
  isSameRoleWord: (word) => word.reading === "sameRole",
  // `-x` on a join: after `-r` on a noun slot (`zarx`), or on a `/v/` join (`varx`) or a list verb (`vanx`), one shared
  // act; no slot field says *plural*, or an either-or by letter on the ending (joins.md#unspecified-member-r-phrase,
  // collectives.md#verbs-v, list-verbs.md#list-verbs).
  enforceJoinPlural: (word) =>
    Boolean(word.plural) &&
    word.family.kind === "joinMarker" &&
    !(word.reading === "listVerb" || (word.reading === "join" && ((word.ending === "r" && ["z", "d", "b"].includes(word.pos ?? "")) || word.pos === "v"))),
  // `-n` on the neutral root (D-69): no slot field names a closed root.
  retiredSomeone: (word) => word.family.kind === "content" && word.family.roots.length === 1 && word.family.roots[0] === CLOSED.neutral && word.ending === "n",
  // `/th/` on the record or scroll root, any ending but `-n` (D-42): no slot field names a closed root, and a slot names one root.
  retiredChannelRoot: (word) => {
    const root = word.family.kind === "content" && word.family.roots.length === 1 ? word.family.roots[0] : undefined;
    return word.pos === "th" && (root === CLOSED.record || root === CLOSED.scroll) && word.ending !== "n";
  },
  // What may follow `uom` (`sentence.hookUnit.zone`): an overlay's kind from the overlay table, a say word's answer, an
  // ordinary content root (contrary-to.md#contrary-to-stance); no slot field names an overlay kind or a reading.
  isZoneStance,
};

/** The Slot fields `slotMatches` reads; a row the parser runs that uses any other is refused. */
const SLOT_FIELDS = new Set(["letters", "endings", "notEndings", "set", "root", "seam", "kind", "notKind", "vowels", "job", "notBl", "body", "landmark", "plural"]);

/** A closed overlay's form, its sense form after the letter (`evum` in `thevum`): what an `overlay.*` set's members spell. */
const overlayForm = (word: LexWord): string | undefined => word.overlay?.senseForm;

/** A hooked join's hook, in its free form (`el` for the `e` of `zexual`), or a hook's form. */
const hookForm = (word: LexWord): string | undefined =>
  word.family.kind === "joinMarker" ? word.family.hook : word.family.kind === "hook" ? word.family.form : undefined;

/**
 * The sets a slot's `set` may name, by the part of the word their members spell: a hook set's members are hook forms
 * (a hooked join's hook part), a join set's are a join's series and ending (a hooked join's join part). No row field
 * says which part, so the set does; a set not listed here is a build error that names the row.
 */
const SET_PARTS: Partial<Record<SetName, (word: LexWord) => string | undefined>> = {
  "parser.JOIN_SERIES": (word) => (word.family.kind === "joinMarker" ? word.family.series : undefined),
  "parser.POINT_BACK_HOOKS": hookForm,
  // A stand-in's vowel is its join series (`a` in `darl`).
  "parser.STAND_IN_CONSTRUCTIONS": (word) => (word.family.kind === "joinMarker" ? word.family.series : undefined),
  "parser.TIME_HOOKS": hookForm,
  "parser.TIME_JOINS": (word) => (word.family.kind === "joinMarker" ? word.family.series + (word.ending ?? "") : undefined),
  "overlay.ability": overlayForm,
  "overlay.clauseHinge": overlayForm,
  "overlay.decision": overlayForm,
  "overlay.evidential": overlayForm,
  "overlay.formerClimate": overlayForm,
  "overlay.likeness": overlayForm,
  "overlay.notional": overlayForm,
  "overlay.plan": overlayForm,
  "overlay.unpicked": overlayForm,
  "overlay.want": overlayForm,
  // The first-hand channels are evidential overlays: their members are sense forms (`evum` in `thevum`).
  "parser.LIVE_CHANNELS": overlayForm,
  "parser.MEMORY_CHANNELS": overlayForm,
};

/** A set's members, from the generated tables. */
const setMembers = (set: SetName): readonly string[] => (GRAMMAR_SETS as Record<string, { members: readonly string[] }>)[set]?.members ?? [];

/**
 * The seam a hooked join carries, by its hook's ending: `rx` in `zerxual`, `mx` in `zemxual`, and `lx` in `zexual`,
 * where the `-l` hook's `l` is not spelled. `x` stays the holder seam.
 */
function joinSeam(word: LexWord): string | undefined {
  const hook = word.family.kind === "joinMarker" ? word.family.hook : undefined;
  if (!hook) return undefined;
  const end = hook.slice(-1);
  return end === "r" || end === "m" || end === "l" ? `${end}x` : undefined;
}

/** The hooked-join seams `joinSeam` gives. */
const JOIN_SEAMS: readonly string[] = ["rx", "mx", "lx"];

/**
 * The positions the parser has a site for (enforce-structure.ts calls `enforceAt` there), and the scopes it has one
 * for (`enforceScope`). A row that names only another position or scope is not run by the parser yet.
 */
export const SITED_POSITIONS: readonly Position[] = ["leftEdge", "afterJoin", "afterLinker", "beforeJoin", "clauseEnd", "beforeVerb"];
export const SITED_SCOPES: readonly Scope[] = ["clause", "mainClause"];
/** The scopes the parser counts (`enforceCount`): a row whose `count` names another scope is not run yet. */
export const COUNTED_SCOPES: readonly Scope[] = ["island"];

type RejectionRow = ConstructionRow & { rejection: RejectionId };

// A set row comes in as its member rows (expand.ts).
const ROWS = new Map<string, ConstructionRow>(expandFiles(GRAMMAR_FILES).flatMap((file) => (file.constructions ?? []).map((row) => [row.id, row] as const)));

// The word rules of the grammar files (`wordRules`): the letters a feature goes on.
const WORD_RULES = new Map<string, WordRule>(GRAMMAR_FILES.flatMap((file) => (file.wordRules ?? []).map((rule) => [rule.id, rule] as const)));

/** Whether the word rule `id` lists the letter `pos`: a rule no file holds, or one with no letters, is a build error, not a pass. */
export function wordRuleAllows(id: string, pos: string): boolean {
  const letters = WORD_RULES.get(id)?.letters;
  if (!letters) throw new Error(`word rule ${id}: no grammar file holds it with letters`);
  return (letters as readonly string[]).includes(pos);
}

/** A slot the parser can read, or a build error that names the row. */
function checkSlot(id: string, slot: Slot): void {
  const extra = Object.keys(slot).filter((key) => !SLOT_FIELDS.has(key));
  if (extra.length) throw new Error(`grammar row ${id}: the parser cannot read slot field ${extra.join(", ")}`);
  if (slot.seam !== undefined && slot.seam !== "x" && !JOIN_SEAMS.includes(slot.seam)) throw new Error(`grammar row ${id}: the parser reads only the holder seam (seam "x") and a hooked join's "rx", "mx" and "lx"`);
  if (slot.kind === "act" || slot.notKind?.includes("act")) throw new Error(`grammar row ${id}: the parser reads only the hook, stand-in and linker kinds`);
  const bodyExtra = Object.keys(slot.body ?? {}).filter((key) => !BODY_FIELDS.has(key));
  if (bodyExtra.length) throw new Error(`grammar row ${id}: the parser cannot read number body field ${bodyExtra.join(", ")}`);
  if (slot.set !== undefined && !SET_PARTS[slot.set]) throw new Error(`grammar row ${id}: the parser cannot read set ${slot.set} in a slot (no word part for it in SET_PARTS)`);
}

/** The row the parser runs under `id`, with its rejection id: a missing row or rejection is a build error, not a pass. */
function rejectionRow(id: string, shape: ConstructionRow["shape"]): RejectionRow {
  const row = ROWS.get(id);
  if (!row || row.shape !== shape || !row.rejection) throw new Error(`grammar row ${id}: no ${shape} row with a rejection`);
  // A row with a predicate is read through it, so its slots stay what they are there: a description of the word.
  const read = row.predicate ? [] : (row.slots ?? []);
  for (const slot of [...read, ...(row.partner ? [row.partner.slot] : [])]) checkSlot(id, slot);
  return row as RejectionRow;
}

/** A word's root as a `Slot` reads it: a hook's vowels, a join's series (`o` in `xon`), a one-root content word's root. */
function slotRoot(word: LexWord): string | undefined {
  const family = word.family;
  if (family.kind === "hook") return family.form.slice(0, -1);
  if (family.kind === "joinMarker") return family.series;
  if (family.kind === "content" && family.roots.length === 1) return family.roots[0];
  return undefined;
}

/** The two positions a later clause's opening hooks stand at: its clause follows a clause join, or a linker. */
export type OpeningPosition = Extract<Position, "afterJoin" | "afterLinker">;

/** The row that places a later clause's opening hooks: its `at` names where, its `atOnly` how many and on what condition. */
const OPENING_ROW = "sentence.hookUnit.Hook";

/** How the opening hooks stand at one position: at most `max` in a row (none: no bound), and only where `when` holds. */
export type Opening = { max?: number; when?: Partner };
let openings: Map<OpeningPosition, Opening> | undefined;

/**
 * A partner read on the unit right after the word, by its letters only (a noun phrase's level): a required or forbidden
 * adjacent partner after it. Any other field is a build error that names the row.
 */
function checkUnitPartner(id: string, partner: Partner): void {
  const extra = Object.keys(partner).filter((key) => !["side", "need", "adjacent", "slot"].includes(key));
  const slotExtra = Object.keys(partner.slot).filter((key) => key !== "letters");
  if (extra.length || slotExtra.length || partner.side !== "after" || !partner.adjacent || partner.need === "optional") {
    throw new Error(`grammar row ${id}: a partner on the next unit is read only as required or forbidden, adjacent, after the word, by its letters`);
  }
}

/** Whether a partner checked by `checkUnitPartner` stands right after the word: `next` is the next unit's letter, or none. */
export function unitPartnerFound(partner: Partner, next: string | undefined, hasNext: boolean): boolean {
  return hasNext && (!partner.slot.letters || (partner.slot.letters as readonly string[]).includes(next ?? ""));
}

/**
 * The opening hooks at `position`, as the row `sentence.hookUnit.Hook` states them (hook-jobs.ts gives these hooks the
 * job `discourse`, and enforce-structure.ts runs the rows at that position on them), or none when its `at` does not
 * name it. A field the parser cannot read there is a build error that names the row.
 */
export function openingAt(position: OpeningPosition): Opening | undefined {
  if (!openings) {
    const row = ROWS.get(OPENING_ROW);
    const refuse = (what: string): never => {
      throw new Error(`grammar row ${OPENING_ROW}: ${what}`);
    };
    if (!row || row.shape !== "placement" || !row.at) refuse("no placement row with an at");
    if (row!.notAt || row!.count) refuse("the parser does not read notAt or count on the opening row");
    const map = new Map<OpeningPosition, Opening>();
    for (const at of row!.at!) {
      if (at !== "afterJoin" && at !== "afterLinker") refuse(`a later clause opens only after a clause join or a linker, not at ${at}`);
      const only = row!.atOnly?.[at] ?? {};
      if (Object.keys(only).some((key) => key !== "run" && key !== "when") || Object.keys(only.run ?? {}).some((key) => key !== "max")) {
        refuse(`the parser reads only run.max and when in atOnly.${at}`);
      }
      if (only.when) checkUnitPartner(OPENING_ROW, only.when);
      // Without `run`, the hook stands there once.
      map.set(at as OpeningPosition, { max: only.run ? only.run.max : 1, when: only.when });
    }
    for (const at of Object.keys(row!.atOnly ?? {})) if (!map.has(at as OpeningPosition)) refuse(`atOnly names ${at}, which its at does not`);
    openings = map;
  }
  return openings.get(position);
}

/** Whether the word is of a kind a slot names (`kind`, `notKind`); `checkSlot` refuses `act`, which no site reads. */
function ofKind(word: LexWord, kind: WordKind): boolean {
  if (kind === "hook") return word.family.kind === "hook";
  if (kind === "standIn") return isStandIn(word);
  if (kind === "linker") return isLinkerWord(word);
  throw new Error(`the parser does not read the ${kind} kind in a slot`);
}

/** Whether the word is one a slot picks out: every field given holds. `job` is the word's hook job, where the site knows it. */
export function slotMatches(slot: Slot, word: LexWord, job?: HookJob): boolean {
  if (slot.letters && !(slot.letters as readonly string[]).includes(word.pos ?? "")) return false;
  if (slot.endings && !slot.endings.includes(word.ending ?? "")) return false;
  if (slot.notEndings?.includes(word.ending ?? "")) return false;
  // A stand-in's root is its series (`blarl` is the `a` stand-in).
  if (slot.kind === "standIn") {
    if (!isStandIn(word)) return false;
    if (slot.root !== undefined && !(word.family.kind === "joinMarker" && word.family.series === slot.root)) return false;
  } else if (slot.root !== undefined && slotRoot(word) !== slot.root) return false;
  if (slot.set !== undefined && !setMembers(slot.set).includes(SET_PARTS[slot.set]!(word) ?? "")) return false;
  // A hook's vowel part, apart from its ending (a hooked join's hook part: `e` in `zerxual`).
  if (slot.vowels && !slot.vowels.includes(hookForm(word)?.slice(0, -1) ?? "")) return false;
  // The `x` seam: the word carries a holder (holder.md#naming-a-holder).
  if (slot.seam === "x" && !(word.family.kind === "x" && word.family.xFamily === "holder")) return false;
  // The `rx`, `mx` and `lx` seams: a hooked join on an `-r`, `-m` or `-l` hook (hooked-joins.md#hooked-joins-hooks).
  if (slot.seam !== undefined && JOIN_SEAMS.includes(slot.seam) && joinSeam(word) !== slot.seam) return false;
  if (slot.notBl && word.bl) return false;
  // A number body: the word is a number whose body every field picks out (`ro` for `#`; number-body.ts).
  if (slot.body && !bodyMatches(slot.body, word)) return false;
  // A lateral with a landmark (`gewuhothel`): a viewpoint lateral, no anchor root.
  if (slot.landmark && !(word.family.kind === "x" && word.family.landmark)) return false;
  // The plural `-x` (`zwalx`: ending `l`, plural), or none.
  if (slot.plural !== undefined && Boolean(word.plural) !== slot.plural) return false;
  // The `hook` kind: any hook form, a vowel part and an ending (`{ kind: "hook", endings: ["n"] }` is the `-n` hooks).
  if (slot.kind === "hook" && word.family.kind !== "hook") return false;
  if (slot.kind === "linker" && !isLinkerWord(word)) return false;
  // `notKind`: the word is of none of these kinds (the unit before a stacked point-back hook is no hook and no linker).
  if (slot.notKind?.some((kind) => ofKind(word, kind))) return false;
  if (slot.job && !(job !== undefined && slot.job.includes(job))) return false;
  return true;
}

/**
 * Shape `word`, on a word the site found: with a named predicate, the predicate picks out the word and the parser
 * raises the row's rejection; with none, the row's `slotsList` says how its slots read: `allowed`, they name what the
 * word may be, and the parser raises the rejection when no slot picks it out (the hooks rows); `rejected`, they name
 * the words the row rejects, and the parser raises it when a slot does (the joins rows: `sequenceSeries` lists the
 * five series that take no sequence `-n`). The site decides which words the row is about.
 */
export function enforceWordRow(id: string, word: LexWord, tables: ClassifyTables): void {
  runWordRow(rejectionRow(id, "word"), word, tables);
}

/** `enforceWordRow` with one row given whole, not by the grammar files (the tests' rows that no grammar file holds). */
export function readWordRow(row: ConstructionRow, word: LexWord, tables: ClassifyTables): void {
  if (row.shape !== "word" || !row.rejection) throw new Error(`grammar row ${row.id}: no word row with a rejection`);
  for (const slot of row.predicate ? [] : (row.slots ?? [])) checkSlot(row.id, slot);
  runWordRow(row as RejectionRow, word, tables);
}

function runWordRow(row: RejectionRow, word: LexWord, tables: ClassifyTables): void {
  const { id } = row;
  if (!row.predicate) {
    if (!row.slots?.length || !row.slotsList) throw new Error(`grammar row ${id}: a word row with no predicate names the word in its slots and says how they read (slotsList)`);
    const picked = row.slots.some((slot) => slotMatches(slot, word));
    if (picked === (row.slotsList === "rejected")) throw new ConstructionError(row.rejection, word.raw);
    return;
  }
  const predicate = PREDICATES[row.predicate];
  if (!predicate) throw new Error(`grammar row ${id}: no registered predicate ${row.predicate}`);
  if (predicate(word, tables)) throw new ConstructionError(row.rejection, word.raw);
}

/**
 * The predicate a row with no rejection of its own names (the zone row `sentence.hookUnit.zone`, whose rejection
 * `zoneKind` is on the reserved rows of in-clause.ts): the site raises the rejection when it does not pick the word.
 * A missing row or predicate is a build error that names the row.
 */
export function rowPredicate(id: string): WordPredicate {
  const row = ROWS.get(id);
  const predicate = row?.predicate ? PREDICATES[row.predicate] : undefined;
  if (!predicate) throw new Error(`grammar row ${id}: no row with a registered predicate`);
  return predicate;
}

/**
 * A word at a position, as the site finds it. A position is a place in the tree only: a rule on a hook's job says so
 * in its slot (`Slot.job`), so the site hands the job over with the word.
 */
export type Placed = {
  word: LexWord;
  /** The hook's job, when the word is a hook: the hook-job pass gives a unit hook's, and a left-edge hook's is `discourse`. */
  job?: HookJob;
  /** The clause word before it. An opening hook has none: it opens its clause. */
  before?: LexWord;
  /** The word right after it, where the site reads one (a channel's hosted `/b/`, the word after the unpicked marker). */
  after?: LexWord;
  /** The unit right after it, where the site reads a unit list: whether there is one, and its letter (a noun phrase's level). */
  next?: { letter?: string };
  /** A partner row's error text, when it is more than the word (the word and its run). */
  detail?: string;
};

const afterRows = new Map<string, RejectionRow>();

/**
 * A row run on the word after it, as the parser reads it: an adjacent partner after it, required or forbidden, with no
 * `at` and no `scope`, and the host and partner pairs it does not hold for (`except`). Any other field is a build error.
 */
function checkAfterRow(row: RejectionRow): void {
  const partner = row.partner!;
  const refuse = (what: string): never => {
    throw new Error(`grammar row ${row.id}: ${what}`);
  };
  if (row.at || row.notAt || row.atOnly || row.count) refuse("a row run on the word after it has no at, notAt, atOnly or count");
  if (row.predicate && !PREDICATES[row.predicate]) refuse(`no registered predicate ${row.predicate}`);
  if (partner.side !== "after" || !partner.adjacent || partner.need === "optional" || partner.scope !== undefined) {
    refuse("the parser reads the word after it only as an adjacent partner after it, required or forbidden, with no scope");
  }
  if (partner.count !== undefined || partner.whenEnding || partner.unlessEnding || partner.skip || partner.skipSide || partner.agree) {
    refuse("the parser reads a partner after the word with no count, ending condition, skipped letters or agreement");
  }
  for (const pair of partner.except ?? []) for (const slot of [pair.host, pair.partner]) checkSlot(row.id, slot);
}

/**
 * Runs a partner row (by id) whose partner is the word right after the host: adjacent, after, required or forbidden,
 * with no `at` and no `scope` (no `anywhere` site exists yet, so the site names the row). The site hands over the
 * word and the word after it (`Placed.after`); any other field is a build error that names the row.
 */
export function enforceAfterRow(id: string, placed: Placed, tables: ClassifyTables): void {
  let row = afterRows.get(id);
  if (!row) {
    row = rejectionRow(id, "partner");
    checkAfterRow(row);
    afterRows.set(id, row);
  }
  runAfterRow(row, placed, tables);
}

/** `enforceAfterRow` on a row given whole, not by id (the tests' rows that no grammar file holds). */
export function readAfterRow(row: ConstructionRow, placed: Placed, tables: ClassifyTables): void {
  if (row.shape !== "partner" || !row.partner || !row.rejection) throw new Error(`grammar row ${row.id}: no partner row with a rejection`);
  for (const slot of [...(row.predicate ? [] : (row.slots ?? [])), row.partner.slot]) checkSlot(row.id, slot);
  checkAfterRow(row as RejectionRow);
  runAfterRow(row as RejectionRow, placed, tables);
}

function runAfterRow(row: RejectionRow, placed: Placed, tables: ClassifyTables): void {
  if (!picks({ row, predicate: row.predicate ? PREDICATES[row.predicate] : undefined }, placed.word, placed.job, tables)) return;
  const partner = row.partner!;
  const found = placed.after !== undefined && slotMatches(partner.slot, placed.after);
  // A pair the rule does not hold for: the host and the word after it are one of `except` (`ul` + `barl`).
  const after = placed.after;
  if (after && partner.except?.some((pair) => slotMatches(pair.host, placed.word, placed.job) && slotMatches(pair.partner, after))) return;
  if (partner.need === "required" ? !found : found) throw new ConstructionError(row.rejection, placed.detail ?? `${placed.word.raw} ${placed.after?.raw ?? ""}`.trim());
}

/** The row fields `partnerHolds` reads or lets pass: its slots and partner, and what only documents the row. */
const HOLDS_FIELDS = new Set(["id", "shape", "slots", "partner", "status", "cite", "accept", "reject", "same", "differ", "memberId"]);

const heldRows = new Map<string, ConstructionRow>();

/**
 * Whether a partner row with no rejection holds for a word and the word right after it, with no error raised: a slot
 * picks out the word, and its partner, adjacent after it, is there (`required`) or is not (`forbidden`). The site acts
 * on the answer (`token.hookHosting`: mark-context.ts retypes the hook). Read when first asked, never at load, since
 * mark-context.ts and this file meet in an import cycle. Any other field is a build error that names the row.
 */
export function partnerHolds(id: string, word: LexWord, after: LexWord | undefined): boolean {
  let row = heldRows.get(id);
  if (!row) {
    const found = ROWS.get(id);
    const refuse = (what: string): never => {
      throw new Error(`grammar row ${id}: ${what}`);
    };
    if (!found || found.shape !== "partner" || !found.partner || !found.slots?.length) return refuse("no partner row with slots");
    const extra = Object.keys(found).filter((key) => !HOLDS_FIELDS.has(key));
    if (extra.length) refuse(`a row the parser tests without raising reads only its slots and partner, not ${extra.join(", ")}`);
    const partner = found.partner;
    if (partner.side !== "after" || !partner.adjacent || partner.need === "optional" || partner.scope !== undefined) {
      refuse("the parser tests the word after it only as an adjacent partner after it, required or forbidden, with no scope");
    }
    if (partner.count !== undefined || partner.whenEnding || partner.unlessEnding || partner.skip || partner.skipSide || partner.agree || partner.except) {
      refuse("the parser tests a partner after the word with no count, ending condition, skipped letters, agreement or except");
    }
    for (const slot of [...found.slots, partner.slot]) checkSlot(id, slot);
    row = found;
    heldRows.set(id, row);
  }
  if (!row.slots!.some((slot) => slotMatches(slot, word))) return false;
  const found = after !== undefined && slotMatches(row.partner!.slot, after);
  return row.partner!.need === "required" ? found : !found;
}

/** A row the dispatcher runs, with its predicate looked up, and the condition on the word before at each position whose `atOnly` gives one. */
type PlacedRow = { row: RejectionRow; predicate?: WordPredicate; when?: Partial<Record<Position, Partner>> };

/**
 * A row's `atOnly` as the dispatcher by position reads it: at a sited position of its `at`, a `when` only, an adjacent
 * partner before the word, required or forbidden, read on the word before (`Placed.before`), as `openingAt` reads the
 * unit after an opening hook. `run`, and a position the row's `at` lacks or the parser has no site for, are build errors.
 */
function placedWhen(row: RejectionRow, refuse: (what: string) => never): Partial<Record<Position, Partner>> | undefined {
  if (!row.atOnly) return undefined;
  const when: Partial<Record<Position, Partner>> = {};
  for (const [at, only] of Object.entries(row.atOnly) as [Position, NonNullable<ConstructionRow["atOnly"]>[Position]][]) {
    if (!row.at?.includes(at)) refuse(`atOnly names ${at}, which its at does not`);
    if (!SITED_POSITIONS.includes(at)) refuse(`the parser reads atOnly only at a sited position, not at ${at}`);
    if (Object.keys(only ?? {}).some((key) => key !== "when") || !only?.when) refuse(`the parser reads only when in atOnly.${at}`);
    const partner = only!.when!;
    const extra = Object.keys(partner).filter((key) => !["side", "need", "adjacent", "slot"].includes(key));
    if (extra.length || partner.side !== "before" || !partner.adjacent || partner.need === "optional") {
      refuse(`atOnly.${at}.when is read on the word before only: required or forbidden, adjacent, before the word, by its slot`);
    }
    checkSlot(row.id, partner.slot);
    when[at] = partner;
  }
  return when;
}

/** A row as the dispatcher runs it: every field it uses is one the parser reads, or a build error names the row. */
function placedRow(row: RejectionRow, by: "position" | "scope"): PlacedRow {
  const refuse = (what: string): never => {
    throw new Error(`grammar row ${row.id}: ${what}`);
  };
  if (row.shape !== "placement" && row.shape !== "partner") refuse(`the parser runs a placement or partner row by ${by}, not shape ${row.shape}`);
  if (row.notAt || row.count) refuse("the parser does not read notAt or count yet");
  if (row.atOnly && by === "scope") refuse("over a scope the parser does not read atOnly");
  const when = by === "position" ? placedWhen(row, refuse) : undefined;
  const predicate = row.predicate ? PREDICATES[row.predicate] : undefined;
  if (row.predicate && !predicate) refuse(`no registered predicate ${row.predicate}`);
  for (const slot of [...(row.slots ?? []), ...(row.partner ? [row.partner.slot] : [])]) checkSlot(row.id, slot);
  const partner = row.partner;
  if (row.shape === "partner" && !partner) refuse("a partner row with no partner");
  if (partner && (partner.count !== undefined || partner.whenEnding || partner.unlessEnding || partner.skip || partner.skipSide || partner.except || partner.agree)) {
    refuse("the parser reads a partner with no count, ending condition, skipped letters, exception or agreement");
  }
  // At a position the sites give the word before only; over a scope the partner is any other word of it.
  if (partner && by === "position" && !(partner.adjacent && partner.side === "before")) refuse("at a position the parser reads only an adjacent partner before the word");
  if (partner && by === "scope" && !(!partner.adjacent && partner.need === "forbidden" && partner.side === "both")) {
    refuse("over a scope the parser reads a partner only as forbidden, on both sides, not adjacent");
  }
  return { row, predicate, when };
}

type PlacedRows = { at: Map<Position, PlacedRow[]>; scope: Map<Scope, PlacedRow[]> };
let placedRows: PlacedRows | undefined;

/** The rows by the sited positions and scopes they name, in file order. Built at the first dispatch, so a row the parser cannot read fails a parse and not an import. */
function rowsByPlace(): PlacedRows {
  if (placedRows) return placedRows;
  const at = new Map<Position, PlacedRow[]>();
  const scope = new Map<Scope, PlacedRow[]>();
  for (const row of ROWS.values()) {
    if (!row.rejection) continue;
    const positions = (row.at ?? []).filter((position) => SITED_POSITIONS.includes(position));
    if (positions.length) {
      const placed = placedRow(row as RejectionRow, "position");
      for (const position of positions) at.set(position, [...(at.get(position) ?? []), placed]);
    }
    const reads = row.at === undefined ? row.partner?.scope : undefined;
    if (reads !== undefined && SITED_SCOPES.includes(reads)) scope.set(reads, [...(scope.get(reads) ?? []), placedRow(row as RejectionRow, "scope")]);
  }
  return (placedRows = { at, scope });
}

/** Whether the row is about this word: its predicate holds, and one of its slots picks the word out (a partner row with no slot is about any word). */
function picks({ row, predicate }: PlacedRow, word: LexWord, job: HookJob | undefined, tables: ClassifyTables): boolean {
  if (predicate && !predicate(word, tables)) return false;
  const slots = row.slots ?? [];
  if (!slots.length) return row.shape === "partner" || predicate !== undefined;
  return slots.some((slot) => slotMatches(slot, word, job));
}

/**
 * The dispatcher by position: runs every row whose `at` names `position` on the word the site found there. A
 * `placement` row rejects the word it picks out; a `partner` row rejects it when the partner before it is missing
 * (`required`) or there (`forbidden`).
 */
export function enforceAt(position: Position, placed: Placed, tables: ClassifyTables): void {
  for (const entry of rowsByPlace().at.get(position) ?? []) runAt(entry, position, placed, tables);
}

/** `enforceAt` with one row given whole, not by the grammar files (the tests' rows that no grammar file holds): it runs only at a sited position its `at` names. */
export function readPlacedRow(row: ConstructionRow, position: Position, placed: Placed, tables: ClassifyTables): void {
  if (!row.rejection) throw new Error(`grammar row ${row.id}: no row with a rejection`);
  const entry = placedRow(row as RejectionRow, "position");
  if (SITED_POSITIONS.includes(position) && row.at?.includes(position)) runAt(entry, position, placed, tables);
}

/** Whether a partner test on the word before holds: the word is there and the slot picks it (`required`), or not (`forbidden`). */
function beforeHolds(partner: Partner, before: LexWord | undefined): boolean {
  const found = before !== undefined && slotMatches(partner.slot, before);
  return partner.need === "required" ? found : partner.need === "forbidden" ? !found : true;
}

function runAt(entry: PlacedRow, position: Position, placed: Placed, tables: ClassifyTables): void {
  // `atOnly[position].when`: the row runs here only when its test on the word before holds.
  const when = entry.when?.[position];
  if (when && !beforeHolds(when, placed.before)) return;
  if (!picks(entry, placed.word, placed.job, tables)) return;
  const { row } = entry;
  if (row.shape === "placement") throw new ConstructionError(row.rejection, placed.word.raw);
  const partner = row.partner!;
  if (partner.need !== "optional" && !beforeHolds(partner, placed.before)) throw new ConstructionError(row.rejection, placed.detail ?? placed.word.raw);
}

/**
 * The dispatcher by scope: runs every row whose partner reads `scope` over the scope's words, as the site finds them.
 * Each word a row picks out forbids another word the partner slot picks out (`holderTwice`).
 */
export function enforceScope(scope: Scope, words: readonly LexWord[], tables: ClassifyTables): void {
  for (const entry of rowsByPlace().scope.get(scope) ?? []) runScope(entry, words, tables);
}

/** `enforceScope` with one row given whole, not by the grammar files (the tests' rows that no grammar file holds): it runs only over a sited scope its partner reads. */
export function readScopeRow(row: ConstructionRow, scope: Scope, words: readonly LexWord[], tables: ClassifyTables): void {
  if (!row.rejection) throw new Error(`grammar row ${row.id}: no row with a rejection`);
  const entry = placedRow(row as RejectionRow, "scope");
  if (SITED_SCOPES.includes(scope) && row.at === undefined && row.partner?.scope === scope) runScope(entry, words, tables);
}

function runScope(entry: PlacedRow, words: readonly LexWord[], tables: ClassifyTables): void {
  const { row } = entry;
  for (const word of words) {
    if (!picks(entry, word, undefined, tables)) continue;
    const others = words.filter((other) => other !== word && slotMatches(row.partner!.slot, other));
    if (others.length) throw new ConstructionError(row.rejection, [word, ...others].map((w) => w.raw).join(" "));
  }
}

/**
 * The site of the `mainClause` scope: the rows whose partner reads it, over the body's top-level `/h/` unit words
 * (`body.clause.units`), so a clause-join member and a dependent sentence are not read. Called once per body.
 */
export function enforceMainClause(units: readonly Unit[], tables: ClassifyTables): void {
  enforceScope("mainClause", units.flatMap((unit) => (unit.kind === "h" ? [unit.unit.word] : [])), tables);
}

/** The phrase role a unit fills: an `np` its level, `v` a verb phrase, `g` a predicate or a `/ɡ/` join; binders (`/h/`, `/th/`) and hooks fill none. */
export function unitRole(unit: Unit): string | undefined {
  if (unit.kind === "np") return unit.coord.level;
  if (unit.kind === "vp") return "v";
  if (unit.kind === "predicate" || unit.kind === "gCoord") return "g";
  return undefined;
}

/** What a counted scope's error names: the island's edges, and the roles it holds when a distinctRoles count finds more than one. */
const COUNT_DETAIL: Partial<Record<Scope, (units: readonly Unit[], roles: readonly string[]) => string>> = {
  island: (units, roles) => (units.length === 0 ? "{ }" : roles.length > 1 ? `{ … } (${roles.join(" + ")})` : "{ … }"),
};

/**
 * A row as the count dispatcher runs it: its `count` alone, over every unit (a `{}` slot), whole or by
 * `distinctRoles`, with a bound. Any other field it would need read, or a scope with no site, is a build error that
 * names the row.
 */
function countedRow(row: RejectionRow): RejectionRow {
  const refuse = (what: string): never => {
    throw new Error(`grammar row ${row.id}: ${what}`);
  };
  const count = row.count!;
  if (!COUNTED_SCOPES.includes(count.scope)) refuse(`the parser counts only over ${COUNTED_SCOPES.join(", ")}, not ${count.scope}`);
  if (Object.keys(count.slot).length) refuse("the parser counts every unit of a scope (a {} slot), not the units a slot picks out");
  if (count.key !== undefined && count.key !== "distinctRoles") refuse(`the parser counts units whole or by distinctRoles, not ${count.key}`);
  if (count.min === undefined && count.max === undefined) refuse("a count with no min and no max bounds nothing");
  if (row.predicate || row.partner || row.slots?.length || row.at || row.notAt || row.atOnly) {
    refuse("the parser reads a counted row's count alone: no predicate, partner, slots, at, notAt or atOnly");
  }
  return row;
}

let countedRows: Map<Scope, RejectionRow[]> | undefined;

/** The rows with a rejection whose count names a counted scope, by scope, in file order. Built at the first count. */
function rowsByCount(): Map<Scope, RejectionRow[]> {
  if (countedRows) return countedRows;
  const byScope = new Map<Scope, RejectionRow[]>();
  for (const row of ROWS.values()) {
    const scope = row.count?.scope;
    if (!row.rejection || scope === undefined || !COUNTED_SCOPES.includes(scope)) continue;
    byScope.set(scope, [...(byScope.get(scope) ?? []), countedRow(row as RejectionRow)]);
  }
  return (countedRows = byScope);
}

/** Counts a scope's units as the row's `count` says, and throws its rejection when the count is below `min` or above `max`. */
function runCount(row: RejectionRow, scope: Scope, units: readonly Unit[]): void {
  const { min, max, key } = row.count!;
  const roles = [...new Set(units.map(unitRole).filter((role) => role !== undefined))];
  const found = key === "distinctRoles" ? roles.length : units.length;
  if ((min !== undefined && found < min) || (max !== undefined && found > max)) {
    throw new ConstructionError(row.rejection, COUNT_DETAIL[scope]?.(units, key === "distinctRoles" ? roles : []) ?? row.rejection);
  }
}

/**
 * The dispatcher by count: runs, in file order, every row with a rejection whose `count` names `scope`, over the
 * scope's units as the site finds them (an island's own units, top level). A `{}` slot counts every unit;
 * `distinctRoles` counts the distinct phrase roles among them (`unitRole`).
 */
export function enforceCount(scope: Scope, units: readonly Unit[]): void {
  if (!COUNTED_SCOPES.includes(scope)) throw new Error(`enforceCount: the parser does not count over ${scope}`);
  for (const row of rowsByCount().get(scope) ?? []) runCount(row, scope, units);
}

/** `enforceCount` with one row given whole, not by the grammar files (the tests' rows): it runs only when its count names `scope`. */
export function readCountRow(row: ConstructionRow, scope: Scope, units: readonly Unit[]): void {
  if (!row.rejection || !row.count) throw new Error(`grammar row ${row.id}: no row with a rejection and a count`);
  const counted = countedRow(row as RejectionRow);
  if (counted.count!.scope === scope) runCount(counted, scope, units);
}

/**
 * The rows the parser runs on each hook of a unit list, by id: they name no `at` (no `anywhere` site exists yet), so
 * this list stands in for one. A `placement` row rejects the hook its slots pick out; a `partner` row reads the unit
 * right after it (`checkUnitPartner`).
 */
const UNIT_LIST_HOOK_ROWS = ["hookSameRoleStack", "hookResumeNoun"];
let unitListHookRows: RejectionRow[] | undefined;

/** Runs the unit-list hook rows on a hook the site found; the site gives its job and the unit after it. */
export function enforceUnitListHook(placed: Placed): void {
  unitListHookRows ??= UNIT_LIST_HOOK_ROWS.map((id) => {
    const row = rejectionRow(id, ROWS.get(id)?.shape ?? "placement");
    if (row.shape !== "placement" && row.shape !== "partner") throw new Error(`grammar row ${id}: a unit-list hook row is a placement or partner row`);
    if (row.predicate || row.at || row.notAt || row.atOnly || row.count) throw new Error(`grammar row ${id}: a unit-list hook row has no predicate, at, notAt, atOnly or count`);
    if (row.shape === "partner") checkUnitPartner(id, row.partner!);
    return row;
  });
  for (const row of unitListHookRows) {
    if (!(row.slots ?? []).some((slot) => slotMatches(slot, placed.word, placed.job))) continue;
    if (row.shape === "placement") throw new ConstructionError(row.rejection, placed.word.raw);
    const found = unitPartnerFound(row.partner!, placed.next?.letter, placed.next !== undefined);
    if (row.partner!.need === "required" ? !found : found) throw new ConstructionError(row.rejection, placed.word.raw);
  }
}

/**
 * The words on each side of a word, nearest first, as far as its site reads them (the unit before and the unit after,
 * or the run of word tokens on each side). `afterClauseJoin`: the unit before is a clause join.
 */
export type Sides = { before: readonly LexWord[]; after: readonly LexWord[]; afterClauseJoin?: boolean };

/** How the word before and the word after agree (`Partner.agree`). A word with no letter is no partner for `letter`. */
const AGREE: Record<NonNullable<Partner["agree"]>, { has: (word: LexWord) => boolean; same: (a: LexWord, b: LexWord) => boolean }> = {
  letter: { has: (word) => !!word.pos, same: (a, b) => a.pos === b.pos },
  // A non-number end pairs with any number (parser.SPAN_ENDPOINT_KIND).
  endpointKind: { has: () => true, same: (a, b) => !mixedSpanEnds(a, b) },
};

/** A rule no partner field holds on a both-sides row, by the row's `predicate`: whether the row runs here. */
const SIDE_PREDICATES: Record<string, (sides: Sides) => boolean> = {
  // An in-clause hook after a stand-in clause (`xual ul …`) hooks the clause after it (joins.md#clause-joins).
  enforceSameRole: (sides) => !sides.afterClauseJoin,
};

const sidesRows = new Map<string, RejectionRow>();

/**
 * A both-sides row as the parser reads it: an adjacent partner on each side that agree, passing over the `skip` letters
 * on both sides or on `skipSide` only; any other field is a build error.
 */
function checkSidesRow(row: RejectionRow): void {
  const partner = row.partner!;
  const refuse = (what: string): never => {
    throw new Error(`grammar row ${row.id}: ${what}`);
  };
  if (row.at || row.notAt || row.atOnly || row.count) refuse("a both-sides row has no at, notAt, atOnly or count");
  if (row.predicate && !SIDE_PREDICATES[row.predicate]) refuse(`no registered predicate ${row.predicate}`);
  for (const slot of row.slots ?? []) checkSlot(row.id, slot);
  if (partner.side !== "both" || !partner.adjacent || !partner.agree || partner.need === "forbidden") refuse("the parser reads a both-sides partner only as adjacent, agreeing, required or optional");
  if (partner.count !== undefined || partner.whenEnding || partner.unlessEnding || partner.except || (partner.scope !== undefined && partner.scope !== "unitList")) {
    refuse("the parser reads a both-sides partner with no count, ending condition or exception, in its unit list");
  }
  if (partner.skipSide && !partner.skip?.length) refuse("skipSide says which side the skip letters are passed over on, and the partner has no skip");
}

function sidesRow(id: string): RejectionRow {
  const known = sidesRows.get(id);
  if (known) return known;
  const row = rejectionRow(id, "partner");
  checkSidesRow(row);
  sidesRows.set(id, row);
  return row;
}

/**
 * Runs a both-sides partner row (by id) on a word its slots pick out: the nearest word on each side, passing over the
 * partner's `skip` letters (on `skipSide` only, when it is given), must be there (`required`) and agree (`agree`); an
 * `optional` partner is checked only when both are there.
 */
export function enforceSidesRow(id: string, placed: Placed, sides: Sides): void {
  runSidesRow(sidesRow(id), placed, sides);
}

/** `enforceSidesRow` on a row given whole, not by id (the tests' rows that no grammar file holds). */
export function readSidesRow(row: ConstructionRow, placed: Placed, sides: Sides): void {
  if (row.shape !== "partner" || !row.partner || !row.rejection) throw new Error(`grammar row ${row.id}: no partner row with a rejection`);
  checkSlot(row.id, row.partner.slot);
  checkSidesRow(row as RejectionRow);
  runSidesRow(row as RejectionRow, placed, sides);
}

function runSidesRow(row: RejectionRow, placed: Placed, sides: Sides): void {
  if (!(row.slots ?? []).some((slot) => slotMatches(slot, placed.word, placed.job))) return;
  if (row.predicate && !SIDE_PREDICATES[row.predicate]!(sides)) return;
  const partner = row.partner!;
  const agree = AGREE[partner.agree!];
  const nearest = (words: readonly LexWord[], side: "before" | "after") => {
    const skip = partner.skipSide === undefined || partner.skipSide === side ? (partner.skip as readonly string[] | undefined) : undefined;
    const word = words.find((w) => !skip?.includes(w.pos ?? ""));
    return word && agree.has(word) && slotMatches(partner.slot, word) ? word : undefined;
  };
  const before = nearest(sides.before, "before");
  const after = nearest(sides.after, "after");
  if (!before || !after) {
    if (partner.need === "required") throw new ConstructionError(row.rejection, placed.word.raw);
    return;
  }
  if (!agree.same(before, after)) throw new ConstructionError(row.rejection, `${before.raw} ${placed.word.raw} ${after.raw}`);
}

/** A rule a row names as `predicate` over a scope's units: a test no count or slot field can state, kept as code under the row's id. */
type UnitsPredicate = (units: readonly Unit[]) => boolean;

/**
 * Some unit, at any depth, is a binder: an `/h/` word or a join (a clause join, a `/ɡ/` join, a joined `/v/` or noun
 * part, or an island inside a noun part that has one). No field says *at any depth* or names a binder.
 */
function islandHasBinder(units: readonly Unit[]): boolean {
  return units.some((unit) => {
    if (unit.kind === "h" || unit.kind === "clauseCoord") return true;
    if (unit.kind === "island") return islandHasBinder(unit.island.units);
    if (unit.kind === "vp") return unit.coord.parts.some((p) => p.join);
    if (unit.kind === "predicate") return unit.adj.word.family.kind === "joinMarker";
    if (unit.kind === "gCoord") return true;
    if (unit.kind !== "np") return false;
    return unit.coord.parts.some((p) => p.join || p.items.some((item) => item.kind === "island" && islandHasBinder(item.island.units)));
  });
}

/** The named predicates over a scope's units, by the id a row's `predicate` gives: each says what the scope needs. */
const UNITS_PREDICATES: Record<string, UnitsPredicate> = {
  // An island needs a binder inside it (scope-islands.md#scope-islands).
  islandHasBinder,
};

/**
 * Runs a `predicate` row (by id) over a counted scope's units as the site finds them: the parser raises the row's
 * rejection when its predicate does not hold. A missing row, rejection or registered predicate is a build error.
 */
export function enforceUnitsRow(id: string, scope: Scope, units: readonly Unit[]): void {
  const row = rejectionRow(id, "predicate");
  const predicate = row.predicate ? UNITS_PREDICATES[row.predicate] : undefined;
  if (!predicate) throw new Error(`grammar row ${id}: no registered units predicate ${row.predicate}`);
  if (!COUNTED_SCOPES.includes(scope)) throw new Error(`enforceUnitsRow: the parser has no units site over ${scope}`);
  if (!predicate(units)) throw new ConstructionError(row.rejection, COUNT_DETAIL[scope]?.(units, []) ?? row.rejection);
}
