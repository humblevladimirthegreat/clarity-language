/**
 * The question an ask verdict carries (docs/meta/agent-permissions.md#the-question): the act under ask, in the agent's
 * own voice, with the say word that asks the listener's leave for this act, *may I?* (`yem zuwen … hwuvam.`,
 * permission-consent.md#say-words). The realizer writes it from the act's meaning view, so no word is spelled by hand;
 * a form it cannot write comes back as its gap, named.
 */
import type { ClassifyTables } from "../../parse/classify.js";
import type { MeaningReading } from "../../realize/meaning.js";
import { realize, type Realized } from "../../realize/realize.js";
import { ENDING } from "../../parse/ending-jobs.js";
import { ROLE, roleCode } from "../../parse/role-jobs.js";
import { SERIES } from "../../parse/series-jobs.js";

/** The question, written: its morph gloss and its Ageben, or the realizer's gap. */
export type Question = Realized;

/** Soft ask (`yem`, questions.md#ask), a yes / no question. */
const ASK = { family: "force", key: "edge:force", values: { series: SERIES.orExactlyOne, ending: ENDING.abstract, ask: "yesNo" } } as const;

/** This act (`u`), someone over it (`v`), allow (`a`), a person's say (`-m`): *may I?*, the listener's leave asked. */
const LEAVE = { family: "say", key: "wordFamily:say", values: { reach: "u", part: ROLE.verb, answer: "a", ending: ENDING.abstract }, party: { kind: "speaker" } } as const;

/**
 * The question for an act, from the act's meaning view: the agent in its `/z/` becomes the speaker, and the soft ask
 * covers the say word. The view's own frames stay under the say word.
 */
export function questionFor(act: MeaningReading, tables: ClassifyTables): Question {
  const view: MeaningReading = {
    ...act,
    frames: [structuredClone(ASK), structuredClone(LEAVE), ...act.frames],
    order: [{ over: 0, under: 1, kind: "rule" }, ...act.order.map((o) => ({ ...o, over: o.over + 2, under: o.under + 2 }))],
    unordered: act.unordered.map(([a, b]) => [a + 2, b + 2]),
    claim: { ...act.claim, roles: { ...act.claim.roles, [roleCode(ROLE.subject)]: { kind: "speaker", values: { ending: ENDING.named } } } },
    links: [...act.links, { kind: "speaker", key: "slot:speaker" }],
  };
  if (act.termOrder) view.termOrder = act.termOrder.map((t) => ({ ...t, over: t.over + 2 }));
  return realize(view, tables);
}
