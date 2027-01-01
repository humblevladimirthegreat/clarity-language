/**
 * Job lists: the sets that spell nothing and pick out members of another set, by job, under the jobs they have there
 * ([grammar tables § Inventories](../../docs/meta/form-tables.md#inventories)). A list holds no spelling and no code:
 * a reader tests the job in the set the list is of (`isMemberIn`, set-jobs.ts), so a trade of that set moves the
 * spellings and leaves the list as it is. The site bundles the parser, which reads these, so this module uses no Node API.
 */
import { DATA_FORMS } from "../grammar/data-forms.generated.js";
import { BAR_SERIES_JOBS } from "../grammar/forms/bar-series.js";
import { BINDER_SERIES_JOBS } from "../grammar/forms/binder-series.js";
import { CLEARING_LINKERS_JOBS } from "../grammar/forms/clearing-linkers.js";
import { DIRECTIVE_ACTS_JOBS } from "../grammar/forms/directive-acts.js";
import { ENDINGS_JOBS } from "../grammar/forms/endings.js";
import { EXTRA_NOUN_HOOKS_JOBS } from "../grammar/forms/extra-noun-hooks.js";
import { FORCE_VOWEL_JOBS } from "../grammar/forms/force-vowel.js";
import { HOOK_FORM_CONSTRUCTIONS_JOBS } from "../grammar/forms/hook-form-constructions.js";
import { JOIN_BY_POS_JOBS } from "../grammar/forms/join-by-pos.js";
import { KIND_SERIES_JOBS } from "../grammar/forms/kind-series.js";
import { LIVE_CHANNELS_JOBS } from "../grammar/forms/live-channels.js";
import { MEMORY_CHANNELS_JOBS } from "../grammar/forms/memory-channels.js";
import { POINT_BACK_HOOKS_JOBS } from "../grammar/forms/point-back-hooks.js";
import { RANGE_MEMBER_CONSTRUCTIONS_JOBS } from "../grammar/forms/range-member-constructions.js";
import { RANK_SERIES_JOBS } from "../grammar/forms/rank-series.js";
import { REPORTED_CHANNELS_JOBS } from "../grammar/forms/reported-channels.js";
import { RESPECTIVELY_ENDINGS_JOBS } from "../grammar/forms/respectively-endings.js";
import { SCALE_SERIES_JOBS } from "../grammar/forms/scale-series.js";
import { SEQUENCE_SERIES_JOBS } from "../grammar/forms/sequence-series.js";
import { STACKED_JOIN_R_POS_JOBS } from "../grammar/forms/stacked-join-r-pos.js";
import { TIME_HOOKS_JOBS } from "../grammar/forms/time-hooks.js";
import { WORD_PLURAL_CONSTRUCTIONS_JOBS } from "../grammar/forms/word-plural-constructions.js";
import type { ListJobs } from "../grammar/jobs.generated.js";
import type { JobList } from "../grammar/claim-types.js";
import { type DataForms, FORM_TABLES, partsOfMember } from "./tables.js";

/** Every job list. */
export const JOB_LISTS: readonly JobList[] = [
  BAR_SERIES_JOBS,
  BINDER_SERIES_JOBS,
  KIND_SERIES_JOBS,
  RANK_SERIES_JOBS,
  SCALE_SERIES_JOBS,
  SEQUENCE_SERIES_JOBS,
  FORCE_VOWEL_JOBS,
  ENDINGS_JOBS,
  RESPECTIVELY_ENDINGS_JOBS,
  HOOK_FORM_CONSTRUCTIONS_JOBS,
  EXTRA_NOUN_HOOKS_JOBS,
  POINT_BACK_HOOKS_JOBS,
  RANGE_MEMBER_CONSTRUCTIONS_JOBS,
  TIME_HOOKS_JOBS,
  LIVE_CHANNELS_JOBS,
  MEMORY_CHANNELS_JOBS,
  REPORTED_CHANNELS_JOBS,
  CLEARING_LINKERS_JOBS,
  DIRECTIVE_ACTS_JOBS,
  JOIN_BY_POS_JOBS,
  STACKED_JOIN_R_POS_JOBS,
  WORD_PLURAL_CONSTRUCTIONS_JOBS,
];

/** A job list's name. */
export type ListName = keyof ListJobs;

/** A list's jobs in one set. */
export type JobGroup = { readonly set: string; readonly jobs: readonly string[] };

/** The set whose members a filter's `ending` names: the one a member's stated ending part is of. */
const ENDING_SET = "parser.WORD_ENDING_CONSTRUCTIONS";

/** The jobs of a form table's or a data set's members, in its order; throws on a set that is neither. */
function jobsOfSet(list: string, set: string, data: DataForms): readonly string[] {
  const table = FORM_TABLES.find((t) => t.name === set);
  if (table) return table.members.map((member) => member.job);
  if (!Object.hasOwn(data, set)) throw new Error(`job lists: ${list} is of ${set}, which is neither a form table nor a data set`);
  return Object.keys(data[set]!);
}

/** The jobs a list names, by the set they are of; throws on a job its set has no member for, and on a filter that keeps none. */
export function groupsOf(list: JobList, data: DataForms = DATA_FORMS): readonly JobGroup[] {
  if ("where" in list) {
    const endings: readonly string[] = typeof list.where.ending === "string" ? [list.where.ending] : list.where.ending;
    const jobs = jobsOfSet(list.name, list.of, data).filter((job) => partsOfMember(list.of, job)?.some((part) => "set" in part && part.set === ENDING_SET && endings.includes(part.job)));
    if (jobs.length === 0) throw new Error(`job lists: no member of ${list.of} has the part ${list.name} asks for`);
    return [{ set: list.of, jobs }];
  }
  const groups = "jobs" in list ? [{ set: list.of, jobs: list.jobs }] : list.of;
  for (const { set, jobs } of groups) {
    const known = jobsOfSet(list.name, set, data);
    for (const job of jobs) if (!known.includes(job)) throw new Error(`job lists: ${list.name} names ${job}, no member of ${set}`);
  }
  return groups;
}

const LIST_BY_NAME: ReadonlyMap<string, JobList> = new Map(JOB_LISTS.map((list) => [list.name, list]));

/** Whether a set's name is a job list's. */
export function isJobList(name: string): name is ListName {
  return LIST_BY_NAME.has(name);
}

const GROUPS = new Map<ListName, readonly JobGroup[]>();

/** The jobs of the list `name`, by the set they are of, resolved when first asked. */
export function listGroups(name: ListName): readonly JobGroup[] {
  let groups = GROUPS.get(name);
  if (!groups) GROUPS.set(name, (groups = groupsOf(LIST_BY_NAME.get(name)!)));
  return groups;
}

/** Whether the list `name` names the member `job` of `set`: the test on a word that may be of any of the list's sets. */
export function listHolds(name: ListName, set: string, job: string): boolean {
  return listGroups(name).some((group) => group.set === set && group.jobs.includes(job));
}

/** The set the member `job` of the list `name` is of, or undefined when the list names no such job. */
export function listedSet(name: ListName, job: string): string | undefined {
  return listGroups(name).find((group) => group.jobs.includes(job))?.set;
}

/** The sets whose members a set's name stands for: the sets a list is of, or the set itself. */
export function setsBehind(set: string): readonly string[] {
  return isJobList(set) ? listGroups(set).map((group) => group.set) : [set];
}
