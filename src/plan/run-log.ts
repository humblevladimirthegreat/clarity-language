/**
 * A run's log in Ageben (docs/meta/plan-executor.md#run-log), made from its record: what the run used and what it saw, in
 * the form that `readRun` reads (docs/meta/knowledge-store.md#runs). Browser-safe: no Node APIs.
 */
import { invariant } from "../assert.js";
import { span } from "../agent/permissions/act.js";
import { frontLeaf } from "../forms/leaf-front.js";
import type { ResultFound } from "../generic-ui/foresee.js";
import type { Manifest, UiFunction } from "../generic-ui/manifest.js";
import { nameTerm, show, type Value } from "../generic-ui/values.js";
import { ENDING, ROLE } from "../grammar/jobs.generated.js";
import type { ClaimRole } from "../interpret/claim-roles.js";
import { firstPlace } from "../interpret/steps.js";
import { readText } from "../interpret/read.js";
import { throughAntecedent } from "../interpret/steps.js";
import type { Reading, Term } from "../interpret/types.js";
import type { Hash } from "../knowledge/hash.js";
import { toolHash } from "../knowledge/names.js";
import { saysGoal, usedGloss } from "../knowledge/runs.js";
import { spellGloss } from "../knowledge/spell.js";
import type { ClassifyTables } from "../parse/classify.js";
import { project } from "../realize/meaning.js";
import { realize } from "../realize/realize.js";
import type { RecordLine } from "./record.js";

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

/** The text an application shows for a thing, as a span under `role`, on one line; undefined for a text that no line of gloss can hold. */
function shownAs(text: string, role: ClaimRole, tables: ClassifyTables): Term | undefined {
  const line = text.trim().replace(/\s+/g, " ");
  // A quote or a bracket of these would end the span early, and `{…}` stands for a name.
  const term = line && !/["<>{}]/.test(line) ? subjectOf(span(ROLE.subject, line), tables) : undefined;
  return term?.kind === "literal" ? { ...term, word: { ...term.word, pos: role }, values: { ...term.values, pos: role } } : undefined;
}

/**
 * The gloss that states a result that was seen: its claim, each thing in it by its name word, or by the plan's own noun
 * for it, or else by the text the application shows. `agent` is the name word of who ran the plan, which its log calls
 * *I*. Undefined when no Ageben says it.
 */
export function seenGloss({ claim, denied, values }: NonNullable<ResultFound["said"]>, step: Reading, tables: ClassifyTables, agent?: string): string | undefined {
  const self = agent === undefined ? undefined : nameTerm(agent, tables);
  const thing = (term: Term, value: Value | undefined, role: ClaimRole): Term | undefined => {
    const noun = nounOf(term);
    if (noun?.kind === "thing" && noun.named && self?.kind === "thing" && noun.root === self.root) return subjectOf("z-speaker", tables);
    return (value?.name === undefined ? noun : nameTerm(value.name, tables)) ?? (value && shownAs(show(value), role, tables));
  };
  const roles = Object.entries(claim.roles).map(([role, term]) => [role, thing(term, values[role as ClaimRole], role as ClaimRole)] as const);
  const place = firstPlace(claim);
  const landmark = place && thing(place.hosted!, values.place, ROLE.extraNoun);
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

/** The hash a store knows a tool by, from its description as the manifest holds it. */
export const hashOfTool = ({ record: { calls, needs, gives, yields, hows } }: UiFunction, tables: ClassifyTables): Promise<Hash> =>
  toolHash([...calls, ...needs, ...gives, ...yields, ...hows].map(({ entry: { label, reading } }) => {
    invariant(reading, () => `the manifest holds a line with no reading: ${label}`);
    return { id: label, readings: [reading] };
  }), tables);

/**
 * The log of a run by its record, in the order things happened: a goal line when the caller gives a goal, each tool at
 * its first call, a query's too, and each result that was seen. A result that was not confirmed, or that turned out not
 * to be so, is in it nowhere; one that was seen and that no Ageben says is a comment, so that it is not lost in silence.
 */
export async function runLog(lines: readonly RecordLine[], manifests: readonly Manifest[], tables: ClassifyTables, goal?: string): Promise<string> {
  invariant(goal === undefined || saysGoal(goal, tables), () => `a goal says that its speaker wants something: ${goal}`);
  const entries = goal === undefined ? [] : [`@ goal\n${goal.trim().replace(/\s+/g, " ")}`];
  const used = new Set<UiFunction>();
  let seen = 0;
  for (const line of lines) {
    if (line.kind === "call") {
      const { application, name } = line.call;
      const fn = manifests.find((m) => m.application === application)?.functions.find((f) => f.name === name);
      invariant(fn, () => `the record calls ${application} ${name}, which no manifest describes`);
      if (used.has(fn)) continue;
      used.add(fn);
      entries.push(`@ used.${application}.${name}\n${usedGloss(await hashOfTool(fn, tables))}`);
    } else if (line.kind === "result" && line.found === "seen") {
      seen++;
      entries.push(line.gloss === undefined ? `# seen.${seen}: no Ageben says it: ${line.result.replace(/\s+/g, " ")}` : `@ seen.${seen}\n${line.gloss}`);
    }
  }
  return entries.map((e) => `${e}\n`).join("\n");
}
