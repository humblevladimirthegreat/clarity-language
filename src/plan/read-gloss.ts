/**
 * A plan from its text: Ageben, or morph gloss as a store or a fixture holds it (docs/meta/ageben-plan.md#refusals).
 * Browser-safe: no Node APIs.
 */
import { invariant } from "../assert.js";
import { buildLog } from "../interpret/log.js";
import type { Reading } from "../interpret/types.js";
import { spellGloss } from "../knowledge/spell.js";
import type { ClassifyTables } from "../parse/classify.js";
import { readPlan, type PlanRead } from "./read-plan.js";

/** Two sentences that give all four tags. After them a tag the plan never gave still parses, and names something outside it. */
const TAGS_GIVEN = "z-tag.A | v-tell | b-tag.O . z-tag.E | v-tell | b-tag.U";
const GIVEN = 2;

/** Ageben holds no hyphen outside a span, and a gloss has one in every word. */
const isGloss = (text: string): boolean => /[a-z]-\S/.test(text.replace(/<[^>]*>/g, ""));

const given = (tables: ClassifyTables): string => {
  const spelled = spellGloss(TAGS_GIVEN, tables);
  invariant("text" in spelled, "the sentences that give the tags spell");
  return spelled.text;
};

/** The Ageben of a plan's gloss. One that recalls a tag it never gave spells only after {@link TAGS_GIVEN}, which are taken off again. */
function spellPlan(gloss: string, tables: ClassifyTables): { text: string } | { why: string } {
  const spelled = spellGloss(gloss, tables);
  if ("text" in spelled) return spelled;
  const after = spellGloss(`${TAGS_GIVEN} . ${gloss}`, tables);
  const tags = given(tables);
  return "text" in after && after.text.startsWith(tags) ? { text: after.text.slice(tags.length).trim() } : spelled;
}

/** The Ageben of a plan written in either way; `why` when no form spells it. */
export const planText = (text: string, tables: ClassifyTables): { text: string } | { why: string } => (isGloss(text) ? spellPlan(text, tables) : { text: text.trim() });

function readingsOf(text: string, tables: ClassifyTables, id: string): { readings: Reading[] } | { why: string } {
  const log = buildLog([{ speaker: "plan", at: 0, text }], tables, { window: 0, text: id });
  return log.rejected.length ? { why: log.rejected[0]!.error.split("\n")[0]! } : { readings: log.readings };
}

/**
 * The plan that Ageben `text` says, its reading ids starting with `id`; `why` when it is no Ageben. The grammar has no
 * sentence that recalls a tag nobody gave, so such a text has no readings to refuse. It is read again after
 * {@link TAGS_GIVEN}, and only the refusals of that reading count: with none, the grammar's own reason stands.
 */
export function readPlanText(text: string, tables: ClassifyTables, id = "plan"): PlanRead | { why: string } {
  const read = readingsOf(text, tables, id);
  if ("readings" in read) return readPlan(read.readings, tables);
  const after = readingsOf(`${given(tables)} ${text}`, tables, id);
  if ("why" in after) return read;
  const sentences = after.readings.slice(GIVEN);
  const first = sentences[0]!.source;
  const plan = readPlan(sentences, tables);
  if (!("refusals" in plan)) return read;
  const own = new Map(sentences.map((r) => [r.id, `${id}:${r.source.utterance - first.utterance}.${r.source.body - (r.source.utterance === first.utterance ? first.body : 0)}`]));
  return { refusals: plan.refusals.map((r) => ({ ...r, sentence: own.get(r.sentence)! })) };
}

/** {@link readPlanText} on the Ageben of a morph gloss. */
export function readPlanGloss(gloss: string, tables: ClassifyTables, id = "plan"): PlanRead | { why: string } {
  const spelled = spellPlan(gloss, tables);
  return "why" in spelled ? spelled : readPlanText(spelled.text, tables, id);
}
