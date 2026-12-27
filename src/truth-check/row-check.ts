// The row check of the truth rules (`npm run grammar-rows -- --check`): each quotes whole sentences of its page, its two
// sides hold together (`ruleProblems`), and no two say one pattern; and each line of the translation table has a rule or a
// reason it has none.
import type { Outcome } from "../grammar/claims.js";
import { solvesOf } from "../grammar/expand.js";
import type { GrammarFile } from "../grammar/types.js";
import { quoteProblem } from "../lint/claim-sentences.js";
import { ruleProblems, type FiledRule } from "./rules.js";

/** What is wrong with the rules, a line each. */
export function truthFindings(rules: readonly FiledRule[], parse: (text: string) => Outcome, markdownOf: (page: string) => string | undefined): string[] {
  const seen = new Map<string, FiledRule>();
  return rules.flatMap((filed) => {
    const { file, row, rule } = filed;
    const twin = seen.get(rule.says);
    seen.set(rule.says, filed);
    const quotes = [rule.cite, ...[rule.asks, rule.granted].flatMap((part) => part?.cite ?? [])].flatMap((cite) => quoteProblem(cite, markdownOf) ?? []);
    const problems = [
      ...quotes,
      ...(twin ? [`${twin.file} ${twin.row} has a rule for the same pattern`] : []),
      ...ruleProblems(rule, (text) => {
        const outcome = parse(text);
        return outcome.ok ? undefined : outcome.why;
      }),
    ];
    return problems.map((problem) => `${file} ${row} \`${rule.says}\`: ${problem}`);
  });
}

/** A line of the translation table as printed; an entry of `solve` that gives none is the row's own. */
const lineText = (line: number | undefined): string => (line === undefined ? "its solve" : `row ${line} of the table`);

/**
 * What is wrong with how the rows' `truth` and `noTruth` cover what their `solve` gives, a line each: a rule or a reason of a
 * line the row does not give, one that names no line where the row gives several, a line with both, and a line with neither.
 * A rule on a row with no `solve` covers nothing and needs nothing.
 */
export function lineFindings(files: readonly GrammarFile[]): string[] {
  const wrong: string[] = [];
  const neither = (at: string, line: string) => wrong.push(`${at}: ${line} has neither a truth rule nor a reason it has none (\`truth\`, \`noTruth\`)`);
  for (const file of files) {
    for (const { id, rule, table, noTruth } of file.everyProgram ?? []) if (table && !noTruth) neither(`${file.file} ${id} (${rule.kind})`, lineText(table.row));
    for (const row of file.constructions ?? []) {
      const lines = solvesOf(row).map(({ table }) => table?.row);
      const only = lines.length === 1 ? lines[0] : undefined;
      const at = `${file.file} ${row.id}`;
      const given = (what: string, line: number | undefined): number | undefined => {
        if (line !== undefined && !lines.includes(line)) wrong.push(`${at} ${what}: the row does not give ${lineText(line)}`);
        else if (line === undefined && lines.length > 1 && !lines.includes(undefined)) wrong.push(`${at} ${what}: the row gives ${lines.length} rows of the table, so say which (\`line\`)`);
        return line ?? only;
      };
      const ruled = new Set((row.truth ?? []).map((rule) => given(`\`${rule.says}\``, rule.line)));
      const reasoned = new Set((row.noTruth ?? []).map(({ why, line }) => given(`"${why}"`, line)));
      if (row.noTruth && !lines.length) wrong.push(`${at}: a reason for no truth on a row with no \`solve\``);
      for (const line of lines) {
        if (ruled.has(line) && reasoned.has(line)) wrong.push(`${at}: ${lineText(line)} has a truth rule and a reason it has none`);
        if (!ruled.has(line) && !reasoned.has(line)) neither(at, lineText(line));
      }
    }
  }
  return wrong;
}
