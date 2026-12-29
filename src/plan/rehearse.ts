/**
 * The rehearsal of a plan (docs/meta/plan-executor.md#rehearsal): what each step would do as things stand now, before
 * anything runs. It goes over a sentence's tree (tree.ts), whose nodes are the machine's states by id, refers each
 * step's terms as the evaluator does, and lets the host say what the step would call. It calls no tool: the host may
 * call a query that finds a described thing, when the person has allowed that. Browser-safe: no Node APIs.
 */
import { invariant } from "../assert.js";
import { isValue, type Entity } from "../generic-ui/described.js";
import type { Foreseen } from "../generic-ui/foresee.js";
import type { CallMade, UiHost } from "../generic-ui/host.js";
import type { Site } from "../generic-ui/sites.js";
import { show } from "../generic-ui/values.js";
import { bindingEach, membersFound, membersOf, stepReferents, type Referred } from "../interpret/evaluate.js";
import { type Referent, type Session } from "../interpret/host.js";
import { firstPlace } from "../interpret/steps.js";
import type { Claim, Reading, ReadingId, Term } from "../interpret/types.js";
import type { ClaimRole } from "../interpret/claim-roles.js";
import { waitEnds, type WaitEnds } from "./clock.js";
import { idOf, planMachine, statesIn, type MostCalls, type PlanMachine, type StateId, type StateMeta } from "./machine.js";
import type { PlanSentence } from "./read-plan.js";
import type { PlanTree } from "./tree.js";

type Meta<K extends StateMeta["kind"]> = Extract<StateMeta, { kind: K }>;

/** What a step would do. `keeps`: it is a step not to take, which calls nothing. `later`: its thing is known only once a state in `until` is past. */
export type Ahead = Exclude<Foreseen, { kind: "missing" }> | { kind: "keeps" } | { kind: "later"; sites: Site[]; until: StateId[] } | { kind: "nothing"; sites: Site[] };

/** One step of the plan, or of one member of its sets. */
export type StepRow = {
  at: StateId;
  /** Its place among the plan's steps, from 1; the same for each member of a set. */
  number: number;
  meta: Meta<"call">;
  /** The members of the sets around it that it is done for, outermost first. */
  members: string[];
  /** The conditions it is under, in the plan's words, with the hinge's sense. */
  conditions: { sense: string; words: string }[];
  /** What must fail before it is tried: of each earlier try, one of its steps. */
  backupFor: StateId[][];
  ahead: Ahead;
};

/** A set of the plan. `members` holds what is in it now, or `unlisted` is set when only the run can look that up; `sure` is set when it is known and nothing in the plan comes before it that could change that. */
export type SetNow = { meta: Meta<"each">; members: string[]; unlisted?: true; sure: boolean };

/** The moment a part of the plan starts at the latest: that of the check, or the end of the wait `after`. Only waits take time. */
type Start = { from: number; after?: StateId };

/** One wait of the plan, or of one member of its sets, with the clock times it ends at when it starts at `from`. */
export type WaitRow = Start & { at: StateId; meta: Meta<"wait">; members: string[]; ends: WaitEnds };

export type Rehearsal = {
  machine: PlanMachine;
  /** The plan's sentences, in order. */
  sentences: ReadingId[];
  steps: StepRow[];
  waits: WaitRow[];
  /** The time zone the clock times are read in. */
  zone: string;
  questions: Meta<"hole">[];
  sets: ReadonlyMap<StateId, SetNow>;
  /** Each query the host called to find a described thing or a set's members. */
  lookups: CallMade[];
};

/** The term a chain of words that point back starts from. */
function firstSaid(term: Term): Term {
  let t = term;
  while (t.kind === "pronoun" && t.antecedent) t = t.antecedent;
  return t;
}

const termOf = (claim: Claim, site: Site): Term | undefined => (site === "place" ? firstPlace(claim)?.hosted : claim.roles[site]);
const sitesOf = (claim: Claim): Site[] => [...(Object.keys(claim.roles) as ClaimRole[]), "place"];

/** The question that a term's thing is the answer to. */
function answerTo(term: Term | undefined, sentence: PlanSentence): ReadingId | undefined {
  if (!term) return undefined;
  if (term.kind === "list") return term.members.map((m) => answerTo(m, sentence)).find((a) => a);
  return term.kind === "pronoun" ? sentence.recalls.find((r) => r.answer && r.word === term.word)?.from : undefined;
}

/** Where a step of `sentence` has the answer to a question of the plan, and which question. */
export const answeredSites = (step: Reading, sentence: PlanSentence): Map<Site, ReadingId> =>
  new Map(sitesOf(step.claim).flatMap((s) => { const from = answerTo(termOf(step.claim, s), sentence); return from ? [[s, from] as const] : []; }));

/** What a walk has around a node: the steps and waits that may be past by then, what the step stands under, and in `unlisted` why nobody can say yet what a set around it holds. */
type Around = Pick<StepRow, "members" | "conditions" | "backupFor"> & { before: readonly StateId[]; start: Start; unlisted?: string };

/** What the plan `sentences` would do from the moment `now`, by the host of `session`; reading ids start with `id`. `zone` is the person's time zone (an IANA name). */
export async function rehearse(sentences: readonly PlanSentence[], session: Session<Entity> & { host: UiHost }, { now, zone }: { now: number; zone: string }, id = "plan"): Promise<Rehearsal> {
  const machine = planMachine(sentences, id);
  const states = statesIn(machine.states);
  const metaOf = <K extends StateMeta["kind"]>(at: StateId, kind: K): Meta<K> => {
    const meta = states.get(at)?.state.meta;
    invariant(meta?.kind === kind, () => `${at} is no ${kind} of the machine`);
    return meta as Meta<K>;
  };
  const numbers = new Map([...states.values()].filter(({ state }) => state.meta?.kind === "call").map(({ state }, i) => [state.id, i + 1]));
  const steps: StepRow[] = [];
  const waits: WaitRow[] = [];
  const questions: Meta<"hole">[] = [];
  const sets = new Map<StateId, SetNow>();
  const lookups: CallMade[] = [];
  const referred: Referred = new Map();
  /** The steps and waits that may still change something: not a step that can't be done, or that a ban holds back. */
  const live = new Set<StateId>();
  const changes = (ahead: Ahead): boolean => !(ahead.kind === "unfit" || ahead.kind === "nothing" || ahead.kind === "keeps" || (ahead.kind === "call" && ahead.ruling.kind === "banned"));
  /** The states whose step has a term, by the word that said its thing first. */
  const holding = new Map<Term, StateId[]>();

  async function stepAhead(node: Extract<PlanTree, { kind: "step" }>, at: StateId, sentence: PlanSentence, past: readonly StateId[], unlisted?: string): Promise<Ahead> {
    const before = past.filter((x) => live.has(x));
    if (node.prohibition) return { kind: "keeps" };
    const { reading } = node;
    const asked = answeredSites(reading, sentence);
    const to = await stepReferents({ reading, sentence: sentence.reading }, session, referred);
    const found = await session.host.foresee({ reading, sentence: sentence.reading, ...to, later: new Set(asked.keys()) }, session, lookups);
    const things = new Map(sitesOf(reading.claim).flatMap((s) => { const t = termOf(reading.claim, s); return t ? [[s, firstSaid(t)] as const] : []; }));
    if (found.kind === "missing" && unlisted !== undefined) return { kind: "unfound", why: unlisted };
    // A step that finds nothing now still says which thing a later one waits for.
    const until = found.kind !== "missing" ? [] : [...new Set(found.sites.flatMap((s): StateId[] => {
      const question = asked.get(s);
      if (question) return [question];
      const same = (holding.get(things.get(s)!) ?? []).filter((x) => before.includes(x));
      return same.length ? same : before.slice(-1);
    }))];
    for (const t of things.values()) holding.set(t, [...(holding.get(t) ?? []), at]);
    if (found.kind !== "missing") return found;
    return until.length ? { kind: "later", sites: found.sites, until } : { kind: "nothing", sites: found.sites };
  }

  /** The end of each wait at the latest; of one in a set, for the last member. */
  const over = new Map<StateId, number>();
  /** Where the next part starts once what is in `ran` is past. */
  const startAfter = (start: Start, ran: readonly StateId[]): Start =>
    ran.reduce((s, x) => { const end = over.get(x); return end !== undefined && end > s.from ? { from: end, after: x } : s; }, start);

  /** Go over a node, and give the steps and waits that may be past once it is. */
  async function walk(node: PlanTree, sentence: PlanSentence, around: Around): Promise<StateId[]> {
    const at = idOf(sentence.id, node.path);
    if (node.kind === "condition") return walk(node.yes, sentence, { ...around, conditions: [...around.conditions, { sense: node.sense, words: metaOf(at, "condition").words }] });
    if (node.kind === "step") {
      if (states.get(at)?.state.meta?.kind === "wait") {
        const { wait } = sentence.steps.find((s) => s.path === node.path)!;
        invariant(wait, () => `${at} has no wait`);
        const { members, start } = around;
        const ends = waitEnds(wait, start.from, zone, session.tables);
        waits.push({ at, meta: metaOf(at, "wait"), members, ...start, ends });
        // A deadline ends a wait too, and one that is past ends it at once.
        over.set(at, Math.max(start.from, Math.min(ends.until ?? Infinity, ends.by ?? Infinity)));
        live.add(at);
        return [at];
      }
      const { before, start: _, unlisted, ...row } = around;
      const ahead = await stepAhead(node, at, sentence, before, unlisted);
      steps.push({ at, number: numbers.get(at)!, meta: metaOf(at, "call"), ...row, ahead });
      if (changes(ahead)) live.add(at);
      return node.prohibition ? [] : [at];
    }
    if (node.kind === "join") {
      const past: StateId[] = [];
      const tried: StateId[][] = [];
      let { start } = around;
      for (const member of node.members) {
        const backup = node.run === "backup";
        const ran = await walk(member, sentence, { ...around, start, before: [...around.before, ...past], ...(backup ? { backupFor: [...around.backupFor, ...tried] } : {}) });
        tried.push(ran);
        // Steps in either order start together, so none starts later for another's wait.
        if (node.run !== "anyOrder") start = startAfter(start, ran);
        // A try that failed left its last step undone; once a try is done, no other is.
        past.push(...(backup && member.kind !== "each" ? ran.slice(0, -1) : ran));
      }
      return tried.flat();
    }
    const { each, reading, body } = node;
    const site = { reading, sentence: sentence.reading };
    const found = await membersFound(each, site, session);
    if (found?.ok) lookups.push(...found.effects.map((e) => e.data as CallMade));
    // Nobody is asked here, so a set whose lookup needs leave is not known until the run.
    const unlisted = !found || found.ok ? around.unlisted : "ask" in found ? found.ask.about : found.reason;
    const members: Referent<Entity>[] = found && !found.ok ? [] : await membersOf(each, site, session, referred, found?.members);
    const names = members.map((m) => (m.kind === "one" && isValue(m.entity) ? show(m.entity) : metaOf(at, "each").words));
    if (!sets.has(at)) sets.set(at, { meta: metaOf(at, "each"), members: names, ...(found && !found.ok ? { unlisted: true as const } : {}), sure: !(found && !found.ok) && !around.before.some((x) => live.has(x)) });
    const ran = new Set<StateId>();
    let { start } = around;
    // With no member now, the body is gone over once, for a thing nobody knows yet.
    for (const [i, member] of (members.length ? members : [{ kind: "none" } as const]).entries()) {
      const done = await bindingEach(referred, each.list, member, () => walk(body, sentence, { ...around, start, ...(unlisted === undefined ? {} : { unlisted }), members: [...around.members, ...(members.length ? [names[i]!] : [])] }));
      done.forEach((x) => ran.add(x));
      start = startAfter(start, done);
    }
    return [...ran];
  }

  const before: StateId[] = [];
  let start: Start = { from: now };
  for (const sentence of sentences) {
    if (sentence.tree) {
      const ran = await walk(sentence.tree, sentence, { members: [], conditions: [], backupFor: [], before, start });
      before.push(...ran);
      start = startAfter(start, ran);
    } else questions.push(metaOf(sentence.id, "hole"));
  }
  return { machine, sentences: sentences.map((s) => s.id), steps, waits, zone, questions, sets, lookups };
}

/** The sets of a bound, at any depth. */
export const setsIn = ({ perMember = [] }: MostCalls): StateId[] => perMember.flatMap(({ set, most }) => [set, ...setsIn(most)]);
