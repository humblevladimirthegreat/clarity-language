/**
 * The audit's exceptions pass (docs/meta/design-search.md#audit-exceptions): each exception the cost counts, and the
 * changes that would remove it. *Move it* respells the cell to the one its paradigm predicts (a swap when that spelling
 * is live), or takes a slot move the search found after which the paradigm predicts the cell. *Allow it* gives the
 * excepted place the reading its rule predicts: the rule holds where a listed exception stops it, a member takes its
 * family's trait, a set row's member reads as the row does. *Drop it* removes a departing member when another member of
 * the family holds the same job and its paradigm predicts it, which names the route that says the same. Each change
 * the oracle's check before a build refuses is left out, or listed as blocked when a pin or a *closed* cell refused it.
 * An exception whose row is `closed`, or whose pair names a decision, is kept by that decision and is never a change.
 */
import { formOfJob, membersByJob } from "../../../src/forms/inventory.js";
import { familyOf } from "../../../src/grammar/render-reserved.js";
import type { ConstructionRow, GrammarFile } from "../../../src/grammar/types.js";
import { applyCandidate, designCost, listedExceptions, traitDiffs, unpredictedCells, type Candidate, type Design, type Terms } from "./cost.js";
import { departures, keyOf, tupleOf, valueId, type FamilyDimensions, type Paradigm } from "./dimensions.js";
import { EXPONENTS, searchedSets, splitForm, type Exponents } from "./form-space.js";
import type { RateTable } from "./frequency.js";
import type { Found } from "./moves.js";
import { refusalLine, type Refusal } from "./program.js";

/** The kinds of exception the cost counts: an entry of the generated list, a member's trait, a set row's written-out member, a paradigm's departing cell. */
export const EXCEPTION_KINDS = ["listed", "trait", "cell", "departure"] as const;
export type ExceptionKind = (typeof EXCEPTION_KINDS)[number];

/** The three changes the pass tries, in the order it tries them. */
export const CHANGES = ["move", "allow", "drop"] as const;
export type ChangeKind = (typeof CHANGES)[number];

/** One exception the cost counts: its family, a key stable across runs on the same tree, and what it is in words. */
export type CountedException = {
  family: string;
  /** The other families whose cost counts it: a paradigm several families' rows name is counted once in the whole language. */
  alsoIn?: string[];
  kind: ExceptionKind;
  key: string;
  what: string;
  site?: string;
  /** The row that states it, when the row is `closed` or is a pair with a decision: the decision that keeps it. */
  closed?: { row: string; decision: string };
};

/** One change that would remove an exception: what it does, its terms before and after, and its candidate when it only respells. */
export type ExceptionChange = {
  exception: CountedException;
  change: ChangeKind;
  text: string;
  before: Terms;
  after: Terms;
  candidate?: Candidate;
  /** The slot move it takes, as the search named it. */
  move?: string;
  /** A pin's or a closed cell's refusals, as `refusalLine` prints them: the change is blocked. */
  blocked?: string[];
};

export type ExceptionsResult = {
  changes: ExceptionChange[];
  /** Each exception a `closed` row keeps: reported with its decision, never a change. */
  kept: CountedException[];
  /** Changes the check refused for a hard constraint that is no pin and no closed cell, each as a line. */
  refused: string[];
  /** Exceptions none of the three changes removes. */
  unchanged: CountedException[];
};

/** A departing member `set.job`, split at the last dot (a set name has dots, a job none). */
const splitMember = (m: string): { set: string; job: string } => {
  const at = m.lastIndexOf(".");
  return { set: m.slice(0, at), job: m.slice(at + 1) };
};

const joined = (p: Exponents): string => `${p.letter}${p.vowels}${p.ending}`;

/** A construction row's status and decision, by id, over the files as written. */
function closedRows(files: readonly GrammarFile[]): Map<string, string> {
  const out = new Map<string, string>();
  for (const file of files) {
    for (const row of file.constructions ?? []) {
      const r = row as ConstructionRow & { decision?: string };
      if (r.status === "closed") out.set(r.id, r.decision ?? "no decision named");
    }
    for (const rule of file.wordRules ?? []) {
      for (const e of rule.exceptions ?? []) if (e.status === "closed") out.set(`${rule.id}.${e.id}`, e.decision);
    }
  }
  return out;
}

/**
 * Every exception the whole language's cost counts, the departures those of `dims`' paradigms, each once: a paradigm
 * several families name is under the first, the others in `alsoIn`. Sorted by family, kind and key.
 */
export function countedExceptions(design: Design, dims: readonly FamilyDimensions[]): CountedException[] {
  const fam = (file: string) => familyOf({ file } as GrammarFile);
  // The cost counts a family's traits and written-out cells only where it counts the family searchable.
  const searchable = new Set(designCost(design).families.filter((c) => c.searchable).map((c) => c.name));
  const closed = closedRows(design.files);
  const out: CountedException[] = [];
  for (const e of listedExceptions(design.files)) {
    const decision = e.decision ?? closed.get(e.row);
    out.push({ family: fam(e.file), kind: "listed", key: `${e.kind}:${e.row}:${e.what}`, what: `${e.kind} exception of ${e.row}: ${e.what}`, ...(e.site ? { site: e.site } : {}), ...(decision ? { closed: { row: e.decision ? `${e.row} ${e.what.split(":")[0]}` : e.row, decision } } : {}) });
  }
  for (const file of design.files) {
    const family = fam(file.file);
    if (!searchable.has(family)) continue;
    for (const t of traitDiffs(file)) out.push({ family, kind: "trait", key: `${t.family}.${t.member}.${t.key}`, what: `member ${t.member} of ${t.family} sets its own ${t.key}` });
    for (const c of unpredictedCells(file)) out.push({ family, kind: "cell", key: `${c.row}.${c.member}`, what: `${c.member} of set row ${c.row} is written out${c.ownRow ? " as a row of its own" : " with a reading of its own"}` });
  }
  const departing = new Map<string, CountedException>();
  for (const d of dims) {
    for (const p of d.paradigms) {
      for (const m of departures(p, design).members) {
        const key = `${p.name}:${m}`;
        const seen = departing.get(key);
        if (seen) seen.alsoIn = [...(seen.alsoIn ?? []), d.family];
        else departing.set(key, { family: d.family, kind: "departure", key, what: `${m} departs from paradigm ${p.name}` });
      }
    }
  }
  out.push(...departing.values());
  const order = (k: ExceptionKind) => EXCEPTION_KINDS.indexOf(k);
  return out.sort((a, b) => a.family.localeCompare(b.family) || order(a.kind) - order(b.kind) || a.key.localeCompare(b.key));
}

/**
 * The spelling a paradigm predicts for `job`, built from `form` with each dimension's exponents set to the value that
 * names it (a dimension over two exponents writes its key at the first and nothing at the second, so its exponents must
 * be adjacent); undefined when no tuple names the job.
 */
export function predictedSpelling(p: Paradigm, design: Design, job: string, form: string): string | undefined {
  const tuple = Object.entries(p.names).find(([, j]) => j === job)?.[0];
  const parts = splitForm(form);
  if (tuple === undefined || !parts) return undefined;
  const ids = tuple.split(" + ");
  const rules = departures(p, design).variant.rules;
  const next = { ...parts };
  for (const [i, d] of p.dimensions.entries()) {
    const key = Object.keys(rules[i]!).find((k) => valueId(rules[i]![k]!) === ids[i]);
    if (key === undefined) return undefined;
    const at = d.exponents.map((x) => EXPONENTS.indexOf(x)).sort();
    if (at.some((n, k) => k > 0 && n !== at[k - 1]! + 1)) throw new Error(`paradigm ${p.name}: dimension ${d.name} reads exponents that are not adjacent`);
    for (const x of d.exponents) next[x] = x === EXPONENTS[at[0]!] ? key : "";
  }
  const spelled = joined(next);
  return spelled === form ? undefined : spelled;
}

/** Whether `p` predicts `set.job` as `design` spells it. */
const predicts = (p: Paradigm, design: Design, set: string, job: string): boolean => {
  if (!p.sets.includes(set)) return false;
  const parts = splitForm(formOfJob(design.inventory, set, job));
  if (!parts) return false;
  const rules = departures(p, design).variant.rules;
  const vals = p.dimensions.map((d, i) => rules[i]![keyOf(parts, d.exponents)]);
  return vals.every((v) => v !== undefined) && p.names[tupleOf(vals.map((v) => valueId(v!)))] === job;
};

export type PassOptions = {
  table: RateTable;
  /** The oracle's check before a build. */
  check: (candidate: Candidate) => Promise<Refusal[]>;
  /** The slot moves the search found, whose after-design may predict a departing cell. */
  moves?: readonly Found[];
  /** Only these families' exceptions. */
  families?: readonly string[];
  /** The design `dims` was read from, which departures are counted against (default the design itself). */
  base?: Design;
};

/** Terms with the exceptions term, and the rules term by `rules`, lowered: a row change that removes one entry and nothing else the cost counts. */
const lowered = (t: Terms, rules = 0): Terms => ({ ...t, exceptions: t.exceptions - 1, rules: t.rules - rules });

/** The exceptions pass over a design: for each exception the cost counts, each change that removes it and the check does not refuse. */
export async function exceptionsPass(design: Design, dims: readonly FamilyDimensions[], options: PassOptions): Promise<ExceptionsResult> {
  const base = options.base ?? design;
  const before = designCost(design, options.table, base).whole.terms;
  const paradigms = new Map(dims.flatMap((d) => d.paradigms.map((p) => [p.name, p] as const)));
  const result: ExceptionsResult = { changes: [], kept: [], refused: [], unchanged: [] };
  const departingAfter = new Map<string, Set<string>>();
  const afterMove = (f: Found): Set<string> => {
    let set = departingAfter.get(f.move);
    if (!set) {
      const after = applyCandidate(design, f.candidate);
      set = new Set(dims.flatMap((d) => d.paradigms.flatMap((p) => departures(p, after).members.map((m) => `${p.name}:${m}`))));
      departingAfter.set(f.move, set);
    }
    return set;
  };
  const scored = async (e: CountedException, change: ChangeKind, text: string, candidate: Candidate): Promise<ExceptionChange | undefined> => {
    const after = designCost(applyCandidate(design, candidate), options.table, base).whole.terms;
    if (after.exceptions >= before.exceptions) return undefined;
    const refusals = await options.check(candidate);
    const blocking = refusals.filter((r) => r.kind === "pin" || r.kind === "blocked");
    if (refusals.length > blocking.length) {
      result.refused.push(`${e.key} (${change}): ${refusals.filter((r) => !blocking.includes(r)).map(refusalLine).join("; ")}`);
      return undefined;
    }
    return { exception: e, change, text, before, after, candidate, ...(blocking.length ? { blocked: blocking.map(refusalLine) } : {}) };
  };
  for (const e of countedExceptions(design, dims)) {
    if (options.families && ![e.family, ...(e.alsoIn ?? [])].some((f) => options.families!.includes(f))) continue;
    if (e.closed) {
      result.kept.push(e);
      continue;
    }
    const found: ExceptionChange[] = [];
    if (e.kind === "departure") {
      const [name, member] = [e.key.slice(0, e.key.indexOf(":")), e.key.slice(e.key.indexOf(":") + 1)];
      const p = paradigms.get(name)!;
      const { set, job } = splitMember(member);
      const form = formOfJob(design.inventory, set, job);
      const spelled = predictedSpelling(p, design, job, form);
      if (spelled !== undefined) {
        const holder = Object.entries(membersByJob(design.inventory, set)).find(([, f]) => f === spelled)?.[0];
        const trade = { [set]: { [job]: spelled, ...(holder ? { [holder]: form } : {}) } };
        const text = holder ? `swap ${set}.${job} (${form}) with ${set}.${holder} (${spelled}), so ${name} predicts ${job}` : `respell ${set}.${job} from ${form} to ${spelled}, which ${name} predicts`;
        const c = await scored(e, "move", text, { name: `move ${member}`, trade });
        if (c) found.push(c);
      }
      for (const f of options.moves ?? []) {
        if (afterMove(f).has(e.key) || f.after.exceptions >= f.before.exceptions) continue;
        found.push({ exception: e, change: "move", text: `${f.name}, after which ${name} predicts ${job}`, before, after: designCost(applyCandidate(design, f.candidate), options.table, base).whole.terms, candidate: f.candidate, move: f.move, ...(f.why ? { blocked: f.why } : {}) });
      }
      for (const other of searchedSets(design)) {
        const byJob = membersByJob(design.inventory, other);
        if (other === set || !Object.hasOwn(byJob, job)) continue;
        const route = [...paradigms.values()].find((q) => q.family === e.family && predicts(q, design, other, job));
        if (!route) continue;
        const kept = Object.fromEntries(Object.entries(membersByJob(design.inventory, set)).filter(([j]) => j !== job));
        const inventory = { name: `${design.inventory.name} without ${member}`, sets: { ...design.inventory.sets, [set]: kept } };
        const after = designCost({ ...design, inventory }, options.table, base).whole.terms;
        if (after.exceptions < before.exceptions) found.push({ exception: e, change: "drop", text: `drop ${member}: ${other}.${job} (${byJob[job]}) says the same, and ${route.name} predicts it`, before, after });
      }
    } else {
      const text = e.kind === "listed" ? "remove the exception, so its rule holds there" : e.kind === "trait" ? `give ${e.key.replace(/\.[^.]+$/, "")} its family's ${e.key.replace(/^.*\./, "")}` : `let ${e.key} read as its set row predicts`;
      found.push({ exception: e, change: "allow", text, before, after: lowered(before, e.kind === "cell" && e.what.endsWith("a row of its own") ? 1 : 0) });
    }
    if (found.length) result.changes.push(...found);
    else result.unchanged.push(e);
  }
  return result;
}

/** One change's line: the exception, the change and what it does, the terms it lowers, and what blocks it. */
export function changeLine(c: ExceptionChange): string {
  const by = c.after.exceptions - c.before.exceptions;
  return `${c.change} ${c.exception.key}: ${c.text}; exceptions ${by}${c.blocked ? `; ${c.blocked.join("; ")}` : ""}`;
}

/** One kept exception's line: the decision that keeps it, and what it costs. */
export function keptLine(k: CountedException): string {
  return `kept ${k.key}: row ${k.closed!.row} is closed by ${k.closed!.decision}; it costs 1 exception`;
}
