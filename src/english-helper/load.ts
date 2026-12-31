/**
 * Builds the English helper's data in Node: the grammar-page English entries (the shared cache in
 * src/find/entries-cache.ts), the cue index, section bands, and the committed WordNet reverse
 * index, assembled with the lexicon CSVs by browser.ts `createHelperData`.
 */
import { existsSync, readFileSync } from "node:fs";
import { basename, join, relative } from "node:path";

import { loadGrammarEntries } from "../find/entries-cache.js";
import { fillSelf } from "../learner-name.js";
import { pageSections } from "../lint/learning-order.js";
import type { PracticeItem } from "../lint/practice-items.js";
import { sectionRules } from "../lint/section-rules.js";
import { listMarkdown } from "../markdown-files.js";
import { tryParse } from "../parse/index.js";
import { parseCompoundCsv, parsePublishedCsv } from "../lexicon-search.js";
import type { ClassifyTables } from "../parse/classify.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import type { ExamplePair } from "../parse/llm-prompt.js";
import { cheatSheetParadigms, coversPage, translationRecipes } from "../page-contracts.js";
import { dataPath, REPO_ROOT } from "../repo-paths.js";
import type { HelperData, SectionInfo } from "./analyze.js";
import { createHelperData, wordParsesWith, type HelperPayload } from "./browser.js";
import { moreWords } from "./coverage.js";
import { buildCueIndex, grammarPath, teachingEntry } from "./cues.js";
import { parseParadigmBlocks, type ParadigmBlock } from "./paradigms.js";
import { referenceTables, vocabularyEntries, type TranslationReference } from "./reference.js";
import { cueWords } from "./tag.js";
import type { WordnetIndex } from "./wordnet-index.js";

const GRAMMAR_DIR = join(REPO_ROOT, "docs", "grammar");
export const WORDNET_INDEX_PATH = join(REPO_ROOT, "src", "generated", "english-wordnet.json");

function grammarFiles(): string[] {
  return listMarkdown(GRAMMAR_DIR);
}

/** `page.md#id` → title and band, for every heading and `<a id>` on the grammar pages. */
export function loadSections(): Map<string, SectionInfo> {
  const out = new Map<string, SectionInfo>();
  for (const file of grammarFiles()) {
    const page = grammarPath(relative(REPO_ROOT, file));
    const { anchors } = pageSections(page, readFileSync(file, "utf8"));
    for (const [id, section] of anchors) out.set(`${page}#${id}`, { title: section.title, ...(section.band ? { band: section.band } : {}) });
  }
  return out;
}

/** A section's agent summary, and the `form` and `family` lines of its row blocks (src/lint/section-rules.ts). */
export type SectionSummary = { summary: string; forms: readonly string[] };

/**
 * `page.md#id` → the section's agent summary and its row blocks' `form` and `family` lines, for each id of each
 * heading with a summary on the grammar pages (src/lint/section-rules.ts `sectionRules`). A line two of a section's
 * blocks share is kept once.
 */
export function loadSectionSummaries(): Map<string, SectionSummary> {
  const out = new Map<string, SectionSummary>();
  for (const file of grammarFiles()) {
    const page = grammarPath(relative(REPO_ROOT, file));
    for (const rule of sectionRules(readFileSync(file, "utf8"))) {
      const entry: SectionSummary = { summary: rule.summary, forms: [...new Set(rule.blockLines)] };
      for (const id of rule.ids) out.set(`${page}#${id}`, entry);
    }
  }
  return out;
}

/** `page.md#id` → `page.md#slug` of the section the id lands in, for every heading and `<a id>` on the grammar pages. */
export function loadCanonicalAnchors(): Map<string, string> {
  const out = new Map<string, string>();
  for (const file of grammarFiles()) {
    const page = grammarPath(relative(REPO_ROOT, file));
    const { anchors } = pageSections(page, readFileSync(file, "utf8"));
    for (const [id, section] of anchors) out.set(`${page}#${id}`, section.slug ? `${page}#${section.slug}` : page);
  }
  return out;
}

/**
 * Each grammar page's sections as `[slug, first line, end line]` (1-based, end exclusive), every
 * heading level, so the prompt can tell which sections enclose a doc example (`page.md:line`).
 */
export function loadSectionLines(): [string, [string, number, number][]][] {
  return grammarFiles().map((file) => {
    const page = grammarPath(relative(REPO_ROOT, file));
    const markdown = readFileSync(file, "utf8");
    const lineAt = (offset: number) => markdown.slice(0, offset).split("\n").length;
    const ranges = pageSections(page, markdown)
      .sections.filter((s) => s.slug)
      .map((s): [string, number, number] => [s.slug, lineAt(s.offset), lineAt(s.end) + (s.end === markdown.length ? 1 : 0)]);
    return [page, ranges];
  });
}

/**
 * Whether a cheat sheet code span is Ageben: a word or words the word parser takes, or a sentence
 * the full parser takes (spans such as `d[azozon]`). A `…` marks a shape with a hole, so notation.
 */
function cheatSheetForm(): (span: string) => boolean {
  const tables = loadDefaultTables();
  const words = wordParsesWith(tables);
  return (span) => {
    if (span.includes("…")) return false;
    return words(span) || tryParse(span, tables) !== undefined;
  };
}

/** Every cheat sheet table as a paradigm block, its row links resolved to their sections and notation left out of its lean lines (paradigms.ts). */
export function loadParadigmBlocks(canonical: ReadonlyMap<string, string> = loadCanonicalAnchors()): ParadigmBlock[] {
  const isForm = cheatSheetForm();
  return grammarFiles()
    .map((file) => grammarPath(relative(REPO_ROOT, file)))
    .filter((page) => coversPage(cheatSheetParadigms.pages, page))
    .sort()
    .flatMap((page) => parseParadigmBlocks(page, readFileSync(join(GRAMMAR_DIR, page), "utf8"), (link) => canonical.get(link) ?? link, isForm));
}

/** Cheat sheets that teach letters and reading, not words: none of their rows helps a writer who works in glosses. */
const SOUND_SHEETS = new Set(["vowels", "consonants", "sounds-spelling", "to-english", "word-shape-clause"]);

/**
 * The translation reference (reference.ts), read from the cheat sheets, the recipe pages and the lexicon, with the doc
 * examples (`context.index`) for what no sheet shows.
 */
export function loadReference(tables: ClassifyTables, examples: readonly ExamplePair[]): TranslationReference {
  const sections = loadSections();
  const bandOf = (link: string) => sections.get(link)?.band;
  const read = (page: string) => referenceTables(basename(page, ".md"), readFileSync(join(GRAMMAR_DIR, page), "utf8"), tables, bandOf);
  const pages = grammarFiles().map((file) => grammarPath(relative(REPO_ROOT, file))).sort();
  const published = parsePublishedCsv(readFileSync(dataPath("lexicon-published.csv"), "utf8"));
  const compounds = parseCompoundCsv(readFileSync(dataPath("lexicon-compounds.csv"), "utf8"));
  const closed = pages.filter((page) => coversPage(cheatSheetParadigms.pages, page) && !SOUND_SHEETS.has(basename(page, ".md"))).flatMap(read);
  const recipes = pages.filter((page) => coversPage(translationRecipes.pages, page)).flatMap(read);
  const vocabulary = vocabularyEntries([...published.map((r) => ({ stem: r.root, aliases: r.englishAliases ?? [] })), ...compounds.map((r) => ({ stem: r.stem }))], tables);
  const lines = new Map(loadSectionLines());
  const sectionBand = ({ source }: ExamplePair) => {
    const [page = "", line] = source.split(":");
    const section = lines.get(page)?.filter(([, start, end]) => Number(line) >= start && Number(line) < end).at(-1);
    return section && bandOf(`${page}#${section[0]}`);
  };
  return { closed, recipes, vocabulary, more: moreWords({ closed, vocabulary }, examples, sectionBand) };
}

/** The committed WordNet reverse index (scripts/english-helper-wordnet.ts), when it exists. */
export function loadWordnetIndex(): WordnetIndex | undefined {
  return existsSync(WORDNET_INDEX_PATH) ? (JSON.parse(readFileSync(WORDNET_INDEX_PATH, "utf8")) as WordnetIndex) : undefined;
}

/**
 * An English → Ageben checkpoint item's accepted answers, `SELF` filled: its spoiler's Ageben line, then each
 * *also correct* span. Throws, naming `source` (`page.md:line`), when the spoiler has no Ageben line, so an
 * eval never scores fewer items than the pages hold.
 */
export function checkpointAnswers(item: PracticeItem, source: string): string[] {
  const main = item.spoiler.find((line) => line.kind === "ageben");
  if (!main) throw new Error(`${source}: checkpoint item has no Ageben answer line (a \`…\` code span alone on a spoiler line)`);
  return [main.text, ...item.alsoCorrect.map((span) => span.text)].map((answer) => fillSelf(answer));
}

/** The grammar-page data the analyzer needs, JSON-safe (the Inspect page reads it at site build). */
export function helperPayload(): HelperPayload {
  const entries = loadGrammarEntries();
  const wordnet = loadWordnetIndex();
  const sections = loadSections();
  return {
    // The cue index has already read `cues`; the entries answer one-word lookups, and `teach` leads a recipe row to its examples.
    entries: entries.filter(teachingEntry).map(({ cues: _cues, ...entry }) => entry),
    cues: [...buildCueIndex(entries, cueWords, sections)],
    sections: [...sections],
    ...(wordnet ? { wordnet } : {}),
  };
}

let helperData: HelperData | undefined;

/** The helper's data from the repo, built once per process and shared by every caller: read it, never change it. */
export function loadHelperData(): HelperData {
  const csv = (name: string) => readFileSync(dataPath(name), "utf8");
  helperData ??= createHelperData(
    helperPayload(),
    { published: csv("lexicon-published.csv"), overlays: csv("lexicon-overlays.csv"), compounds: csv("lexicon-compounds.csv") },
    loadDefaultTables(),
  );
  return helperData;
}
