/** The two shapes every module of the meta-docs lint (`npm run lint:meta-docs`) shares: a scanned page and a finding. */

/** One scanned page. `file` is the path from the repo root, with forward slashes. */
export interface MetaPage {
  file: string;
  text: string;
}

/** One finding of one rule. `line` is 1-based; `span` is the text the rule flags; `note` says why when the span alone does not. */
export interface MetaFinding {
  file: string;
  line: number;
  rule: string;
  span: string;
  note?: string;
}
