/**
 * Words read by job (grammar-tables.md#code-table): a word of a set of the code table (`CODE_TABLE`, code-table.ts) is
 * found by its spelling in the given inventory and read as its *code*, which names its job, so a trade that respells
 * it changes no reading. `readCode` reads a code, and `spellCode` writes one as an inventory spells it, each
 * from its set's row.
 */
import { invariant } from "../assert.js";
import { codeOfJob, codesByJob, codeText, defaultSpelling, type FormInventory, formOfJob, heldSpelling, holdsCodes, jobOfCodeIn, jobOfFormIn, jobOfText } from "../forms/inventory.js";
import { asCode, asSpelling, type Code, type Spelling } from "../forms/spelling.js";
import { endingOfText } from "./ending-jobs.js";
import type { SetName } from "../grammar/sets.generated.js";
import { CODE_TABLE, type CodePart, type CodeSetName, type CodeSetRow } from "./code-table.js";
import type { Series } from "./series-jobs.js";
import { isPartsSet, jobOfParts, partsOf, type SeriesParts } from "./series-parts.js";
import type { Ending, Pos } from "./types.js";

/** One set of the code table, or several tried in order. */
export type CodeSets = CodeSetName | readonly CodeSetName[];

/**
 * Where a word is read or written: its role letter, which a row's `after` must hold; and the overlay rows keyed by
 * `overlayKey`, which a `sense` member must have a row in on that letter.
 */
export type CodeSite = { readonly pos?: Pos; readonly overlays?: ReadonlyMap<string, unknown> };

const setsOf = (sets: CodeSets): readonly CodeSetName[] => (typeof sets === "string" ? [sets] : (sets as readonly CodeSetName[]));

/** Each table's rows by set, built once per table. */
const rowsBySet = new WeakMap<readonly CodeSetRow[], ReadonlyMap<string, CodeSetRow>>();

/** The row of `set`; an error for a set the table does not hold. */
export function codeRow(set: string, table: readonly CodeSetRow[] = CODE_TABLE): CodeSetRow {
  let rows = rowsBySet.get(table);
  if (!rows) rowsBySet.set(table, (rows = new Map(table.map((row) => [row.set, row]))));
  const row = rows.get(set);
  invariant(row, () => `the code table holds no set ${set}`);
  return row;
}

/** The sets of a part that spell their members themselves (no `same`), in the table's order: those a code is read and spelled through. */
export function codeSets(part: CodePart, table: readonly CodeSetRow[] = CODE_TABLE): CodeSetName[] {
  return table.filter((row) => row.part === part && row.same === undefined).map((row) => row.set);
}

/** Whether a row applies on a word at `at`: its role letter is one the row's `after` holds, when both are given. */
const placedAt = (row: CodeSetRow, at: CodeSite | undefined): boolean => row.after === undefined || at?.pos === undefined || row.after.includes(at.pos);

/** Whether the inventory and the code inventory both hold the set. */
const holds = (inventory: FormInventory, set: string): boolean => Object.hasOwn(inventory.sets, set) && holdsCodes(set);

/** The set and job of a spelling in `inventory`, in the first of `sets` that holds it; undefined when none does. */
export function formJob(sets: CodeSets, form: Spelling, inventory: FormInventory): { set: CodeSetName; job: string } | undefined {
  for (const set of setsOf(sets)) {
    if (!Object.hasOwn(inventory.sets, set)) continue;
    const job = jobOfFormIn(inventory, set, form);
    if (job !== undefined) return { set, job };
  }
  return undefined;
}

/** The set and job a code names, in the first of `sets` that holds it. */
export function codeJob(sets: CodeSets, code: Code): { set: CodeSetName; job: string } | undefined {
  for (const set of setsOf(sets)) {
    const job = holdsCodes(set) ? jobOfCodeIn(set, code) : undefined;
    if (job !== undefined) return { set, job };
  }
  return undefined;
}

/**
 * The code of a word part `form` in `inventory`: that of its job in the first of `sets` that holds it
 * at `at`; undefined when none does. `form` is the part as its set holds a member (`heldSpelling` for a `sense` or
 * `rootEnding` set).
 */
export function readCode(sets: CodeSets, form: Spelling, inventory: FormInventory, at?: CodeSite, table: readonly CodeSetRow[] = CODE_TABLE): Code | undefined {
  for (const set of setsOf(sets)) {
    const row = codeRow(set, table);
    if (!placedAt(row, at) || !holds(inventory, set)) continue;
    const job = jobOfFormIn(inventory, set, form);
    if (job !== undefined) return codeOfJob(set, job);
  }
  return undefined;
}

/**
 * The member of the first of `sets` whose job's code is `code`, as `inventory` spells it and its set holds it (a
 * `sense` or `rootEnding` member with its ending as a code), and its set; undefined when none holds it at `at`. A
 * `sense` member read with the overlay rows must have a row on the site's letter, one that respells the code first.
 */
export function codeMember(sets: CodeSets, code: Code, inventory: FormInventory, at?: CodeSite, table: readonly CodeSetRow[] = CODE_TABLE): { set: CodeSetName; member: Spelling } | undefined {
  let same: { set: CodeSetName; member: Spelling } | undefined;
  for (const set of setsOf(sets)) {
    const row = codeRow(set, table);
    if (!placedAt(row, at) || !holds(inventory, set)) continue;
    const job = jobOfCodeIn(set, code);
    if (job === undefined) continue;
    const member = formOfJob(inventory, set, job);
    if (row.part !== "sense" || !at?.overlays) return { set, member };
    if (at.pos === undefined || !at.overlays.has(overlayKey(at.pos, member))) continue;
    if (member !== defaultSpelling(code)) return { set, member };
    same ??= { set, member };
  }
  return same;
}

/**
 * How `inventory` writes the word part whose code is `code`, in the first of `sets` that holds it at `at`: its member,
 * a `sense` or `rootEnding` member with its ending written as the inventory spells it. A code none holds is written by
 * its parts: a `seriesEnding` code as its series and ending spelled, a `sense` or `rootEnding` code with its ending
 * spelled, any other as it is.
 */
export function spellCode(sets: CodeSets, code: Code, inventory: FormInventory, at?: CodeSite, table: readonly CodeSetRow[] = CODE_TABLE): Spelling {
  const found = codeMember(sets, code, inventory, at, table);
  const part = codeRow(found?.set ?? setsOf(sets)[0]!, table).part;
  if (found) return part === "sense" || part === "rootEnding" ? endingWritten(found.member, inventory, table) : found.member;
  if (part === "seriesEnding") return partsSpelled(code, inventory, table);
  return part === "sense" || part === "rootEnding" ? endingWritten(defaultSpelling(code), inventory, table) : defaultSpelling(code);
}

/** A series and ending code (`ual`), its series and its ending spelled as `inventory` spells them. */
function partsSpelled(code: Code, inventory: FormInventory, table: readonly CodeSetRow[]): Spelling {
  const split = /^([aeiou]*)(.*)$/.exec(codeText(code))!;
  const [series, ending] = [spellCode(codeSets("series", table), asCode(split[1]!), inventory, undefined, table), spellCode(codeSets("ending", table), asCode(split[2]!), inventory, undefined, table)];
  return asSpelling(`${series}${ending}`);
}

/** A member as its set holds it (`heldSpelling`: `uwen`, `ubom`), its ending written as `inventory` spells it. */
function endingWritten(form: Spelling, inventory: FormInventory, table: readonly CodeSetRow[]): Spelling {
  const split = /^(.*[aeiou])([lmnr])(x?)$/.exec(form);
  invariant(split, () => `a pronoun or overlay sense form is a stem, a one-letter ending and an optional -x: ${form}`);
  return asSpelling(`${split[1]!}${spellCode(codeSets("ending", table), asCode(split[2]!), inventory, undefined, table)}${split[3]!}`);
}

/** The set and job of an act word's spelling in `inventory` (the `word` sets of the code table); undefined for any other. */
export function actWordJob(form: Spelling, inventory: FormInventory): { set: CodeSetName; job: string } | undefined {
  return formJob(codeSets("word"), form, inventory);
}

/**
 * The series and ending of a whole-spelled word (series-parts.ts: an act word, a bare restrictor) that the first of
 * `sets` holding `form` at `at` names by its job, `form` spelled as `inventory` spells the set; undefined when none
 * holds it. The parts come from the job, never from the letters, so a trade of the series or the endings, which leaves
 * the set's spellings as they are, leaves the word's parts as they are.
 */
export function wholeWordParts(sets: CodeSets, form: Spelling, inventory: FormInventory, at?: CodeSite, table: readonly CodeSetRow[] = CODE_TABLE): SeriesParts | undefined {
  for (const set of setsOf(sets)) {
    if (!placedAt(codeRow(set, table), at) || !holds(inventory, set)) continue;
    const job = jobOfFormIn(inventory, set, form);
    if (job === undefined) continue;
    invariant(isPartsSet(set), () => `${set} is no set of whole-spelled series and endings (series-parts.ts)`);
    const parts = partsOf(set, job);
    invariant(parts, () => `series-parts.ts names no parts for ${set}.${job}`);
    return parts;
  }
  return undefined;
}

/** The set and job of the act word whose parts are `series` and `ending` (series-parts.ts); undefined for parts no act word has. */
export function actPartsJob(series: Series, ending: Ending): { set: CodeSetName; job: string } | undefined {
  return jobOfParts(codeSets("word").filter(isPartsSet), series, ending);
}

/** The code of the act word whose parts are `series` and `ending`; undefined for parts no act word has. */
export function actPartsCode(series: Series, ending: Ending): Code | undefined {
  const found = actPartsJob(series, ending);
  return found && codeOfJob(found.set, found.job);
}

/** The overlay set of an overlay row's kind (`join_relation` is `overlay.joinRelation`). */
export function overlaySetOf(kind: string): SetName {
  return `overlay.${kind.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase())}` as SetName;
}

/** An overlay row's `pos` that names no role: a same-role row (`cite`), a `gl-` or a `bl-` word. */
export type NonRolePos = "cite" | "gl" | "bl";

/** What an overlay row sits on: a role by job, or a `NonRolePos`. */
export type OverlayRole = Pos | NonRolePos;

/** The key of an overlay row in `ClassifyTables.overlays`: its role (by job, or its `NonRolePos`) and sense form. */
export function overlayKey(pos: OverlayRole, senseForm: Spelling): string {
  return `${pos}\0${senseForm}`;
}

/**
 * The key of the `/th/` overlay row a compound's host names (`theyom` in `theyomazozor`): the host's stem, and its own
 * grade letter, which a holder's host keeps as its ending's code (`seamHosts`, classify.ts).
 */
export function hostKey(stem: string, grade: string | undefined): string {
  return overlayKey("stance", heldSpelling(stem, grade === undefined ? undefined : asCode(grade)));
}

/**
 * The codes of every hook a hooked join can be written with: each member of the `hook` sets that the tree spells on
 * **-l**, **-m** or **-r** (`HookedJoinHook`, word.peggy), in the sets' order.
 */
export function hookedJoinHookCodes(): Code[] {
  const codes = codeSets("hook").flatMap((set) => Object.values(codesByJob(set)));
  return [...new Set(codes.filter((code) => /[lmr]$/.test(codeText(code))))];
}

/** The code of the member that the tree's own data or a reading writes as `text` (`codeText`), in the first of `sets` that holds it; undefined when none does. */
export function codeOfText(sets: CodeSets, text: string): Code | undefined {
  for (const set of setsOf(sets)) {
    const job = holdsCodes(set) ? jobOfText(set, text) : undefined;
    if (job !== undefined) return codeOfJob(set, job);
  }
  return undefined;
}

/** A `sense` member's stem, as text, and its ending, by its job (`overlay.clauseHinge` *iff*): what the reader gives a word of it as its root and its ending. */
export function senseParts(set: CodeSetName, job: string): { stem: string; ending: Ending } {
  const split = /^(.*[aeiou])([lmnr])$/.exec(codeText(codeOfJob(set, job)));
  invariant(split, () => `an overlay's sense form is a stem and a one-letter ending: ${set} ${job}`);
  return { stem: split[1]!, ending: endingOfText(split[2]!) };
}
