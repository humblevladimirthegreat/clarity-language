/**
 * The members a hook word is, one per `hook` set of the code table its spelling is in, by job (grammar-tables.md#code-table).
 * A hook spelling can be a member of several sets (`al` is the *add* discourse hook and the *in* extra-noun hook), and
 * a trade of one set alone respells only that set's member, so a hook word holds each set's member apart and a reader
 * asks for the set its position reads. Its code, its text and its members by spelling are the lookups of set-jobs.ts over
 * `HOOK_MEMBER_SETS` (`firstMemberText(HOOK_MEMBER_SETS, members)`). The sets that share `parser.HOOK_EXTRA_NOUN`'s members
 * (`parser.POINT_BACK_HOOKS`, `parser.TIME_HOOKS`, `parser.EXTRA_NOUN_HOOKS`) read `extraNoun`. Uses no Node API, since
 * the site bundles the parser.
 */
import { invariant } from "../assert.js";
import { codesIn, defaultFormInventory, type FormInventory, perInventory } from "./inventory.js";
import { ENDING } from "../grammar/jobs.generated.js";
import type { ParserSpanVowelsJob } from "../grammar/sets.generated.js";
import { firstMemberKey, type GroupMembers, memberCode, memberCodeAt, type MemberJob, memberJobs, memberOfTextIn, memberPart, membersOfCode, memberSpelling, memberText } from "./set-jobs.js";
import type { Spelling } from "./spelling.js";
import type { VowelJob } from "./vowel-parts.js";
import type { Ending } from "../parse/types.js";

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
export type HookMembers = GroupMembers<typeof HOOK_MEMBER_SETS>;

const KEYS = Object.keys(HOOK_MEMBER_SETS) as HookMemberKey[];

/**
 * The hook sets' spellings in `inventory`, as one text: two inventories with the same text read every hook word as the
 * same members, so they may share a word parser's memo (`wordParserOf`, word.ts). A set the inventory does not hold is
 * left out.
 */
export const hookSetsText = perInventory((inventory): string => JSON.stringify(KEYS.map((key) => Object.entries(inventory.sets[HOOK_MEMBER_SETS[key]] ?? {}))));

/**
 * The name a hook's construction id and its rows give it (`hook.add` for `al`): its member's job in the first set
 * holding it, as `firstMemberCode` takes that set's code. A job repeated across the sets (`withIt`, `throughThere`) names the
 * same spelling in each, so no two hooks share a name.
 */
export function hookMemberName(members: HookMembers): string {
  return members[firstMemberKey(HOOK_MEMBER_SETS, members)]!;
}

/** The members an extra-noun hook (a hook prefix's, a hook compound's) is, in every hook set its spelling is in. */
export const extraNounMembers = (job: MemberJob<"parser.HOOK_EXTRA_NOUN">): HookMembers => membersOfCode(HOOK_MEMBER_SETS, memberCode("parser.HOOK_EXTRA_NOUN", job));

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

/**
 * A hook member's column of the extra-noun grid and its ending, by its job (`hookParts`). The column is the hook's vowels,
 * a member of the vowel series (hooks.md#extra-noun; `openFront` for `ael`, `aem`, `aen` and `aer`), which a row's hook
 * `vowels` and each reader that compares a hook's vowels with a group or with another hook's name by job, never by
 * letters. A trade of the vowel series or the endings moves no hook's parts, and one that gives a hook another's parts
 * gives it that hook's column too.
 */
export type HookParts = { readonly column: VowelJob; readonly ending: Ending };

/**
 * Each hook set's members' parts, by job, read once: a form table's from the parts it states, a closed hook's from the
 * parse of the word its data file spells (`hookSpellingParts`).
 */
const partsByJob = perInventory((inventory): ReadonlyMap<HookMemberKey, ReadonlyMap<string, HookParts>> => {
  const stated = <S extends "parser.HOOK_EXTRA_NOUN" | "parser.RANGE_MEMBER_CONSTRUCTIONS">(set: S): Map<string, HookParts> =>
    new Map(memberJobs(set).map((job) => {
      const [column, ending] = [memberPart(set, job, "form.vowelSeries"), memberPart(set, job, "parser.WORD_ENDING_CONSTRUCTIONS")];
      invariant(column && ending, () => `${set}.${job} states no vowels and ending, as a hook is made of`);
      return [job, { column, ending }];
    }));
  const parsed = <S extends "closed.discourseHook" | "closed.pointBackHook">(set: S): Map<string, HookParts> =>
    new Map(memberJobs(set).map((job) => {
      const { vowels, ending } = hookSpellingParts(memberSpelling(set, job, inventory), inventory);
      return [job, { column: vowels, ending }];
    }));
  return new Map([
    ["discourseHook", parsed(HOOK_MEMBER_SETS.discourseHook)],
    ["pointBackHook", parsed(HOOK_MEMBER_SETS.pointBackHook)],
    ["extraNoun", stated(HOOK_MEMBER_SETS.extraNoun)],
    ["range", stated(HOOK_MEMBER_SETS.range)],
  ]);
});

/** The parts of the members of the hook set `key` names, by job. */
function partsOfSet(key: HookMemberKey): ReadonlyMap<string, HookParts> {
  // default inventory: a member's parts are the tree's, and a traded inventory moves its spelling alone
  return partsByJob(defaultFormInventory()).get(key)!;
}

/** Whether a hook gives its landmark a time reading (*since*, *while*; hooks.md#since): its extra-noun member is in `parser.TIME_HOOKS`. */
export function isTimeHook(members: HookMembers): boolean {
  const code = memberCodeAt(HOOK_MEMBER_SETS, members, "extraNoun");
  return code !== undefined && codesIn("parser.TIME_HOOKS").has(code);
}

/** The parts of `members`' member in the set `key` names, or undefined when it has none there. */
export function hookPartsIn(members: HookMembers, key: HookMemberKey): HookParts | undefined {
  const job = members[key];
  return job === undefined ? undefined : partsOfSet(key).get(job);
}

/**
 * A hook word's column and ending: its member's in the first set holding it, as `firstMemberCode` takes that set's code. A
 * reader of one set's position asks `hookPartsIn`.
 */
export function hookParts(members: HookMembers): HookParts {
  return hookPartsIn(members, firstMemberKey(HOOK_MEMBER_SETS, members))!;
}

/** The member of the set `key` names whose parts are `found`, or undefined when the set has none. */
export function hookMemberOfParts<K extends HookMemberKey>(key: K, found: HookParts): MemberJob<HookMemberSet<K>> | undefined {
  for (const [job, its] of partsOfSet(key)) {
    if (its.column === found.column && its.ending === found.ending) return job as MemberJob<HookMemberSet<K>>;
  }
  return undefined;
}

/** A column's vowels as text (`ae`), as a reading's `values.series` shows a hook's. */
export function hookVowelsText(column: VowelJob): string {
  return memberText("form.vowelSeries", column);
}

/** A column's extra-noun hook on **-l** as text (`ael`): its relation as a free hook writes it. */
export function columnHookText(column: VowelJob): string {
  const job = hookMemberOfParts("extraNoun", { column, ending: ENDING.concrete });
  invariant(job !== undefined, () => `the hook column ${column} has no extra-noun hook on ${ENDING.concrete}`);
  return memberText("parser.HOOK_EXTRA_NOUN", job);
}

/** The column whose vowels a reading's `values.series` writes as `vowels` (`hookVowelsText`), or undefined when none has them. */
export function hookColumnOfText(vowels: string): VowelJob | undefined {
  return memberOfTextIn("form.vowelSeries", vowels);
}

/** Each hook an inventory can spell, by its spelling: a member of the vowel series, then an ending a hook word takes (`HookForm`, shape-rows.ts). */
const partsBySpelling = perInventory((inventory): ReadonlyMap<string, { readonly vowels: VowelJob; readonly ending: Ending }> => {
  const endings = [ENDING.concrete, ENDING.abstract, ENDING.named, ENDING.resume];
  return new Map(
    memberJobs("form.vowelSeries").flatMap((vowels) =>
      endings.map((ending) => [memberSpelling("form.vowelSeries", vowels, inventory) + memberSpelling("parser.WORD_ENDING_CONSTRUCTIONS", ending, inventory), { vowels, ending }] as const),
    ),
  );
});

/**
 * The vowels and the ending of a hook spelled `form` in `inventory`, by job: the parse of the hook, which a trade of
 * whole hooks gives the parts of the hook whose spelling it takes. Throws on a spelling that is no hook's.
 */
export function hookSpellingParts(form: Spelling, inventory: FormInventory): { readonly vowels: VowelJob; readonly ending: Ending } {
  const found = partsBySpelling(inventory).get(form);
  invariant(found, () => `inventory ${inventory.name}: ${form} is no vowels of the series and an ending, as a hook is`);
  return found;
}

/** A hook table's label by its hook's parts; undefined for a hook the table does not list. */
export type HookLabels = (found: HookParts) => string | undefined;

/** Each range hook column's `parser.SPAN_VOWELS` job, from the vowels its member is made of (ranges.md#ranges). */
const spanJobs = perInventory((_inventory): ReadonlyMap<VowelJob, ParserSpanVowelsJob> =>
  new Map(memberJobs("parser.SPAN_VOWELS").map((job) => {
    const column = memberPart("parser.SPAN_VOWELS", job, "form.vowelSeries");
    invariant(column, () => `parser.SPAN_VOWELS.${job} names no member of the vowel series`);
    return [column, job];
  })));

/** The `parser.SPAN_VOWELS` job of a range hook's column, or undefined for a column no range hook has. */
export function spanJobOfColumn(column: VowelJob): ParserSpanVowelsJob | undefined {
  // default inventory: a member's parts are the tree's, and a traded inventory moves its spelling alone
  return spanJobs(defaultFormInventory()).get(column);
}
