/**
 * The closed-word, overlay-sense, pronoun and hook sets by job (grammar-tables.md#code-table): a member of one is named
 * by its job (`closed.turn` `question`, `overlay.evidential` `clues`) through these lookups, never by the letters an
 * inventory spells it with, so a trade of the set's form table moves spellings and no reading. One lookup serves every
 * set of `MemberJobs`, typed by the set's job union, so a test against letters does not compile. The ending set
 * (ending-jobs.ts) and the join series (series-jobs.ts) have lookups of their own. Uses no Node API, since the site
 * bundles the parser.
 */
import { codeOfJob, codesByJob, codeText, formOfJob, jobOfCodeIn, jobOfFormIn, jobOfText, type FormInventory } from "../forms/inventory.js";
import type { Code, CodeText, Spelling } from "../forms/spelling.js";
import type {
  ClosedDiscourseHookJob,
  ClosedPointBackHookJob,
  ClosedPolarJob,
  ClosedPronounJob,
  ClosedStanceJob,
  ClosedTurnJob,
  OverlayAbilityJob,
  OverlayAttemptJob,
  OverlayCauseJob,
  OverlayClauseHingeJob,
  OverlayDecisionJob,
  OverlayEvidentialJob,
  OverlayExchangeJob,
  OverlayFormerClimateJob,
  OverlayIdentityJob,
  OverlayJoinRelationJob,
  OverlayLikenessJob,
  OverlayListVerbJob,
  OverlayLocativeJob,
  OverlayMayJob,
  OverlayMentionJob,
  OverlayMirativeJob,
  OverlayNotionalJob,
  OverlayOfRelationJob,
  OverlayPairingJob,
  OverlayPhasalJob,
  OverlayPlanJob,
  OverlayProxyJob,
  OverlayResidueJob,
  OverlaySakeJob,
  OverlayStimulusJob,
  OverlayUnpickedJob,
  OverlayWantJob,
  ParserExtraNounHooksJob,
  ParserHookExtraNounJob,
  ParserLiveChannelsJob,
  ParserMemoryChannelsJob,
  ParserPointBackHooksJob,
  ParserRangeMemberConstructionsJob,
  ParserTimeHooksJob,
} from "../grammar/sets.generated.js";

/** Each set read by job through these lookups, and its members' jobs. */
export type MemberJobs = {
  "closed.turn": ClosedTurnJob;
  "closed.stance": ClosedStanceJob;
  "closed.polar": ClosedPolarJob;
  "overlay.ability": OverlayAbilityJob;
  "overlay.attempt": OverlayAttemptJob;
  "overlay.cause": OverlayCauseJob;
  "overlay.clauseHinge": OverlayClauseHingeJob;
  "overlay.decision": OverlayDecisionJob;
  "overlay.evidential": OverlayEvidentialJob;
  "overlay.exchange": OverlayExchangeJob;
  "overlay.formerClimate": OverlayFormerClimateJob;
  "overlay.identity": OverlayIdentityJob;
  "overlay.joinRelation": OverlayJoinRelationJob;
  "overlay.likeness": OverlayLikenessJob;
  "overlay.listVerb": OverlayListVerbJob;
  "overlay.locative": OverlayLocativeJob;
  "overlay.may": OverlayMayJob;
  "overlay.mention": OverlayMentionJob;
  "overlay.mirative": OverlayMirativeJob;
  "overlay.notional": OverlayNotionalJob;
  "overlay.ofRelation": OverlayOfRelationJob;
  "overlay.pairing": OverlayPairingJob;
  "overlay.phasal": OverlayPhasalJob;
  "overlay.plan": OverlayPlanJob;
  "overlay.proxy": OverlayProxyJob;
  "overlay.residue": OverlayResidueJob;
  "overlay.sake": OverlaySakeJob;
  "overlay.stimulus": OverlayStimulusJob;
  "overlay.unpicked": OverlayUnpickedJob;
  "overlay.want": OverlayWantJob;
  "parser.LIVE_CHANNELS": ParserLiveChannelsJob;
  "parser.MEMORY_CHANNELS": ParserMemoryChannelsJob;
  "closed.pronoun": ClosedPronounJob;
  "closed.discourseHook": ClosedDiscourseHookJob;
  "closed.pointBackHook": ClosedPointBackHookJob;
  "parser.HOOK_EXTRA_NOUN": ParserHookExtraNounJob;
  "parser.RANGE_MEMBER_CONSTRUCTIONS": ParserRangeMemberConstructionsJob;
  "parser.POINT_BACK_HOOKS": ParserPointBackHooksJob;
  "parser.TIME_HOOKS": ParserTimeHooksJob;
  "parser.EXTRA_NOUN_HOOKS": ParserExtraNounHooksJob;
};

/** A set read by job through these lookups. */
export type JobSet = keyof MemberJobs;

/** A member of `S`, by its job. */
export type MemberJob<S extends JobSet> = MemberJobs[S];

/** Every set of `MemberJobs`, at run time (the test holds it to the code table's rows of these parts). */
export const JOB_SETS: readonly JobSet[] = Object.keys({
  "closed.turn": true,
  "closed.stance": true,
  "closed.polar": true,
  "overlay.ability": true,
  "overlay.attempt": true,
  "overlay.cause": true,
  "overlay.clauseHinge": true,
  "overlay.decision": true,
  "overlay.evidential": true,
  "overlay.exchange": true,
  "overlay.formerClimate": true,
  "overlay.identity": true,
  "overlay.joinRelation": true,
  "overlay.likeness": true,
  "overlay.listVerb": true,
  "overlay.locative": true,
  "overlay.may": true,
  "overlay.mention": true,
  "overlay.mirative": true,
  "overlay.notional": true,
  "overlay.ofRelation": true,
  "overlay.pairing": true,
  "overlay.phasal": true,
  "overlay.plan": true,
  "overlay.proxy": true,
  "overlay.residue": true,
  "overlay.sake": true,
  "overlay.stimulus": true,
  "overlay.unpicked": true,
  "overlay.want": true,
  "parser.LIVE_CHANNELS": true,
  "parser.MEMORY_CHANNELS": true,
  "closed.pronoun": true,
  "closed.discourseHook": true,
  "closed.pointBackHook": true,
  "parser.HOOK_EXTRA_NOUN": true,
  "parser.RANGE_MEMBER_CONSTRUCTIONS": true,
  "parser.POINT_BACK_HOOKS": true,
  "parser.TIME_HOOKS": true,
  "parser.EXTRA_NOUN_HOOKS": true,
} satisfies Record<JobSet, true>) as JobSet[];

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

/** A member's letters as text (`codeText`), for a key, a cite or a message. */
export function memberText<S extends JobSet>(set: S, job: MemberJob<S>): CodeText {
  return codeText(memberCode(set, job));
}

/** The member the tree's own data writes as `text`; throws on text `set` has no member for. */
export function memberOfText<S extends JobSet>(set: S, text: string): MemberJob<S> {
  const job = jobOfText(set, text);
  if (job === undefined) throw new Error(`${text} spells no member of ${set}`);
  return job as MemberJob<S>;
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
