/**
 * Every spelling set by job (form-tables.md#code-table): a member of one is named by its set and job (`closed.turn`
 * `question`, `form.roleLetter` `subject`) through these lookups, never by the letters an inventory spells it with, so
 * a trade of the set's form table moves spellings and never a job. One family serves every set, typed by the set's job
 * union (`SetJobs`), so a test against letters does not compile, and a new set adds no lookup of its own. A lookup ending in `In` gives
 * undefined on a miss where its plain one throws. `membersOf…` and `firstMember…` do the same for a word that can be a
 * member of several sets at once (a hook word, hook-members.ts). Uses no Node API, since the site bundles the parser.
 */
import { codeOfJob, codesByJob, codeText, formOfJob, holdsCodes, jobOfCodeIn, jobOfFormIn, jobOfText, type FormInventory } from "./inventory.js";
import type { Code, CodeText, Spelling } from "./spelling.js";
import { partsOfMember } from "./tables.js";
import { isJobList, listGroups, listHolds, type ListName } from "./job-lists.js";
import type { ListJobs, SetJobs } from "../grammar/jobs.generated.js";
import { membersOf } from "../grammar/sets.generated.js";

/** A spelling set, read by job through these lookups. */
export type JobSet = keyof SetJobs;

/** A member of `S`, by its job. */
export type MemberJob<S extends JobSet> = SetJobs[S];

/** A set's members' jobs, in the set's order. */
export function memberJobs<S extends JobSet>(set: S): readonly MemberJob<S>[] {
  return Object.keys(codesByJob(set)) as MemberJob<S>[];
}

/** Whether `value` is the job of a member of `set`. */
export function isMemberJob<S extends JobSet>(set: S, value: unknown): value is MemberJob<S> {
  return typeof value === "string" && Object.hasOwn(codesByJob(set), value);
}

/** A member's job, checked: a value read as a job (a row's key, a meaning value); throws on one `set` has no member for. */
export function memberJob<S extends JobSet>(set: S, value: string): MemberJob<S> {
  if (!isMemberJob(set, value)) throw new Error(`${set} has no member ${value}`);
  return value;
}

/** A member's code. */
export function memberCode<S extends JobSet>(set: S, job: MemberJob<S>): Code {
  return codeOfJob(set, job);
}

/** A member's letters as text (`codeText`), for a key, an atom, a cite or a message. */
export function memberText<S extends JobSet>(set: S, job: MemberJob<S>): CodeText {
  return codeText(memberCode(set, job));
}

/** The member the tree's own data or a reading writes as `text` (`memberText`), or undefined when `set` has none. */
export function memberOfTextIn<S extends JobSet>(set: S, text: string): MemberJob<S> | undefined {
  return jobOfText(set, text) as MemberJob<S> | undefined;
}

/** The member the tree's own data or a reading writes as `text`; throws on text `set` has no member for. */
export function memberOfText<S extends JobSet>(set: S, text: string): MemberJob<S> {
  const job = memberOfTextIn(set, text);
  if (job === undefined) throw new Error(`${text} spells no member of ${set}`);
  return job;
}

/** The member whose code is `code`, or undefined when `set` has none. */
export function memberOfCodeIn<S extends JobSet>(set: S, code: Code): MemberJob<S> | undefined {
  return jobOfCodeIn(set, code) as MemberJob<S> | undefined;
}

/** The member whose code is `code`; throws on a code `set` has no member for. */
export function memberOfCode<S extends JobSet>(set: S, code: Code): MemberJob<S> {
  const job = memberOfCodeIn(set, code);
  if (job === undefined) throw new Error(`${codeText(code)} spells no member of ${set}`);
  return job;
}

/** The member `inventory` spells as `form`, or undefined when `set` has none so spelled. */
export function memberOfSpelling<S extends JobSet>(set: S, form: Spelling, inventory: FormInventory): MemberJob<S> | undefined {
  return jobOfFormIn(inventory, set, form) as MemberJob<S> | undefined;
}

/** What a learner sees for a member (a message, a gloss label, a cue): the inventory's spelling of its job. */
export function memberSpelling<S extends JobSet>(set: S, job: MemberJob<S>, inventory: FormInventory): Spelling {
  return formOfJob(inventory, set, job);
}

/** The sets a job list is of. */
export type ListedSet<L extends ListName> = keyof ListJobs[L] & JobSet;

/** Whether the job list `list` names the member `job` of `set` (`isMemberIn("parser.RANK_SERIES", "parser.JOIN_SERIES", series)`). */
export function isMemberIn<L extends ListName, S extends ListedSet<L>>(list: L, set: S, job: MemberJob<S>): job is ListJobs[L][S] & MemberJob<S> {
  return listHolds(list, set, job);
}

/** The members of `set` that the job list `list` names, in the list's order (a filter's: the set's). */
export function membersIn<L extends ListName, S extends ListedSet<L>>(list: L, set: S): readonly (ListJobs[L][S] & MemberJob<S>)[] {
  return listGroups(list).flatMap((group) => (group.set === set ? group.jobs : [])) as (ListJobs[L][S] & MemberJob<S>)[];
}

/**
 * The member of `partSet` that the member `job` of `set` is made of (`parts`, src/grammar/claim-types.ts): the vowels or the
 * ending of a hook; undefined when it has no part of that set. Throws on a member with two, whose parts
 * `partsOfMember` (tables.ts) lists.
 */
export function memberPart<S extends JobSet, P extends JobSet>(set: S, job: MemberJob<S>, partSet: P): MemberJob<P> | undefined {
  const found = (partsOfMember(set, job) ?? []).flatMap((part) => ("set" in part && part.set === partSet ? [part.job] : []));
  if (found.length > 1) throw new Error(`${set}.${job} has ${found.length} parts of ${partSet}: ${found.join(", ")}`);
  return found[0] === undefined ? undefined : memberJob(partSet, found[0]);
}

/** The members of a grammar set that spells nothing (word kinds, construction ids: `parser.HOLDER_HOST_KINDS`); throws on a spelling set or a job list, whose members are read by job. */
export function kindsIn(set: string): readonly string[] {
  if (holdsCodes(set) || isJobList(set)) throw new Error(`${set} holds spellings; read its members by job`);
  return membersOf(set);
}

/** Several sets one word may be a member of at once, each under a key of its own (`HOOK_MEMBER_SETS`, hook-members.ts). */
export type SetGroup = Readonly<Record<string, JobSet>>;

/** A word's member in each set of a group its spelling is in, by job; a set it is not in has no key. */
export type GroupMembers<G extends SetGroup> = { readonly [K in keyof G]?: MemberJob<G[K]> };

function membersBy<G extends SetGroup>(group: G, find: (set: JobSet) => string | undefined): GroupMembers<G> {
  const out: Record<string, string> = {};
  for (const [key, set] of Object.entries(group)) {
    const job = find(set);
    if (job !== undefined) out[key] = job;
  }
  return out as GroupMembers<G>;
}

/** The members a word spelled `form` in `inventory` is, one per set of `group` holding it. */
export function membersOfSpelling<G extends SetGroup>(group: G, form: Spelling, inventory: FormInventory): GroupMembers<G> {
  return membersBy(group, (set) => memberOfSpelling(set, form, inventory));
}

/** The members a word the tree's own data or a reading writes as `text` (`firstMemberText`) is, one per set of `group` holding it. */
export function membersOfText<G extends SetGroup>(group: G, text: string): GroupMembers<G> {
  return membersBy(group, (set) => memberOfTextIn(set, text));
}

/** The members a word whose code is `code` is, one per set of `group` that the tree spells a member of alike: two such sets may share no member's code. */
export function membersOfCode<G extends SetGroup>(group: G, code: Code): GroupMembers<G> {
  return membersOfText(group, codeText(code));
}

/** The code of a word's member in the set `key` names, or undefined when it has none there. */
export function memberCodeAt<G extends SetGroup>(group: G, members: GroupMembers<G>, key: keyof G & string): Code | undefined {
  const job = members[key];
  return job === undefined ? undefined : codeOfJob(group[key]!, job);
}

/** The key of the first set of `group` a word is a member of; throws on a word in none. */
export function firstMemberKey<G extends SetGroup>(group: G, members: GroupMembers<G>): keyof G & string {
  for (const key of Object.keys(group)) if (members[key] !== undefined) return key;
  throw new Error(`a word in no set of ${Object.values(group).join(", ")}: ${JSON.stringify(members)}`);
}

/**
 * The code of a word's member in the first set of `group` holding it, for a word built from its parts, whatever set it
 * sits in; a reader of one set's member asks `memberCodeAt` or reads its key.
 */
export function firstMemberCode<G extends SetGroup>(group: G, members: GroupMembers<G>): Code {
  return memberCodeAt(group, members, firstMemberKey(group, members))!;
}

/** The letters of that member as text (`al` for the hook `{ discourseHook: "add", extraNoun: "in" }`), for a reading's value, a key or a message. */
export function firstMemberText<G extends SetGroup>(group: G, members: GroupMembers<G>): CodeText {
  return codeText(firstMemberCode(group, members));
}
