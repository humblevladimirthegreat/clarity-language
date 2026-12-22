/**
 * Words read by job (grammar-tables.md#code-table): a word of a set of the code table (`CODE_TABLE`, code-table.ts) is
 * found by its spelling in the given inventory, and its letters are read as the default inventory spells its job. The
 * grammar rows and the reader's frames name such a word by those default letters (its *code*), so a trade that
 * respells it changes no reading. `readCode` reads a code, and `spellCode` writes one as an inventory spells it, each
 * from its set's row.
 */
import { invariant } from "../assert.js";
import { defaultFormInventory, type FormInventory, formOfJob, jobOfFormIn, membersByJob, perInventory } from "../forms/inventory.js";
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

/** Whether the inventory and the default both hold the set. */
const holds = (inventory: FormInventory, set: string): boolean => Object.hasOwn(inventory.sets, set) && Object.hasOwn(defaultFormInventory().sets, set);

/** The set and job of a spelling in `inventory`, in the first of `sets` that holds it; undefined when none does. */
export function formJob(sets: CodeSets, form: string, inventory: FormInventory): { set: CodeSetName; job: string } | undefined {
  for (const set of setsOf(sets)) {
    if (!Object.hasOwn(inventory.sets, set)) continue;
    const job = jobOfFormIn(inventory, set, form);
    if (job !== undefined) return { set, job };
  }
  return undefined;
}

/** The set and job a code names (its spelling in the default inventory), in the first of `sets` that holds it. */
export function codeJob(sets: CodeSets, code: string): { set: CodeSetName; job: string } | undefined {
  return formJob(sets, code, defaultFormInventory());
}

/**
 * The code of a word part `form` in `inventory`: the default spelling of its job, in the first of `sets` that holds it
 * at `at`; undefined when none does. `form` is the part as the word parser gives it, whose series and ending are
 * already codes, so a `seriesEnding` set, which holds its members as written, is looked up with them spelled.
 */
export function readCode(sets: CodeSets, form: string, inventory: FormInventory, at?: CodeSite, table: readonly CodeSetRow[] = CODE_TABLE): string | undefined {
  for (const set of setsOf(sets)) {
    const row = codeRow(set, table);
    if (!placedAt(row, at) || !holds(inventory, set)) continue;
    const job = jobOfFormIn(inventory, set, row.part === "seriesEnding" ? partsSpelled(form, inventory, table) : form);
    if (job !== undefined) return formOfJob(defaultFormInventory(), set, job);
  }
  return undefined;
}

/**
 * The member of the first of `sets` whose job's code is `code`, as `inventory` spells it and its set holds it (a
 * `sense` or `rootEnding` member with its ending as a code), and its set; undefined when none holds it at `at`. A
 * `sense` member read with the overlay rows must have a row on the site's letter, one that respells the code first.
 */
export function codeMember(sets: CodeSets, code: string, inventory: FormInventory, at?: CodeSite, table: readonly CodeSetRow[] = CODE_TABLE): { set: CodeSetName; member: string } | undefined {
  let same: { set: CodeSetName; member: string } | undefined;
  for (const set of setsOf(sets)) {
    const row = codeRow(set, table);
    if (!placedAt(row, at) || !holds(inventory, set)) continue;
    const job = jobOfFormIn(defaultFormInventory(), set, code);
    if (job === undefined) continue;
    const member = formOfJob(inventory, set, job);
    if (row.part !== "sense" || !at?.overlays) return { set, member };
    if (at.pos === undefined || !at.overlays.has(overlayKey(at.pos, member))) continue;
    if (member !== code) return { set, member };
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
export function spellCode(sets: CodeSets, code: string, inventory: FormInventory, at?: CodeSite, table: readonly CodeSetRow[] = CODE_TABLE): string {
  const found = codeMember(sets, code, inventory, at, table);
  const part = codeRow(found?.set ?? setsOf(sets)[0]!, table).part;
  if (found) return part === "sense" || part === "rootEnding" ? endingWritten(found.member, inventory, table) : found.member;
  if (part === "seriesEnding") return partsSpelled(code, inventory, table);
  return part === "sense" || part === "rootEnding" ? endingWritten(code, inventory, table) : code;
}

/**
 * How `inventory` writes the role letter whose code is `pos` (`z`, `th`), by the `roleLetter` row: the first letter of a
 * word the realizer or the glosser builds for the word parser to read. An error for a code no role letter has.
 */
export function spellRole(pos: string, inventory: FormInventory): string {
  const found = codeMember(codeSets("roleLetter"), pos, inventory);
  invariant(found, () => `no role letter has the code ${pos}`);
  return found.member;
}

/**
 * A word's front as `inventory` writes it, from its code: a role letter (`z`, `th`), a left-bound `gl` or hosted `bl`
 * (its role letter, then `l`), or none (`""`), as a morph gloss leaf names it before its first hyphen.
 */
export function spellFront(front: string, inventory: FormInventory): string {
  if (front === "") return "";
  return front === "gl" || front === "bl" ? `${spellRole(front[0]!, inventory)}l` : spellRole(front, inventory);
}

/** A series and ending code (`ual`), its series and its ending spelled as `inventory` spells them. */
function partsSpelled(code: string, inventory: FormInventory, table: readonly CodeSetRow[]): string {
  const split = /^([aeiou]*)(.*)$/.exec(code)!;
  return spellCode(codeSets("series", table), split[1]!, inventory, undefined, table) + spellCode(codeSets("ending", table), split[2]!, inventory, undefined, table);
}

/** A stem, an ending code and any plural `-x` (`uwen`, `ubom`), its ending written as `inventory` spells it. */
function endingWritten(form: string, inventory: FormInventory, table: readonly CodeSetRow[]): string {
  const split = /^(.*[aeiou])([lmnr])(x?)$/.exec(form);
  invariant(split, () => `a pronoun or overlay sense form is a stem, a one-letter ending and an optional -x: ${form}`);
  return split[1]! + spellCode(codeSets("ending", table), split[2]!, inventory, undefined, table) + split[3]!;
}

/** The set and job of an act word's spelling in `inventory` (the `word` sets of the code table); undefined for any other. */
export function actWordJob(form: string, inventory: FormInventory): { set: CodeSetName; job: string } | undefined {
  return formJob(codeSets("word"), form, inventory);
}

/**
 * The series and ending of a whole-spelled word (series-parts.ts: an act word, a bare restrictor) that the first of
 * `sets` holding `form` at `at` names by its job, `form` spelled as `inventory` spells the set; undefined when none
 * holds it. The parts come from the job, never from the letters, so a trade of the series or the endings, which leaves
 * the set's spellings as they are, leaves the word's parts as they are.
 */
export function wholeWordParts(sets: CodeSets, form: string, inventory: FormInventory, at?: CodeSite, table: readonly CodeSetRow[] = CODE_TABLE): SeriesParts | undefined {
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

/** The code (`yol`, the default spelling) of the act word whose parts are `series` and `ending`; undefined for parts no act word has. */
export function actPartsCode(series: Series, ending: Ending): string | undefined {
  const found = actPartsJob(series, ending);
  return found && formOfJob(defaultFormInventory(), found.set, found.job);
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
export function overlayKey(pos: OverlayRole, senseForm: string): string {
  return `${pos}\0${senseForm}`;
}

/**
 * The spellings in `inventory` of every hook a hooked join can be written with: each member of the `hook` sets whose
 * code or spelling ends in **-l**, **-m** or **-r** (`HookedJoinHook`, word.peggy), in the sets' order.
 */
export function hookedJoinHookSpellings(inventory: FormInventory): string[] {
  const out = new Set<string>();
  for (const set of codeSets("hook")) {
    for (const [job, spelling] of Object.entries(membersByJob(inventory, set))) {
      if (/[lmr]$/.test(formOfJob(defaultFormInventory(), set, job)) || /[lmr]$/.test(spelling)) out.add(spelling);
    }
  }
  return [...out];
}

/** The inventory a code is read against: the default one, which spells every job as its code. */
export function codeInventory(): FormInventory {
  return defaultFormInventory();
}

/** Each spelling-keyed hook table, keyed by code, per inventory (`hookCodeKeyed`). */
const codeKeyedTables = perInventory(() => new WeakMap<object, Readonly<Record<string, string>>>());

/**
 * A table keyed by hook spelling in `inventory` (`extraNoun`, `hookInClause`), keyed by each spelling's code instead
 * (`readCode`): the realizer reads a hook the reader gave as its code here, so a table a trade respells, and one an
 * inventory moves itself, both read as the inventory says.
 */
export function hookCodeKeyed(table: Readonly<Record<string, string>>, inventory: FormInventory): Readonly<Record<string, string>> {
  const tables = codeKeyedTables(inventory);
  let keyed = tables.get(table);
  if (!keyed) tables.set(table, (keyed = Object.fromEntries(Object.entries(table).map(([form, label]) => [readCode(codeSets("hook"), form, inventory) ?? form, label]))));
  return keyed;
}
