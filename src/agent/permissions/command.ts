/**
 * A command as the act the permissions check asks about, by the command's own claim (docs/meta/agent-permissions.md#the-command):
 * the claim as the reader gave it, with the agent on `/z/` and each role the host resolved written as its value. A
 * role's own noun says what kind of thing the value is. No word is spelled by hand: each value is spelled from its gloss.
 */
import { memberText } from "../../forms/set-jobs.js";
import { ENDING, ROLE } from "../../grammar/jobs.generated.js";
import type { ClassifyTables } from "../../parse/classify.js";
import { CLAIM_ROLES, type ClaimRole } from "../../interpret/claim-roles.js";
import { readText } from "../../interpret/read.js";
import { spell } from "../../interpret/reply.js";
import { throughAntecedent } from "../../interpret/steps.js";
import type { Claim, Reading, Term } from "../../interpret/types.js";
import { project } from "../../realize/meaning.js";
import { realize } from "../../realize/realize.js";
import { isPlainEnding, leaf, nameLeaf } from "../../realize/words.js";
import { ACTION_SENSES, literal, noSpan, payloadFacts, senseLeaf, span, type ActAsked, type Asked, type Fact, type ResourceKind } from "./act.js";

/**
 * What a role of the command refers to, as the host resolved it: someone or something with a name word (`alazun`, with no
 * role letter), or an exact payload, with the facts a grant over a set needs (docs/meta/agent-permissions.md#sets).
 */
export type RoleValue = { name: string } | { payload: string; kind?: ResourceKind; folders?: readonly string[] };

/**
 * One command, by its own claim (`Reading.claim`: a host's step has it on `Action.reading`), the agent's name word, and
 * the value of each role but `/z/` that the claim does not itself name.
 */
export type CommandCall = { claim: Claim; agent: string; roles?: Partial<Record<Exclude<ClaimRole, "subject">, RoleValue>> };

/** The role letter as the messages write it. */
const at = (role: ClaimRole): string => `/${memberText("form.roleLetter", role)}/`;

/** Whether a term names one thing by itself: a name (not one of a name, nor a kind) or an opaque payload. */
function namesOne(term: Term): boolean {
  if (term.kind === "literal") return true;
  return term.kind === "thing" && term.named && term.values?.["ending"] !== ENDING.nameInstance && term.values?.["reading"] !== "kind";
}

/**
 * The agent and each given value as terms, read back from one line, and the payloads no span can hold, by role; a name
 * that does not read as one throws, as the caller's bug.
 */
function valueTerms(call: CommandCall, tables: ClassifyTables): { terms: Map<ClaimRole, Term>; unheld: Map<ClaimRole, string> } {
  const given: [ClaimRole, RoleValue][] = [[ROLE.subject, { name: call.agent }]];
  for (const role of CLAIM_ROLES) {
    const value = role === ROLE.subject ? undefined : call.roles?.[role];
    if (value) given.push([role, value]);
  }
  const terms = new Map<ClaimRole, Term>();
  const unheld = new Map<ClaimRole, string>();
  const verb = senseLeaf(ROLE.verb, ACTION_SENSES.write, "the line that holds a value", tables);
  for (const [role, value] of given) {
    const word = "name" in value ? nameLeaf(role, value.name, tables) : span(role, value.payload);
    if (word === undefined) throw new Error(`the ${at(role)} name ${"name" in value ? value.name : ""} is no name word`);
    // A gloss writes the text between quotes, so one with a quote in it can't be spelled from its gloss.
    const text = "payload" in value && value.payload.includes('"') ? undefined : spell({ gloss: `${word} | ${verb}`, english: "" }, tables);
    const term = text === undefined ? undefined : readText(text, tables)[0]?.claim.roles[role];
    if ("payload" in value) {
      if (!term || !literal(term, value.payload)) {
        unheld.set(role, value.payload);
        continue;
      }
    } else if (term?.kind !== "thing" || !namesOne(term)) throw new Error(`the ${at(role)} name ${value.name} does not read as a name`);
    terms.set(role, term);
  }
  return { terms, unheld };
}

/** The root and ending of the noun a role was said with: its own, its antecedent's, or the stem a resume pronoun repeats. A question's blank, which a later word can recall by its tag, has none. */
function nounOf(term: Term): { root: string; ending: string | undefined } | undefined {
  const t = throughAntecedent(term);
  if (t.kind === "thing" && t.head.family.kind === "joinMarker") return undefined;
  if (t.kind === "thing") return t.named ? undefined : { root: t.root, ending: t.values?.["ending"] };
  const root = t.kind === "pronoun" ? t.values?.["root"] : undefined;
  return root === undefined ? undefined : { root, ending: undefined };
}

/**
 * Whether *is a K* reads as the kind K. The adjective of some nouns is a function word (*door* on `/g/` is *enough*), so
 * no line can say that kind: a rule over it reads as the function word too, and the check reports that rule unread.
 */
function saysKind(fact: Fact, root: string, tables: ClassifyTables): boolean {
  const text = spell({ gloss: fact.gloss, english: "" }, tables);
  // A fact that does not spell is a bug, which the check names when it states the fact.
  return text === undefined || (readText(text, tables)[0]?.claim.predicate ?? []).some((t) => t.kind === "thing" && t.root === root && !t.head.overlay);
}

/** *VALUE is a K*, K the noun the role was said with; undefined when that noun has no gloss to write the fact from. */
function kindFact(value: Term, word: string, noun: { root: string; ending: string | undefined }, tables: ClassifyTables): Fact | undefined {
  const kind = leaf(ROLE.adjective, noun.root, isPlainEnding(noun.ending, [ENDING.concrete, ENDING.abstract]) ? noun.ending : ENDING.concrete, tables);
  if (kind === undefined) return undefined;
  const same = (t: Term | undefined): boolean => (value.kind === "literal" ? literal(t, value.payload) : t?.kind === "thing" && value.kind === "thing" && t.named && t.root === value.root);
  return { gloss: `${word} | ${kind}`, reads: (c) => same(c.roles.subject) };
}

/**
 * A command as its act. Every role must name one thing, by itself or by its value: with *some file* left open, a ban over
 * a set would look like silence, so such a role is `beyond`, by name.
 */
export function commandAct(call: CommandCall, tables: ClassifyTables): Asked {
  const { terms, unheld } = valueTerms(call, tables);
  const asked = actWith(call, terms, unheld, tables);
  const [payload] = unheld.values();
  return payload === undefined ? asked : noSpan(payload, "basis" in asked ? undefined : asked);
}

/** A command as its act, less each role whose payload no span can hold. */
function actWith(call: CommandCall, values: ReadonlyMap<ClaimRole, Term>, unheld: ReadonlyMap<ClaimRole, string>, tables: ClassifyTables): ActAsked | Extract<Asked, { basis: "beyond" }> {
  const agent = values.get(ROLE.subject)!;
  const doer = call.claim.roles.subject && throughAntecedent(call.claim.roles.subject);
  if (doer && doer.kind !== "listener" && !(doer.kind === "thing" && doer.named && agent.kind === "thing" && doer.root === agent.root)) {
    return { basis: "beyond", reason: `the command's ${at(ROLE.subject)} is not the agent` };
  }
  if (call.claim.verb?.kind !== "thing") return { basis: "beyond", reason: "the command has no one verb" };
  const roles: Claim["roles"] = { subject: agent };
  const facts = new Map<string, Fact>();
  for (const role of CLAIM_ROLES) {
    if (role === ROLE.subject || unheld.has(role)) continue;
    const said = call.claim.roles[role];
    const value = call.roles?.[role];
    if (!said && !value) continue;
    const term = value ? values.get(role)! : throughAntecedent(said!);
    if (!namesOne(term)) return { basis: "beyond", reason: `the ${at(role)} names no one thing, and the call gives it no value` };
    roles[role] = term;
    if (value && "payload" in value) for (const f of payloadFacts(value.payload, value, tables)) facts.set(f.gloss, f);
    const noun = value && said ? nounOf(said) : undefined;
    if (!value || !noun) continue;
    const word = "payload" in value ? span(ROLE.subject, value.payload) : nameLeaf(ROLE.subject, value.name, tables)!;
    const fact = kindFact(term, word, noun, tables);
    if (!fact) return { basis: "beyond", reason: `the ${at(role)} noun's root ${noun.root} has no gloss, so its kind cannot be stated` };
    if (saysKind(fact, noun.root, tables)) facts.set(fact.gloss, fact);
  }
  const reading: Reading = { id: "command", source: undefined as never, frames: [], order: [], unordered: [], claim: { ...call.claim, roles }, links: [], unread: [] };
  const written = realize(project([reading], tables)[0]!, tables);
  return { ...("ageben" in written ? { act: written.ageben } : {}), reading, facts: [...facts.values()] };
}
