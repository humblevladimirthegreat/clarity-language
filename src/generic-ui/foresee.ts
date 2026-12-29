/**
 * What one step of a command would do, found without doing it (docs/meta/generic-ui.md#foresee): the call it would make,
 * the gate's ruling on that call, and which of its results a query could look up afterwards; or why there is no call to
 * show. The host (host.ts) lends its own functions, so a step is foreseen as it would run. The one tool it may call is a
 * query that finds a described role, which the gate lets run only on *allow*.
 */
import type { PermissionResult } from "../agent/permissions/check.js";
import { ROLE } from "../grammar/jobs.generated.js";
import { memberText } from "../forms/set-jobs.js";
import type { ActionGive } from "../interpret/actions.js";
import { CLAIM_ROLES, type ClaimRole } from "../interpret/claim-roles.js";
import { stepVerb } from "../interpret/evaluate.js";
import { passThrough, type Action, type Asking, type Referent, type Refusal, type Session } from "../interpret/host.js";
import { firstPlace } from "../interpret/steps.js";
import { commandFrames } from "../interpret/run.js";
import { positive } from "../interpret/solve-questions.js";
import type { Claim, Frame, Reading, Term } from "../interpret/types.js";
import type { ClassifyTables } from "../parse/classify.js";
import { isValue, type Described, type Entity, type Open } from "./described.js";
import type { CallMade, Filled, Slots, UnreadRule } from "./host.js";
import { requiredSlots, slotAt, type Slot, type UiFunction } from "./manifest.js";
import { about, termsOfTags } from "./narrow.js";
import { queryCall, queryFit, tagOf, type QueryFit } from "./query.js";
import { sitesOf, termAt, type Site } from "./sites.js";
import { show, type Value } from "./values.js";

/** A step to foresee: its reading, the command it is in, and what its terms refer to. `later` holds the sites whose thing nobody can know yet, such as the answer to a question not asked yet. */
export type StepAhead = { reading: Reading; sentence: Reading; roles: Partial<Record<ClaimRole, Referent<Entity>>>; place?: Referent<Entity>; later?: ReadonlySet<Site> };

/**
 * The gate on a call the person would approve: `allowed` runs without them too, `silent` only with their approval, and
 * `banned` never, with the turns that hold the ban. `unchecked` is why the check could not ask about the act.
 */
export type Ruling = { kind: "allowed" } | { kind: "silent"; unchecked?: string } | { kind: "banned"; rules: string[] };

/** One result that a tool's description claims, in its words. `by` is the query that could look it up, and `allowed` whether the host may call that unasked. */
export type ResultAhead = { result: string; by?: { application: string; name: string; allowed: boolean } };

/**
 * One result that a tool's description claims, once the call is made, as the applications' own state has it: `seen`,
 * `contradicted`, or `not confirmed` with why nobody can say. `said` is the claim it was looked up as, with the step's own
 * terms and values, `denied` when the description says that it no longer holds.
 */
export type ResultFound = { result: string; found: "seen" | "not confirmed" | "contradicted"; why?: string; said?: { claim: Claim; denied: boolean; values: Partial<Record<Site, Value>> } };

/** A call that an action's tool did: its function, the step's claim, and the values it took. */
export type CallTaken = { fn: UiFunction; claim: Claim; slots: Slots };

export type Foreseen =
  | { kind: "call"; application: string; name: string; tool: string; args: CallMade["args"]; with: Record<string, string>; ruling: Ruling; unreadRules?: UnreadRule[]; results: ResultAhead[] }
  /** No application can take the step as it is written. */
  | { kind: "unfit"; why: string[] }
  | { kind: "tied"; why: string; applications: string[] }
  | { kind: "which"; why: string; candidates: string[] }
  /** Nothing is found now for the terms at `sites`. */
  | { kind: "missing"; sites: Site[] }
  /** A sentence describes the thing, and its query found nothing or may not run unasked. */
  | { kind: "unfound"; why: string };

/** The gate's finding on a call before who asks for it counts: a ban, or the result that settles it. */
export type Judged = { ban?: PermissionResult; settling: PermissionResult; unreadRules: UnreadRule[] };

/**
 * Call a query that nobody asked for: only on *allow*, and with no question to the person. `claims` is the call as the gate
 * is asked about it, one for each noun its inputs are known by, and every one has to be allowed.
 */
export type Lookup = (fn: UiFunction, claims: readonly Claim[], slots: Slots, session: Session<Entity>) => Promise<{ made: CallMade; values: Value[] } | { why: string }>;

/** What the host lends. */
export type HostParts = {
  functions: readonly UiFunction[];
  tables: ClassifyTables;
  hostTerm: Term;
  /** The host as a value: its name, then what it acts as in each application. */
  doers: () => Value[];
  actsFor: (clause: Reading, slots: Filled, session: Session<Entity>, sentence: Reading) => UiFunction[];
  /** What of a step no function takes, `later` left out. */
  stepBeyond: (clause: Reading, sentence: Reading, session: Session<Entity>, later: ReadonlySet<Site>) => string[];
  missingStep: (fn: UiFunction, slots: Filled) => string | undefined;
  takes: (fn: UiFunction, slot: Slot, v: Entity) => boolean;
  entities: (r: Referent<Entity> | undefined) => Entity[];
  refer: (term: Term, at: { reading: Reading; sentence: Reading; session: Session<Entity> }) => Promise<Referent<Entity>>;
  settle: (open: Open, slot: Slot, action: Action<Entity>, act: UiFunction) => Promise<Value | Asking<Entity>>;
  resolve: (d: Described, slot: Slot, action: Action<Entity>, act: UiFunction) => Promise<Value | Refusal | Asking<Entity>>;
  argsOf: (fn: UiFunction, slots: Slots) => { args: CallMade["args"] } | { why: string };
  judge: (fn: UiFunction, claim: Claim, slots: Slots, session: Session<Entity>) => Promise<Judged>;
  look: Lookup;
  twoHave: (fns: readonly UiFunction[]) => string;
};

/** The frames that make a result of a description a result, and are no part of what it says. */
const isCause = (f: Frame): boolean => f.key === "overlay:cause:stance" || (f.key === "overlay:clause_hinge:stance" && f.values["gloss"] === "if");

const NONE: ReadonlySet<Site> = new Set();

export function rulingOf({ ban, settling }: Judged): Ruling {
  if (ban) return { kind: "banned", rules: ban.records.filter((d) => d.say).map((d) => d.text) };
  if (settling.verdict === "allow") return { kind: "allowed" };
  return { kind: "silent", ...(settling.reason === undefined ? {} : { unchecked: settling.reason }) };
}

/** The host's way to foresee a step, where `lookups` takes each query it had to call, and to look up the results of one that ran. */
export function foreseer(host: HostParts): {
  foresee: (step: StepAhead, session: Session<Entity>, lookups?: CallMade[]) => Promise<Foreseen>;
  resultsOf: (taken: CallTaken, session: Session<Entity>) => Promise<ResultFound[]>;
} {
  const { functions, tables, hostTerm, takes } = host;

  /** The value of a step at each site of a result's claim, by the tag the description has there. */
  function valuesAt(give: ActionGive, claim: Claim, slots: Slots): (site: Site, fits: (v: Value) => boolean) => Value | undefined {
    const act = give.act.claim;
    return (site, fits) => {
      const at = termAt(claim, site);
      const tag = at && tagOf(at, give.result);
      const from = tag === undefined ? undefined : sitesOf(act).find((s) => tagOf(termAt(act, s)!, give.act) === tag);
      if (from === undefined) return undefined;
      const values = from === ROLE.subject ? host.doers() : [slots[slotAt(from)]];
      return values.find((v) => v && fits(v));
    };
  }

  /** The queries that could say whether a result of this step holds, each with its inputs. A result that says more than its claim, such as *already*, has none. */
  function checksOf(give: ActionGive, claim: Claim, slots: Slots): { fit: QueryFit; asked: Claim; inputs: Slots; value: Value; negated: boolean }[] {
    // Nobody can tell afterwards whether the case it comes about in was so.
    if (give.when) return [];
    const { claim: plain, negated } = positive(give.result.claim);
    const frames = commandFrames(give.result).filter((f) => !isCause(f) && !(negated && f.key === "joinSeries:not"));
    const asked = about({ ...give.result, claim: plain }, termsOfTags(give.act, claim, hostTerm), true)?.claim;
    if (!asked || !frames.every((f) => passThrough(f, frames))) return [];
    const valueAt = valuesAt(give, plain, slots);
    return functions.flatMap((fn) =>
      sitesOf(asked).flatMap((site) => {
        const fit = queryFit(fn, asked, site, tables);
        const { returns } = fn.binding;
        const lists = (v: Value): boolean => (v.type === "handle" ? returns === "handle" && v.application === fn.application : v.type === returns);
        const value = valueAt(site, lists);
        if (!fit || !value) return [];
        const inputs = [...fit.inputs].map(([slot, at]) => [slot, valueAt(at, (v) => takes(fn, slot, v))] as const);
        return inputs.every(([, v]) => v) ? [{ fit, asked, inputs: Object.fromEntries(inputs) as Slots, value, negated }] : [];
      }),
    );
  }

  async function resultAhead(give: ActionGive, claim: Claim, slots: Slots, session: Session<Entity>): Promise<ResultAhead> {
    const result = give.entry.english ?? give.entry.text;
    let by: ResultAhead["by"];
    for (const { fit, asked, inputs } of checksOf(give, claim, slots)) {
      const { ban, settling } = await host.judge(fit.fn, queryCall(fit, asked), inputs, session);
      const allowed = !ban && settling.verdict === "allow";
      if (!by || allowed) by = { application: fit.fn.application, name: fit.fn.name, allowed };
      if (allowed) break;
    }
    return { result, ...(by ? { by } : {}) };
  }

  /**
   * Whether a result holds now, by the first query that can tell. Only what the applications answer counts: the log holds
   * what was said, the plan's own words included. A place that is not among a query's values is not denied, as for a
   * question: a thing on the table is in the room as well.
   */
  async function resultFound(give: ActionGive, { claim, slots }: CallTaken, session: Session<Entity>): Promise<ResultFound> {
    const result = give.entry.english ?? give.entry.text;
    let why = "no query looks it up";
    for (const { fit, asked, inputs, value, negated } of checksOf(give, claim, slots)) {
      const looked = await host.look(fit.fn, [queryCall(fit, asked)], inputs, session);
      const listed = "values" in looked && looked.values.includes(value);
      if ("why" in looked || (!listed && termAt(asked, "place"))) {
        why = "why" in looked ? looked.why : `${fit.fn.name} of ${fit.fn.application} does not name it`;
        continue;
      }
      const values = Object.fromEntries([[fit.site, value], ...[...fit.inputs].map(([slot, site]) => [site, inputs[slot]])]) as Partial<Record<Site, Value>>;
      return { result, found: listed === negated ? "contradicted" : "seen", said: { claim: asked, denied: negated, values } };
    }
    return { result, found: "not confirmed", why };
  }

  async function resultsOf(taken: CallTaken, session: Session<Entity>): Promise<ResultFound[]> {
    const out: ResultFound[] = [];
    for (const give of taken.fn.record.gives) out.push(await resultFound(give, taken, session));
    return out;
  }

  /** What a role's entity comes to for `fn`, or why it is no one value yet. */
  async function valueFor(e: Entity, slot: Slot, action: Action<Entity>, fn: UiFunction, lookups: CallMade[]): Promise<Value | Foreseen> {
    if (isValue(e)) return e;
    const v = e.type === "open" ? await host.settle(e, slot, action, fn) : await host.resolve(e, slot, action, fn);
    const { asked } = e;
    // Nobody is asked here, so the next step that holds this thing must not be taken for the answer.
    delete e.asked;
    if (e.type === "described" && e.made) {
      lookups.push(e.made);
      delete e.made;
    }
    if (!("ok" in v)) return v;
    if (!("ask" in v)) return { kind: "unfound", why: v.reason };
    const { about: why } = v.ask;
    if (v.ask.kind === "may") return { kind: "unfound", why };
    const candidates = v.ask.candidates.map((c) => (isValue(c) ? show(c) : c.type));
    return asked === "application" ? { kind: "tied", why, applications: candidates } : { kind: "which", why, candidates };
  }

  async function foresee({ reading, sentence, roles, place, later = NONE }: StepAhead, session: Session<Entity>, lookups: CallMade[] = []): Promise<Foreseen> {
    const root = stepVerb(reading, sentence)?.root;
    if (!functions.some((f) => f.root === root)) return { kind: "unfit", why: ["no application has this act"] };
    const beyond = host.stepBeyond(reading, sentence, session, later);
    if (beyond.length) return { kind: "unfit", why: beyond };

    const at: Partial<Record<Site, Referent<Entity>>> = {};
    for (const role of CLAIM_ROLES) if (role !== ROLE.subject && roles[role] && !later.has(role)) at[role] = roles[role];
    const landmark = firstPlace(reading.claim)?.hosted;
    if (landmark && !later.has("place")) at.place = place ?? (await host.refer(landmark, { reading, sentence, session }));
    const sites = Object.keys(at) as Site[];

    const found: Filled = Object.fromEntries(sites.map((s) => [slotAt(s), host.entities(at[s])]));
    const acts = host.actsFor(reading, found, session, sentence);
    const given = new Set([...sites, ...later].map(slotAt));
    const wrong = acts.map((fn) => {
      const lacks = requiredSlots(fn).find((slot) => !given.has(slot));
      return host.missingStep(fn, found) ?? (lacks && `${fn.name} needs ${lacks === "place" ? "the place" : `/${lacks}/`}`);
    });
    if (wrong.every((w) => w)) return { kind: "unfit", why: [wrong[0]!] };
    const missing = [...sites.filter((s) => at[s]!.kind === "none"), ...later];
    if (missing.length) return { kind: "missing", sites: missing };
    if (acts.length > 1) return { kind: "tied", why: host.twoHave(acts), applications: acts.map((f) => f.application) };

    const fn = acts[0]!;
    const action: Action<Entity> = { reading, sentence, prohibition: false, roles: {}, session };
    const slots: Slots = {};
    for (const site of sites) {
      const slot = slotAt(site);
      const r = at[site]!;
      if (r.kind === "several") return { kind: "which", why: `${slot === "place" ? "the place" : `/${slot}/`}: several referents`, candidates: host.entities(r).map((v) => (isValue(v) ? show(v) : v.type)) };
      const v = await valueFor((r as Extract<typeof r, { kind: "one" }>).entity, slot, action, fn, lookups);
      if ("kind" in v) return v;
      slots[slot] = v;
    }
    const call = host.argsOf(fn, slots);
    if ("why" in call) return { kind: "unfit", why: [call.why] };
    const judged = await host.judge(fn, reading.claim, slots, session);
    const results: ResultAhead[] = [];
    for (const give of fn.record.gives) results.push(await resultAhead(give, reading.claim, slots, session));
    const shown = Object.entries(fn.binding.params).flatMap(([param, { from }]) => (slots[from] ? [[param, show(slots[from])]] : []));
    return {
      kind: "call",
      application: fn.application,
      name: fn.name,
      tool: fn.binding.tool,
      args: call.args,
      with: Object.fromEntries(shown) as Record<string, string>,
      ruling: rulingOf(judged),
      ...(judged.unreadRules.length ? { unreadRules: judged.unreadRules } : {}),
      results,
    };
  }

  return { foresee, resultsOf };
}

/** The role letter or *place* of a site, as a message names it. */
export const siteName = (site: Site): string => (site === "place" ? "the place" : `/${memberText("form.roleLetter", site)}/`);
