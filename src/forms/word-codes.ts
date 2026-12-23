/**
 * Words read by job (grammar-tables.md#code-table): a word of a set of the code table (`CODE_TABLE`, code-table.ts) is
 * found by its spelling in the given inventory and read as its *code*, which names its job, so a trade that respells
 * it changes no reading. `readCode` reads a code, and `spellCode` writes one as an inventory spells it, each
 * from its set's row.
 */
import { invariant } from "../assert.js";
import { codeOfJob, codesByJob, codeText, defaultFormInventory, defaultSpelling, type FormInventory, formOfJob, heldSpelling, holdsCodes, jobOfCodeIn, jobOfFormIn, jobOfText } from "./inventory.js";
import { asSpelling, type Code, type Spelling } from "./spelling.js";
import { hookSpellingParts } from "./hook-members.js";
import { memberCode, memberSpelling, memberText } from "./set-jobs.js";
import type { VowelJob } from "./vowel-parts.js";
import { ENDING } from "../grammar/jobs.generated.js";
import type { SetName } from "../grammar/sets.generated.js";
import { CODE_TABLE, type CodePart, type CodeSetName, type CodeSetRow } from "./code-table.js";
import { isPartsSet, jobOfParts, partsOf, type SeriesParts, stemParts } from "./series-parts.js";
import type { Ending, LexWord, Pos, Series } from "../parse/types.js";

/** One set of the code table, or several tried in order. */
export type CodeSets = CodeSetName | readonly CodeSetName[];

/** Where a word is read or written: its role letter, which a row's `after` must hold. */
export type CodeSite = { readonly pos?: Pos };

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
 * `sense` or `rootEnding` member with its ending as the tree spells it), and its set; undefined when none holds it at `at`.
 */
export function codeMember(sets: CodeSets, code: Code, inventory: FormInventory, at?: CodeSite, table: readonly CodeSetRow[] = CODE_TABLE): { set: CodeSetName; member: Spelling } | undefined {
  for (const set of setsOf(sets)) {
    if (!placedAt(codeRow(set, table), at) || !holds(inventory, set)) continue;
    const job = jobOfCodeIn(set, code);
    if (job !== undefined) return { set, member: formOfJob(inventory, set, job) };
  }
  return undefined;
}

/**
 * How `inventory` writes the word part whose code is `code`, in the first of `sets` that holds it at `at`: its member,
 * a `sense` or `rootEnding` member with its ending written as the inventory spells it. A code none holds there (an
 * inventory without its set) is its member as the tree spells it, its ending written the same way.
 */
export function spellCode(sets: CodeSets, code: Code, inventory: FormInventory, at?: CodeSite, table: readonly CodeSetRow[] = CODE_TABLE): Spelling {
  const found = codeMember(sets, code, inventory, at, table);
  const { part } = codeRow(found?.set ?? setsOf(sets)[0]!, table);
  const member = found?.member ?? defaultSpelling(code);
  return part === "sense" || part === "rootEnding" ? endingWritten(member, inventory) : member;
}

/** A member as its set holds it (`heldSpelling`: `uwen`, `ubom`), its ending written as `inventory` spells it. */
function endingWritten(form: Spelling, inventory: FormInventory): Spelling {
  // default inventory: a set holds the ending as the tree spells it
  const parts = stemParts(form, defaultFormInventory());
  invariant(parts, () => `a pronoun or overlay sense form is a stem, a one-letter ending and an optional -x: ${form}`);
  const plural = parts.plural ? memberSpelling("form.pluralMark", "plural", inventory) : "";
  return asSpelling(`${parts.stem}${memberSpelling("parser.WORD_ENDING_CONSTRUCTIONS", parts.ending, inventory)}${plural}`);
}

/** The set and job of an act word's spelling in `inventory` (the `word` sets of the code table); undefined for any other. */
export function actWordJob(form: Spelling, inventory: FormInventory): { set: CodeSetName; job: string } | undefined {
  return formJob(codeSets("word"), form, inventory);
}

/**
 * The series and ending of a word made of both (series-parts.ts: an act word, a bare restrictor) that the first of
 * `sets` holding `form` at `at` names by its job, `form` spelled as `inventory` spells the set; undefined when none
 * holds it. The parts are the job's, so a trade that moves the set's spellings leaves the word's parts as they are.
 */
export function wholeWordParts(sets: CodeSets, form: Spelling, inventory: FormInventory, at?: CodeSite, table: readonly CodeSetRow[] = CODE_TABLE): SeriesParts | undefined {
  for (const set of setsOf(sets)) {
    if (!placedAt(codeRow(set, table), at) || !holds(inventory, set)) continue;
    const job = jobOfFormIn(inventory, set, form);
    if (job === undefined) continue;
    invariant(isPartsSet(set), () => `the words of ${set} are no series and ending (series-parts.ts)`);
    const parts = partsOf(set, job);
    invariant(parts, () => `series-parts.ts reads no parts for ${set}.${job}`);
    return parts;
  }
  return undefined;
}

/** The set and job of the act word whose parts are `series` and `ending` (series-parts.ts); undefined for parts no act word has. */
export function actPartsJob(series: Series, ending: Ending): { set: CodeSetName; job: string } | undefined {
  return jobOfParts(codeSets("word").filter(isPartsSet), series, ending);
}

/**
 * The set and job of an act word (`closed.turn`, `closed.stance`, `closed.polar`), by the series and ending `classify`
 * gives it by its job (`actWordShape`), never by its letters; undefined for any other word, one with a plural or a hook among them.
 */
export function actJobOf(word: LexWord): { set: CodeSetName; job: string } | undefined {
  const { family, ending, plural, pos } = word;
  return pos === "act" && family.kind === "joinMarker" && !family.hook && !plural && ending !== undefined ? actPartsJob(family.series, ending) : undefined;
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

/** The code of an overlay row's sense form: its job's in its kind's set. */
export function overlayCode(row: { kind: string; job?: string | undefined }): Code {
  invariant(row.job, () => `an overlay row of the kind ${row.kind} has no job`);
  return codeOfJob(overlaySetOf(row.kind), row.job);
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
 * ending, which a holder's host keeps as its grade (`hostSplits`).
 */
export function hostKey(stem: string, grade: Ending | undefined): string {
  return overlayKey("stance", heldSpelling(stem, grade && memberCode("parser.WORD_ENDING_CONSTRUCTIONS", grade)));
}

/** A `/th/` host's own ending before its holder (`m` in `theyomazozor`), by job. */
export type HostGrade = Extract<Ending, "concrete" | "abstract" | "resume">;

const HOST_GRADES: readonly HostGrade[] = [ENDING.concrete, ENDING.abstract, ENDING.resume];

/** The host grade a letter inside a root spells, as the tree spells it (`HostGrade`); undefined for any other letter. */
export function hostGradeOf(letter: string): HostGrade | undefined {
  const job = jobOfText("parser.WORD_ENDING_CONSTRUCTIONS", letter);
  return HOST_GRADES.find((grade) => grade === job);
}

/** Each way a root splits into a host's stem, its grade and what stands after it (`eyom` + `azozo`). */
export function hostSplits(root: string): { host: string; grade: HostGrade; holder: string }[] {
  const out: { host: string; grade: HostGrade; holder: string }[] = [];
  for (let cut = 1; cut < root.length - 2; cut++) {
    const grade = hostGradeOf(root[cut]!);
    if (grade) out.push({ host: root.slice(0, cut), grade, holder: root.slice(cut + 1) });
  }
  return out;
}

/** The root a stance tail's letters spell when its host is no sake (`tailLateral`, classify.ts): the stance vowel, the horizon's letter and the locus. */
export function tailRoot(stance: VowelJob, horizon: Ending, locus: VowelJob): string {
  return `${memberText("form.vowelSeries", stance)}${codeText(memberCode("parser.WORD_ENDING_CONSTRUCTIONS", horizon))}${memberText("form.vowelSeries", locus)}`;
}

/**
 * `codes` less each that the tree spells as one before it: two sets may spell a hook alike and share no member (`ar` is
 * the *add to earlier* discourse hook and the *in there* point-back), and a word built of either is one word.
 */
export function distinctlySpelled(codes: Iterable<Code>): Code[] {
  const byText = new Map<string, Code>();
  for (const code of codes) if (!byText.has(codeText(code))) byText.set(codeText(code), code);
  return [...byText.values()];
}

/** The endings a hooked join's hook takes (hooked-joins.md#hooked-joins): **-l**, which its seam stands for, **-m** and **-r**. */
export const JOINED_HOOK_ENDINGS: ReadonlySet<Ending> = new Set([ENDING.concrete, ENDING.abstract, ENDING.resume]);

/**
 * The codes of every hook a hooked join can be written with: each member of the `hook` sets on one of
 * {@link JOINED_HOOK_ENDINGS} (`HookedJoinHook`, word.peggy), in the sets' order, one for each spelling.
 */
export function hookedJoinHookCodes(): Code[] {
  // default inventory: a code's text is the tree's spelling of it
  return distinctlySpelled(codeSets("hook").flatMap((set) => Object.values(codesByJob(set)))).filter((code) => JOINED_HOOK_ENDINGS.has(hookSpellingParts(defaultSpelling(code), defaultFormInventory()).ending));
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
  // default inventory: a member's parts are the tree's
  const parts = stemParts(codeText(codeOfJob(set, job)), defaultFormInventory());
  invariant(parts && !parts.plural, () => `an overlay's sense form is a stem and a one-letter ending: ${set} ${job}`);
  return { stem: parts.stem, ending: parts.ending };
}

/** An overlay row's sense form as its stem and ending ({@link senseParts}), by its job in its kind's set. */
export function sensePartsOf(row: { kind: string; job?: string | undefined }): { stem: string; ending: Ending } {
  invariant(row.job, () => `an overlay row of the kind ${row.kind} has no job`);
  return senseParts(overlaySetOf(row.kind), row.job);
}
