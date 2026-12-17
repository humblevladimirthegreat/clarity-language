/**
 * The texts the forms drill and the respeller's totality test run on: every doc example, and every accept and
 * reject witness of every grammar row, each with where it comes from.
 */
import { expandFiles, witnessText } from "../grammar/expand.js";
import { GRAMMAR_FILES } from "../grammar/index.js";
import type { GrammarFile } from "../grammar/types.js";
import { fillSelf } from "../learner-name.js";
import { exampleBlocks } from "../lint/free-english.js";
import { loadGrammarPages } from "../lint/moved-from.js";

/**
 * One corpus text and its source: a doc example with the first page that shows it (`docs/grammar/` relative, its
 * line), or a row's accept or reject witness with the row's id and its grammar file.
 */
export type FormsText =
  | { kind: "doc"; text: string; page: string; line: number }
  | { kind: "accept" | "reject"; text: string; row: string; file: string };

/**
 * The doc examples, as `docExamples` in scripts/engine-diff.ts builds them: each example block's Ageben under
 * `docs/grammar/`, `SELF` filled, deduplicated by text, in page order.
 */
export function docExampleTexts(): FormsText[] {
  const seen = new Set<string>();
  const out: FormsText[] = [];
  for (const page of loadGrammarPages()) {
    for (const block of exampleBlocks(page.markdown)) {
      const text = fillSelf(block.ageben).trim();
      if (!text || seen.has(text)) continue;
      seen.add(text);
      out.push({ kind: "doc", text, page: page.file, line: block.line + 1 });
    }
  }
  return out;
}

/** Every accept and reject witness of every word rule and construction row, after the set rows are expanded. */
export function witnessTexts(files: readonly GrammarFile[] = GRAMMAR_FILES): FormsText[] {
  const out: FormsText[] = [];
  for (const file of expandFiles(files)) {
    for (const row of [...(file.wordRules ?? []), ...(file.constructions ?? [])]) {
      for (const accept of row.accept) out.push({ kind: "accept", text: witnessText(accept), row: row.id, file: file.file });
      for (const reject of row.reject) {
        out.push({ kind: "reject", text: typeof reject === "string" ? reject : reject.text, row: row.id, file: file.file });
      }
    }
  }
  return out;
}

/** The drill's and the totality test's corpus: the doc examples, then the row witnesses. */
export function formsCorpus(): FormsText[] {
  return [...docExampleTexts(), ...witnessTexts()];
}

/** Where a corpus text comes from, in one line: `page.md:12`, or `accept row-id` / `reject row-id`. */
export function formsSource(item: FormsText): string {
  return item.kind === "doc" ? `${item.page}:${item.line}` : `${item.kind} ${item.row}`;
}
