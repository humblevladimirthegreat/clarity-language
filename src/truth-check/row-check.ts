// The row check of the truth rules (`npm run grammar-rows -- --check`): each quotes whole sentences of its page, its two
// sides hold together (`ruleProblems`), and no two say one pattern.
import type { Outcome } from "../grammar/claims.js";
import { quoteProblem } from "../lint/claim-sentences.js";
import { ruleProblems, type FiledRule } from "./rules.js";

/** What is wrong with the rules, a line each. */
export function truthFindings(rules: readonly FiledRule[], parse: (text: string) => Outcome, markdownOf: (page: string) => string | undefined): string[] {
  const seen = new Map<string, FiledRule>();
  return rules.flatMap((filed) => {
    const { file, row, rule } = filed;
    const twin = seen.get(rule.says);
    seen.set(rule.says, filed);
    const quote = quoteProblem(rule.cite, markdownOf);
    const problems = [
      ...(quote ? [quote] : []),
      ...(twin ? [`${twin.file} ${twin.row} has a rule for the same pattern`] : []),
      ...ruleProblems(rule, (text) => {
        const outcome = parse(text);
        return outcome.ok ? undefined : outcome.why;
      }),
    ];
    return problems.map((problem) => `${file} ${row} \`${rule.says}\`: ${problem}`);
  });
}
