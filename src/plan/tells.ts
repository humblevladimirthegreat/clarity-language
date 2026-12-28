/**
 * Which query can tell the planner what it doesn't know yet (docs/meta/plan-planner.md#unknown), by the queries' yields
 * lines and the gate's word on each call. No query is called. Browser-safe: no Node APIs.
 */
import type { Entity } from "../generic-ui/described.js";
import type { Ruling } from "../generic-ui/foresee.js";
import type { Slots, UiHost } from "../generic-ui/host.js";
import type { UiFunction } from "../generic-ui/manifest.js";
import { termAt } from "../generic-ui/sites.js";
import { valueKey, written, type Value } from "../generic-ui/values.js";
import type { Session } from "../interpret/host.js";
import { claimsOf, linesOf, mayGive, type Known } from "./first-copy.js";
import type { Wanted } from "./relevance.js";
import type { Tells, When } from "./unknowns.js";

export type TellsAsking = {
  functions: readonly UiFunction[];
  session: Session<Entity> & { host: UiHost };
  /** The things of the first copy, each with the noun it is known by. */
  things: readonly Known[];
  /** Whether no application finds a thing yet, so that a query can be asked about it only later. */
  isUnseen: (thing: Value) => boolean;
};

/** Whether a query can find one of the things that something is so of, by its place among them, before the first step of a plan. */
export type Finds = (wanted: Wanted, at: number) => Promise<boolean>;

/**
 * A query that the gate held back for want of leave can tell `now`, since the run of an approved plan may ask it. One that
 * the first copy asked already can tell only `later`, and so can one about a thing that nobody sees yet.
 */
export function tellsOf(asking: TellsAsking): Tells {
  const { lines, ruled } = queriesOf(asking);
  return async ({ says, of, so }) => {
    // A query names the nearest place alone, so none can tell that a thing is not in one.
    const some = await Promise.all(lines.filter((l) => l.says.says.key === says.key && (so || l.fit.site !== "place")).map(async (l): Promise<When> => {
      const rulings = await ruled(l, of);
      return rulings && (rulings.every((r) => r.kind === "allowed") || of.some(asking.isUnseen) ? "later" : "now");
    }));
    return some.includes("now") ? "now" : some.find((w) => w !== undefined);
  };
}

/** A look at the start finds only what an application can find then, and a banned query finds nothing. */
export function findsOf(asking: TellsAsking): Finds {
  const { lines, ruled } = queriesOf(asking);
  return async ({ says, of, so }, at) => {
    if (!so || of.some(asking.isUnseen)) return false;
    const fits = lines.filter((l) => l.says.says.key === says.key && l.says.of.indexOf(termAt(l.question.claim, l.fit.site)!) === at);
    return (await Promise.all(fits.map((l) => ruled(l, of)))).some((rulings) => rulings !== undefined);
  };
}

/** Each yields line of the queries, and the gate's rulings on the call that would answer it of these things: undefined where the query can't take or give one of them, or is banned. */
function queriesOf({ functions, session, things }: TellsAsking) {
  const { host, tables } = session;
  const lines = functions.filter((fn) => fn.query).flatMap((fn) => linesOf(fn, tables));
  const nounOf = new Map(things.map(({ thing, noun }) => [valueKey(thing), noun]));
  const ruled = async (line: (typeof lines)[number], of: readonly Value[]): Promise<Ruling[] | undefined> => {
    const { question, says, fit: { fn, inputs, site } } = line;
    const valueAt = (at: typeof site): Value => of[says.of.indexOf(termAt(question.claim, at)!)]!;
    const filled = [...inputs].map(([slot, at]) => [slot, valueAt(at)] as const);
    const takes = Object.values(fn.binding.params).every((p) => filled.every(([slot, v]) => slot !== p.from || written(v, p.as, fn.application) !== undefined));
    if (!takes || !mayGive(fn, valueAt(site)) || !of.every((v) => nounOf.has(valueKey(v)))) return undefined;
    const slots: Slots = Object.fromEntries(filled);
    const claims = claimsOf(line, filled.map(([slot, thing]) => { const noun = nounOf.get(valueKey(thing)); return [slot, { thing, nouns: noun ? [noun] : [] }] as const; }), tables);
    const rulings = await Promise.all(claims.map((claim) => host.rulingOn(fn, claim, slots, session)));
    return rulings.some((r) => r.kind === "banned") ? undefined : rulings;
  };
  return { lines, ruled };
}
