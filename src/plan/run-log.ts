/**
 * What a run says in Ageben of a result that was seen (docs/meta/plan-executor.md#results), as a line of a run's log
 * (docs/meta/knowledge-store.md#runs) states it. Browser-safe: no Node APIs.
 */
import { span } from "../agent/permissions/act.js";
import { frontLeaf } from "../forms/leaf-front.js";
import type { ResultFound } from "../generic-ui/foresee.js";
import type { Site } from "../generic-ui/sites.js";
import { nameTerm, show, type Value } from "../generic-ui/values.js";
import { ENDING, ROLE } from "../grammar/jobs.generated.js";
import { firstPlace } from "../interpret/host.js";
import { readText } from "../interpret/read.js";
import { throughAntecedent } from "../interpret/steps.js";
import type { Reading, Term } from "../interpret/types.js";
import { spellGloss } from "../knowledge/spell.js";
import type { ClassifyTables } from "../parse/classify.js";
import { project } from "../realize/meaning.js";
import { realize } from "../realize/realize.js";

/** The subject of a sentence that needs no more than one. */
function subjectOf(leaf: string, tables: ClassifyTables): Term | undefined {
  const spelled = spellGloss(`${leaf} | v-walk`, tables);
  return "text" in spelled ? readText(spelled.text, tables)[0]?.claim.roles.subject : undefined;
}

/** The noun a term of the plan stands for, with nothing said of it: what a goal would name the thing by. */
function nounOf(term: Term): Term | undefined {
  const said = term.kind === "pronoun" ? throughAntecedent(term) : term;
  if (said.kind === "list") return said.members.length === 1 ? nounOf(said.members[0]!) : undefined;
  if (said.kind !== "thing") return undefined;
  return { kind: "thing", head: said.head, root: said.root, named: said.named, values: { ending: said.named ? ENDING.named : ENDING.concrete }, details: [] };
}

/**
 * The gloss that states a result that was seen: its claim, each thing in it by its name word, or by the plan's own noun
 * for it, or else by the text the application shows. `agent` is the name word of who ran the plan, which its log calls
 * *I*. Undefined when no Ageben says it.
 */
export function seenGloss({ claim, denied, values }: NonNullable<ResultFound["said"]>, step: Reading, tables: ClassifyTables, agent?: string): string | undefined {
  const self = agent === undefined ? undefined : nameTerm(agent, tables);
  const thing = (term: Term, value: Value | undefined): Term | undefined => {
    const noun = nounOf(term);
    if (noun?.kind === "thing" && noun.named && self?.kind === "thing" && noun.root === self.root) return subjectOf("z-speaker", tables);
    return (value?.name === undefined ? noun : nameTerm(value.name, tables)) ?? (value && subjectOf(span(ROLE.subject, show(value)), tables));
  };
  const roles = Object.entries(claim.roles).map(([role, term]) => [role, thing(term, values[role as Site])] as const);
  const place = firstPlace(claim);
  const landmark = place && thing(place.hosted!, values.place);
  if (roles.some(([, term]) => !term) || !!place !== !!landmark || claim.details.length > (place ? 1 : 0)) return undefined;
  const stated: Reading = { ...step, frames: [], order: [], unordered: [], links: [], unread: [], claim: { ...claim, roles: Object.fromEntries(roles), details: place ? [{ ...place, hosted: landmark! }] : [] } };
  delete stated.stanceLists;
  const line = realize(project([stated], tables)[0]!, tables);
  if ("gap" in line) return undefined;
  if (!denied) return line.gloss;
  // A denial sits on the verb, or on what the subject is said to be.
  const front = claim.verb ? ROLE.verb : ROLE.adjective;
  const parts = line.gloss.split(" | ");
  const said = parts.filter((p) => p.startsWith(frontLeaf(front, "")));
  if (said.length !== 1) return undefined;
  const gloss = parts.map((p) => (p === said[0] ? `[${p} | ${frontLeaf(front, "not")}]` : p)).join(" | ");
  return "text" in spellGloss(gloss, tables) ? gloss : undefined;
}
