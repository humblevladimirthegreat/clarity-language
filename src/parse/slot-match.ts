// The slot readers: which words a grammar row's `Slot` picks out (`slotMatches`), and the build check that refuses a
// slot field the parser cannot read (`checkSlot`). enforce-rows.ts runs the rows through them.
import { assertNever, invariant } from "../assert.js";
import { codeOfJob, codesByJob, defaultFormInventory, holdsCodes, jobOfCodeIn, jobOfText } from "../forms/inventory.js";
import { isJobList, listedSet, listHolds, setsBehind } from "../forms/job-lists.js";
import { degreeJob, rootEndingJob } from "../forms/word-reads.js";
import type { SetName } from "../grammar/sets.generated.js";
import { type Slot, UNIT_KINDS, type WordKind } from "../grammar/types.js";
import { slotRootText } from "./pronoun-parts.js";
import { type ClassifyTables, isStandIn } from "./classify.js";
import { CODE_TABLE, type CodeSetRow } from "../forms/code-table.js";
import { actJobOf, codeRow, codeSets, hostKey, overlayCode } from "../forms/word-codes.js";
import { ENDING, ROLE } from "../grammar/jobs.generated.js";
import { isPartsSet, jobOfParts } from "../forms/series-parts.js";
import { memberCode, memberCodeAt, kindsIn } from "../forms/set-jobs.js";
import { isKeyedByJob } from "../grammar/expand.js";
import type { HookJob } from "./hook-jobs.js";
import { BODY_FIELDS, bodyMatches } from "../forms/number-body.js";
import { isLinkerWord } from "./tokens.js";
import type { AnaphorBind, Ending, LexWord, PointerVowel, RolePart, Unit } from "./types.js";
import { HOOK_MEMBER_SETS, hookMemberKey, type HookMembers, hookParts, type HookParts } from "../forms/hook-members.js";
import { type Code } from "../forms/spelling.js";
import { VOWEL_PARTS } from "../forms/vowel-parts.js";

/**
 * What the slot readers read of the tables: the inventory, for a linker's root and ending, and the overlays, where a slot
 * names a holder's host kind. A site that has the full tables passes them; a site before the tables
 * exist (mark-context.ts) passes its inventory alone.
 */
export type SlotTables = Pick<ClassifyTables, "inventory"> & Partial<Pick<ClassifyTables, "overlays">>;

/** The Slot fields `slotMatches` reads; a row the parser runs that uses any other is refused. */
const SLOT_FIELDS = new Set(["roles", "endings", "notEndings", "set", "root", "roots", "bracket", "seam", "kind", "notKind", "vowels", "job", "notBl", "bl", "notGl", "gl", "body", "landmark", "plural", "pinned", "stanceVowel", "horizon", "leftRoots", "rightRoots", "pointerVowel", "part", "tagVowels", "unit", "hosts", "reading", "answer", "reach", "overlayKind", "holderKind", "family", "notSet"]);

/** The word's x family, where it has one: what `stanceVowel`, `horizon`, `leftRoots` and `rightRoots` read. */
const xParts = (word: LexWord) => (word.family.kind === "x" ? word.family : undefined);

/** Whether an x-family word's stance vowel is as the slot says: of a count of vowels (`0` none), or one of a list. */
function stanceMatches(want: number | readonly string[], word: LexWord): boolean {
  const x = xParts(word);
  if (!x) return false;
  return typeof want === "number" ? (x.stanceVowel === undefined ? 0 : VOWEL_PARTS[x.stanceVowel].length) === want : x.stanceVowel !== undefined && want.includes(x.stanceVowel);
}

/** A role pointer's event vowel: the binding's, where the site passes one, else the word's own (the same, resolve.ts). */
const pointerVowelOf = (word: LexWord, bind?: AnaphorBind): PointerVowel | undefined => bind?.pointerVowel ?? xParts(word)?.pointerVowel;

/** The part consonant: a role pointer's binding's, else a role compound's or role pointer's, else a say word's. */
const partOf = (word: LexWord, bind?: AnaphorBind): RolePart | undefined =>
  bind?.part ?? xParts(word)?.part ?? (word.family.kind === "say" ? word.family.part : undefined);

/** Whether a value the word may lack is one of a slot's list: a missing one never is. */
const listed = <T>(list: readonly T[], value: T | undefined): boolean => value !== undefined && list.includes(value);

/** A hook word's members, or a hooked join's hook's. */
const hookMembersOf = (word: LexWord): HookMembers | undefined =>
  word.family.kind === "joinMarker" ? word.family.hook : word.family.kind === "hook" ? word.family.members : undefined;

/** A hook word's column and ending by its member's job (hook-members.ts), or a hooked join's hook's: what `vowels` and the seams read. */
const hookPartsOf = (word: LexWord): HookParts | undefined => {
  const members = hookMembersOf(word);
  return members && hookParts(members);
};

/** The code of the part of a word a code table row's members are, by the row's part; undefined for a word with no such part. */
function codePartReader(row: CodeSetRow): (word: LexWord) => Code | undefined {
  /** Whether the word's role is one the row's members sit after. */
  const placed = (word: LexWord): boolean => row.after === undefined || (word.pos !== undefined && row.after.includes(word.pos));
  switch (row.part) {
    // An act word (`yem`), by its series and ending.
    case "word":
      return (word) => {
        const act = placed(word) ? actJobOf(word) : undefined;
        return act && codeOfJob(act.set, act.job);
      };
    // A closed overlay's sense form (`evum` in `thevum`). A sake or a hostless ability word reads its host's row
    // (`unam` for `thunatham`, classify.ts `hostOverlay`).
    case "sense":
      return (word) => {
        const overlay = word.overlay ?? word.hostOverlay;
        return overlay && overlayCode(overlay);
      };
    // A pronoun (`pronounShape`, classify.ts: `listener` in `zawan`).
    case "rootEnding":
      return (word) => (word.pronoun === undefined ? undefined : memberCode("closed.pronoun", word.pronoun));
    case "series":
      return (word) => (word.family.kind === "joinMarker" ? memberCode("parser.JOIN_SERIES", word.family.series) : undefined);
    case "ending":
      return (word) => (word.ending === undefined ? undefined : memberCode("parser.WORD_ENDING_CONSTRUCTIONS", word.ending));
    // A join's series and ending (`restrictorShape`, classify.ts): the member whose job names them (series-parts.ts).
    case "seriesEnding":
      return (word) => {
        if (word.family.kind !== "joinMarker" || word.ending === undefined) return undefined;
        const found = jobOfParts(codeSets("seriesEnding").filter(isPartsSet), word.family.series, word.ending);
        const after = found && codeRow(found.set).after;
        return found && (after === undefined || (word.pos !== undefined && after.includes(word.pos))) ? codeOfJob(found.set, found.job) : undefined;
      };
    // A hook's member in the row's set (hook-members.ts `hookMemberKey`); a hook the set does not hold has none.
    case "hook": {
      const key = hookMemberKey(row.set);
      invariant(key !== undefined, `${row.set} is no hook set`);
      return (word) => {
        const members = hookMembersOf(word);
        return members && memberCodeAt(HOOK_MEMBER_SETS, members, key);
      };
    }
    case "roleLetter":
      return (word) => (word.pos === undefined ? undefined : memberCode("form.roleLetter", word.pos));
    // A word may hold several (`zwaduduyel`), so no one part of it is the set's member: a slot names the field.
    case "seamVowel":
      throw new Error(`${row.set} is read by the slot fields that hold a seam vowel, never as a slot's set`);
    default:
      return assertNever(row.part);
  }
}

/** The job in `set` of the word part a code table row reads; undefined for a word whose part the set does not hold. */
const codeJobReader = (row: CodeSetRow): ((word: LexWord) => string | undefined) => {
  const codeOf = codePartReader(row);
  return (word) => {
    const code = codeOf(word);
    return code && jobOfCodeIn(row.set, code);
  };
};

/**
 * The sets a slot's `set` may name, each with the member a word is of it, by its job, or undefined when it is none: each
 * set of the code table a slot reads on a word, by its row's part (`codePartReader`), and the sets below. No row field
 * says which part of the word a set's members are, so the set does; a set not listed here is a build error that names
 * the row. A part that reads the overlay tables (a holder's host kind) is read with the tables the site passes, and is
 * an error with none.
 */
const SET_PARTS: Partial<Record<SetName, (word: LexWord, tables?: SlotTables) => string | undefined>> = {
  ...Object.fromEntries(CODE_TABLE.filter((row) => row.slot !== false).map((row) => [row.set, codeJobReader(row)])),
  // A holder's host kind (`evidential` for `thabel` in `thabelazawan`), as `holderKind` reads it.
  "parser.HOLDER_HOST_KINDS": (word, tables) => {
    const kind = holderKind(word, tablesFor("parser.HOLDER_HOST_KINDS", tables));
    return kind !== undefined && kindsIn("parser.HOLDER_HOST_KINDS").includes(kind) ? kind : undefined;
  },
  // A published linker is a one-root content word's root and ending (`ahol`), as `linkerEnglish` reads it (linkers.ts).
  // default inventory: a site that passes no tables reads the default spellings, as every engine does
  "parser.LINKER_ENGLISH": (word, tables) => rootEndingJob("parser.LINKER_ENGLISH", word, tables?.inventory ?? defaultFormInventory()),
  // A degree word is a whole `/w/` word (`welazem`), as `degreeJob` reads it.
  // default inventory: a site that passes no tables reads the default spellings, as every engine does
  "parser.DEGREE_WORDS": (word, tables) => degreeJob(word, tables?.inventory ?? defaultFormInventory()),
};

/**
 * The job of the member a slot's `root` names in its `set`, or undefined when it names none: the root itself in a set
 * keyed by job (expand.ts `isKeyedByJob`) or one the inventory does not hold (a kind set, whose members are their jobs),
 * else the member the row writes as the tree spells it (`abel`).
 */
function memberRootJob({ set, root }: Slot): string | undefined {
  if (set === undefined || typeof root !== "string") return undefined;
  if (isJobList(set)) return listedSet(set, root) === undefined ? undefined : root;
  if (!holdsCodes(set)) return kindsIn(set).includes(root) ? root : undefined;
  return isKeyedByJob(set) ? (Object.hasOwn(codesByJob(set), root) ? root : undefined) : jobOfText(set, root);
}

/** The overlay tables a part or field reads: an error when the site passes none. */
function tablesFor(what: string, tables: SlotTables | undefined): Pick<ClassifyTables, "overlays" | "inventory"> {
  if (!tables?.overlays) throw new Error(`a slot's ${what} reads the overlay tables: the site passes none`);
  return { overlays: tables.overlays, inventory: tables.inventory };
}

/** Whether the slot readers read a set's members on a word (SET_PARTS): a set with none is refused in a slot. */
export const readsSet = (set: SetName): boolean => setsBehind(set).every((its) => SET_PARTS[its as SetName] !== undefined);

/**
 * The member a word is of a set, by its job (SET_PARTS), or of a job list, read through each set the list is of
 * (`yol` in `parser.DIRECTIVE_ACTS`, through the act words); `checkSlot` refuses a set with none.
 */
function setPart(set: SetName, word: LexWord, tables?: SlotTables): string | undefined {
  if (!isJobList(set)) return SET_PARTS[set]!(word, tables);
  for (const its of setsBehind(set)) {
    const job = SET_PARTS[its as SetName]!(word, tables);
    if (job !== undefined && listHolds(set, its, job)) return job;
  }
  return undefined;
}

/**
 * The seam a hooked join carries, as a row's `seam` names it: the job of its hook's ending, `resume` in `zerxual`,
 * `abstract` in `zemxual`, and `concrete` in `zexual`, where the `-l` hook's `l` is not spelled; and a numeric prefix's
 * approximate seam, `abstract` in `zragemxezuyel` (numeric-derivation.md). `x` stays the holder seam.
 */
function joinSeam(word: LexWord): Ending | undefined {
  if (word.family.kind === "x" && word.family.xFamily === "numeric" && word.family.approx) return ENDING.abstract;
  const hook = word.family.kind === "joinMarker" ? word.family.hook : undefined;
  if (!hook) return undefined;
  const { ending } = hookParts(hook);
  return JOIN_SEAMS.includes(ending) ? ending : undefined;
}

/** The hooked-join seams `joinSeam` gives. */
const JOIN_SEAMS: readonly string[] = [ENDING.resume, ENDING.abstract, ENDING.concrete];

/** A slot the parser can read, or a build error that names the row. */
export function checkSlot(id: string, slot: Slot): void {
  const extra = Object.keys(slot).filter((key) => !SLOT_FIELDS.has(key));
  if (extra.length) throw new Error(`grammar row ${id}: the parser cannot read slot field ${extra.join(", ")}`);
  if (slot.seam !== undefined && slot.seam !== "x" && slot.seam !== "th" && !JOIN_SEAMS.includes(slot.seam)) throw new Error(`grammar row ${id}: the parser reads only the holder seam (seam "x"), the lateral seam ("th") and a hooked join's by its hook's ending (${JOIN_SEAMS.join(", ")})`);
  if (slot.kind === "act" || slot.notKind?.includes("act")) throw new Error(`grammar row ${id}: the parser reads only the hook, stand-in and linker kinds`);
  const bodyExtra = Object.keys(slot.body ?? {}).filter((key) => !BODY_FIELDS.has(key));
  if (bodyExtra.length) throw new Error(`grammar row ${id}: the parser cannot read number body field ${bodyExtra.join(", ")}`);
  const badUnit = slot.unit?.find((unit) => !(UNIT_KINDS as readonly string[]).includes(unit));
  if (badUnit !== undefined) throw new Error(`grammar row ${id}: the parser reads no unit kind ${badUnit}`);
  if (slot.set !== undefined && !readsSet(slot.set)) throw new Error(`grammar row ${id}: the parser cannot read set ${slot.set} in a slot (no word part for it in SET_PARTS)`);
  if (slot.notSet !== undefined && !readsSet(slot.notSet)) throw new Error(`grammar row ${id}: the parser cannot read set ${slot.notSet} in a slot's notSet (no word part for it in SET_PARTS)`);
}

/** A word's root as a `Slot` reads it: a join's series job (`rankMore` in `xon`), a one-root content word's root; a hook's vowels are `vowels`. */
function slotRoot(word: LexWord): string | undefined {
  const family = word.family;
  if (family.kind === "joinMarker") return family.series;
  if (family.kind === "content" && family.roots.length === 1) return family.roots[0];
  return undefined;
}

/** Whether the word is of a kind a slot names (`kind`, `notKind`); `checkSlot` refuses `act`, which no site reads. */
function ofKind(word: LexWord, kind: WordKind): boolean {
  if (kind === "hook") return word.family.kind === "hook";
  if (kind === "standIn") return isStandIn(word);
  if (kind === "linker") return isLinkerWord(word);
  throw new Error(`the parser does not read the ${kind} kind in a slot`);
}

/**
 * The overlay kind of a holder's host: the `/th/` overlay row its left root and grade spell (`thabel` in
 * `thabelazawan`), as `isBarStance` and `isZoneStance` look it up (classify.ts). A holder carries no `overlay`.
 */
function holderKind(word: LexWord, tables: Pick<ClassifyTables, "overlays" | "inventory">): string | undefined {
  const family = word.family;
  if (family.kind !== "x" || family.xFamily !== "holder") return undefined;
  return tables.overlays.get(hostKey(family.leftRoots[0]!, family.grade, tables.inventory))?.kind;
}

/**
 * Whether the word has the slot's `root`: a set row's member row (expand.ts) gives the member as its root, so such a root
 * is the word's member of the set (`memberRootJob`; `abel` for `thabel` in an `overlay.*` set), and any other its root
 * as `slotRoot` reads it.
 */
function rootMatches(slot: Slot, word: LexWord, tables?: SlotTables): boolean {
  const job = memberRootJob(slot);
  return job === undefined ? slot.root !== undefined && slotRoot(word) === slotRootText(slot.root) : setPart(slot.set!, word, tables) === job;
}

/** A slot's form fields: role, ending, root, bracket, set, hook vowels, seam and `bl`. */
function formMatches(slot: Slot, word: LexWord, tables?: SlotTables): boolean {
  // An empty list is a word with no role letter: a citation, or a hook.
  if (slot.roles && !(word.pos === undefined ? slot.roles.length === 0 : slot.roles.includes(word.pos))) return false;
  if (slot.endings && (word.ending === undefined || !slot.endings.includes(word.ending))) return false;
  if (word.ending !== undefined && slot.notEndings?.includes(word.ending)) return false;
  // A stand-in's root is its series job (`blarl` is the `and` stand-in).
  if (slot.kind === "standIn") {
    if (!isStandIn(word)) return false;
    if (slot.root !== undefined && !(word.family.kind === "joinMarker" && word.family.series === slot.root)) return false;
  } else if (slot.root !== undefined && !rootMatches(slot, word, tables)) return false;
  // A closed list of roots: the word's root, as `root` reads it, is one of them; in a set keyed by job, its members' jobs.
  if (slot.roots && !slot.roots.some((root) => rootMatches({ ...slot, root }, word, tables))) return false;
  // A writing span, by the bracket that opens it (`[` in `d[azozon`).
  if (slot.bracket && !(word.family.kind === "writingSpan" && slot.bracket.includes(word.family.bracket))) return false;
  if (slot.set !== undefined && setPart(slot.set, word, tables) === undefined) return false;
  // A hook's vowel part, apart from its ending, by its member's column (a hooked join's hook part: `at` for `zerxual`).
  if (slot.vowels) {
    const column = hookPartsOf(word)?.column;
    if (column === undefined || !slot.vowels.includes(column)) return false;
  }
  // The `x` seam: the word carries a holder (holder.md#naming-a-holder).
  if (slot.seam === "x" && !(word.family.kind === "x" && word.family.xFamily === "holder")) return false;
  // The `th` seam between a direction and whose facing it is measured from (viewpoint.md#a-side-of-a-facing-person).
  if (slot.seam === "th" && !(word.family.kind === "x" && word.family.xFamily === "lateral")) return false;
  // The seams by an ending's job: a hooked join on an `-r`, `-m` or `-l` hook (hooked-joins.md#hooked-joins-hooks).
  if (slot.seam !== undefined && JOIN_SEAMS.includes(slot.seam) && joinSeam(word) !== slot.seam) return false;
  if (slot.notBl && word.bl) return false;
  if (slot.bl && !word.bl) return false;
  if (slot.notGl && word.gl) return false;
  if (slot.gl && !word.gl) return false;
  return true;
}

/** A slot's part fields: the x-family parts, a pointer's vowel and part, tag count, number body, landmark and plural. */
function partsMatch(slot: Slot, word: LexWord, bind?: AnaphorBind): boolean {
  // The x-family parts (sakes.md#word-shape, label-seams.md#reach-vowels): a word with no x family has none of them.
  if (slot.stanceVowel !== undefined && !stanceMatches(slot.stanceVowel, word)) return false;
  if (slot.horizon !== undefined && !(xParts(word) && Boolean(xParts(word)!.horizon) === slot.horizon)) return false;
  // Any root on that side, not the whole list (`labelReachArrow`'s `some`); a holder has one root on each side.
  if (slot.leftRoots && !xParts(word)?.leftRoots.some((root) => slot.leftRoots!.some((named) => slotRootText(named) === root))) return false;
  if (slot.rightRoots && !xParts(word)?.rightRoots?.some((root) => slot.rightRoots!.some((named) => slotRootText(named) === root))) return false;
  // A role pointer's event vowel and a part consonant (pronouns.md#role-pointers, roles.md#role-compounds): a word with none never matches.
  if (slot.pointerVowel && !listed(slot.pointerVowel, pointerVowelOf(word, bind))) return false;
  if (slot.part && !listed(slot.part, partOf(word, bind))) return false;
  // How many tags a tag pronoun names (`zwaol`, a pair, names two; tag-pronouns.md#tag-pairs).
  if (slot.tagVowels !== undefined && !(word.family.kind === "tag" && word.family.vowels.length === slot.tagVowels)) return false;
  // A number body: the word is a number whose body every field picks out (`ro` for `#`; number-body.ts).
  // default inventory: the rows write a body's markers as the tree spells them
  if (slot.body && !bodyMatches(slot.body, word, defaultFormInventory())) return false;
  // A lateral with a landmark (`gewuhothel`): a viewpoint lateral, no anchor root.
  if (slot.landmark && !(word.family.kind === "x" && word.family.landmark)) return false;
  // The plural `-x` (`zwalx`: ending `l`, plural), or none.
  if (slot.plural !== undefined && Boolean(word.plural) !== slot.plural) return false;
  // A resume pinned to one sense (`zodozerm`: ending `r`, sense `m`), or none.
  if (slot.pinned !== undefined && Boolean(word.resumeSense) !== slot.pinned) return false;
  return true;
}

/** A slot's kind fields: kind, job, set exclusion, reading, answer and label reach, family, overlay kind and holder kind. */
function kindMatches(slot: Slot, word: LexWord, job?: HookJob, tables?: SlotTables): boolean {
  // The `hook` kind: any hook form, a vowel part and an ending (`{ kind: "hook", endings: ["n"] }` is the `-n` hooks).
  if (slot.kind === "hook" && word.family.kind !== "hook") return false;
  if (slot.kind === "linker" && !isLinkerWord(word)) return false;
  // `notKind`: the word is of none of these kinds (the unit before a stacked point-back hook is no hook and no linker).
  if (slot.notKind?.some((kind) => ofKind(word, kind))) return false;
  if (slot.job && !(job !== undefined && slot.job.includes(job))) return false;
  // `set`'s twin: the part the set reads is no member; a word it reads no part of is none.
  if (slot.notSet !== undefined && setPart(slot.notSet, word, tables) !== undefined) return false;
  // The lexicon's reading, a say word's answer and label reach, and the family kind (bars.md#bars, contrary-to.md#contrary-to-stance).
  if (slot.reading && !slot.reading.includes(word.reading)) return false;
  if (slot.answer && !listed(slot.answer, word.family.kind === "say" ? word.family.answer : undefined)) return false;
  if (slot.reach && !listed(slot.reach, word.family.kind === "say" ? word.family.reach : undefined)) return false;
  if (slot.family && !slot.family.includes(word.family.kind)) return false;
  // A closed overlay's kind, and a holder's host's: a word with neither never matches.
  if (slot.overlayKind && !listed<string>(slot.overlayKind, word.overlay?.kind)) return false;
  if (slot.holderKind && !listed<string>(slot.holderKind, holderKind(word, tablesFor("holderKind", tables)))) return false;
  return true;
}

/**
 * Whether the word is one a slot picks out: every field given holds. `job` is the word's hook job, and `bind` the
 * binding resolve gave the word (a role pointer's event vowel and part), where the site knows them. `tables` give a
 * set's members (the default spellings with none) and what `holderKind` reads: a slot that names it, read with no
 * overlays, is an error.
 */
export function slotMatches(slot: Slot, word: LexWord, job?: HookJob, bind?: AnaphorBind, tables?: SlotTables): boolean {
  // A unit's kind and what it hosts are read on a unit (`unitMatches`): a word handed over alone never has them.
  if (slot.unit || slot.hosts !== undefined) return false;
  return formMatches(slot, word, tables) && partsMatch(slot, word, bind) && kindMatches(slot, word, job, tables);
}

/** The word a unit is, where it is one word (a predicate's `/ɡ/`, an `/h/` word, a hook, a linker, a writing span); a phrase, an island or a join has none. */
export function unitWord(unit: Unit): LexWord | undefined {
  if (unit.kind === "predicate") return unit.adj.word;
  if (unit.kind === ROLE.adverb) return unit.unit.word;
  if (unit.kind === "hook" || unit.kind === "linker" || unit.kind === "writingSpan") return unit.word;
  return undefined;
}

/** The head of a unit that is one noun phrase and no list (`darl` in `gamahum darl`), or none. */
function phraseHead(unit: Unit): LexWord | undefined {
  const part = unit.kind === "np" && unit.coord.parts.length === 1 ? unit.coord.parts[0]! : undefined;
  const item = part && !part.join && part.items.length === 1 ? part.items[0]! : undefined;
  return item?.kind === "package" ? item.package.head : undefined;
}

/**
 * Whether a unit is one a slot picks out, where the site hands over a unit: its kind is one of `unit`, it hosts a `/b/`
 * as `hosts` says (a predicate's or an `/h/` word's package; any other unit never matches `hosts`), and the slot's
 * word fields hold on its own word (`unitWord`), a hook's with its job, or on the head of one noun phrase
 * (`phraseHead`). A slot with a word field never picks out a unit with neither (a list, an island, a join).
 */
export function unitMatches(slot: Slot, unit: Unit, tables?: SlotTables): boolean {
  const { unit: kinds, hosts, ...rest } = slot;
  if (kinds && !kinds.includes(unit.kind)) return false;
  if (hosts !== undefined) {
    const hosted = unit.kind === "predicate" ? unit.adj.hosted : unit.kind === ROLE.adverb ? unit.unit.hosted : undefined;
    if ((unit.kind !== "predicate" && unit.kind !== ROLE.adverb) || Boolean(hosted) !== hosts) return false;
  }
  if (!Object.keys(rest).length) return true;
  const word = unitWord(unit) ?? phraseHead(unit);
  return word !== undefined && slotMatches(rest, word, unit.kind === "hook" ? unit.job : undefined, undefined, tables);
}
