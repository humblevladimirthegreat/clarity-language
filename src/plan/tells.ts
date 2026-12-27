/**
 * Which query can tell the planner what it doesn't know yet (docs/meta/plan-planner.md#unknown), by the queries' yields
 * lines and the gate's word on each call. No query is called. Browser-safe: no Node APIs.
 */
import type { Entity } from "../generic-ui/described.js";
import type { Slots, UiHost } from "../generic-ui/host.js";
import type { UiFunction } from "../generic-ui/manifest.js";
import { termAt } from "../generic-ui/sites.js";
import { valueKey, written, type Value } from "../generic-ui/values.js";
import type { Session } from "../interpret/host.js";
import { claimsOf, linesOf, mayGive, type Known } from "./first-copy.js";
import type { Tells, When } from "./unknowns.js";

export type TellsAsking = {
  functions: readonly UiFunction[];
  session: Session<Entity> & { host: UiHost };
  /** The things of the first copy, each with the noun it is known by. */
  things: readonly Known[];
  /** Whether no application finds a thing yet, so that a query can be asked about it only later. */
  isUnseen: (thing: Value) => boolean;
};

/**
 * A query that the gate held back for want of leave can tell `now`, since the run of an approved plan may ask it. One that
 * the first copy asked already can tell only `later`, and so can one about a thing that nobody sees yet.
 */
export function tellsOf({ functions, session, things, isUnseen }: TellsAsking): Tells {
  const { host, tables } = session;
  const lines = functions.filter((fn) => fn.query).flatMap((fn) => linesOf(fn, tables));
  const nounOf = new Map(things.map(({ thing, noun }) => [valueKey(thing), noun]));
  const by = async (line: (typeof lines)[number], of: readonly Value[]): Promise<When> => {
    const { question, says, fit: { fn, inputs, site } } = line;
    const valueAt = (at: typeof site): Value => of[says.of.indexOf(termAt(question.claim, at)!)]!;
    const filled = [...inputs].map(([slot, at]) => [slot, valueAt(at)] as const);
    const takes = Object.values(fn.binding.params).every((p) => filled.every(([slot, v]) => slot !== p.from || written(v, p.as, fn.application) !== undefined));
    if (!takes || !mayGive(fn, valueAt(site)) || !of.every((v) => nounOf.has(valueKey(v)))) return undefined;
    const slots: Slots = Object.fromEntries(filled);
    const claims = claimsOf(line, filled.map(([slot, thing]) => { const noun = nounOf.get(valueKey(thing)); return [slot, { thing, nouns: noun ? [noun] : [] }] as const; }), tables);
    const rulings = await Promise.all(claims.map((claim) => host.rulingOn(fn, claim, slots, session)));
    if (rulings.some((r) => r.kind === "banned")) return undefined;
    return rulings.every((r) => r.kind === "allowed") || of.some(isUnseen) ? "later" : "now";
  };
  return async ({ says, of, so }) => {
    // A query names the nearest place alone, so none can tell that a thing is not in one.
    const some = await Promise.all(lines.filter((l) => l.says.says.key === says.key && (so || l.fit.site !== "place")).map((l) => by(l, of)));
    return some.includes("now") ? "now" : some.find((w) => w !== undefined);
  };
}
