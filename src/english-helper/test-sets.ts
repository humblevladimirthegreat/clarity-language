/**
 * The English helper's test sentences: every English → Ageben checkpoint item with its accepted answers, and the wild
 * set (wild.tsv), plain English with no reference answer. The free checks (reference-coverage.test.ts,
 * scripts/english-helper-recall.ts) and the paid eval (scripts/english-helper-eval.ts) read the same ones.
 */
import { readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { BANDS, pageSections, type Band } from "../lint/learning-order.js";
import { practiceItems } from "../lint/practice-items.js";
import { listMarkdown } from "../markdown-files.js";
import { REPO_ROOT } from "../repo-paths.js";
import { checkpointAnswers } from "./load.js";

/** One test sentence: where it is (`page.md:line`), its level, and its accepted answers (none in the wild set). */
export type TestItem = { set: "checkpoint" | "wild"; source: string; band: Band | "none"; english: string; answers: string[]; phenomenon?: string };

/** Every English → Ageben checkpoint item, reviews included. */
export function checkpointItems(): TestItem[] {
  return listMarkdown(join(REPO_ROOT, "docs", "grammar")).flatMap((file) => {
    const page = basename(file);
    const markdown = readFileSync(file, "utf8");
    const { sections } = pageSections(page, markdown);
    return practiceItems(markdown, { review: page === "review.md" }).items.flatMap((item): TestItem[] => {
      if (item.type !== "en-ag" || !item.promptEnglish) return [];
      const source = `${page}:${markdown.slice(0, item.index).split("\n").length}`;
      const band = sections.filter((s) => s.offset <= item.index && item.index < s.end).at(-1)?.band ?? "none";
      return [{ set: "checkpoint", source, band, english: item.promptEnglish, answers: checkpointAnswers(item, source) }];
    });
  });
}

export const WILD_TSV = join(REPO_ROOT, "src", "english-helper", "wild.tsv");

/** The wild sentences, each `phenomenon<TAB>stage<TAB>english`; a line it cannot read throws, so none is dropped. */
export function wildItems(): TestItem[] {
  return readFileSync(WILD_TSV, "utf8")
    .split("\n")
    .flatMap((line, k): TestItem[] => {
      if (k === 0 || !line.trim() || line.startsWith("#")) return [];
      const [phenomenon, stage, english] = line.split("\t");
      const band = BANDS.find((b) => b === stage);
      if (!phenomenon || !band || !english?.trim()) throw new Error(`wild.tsv:${k + 1}: a line is phenomenon, a stage (${BANDS.join(", ")}) and the English, tab-separated`);
      return [{ set: "wild", source: `wild.tsv:${k + 1}`, band, english, answers: [], phenomenon }];
    });
}
