/**
 * What tells two applications apart when both have a sentence's act, or a query for it
 * (docs/meta/generic-ui.md#two-applications): the application a sentence names, the one the person said they want, and a
 * need the log denies. Reads readings only (interpreter.md#reader-rules); the host puts them in order (host.ts).
 */
import { KIND_SENSES, senseLeaf } from "../agent/permissions/act.js";
import { ask } from "../interpret/ask.js";
import { passThrough } from "../interpret/host.js";
import { firstPlace } from "../interpret/steps.js";
import { statementKind } from "../interpret/kinds.js";
import type { Log } from "../interpret/log.js";
import { plainLog, plainNames } from "../interpret/plain-names.js";
import { positive } from "../interpret/solve-questions.js";
import { commitment, standingOf } from "../interpret/standing.js";
import { throughAntecedent } from "../interpret/steps.js";
import type { Claim, ClaimRole, Detail, Reading, Term } from "../interpret/types.js";
import type { ClassifyTables } from "../parse/classify.js";
import { memberText } from "../forms/set-jobs.js";
import { ENDING, ROLE } from "../grammar/jobs.generated.js";
import { frontLeaf, HOSTED } from "../forms/leaf-front.js";
import { nameLeaf, rootOf } from "../realize/words.js";
import type { UiFunction } from "./manifest.js";
import { tagOf } from "./query.js";

/** The applications' name words, and the tables to read a name by. */
export type Names = { applications: ReadonlySet<string>; tables: ClassifyTables };

const nameOf = (t: Term | undefined): string | undefined => (t?.kind === "thing" && t.named && !t.details.length ? `${t.root}${memberText("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.named)}` : undefined);

/** The application a detail names as what holds the thing (*that Obohan holds*), as a grant names a folder (agent-permissions.md#sets). */
export function holderIn(d: Detail, { applications, tables }: Names): string | undefined {
  const { built, part, root, ending } = d.values;
  if (d.kind !== "adjective" || ending !== ENDING.concrete || built !== "role" || part !== ROLE.object || root !== rootOf({ sense: KIND_SENSES.folder }, tables) || d.details?.length || d.frames?.length) return undefined;
  const name = nameOf(d.hosted && throughAntecedent(d.hosted));
  return name !== undefined && applications.has(name) ? name : undefined;
}

const detailsOf = (t: Term): readonly Detail[] => [...("details" in t ? (t.details ?? []) : []), ...(t.kind === "list" ? [...(t.sharedDetails ?? []), ...t.members.flatMap(detailsOf)] : [])];

/** The applications a term names as what holds it. */
export const namesOn = (term: Term | undefined, names: Names): string[] => (term ? detailsOf(term).flatMap((d) => holderIn(d, names) ?? []) : []);

/** Every application a claim names as what holds a thing in it: on a role, on the landmark, or on `/g/`, where a short reply puts it. */
export const namesIn = (claim: Claim, names: Names): Set<string> =>
  new Set([...Object.values(claim.roles), firstPlace(claim)?.hosted, ...claim.predicate].flatMap((t) => namesOn(t, names)));

/** A claim without the application a short reply put on its `/g/`: the rest of it is what is asked. */
export const withoutNamed = (claim: Claim, names: Names): Claim => (claim.predicate.length && claim.predicate.every((t) => namesOn(t, names).length) ? { ...claim, predicate: [] } : claim);

/** *Which application?*, naming each: *held by exactly one of these?*, in the form that names one (joins.md#choice-e). */
export function whichApplication(applications: readonly string[], tables: ClassifyTables): { gloss: string; english: string } {
  const holds = senseLeaf(ROLE.verb, KIND_SENSES.folder, "the kind folder", tables).replace(/^[^-]*-/, "");
  const each = applications.map((name) => nameLeaf(HOSTED, name, tables));
  const gloss = `${frontLeaf(ROLE.act, "question")} | [${frontLeaf(ROLE.adjective, `pair-patient-${holds}`)} | [${each.join(" | ")} | ${frontLeaf(HOSTED, "or-exactly-one")}]]`;
  return { gloss, english: `Which application: ${applications.join(" or ")}?` };
}

/** The verb's root, and whether the claim denies it. */
function verbOf({ verb }: Claim): { root: string; denied: boolean } | undefined {
  const only = verb?.kind === "list" && verb.members.length === 1 ? verb.members[0] : undefined;
  if (verb?.kind === "thing") return { root: verb.root, denied: false };
  return only?.kind === "thing" ? { root: only.root, denied: true } : undefined;
}

/**
 * The application the person said they want for an act: their latest wish or decision about it that names one, as its
 * doer or as what holds a thing in it. A denied one, or one under another frame (*no longer*), takes back what they said
 * before of that application.
 */
export function preferred(root: string, log: Log, speaker: string, names: Names): string | undefined {
  const back = new Set<string>();
  const said = log.entries.filter((e) => e.speaker === speaker).flatMap((e) => e.readings);
  for (const reading of said.reverse()) {
    if (!statementKind(reading).some((k) => k === "wish" || k === "decision")) continue;
    const verb = verbOf(reading.claim);
    const doer = reading.claim.roles.subject;
    const named = nameOf(doer);
    const own = named !== undefined && names.applications.has(named) ? [named] : [];
    if (verb?.root !== root || (doer && doer.kind !== "speaker" && !own.length)) continue;
    const [name, ...more] = new Set([...own, ...namesIn(reading.claim, names)]);
    if (name === undefined || more.length || back.has(name)) continue;
    const plain = !verb.denied && reading.frames.every((f) => f.family === "intention" || f.family === "binder" || passThrough(f, reading.frames));
    if (plain) return name;
    back.add(name);
  }
  return undefined;
}

/**
 * A need's condition, or a result, about the terms of the claim at hand, in place of its tags; undefined when a tag has no
 * term, or stands for several. With `each`, a set stands for the member at hand.
 */
export function about(condition: Reading, terms: ReadonlyMap<string, Term>, each = false): Reading | undefined {
  let lost = false;
  const put = (t: Term): Term => {
    const tag = tagOf(t, condition);
    if (tag === undefined) return t;
    const term = terms.get(tag);
    if (!term || (term.kind === "list" && !each)) lost = true;
    return term ?? t;
  };
  const { claim } = condition;
  // A claim that says nothing of its noun: every sentence about the noun would fit it.
  if (!claim.verb && !claim.predicate.length && !claim.details.length) return undefined;
  const roles = Object.fromEntries(Object.entries(claim.roles).map(([r, t]) => [r, put(t)]));
  const details = claim.details.map((d) => (d.hosted ? { ...d, hosted: put(d.hosted) } : d));
  return lost ? undefined : { ...condition, claim: { ...claim, roles, details } };
}

/** What the log says of a condition last: that it is so, that it is not, or nothing plain. A span is a value's exact text, so a name with `@` is that value too. */
function saidOf(condition: Reading, log: Log, speaker: string): "so" | "not" | undefined {
  const plain = plainNames([...log.readings, condition]);
  const asked = plain(condition);
  const { claim, negated } = positive(asked.claim);
  for (const m of ask({ ...asked, claim }, plainLog(log, plain), {}, { asker: speaker }).reverse()) {
    const { value } = commitment(standingOf(m.path));
    if (value === "no" || m.switches.length) continue;
    return (value === "yes") === negated ? "not" : "so";
  }
  return undefined;
}

/** The term a claim has for each tag of a description's own act; `host` stands for a doer the claim leaves out. */
export function termsOfTags(act: Reading, claim: Claim, host: Term): Map<string, Term> {
  const terms = new Map<string, Term>();
  const bind = (at: Term | undefined, term: Term | undefined): void => {
    const tag = at && tagOf(at, act);
    if (tag !== undefined && term) terms.set(tag, term);
  };
  for (const [role, at] of Object.entries(act.claim.roles) as [ClaimRole, Term][]) bind(at, claim.roles[role] ?? (role === ROLE.subject ? host : undefined));
  bind(firstPlace(act.claim)?.hosted, firstPlace(claim)?.hosted);
  return terms;
}

/** Whether the log says that a need of the function does not hold for a claim; `host` stands for a doer the claim leaves out. */
export function needDenied(fn: UiFunction, claim: Claim, host: Term, log: Log, speaker: string): boolean {
  return fn.record.needs.some(({ reading, condition, when }) => {
    const terms = termsOfTags(reading, claim, host);
    const says = (r: Reading): "so" | "not" | undefined => {
      const asked = about(r, terms);
      return asked && saidOf(asked, log, speaker);
    };
    return (!when || when.every((w) => says(w) === "so")) && says(condition) === "not";
  });
}
