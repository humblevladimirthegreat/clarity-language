/**
 * The members a hook word is, one per `hook` set of the code table its spelling is in, by job (grammar-tables.md#code-table).
 * A hook spelling can be a member of several sets (`al` is the *add* discourse hook and the *in* extra-noun hook), and
 * a trade of one set alone respells only that set's member, so a hook word holds each set's member apart and a reader
 * asks for the set its position reads (`hookMember`). The sets that share `parser.HOOK_EXTRA_NOUN`'s members
 * (`parser.POINT_BACK_HOOKS`, `parser.TIME_HOOKS`, `parser.EXTRA_NOUN_HOOKS`) read `extraNoun`. Uses no Node API, since
 * the site bundles the parser.
 */
import type { FormInventory } from "../forms/inventory.js";
import { memberCode, memberOfCodeIn, memberOfSpelling, type MemberJob } from "./set-jobs.js";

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
export function hookMembersOfSpelling(form: string, inventory: FormInventory): HookMembers {
  return membersBy((set) => memberOfSpelling(set, form, inventory));
}

/** The members a hook whose letters are `code` is (each set's default spelling, the word parser's reading). */
export function hookMembersOfCode(code: string): HookMembers {
  return membersBy((set) => memberOfCodeIn(set, code));
}

function membersBy(find: (set: HookMemberSet<HookMemberKey>) => string | undefined): HookMembers {
  const out: Partial<Record<HookMemberKey, string>> = {};
  for (const key of KEYS) {
    const job = find(HOOK_MEMBER_SETS[key]);
    if (job !== undefined) out[key] = job;
  }
  return out as HookMembers;
}

/** Whether two hook words are the same members. */
export function sameHookMembers(a: HookMembers, b: HookMembers): boolean {
  return KEYS.every((key) => a[key] === b[key]);
}

/**
 * The code of a hook word: the default spelling of its member in the first set holding it (`al` for `{ discourseHook:
 * "add", extraNoun: "in" }`), for a reader of a hook's vowels or ending, or its id, whatever set it sits in; a reader of
 * one set's member asks `hookCodeIn` or reads its key. Every spelling the word grammar reads as a hook is in some set,
 * so one in none throws.
 */
export function hookCode(members: HookMembers): string {
  for (const key of KEYS) {
    const job = members[key];
    if (job !== undefined) return memberCode(HOOK_MEMBER_SETS[key], job as never);
  }
  throw new Error(`a hook word in no hook set: ${JSON.stringify(members)}`);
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

/** The code of an extra-noun hook (a hook prefix's, a hook compound's): its job's default spelling (`al` for `in`). */
export function extraNounCode(job: MemberJob<"parser.HOOK_EXTRA_NOUN">): string {
  return memberCode("parser.HOOK_EXTRA_NOUN", job);
}

/** The code of `members` in the set `key` names: its member's default spelling there, or undefined when not in it. */
export function hookCodeIn(members: HookMembers, key: HookMemberKey): string | undefined {
  const job = members[key];
  return job === undefined ? undefined : memberCode(HOOK_MEMBER_SETS[key], job as never);
}
