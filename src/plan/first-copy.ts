/**
 * The first trial copy (docs/meta/plan-planner.md#first-copy): what the applications answer now about some things, by the
 * queries that the gate allows, and what a log says. Where the two differ, the application is right.
 * Browser-safe: no Node APIs.
 */
import type { ResourceKind } from "../agent/permissions/act.js";
import { invariant } from "../assert.js";
import { isValue, type Entity } from "../generic-ui/described.js";
import type { CallMade, Slots, UiHost } from "../generic-ui/host.js";
import type { Slot, UiFunction } from "../generic-ui/manifest.js";
import { about } from "../generic-ui/narrow.js";
import { queryCall, queryFit, tagOf, type QueryFit } from "../generic-ui/query.js";
import { askedSite, termAt } from "../generic-ui/sites.js";
import { kindNoun, underOf, valueKey, written, type Value } from "../generic-ui/values.js";
import type { Session } from "../interpret/host.js";
import { inForce } from "../interpret/in-force.js";
import { statementKind } from "../interpret/kinds.js";
import type { Log, LogEntry } from "../interpret/log.js";
import { throughAntecedent } from "../interpret/steps.js";
import type { Claim, Reading, Term } from "../interpret/types.js";
import { STORE_SPEAKER } from "../knowledge/pack.js";
import type { ClassifyTables } from "../parse/classify.js";
import { saidIn, wordingOf, type Said } from "./sayings.js";
import { addsNothing, clausesOf, emptyCopy, revise, truthOf, type Clash, type Fact, type Rules, type TrialCopy } from "./trial-copy.js";

/** A thing to ask the applications about, and the noun it is known by: a rule of the gate over a kind goes by that. */
export type Known = { thing: Value; noun?: Term };

export type FirstAsking = {
  host: Pick<UiHost, "look" | "refer">;
  /** The applications' functions; only their queries are called. */
  functions: readonly UiFunction[];
  /** The conversation, whose turns hold the gate's rules. */
  session: Session<Entity>;
  rules: Rules;
  things: readonly Known[];
  /** What is said of things: the conversation's log, or a store's. */
  log?: Log;
  /** What neither the log nor an application says is not so, since the log says all there is, as a closed pack does. */
  closed?: boolean;
  /** What stands for a thing that the log names and no application finds now; without it, or where it gives nothing, what the log says of the thing is in `beyond`. */
  unseen?: (term: Term) => Value | undefined;
};

export type FirstCopy = {
  copy: TrialCopy;
  /** Every thing that the copy knows of, with the first noun it was named by. */
  things: Known[];
  /** Each query that was called. */
  calls: CallMade[];
  /** Each query that gave no answer about a thing, and why: the gate held it back, or the application refused. */
  untold: { application: string; name: string; inputs: Value[]; why: string }[];
  /** Each reading of the log that is no plain fact about known things, so the copy leaves it out. */
  beyond: Reading[];
  /** What the log says only may be so, or that somebody told or worked out: the copy can't tell it, unless an application or a plain word of the log does. */
  unsure: Unsure[];
  /** What the log says and an application denies, which the copy leaves out. */
  overruled: Fact[];
  /** Facts that can't all be so, with nothing to say which is wrong, and what the log says that an answer may have ended: the copy can tell none of them. */
  doubted: Fact[];
};

/** Something that is said without being known to be so: that it `may` be, or with how one knows of it (`channel`), such as that it was heard. */
export type Unsure = { fact: Fact; how: "may" | "channel" };

/** What an answer comes to: its facts, and the places it names. */
type Answered = { facts: Fact[]; places: Value[] };

/** Whether nothing but an act word or a call is on what a sentence says: not how one knows it, when it was, or in which case. */
const isBare = ({ frames }: Reading): boolean => frames.every((f) => addsNothing(f) || f.family === "force" || f.family === "call");

/** Whether a sentence says plainly that something is so, or isn't. */
export const isPlain = (reading: Reading): boolean => isBare(reading) && statementKind(reading).join() === "fact";

const UNSURE: Readonly<Record<string, Unsure["how"]>> = { "overlay:may:stance": "may", "overlay:evidential:stance": "channel" };
/** How a sentence that would be plain without that one word leaves it open whether it is so; undefined for any other. */
const unsureOf = (reading: Reading): Unsure["how"] | undefined => {
  const [open, ...more] = reading.frames.filter((f) => UNSURE[f.key]);
  return open && !more.length && !open.holderHost && isPlainBut(reading, open) ? UNSURE[open.key] : undefined;
};
const isPlainBut = (reading: Reading, open: Reading["frames"][number]): boolean => isPlain({ ...reading, frames: reading.frames.filter((f) => f !== open) });

/** Every way to take one of each list. */
const oneOfEach = <T>(lists: readonly (readonly T[])[]): T[][] => lists.reduce<T[][]>((some, list) => some.flatMap((had) => list.map((one) => [...had, one])), [[]]);

const keyOf = (v: Value): string => valueKey(v);

/** The trial copy as things are now. Only queries are called, and each only on the gate's *allow*. */
export async function firstCopy({ host, functions, session, rules, things, log, closed = false, unseen }: FirstAsking): Promise<FirstCopy> {
  const { tables } = session;
  const out: Omit<FirstCopy, "copy" | "things"> = { calls: [], untold: [], beyond: [], unsure: [], overruled: [], doubted: [] };
  const known = new Map<string, { thing: Value; nouns: Map<string, Term> }>();
  /** The keys of what `unseen` stands in for: no application is asked about one, and an answer that leaves it out doesn't deny it. */
  const hidden = new Set<string>();
  const kinds: Fact[] = [];
  /** Take a thing in, and the noun it is found by: that says what it is. */
  const know = (thing: Value, noun?: Term): void => {
    const one = known.get(keyOf(thing)) ?? { thing, nouns: new Map<string, Term>() };
    known.set(keyOf(thing), one);
    const word = noun && throughAntecedent(noun);
    if (word?.kind !== "thing" || word.named) return;
    // *The red bell* is found by its noun as well.
    const plain: Term = { ...word, details: [] };
    const says = wordingOf(tables).kind(plain);
    if (!says || one.nouns.has(says.key)) return;
    one.nouns.set(says.key, plain);
    kinds.push({ says, of: [thing], so: "yes" });
  };
  for (const { thing, noun } of things) know(thing, noun);
  /** What a path of the caller's is, by the list of the folder it is in: `none` for one that is not there. A path is in here, with nothing, until that list is known. */
  const resources = new Map<string, ResourceKind | "none" | undefined>();
  const folders = functions.flatMap((fn) => (fn.query && fn.binding.lines ? things.flatMap(({ thing }) => folderOf(thing, fn) ?? []) : []));
  for (const { of, folder } of folders) {
    know(folder);
    resources.set(keyOf(of), undefined);
  }

  const standIn = (term: Term): Value | undefined => {
    const thing = unseen?.(term);
    if (thing) hidden.add(keyOf(thing));
    return thing;
  };
  const seen = () => [...known.values()].filter(({ thing }) => !hidden.has(keyOf(thing)));
  const said = log ? await saidInLog(log, { host, session, know, beyond: out.beyond, unsure: out.unsure, unseen: standIn }) : [];
  const told: Fact[] = [...kinds];
  // A list of the folder that a path is in says what the path is, so those come first.
  const inside = new Set(folders.map(({ folder }) => keyOf(folder)));
  const later = [...known.values()];
  for (const next = later.filter(({ thing }) => inside.has(keyOf(thing))), asked = new Set<string>(); next.length || later.length; ) {
    const of = (next.length ? next : later).splice(0);
    for (const fn of functions)
      if (fn.query)
        for (const { facts, places } of await answersOf(fn, of.filter(({ thing }) => !hidden.has(keyOf(thing))), asked)) {
          told.push(...facts);
          // Where a thing is says nothing of where that place is.
          for (const place of places)
            if (!known.has(keyOf(place))) {
              know(place);
              next.push(known.get(keyOf(place))!);
            }
        }
  }
  const changes = new Set([...rules.results.keys(), ...functions.flatMap((fn) => fn.record.gives.flatMap(({ result }) => (clausesOf(result) ?? []).map((c) => c.says.key)))]);
  const copy = settled(told, said, { rules, closed, changes, out });
  return { copy, things: [...known.values()].map(({ thing, nouns: [noun] }) => ({ thing, ...(noun ? { noun: noun[1] } : {}) })), ...out };

  /** What a query answers of some things, with every way to fill its inputs that nobody asked yet. */
  async function answersOf(fn: UiFunction, some: readonly { thing: Value }[], asked: Set<string>): Promise<Answered[]> {
    const params = Object.values(fn.binding.params);
    const fits = ({ from, as, resource }: (typeof params)[number]) => seen().filter(({ thing }) => written(thing, as, fn.application) !== undefined && maybeA(resource, thing)).map((one) => [from, one] as const);
    const answers: Answered[] = [];
    for (const filled of oneOfEach(params.filter((p) => !p.optional).map(fits))) {
      const slots: Slots = Object.fromEntries(filled.map(([slot, { thing }]) => [slot, thing]));
      const id = JSON.stringify([fn.application, fn.name, ...filled.map(([slot, { thing }]) => [slot, keyOf(thing)])]);
      if (asked.has(id) || !filled.some(([, { thing }]) => some.some((one) => one.thing === thing))) continue;
      asked.add(id);
      const lines = linesOf(fn, tables);
      if (!lines.length) continue;
      const looked = await host.look(fn, claimsOf(lines[0]!, filled.map(([slot, { thing, nouns }]) => [slot, { thing, nouns: [...nouns.values()] }] as const), tables), slots, session);
      if ("why" in looked) {
        out.untold.push({ application: fn.application, name: fn.name, inputs: filled.map(([, { thing }]) => thing), why: looked.why });
        continue;
      }
      out.calls.push(looked.made);
      for (const line of lines) answers.push(factsOf(line, slots, looked.values));
    }
    return answers;
  }

  /** Whether a thing may be of the kind that a parameter takes. A path is asked about once the list of its folder says what it is. */
  function maybeA(resource: ResourceKind | undefined, thing: Value): boolean {
    const is = thing.resource ?? resources.get(keyOf(thing));
    // A text with a name is somebody, such as the host.
    return resource === undefined || (thing.name === undefined && (is === undefined ? !resources.has(keyOf(thing)) : is === resource));
  }

  /** What a list says each of its values is, by how its line starts, and that a path which it leaves out is none of that. */
  function kindsOf({ binding: { lines } }: UiFunction, values: readonly Value[], left: readonly Value[]): Fact[] {
    if (!lines) return [];
    for (const v of values) if (resources.has(keyOf(v))) resources.set(keyOf(v), v.resource);
    for (const v of left) resources.set(keyOf(v), "none");
    return [...new Set(Object.values(lines.kinds))].flatMap((kind) => [...values, ...left].map((v): Fact => ({ says: saidOf(kind), of: [v], so: v.resource === kind && !left.includes(v) ? "yes" : "no" })));
  }

  function saidOf(kind: ResourceKind): Fact["says"] {
    const says = wordingOf(tables).kind(kindNoun(kind, tables));
    invariant(says, () => `the noun for ${kind} names a kind`);
    return says;
  }

  /** What the values of an answer say. A list that leaves a known thing out denies it, but where a thing is, is told by the nearest place alone. */
  function factsOf({ fit, question, says: { says, of } }: Line, slots: Slots, values: readonly Value[]): Answered {
    const blank = termAt(question.claim, fit.site);
    const fact = (value: Value, so: Fact["so"]): Fact => ({
      says,
      of: of.map((term) => (term === blank ? value : slots[[...fit.inputs].find(([, site]) => termAt(question.claim, site) === term)![0]]!)),
      so,
    });
    const listed = new Set(values.map(keyOf));
    // A path that the list would write in another way may be in it all the same.
    const wouldHave = (v: Value): boolean => {
      if (!fit.fn.binding.lines?.under) return true;
      const folder = folderOf(v, fit.fn)?.folder;
      return folder !== undefined && Object.values(slots).some((asked) => keyOf(asked) === keyOf(folder));
    };
    const left = fit.site === "place" ? [] : seen().map(({ thing }) => thing).filter((v) => mayGive(fit.fn, v) && !listed.has(keyOf(v)) && wouldHave(v));
    return { facts: [...values.map((v) => fact(v, "yes")), ...left.map((v) => fact(v, "no")), ...kindsOf(fit.fn, values, left)], places: fit.site === "place" ? [...values] : [] };
  }
}

/** The folder whose list says what a path is, for a query that lists what a folder has in it; undefined for what is no path that such a list would have. */
function folderOf(of: Value, { binding: { lines, params } }: UiFunction): { of: Value; folder: Value } | undefined {
  const folder = lines && of.type === "string" && of.name === undefined && of.resource === undefined ? underOf(of.value, lines) : undefined;
  if (folder === undefined) return undefined;
  const { resource } = params[lines!.under!]!;
  return { of, folder: { type: "string", value: folder, ...(resource ? { resource } : {}) } };
}

/** A yields line whose answer facts can hold: what it says, and the query's fit to it. */
export type Line = { question: Reading; fit: QueryFit; says: Said<Term> };

/** Whether a value may be among a query's answers. */
export const mayGive = ({ application, binding }: UiFunction, v: Value): boolean => (v.type === "handle" ? binding.returns === "handle" && v.application === application : v.type === binding.returns);

/** The call of a query as the gate is asked about it: once for each noun that each input is known by, or by its name or text when it is known by none. */
export function claimsOf({ question, fit }: Line, filled: readonly (readonly [Slot, { thing: Value; nouns: readonly Term[] }])[], tables: ClassifyTables): Claim[] {
  const tagAt = (slot: Slot): string | undefined => {
    const site = fit.inputs.get(slot);
    return site && tagOf(termAt(question.claim, site)!, question);
  };
  const values = new Map(filled.map(([slot, { thing }]) => [tagAt(slot), thing]));
  const named = wordingOf(tables).about(question.claim, (term) => values.get(tagOf(term, question)));
  const nouns = filled.map(([slot, { nouns: by }]) => (by.length ? by : [termAt(named, fit.inputs.get(slot)!)!]).map((term) => [tagAt(slot)!, term] as const));
  return oneOfEach(nouns).map((terms) => queryCall(fit, about(question, new Map(terms), true)!.claim));
}

export function linesOf(fn: UiFunction, tables: ClassifyTables): Line[] {
  return fn.record.yields.flatMap((yielded) => {
    const { question } = yielded;
    const site = askedSite(yielded);
    const fit = site && queryFit(fn, question.claim, site, tables);
    const said = saidIn(question.claim, []);
    const given = fit && Object.values(fn.binding.params).every((p) => p.optional || fit.inputs.has(p.from));
    return given && said?.length === 1 && isBare(question) ? [{ question, fit, says: said[0]! }] : [];
  });
}

/** The facts a log says of things that the host knows, or that `unseen` stands in for; `know` takes those things, `unsure` what is not said to be so for certain, and `beyond` every other reading. */
async function saidInLog(log: Log, { host, session, know, beyond, unsure, unseen }: Pick<FirstAsking, "host" | "session" | "unseen"> & { know: (thing: Value, noun?: Term) => void; beyond: Reading[]; unsure: Unsure[] }): Promise<Fact[]> {
  const facts: Fact[] = [];
  const stands = new Set(inForce(log, (r) => isPlain(r) || unsureOf(r) !== undefined));
  const thingOf = async (term: Term, reading: Reading, entry: LogEntry): Promise<Value | undefined> => {
    const { kind } = throughAntecedent(term);
    // *Every bell* and *no bell* are about a kind, and *I* is the person only where they say it, or a store that is theirs.
    if (kind === "list" || ((kind === "speaker" || kind === "listener") && entry.speaker !== session.speaker && entry.speaker !== STORE_SPEAKER)) return undefined;
    invariant(host.refer, "the generic host refers");
    const to = await host.refer(term, { reading, session, side: "target", entry });
    if (to.kind === "none") return unseen?.(term);
    return to.kind === "one" && isValue(to.entity) ? to.entity : undefined;
  };
  for (const entry of log.entries)
    for (const reading of entry.readings) {
      const said = stands.has(reading) ? saidIn(reading.claim, []) : undefined;
      if (!said) {
        beyond.push(reading);
        continue;
      }
      const here: Fact[] = [];
      for (const { says, of, so } of said) {
        const things: Value[] = [];
        for (const term of of) {
          const thing = await thingOf(term, reading, entry);
          if (!thing) break;
          know(thing, term);
          things.push(thing);
        }
        if (things.length === of.length) here.push({ says, of: things, so: so ? "yes" : "no" });
      }
      if (here.length < said.length) beyond.push(reading);
      const how = unsureOf(reading);
      if (how) unsure.push(...here.map((f): Unsure => ({ fact: { ...f, so: "unknown" }, how })));
      else facts.push(...here);
    }
  return facts;
}

/**
 * The copy of what is told and said together, all of it at once, since it is one state and not a change. What clashes is
 * taken out until nothing does: first a fact of the log that only the applications are against, and then each of the facts
 * that can't all be so. What no act and no rule ever changes, such as that a thing is a room, is not the one at fault.
 */
function settled(told: readonly Fact[], said: readonly Fact[], { rules, closed, changes, out }: { rules: Rules; closed: boolean; changes: ReadonlySet<string>; out: Pick<FirstCopy, "unsure" | "overruled" | "doubted"> }): TrialCopy {
  const heard = new Set(said);
  let news = [...told, ...said];
  // News that can't be told gives way to news that can.
  const open = out.unsure.map((u) => u.fact);
  for (;;) {
    const { copy, clashes } = revise(emptyCopy(closed), [...news, ...open, ...out.doubted.map((f): Fact => ({ ...f, so: "unknown" }))], rules);
    if (!clashes.length) {
      // As news on top of what the log says, the answers may leave some of it in doubt.
      const [answers, log] = [news.filter((f) => !heard.has(f)), news.filter((f) => heard.has(f))];
      const after = revise(revise(emptyCopy(closed), log, rules).copy, answers, rules).copy;
      const doubtful = new Set(log.filter((f) => truthOf(after, f.says, f.of) !== f.so));
      if (!doubtful.size) return copy;
      out.doubted.push(...doubtful);
      news = news.filter((f) => !doubtful.has(f));
      continue;
    }
    invariant(clashes.every((c) => c.news.length), "what clashes in a first copy comes from its news");
    const some = (facts: readonly Fact[], test: (f: Fact) => boolean): readonly Fact[] => (facts.some(test) ? facts.filter(test) : facts);
    /** What may be wrong in a clash: the log's word before an application's. */
    const suspects = ({ news: behind }: Clash): readonly Fact[] => some(some(behind, (f) => changes.has(f.says.key)), (f) => heard.has(f));
    const alone = clashes.filter((c) => {
      const [first, ...others] = suspects(c);
      return !others.length && heard.has(first!) && c.news.some((f) => !heard.has(f));
    });
    const wrong = new Set((alone.length ? alone : clashes).flatMap(suspects));
    (alone.length ? out.overruled : out.doubted).push(...wrong);
    news = news.filter((f) => !wrong.has(f));
  }
}
