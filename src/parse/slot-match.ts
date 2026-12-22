// The slot readers: which words a grammar row's `Slot` picks out (`slotMatches`), and the build check that refuses a
// slot field the parser cannot read (`checkSlot`). enforce-rows.ts runs the rows through them.
import { assertNever, invariant } from "../assert.js";
import { defaultFormInventory, formOfJob, jobOfFormIn, membersByJob, perInventory } from "../forms/inventory.js";
import { type SetName, membersOf } from "../grammar/sets.generated.js";
import { type Slot, UNIT_KINDS, type UnitKind, type WordKind } from "../grammar/types.js";
import { type ClassifyTables, isStandIn, overlayKey } from "./classify.js";
import { CODE_TABLE, type CodePart, type CodeSetRow } from "./code-table.js";
import { codeInventory, codeMember, codeRow, codeSets, spellCode } from "./word-codes.js";
import { ENDING, endingCode, endingSpelling } from "./ending-jobs.js";
import { seriesCode, seriesSpelling } from "./series-jobs.js";
import { isPartsSet, jobOfParts } from "./series-parts.js";
import { isMemberJob } from "./set-jobs.js";
import { isKeyedByJob } from "../grammar/expand.js";
import type { HookJob } from "./hook-jobs.js";
import { BODY_FIELDS, bodyMatches } from "./number-body.js";
import { isLinkerWord } from "./tokens.js";
import type { AnaphorBind, LexWord, PointerVowel, Pos, RolePart, Unit } from "./types.js";
import { HOOK_MEMBER_SETS, hookMemberKey, hookParts, type HookMembers, type HookParts } from "./hook-members.js";
import { ROLE, roleCode, roleOfCode } from "./role-jobs.js";

const SLOT_ROLES = new WeakMap<readonly string[], readonly Pos[]>();

/**
 * The roles a row slot's letters spell: the one place a word is matched to a row's slot by its role (`formMatches`, and
 * the word rules of enforce-rows.ts). The rows' slots keep their letters until forms-job-role-letters-rows, which
 * removes this conversion.
 */
export function slotRoles(letters: readonly string[]): readonly Pos[] {
  let roles = SLOT_ROLES.get(letters);
  if (roles === undefined) SLOT_ROLES.set(letters, (roles = letters.map(roleOfCode)));
  return roles;
}

/**
 * What the slot readers read of the tables: the inventory, for a set's members and a member root, and the overlays,
 * where a slot names a holder's host kind. A site that has the full tables passes them; a site before the tables
 * exist (mark-context.ts) passes its inventory alone.
 */
export type SlotTables = Pick<ClassifyTables, "inventory"> & Partial<Pick<ClassifyTables, "overlays">>;

/** The Slot fields `slotMatches` reads; a row the parser runs that uses any other is refused. */
const SLOT_FIELDS = new Set(["letters", "endings", "notEndings", "set", "root", "roots", "bracket", "seam", "kind", "notKind", "vowels", "job", "notBl", "bl", "body", "landmark", "plural", "stanceVowel", "horizon", "leftRoots", "rightRoots", "pointerVowel", "part", "tagVowels", "unit", "hosts", "reading", "answer", "overlayKind", "holderKind", "family", "notSet"]);

/** The word's x family, where it has one: what `stanceVowel`, `horizon`, `leftRoots` and `rightRoots` read. */
const xParts = (word: LexWord) => (word.family.kind === "x" ? word.family : undefined);

/** Whether an x-family word's stance vowel is as the slot says: of a count of letters (`0` none), or one of a list. */
function stanceMatches(want: number | readonly string[], word: LexWord): boolean {
  const x = xParts(word);
  if (!x) return false;
  return typeof want === "number" ? (x.stanceVowel?.length ?? 0) === want : x.stanceVowel !== undefined && want.includes(x.stanceVowel);
}

/** A role pointer's event vowel: the binding's, where the site passes one, else the word's own (the same, resolve.ts). */
const pointerVowelOf = (word: LexWord, bind?: AnaphorBind): PointerVowel | undefined => bind?.pointerVowel ?? xParts(word)?.pointerVowel;

/** The part consonant: a role pointer's binding's, else a role compound's or role pointer's, else a say word's. */
const partOf = (word: LexWord, bind?: AnaphorBind): RolePart | undefined =>
  bind?.part ?? xParts(word)?.part ?? (word.family.kind === "say" ? word.family.part : undefined);

/** Whether a value the word may lack is one of a slot's list: a missing one never is. */
const listed = <T>(list: readonly T[], value: T | undefined): boolean => value !== undefined && list.includes(value);

/**
 * A closed overlay's form, its sense form after the letter (`evum` in `thevum`): what a `sense` set's members spell.
 * A sake or a hostless ability word reads its host's row (`unam` for `thunatham`, classify.ts `hostOverlay`).
 */
const overlayForm = (word: LexWord): string | undefined => word.overlay?.senseForm ?? word.hostOverlay?.senseForm;

/** A hook word's members, or a hooked join's hook's. */
const hookMembersOf = (word: LexWord): HookMembers | undefined =>
  word.family.kind === "joinMarker" ? word.family.hook : word.family.kind === "hook" ? word.family.members : undefined;

/** A hook word's column and ending by its member's job (hook-members.ts), or a hooked join's hook's: what `vowels` and the seams read. */
const hookPartsOf = (word: LexWord): HookParts | undefined => {
  const members = hookMembersOf(word);
  return members && hookParts(members);
};

/**
 * A hook's member in a `hook` set of the code table, spelled as the tables' inventory spells its job in the set that
 * holds it (`parser.HOOK_EXTRA_NOUN` for the sets that share its members), else as the default inventory does.
 */
function hookPart(set: string, word: LexWord, tables?: SlotTables): string | undefined {
  const key = hookMemberKey(set);
  invariant(key !== undefined, `${set} is no hook set`);
  const job = hookMembersOf(word)?.[key];
  if (job === undefined) return undefined;
  const source = HOOK_MEMBER_SETS[key];
  const inventory = tables?.inventory && Object.hasOwn(tables.inventory.sets, source) ? tables.inventory : defaultFormInventory();
  return formOfJob(inventory, source, job);
}

/** A word part's code as the tables' inventory spells it through its part's sets (`spellCode`); the code itself with no inventory. */
const spelled = (part: CodePart, code: string | undefined, tables: SlotTables | undefined, pos?: Pos): string | undefined =>
  code === undefined || !tables?.inventory ? code : spellCode(codeSets(part), code, tables.inventory, pos === undefined ? undefined : { pos });

/** The part of a word a code table row's members spell, its code as the tables' inventory spells it, by the row's part. */
function codePartReader(row: CodeSetRow): (word: LexWord, tables?: SlotTables) => string | undefined {
  switch (row.part) {
    // An act word is a whole word (`yem`), after its role letter.
    case "word":
      return (word) => (word.family.kind === "joinMarker" && (row.after === undefined || (word.pos !== undefined && row.after.includes(word.pos))) ? word.raw : undefined);
    case "sense":
      return overlayForm;
    // A pronoun's member (`pronounShape`, classify.ts: `listener` in `zawan`) as the tables' inventory spells it; a
    // one-root content word that is no member, its root, ending and plural `-x` as codes, which no member's spelling matches.
    case "rootEnding":
      return (word, tables) => {
        const inventory = tables?.inventory && Object.hasOwn(tables.inventory.sets, row.set) ? tables.inventory : defaultFormInventory();
        if (word.pronoun !== undefined) return formOfJob(inventory, "closed.pronoun", word.pronoun);
        if (word.family.kind !== "content" || word.family.roots.length !== 1) return undefined;
        const code = `${word.family.roots[0]}${word.ending ? endingCode(word.ending) : ""}${row.plural && word.plural ? "x" : ""}`;
        return (tables?.inventory ? codeMember(codeSets("rootEnding"), code, tables.inventory)?.member : undefined) ?? code;
      };
    case "series":
      return (word, tables) => (word.family.kind === "joinMarker" ? spelled("series", seriesCode(word.family.series), tables) : undefined);
    case "ending":
      return (word, tables) => spelled("ending", word.ending === undefined ? undefined : endingCode(word.ending), tables);
    // A join's series and ending (`restrictorShape`, classify.ts): the member whose job names them (series-parts.ts) as
    // the tables' inventory spells it; a join no member holds on its role letter is its series and ending so spelled,
    // which no member's spelling then matches.
    case "seriesEnding":
      return (word, tables) => {
        if (word.family.kind !== "joinMarker") return undefined;
        const inventory = tables?.inventory ?? codeInventory();
        const found = word.ending === undefined ? undefined : jobOfParts(codeSets("seriesEnding").filter(isPartsSet), word.family.series, word.ending);
        const after = found && codeRow(found.set).after;
        if (found && (after === undefined || (word.pos !== undefined && after.includes(word.pos)))) return formOfJob(inventory, found.set, found.job);
        return seriesSpelling(word.family.series, inventory) + (word.ending ? endingSpelling(word.ending, inventory) : "");
      };
    // A hook's member in the row's set (hook-members.ts `hookMemberKey`) as the tables' inventory spells its job, so a
    // trade of one hook set moves only that set's members; a hook the set does not hold has none.
    case "hook":
      return (word, tables) => hookPart(row.set, word, tables);
    case "roleLetter":
      return (word, tables) => spelled("roleLetter", word.pos === undefined ? undefined : roleCode(word.pos), tables);
    default:
      return assertNever(row.part);
  }
}

/**
 * The sets a slot's `set` may name, by the part of the word their members spell: each set of the code table a slot
 * reads on a word, by its row's part (`codePartReader`), and the sets below. No row field says which part, so the set
 * does; a set not listed here is a build error that names the row. A part that reads the overlay tables (a holder's
 * host kind) is read with the tables the site passes, and is an error with none.
 */
const SET_PARTS: Partial<Record<SetName, (word: LexWord, tables?: SlotTables) => string | undefined>> = {
  ...Object.fromEntries(CODE_TABLE.filter((row) => row.slot !== false).map((row) => [row.set, codePartReader(row)])),
  // A holder's host kind (`evidential` for `thabel` in `thabelazawan`), as `holderKind` reads it.
  "parser.HOLDER_HOST_KINDS": (word, tables) => holderKind(word, tablesFor("parser.HOLDER_HOST_KINDS", tables)),
  // The directive act words are whole words (`yol`, `yum`): an act word's spelling, as `whenAct` reads it (enforce-act.ts).
  "parser.DIRECTIVE_ACTS": (word) => (word.family.kind === "joinMarker" && word.pos === ROLE.act ? word.raw : undefined),
  // A published linker is a one-root content word's root and ending (`ahol`), as `linkerEnglish` reads it (linkers.ts).
  "parser.LINKER_ENGLISH": (word) =>
    word.family.kind === "content" && word.family.roots.length === 1 ? word.family.roots[0]! + (word.ending ? endingCode(word.ending) : "") : undefined,
};

/** Each set's members in an inventory, built once per set. */
const inventoryMembers = perInventory((inventory) => {
  const built = new Map<string, readonly string[]>();
  return (set: string): readonly string[] => {
    if (!built.has(set)) built.set(set, Object.values(membersByJob(inventory, set)));
    return built.get(set)!;
  };
});

/**
 * A set's members: the inventory's, where the site passes tables and their inventory holds the set; else the generated
 * members, which a construction group (`parser.FORCE_CONSTRUCTIONS`) and a kind set (`parser.HOLDER_HOST_KINDS`) are in
 * every inventory.
 */
function setMembers(set: SetName, tables?: SlotTables): readonly string[] {
  const inventory = tables?.inventory;
  if (inventory && Object.hasOwn(inventory.sets, set)) return inventoryMembers(inventory)(set);
  // fallback: a site that passes no tables reads the default spellings, as every engine does
  return membersOf(set);
}

/**
 * A slot's `root` as its set spells it in the tables' inventory. A row writes a member as the default inventory spells
 * it (`abel`), which names the member's job; a traded inventory spells that job its own way.
 */
function memberRoot(slot: Slot, tables?: SlotTables): string {
  const inventory = tables?.inventory;
  const set = slot.set!;
  // A set keyed by job (expand.ts `isKeyedByJob`): the root is the member's job, spelled as the inventory spells it.
  if (isKeyedByJob(set)) return formOfJob(inventory && Object.hasOwn(inventory.sets, set) ? inventory : defaultFormInventory(), set, slot.root!);
  if (!inventory || !Object.hasOwn(inventory.sets, set)) return slot.root!;
  const job = jobOfFormIn(defaultFormInventory(), set, slot.root!);
  return job === undefined ? slot.root! : formOfJob(inventory, set, job);
}

/** The overlay tables a part or field reads: an error when the site passes none. */
function tablesFor(what: string, tables: SlotTables | undefined): Pick<ClassifyTables, "overlays"> {
  if (!tables?.overlays) throw new Error(`a slot's ${what} reads the overlay tables: the site passes none`);
  return { overlays: tables.overlays };
}

/** Whether the slot readers read a set's members on a word (SET_PARTS): a set with none is refused in a slot. */
export const readsSet = (set: SetName): boolean => SET_PARTS[set] !== undefined;

/** The part of the word a set's members spell (SET_PARTS); `checkSlot` refuses a set with none. */
const setPart = (set: SetName, word: LexWord, tables?: SlotTables): string | undefined => SET_PARTS[set]!(word, tables);

/**
 * Whether a slot's `root` is a member of its `set`: a set row's member row (expand.ts) gives the member as its root,
 * so the root is read as the set's part (`abel` for `thabel` in an `overlay.*` set), not as `slotRoot` reads it. A set
 * keyed by job gives the member's job (`isMemberJob`).
 */
const rootIsMember = (slot: Slot): boolean =>
  slot.set !== undefined && slot.root !== undefined && (isKeyedByJob(slot.set) ? isMemberJob(slot.set, slot.root) : setMembers(slot.set).includes(slot.root));

/**
 * The seam a hooked join carries, by its hook's ending: `rx` in `zerxual`, `mx` in `zemxual`, and `lx` in `zexual`,
 * where the `-l` hook's `l` is not spelled; and a numeric prefix's approximate seam, `mx` in `zragemxezuyel`
 * (numeric-derivation.md). `x` stays the holder seam.
 */
function joinSeam(word: LexWord): string | undefined {
  if (word.family.kind === "x" && word.family.xFamily === "numeric" && word.family.approx) return "mx";
  const hook = word.family.kind === "joinMarker" ? word.family.hook : undefined;
  if (!hook) return undefined;
  const { ending } = hookParts(hook);
  return ending === ENDING.resume || ending === ENDING.abstract || ending === ENDING.concrete ? `${endingCode(ending)}x` : undefined;
}

/** The hooked-join seams `joinSeam` gives. */
const JOIN_SEAMS: readonly string[] = ["rx", "mx", "lx"];

/** A slot the parser can read, or a build error that names the row. */
export function checkSlot(id: string, slot: Slot): void {
  const extra = Object.keys(slot).filter((key) => !SLOT_FIELDS.has(key));
  if (extra.length) throw new Error(`grammar row ${id}: the parser cannot read slot field ${extra.join(", ")}`);
  if (slot.seam !== undefined && slot.seam !== "x" && !JOIN_SEAMS.includes(slot.seam)) throw new Error(`grammar row ${id}: the parser reads only the holder seam (seam "x") and a hooked join's "rx", "mx" and "lx"`);
  if (slot.kind === "act" || slot.notKind?.includes("act")) throw new Error(`grammar row ${id}: the parser reads only the hook, stand-in and linker kinds`);
  const bodyExtra = Object.keys(slot.body ?? {}).filter((key) => !BODY_FIELDS.has(key));
  if (bodyExtra.length) throw new Error(`grammar row ${id}: the parser cannot read number body field ${bodyExtra.join(", ")}`);
  const badUnit = slot.unit?.find((unit) => !(UNIT_KINDS as readonly string[]).includes(unit));
  if (badUnit !== undefined) throw new Error(`grammar row ${id}: the parser reads no unit kind ${badUnit}`);
  if (slot.set !== undefined && !SET_PARTS[slot.set]) throw new Error(`grammar row ${id}: the parser cannot read set ${slot.set} in a slot (no word part for it in SET_PARTS)`);
  if (slot.notSet !== undefined && !SET_PARTS[slot.notSet]) throw new Error(`grammar row ${id}: the parser cannot read set ${slot.notSet} in a slot's notSet (no word part for it in SET_PARTS)`);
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
function holderKind(word: LexWord, tables: Pick<ClassifyTables, "overlays">): string | undefined {
  const family = word.family;
  if (family.kind !== "x" || family.xFamily !== "holder") return undefined;
  return tables.overlays.get(overlayKey(roleCode(ROLE.stance), `${family.leftRoots[0]}${family.grade}`))?.kind;
}

/** Whether the word has the slot's `root`: its set's member (`rootIsMember`), else its root as `slotRoot` reads it. */
const rootMatches = (slot: Slot, word: LexWord, tables?: SlotTables): boolean =>
  rootIsMember(slot) ? setPart(slot.set!, word, tables) === memberRoot(slot, tables) : slotRoot(word) === slot.root;

/** A slot's form fields: part letter, ending, root, bracket, set, hook vowels, seam and `bl`. */
function formMatches(slot: Slot, word: LexWord, tables?: SlotTables): boolean {
  if (slot.letters && (word.pos === undefined || !slotRoles(slot.letters).includes(word.pos))) return false;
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
  if (slot.set !== undefined && !setMembers(slot.set, tables).includes(setPart(slot.set, word, tables) ?? "")) return false;
  // A hook's vowel part, apart from its ending, by its member's column (a hooked join's hook part: `at` for `zerxual`).
  if (slot.vowels) {
    const column = hookPartsOf(word)?.column;
    if (column === undefined || !slot.vowels.includes(column)) return false;
  }
  // The `x` seam: the word carries a holder (holder.md#naming-a-holder).
  if (slot.seam === "x" && !(word.family.kind === "x" && word.family.xFamily === "holder")) return false;
  // The `rx`, `mx` and `lx` seams: a hooked join on an `-r`, `-m` or `-l` hook (hooked-joins.md#hooked-joins-hooks).
  if (slot.seam !== undefined && JOIN_SEAMS.includes(slot.seam) && joinSeam(word) !== slot.seam) return false;
  if (slot.notBl && word.bl) return false;
  if (slot.bl && !word.bl) return false;
  return true;
}

/** A slot's part fields: the x-family parts, a pointer's vowel and part, tag count, number body, landmark and plural. */
function partsMatch(slot: Slot, word: LexWord, bind?: AnaphorBind): boolean {
  // The x-family parts (sakes.md#word-shape, label-seams.md#reach-vowels): a word with no x family has none of them.
  if (slot.stanceVowel !== undefined && !stanceMatches(slot.stanceVowel, word)) return false;
  if (slot.horizon !== undefined && !(xParts(word) && Boolean(xParts(word)!.horizon) === slot.horizon)) return false;
  // Any root on that side, not the whole list (`labelReachArrow`'s `some`); a holder has one root on each side.
  if (slot.leftRoots && !xParts(word)?.leftRoots.some((root) => slot.leftRoots!.includes(root))) return false;
  if (slot.rightRoots && !xParts(word)?.rightRoots?.some((root) => slot.rightRoots!.includes(root))) return false;
  // A role pointer's event vowel and a part consonant (pronouns.md#role-pointers, roles.md#role-compounds): a word with none never matches.
  if (slot.pointerVowel && !listed(slot.pointerVowel, pointerVowelOf(word, bind))) return false;
  if (slot.part && !listed(slotRoles(slot.part), partOf(word, bind))) return false;
  // How many tags a tag pronoun names (`zwaol`, a pair, names two; tag-pronouns.md#tag-pairs).
  if (slot.tagVowels !== undefined && !(word.family.kind === "tag" && word.family.vowels.length === slot.tagVowels)) return false;
  // A number body: the word is a number whose body every field picks out (`ro` for `#`; number-body.ts).
  if (slot.body && !bodyMatches(slot.body, word)) return false;
  // A lateral with a landmark (`gewuhothel`): a viewpoint lateral, no anchor root.
  if (slot.landmark && !(word.family.kind === "x" && word.family.landmark)) return false;
  // The plural `-x` (`zwalx`: ending `l`, plural), or none.
  if (slot.plural !== undefined && Boolean(word.plural) !== slot.plural) return false;
  return true;
}

/** A slot's kind fields: kind, job, set exclusion, reading, answer, family, overlay kind and holder kind. */
function kindMatches(slot: Slot, word: LexWord, job?: HookJob, tables?: SlotTables): boolean {
  // The `hook` kind: any hook form, a vowel part and an ending (`{ kind: "hook", endings: ["n"] }` is the `-n` hooks).
  if (slot.kind === "hook" && word.family.kind !== "hook") return false;
  if (slot.kind === "linker" && !isLinkerWord(word)) return false;
  // `notKind`: the word is of none of these kinds (the unit before a stacked point-back hook is no hook and no linker).
  if (slot.notKind?.some((kind) => ofKind(word, kind))) return false;
  if (slot.job && !(job !== undefined && slot.job.includes(job))) return false;
  // `set`'s twin: the part the set reads is no member; a word it reads no part of is none.
  if (slot.notSet !== undefined && setMembers(slot.notSet, tables).includes(setPart(slot.notSet, word, tables) ?? "")) return false;
  // The lexicon's reading, a say word's answer, and the family kind (bars.md#bars, contrary-to.md#contrary-to-stance).
  if (slot.reading && !slot.reading.includes(word.reading)) return false;
  if (slot.answer && !listed(slot.answer, word.family.kind === "say" ? word.family.answer : undefined)) return false;
  if (slot.family && !slot.family.includes(word.family.kind)) return false;
  // A closed overlay's kind, and a holder's host's: a word with neither never matches.
  if (slot.overlayKind && !listed<string>(slot.overlayKind, word.overlay?.kind)) return false;
  if (slot.holderKind) {
    if (!listed<string>(slot.holderKind, holderKind(word, tablesFor("holderKind", tables)))) return false;
  }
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

/** The parser's unit kind a row's unit kind names: a row names the `adverb` unit by its letters (forms-job-role-letters-rows removes this). */
function rowUnitKind(kind: UnitKind): Unit["kind"] {
  return kind === roleCode(ROLE.adverb) ? ROLE.adverb : (kind as Exclude<UnitKind, "h">);
}

/**
 * Whether a unit is one a slot picks out, where the site hands over a unit: its kind is one of `unit`, it hosts a `/b/`
 * as `hosts` says (a predicate's or an `/h/` word's package; any other unit never matches `hosts`), and the slot's
 * word fields hold on its own word (`unitWord`), a hook's with its job. A slot with a word field never picks out a
 * unit with no word of its own (a phrase, an island, a join).
 */
export function unitMatches(slot: Slot, unit: Unit, tables?: SlotTables): boolean {
  const { unit: kinds, hosts, ...rest } = slot;
  if (kinds && !kinds.some((kind) => rowUnitKind(kind) === unit.kind)) return false;
  if (hosts !== undefined) {
    const hosted = unit.kind === "predicate" ? unit.adj.hosted : unit.kind === ROLE.adverb ? unit.unit.hosted : undefined;
    if ((unit.kind !== "predicate" && unit.kind !== ROLE.adverb) || Boolean(hosted) !== hosts) return false;
  }
  if (!Object.keys(rest).length) return true;
  const word = unitWord(unit);
  return word !== undefined && slotMatches(rest, word, unit.kind === "hook" ? unit.job : undefined, undefined, tables);
}
