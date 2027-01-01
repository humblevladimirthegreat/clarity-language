// The solver's side of the grammar rows (src/grammar/): the templates a row states, filled and wrapped here, so the
// translator writes what the row says. What no field holds stays in the translator as named code.
import { grammar as discourseHooks } from "../grammar/hooks/discourse.js";
import { grammar as everyProgram } from "../grammar/every-program.js";
import { grammar as holder } from "../grammar/knowing/holder.js";
import { expandRows, firstSolve, sideString, solvesOf } from "../grammar/expand.js";
import { GRAMMAR_FILES } from "../grammar/index.js";
import type { ConstructionRow, GrammarFile } from "../grammar/types.js";
import type { FamilyRow, FnHead, FnRule, HeadOver, PairException, RuleKind, SolverRule, Wrap as WrapRow } from "../grammar/solver-types.js";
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

/** A placeholder's value by its text as the template writes it (`H`, `T`, `T[X]`, `c(Id)`, `Id`, `K`, `Out`, …). */
export type FillValues = Readonly<Partial<Record<string, string>>>;

const escaped = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const compacted = (text: string): string => text.replace(/, /g, ",");

/**
 * A template with its placeholders filled: each key of `values` with a value, as a whole token (not inside a longer
 * name, nor `T` of `T@to`), longest first, in one pass, so a filled value is never filled again. A placeholder with
 * no value stays as written, a logic variable too (`P`, `X`). `compact` drops the template's own space after a
 * comma, as the claim encoder writes a reading's terms (`view(h,t)`); the generic rules keep the spaced form
 * (`view(H, P)`).
 */
export function fill(template: string, values: FillValues, compact = false): string {
  const text = compact ? compacted(template) : template;
  const given = new Map<string, string>();
  for (const [key, value] of Object.entries(values)) if (value !== undefined) given.set(compact ? compacted(key) : key, value);
  if (!given.size) return text;
  const keys = [...given.keys()].sort((a, b) => b.length - a.length).map(escaped);
  const token = new RegExp(`(?<![\\w@])(?:${keys.join("|")})(?![\\w@])`, "g");
  return text.replace(token, (p: string) => given.get(p) ?? p);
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

/** A holder's view of an imagined scene, `view(H, view(S, T))` (the holder over notional pair's one rule). */
const HELD_SCENE = claimed(solveRules(holderPairs.find((p) => sideString(p.over) === "holder" && sideString(p.under) === "notional")?.rules, "holder over notional")[0]!.head);

/** A claim term inside a holder's view of an imagined scene, `s` the supposition's holder (`notional(Id)`). */
export function sceneTerm(h: string, s: string, inner: string): string {
  return fill(HELD_SCENE, { H: h, S: s, T: inner }, true);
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
      // Two times keep apart what one holder claims and denies too (translate-marks.ts).
      const apart = /^not apart\((\w+), (\w+)\)$/.exec(b);
      if (apart) return `not apart(${term(apart[1]!)}, ${term(apart[2]!)})`;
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

// ── The kept functions' texts ───────────────────────────────────────────────

/** A literal as `Translator.rule` takes it: the atom, and its premise for the `used` lines. */
export type RowLiteral = { atom: string; premise?: string };

/** A rule as `Translator.rule` takes it: the head (the `holds` argument, or the marker's), the body with no `on(Id)`, the kind. */
export type RowRule = { head: string; body: RowLiteral[]; kind: RowKind };

/** The kinds `Translator.rule` writes: a template's `marker` and `fact` are written by no kept function. */
export type RowKind = Exclude<RuleKind, "marker" | "fact">;

/** A head as a kept function writes it: the term filled, how many, and the literals it adds to the body. */
export type RowHead = { term: string; over: HeadOver; body: RowLiteral[] };

/** What a translation row gives a kept function: its name, and the rules and heads it writes. */
export type RowTexts = { fn?: string; rules: FnRule[]; heads: FnHead[] };

/**
 * The texts of translation row `row` (its `table.row`), from the grammar files: the `solve` entry that carries
 * the row, with the rules and heads beside its `fn` (a template's rules when the row is a template). Throws when no
 * entry carries the row.
 */
export function rowTexts(row: number, files: readonly GrammarFile[] = GRAMMAR_FILES): RowTexts {
  for (const file of files) {
    for (const r of file.constructions ?? []) {
      for (const solve of solvesOf(r)) {
        if (solve.table?.row !== row) continue;
        if ("fn" in solve) return { fn: solve.fn, rules: solve.rules ?? [], heads: solve.heads ?? [] };
        return { rules: solve.rules, heads: [] };
      }
    }
  }
  throw new Error(`translate-rows: no solve entry carries translation row ${row}`);
}

/** How the caller fills a row's rule: what the function computes, which no placeholder states. */
export type RuleFill = {
  /** The placeholders' values (`Id`, `T`, `T[X]`, `K`, `Out`, `c(Id)`, …), as {@link fill} takes them. */
  values?: FillValues;
  /** Template text replaced as a unit before the placeholders are filled (a row's term text by the computed term). */
  units?: Readonly<Record<string, string>>;
  /** How many items `…k` stands for: the literals before it that name `k` (`i(Id, k)`, `Pk`), once per item from 1. */
  items?: number;
  /** The caller's leading body, before the template's own literals. */
  lead?: readonly RowLiteral[];
  /** The template's literals the lead stands for, as written: dropped from the body (`holds(isa(X, K))`). */
  leadFor?: readonly string[];
  /** Below 0: the head's term denied (`neg(..)`) inside the wrap, a `neg(neg(..))` it makes cancelled. */
  sign?: number;
  /**
   * The slots (`o(Id)`, as written) whose truth pair is swapped: `fits(S, P), holds(P)` reads `fits(P, S),
   * holds(neg(P))`, and back (the outcome of a denied outcome).
   */
  deny?: readonly string[];
  /**
   * The wrap of a held term: the head's (of a `holds`, `choice`, `clash`, `always` or `never` rule) and each
   * `holds(..)` or `not holds(..)` literal's. `slot` is the template's slot (`c(Id)`, `o(Id)`) that a `fits`
   * literal of the body binds the held variable to, as written; none for the head.
   */
  wrap?: (term: string, slot?: string) => string;
};

/** The rules of row `row` a function writes for the key `when`: those keyed `when` and those with no key. */
export function rowRules(row: number, when?: string, files: readonly GrammarFile[] = GRAMMAR_FILES): FnRule[] {
  return rowTexts(row, files).rules.filter((r) => r.when === undefined || r.when === when);
}

/** Row `row`'s rules for `when`, each filled as {@link fillRule} fills it. */
export function filledRules(row: number, how: RuleFill & { when?: string | undefined } = {}, files: readonly GrammarFile[] = GRAMMAR_FILES): RowRule[] {
  return rowRules(row, how.when, files).map((r) => fillRule(r, how));
}

/** Row `row`'s heads, each filled as {@link fillHead} fills it. */
export function filledHeads(row: number, how: RuleFill = {}, files: readonly GrammarFile[] = GRAMMAR_FILES): RowHead[] {
  return rowTexts(row, files).heads.map((h) => fillHead(h, how));
}

/** The head atom's shape for each kind whose head `Translator.rule` writes around its term. */
const HEAD_SHAPES: Partial<Record<RuleKind, RegExp>> = {
  holds: /^holds\((.*)\)$/,
  choice: /^\{ ?holds\((.*)\) ?\}$/,
  gate: /^\{ ?(.*?) ?\}$/,
  clash: /^clash\((.*)\)$/,
  always: /^always\((.*)\)$/,
  never: /^never\((.*)\)$/,
};

/** The kinds whose head term is wrapped. */
const WRAPPED_HEADS: ReadonlySet<RuleKind> = new Set(["holds", "choice", "clash", "always", "never"]);

/** `neg(neg(X))` as `X`, at the top of a term. */
export function cancelled(term: string): string {
  const m = /^neg\(neg\((.*)\)\)$/.exec(term);
  return m && balanced(m[1]!) ? m[1]! : term;
}

function balanced(text: string): boolean {
  let depth = 0;
  for (const ch of text) {
    if (ch === "(") depth++;
    else if (ch === ")" && --depth < 0) return false;
  }
  return depth === 0;
}

/** The literals before `…k` that name `k`, once per item, `k` as the item's number (`i(Id,k)` as `i(Id,1)`, `Pk` as `P1`). */
function expandItems(body: readonly string[], items: number | undefined): string[] {
  const at = body.indexOf("…k");
  if (at < 0) return [...body];
  if (items === undefined) throw new Error(`translate-rows: \`…k\` with no item count in ${body.join(", ")}`);
  let from = at;
  const names = (l: string) => /(?<![\w@])k(?!\w)|\b[A-Z][A-Za-z]*k\b/.test(l);
  while (from > 0 && names(body[from - 1]!)) from--;
  const group = body.slice(from, at);
  const each = Array.from({ length: items }, (_, i) => group.map((l) => l.replace(/(?<![\w@])k(?!\w)/g, String(i + 1)).replace(/\b([A-Z][A-Za-z]*)k\b/g, `$1${i + 1}`))).flat();
  return [...body.slice(0, from), ...each, ...body.slice(at + 1)];
}

/** `fits(A, B)`'s two arguments, split at the top-level comma. */
function fitsArgs(literal: string): [string, string] | undefined {
  const m = /^fits\((.*)\)$/.exec(literal);
  if (!m) return undefined;
  let depth = 0;
  for (let i = 0; i < m[1]!.length; i++) {
    const ch = m[1]![i];
    if (ch === "(") depth++;
    else if (ch === ")") depth--;
    else if (ch === "," && depth === 0) return [m[1]!.slice(0, i), m[1]!.slice(i + 1)];
  }
  return undefined;
}

/** A body's truth pairs over the denied slots swapped (`RuleFill.deny`), on compact template text. */
function swapDenied(body: string[], deny: readonly string[]): string[] {
  const slots = new Set(deny.map(compacted));
  const out = [...body];
  for (let i = 0; i + 1 < out.length; i++) {
    const args = fitsArgs(out[i]!);
    if (!args) continue;
    const [a, b] = args;
    if (slots.has(a) && out[i + 1] === `holds(${b})`) {
      out[i] = `fits(${b},${a})`;
      out[i + 1] = `holds(neg(${b}))`;
    } else if (slots.has(b) && out[i + 1] === `holds(neg(${a}))`) {
      out[i] = `fits(${b},${a})`;
      out[i + 1] = `holds(${a})`;
    }
  }
  return out;
}

/** The slot a body's `fits` literal binds a held term's variable to: `holds(P)` or `holds(neg(P))` after `fits(c(Id), P)`. */
function slotOf(body: readonly string[], held: string): string | undefined {
  const v = /^neg\((.*)\)$/.exec(held)?.[1] ?? held;
  for (const l of body) {
    const args = fitsArgs(l);
    if (args?.[1] === v) return args[0];
    if (args?.[0] === v) return args[1];
  }
  return undefined;
}

/**
 * A row's rule as `Translator.rule` takes it: the head atom split into its term and kind (`holds(T)` gives `T`,
 * `{ holds(T) }` a choice, `{ maybe(Id) }` a gate, `clash` / `always` / `never` their argument; any other kind
 * the whole atom), `on(Id)` dropped (`rule` adds it), `…k` expanded, the caller's lead before the template's
 * literals, the sign and the wrap applied, and each `holds(..)` (its term) and `always(..)` or `never(..)` (the atom) marked a
 * premise. The text is compact, as the claim encoder writes (`fits(c(r1),P)`).
 */
export function fillRule(rule: SolverRule, how: RuleFill = {}): RowRule {
  const prepare = (t: string) => Object.entries(how.units ?? {}).reduce((text, [from, to]) => text.split(compacted(from)).join(to), compacted(t));
  const values = how.values ?? {};
  const head = prepare(rule.head);
  const shape = HEAD_SHAPES[rule.kind];
  const m = shape ? shape.exec(head) : undefined;
  if (shape && !m) throw new Error(`translate-rows: the head ${rule.head} is not of kind ${rule.kind}`);
  if (rule.kind === "marker" || rule.kind === "fact") throw new Error(`translate-rows: Translator.rule writes no ${rule.kind} rule (${rule.head})`);
  let term = fill(m ? m[1]! : head, values, true);
  if (how.sign !== undefined && how.sign < 0) term = cancelled(`neg(${term})`);
  if (how.wrap && WRAPPED_HEADS.has(rule.kind)) term = how.wrap(term);
  const drop = new Set(["on(Id)", ...(how.leadFor ?? [])].map(compacted));
  let lits = expandItems(rule.body.map(prepare), how.items).filter((l) => !drop.has(l));
  if (how.deny?.length) lits = swapDenied(lits, how.deny);
  const body = lits.map((l) => fillLiteral(l, lits, values, how.wrap));
  return { head: term, body: [...(how.lead ?? []), ...body], kind: rule.kind as RowKind };
}

/** One template literal filled, a held term wrapped, and its premise marked. */
function fillLiteral(literal: string, body: readonly string[], values: FillValues, wrap: RuleFill["wrap"]): RowLiteral {
  const held = /^(not )?holds\((.*)\)$/.exec(literal);
  if (held) {
    const filled = fill(held[2]!, values, true);
    const term = wrap ? wrap(filled, slotOf(body, held[2]!)) : filled;
    return held[1] ? { atom: `not holds(${term})` } : { atom: `holds(${term})`, premise: term };
  }
  const atom = fill(literal, values, true);
  return /^(always|never)\(/.test(atom) ? { atom, premise: atom } : { atom };
}

/** A row's head as a kept function writes it: the term and its body filled, compact, the body's premises marked. */
export function fillHead(head: FnHead, how: RuleFill = {}): RowHead {
  const values = how.values ?? {};
  const body = expandItems((head.body ?? []).map(compacted), how.items);
  return { term: fill(head.term, values, true), over: head.over, body: body.map((l) => fillLiteral(l, body, values, how.wrap)) };
}

/**
 * The holder a family's view wrap names, filled (`view(notional(Id), T)` gives `notional(r1)`): the first argument
 * of its `view` term.
 */
export function wrapHolder(family: string, values: FillValues, files: readonly GrammarFile[] = GRAMMAR_FILES): string {
  for (const file of files) {
    for (const f of file.families ?? []) {
      if (f.family !== family) continue;
      const view = (f.wrap ?? []).find((w) => w.kind === "view" && w.term);
      const m = view?.term ? /^view\((.*), T\)$/.exec(view.term) : undefined;
      if (!m) throw new Error(`translate-rows: the family ${family} has no view wrap with a holder`);
      return fill(m[1]!, values, true);
    }
  }
  throw new Error(`translate-rows: no family ${family}`);
}
