// What holds a marker over a part of the times (docs/meta/solver.md#translation-table), read from the row that writes it:
// `always(T)` holds `always(except(T, O))`. No wrapper is named here: the rows check (src/grammar/check.ts) fails on a
// row that writes such a marker and does not say what holds it (markerProblem), since a question that the log answers
// would then come back `unknown`.
import { solvesOf } from "../grammar/expand.js";
import { GRAMMAR_FILES } from "../grammar/index.js";
import type { GrammarFile, SolverRule } from "../grammar/types.js";
import { splitAtom } from "./solve-clingo.js";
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

/** The claim itself, `T` or a template of it with its members (`T[X]`): a marker over it has no wrapper. */
const CLAIM = /^T(\[[^\]]*\])*$/;

/** Whether `part` is one of the arguments of `term`, at any depth. */
const isPartOf = (part: string, term: string): boolean => splitAtom(term).args.some((arg) => arg === part || isPartOf(part, arg));

/** What is wrong with a rule's `heldBy`, or with a marker that has a wrapper and no `heldBy`; undefined when nothing is. */
export function markerProblem({ head, kind, heldBy }: SolverRule): string | undefined {
  const marker = kind === "always" || kind === "never";
  const [term] = marker ? splitAtom(compact(head)).args : [];
  if (term === undefined || CLAIM.test(term)) return heldBy === undefined ? undefined : `\`${head}\` has a \`heldBy\` and no wrapper: only a marker over a part of the times (\`always(except(T, O))\`) says what holds it`;
  if (!term.includes("(")) return `\`${head}\` hides its wrapper behind \`${term}\`: write the wrapper out, one rule for each`;
  if (heldBy === undefined) return `\`${head}\` has a wrapper and does not say what holds it: give \`heldBy\` the marker that says at least as much (\`"${kind}(T)"\`), or \`{ nothing: "<why>" }\``;
  if (typeof heldBy !== "string") return heldBy.nothing.trim() ? undefined : `\`${head}\` is held by nothing and does not say why`;
  const holder = splitAtom(compact(heldBy));
  if ((holder.name === "always" || holder.name === "never") && holder.args.length === 1 && isPartOf(holder.args[0]!, term)) return undefined;
  return `\`${head}\` is held by \`${heldBy}\`, which is no \`always(..)\` or \`never(..)\` over a part of \`${term}\``;
}
