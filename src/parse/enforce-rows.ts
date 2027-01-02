// The parser's rejections that it reads from the grammar rows (src/grammar/): one generic check per row shape, and one
// dispatcher that runs the rows by where they say they run. A row with a rejection and an `at` runs at each position
// it names (`enforceAt`); a row whose partner has a `scope` runs over that scope (`enforceScope`). The sites
// (enforce-structure.ts) hand over the word and name no row. A row whose `count` names a counted scope runs over the
// scope's units (`enforceCount`). A `word` row is still run by its id (`enforceWordRow`).
import { dividerFor, withoutSecondEnding, writtenBeside } from "../forms/word-reads.js";
import { citesOf, expandFiles, rowSite } from "../grammar/expand.js";
import { invariant } from "../assert.js";
import { GRAMMAR_FILES } from "../grammar/index.js";
import { CLOSED } from "../closed-roots.js";
import type { AtPosition, ConstructionRow, Count, HostedJob, HostedJobEntry, HostedKindEntry, Partner, Position, Scope, Slot, WordRule } from "../grammar/types.js";
import { HOSTED_KINDS, JOB_KINDS } from "../grammar/hosted-kinds.js";
import { islandClauseGroup, SKIP, visitClause, visitUnit } from "./ast-walk.js";
import { type ClassifyTables, isHolderSeamW, isNonHostSeam, isStandIn, isZoneStance } from "./classify.js";
import type { RejectionId } from "../grammar/ids.generated.js";
import { ConstructionError } from "./enforce.js";
import { type HookJob, mixedSpanEnds } from "./hook-jobs.js";
import type { AnaphorBind, Clause, ClauseCoord, LexWord, Pos, Unit } from "./types.js";
import { checkSlot, type SlotTables, slotMatches, unitMatches, unitWord } from "./slot-match.js";
import { likelihoodOutOfRange } from "../forms/number-body.js";
import { ENDING, ROLE, VOWEL } from "../grammar/jobs.generated.js";
import { memberSpelling } from "../forms/set-jobs.js";
import { defaultFormInventory } from "../forms/inventory.js";

/** A rule a row names as `predicate`: a test no row field can state, kept as code under the row's id. */
type WordPredicate = (word: LexWord, tables: ClassifyTables) => boolean;

/** The named predicates, by the id a row's `predicate` gives. */
export const PREDICATES: Record<string, WordPredicate> = {
  // Host + seam + `w`: where the seam sits depends on a lexicon lookup of each cut of the root (holder.md#naming-a-holder).
  isHolderSeamW,
  // A seam on a `/th/` overlay that is no holder host: the same lookup, on the hosts the classifier did not take.
  isNonHostSeam,
  // A same-role word: the classifier reads the root that way only in a clause (same-role-words.md), and no slot field names a reading.
  isSameRoleWord: (word) => word.reading === "sameRole",
  // `-n` on the neutral root (D-69): no slot field names a closed root.
  retiredSomeone: (word) => word.family.kind === "content" && word.family.roots.length === 1 && word.family.roots[0] === CLOSED.neutral && word.ending === ENDING.named,
  // `/th/` on the record or scroll root, any ending but `-n` (D-42): no slot field names a closed root, and a slot names one root.
  retiredChannelRoot: (word) => {
    const root = word.family.kind === "content" && word.family.roots.length === 1 ? word.family.roots[0] : undefined;
    return word.pos === ROLE.stance && (root === CLOSED.record || root === CLOSED.scroll) && word.ending !== ENDING.named;
  },
  // A `/th/` likelihood with `%` or over 100 (number-roles.md#number-as-stance-by-marker): no slot field bounds the value
  // of a body with a point, an exponent or groups.
  stanceLikelihoodRange: (word) => word.pos === ROLE.stance && word.family.kind === "number" && likelihoodOutOfRange(word.family.stem),
  // `-rl` / `-rm` on a word whose `-r` resumes no root (resume-sense.md#resume-sense): a closed overlay word's `-r` is a
  // meaning of its own (`thomar`), and the word grammar has already read its pin as `-r` and a sense, which no slot field
  // names; a number or an `x` word but a compound has no two senses.
  pinsNoSense: (word) => {
    const built = word.family.kind === "x" && word.family.xFamily !== "compound";
    // A holder is a compound to the word grammar, so its pin is read as one too (`theyomazozorl`).
    if (word.resumeSense !== undefined) return built || word.overlay !== undefined;
    return (built || word.family.kind === "number") && (word.ending === ENDING.standInLocked || word.ending === ENDING.standInOpen);
  },
  // A number with an ending mark and an ending letter (number-markers.md#ending-marks-second-slot-after-pos): no slot field reads the letters a word is written with.
  showsEndingTwice: (word, tables) => withoutSecondEnding(word, tables.inventory) !== undefined,
  // What may follow `uom` (`sentence.hookUnit.zone`): an overlay's kind from the overlay table, a say word's answer, an
  // ordinary content root (contrary-to.md#contrary-to-stance); no slot field names an overlay kind or a reading.
  isZoneStance,
  // A `/ɡ/` or `/h/` word with pair reach (label-seams.md#reach-relative): the parser reads no set of x families in a slot.
  isPairReachLabel: ({ pos, family }) => {
    if ((pos !== ROLE.adjective && pos !== ROLE.adverb) || family.kind !== "x") return false;
    return family.xFamily === "role" ? family.reachVowel === VOWEL.front : family.xFamily === "scope" && family.stanceVowel === VOWEL.front;
  },
};

/**
 * The positions the parser has a site for (enforce-structure.ts calls `enforceAt` there), and the scopes it has one
 * for (`enforceScope`). A row that names only another position or scope is not run by the parser yet.
 */
export const SITED_POSITIONS: readonly Position[] = ["leftEdge", "afterJoin", "afterLinker", "afterStandIn", "beforeJoin", "clauseEnd", "beforeVerb", "afterVerb", "afterFreeWord", "clauseStart", "listFirst", "listLast", "afterListJoin", "sentenceStart"];
/**
 * The unit positions: their site hands over the unit (`Placed.unit`) and the units after it (`Placed.later`), so a row
 * there may read a unit's kind, a later unit (`when` or a partner after it) and pass over units (`skip`). A row there
 * that still names a `predicate` is not run by position: its site's code runs it. At `sentenceStart` the unit is the
 * body's linker (`{ kind: "linker", word }`, the placed word) and `later` the body's clause units, all of them (none:
 * a linker alone).
 */
export const UNIT_POSITIONS: readonly Position[] = ["afterVerb", "afterFreeWord", "clauseStart", "listFirst", "listLast", "afterListJoin", "sentenceStart"];
/**
 * The partner scopes the parser has a site for (`enforceScope`); a row whose partner names another scope is not run yet.
 */
export const SITED_SCOPES: readonly Scope[] = ["clause"];
/**
 * The scopes the parser counts (`enforceCount`): a row whose `count` names another scope is not run yet. A site hands
 * over the scope's units: an island's own, a unit list's, a list part's items, a sentence's or a clause's. Only the
 * island has a site today; a row over another scope that still names a `predicate` is not counted (its site's code runs it).
 */
export const COUNTED_SCOPES: readonly Scope[] = ["island", "listPart", "unitList", "sentence", "clause"];

type RejectionRow = ConstructionRow & { rejection: RejectionId };

// A set row comes in as its member rows (expand.ts).
const ROWS = new Map<string, ConstructionRow>(expandFiles(GRAMMAR_FILES).flatMap((file) => (file.constructions ?? []).map((row) => [row.id, row] as const)));

// The rows that passed `rejectionRow`'s checks, by id: `ROWS` is keyed by id and never changes during a run, so an id
// names one row; a hit still checks the asked shape, since a string key built per call cost a hot path.
const CHECKED = new Map<string, RejectionRow>();

// The word rules of the grammar files (`wordRules`): the roles a feature goes on.
const WORD_RULES = new Map<string, WordRule>(GRAMMAR_FILES.flatMap((file) => (file.wordRules ?? []).map((rule) => [rule.id, rule] as const)));

/** Whether the word rule `id` lists the role `pos`: a rule no file holds, or one with no roles, is a build error, not a pass. */
export function wordRuleAllows(id: string, pos: Pos | undefined): boolean {
  const roles = WORD_RULES.get(id)?.roles;
  if (!roles) throw new Error(`word rule ${id}: no grammar file holds it with roles`);
  return pos !== undefined && roles.includes(pos);
}

/** The row the grammar files hold under `id` (a set row's member rows by their own ids), or none. */
export const grammarRow = (id: string): ConstructionRow | undefined => ROWS.get(id);

/** The row the parser runs under `id`, with its rejection id: a missing row or rejection is a build error, not a pass. */
function rejectionRow(id: string, shape: ConstructionRow["shape"]): RejectionRow {
  const cached = CHECKED.get(id);
  if (cached && cached.shape === shape) return cached;
  const row = ROWS.get(id);
  if (!row || row.shape !== shape || !row.rejection) throw new Error(`grammar row ${id}: no ${shape} row with a rejection`);
  // A row with a predicate is read through it, so its slots stay what they are there: a description of the word.
  const read = row.predicate ? [] : (row.slots ?? []);
  for (const slot of [...read, ...(row.partner ? [row.partner.slot] : [])]) checkSlot(id, slot);
  CHECKED.set(id, row as RejectionRow);
  return row as RejectionRow;
}

/** The positions a later clause's opening hooks stand at: its clause follows a clause join, a linker, or a stand-in that points to it. */
const OPENING_POSITIONS = ["afterJoin", "afterLinker", "afterStandIn"] as const satisfies readonly Position[];
export type OpeningPosition = (typeof OPENING_POSITIONS)[number];
/** Whether a position is one a later clause opens at ({@link OPENING_POSITIONS}). */
const isOpeningPosition = (at: Position): at is OpeningPosition => (OPENING_POSITIONS as readonly Position[]).includes(at);

/** The row that places a later clause's opening hooks: its `at` names where, its `atOnly` how many and on what condition. */
const OPENING_ROW = "sentence.hookUnit.Hook";

/** How the opening hooks stand at one position: at most `max` in a row (none: no bound), and only where `when` holds. */
export type Opening = { max?: number | undefined; when?: Partner | undefined };
let openings: Map<OpeningPosition, Opening> | undefined;

/**
 * A partner read on the unit right after the word, by its roles only (a noun phrase's level): a required or forbidden
 * adjacent partner after it. Any other field is a build error that names the row.
 */
function checkUnitPartner(id: string, partner: Partner): void {
  const extra = Object.keys(partner).filter((key) => !["side", "need", "adjacent", "slot"].includes(key));
  const slotExtra = Object.keys(partner.slot).filter((key) => key !== "roles" && key !== "bl");
  if (extra.length || slotExtra.length || partner.side !== "after" || !partner.adjacent || partner.need === "optional") {
    throw new Error(`grammar row ${id}: a partner on the next unit is read only as required or forbidden, adjacent, after the word, by its roles and bl`);
  }
}

/** The unit right after a word, as a partner checked by `checkUnitPartner` reads it: its role (a noun phrase's level), and whether it is a `bl-` phrase. */
export type NextUnit = { role?: Pos | undefined; bl?: boolean | undefined };

/** Whether a partner checked by `checkUnitPartner` stands right after the word: `next` is the next unit, or none. */
export function unitPartnerFound(partner: Partner, next: NextUnit | undefined): boolean {
  if (!next) return false;
  if (partner.slot.roles && (next.role === undefined || !partner.slot.roles.includes(next.role))) return false;
  return !partner.slot.bl || Boolean(next.bl);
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
      if (!isOpeningPosition(at)) {
        refuse(`a later clause opens only after a clause join, a linker or a stand-in, not at ${at}`);
        continue;
      }
      const only = row!.atOnly?.[at] ?? {};
      if (Object.keys(only).some((key) => key !== "run" && key !== "when") || Object.keys(only.run ?? {}).some((key) => key !== "max")) {
        refuse(`the parser reads only run.max and when in atOnly.${at}`);
      }
      if (only.when) checkUnitPartner(OPENING_ROW, only.when);
      // Without `run`, the hook stands there once.
      map.set(at, { max: only.run ? only.run.max : 1, when: only.when });
    }
    for (const at of Object.keys(row!.atOnly ?? {})) if (!map.has(at as OpeningPosition)) refuse(`atOnly names ${at}, which its at does not`);
    openings = map;
  }
  return openings.get(position);
}

/**
 * Shape `word`, on a word the site found: with a named predicate, the predicate picks out the word and the parser
 * raises the row's rejection; with none, the row's `slotsList` says how its slots read: `allowed`, they name what the
 * word may be, and the parser raises the rejection when no slot picks it out (the hooks rows); `rejected`, they name
 * the words the row rejects, and the parser raises it when a slot does (the joins rows: `sequenceSeries` lists the
 * five series that take no sequence `-n`). The site decides which words the row is about. `bind` is the binding resolve
 * gave the word, where the site has one: the slots read a role pointer's event vowel and part from it. `detail` is the
 * error's text where it says more than the word (the word to write in its place).
 */
export function enforceWordRow(id: string, word: LexWord, tables: ClassifyTables, bind?: AnaphorBind, detail?: () => string): void {
  runWordRow(rejectionRow(id, "word"), word, tables, bind, detail);
}

/** `enforceWordRow` with one row given whole, not by the grammar files (the tests' rows that no grammar file holds). */
export function readWordRow(row: ConstructionRow, word: LexWord, tables: ClassifyTables, bind?: AnaphorBind): void {
  if (row.shape !== "word" || !row.rejection) throw new Error(`grammar row ${row.id}: no word row with a rejection`);
  for (const slot of row.predicate ? [] : (row.slots ?? [])) checkSlot(row.id, slot);
  runWordRow(row as RejectionRow, word, tables, bind);
}

function runWordRow(row: RejectionRow, word: LexWord, tables: ClassifyTables, bind?: AnaphorBind, detail?: () => string): void {
  const { id } = row;
  if (!row.predicate) {
    if (!row.slots?.length || !row.slotsList) throw new Error(`grammar row ${id}: a word row with no predicate names the word in its slots and says how they read (slotsList)`);
    const picked = row.slots.some((slot) => slotMatches(slot, word, undefined, bind, tables));
    if (picked === (row.slotsList === "rejected")) throw new ConstructionError(row.rejection, detail?.() ?? word.raw);
    return;
  }
  const predicate = PREDICATES[row.predicate];
  if (!predicate) throw new Error(`grammar row ${id}: no registered predicate ${row.predicate}`);
  if (predicate(word, tables)) throw new ConstructionError(row.rejection, detail?.() ?? word.raw);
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
  job?: HookJob | undefined;
  /** The clause word before it. An opening hook has none: it opens its clause. */
  before?: LexWord | undefined;
  /** The word right after it, where the site reads one (a channel's hosted `/b/`, the word after the unpicked marker). */
  after?: LexWord | undefined;
  /** The number word after the hosted `/b/` (`Hosted.amount`), where the site reads one: a partner's `amount` reads it. */
  amount?: LexWord | undefined;
  /** The unit right after it, where the site reads a unit list: whether there is one, and its letter (a noun phrase's level). */
  next?: NextUnit | undefined;
  /** At a unit position, the unit at the position: a slot's `unit` and `hosts` read it, and its other fields its own word (`unitWord`). */
  unit?: Unit | undefined;
  /** At a unit position, the units after it in its unit list, nearest first (none: an empty list): `when`, `skip` and a partner after it read them. */
  later?: readonly Unit[] | undefined;
  /** A partner row's error text, when it is more than the word (the word and its run). */
  detail?: string | undefined;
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
  if (partner.count !== undefined || partner.whenEnding || partner.unlessEnding || partner.skip || partner.agree) {
    refuse("the parser reads a partner after the word with no count, ending condition, skipped roles or agreement");
  }
  if (partner.unlessHosted) refuse("a row that reads the word's hosted jobs is run by enforceHosted");
  for (const pair of partner.except ?? []) for (const slot of [pair.host, pair.partner]) checkSlot(row.id, slot);
  if (partner.amount) checkSlot(row.id, partner.amount);
}

/** What a hosted partner reads beyond the word after the host: the amount after the `/b/` and the stand-in after an offset. */
export type HostedParts = Pick<Placed, "amount">;

/**
 * Whether a partner after the host is there (`Partner.amount`): its slot picks out the word after the host, or that
 * `/b/` is no number and `amount` picks out the number after it, the offset `offsetSign` reads.
 */
function partnerFound({ slot, amount }: Partner, after: LexWord | undefined, hosted: HostedParts, tables?: SlotTables): boolean {
  if (after === undefined) return false;
  if (slotMatches(slot, after, undefined, undefined, tables)) return true;
  if (amount === undefined || after.family.kind === "number" || hosted.amount === undefined) return false;
  return slotMatches(amount, hosted.amount, undefined, undefined, tables);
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
  const found = partnerFound(partner, placed.after, placed, tables);
  // A pair the rule does not hold for: the host and the word after it are one of `except` (`ul` + `barl`).
  const after = placed.after;
  if (after && partner.except?.some((pair) => slotMatches(pair.host, placed.word, placed.job, undefined, tables) && slotMatches(pair.partner, after, undefined, undefined, tables))) return;
  if (partner.need === "required" ? !found : found) throw new ConstructionError(row.rejection, placed.detail ?? writtenBeside(placed.word, placed.after));
}

/** The words a slot of `slots` picks out, the jobs their row gives a `/b/` right after them, and the section that says so. */
type HostedRule = { slots: readonly Slot[]; jobs: readonly HostedJob[]; anchor: string };

let hostedRules: HostedRule[] | undefined;

/**
 * The section that says what a `/b/` after a row's words may hold: where the row sits, when `hostedJob` cites that
 * section; else the first section of the same page it cites (`haram` sits at `#residue`, and `#former-climate` rules
 * its `/b/`); else where the row sits.
 */
function hostedAnchor(row: ConstructionRow): string {
  const site = rowSite(row);
  invariant(site, `grammar row ${row.id}: hosted on a row that sits nowhere`);
  const cited = citesOf(rejectionRow("hostedJob", "partner").cite).map((cite) => cite.anchor);
  const page = site.slice(0, site.indexOf("#") + 1);
  return cited.includes(site) ? site : (cited.find((anchor) => anchor.startsWith(page)) ?? site);
}

/** The rows' `hosted` jobs: a row's words by its slots, or by each `when`; the row of the words with none of their own (no slots) last. */
function rulesOfHosted(): HostedRule[] {
  if (hostedRules) return hostedRules;
  const rows = [...ROWS.values()].filter((row) => row.hosted);
  hostedRules = [...rows.filter((row) => row.slots), ...rows.filter((row) => !row.slots)].flatMap((row) => {
    const anchor = hostedAnchor(row);
    const byKind = row.hosted!.flatMap((entry) => (typeof entry === "string" ? [] : [{ slots: [entry.when], jobs: entry.jobs, anchor: entry.anchor ?? anchor }]));
    const rules = byKind.length ? byKind : [{ slots: row.slots!, jobs: row.hosted as HostedJob[], anchor }];
    for (const slot of rules.flatMap((rule) => rule.slots)) checkSlot(row.id, slot);
    return rules;
  });
  return hostedRules;
}

/** What the word's own row, or its family's, says of a `/b/` right after a word the row `hostedJob` rules. */
function hostedRuleOf(word: LexWord, tables: ClassifyTables): HostedRule {
  const rule = rulesOfHosted().find(({ slots }) => slots.some((slot) => slotMatches(slot, word, undefined, undefined, tables)));
  invariant(rule, `${word.raw}: no grammar row states the jobs of its /b/ (hosted)`);
  return rule;
}

/** The jobs a word the row `hostedJob` rules has for a `/b/` right after it, from its own row or its family's. */
export function hostedJobsOf(word: LexWord, tables: ClassifyTables): readonly HostedJob[] {
  return hostedRuleOf(word, tables).jobs;
}

type HostedKind = keyof typeof HOSTED_KINDS;

/** What kind of `/b/` a word hosts: the first of `HOSTED_KINDS` whose slot picks it out, alone or with the amount after it. */
function hostedKindOf(bound: LexWord, amount: LexWord | undefined, tables: ClassifyTables): HostedKind {
  const matches = (slot: Slot, word: LexWord): boolean => slotMatches(slot, word, undefined, undefined, tables);
  const found = (Object.entries(HOSTED_KINDS) as [HostedKind, HostedKindEntry][]).find(([kind, { slot, amountOn }]) => {
    if (kind !== "count" && matches(slot, bound)) return true;
    return amountOn !== undefined && amount !== undefined && bound.family.kind !== "number" && matches(amountOn, bound) && matches(slot, amount);
  });
  invariant(found, `${bound.raw}: no kind of /b/`);
  return found[0];
}

/**
 * The row `hostedJob`: a `/b/` right after a word its slots pick out (a `/th/` or `/h/` word, and a landmark lateral on
 * `/ɡ/`) is of a kind a job of that word takes, or the sentence fails, and the message names the kind and the word's
 * jobs, and links the word's own section. A word no slot picks out passes, and a forward stand-in is `standInHost`'s to rule.
 */
export function enforceHosted(placed: Placed, tables: ClassifyTables): void {
  const { word, after, amount } = placed;
  if (!after || isStandIn(after)) return;
  if (!rejectionRow("hostedJob", "partner").slots!.some((slot) => slotMatches(slot, word, undefined, undefined, tables))) return;
  const { jobs, anchor } = hostedRuleOf(word, tables);
  const kind = hostedKindOf(after, amount, tables);
  const { thing, english }: HostedKindEntry = HOSTED_KINDS[kind];
  if (jobs.some((job) => (JOB_KINDS[job] as HostedJobEntry).kinds.some((taken) => (taken === "thing" ? thing : taken === kind)))) return;
  const takes = jobs.length ? `takes ${jobs.map((job) => JOB_KINDS[job].english).join(" or ")}, and nothing else` : "takes nothing there";
  // *Every two days* is a rate, which the divider says (number-roles.md#number-as-adverb-by-marker).
  const divider = kind === "offset" && word.reading === "restrictor" && after.family.kind !== "number" && amount ? dividerFor(amount, tables.inventory) : undefined;
  const instead = divider ? `; how often is a divider before the unit: ${divider} ${after.raw}` : "";
  throw new ConstructionError("hostedJob", `${placed.detail ?? writtenBeside(word, after)} (${english} in /b/; ${word.raw} ${takes}${instead})`, anchor);
}

/** The row fields `partnerHolds` reads or lets pass: its slots and partner, and what only documents the row. */
const HOLDS_FIELDS = new Set(["id", "shape", "slots", "partner", "status", "cite", "agentText", "accept", "reject", "same", "differ", "memberId"]);

const heldRows = new Map<string, ConstructionRow>();

/**
 * Whether a partner row with no rejection holds for a word and the word right after it, with no error raised: a slot
 * picks out the word, and its partner, adjacent after it, is there (`required`) or is not (`forbidden`). The site acts
 * on the answer (`token.hookHosting`: mark-context.ts retypes the hook). A partner's `amount` reads what the site
 * hands over in `hosted` (none: no amount), and the slots read sets in the inventory of `tables`. Read when first
 * asked, never at load, since mark-context.ts and this file meet in an import cycle. Any other field is a build error
 * that names the row.
 */
export function partnerHolds(id: string, word: LexWord, after: LexWord | undefined, tables: SlotTables, hosted: HostedParts = {}): boolean {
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
    if (partner.count !== undefined || partner.whenEnding || partner.unlessEnding || partner.skip || partner.agree || partner.except) {
      refuse("the parser tests a partner after the word with no count, ending condition, skipped roles, agreement or except");
    }
    for (const slot of [...found.slots, partner.slot, ...(partner.amount ? [partner.amount] : [])]) checkSlot(id, slot);
    row = found;
    heldRows.set(id, row);
  }
  if (!row.slots!.some((slot) => slotMatches(slot, word, undefined, undefined, tables))) return false;
  const found = partnerFound(row.partner!, after, hosted, tables);
  return row.partner!.need === "required" ? found : !found;
}

/** What the dispatcher reads of a row's `atOnly` at one position: a condition (`when`), and the units it passes over (`skip`). */
type PlacedOnly = Pick<AtPosition, "when" | "skip">;

/** A row the dispatcher runs, with its predicate looked up, and its `atOnly` at each position that gives one. */
type PlacedRow = { row: RejectionRow; predicate?: WordPredicate | undefined; only?: Partial<Record<Position, PlacedOnly>> | undefined };

/**
 * A row's `atOnly` as the dispatcher by position reads it, at a sited position of its `at`: a `when`, required or
 * forbidden, by its slot, read on the word before (adjacent, `Placed.before`) as `openingAt` reads the unit after an
 * opening hook, or at a unit position on the units after the row's unit (`Placed.later`: the next one when adjacent,
 * any when not); and at a unit position a `skip`, the units passed over. `run`, and a position the row's `at` lacks
 * or the parser has no site for, are build errors.
 */
function placedOnly(row: RejectionRow, refuse: (what: string) => never): Partial<Record<Position, PlacedOnly>> | undefined {
  if (!row.atOnly) return undefined;
  const read: Partial<Record<Position, PlacedOnly>> = {};
  for (const [at, only] of Object.entries(row.atOnly) as [Position, AtPosition | undefined][]) {
    if (!row.at?.includes(at)) refuse(`atOnly names ${at}, which its at does not`);
    if (!SITED_POSITIONS.includes(at)) refuse(`the parser reads atOnly only at a sited position, not at ${at}`);
    const unitSite = UNIT_POSITIONS.includes(at);
    if (Object.keys(only ?? {}).some((key) => key !== "when" && key !== "skip") || !(only?.when || only?.skip)) refuse(`the parser reads only when and skip in atOnly.${at}`);
    if (only!.skip && !unitSite) refuse(`atOnly.${at}.skip passes over units, read at a unit position only`);
    for (const slot of only!.skip ?? []) checkSlot(row.id, slot);
    const partner = only!.when;
    if (partner) {
      const extra = Object.keys(partner).filter((key) => !["side", "need", "adjacent", "slot"].includes(key));
      const before = partner.side === "before" && partner.adjacent;
      const later = partner.side === "after" && unitSite;
      if (extra.length || !(before || later) || partner.need === "optional") {
        refuse(`atOnly.${at}.when is read on the word before (adjacent) or, at a unit position, on a later unit: required or forbidden, by its slot`);
      }
      checkSlot(row.id, partner.slot);
    }
    const skip = only?.skip;
    read[at] = { ...(partner && { when: partner }), ...(skip && { skip }) };
  }
  return read;
}

/** A row as the dispatcher runs it: every field it uses is one the parser reads, or a build error names the row. */
function placedRow(row: RejectionRow, by: "position" | "scope"): PlacedRow {
  const refuse = (what: string): never => {
    throw new Error(`grammar row ${row.id}: ${what}`);
  };
  if (row.shape !== "placement" && row.shape !== "partner") refuse(`the parser runs a placement or partner row by ${by}, not shape ${row.shape}`);
  if (row.notAt || row.count) refuse("the parser does not read notAt or count yet");
  if (row.atOnly && by === "scope") refuse("over a scope the parser does not read atOnly");
  const only = by === "position" ? placedOnly(row, refuse) : undefined;
  const predicate = row.predicate ? PREDICATES[row.predicate] : undefined;
  if (row.predicate && !predicate) refuse(`no registered predicate ${row.predicate}`);
  for (const slot of [...(row.slots ?? []), ...(row.partner ? [row.partner.slot] : [])]) checkSlot(row.id, slot);
  const partner = row.partner;
  if (row.shape === "partner" && !partner) refuse("a partner row with no partner");
  if (partner && (partner.count !== undefined || partner.whenEnding || partner.unlessEnding || partner.skip || partner.except || partner.agree || partner.amount)) {
    refuse("the parser reads a partner with no count, ending condition, skipped roles, exception, agreement or amount");
  }
  // At a position the sites give the word before, and at a unit position the units after; over a scope the partner is any other word of it.
  const unitSites = (row.at ?? []).filter((at) => SITED_POSITIONS.includes(at)).every((at) => UNIT_POSITIONS.includes(at));
  if (partner && by === "position" && !((partner.adjacent && partner.side === "before") || (partner.side === "after" && unitSites))) {
    refuse("at a position the parser reads an adjacent partner before the word, or at a unit position a partner after it");
  }
  if (partner && by === "scope" && !(!partner.adjacent && partner.need === "forbidden" && partner.side === "both")) {
    refuse("over a scope the parser reads a partner only as forbidden, on both sides, not adjacent");
  }
  return { row, predicate, only };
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
    // A row at a unit position that still names a predicate is its site's code, not run by position.
    if (positions.length && !(row.predicate && positions.some((position) => UNIT_POSITIONS.includes(position)))) {
      const placed = placedRow(row as RejectionRow, "position");
      for (const position of positions) at.set(position, [...(at.get(position) ?? []), placed]);
    }
    const reads = row.at === undefined ? row.partner?.scope : undefined;
    if (reads !== undefined && SITED_SCOPES.includes(reads)) scope.set(reads, [...(scope.get(reads) ?? []), placedRow(row as RejectionRow, "scope")]);
  }
  return (placedRows = { at, scope });
}

/**
 * Whether the row is about this word: its predicate holds, and one of its slots picks the word out (a partner row with
 * no slot is about any word). Where the site hands over a unit, the slots read the unit (`unitMatches`).
 */
function picks({ row, predicate }: PlacedRow, word: LexWord, job: HookJob | undefined, tables: ClassifyTables, unit?: Unit): boolean {
  if (predicate && !predicate(word, tables)) return false;
  const slots = row.slots ?? [];
  if (!slots.length) return row.shape === "partner" || predicate !== undefined;
  return slots.some((slot) => (unit ? unitMatches(slot, unit, tables) : slotMatches(slot, word, job, undefined, tables)));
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

const siteRows = new Map<string, PlacedRow>();

/**
 * Runs a placement row (by id) with no `at` on the word its site found, where the site raised it before the row:
 * the row rejects the word when a slot picks it out (`genitiveHost` on a stray `om`). A position, a count or a
 * partner is a build error that names the row: such a row runs where its fields say.
 */
export function enforcePlacementRow(id: string, placed: Placed, tables: ClassifyTables): void {
  let entry = siteRows.get(id);
  if (!entry) {
    const row = rejectionRow(id, "placement");
    if (row.at || row.notAt || row.atOnly || row.count || row.partner) throw new Error(`grammar row ${id}: a placement row its site runs has no at, notAt, atOnly, count or partner`);
    if (row.predicate && !PREDICATES[row.predicate]) throw new Error(`grammar row ${id}: no registered predicate ${row.predicate}`);
    entry = { row, predicate: row.predicate ? PREDICATES[row.predicate] : undefined };
    siteRows.set(id, entry);
  }
  if (picks(entry, placed.word, placed.job, tables)) throw new ConstructionError(entry.row.rejection, placed.detail ?? placed.word.raw);
}

/** Whether a partner test on the word before holds: the word is there and the slot picks it (`required`), or not (`forbidden`). */
function beforeHolds(partner: Partner, before: LexWord | undefined, tables: ClassifyTables): boolean {
  const found = before !== undefined && slotMatches(partner.slot, before, undefined, undefined, tables);
  return partner.need === "required" ? found : partner.need === "forbidden" ? !found : true;
}

/** The units after the row's unit, as a unit site hands them over: a test on a later unit where the site gives none is a build error. */
function laterUnits(row: RejectionRow, position: Position, placed: Placed): readonly Unit[] {
  if (!placed.later) throw new Error(`grammar row ${row.id}: the site at ${position} hands over no later units`);
  return placed.later;
}

/** Whether a partner test on the units after holds: the next unit (`adjacent`) or any later one is there and the slot picks it (`required`), or not (`forbidden`). */
function laterHolds(partner: Partner, later: readonly Unit[], tables: ClassifyTables): boolean {
  const found = (partner.adjacent ? later.slice(0, 1) : later).some((unit) => unitMatches(partner.slot, unit, tables));
  return partner.need === "required" ? found : partner.need === "forbidden" ? !found : true;
}

/**
 * `atOnly[position].skip`: from the position's unit on, the row passes over the units a skip slot picks out and reads
 * the first after them (none: the row does not run). The word before it is the last unit passed over.
 */
function skipUnits(row: RejectionRow, position: Position, placed: Placed, skip: readonly Slot[], tables: ClassifyTables): Placed | undefined {
  let at = placed;
  while (at.unit && skip.some((slot) => unitMatches(slot, at.unit!, tables))) {
    const [next, ...rest] = laterUnits(row, position, at);
    if (!next) return undefined;
    at = { word: unitWord(next) ?? at.word, job: next.kind === "hook" ? next.job : undefined, before: unitWord(at.unit!), unit: next, later: rest };
  }
  return at;
}

function runAt(entry: PlacedRow, position: Position, placed: Placed, tables: ClassifyTables): void {
  const { row } = entry;
  const only = entry.only?.[position];
  const at = only?.skip ? skipUnits(row, position, placed, only.skip, tables) : placed;
  if (!at) return;
  // `atOnly[position].when`: the row runs here only when its test on the word before, or on a later unit, holds.
  const when = only?.when;
  if (when && !(when.side === "after" ? laterHolds(when, laterUnits(row, position, at), tables) : beforeHolds(when, at.before, tables))) return;
  if (!picks(entry, at.word, at.job, tables, at.unit)) return;
  if (row.shape === "placement") throw new ConstructionError(row.rejection, at.word.raw);
  const partner = row.partner!;
  if (partner.need === "optional") return;
  const holds = partner.side === "after" ? laterHolds(partner, laterUnits(row, position, at), tables) : beforeHolds(partner, at.before, tables);
  if (!holds) throw new ConstructionError(row.rejection, at.detail ?? at.word.raw);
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
    const others = words.filter((other) => other !== word && slotMatches(row.partner!.slot, other, undefined, undefined, tables));
    if (others.length) throw new ConstructionError(row.rejection, [word, ...others].map((w) => w.raw).join(" "));
  }
}

/** The phrase role a unit fills: an `np` its level, `verb` a verb phrase, `adjective` a predicate or a `/ɡ/` join; binders (`/h/`, `/th/`) and hooks fill none. */
export function unitRole(unit: Unit): Pos | undefined {
  if (unit.kind === "np") return unit.coord.level;
  if (unit.kind === "vp") return ROLE.verb;
  if (unit.kind === "predicate" || unit.kind === "adjectiveCoord") return ROLE.adjective;
  return undefined;
}

/** The roles a count's error names, as the page spells them (`z + d`). */
const spellRoles = (roles: readonly Pos[]): string => roles.map((role) => memberSpelling("form.roleLetter", role, defaultFormInventory())).join(" + "); // default inventory: the tree's spelling, as the error shows it

/**
 * What a counted scope's error names: the island's edges, and the roles it holds when a distinctRoles count finds more
 * than one; in a clause, the edges of the island of clauses it holds (`islandClauseWhole`), else the row's own detail.
 */
const COUNT_DETAIL: Partial<Record<Scope, (units: readonly Unit[], roles: readonly Pos[]) => string | undefined>> = {
  island: (units, roles) => (units.length === 0 ? "{ }" : roles.length > 1 ? `{ … } (${spellRoles(roles)})` : "{ … }"),
  clause: (units) => (units.some((unit) => unit.kind === "island" && islandClauseGroup(unit.island.units)) || !clauseHasOneIsland(units) ? "{ … }" : undefined),
};

/**
 * A row as the count dispatcher runs it: its `count` alone, over the units its slot picks out (`unitMatches`; `{}`:
 * every unit), whole or by a key, with a bound, and when its `when` slot picks out a unit of the scope. Any other field
 * it would need read, or a scope with no site, is a build error that names the row.
 */
function countedRow(row: RejectionRow): RejectionRow {
  const refuse = (what: string): never => {
    throw new Error(`grammar row ${row.id}: ${what}`);
  };
  const count = row.count!;
  if (!COUNTED_SCOPES.includes(count.scope)) refuse(`the parser counts only over ${COUNTED_SCOPES.join(", ")}, not ${count.scope}`);
  checkSlot(row.id, count.slot);
  if (count.when) checkSlot(row.id, count.when);
  if (count.min === undefined && count.max === undefined) refuse("a count with no min and no max bounds nothing");
  if (row.predicate || row.partner || row.slots?.length || row.at || row.notAt || row.atOnly) {
    refuse("the parser reads a counted row's count alone: no predicate, partner, slots, at, notAt or atOnly");
  }
  return row;
}

let countedRows: Map<Scope, RejectionRow[]> | undefined;

/**
 * The rows with a rejection whose count names a counted scope, by scope, in file order, but for a row that still
 * names a `predicate`: its site's code runs it. Built at the first count.
 */
function rowsByCount(): Map<Scope, RejectionRow[]> {
  if (countedRows) return countedRows;
  const byScope = new Map<Scope, RejectionRow[]>();
  for (const row of ROWS.values()) {
    const scope = row.count?.scope;
    if (!row.rejection || row.predicate || scope === undefined || !COUNTED_SCOPES.includes(scope)) continue;
    byScope.set(scope, [...(byScope.get(scope) ?? []), countedRow(row as RejectionRow)]);
  }
  return (countedRows = byScope);
}

/** The words of a unit in text order (`visitUnit`), as a count's error names it. */
function unitText(unit: Unit): string[] {
  const words: LexWord[] = [];
  const see = (word: LexWord): void => void words.push(word);
  visitUnit(unit, { word: see, join: see });
  return words.sort((a, b) => (a.at ?? Infinity) - (b.at ?? Infinity)).map((word) => word.raw);
}

/** What a count keys a unit by: its phrase role (`unitRole`), or its own word's letter (`unitWord`); a unit with neither is not counted by that key. */
function countKey(key: Count["key"], unit: Unit): string | undefined {
  if (key === "perWordRole") return unitWord(unit)?.pos;
  if (key === "perRole" || key === "distinctRoles") return unitRole(unit);
  return "";
}

/**
 * Counts a scope's units as the row's `count` says, and throws its rejection when the count is below `min` or above
 * `max`. A row with `when` applies only when one of the units is one `when` picks out. Over the units in order, the
 * first unit that takes its key (or the whole count) past `max` raises, naming that key's first unit and it by their
 * first words (`zazozon … zalazun`); below `min`, the unit `when` picked out, else the scope's words. An island names
 * its edges (`COUNT_DETAIL`).
 */
function runCount(row: RejectionRow, scope: Scope, units: readonly Unit[], tables?: SlotTables): void {
  const { slot, min, max, key, when } = row.count!;
  const found = when ? units.find((unit) => unitMatches(when, unit, tables)) : undefined;
  if (when && !found) return;
  const counted = units.filter((unit) => unitMatches(slot, unit, tables));
  const roles = [...new Set(counted.map(unitRole).filter((role) => role !== undefined))];
  const raise = (detail: () => string): never => {
    throw new ConstructionError(row.rejection, COUNT_DETAIL[scope]?.(counted, key === "distinctRoles" ? roles : []) ?? (detail() || row.rejection));
  };
  if (key === "distinctRoles") {
    if ((min !== undefined && roles.length < min) || (max !== undefined && roles.length > max)) raise(() => spellRoles(roles));
    return;
  }
  const byKey = new Map<string, Unit[]>();
  for (const unit of counted) {
    const k = countKey(key, unit);
    if (k === undefined) continue;
    const group = [...(byKey.get(k) ?? []), unit];
    byKey.set(k, group);
    if (max !== undefined && group.length > max) raise(() => `${unitText(group[0]!)[0] ?? ""} … ${unitText(unit)[0] ?? ""}`);
  }
  // Whole, the count is the one group; by a key, each key the scope holds is held to min.
  const groups = key === undefined ? [byKey.get("") ?? []] : [...byKey.values()];
  if (min !== undefined && groups.some((group) => group.length < min)) raise(() => (found ? unitText(found) : units.flatMap(unitText)).join(" "));
}

/**
 * The dispatcher by count: runs, in file order, every row with a rejection whose `count` names `scope`, over the
 * scope's units as the site finds them (an island's own units, top level). A `{}` slot counts every unit, another
 * slot the units it picks out (`unitMatches`); `distinctRoles` counts the distinct phrase roles among them
 * (`unitRole`), `perRole` each role and `perWordRole` each letter of a unit's own word on its own (`runCount`). The
 * slots read sets in the inventory of `tables` (the default spellings with none).
 */
export function enforceCount(scope: Scope, units: readonly Unit[], tables?: SlotTables): void {
  if (!COUNTED_SCOPES.includes(scope)) throw new Error(`enforceCount: the parser does not count over ${scope}`);
  for (const row of rowsByCount().get(scope) ?? []) runCount(row, scope, units, tables);
}

/** `enforceCount` with one row given whole, not by the grammar files (the tests' rows): it runs only when its count names `scope`. */
export function readCountRow(row: ConstructionRow, scope: Scope, units: readonly Unit[], tables?: SlotTables): void {
  if (!row.rejection || !row.count) throw new Error(`grammar row ${row.id}: no row with a rejection and a count`);
  const counted = countedRow(row as RejectionRow);
  if (counted.count!.scope === scope) runCount(counted, scope, units, tables);
}

/**
 * The rows the parser runs on each hook of a unit list, by id: they name no `at` (no `anywhere` site exists yet), so
 * this list stands in for one. A `placement` row rejects the hook its slots pick out; a `partner` row reads the unit
 * right after it (`checkUnitPartner`).
 */
const UNIT_LIST_HOOK_ROWS = ["hookSameRoleStack", "rangeHookPair", "hookResumeNoun"];
let unitListHookRows: RejectionRow[] | undefined;

/**
 * Runs the unit-list hook rows on a hook the site found; the site gives its job and the unit after it, and the slots
 * read sets in the inventory of `tables` (the default spellings with none).
 */
export function enforceUnitListHook(placed: Placed, tables?: SlotTables): void {
  unitListHookRows ??= UNIT_LIST_HOOK_ROWS.map((id) => {
    const shape = ROWS.get(id)?.shape;
    invariant(shape !== undefined, `no grammar row ${id}`);
    const row = rejectionRow(id, shape);
    if (row.shape !== "placement" && row.shape !== "partner") throw new Error(`grammar row ${id}: a unit-list hook row is a placement or partner row`);
    if (row.predicate || row.at || row.notAt || row.atOnly || row.count) throw new Error(`grammar row ${id}: a unit-list hook row has no predicate, at, notAt, atOnly or count`);
    if (row.shape === "partner") checkUnitPartner(id, row.partner!);
    return row;
  });
  for (const row of unitListHookRows) {
    if (!(row.slots ?? []).some((slot) => slotMatches(slot, placed.word, placed.job, undefined, tables))) continue;
    if (row.shape === "placement") throw new ConstructionError(row.rejection, placed.word.raw);
    const found = unitPartnerFound(row.partner!, placed.next);
    if (row.partner!.need === "required" ? !found : found) throw new ConstructionError(row.rejection, placed.word.raw);
  }
}

/**
 * The words on each side of a word, nearest first, as far as its site reads them (the unit before and the unit after,
 * or the run of word tokens on each side). `afterClauseJoin`: the unit before is a clause join. `sameRole`: the phrases
 * on the two sides play one role, whatever letter the nearest words carry (`zuvayal gelazem ul zazozon`: a noun
 * phrase's last word may be its adjective, or that word's `bl-` partner).
 */
export type Sides = { before: readonly LexWord[]; after: readonly LexWord[]; afterClauseJoin?: boolean; sameRole?: boolean };

/** How the word before and the word after agree (`Partner.agree`). A word with no letter is no partner for `letter`. */
const AGREE: Record<NonNullable<Partner["agree"]>, { has: (word: LexWord) => boolean; same: (a: LexWord, b: LexWord, tables: ClassifyTables) => boolean }> = {
  letter: { has: (word) => !!word.pos, same: (a, b) => a.pos === b.pos },
  // A non-number end pairs with any number (parser.SPAN_ENDPOINT_KIND).
  endpointKind: { has: () => true, same: (a, b) => !mixedSpanEnds(a, b) },
};

/** A rule no partner field holds on a both-sides row, by the row's `predicate`: whether the row runs here. */
export const SIDE_PREDICATES: Record<string, (sides: Sides) => boolean> = {
  // An in-clause hook after a stand-in clause (`xual ul …`) hooks the clause after it (joins.md#clause-joins).
  // Two phrases of one role agree with no look at their nearest words (hooks.md#including-am-al).
  enforceSameRole: (sides) => !sides.afterClauseJoin && !sides.sameRole,
};

const sidesRows = new Map<string, RejectionRow>();

/**
 * A both-sides row as the parser reads it: an adjacent partner on each side that agree, passing over the `skip` roles;
 * any other field is a build error.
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
  if (partner.count !== undefined || partner.whenEnding || partner.unlessEnding || partner.except || partner.amount || (partner.scope !== undefined && partner.scope !== "unitList")) {
    refuse("the parser reads a both-sides partner with no count, ending condition, exception or amount, in its unit list");
  }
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
 * partner's `skip` roles, must be there (`required`) and agree (`agree`); an
 * `optional` partner is checked only when both are there. The error names the span: the nearest word on each side
 * that is there, around the word (`zazozon oer wemem`; `zazozon oer` with nothing after).
 */
export function enforceSidesRow(id: string, placed: Placed, sides: Sides, tables: ClassifyTables): void {
  runSidesRow(sidesRow(id), placed, sides, tables);
}

/** `enforceSidesRow` on a row given whole, not by id (the tests' rows that no grammar file holds). */
export function readSidesRow(row: ConstructionRow, placed: Placed, sides: Sides, tables: ClassifyTables): void {
  if (row.shape !== "partner" || !row.partner || !row.rejection) throw new Error(`grammar row ${row.id}: no partner row with a rejection`);
  checkSlot(row.id, row.partner.slot);
  checkSidesRow(row as RejectionRow);
  runSidesRow(row as RejectionRow, placed, sides, tables);
}

function runSidesRow(row: RejectionRow, placed: Placed, sides: Sides, tables: ClassifyTables): void {
  if (!(row.slots ?? []).some((slot) => slotMatches(slot, placed.word, placed.job, undefined, tables))) return;
  if (row.predicate && !SIDE_PREDICATES[row.predicate]!(sides)) return;
  const partner = row.partner!;
  const agree = AGREE[partner.agree!];
  const nearest = (words: readonly LexWord[]) => words.find((w) => !(w.pos !== undefined && partner.skip?.includes(w.pos)));
  const fits = (word: LexWord | undefined) => (word && agree.has(word) && slotMatches(partner.slot, word, undefined, undefined, tables) ? word : undefined);
  const nearBefore = nearest(sides.before);
  const nearAfter = nearest(sides.after);
  const before = fits(nearBefore);
  const after = fits(nearAfter);
  if (before && after && agree.same(before, after, tables)) return;
  if ((!before || !after) && partner.need !== "required") return;
  // The error names the span the row compared: the word on each side that is there, and the word between them.
  throw new ConstructionError(row.rejection, [nearBefore?.raw, placed.word.raw, nearAfter?.raw].filter((raw) => raw !== undefined).join(" "));
}

/** A rule a row names as `predicate` over a scope's units: a test no count or slot field can state, kept as code under the row's id. */
type UnitsPredicate = (units: readonly Unit[]) => boolean;

/**
 * Some unit, at any depth, is a binder: an `/h/` word or a join (a clause join, a `/ɡ/` join, a joined `/v/` or noun
 * part, or an island inside a noun part that has one). No field says *at any depth* or names a binder.
 */
export function islandHasBinder(units: readonly Unit[]): boolean {
  return units.some((unit) => {
    if (unit.kind === ROLE.adverb || unit.kind === "clauseCoord") return true;
    if (unit.kind === "island") return islandHasBinder(unit.island.units);
    if (unit.kind === "vp") return unit.coord.parts.some((p) => p.join);
    if (unit.kind === "predicate") return unit.adj.word.family.kind === "joinMarker";
    if (unit.kind === "adjectiveCoord") return true;
    if (unit.kind !== "np") return false;
    return unit.coord.parts.some((p) => p.join || p.items.some((item) => item.kind === "island" && islandHasBinder(item.island.units)));
  });
}

/** A clause group's clauses, in order. */
function groupClauses(coord: ClauseCoord): Clause[] {
  return [coord.first, ...coord.links.map((link) => link.clause)].filter((clause): clause is Clause => clause !== undefined);
}

/** The clause holds a clause-group island only as its one unit: the island is the whole clause. */
export function islandGroupIsWholeClause(units: readonly Unit[]): boolean {
  return units.length === 1 || !units.some((unit) => unit.kind === "island" && islandClauseGroup(unit.island.units));
}

/** No clause of an island's clause group opens a stand-in's dependent, which would end at the brace. */
export function islandGroupHasNoDependent(units: readonly Unit[]): boolean {
  const group = islandClauseGroup(units);
  return !group || groupClauses(group).every((clause) => !clause.dependent);
}

/** No clause of an island's clause group holds an island of its own. */
export function islandGroupHasNoIsland(units: readonly Unit[]): boolean {
  const group = islandClauseGroup(units);
  if (!group) return true;
  let nested = false;
  for (const clause of groupClauses(group)) {
    visitClause(clause, {
      enter: (node) => {
        if (node.kind === "island") nested = true;
      },
    });
  }
  return !nested;
}

/**
 * A clause's own units hold at most one island, at any depth (scope-islands.md#scope-islands). A clause inside them (a
 * clause of an island's group) counts its own.
 */
export function clauseHasOneIsland(units: readonly Unit[]): boolean {
  let islands = 0;
  for (const unit of units) {
    visitUnit(unit, {
      enter: (node) => {
        if (node.kind === "clause") return SKIP;
        if (node.kind === "island") islands += 1;
        return undefined;
      },
    });
  }
  return islands <= 1;
}

/** The named predicates over a scope's units, by the id a row's `predicate` gives: each says what the scope needs. */
const UNITS_PREDICATES: Record<string, UnitsPredicate> = {
  // An island needs a binder inside it (scope-islands.md#scope-islands).
  islandHasBinder,
  // An island that holds a clause group is a whole clause, closes no dependent and holds no island (scope-islands.md#clause-groups).
  islandGroupIsWholeClause,
  islandGroupHasNoDependent,
  islandGroupHasNoIsland,
  // A clause has at most one island (scope-islands.md#scope-islands).
  clauseHasOneIsland,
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
