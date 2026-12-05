// The solver's side of the grammar rows (src/grammar/): the templates a row states, filled and wrapped here, so the
// translator writes what the row says. What no field holds stays in the translator as named code.
import { grammar as discourseHooks } from "../grammar/hooks/discourse.js";
import { grammar as everyProgram } from "../grammar/every-program.js";
import { grammar as holder } from "../grammar/knowing/holder.js";
import { expandRows, firstSolve, sideString } from "../grammar/expand.js";
import type { ConstructionRow, FamilyRow, PairException, SolverRule, Wrap as WrapRow } from "../grammar/types.js";
import { MEMBER_JOBS } from "./read-rows.js";

// ── Discourse hooks ─────────────────────────────────────────────────────────

/** What a discourse hook does to the claim it points to, by its row's `solve` field. */
export type HookAction = "kept" | "withdraw" | "except";

/** The discourse-hook page's rows, a set row as its member rows with each member's job (expand.ts). */
const HOOK_ROWS: ConstructionRow[] = expandRows(discourseHooks.constructions, MEMBER_JOBS);

function hookAction(row: ConstructionRow): HookAction | undefined {
  const solve = firstSolve(row);
  if (!solve) return undefined;
  if ("fn" in solve) return solve.fn === "excepted" ? "except" : undefined;
  if (solve.withdraws?.length) return "withdraw";
  return solve.noRule && !solve.rules.length ? "kept" : undefined;
}

/**
 * The discourse hooks' jobs by what they do, from the `hook.*` rows of hooks/discourse.ts: kept (a row that writes no
 * rule), withdraw (a row with `withdraws`) and except (the kept function `excepted`).
 */
export function hookJobs(action: HookAction): ReadonlySet<string> {
  return new Set(HOOK_ROWS.flatMap((r) => (r.reads?.job && r.reads.job !== "fromMember" && hookAction(r) === action ? [r.reads.job] : [])));
}

// ── Templates ───────────────────────────────────────────────────────────────

/** The placeholders a term template fills here, as whole words. */
const FILLED = /\b(H|T|W)\b/g;

/**
 * A template with its placeholders filled. `compact` drops the template's own space after a comma, as the claim
 * encoder writes a reading's terms (`view(h,t)`); the generic rules keep the spaced form (`view(H, P)`).
 */
export function fill(template: string, values: { H?: string; T?: string; W?: string }, compact = false): string {
  const text = compact ? template.replace(/, /g, ",") : template;
  return text.replace(FILLED, (p: string) => values[p as "H" | "T" | "W"] ?? p);
}

/** The argument of a `holds(..)` head: the term a template claims. */
function claimed(head: string): string {
  const m = /^holds\((.*)\)$/.exec(head);
  if (!m) throw new Error(`translate-rows: not a holds head: ${head}`);
  return m[1]!;
}

// ── The holder ──────────────────────────────────────────────────────────────

const holderRow = expandRows(holder.constructions, MEMBER_JOBS).find((r) => r.id === "word.xFamily.holder") as ConstructionRow;
const holderPairs: PairException[] = holder.pairExceptions;
const holderFamily = holder.families.find((f) => f.family === "holder") as FamilyRow;

function solveRules(rules: SolverRule[] | "noRow" | "data" | undefined, what: string): SolverRule[] {
  if (!Array.isArray(rules) || !rules.length) throw new Error(`translate-rows: ${what} has no rules`);
  return rules;
}

/** Holders row 1's term, `view(H, T)`: the holder row's one rule. */
const holderSolve = firstSolve(holderRow);
const VIEW = claimed(solveRules(holderSolve && "rules" in holderSolve ? holderSolve.rules : undefined, holderRow.id)[0]!.head);

/** MAY as its own word under a holder: a term inside the view, `view(H, may(T))` (the pair exception's one rule). */
const VIEW_MAY = claimed(solveRules(holderPairs.find((p) => sideString(p.over) === "holder" && sideString(p.under) === "stance.may")?.rules, "holder over stance.may")[0]!.head);

/** A claim term inside a holder's view, as the reading's rules write it; `may`: the holder's own MAY. */
export function viewTerm(h: string, inner: string, may?: boolean): string {
  return fill(may ? VIEW_MAY : VIEW, { H: h, T: inner }, true);
}

/** A holder's intention, `W(H, T)` (the holder over intention pair's one rule): `W` its name, `plan`, `want` or `decision`. */
const HELD_INTENTION = claimed(solveRules(holderPairs.find((p) => sideString(p.over) === "holder" && sideString(p.under) === "intention")?.rules, "holder over intention")[0]!.head);

/** A claim term inside a holder's intention, as the reading's rules write it. */
export function intentionTerm(w: string, h: string, inner: string): string {
  return fill(HELD_INTENTION, { W: w, H: h, T: inner }, true);
}

/** The holder's view as a term wrap for a generic rule, with the holder as the logic variable `h`. */
export function viewWrap(h: string): (t: string) => string {
  return (t) => fill(VIEW, { H: h, T: t });
}

/** A generic rule's text, `head :- body.`. */
export function ruleText(rule: SolverRule): string {
  return `${rule.head} :- ${rule.body.join(", ")}.`;
}

/**
 * A generic rule under a family's wraps, applied in the row's order (innermost first): a view wraps the head's term,
 * and each `holds(..)` premise when the wrap's premises are `wrapped`; any other literal (`fits`) stays bare.
 */
export function wrapRule(rule: SolverRule, wraps: readonly WrapRow[], term: (t: string) => string): SolverRule {
  let out = rule;
  for (const wrap of wraps) {
    if (wrap.kind !== "view") throw new Error(`translate-rows: no generic form for the ${wrap.kind} wrap`);
    const head = /^(holds|clash)\((.*)\)$/.exec(out.head);
    if (!head) throw new Error(`translate-rows: no wrap for the head ${out.head}`);
    const body = out.body.map((b) => {
      const m = /^holds\((.*)\)$/.exec(b);
      return m && wrap.premises === "wrapped" ? `holds(${term(m[1]!)})` : b;
    });
    out = { ...out, head: `${head[1]}(${term(head[2]!)})`, body };
  }
  return out;
}

/** The generic clash rules (`clash`, `clash.fits`) inside one holder's view: the holder family's wrap over them. */
export function viewClashes(): string[] {
  return ["clash", "clash.fits"].map((id) => {
    const row = everyProgram.everyProgram.find((r) => r.id === id);
    if (!row) throw new Error(`translate-rows: no every-program row ${id}`);
    return ruleText(wrapRule(row.rule, holderFamily.wrap ?? [], viewWrap("H")));
  });
}
