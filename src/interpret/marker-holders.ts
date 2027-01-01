// What holds a marker over a part of the times (docs/meta/solver.md#translation-table), read from the row that writes it:
// `always(T)` holds `always(except(T, O))`. No wrapper is named here: the rows check (src/grammar/check.ts) fails on a
// row that writes such a marker and does not say what holds it (markerProblem), since a question that the log answers
// would then come back `unknown`.
import { solvesOf } from "../grammar/expand.js";
import { GRAMMAR_FILES } from "../grammar/index.js";
import type { GrammarFile } from "../grammar/types.js";
import type { SolverRule } from "../grammar/solver-types.js";
import { splitAtom } from "./atom-text.js";
import { fill } from "./translate-rows.js";

const compact = (text: string): string => text.replace(/\s+/g, "");

type Held = { marker: string; holder: string };

/** Every rule the rows write: a construction's, a generic one, and a pair exception's. */
const rulesOf = (file: GrammarFile): SolverRule[] => [
  ...(file.constructions ?? []).flatMap((row) => solvesOf(row).flatMap((solve) => solve.rules ?? [])),
  ...(file.everyProgram ?? []).map((row) => row.rule),
  ...(file.pairExceptions ?? []).flatMap((row) => (Array.isArray(row.rules) ? row.rules : [])),
];

const HELD: readonly Held[] = GRAMMAR_FILES.flatMap(rulesOf).flatMap(({ head, heldBy }) => (typeof heldBy === "string" ? [{ marker: compact(head), holder: heldBy }] : []));

/** Lays a template over a term, a capitalized name over any one argument and the same one each time; `found` takes what each name stands for. */
function fits(template: string, term: string, found: Map<string, string>): boolean {
  if (/^[A-Z]\w*$/.test(template)) {
    const before = found.get(template);
    found.set(template, term);
    return before === undefined || before === term;
  }
  if (!template.includes("(")) return template === term;
  if (!term.includes("(")) return false;
  const [as, is] = [splitAtom(template), splitAtom(term)];
  return as.name === is.name && as.args.length === is.args.length && as.args.every((arg, i) => fits(arg, is.args[i]!, found));
}

/** The marker that says at least what `marker` does, by the row that writes it; undefined for a marker over every time, or one that nothing holds. */
export function markerHolder(marker: string): string | undefined {
  if (!/^(always|never)\(/.test(marker)) return undefined;
  for (const held of HELD) {
    const found = new Map<string, string>();
    if (fits(held.marker, marker, found)) return fill(held.holder, Object.fromEntries(found), true);
  }
  return undefined;
}
