/**
 * The members a hook word is, one per `hook` set of the code table its spelling is in, by job (grammar-tables.md#code-table).
 * A hook spelling can be a member of several sets (`al` is the *add* discourse hook and the *in* extra-noun hook), and
 * a trade of one set alone respells only that set's member, so a hook word holds each set's member apart and a reader
 * asks for the set its position reads (`hookMember`). The sets that share `parser.HOOK_EXTRA_NOUN`'s members
 * (`parser.POINT_BACK_HOOKS`, `parser.TIME_HOOKS`, `parser.EXTRA_NOUN_HOOKS`) read `extraNoun`. Uses no Node API, since
 * the site bundles the parser.
 */
import { invariant } from "../assert.js";
import { codeText, jobOfText, perInventory, type FormInventory } from "../forms/inventory.js";
import { asSpelling, type Code, type CodeText, type Spelling } from "../forms/spelling.js";
import type { ParserSpanVowelsJob } from "../grammar/sets.generated.js";
import { ENDING, endingText } from "./ending-jobs.js";
import { memberCode, memberOfSpelling, type MemberJob } from "./set-jobs.js";
import type { Ending } from "./types.js";

/** Each key of `HookMembers` and the `hook` set it holds the member of, in the code table's order. */
export const HOOK_MEMBER_SETS = {
  discourseHook: "closed.discourseHook",
  pointBackHook: "closed.pointBackHook",
  extraNoun: "parser.HOOK_EXTRA_NOUN",
  range: "parser.RANGE_MEMBER_CONSTRUCTIONS",
} as const;

/** A key of `HookMembers`: the hook set a reader asks for. */
export type HookMemberKey = keyof typeof HOOK_MEMBER_SETS;

/** The hook set a `HookMembers` key holds. */
export type HookMemberSet<K extends HookMemberKey> = (typeof HOOK_MEMBER_SETS)[K];

/** A hook word's member in each hook set its spelling is in, by job; a set it is not in has no key. */
export type HookMembers = { readonly [K in HookMemberKey]?: MemberJob<HookMemberSet<K>> };

const KEYS = Object.keys(HOOK_MEMBER_SETS) as HookMemberKey[];

/** The members a hook spelled `form` in `inventory` is, one per set holding it. */
export function hookMembersOfSpelling(form: Spelling, inventory: FormInventory): HookMembers {
  return membersBy((set) => memberOfSpelling(set, form, inventory));
}

/** The members a hook whose code is `code` is, one per set that the tree spells a member of alike: two such sets may share no member's code. */
export function hookMembersOfCode(code: Code): HookMembers {
  return hookMembersOfText(codeText(code));
}

/** The members a hook the tree's own data or a reading writes as `text` (`hookText`) is, one per set holding it. */
export function hookMembersOfText(text: string): HookMembers {
  return membersBy((set) => jobOfText(set, text) as never);
}

/**
 * The hook sets' spellings in `inventory`, as one text: two inventories with the same text read every hook word as the
 * same members, so they may share a word parser's memo (`wordParserOf`, word.ts). A set the inventory does not hold is
 * left out.
 */
export const hookSetsText = perInventory((inventory): string => JSON.stringify(KEYS.map((key) => Object.entries(inventory.sets[HOOK_MEMBER_SETS[key]] ?? {}))));

function membersBy(find: (set: HookMemberSet<HookMemberKey>) => string | undefined): HookMembers {
  const out: Partial<Record<HookMemberKey, string>> = {};
  for (const key of KEYS) {
    const job = find(HOOK_MEMBER_SETS[key]);
    if (job !== undefined) out[key] = job;
  }
  return out as HookMembers;
}

/**
 * The code of a hook word: its member's in the first set holding it, for a word built from its parts, whatever set it
 * sits in; a reader of one set's member asks `hookCodeIn` or reads its key, and one of its vowels or ending
 * `hookParts`. Every spelling the word grammar reads as a hook is in some set, so one in none throws.
 */
export function hookCode(members: HookMembers): Code {
  for (const key of KEYS) {
    const job = members[key];
    if (job !== undefined) return memberCode(HOOK_MEMBER_SETS[key], job as never);
  }
  throw new Error(`a hook word in no hook set: ${JSON.stringify(members)}`);
}

/** A hook word's letters as text (`codeText` of `hookCode`: `al` for `{ discourseHook: "add", extraNoun: "in" }`), for a reading's value, a key or a message. */
export function hookText(members: HookMembers): CodeText {
  return codeText(hookCode(members));
}

/**
 * The name a hook's construction id and its rows give it (`hook.add` for `al`): its member's job in the first set
 * holding it, as `hookCode` takes that set's code. A job repeated across the sets (`withIt`, `throughThere`) names the
 * same spelling in each, so no two hooks share a name.
 */
export function hookMemberName(members: HookMembers): string {
  for (const key of KEYS) {
    const job = members[key];
    if (job !== undefined) return job;
  }
  throw new Error(`a hook word in no hook set: ${JSON.stringify(members)}`);
}

/** The members an extra-noun hook (a hook prefix's, a hook compound's) is, in every hook set its spelling is in. */
export const extraNounMembers = (job: MemberJob<"parser.HOOK_EXTRA_NOUN">): HookMembers => hookMembersOfCode(extraNounCode(job));

/**
 * The key of `HookMembers` a `hook` set of the code table reads (`extraNoun` for `parser.TIME_HOOKS`, which shares its
 * members), or undefined for a set that is no hook set.
 */
export function hookMemberKey(set: string): HookMemberKey | undefined {
  const key = KEYS.find((k) => HOOK_MEMBER_SETS[k] === set);
  if (key) return key;
  return SAME_AS_EXTRA_NOUN.has(set) ? "extraNoun" : undefined;
}

/** The sets of the code table whose members are `parser.HOOK_EXTRA_NOUN`'s (`same:`). */
const SAME_AS_EXTRA_NOUN: ReadonlySet<string> = new Set(["parser.POINT_BACK_HOOKS", "parser.TIME_HOOKS", "parser.EXTRA_NOUN_HOOKS"]);

/** The code of an extra-noun hook (a hook prefix's, a hook compound's). */
export function extraNounCode(job: MemberJob<"parser.HOOK_EXTRA_NOUN">): Code {
  return memberCode("parser.HOOK_EXTRA_NOUN", job);
}

/** An extra-noun hook's letters as text (`codeText`: `al` for `in`), for a reading's value, a key or a message. */
export function extraNounText(job: MemberJob<"parser.HOOK_EXTRA_NOUN">): CodeText {
  return codeText(extraNounCode(job));
}

/** The code of `members` in the set `key` names, or undefined when not in it. */
export function hookCodeIn(members: HookMembers, key: HookMemberKey): Code | undefined {
  const job = members[key];
  return job === undefined ? undefined : memberCode(HOOK_MEMBER_SETS[key], job as never);
}

/**
 * A hook's vowel part, named by its column of the extra-noun grid (hooks.md#extra-noun): the job of the column's `-l`
 * hook (`on` for `ael`, `aem`, `aen` and `aer`). A row's hook `vowels` and each reader that compares a hook's vowels
 * with a group or with another hook's name the column, never letters, so a trade of a hook set moves none of them.
 */
export type HookColumn = "in" | "at" | "from" | "for" | "on" | "toward" | "outOf" | "through" | "using" | "against";

/** A hook member's column and ending, by its job (`hookParts`). */
export type HookParts = { readonly column: HookColumn; readonly ending: Ending };

const parts = (column: HookColumn, ending: Ending): HookParts => ({ column, ending });

/** Each hook set's members' parts, by job: as the tree spelled them when the hook sets were first read by job. */
const HOOK_PARTS: { readonly [K in HookMemberKey]: Readonly<Record<MemberJob<HookMemberSet<K>>, HookParts>> } = {
  discourseHook: {
    add: parts("in", ENDING.concrete),
    addOpen: parts("in", ENDING.abstract),
    addToEarlier: parts("in", ENDING.resume),
    backToMain: parts("at", ENDING.resume),
    dropLast: parts("from", ENDING.resume),
    except: parts("from", ENDING.concrete),
    exceptOpen: parts("from", ENDING.abstract),
    goFurther: parts("using", ENDING.concrete),
    goFurtherOpen: parts("using", ENDING.abstract),
    instance: parts("on", ENDING.concrete),
    instanceOpen: parts("on", ENDING.abstract),
    replace: parts("at", ENDING.concrete),
    replaceOpen: parts("at", ENDING.abstract),
    restate: parts("for", ENDING.resume),
    reword: parts("for", ENDING.concrete),
    rewordOpen: parts("for", ENDING.abstract),
  },
  pointBackHook: {
    forThat: parts("for", ENDING.resume),
    fromThere: parts("from", ENDING.resume),
    inThere: parts("in", ENDING.resume),
    onIt: parts("on", ENDING.resume),
    there: parts("at", ENDING.resume),
    throughThere: parts("through", ENDING.resume),
    withIt: parts("using", ENDING.resume),
  },
  extraNoun: {
    against: parts("against", ENDING.concrete),
    againstNamed: parts("against", ENDING.named),
    amid: parts("in", ENDING.abstract),
    at: parts("at", ENDING.concrete),
    atNamed: parts("at", ENDING.named),
    awayFrom: parts("from", ENDING.abstract),
    by: parts("using", ENDING.abstract),
    byWayOf: parts("through", ENDING.abstract),
    contraryTo: parts("against", ENDING.abstract),
    for: parts("for", ENDING.concrete),
    forNamed: parts("for", ENDING.named),
    forThat: parts("for", ENDING.resume),
    from: parts("from", ENDING.concrete),
    fromNamed: parts("from", ENDING.named),
    fromThere: parts("from", ENDING.resume),
    in: parts("in", ENDING.concrete),
    inNamed: parts("in", ENDING.named),
    inTheDirectionOf: parts("toward", ENDING.abstract),
    inThere: parts("in", ENDING.resume),
    near: parts("at", ENDING.abstract),
    on: parts("on", ENDING.concrete),
    onIt: parts("on", ENDING.resume),
    onNamed: parts("on", ENDING.named),
    outFromAmong: parts("outOf", ENDING.abstract),
    outOf: parts("outOf", ENDING.concrete),
    outOfNamed: parts("outOf", ENDING.named),
    over: parts("on", ENDING.abstract),
    there: parts("at", ENDING.resume),
    through: parts("through", ENDING.concrete),
    throughNamed: parts("through", ENDING.named),
    throughThere: parts("through", ENDING.resume),
    toward: parts("toward", ENDING.concrete),
    towardNamed: parts("toward", ENDING.named),
    usedBy: parts("for", ENDING.abstract),
    using: parts("using", ENDING.concrete),
    usingNamed: parts("using", ENDING.named),
    withIt: parts("using", ENDING.resume),
  },
  range: {
    againstThere: parts("against", ENDING.resume),
    outOfThere: parts("outOf", ENDING.resume),
    throughThere: parts("through", ENDING.resume),
    towardThere: parts("toward", ENDING.resume),
    withIt: parts("using", ENDING.resume),
  },
};

/** The parts of `members`' member in the set `key` names, or undefined when it has none there. */
export function hookPartsIn(members: HookMembers, key: HookMemberKey): HookParts | undefined {
  const job = members[key];
  return job === undefined ? undefined : (HOOK_PARTS[key] as Readonly<Record<string, HookParts>>)[job];
}

/**
 * A hook word's column and ending: its member's in the first set holding it, as `hookCode` takes that set's code. A
 * reader of one set's position asks `hookPartsIn`.
 */
export function hookParts(members: HookMembers): HookParts {
  for (const key of KEYS) {
    const found = hookPartsIn(members, key);
    if (found) return found;
  }
  throw new Error(`a hook word in no hook set: ${JSON.stringify(members)}`);
}

/** The member of the set `key` names whose parts are `found`, or undefined when the set has none. */
export function hookMemberOfParts<K extends HookMemberKey>(key: K, found: HookParts): MemberJob<HookMemberSet<K>> | undefined {
  for (const [job, its] of Object.entries(HOOK_PARTS[key] as Readonly<Record<string, HookParts>>)) {
    if (its.column === found.column && its.ending === found.ending) return job as MemberJob<HookMemberSet<K>>;
  }
  return undefined;
}

/** The column's **-l** extra-noun hook. */
function columnHook(column: HookColumn): MemberJob<"parser.HOOK_EXTRA_NOUN"> {
  const job = hookMemberOfParts("extraNoun", { column, ending: ENDING.concrete });
  invariant(job !== undefined, () => `the hook column ${column} has no extra-noun hook on ${ENDING.concrete}`);
  return job;
}

/** A column's vowels as text (`ae`), as a reading's `values.series` shows a hook's. */
export function hookVowelsText(column: HookColumn): string {
  return extraNounText(columnHook(column)).slice(0, -endingText(ENDING.concrete).length);
}

/** The column whose vowels a reading's `values.series` writes as `vowels` (`hookVowelsText`), or undefined when none has them. */
export function hookColumnOfText(vowels: string): HookColumn | undefined {
  const job = jobOfText("parser.HOOK_EXTRA_NOUN", `${vowels}${endingText(ENDING.concrete)}`) as MemberJob<"parser.HOOK_EXTRA_NOUN"> | undefined;
  return job && hookPartsIn({ extraNoun: job }, "extraNoun")!.column;
}

/** A hook table's label by its hook's parts; undefined for a hook the table does not list. */
export type HookLabels = (found: HookParts) => string | undefined;

/** Each spelling-keyed hook table by its hooks' parts, per inventory (`hookLabels`). */
const labelsByParts = perInventory(() => new WeakMap<object, HookLabels>());

/**
 * A table keyed by hook spelling in `inventory` (`extraNoun`, `hookInClause`), read by each hook's column and ending,
 * which every hook set its spelling is in shares: a reading holds a hook so, and a table a trade respells reads alike.
 */
export function hookLabels(table: Readonly<Record<Spelling, string>>, inventory: FormInventory): HookLabels {
  const tables = labelsByParts(inventory);
  let labels = tables.get(table);
  if (!labels) {
    const byParts = new Map(Object.entries(table).map(([key, label]) => {
      const { column, ending } = hookParts(hookMembersOfSpelling(asSpelling(key), inventory));
      return [`${column} ${ending}`, label];
    }));
    tables.set(table, (labels = ({ column, ending }) => byParts.get(`${column} ${ending}`)));
  }
  return labels;
}

/** The two-vowel columns, whose hooks are the stacked hooks (extra-noun-hooks.md#extra-noun-stacked-vowels-and-loose-m). */
export const STACKED_COLUMNS: ReadonlySet<HookColumn> = new Set(["on", "toward", "outOf", "through", "using", "against"]);

/** The range hooks' columns, by their `parser.SPAN_VOWELS` job (ranges.md#ranges). */
export const SPAN_COLUMNS = {
  bothEndsIn: "toward",
  secondEndOut: "through",
  outsideOnly: "outOf",
  bothEndsOut: "against",
  inOrder: "using",
} as const satisfies Record<ParserSpanVowelsJob, HookColumn>;

/** The range hooks' columns (`SPAN_COLUMNS`). */
export const SPAN_COLUMN_SET: ReadonlySet<HookColumn> = new Set(Object.values(SPAN_COLUMNS));

/** The `parser.SPAN_VOWELS` job of a range hook's column, or undefined for a column no range hook has. */
export function spanJobOfColumn(column: HookColumn): ParserSpanVowelsJob | undefined {
  return (Object.keys(SPAN_COLUMNS) as ParserSpanVowelsJob[]).find((job) => SPAN_COLUMNS[job] === column);
}
