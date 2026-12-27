/**
 * What a goal says by what holds it (docs/meta/plan-planner.md#files), such as *a file that notes holds*, and the query that
 * lists such things. Browser-safe: no Node APIs.
 */
import { invariant } from "../assert.js";
import type { HeldSet } from "../generic-ui/held.js";
import type { CallMade, Slots } from "../generic-ui/host.js";
import type { Slot, UiFunction } from "../generic-ui/manifest.js";
import { kindFits, queryCall, queryFit, type QueryFit } from "../generic-ui/query.js";
import { termAt } from "../generic-ui/sites.js";
import { kindNoun, show, type Value } from "../generic-ui/values.js";
import { ROLE } from "../grammar/jobs.generated.js";
import type { Session } from "../interpret/host.js";
import type { Entity } from "../generic-ui/described.js";
import type { Term } from "../interpret/types.js";
import type { UiHost } from "../generic-ui/host.js";

/** The query that lists what the words of a goal bound, ready to be called. */
export type Holding = { text: string; fit: QueryFit; slots: Slots; claim: Extract<HeldSet, { claim: unknown }>["claim"]; noun?: string };

/** The one query that lists such things, or why there is none; `valueOf` finds what a term of the bound is. */
export async function holdingOf(held: HeldSet, { functions, session, valueOf }: { functions: readonly UiFunction[]; session: Session<Entity>; valueOf: (term: Term) => Promise<Value | undefined> }): Promise<Holding | { why: string }> {
  if ("why" in held) return held;
  const { claim, text, noun } = held;
  const fits = functions.flatMap((fn) => queryFit(fn, claim, ROLE.object, session.tables) ?? []);
  if (fits.length !== 1) return { why: fits.length ? `several queries list «${text}»: ${fits.map(({ fn }) => `${fn.application} ${fn.name}`).join(", ")}` : `no query lists «${text}»` };
  const fit = fits[0]!;
  const slots: [Slot, Value][] = [];
  for (const [slot, site] of fit.inputs) {
    const term = termAt(claim, site);
    invariant(term, "a query's fit names the inputs that the claim has");
    const value = await valueOf(term);
    if (!value) return { why: `nothing here is known as what «${text}» says it by` };
    slots.push([slot, value]);
  }
  return { text, fit, slots: Object.fromEntries(slots), claim, ...(noun === undefined ? {} : { noun }) };
}

/** What a query lists now of the things a goal bounds, those of another kind than its noun left out; or why it was not called, or gave nothing. */
export async function listed({ fit, slots, claim }: Holding, session: Session<Entity> & { host: UiHost }): Promise<{ values: Value[]; made: CallMade } | { why: string }> {
  const looked = await session.host.look(fit.fn, [queryCall(fit, claim)], slots, session);
  if ("why" in looked) return looked;
  const { tables } = session;
  const noun = termAt(claim, fit.site);
  return { made: looked.made, values: looked.values.filter((v) => v.resource === undefined || noun?.kind !== "thing" || kindFits({ kind: kindNoun(v.resource, tables).root }, noun, tables)) };
}

/** Each input of a held-back or failed look, as a person reads it. */
export const lookText = ({ fit: { fn }, slots }: Pick<Holding, "fit" | "slots">): string => `${fn.application} ${fn.name} (${Object.values(slots).map(show).join(", ")})`;
