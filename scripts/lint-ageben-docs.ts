/**
 * Check Ageben words in docs/grammar/ code spans: they must parse, and
 * content / x-family host roots must be in the lexicon.
 *
 * Morph-gloss pairs (example blockquotes, Morph-column tables, and visible
 * morph lines in translation-exercise spoilers) are compared to the parser.
 * Teach blocks and exercises with loose English must include a morph unless
 * parser output is trivially redundant with that loose line.
 * Translation **Roots used here** English is checked against the lexicon; each
 * bank lists every content root its drills use, and every row is used.
 * Converted checkpoints (`### Practice`) follow the template, and their decision items and
 * **Also correct:** variants pass the item rules (src/lint/practice-item-rules.ts). Their
 * **New words** / **Review** bank has the template columns and a cue on every new row, and
 * its roots match the `core` column in path order (src/core-vocabulary.ts).
 * Each level review sits last in its sidebar group: it introduces no roots, and its items
 * link back to every stage checkpoint of that level (src/lint/level-review.ts).
 * Free English lines on top-level grammar pages are checked for the sentence-and-note shape
 * (src/lint/free-english.ts); so are table English cells that translate an Ageben phrase or
 * sentence, there and on cheat sheets, for shape and parentheses inside the sentence.
 * Sentences that leave their speech act's default word order print as warnings and never fail the run
 * (src/lint/word-order.ts); one marked `<!-- lint: moved -->` prints nothing, and the marker fails on a sentence
 * already in default order.
 * On the number pages, shorthand number examples need a
 * pronunciation row that matches the spoken form computed from the shorthand.
 * Mismatches, leftover ambiguity, and missing morph glosses fail the run.
 * Findings print to stdout. Each file logs morph coverage counts.
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";

import {
  emptySpanStats,
  type AgebenSpanStats,
  lintAgebenSpans,
  lintBareRoots,
  lintNativeOpaque,
  type ConstructionSink,
  walkAgebenSpans,
} from "../src/lint/ageben-docs.js";
import { lintAgebenMarkdown } from "../src/lint/ageben-words.js";
import { lintStaleNames } from "../src/lint/stale-names.js";
import {
  formatMorphGlossFinding,
  lintMorphGlossMarkdown,
} from "../src/lint/morph-gloss-docs.js";
import { lintFreeEnglish, lintTableEnglish } from "../src/lint/free-english.js";
import { LINT_HINTS } from "../src/lint/hints.js";
import { loadHashRows } from "../src/lint/moved-from.js";
import { blankEditorData } from "../src/lint/page-front-matter.js";
import { lintPracticeItems, type RejectionTaught } from "../src/lint/practice-item-rules.js";
import { rejectionPages, taughtBy } from "../src/grammar/taught-rejections.js";
import { GRAMMAR_FILES } from "../src/grammar/index.js";
import {
  formatPracticeBankFinding,
  formatWordBankFinding,
  formatWordBankUsageFinding,
  lintPracticeBank,
  lintWordBankMarkdown,
  lintWordBankUsage,
} from "../src/lint/word-bank-docs.js";
import { invariant } from "../src/assert.js";
import { lintCoreCounts, lintLookAlikes, stageCheckpoints, storedCore } from "../src/core-vocabulary.js";
import {
  parseOverlayCsv,
  parsePublishedCsv,
  validateOverlayPublishedHosts,
} from "../src/lexicon-search.js";
import {
  formatNumberSpeechFinding,
  lintNumberSpeechMarkdown,
  NUMBER_SPEECH_FILES,
} from "../src/lint/number-speech-docs.js";
import {
  formatSection,
  learningOrder,
  pageBand,
  pageSections,
  sidebarPage,
  sectionAt,
  type LearningOrder,
  type PageSections,
} from "../src/lint/learning-order.js";
import {
  constructionCoverageGaps,
  constructionHomes,
  learningOrderFindings,
  orderRegistry,
  pageDependencies,
} from "../src/lint/construction-order.js";
import { duplicateIds } from "../src/lint/grammar-anchors.js";
import { glossLabels, lintTerminology, TERMINOLOGY_PAGE, terminologyPages } from "../src/lint/terminology-docs.js";
import { lintRetieFormat } from "../src/lint/retie-format.js";
import { staleMovedMarkers, withoutDrillWrongForms, wordOrderWarnings, type ParsedSentence } from "../src/lint/word-order.js";
import {
  constructionFamilies,
  drillCoverage,
  drillSkips,
  duplicateDrills,
  type ConstructionUse,
} from "../src/lint/drill-coverage.js";
import { CONSTRUCTIONS as STATIC_CONSTRUCTIONS } from "../src/grammar/registry.js";
import {
  isLevelReview,
  lessonPages,
  levelReviewPages,
  orientation,
  pageRelPath,
  pathPages,
} from "../docs/grammar/.vitepress/lib/reading-order.js";
import { lintLevelReview } from "../src/lint/level-review.js";
import { loadAllowlist } from "../src/lint/allowlist.js";
import { lintCheckpointInventory, practiceSettings, recipeBlocks } from "../src/lint/checkpoint-inventory.js";
import { loadDefaultTables } from "../src/parse/default-tables.js";
import { LOOKAHEAD_CACHE_FILE, useLookaheadCache } from "../src/parse/lookahead-cache.js";
import { lineIndex, lineNumberAt } from "../src/retie/tokens.js";
import { fillSelf } from "../src/learner-name.js";
import { listMarkdown } from "../src/markdown-files.js";
import { REPO_ROOT, readData } from "../src/repo-paths.js";
import { tmpPath } from "../src/tmp-paths.js";
import type { ClassifyTables } from "../src/parse/classify.js";
import { closureCode, PageCache, treeKey } from "./lib/page-cache.js";
import { defineCli } from "../src/define-cli.mjs";
import { citedSets, fragmentIssues, fragmentLetters, judgedSets, pageFragments, type SectionSets } from "../src/forms/fragments.js";

/**
 * Static registry plus one `overlay.*` entry per closed overlay row. The
 * learning-order check covers every entry; the page-level coverage check covers
 * the static registry.
 */
let constructions: ReturnType<typeof orderRegistry> | undefined;
const allConstructions = () => (constructions ??= orderRegistry(loadDefaultTables().overlays.values()));
const grammarDir = join(REPO_ROOT, "docs", "grammar");
const cheatSheetsDir = join(grammarDir, "cheat-sheets");
const isSittingFile = (file: string) => relative(grammarDir, file).replaceAll("\\", "/") === pageRelPath(basename(file));
const metaDir = join(REPO_ROOT, "docs", "meta");
/** A record of past spellings (docs/meta/procedures/retie.md#skipped) keeps its old names. */
const RETIE_SKIP_RE = /^<!--\s*retie:\s*skip\s*-->\s*$/m;

const cli = defineCli({
  summary:
    "Checks backticked and fenced Ageben words under docs/grammar/: they parse and match the lexicon.\n" +
    "Morph-gloss mismatches, leftover ambiguity, missing morph glosses, coverage gaps, translation word-bank\n" +
    "English/lexicon mismatches, learning-order findings and families not practiced in their page band's\n" +
    "translation drill fail. Word banks must list every drill content root, and every row must be used.\n" +
    "Sentences out of their speech act's default word order print as warnings only.",
  flags: {
    "check-ambiguity": { type: "boolean", help: "no effect: the ambiguity check is always on for the corpus (kept for callers)" },
    "order-report": { type: "boolean", help: "list every learning-order finding (the default prints counts)" },
    deps: {
      type: "boolean",
      help:
        "print only the page-to-page dependency report, one tab-separated row per pair: user page, home page,\n" +
        "construction uses, links, construction IDs with counts, link lines. Rows point both ways in the current\n" +
        "order; a row whose home comes later is also a learning-order finding. Reads the whole corpus: give no paths",
    },
    "no-cache": { type: "boolean", help: "lint every page afresh instead of reusing unchanged pages' results from tmp/cache/" },
    fragments: {
      type: "boolean",
      help:
        "print only the fragment counts (src/forms/fragments.ts) by bucket, under the judged rule and the cites rule,\n" +
        "and the top pages by unresolved count; the full list goes to tmp/logs/fragments.tsv. Exits 0",
    },
  },
  args: [{ name: "paths", variadic: true, optional: true, path: true, help: "pages or folders to lint (default every page under docs/grammar/)" }],
  exits: { 0: "every check passes (warnings may print)", 1: ["a finding fails the run", "the lint threw an error"] },
});

function resolveTargets(paths: string[]): string[] {
  return paths.length === 0 ? listMarkdown(grammarDir) : paths.flatMap((arg) => listMarkdown(resolve(arg)));
}

function lintOverlayHosts(): number {
  const published = parsePublishedCsv(
    readData("lexicon-published.csv"),
  );
  const overlays = parseOverlayCsv(
    readData("lexicon-overlays.csv"),
  );
  const errors = validateOverlayPublishedHosts(overlays, published);
  if (errors.length === 0) {
    return 0;
  }
  console.error(`lexicon-overlays.csv: ${errors.length} hosted overlay(s) without a published root`);
  for (const err of errors) {
    console.error(`  row ${err.row ?? "?"} ${err.senseForm}: ${err.reason}`);
  }
  return errors.length;
}

/** Prints construction-coverage gaps; returns their number. */
function extraPagesFromPeels(): Map<string, string[]> {
  const extraPages = new Map<string, string[]>();
  for (const row of loadHashRows()) {
    if (row.to === row.page) continue;
    const list = extraPages.get(row.page) ?? [];
    if (!list.includes(row.to)) list.push(row.to);
    extraPages.set(row.page, list);
  }
  return extraPages;
}

function checkConstructionCoverage(uses: readonly ConstructionUse[]): number {
  // By id, so the list does not move with the rows (the registry lists ids in row order).
  const gaps = constructionCoverageGaps(STATIC_CONSTRUCTIONS, uses, extraPagesFromPeels()).sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  if (gaps.length === 0) return 0;
  console.error(
    `\n${gaps.length} construction(s) not exercised by their anchor page. ` +
      "Add a teach example on that page, or narrow or delete the production:",
  );
  for (const gap of gaps) {
    const where = gap.usedOn.length > 0 ? `used on ${gap.usedOn.join(", ")}` : "used on no page";
    console.error(`  ${gap.id}  →  ${gap.anchor}  (${where}; ${gap.summary})`);
  }
  return gaps.length;
}

/**
 * Prints learning-order findings: failing ones always, forward links only with
 * `--order-report`. Returns the number of failing findings.
 */
function reportLearningOrder(
  order: LearningOrder,
  uses: readonly ConstructionUse[],
  full: boolean,
  scope?: ReadonlySet<string>,
): number {
  const { unresolved, unbandedHomes, notAtHome, unbandedUses, forward, links, failures } = learningOrderFindings(
    order,
    allConstructions(),
    uses,
    pageMarkdown,
    scope,
  );
  const forwardUses = [...forward.values()].reduce((n, f) => n + f.sections.size, 0);
  const unbandedCount = [...unbandedUses.values()].reduce((n, c) => n + c, 0);
  console.log(
    `\nLearning order: ${forward.size} construction(s) used before their home section ` +
      `(${forwardUses} section use(s)); ${links.length} forward link(s); ` +
      `${notAtHome.length} construction families not taught in their home section; ` +
      `${unresolved.length + unbandedHomes.length} home anchor(s) unresolved or outside every band; ` +
      `${unbandedCount} use(s) outside every band.` +
      (full ? "" : " Forward links are report-only; run with --order-report to list them."),
  );
  if (unresolved.length > 0) {
    console.log("\nHome anchors that do not resolve (point each at its teaching heading):");
    for (const line of unresolved) console.log(`  ${line}`);
  }
  if (unbandedHomes.length > 0) {
    console.log("\nHome anchors outside every band (point each at a banded heading):");
    for (const line of unbandedHomes) console.log(`  ${line}`);
  }
  if (notAtHome.length > 0) {
    console.log("\nConstruction families not taught in their home section (add a teach example there):");
    for (const { ids, home, usedIn } of notAtHome) {
      const where = usedIn.length > 0 ? `used in ${usedIn.slice(0, 3).join(", ")}${usedIn.length > 3 ? ", …" : ""}` : "used nowhere";
      console.log(`  ${ids.join(", ")}  →  ${formatSection(home)}  (${where})`);
    }
  }
  if (unbandedUses.size > 0) {
    console.log("\nUses outside every band (section: construction uses; give the page a band: or mark the section ignored):");
    for (const [key, n] of unbandedUses) console.log(`  ${key}: ${n}`);
  }
  if (forward.size > 0) {
    // One line per example: where it is, the span, the construction, and the later home it needs.
    const rows = [...forward].sort(([, a], [, b]) => a.home.position! - b.home.position!);
    for (const [id, f] of rows) {
      for (const e of f.examples) {
        const where = `docs/grammar/${pageRelPath(e.page)}${e.line ? `:${e.line}` : ""}`;
        const span = e.text ? `  \`${e.text}\`` : "";
        console.log(
          `${where}${span}  learning-order  ${id}  →  ${formatSection(f.home)}  (taught later: rewrite with forms taught by here, or move that home earlier)`,
        );
      }
    }
  }
  if (full && links.length > 0) {
    console.log("\nForward links (report only):");
    for (const line of links) console.log(`  ${line}`);
  }
  return failures;
}

/**
 * Drill coverage: each family is practiced by its page's same-band translation
 * drill. A missing drill section and an unpracticed family both fail and always
 * print. Returns the number of findings.
 */
function reportDrillCoverage(order: LearningOrder, uses: readonly ConstructionUse[]): number {
  const homes = constructionHomes(order, allConstructions());
  const skips = drillSkips(loadAllowlist(grammarDir));
  const checked = uses.filter((u) => !u.section.ignored);
  const { missing, uncovered, covered } = drillCoverage(order, constructionFamilies(homes), checked, skips);
  console.log(
    `\nDrill coverage: ${covered} construction famil(ies) practiced in their band's drill; ` +
      `${uncovered.length} not practiced; ${missing.length} page band(s) with no translation practice; ${duplicateDrills(order).length} with more than one.`,
  );
  if (missing.length > 0) {
    console.log("\nPage bands with taught families but no translation practice:");
    for (const key of missing) {
      const [page, band] = key.split("|");
      console.log(`  ${page}  ${band}  (add ### Practice {#${band}-practice}, or mark the allowlist row skip with a reason)`);
    }
  }
  const duplicates = duplicateDrills(order);
  if (duplicates.length > 0) {
    console.log("\nPage bands with more than one translation practice section (merge them into one):");
    for (const { key, drills } of duplicates) console.log(`  ${key.replace("|", "  ")}  (${drills.map(formatSection).join(", ")})`);
  }
  if (uncovered.length > 0) {
    console.log("\nFamilies not practiced in their band's drill (add an item that uses each):");
    for (const { family, drills } of uncovered) {
      console.log(`  ${family.ids.join(", ")}  →  ${drills.map(formatSection).join(", ")}  (taught at ${formatSection(family.home)})`);
    }
  }
  return missing.length + uncovered.length + duplicates.length;
}

/**
 * Checkpoint inventory: each sitting's `checkpoint` front matter (its allowlist row) gives its status and
 * setting, and settings are unique. Returns the number of findings.
 */
function reportCheckpointInventory(orderPages: readonly string[]): number {
  const orientationPages = [...orientation.map((o) => sidebarPage(o.link)), "purpose.md"];
  const sittings = orderPages
    .filter((page) => !isLevelReview(page) && !orientationPages.includes(page))
    .map((page) => {
      const markdown = pageMarkdown.get(page);
      invariant(markdown !== undefined, `checkpoint inventory: ${page} is in the reading order but was not read`);
      return { page, band: pageBand(markdown), settings: practiceSettings(markdown) };
    });
  const recipes = readdirSync(grammarDir)
    .filter((f) => /^say-.*\.md$/.test(f))
    .flatMap((f) => recipeBlocks(f, readFileSync(join(grammarDir, f), "utf8")));
  const findings = lintCheckpointInventory({
    rows: loadAllowlist(grammarDir),
    recipeTable: readFileSync(join(metaDir, "procedures", "drill-generation.md"), "utf8"),
    pages: sittings,
    orientation: orientationPages,
    recipes,
  });
  for (const f of findings) {
    const where = f.line ? `docs/meta/procedures/${f.file}:${f.line}` : `docs/grammar/${pageRelPath(f.file)}`;
    console.error(`${where}  checkpoint-inventory  (${f.detail})`);
  }
  return findings.length;
}

/**
 * `--deps`: one tab-separated row per page pair, in reading order of the user
 * page. Columns: user page, home page, construction uses, links, `id×n` list,
 * link lines.
 */
function printDependencies(order: LearningOrder, uses: readonly ConstructionUse[]): void {
  const at = (page: string) => order.readingOrder.indexOf(page);
  const rows = pageDependencies(order, allConstructions(), uses, pageMarkdown).sort(
    (a, b) => at(a.from) - at(b.from) || at(a.to) - at(b.to),
  );
  console.log(["from", "to", "uses", "links", "constructions", "link_lines"].join("\t"));
  for (const d of rows) {
    const ids = [...d.constructions].sort(([, a], [, b]) => b - a).map(([id, n]) => `${id}×${n}`);
    const total = [...d.constructions.values()].reduce((n, c) => n + c, 0);
    console.log([d.from, d.to, total, d.links.length, ids.join(" "), d.links.join(" ")].join("\t"));
  }
}

const pageMarkdown = new Map<string, string>();

/**
 * The data lintPage's result depends on that the lint reads before any page: the lexicon the parser's tables load, and
 * the reading order. A file a page's computation reads is recorded by the page cache itself, as a dependency.
 */
const CACHE_DATA = ["data/lexicon-published.csv", "data/lexicon-compounds.csv", "data/lexicon-overlays.csv", "docs/grammar/.vitepress/lib/reading-order.json", "package-lock.json"];

/**
 * The code and data lintPage's result depends on, besides the page: the import closure of this script and
 * {@link CACHE_DATA}, which the page cache's code key hashes. Where the import scan is blind, the trees the closure
 * could reach stand in.
 */
function cacheCode(): string[] {
  return closureCode(REPO_ROOT, ["scripts/lint-ageben-docs.ts"], CACHE_DATA, ["src", "data", "docs/grammar/.vitepress/lib"]);
}

const zeroCounts = () => ({
  count: 0,
  morphCount: 0,
  morphChecked: 0,
  morphWithLoose: 0,
  morphRedundantOmitted: 0,
  bankCount: 0,
  practiceCount: 0,
  speechCount: 0,
  spanCount: 0,
  duplicateIdCount: 0,
  retieFormatCount: 0,
  freeEnglishCount: 0,
  staleNameCount: 0,
  wordOrderCount: 0,
  fragmentCount: 0,
});

/**
 * What linting one page yields, as plain data so the page cache can store it: the lines to print in
 * order, the counts, the span classes, and each construction use by its offset in the page.
 */
type PageResult = {
  out: ["log" | "error", string][];
  counts: ReturnType<typeof zeroCounts>;
  spanStats: AgebenSpanStats;
  uses: { id: string; index: number; line: number; text?: string | undefined }[];
};

const staleNameLines = (rel: string, text: string, tables: ClassifyTables): string[] =>
  lintStaleNames(text, tables).map(
    (issue) => `${rel}:${lineNumberAt(text, issue.index)}  \`${issue.name}\`  stale-name  (spelled like a name, but its root is not in the lexicon; write the current name)`,
  );

/**
 * Every check that reads one page alone. Its result depends only on the page's path and text, the
 * code and the data files, which is what lets main() take it from the page cache; a check that reads
 * across pages belongs in main(), after the loop.
 */
let taughtPages: Map<string, Set<string>> | undefined;

/** The Fix it rule's test for a page (translation-exercises.md#item-types): a row teaches the rejection on the page or an earlier one in reading order. */
function rejectionTaughtOn(page: string): RejectionTaught {
  taughtPages ??= rejectionPages(GRAMMAR_FILES);
  return taughtBy(taughtPages, pathPages(), page);
}

/** The judged rule the fragment check reads, built once for every page. */
let fragmentRule: SectionSets | undefined;

function lintPage(file: string, source: string, tables: ClassifyTables): PageResult {
  const out: PageResult["out"] = [];
  const print = { log: (line: string) => void out.push(["log", line]), error: (line: string) => void out.push(["error", line]) };
  const uses: PageResult["uses"] = [];
  const spanStats = emptySpanStats();
  let { count, morphCount, morphChecked, morphWithLoose, morphRedundantOmitted, bankCount, practiceCount, speechCount } = zeroCounts();
  let { spanCount, duplicateIdCount, retieFormatCount, freeEnglishCount, staleNameCount, wordOrderCount, fragmentCount } = zeroCounts();
  // `SELF` slots are checked as the unset default (`zeman`, `z-speaker`); no newlines change.
  const original = fillSelf(source);
  const lineOf = lineIndex(original);
  const rel = relative(REPO_ROOT, file);
  const issues = lintAgebenMarkdown(original, tables);
  for (const issue of issues) {
    count += 1;
    const line = lineOf(issue.index);
    const label = issue.kind === "parse" ? "does not parse" : "unknown root";
    print.error(`${rel}:${line}  \`${issue.token}\`  ${label}  (${issue.detail})`);
  }
  // Every fragment on a grammar page carries a tag its letters match (src/forms/fragments.ts).
  if (!relative(grammarDir, file).startsWith("..")) {
    fragmentRule ??= judgedSets();
    for (const issue of fragmentIssues(original, file, fragmentRule)) {
      fragmentCount += 1;
      print.error(`${rel}:${issue.line}  \`${issue.span}\`  fragment-tag  (${issue.detail})`);
    }
  }

  let used: ConstructionSink | undefined;
  if (isSittingFile(file)) {
    for (const id of duplicateIds(original)) {
      duplicateIdCount += 1;
      print.error(`${rel}  #${id}  id is used more than once on the page (headings and <a id> share one namespace)`);
    }
    for (const finding of lintRetieFormat(original, tables)) {
      retieFormatCount += 1;
      print.error(`${rel}:${lineOf(finding.index)}  retie-format  (${finding.detail})`);
    }
    for (const finding of lintFreeEnglish(original, tables)) {
      freeEnglishCount += 1;
      print.error(`${rel}:${lineOf(finding.index)}  free-english ${finding.kind}  (${finding.detail})`);
    }
    used = (id, index, text) => uses.push({ id, index, line: lineOf(index), text });
  }
  if (isSittingFile(file) || dirname(file) === cheatSheetsDir) {
    for (const finding of lintTableEnglish(original, tables)) {
      freeEnglishCount += 1;
      print.error(`${rel}:${lineOf(finding.index)}  free-english ${finding.kind}  (${finding.detail})`);
    }
  }
  for (const issue of lintBareRoots(original, tables)) {
    spanCount += 1;
    print.error(`${rel}:${lineOf(issue.index)}  \`${issue.text}\`  bare-root  (root ${issue.root} is not in the lexicon; write the current root)`);
  }
  for (const line of staleNameLines(rel, source, tables)) {
    staleNameCount += 1;
    print.error(line);
  }
  for (const issue of lintNativeOpaque(original, tables)) {
    spanCount += 1;
    print.error(`${rel}:${lineOf(issue.index)}  \`${issue.text}\`  native-opaque  (<${issue.payload}> reads as Ageben; an opaque span holds foreign text, so write a foreign word or put Ageben in a cite […])`);
  }
  const sentences: ParsedSentence[] = [];
  const sentenceSink = (text: string, index: number, result: ParsedSentence["result"], moved?: boolean) =>
    sentences.push({ text, index, result, moved });
  for (const issue of lintAgebenSpans(original, tables, spanStats, used, sentenceSink)) {
    spanCount += 1;
    const line = lineOf(issue.index);
    print.error(`${rel}:${line}  \`${issue.text}\`  ${issue.kind}  (${issue.detail})`);
  }
  for (const stale of staleMovedMarkers(sentences)) {
    spanCount += 1;
    print.error(`${rel}:${lineOf(stale.index)}  \`${stale.text}\`  bad-marker  (<!-- lint: moved --> on a sentence already in its act's default order; drop the marker)`);
  }
  for (const warning of wordOrderWarnings(withoutDrillWrongForms(original, sentences))) {
    wordOrderCount += 1;
    print.log(`warning: ${rel}:${lineOf(warning.index)}  word-order  \`${warning.text}\`  ${warning.detail}`);
  }

  const morphResult = lintMorphGlossMarkdown(original, tables);
  morphChecked += morphResult.checked;
  morphWithLoose += morphResult.withLooseEnglish;
  morphRedundantOmitted += morphResult.redundantOmitted;
  const cov = morphResult.withLooseEnglish
    ? `${morphResult.comparedWithLoose} checked, ${morphResult.redundantOmitted} redundant-omitted / ${morphResult.withLooseEnglish} with loose English; `
    : "";
  print.log(`${rel}: ${cov}${morphResult.checked} morph gloss(es) compared to parser`);
  for (const finding of morphResult.findings) {
    morphCount += 1;
    print.log(formatMorphGlossFinding(rel, finding));
  }

  const review = isSittingFile(file) && isLevelReview(basename(file));
  for (const finding of lintPracticeItems(original, tables, { review, page: basename(file), rejectionTaught: rejectionTaughtOn(basename(file)) })) {
    practiceCount += 1;
    print.error(`${rel}:${lineOf(finding.index)}  practice-item  (${finding.detail})`);
  }

  const bankFindings = lintWordBankMarkdown(source, tables);
  for (const finding of bankFindings) {
    bankCount += 1;
    print.log(formatWordBankFinding(rel, finding));
  }
  for (const finding of lintWordBankUsage(source, tables)) {
    bankCount += 1;
    print.log(formatWordBankUsageFinding(rel, finding));
  }
  for (const finding of lintPracticeBank(source, tables)) {
    bankCount += 1;
    print.error(formatPracticeBankFinding(rel, finding));
  }

  if (isSittingFile(file) && NUMBER_SPEECH_FILES.includes(basename(file))) {
    for (const finding of lintNumberSpeechMarkdown(original)) {
      speechCount += 1;
      print.log(formatNumberSpeechFinding(rel, finding));
    }
  }
  const counts = { count, morphCount, morphChecked, morphWithLoose, morphRedundantOmitted, bankCount, practiceCount, speechCount, spanCount, duplicateIdCount, retieFormatCount, freeEnglishCount, staleNameCount, wordOrderCount, fragmentCount };
  return { out, counts, spanStats, uses };
}

/**
 * `--fragments`: count the pages' fragments by bucket under the judged rule (the check's) and the cites rule (for
 * comparison), print the counts and the top pages by unresolved count, and write every fragment to a log.
 */
function reportFragments(files: readonly string[]): void {
  const rules = { judged: judgedSets(), cites: citedSets() };
  const judgedPages = new Set(GRAMMAR_FILES.flatMap((file) => file.prose?.judged ?? []));
  const buckets = ["resolved", "ambiguous", "other-set", "no-set"] as const;
  type Tally = Record<(typeof buckets)[number] | "tagged", number>;
  const tally = (): Tally => ({ resolved: 0, ambiguous: 0, "other-set": 0, "no-set": 0, tagged: 0 });
  const totals = { judged: { page: tally(), summary: tally() }, cites: { page: tally(), summary: tally() } };
  const unresolvedByPage = new Map<string, number>();
  const rows = ["page:line\tspan\tsection\tsummary\tjudged bucket\tjudged candidates\tcites bucket\tcites candidates\tany set\tmark"];
  let multiToken = 0;
  let oneFormAnywhere = 0;
  let onUnjudged = 0;
  for (const file of files) {
    const text = readFileSync(file, "utf8");
    const rel = relative(REPO_ROOT, file);
    const page = basename(file);
    const byCites = pageFragments(text, page, rules.cites);
    pageFragments(text, page, rules.judged).forEach((fragment, i) => {
      const cited = byCites[i]!;
      const where = fragment.summary ? "summary" : "page";
      totals.judged[where][fragment.tag ? "tagged" : fragment.bucket] += 1;
      totals.cites[where][cited.tag ? "tagged" : cited.bucket] += 1;
      if (!fragment.tag && fragment.bucket !== "resolved") {
        unresolvedByPage.set(rel, (unresolvedByPage.get(rel) ?? 0) + 1);
        if (fragment.anySet.length === 1) oneFormAnywhere += 1;
        if (!judgedPages.has(page)) onUnjudged += 1;
      }
      rows.push(
        [
          `${rel}:${fragment.line}`,
          fragment.span,
          fragment.section,
          fragment.summary ? "summary" : "",
          fragment.bucket,
          fragment.candidates.join(" "),
          cited.bucket,
          cited.candidates.join(" "),
          fragment.anySet.join(" "),
          fragment.tag ?? "",
        ].join("\t"),
      );
    });
    multiToken += multiTokenNonWords(text);
  }
  const log = tmpPath("logs", "fragments.tsv");
  mkdirSync(dirname(log), { recursive: true });
  writeFileSync(log, rows.join("\n") + "\n");
  console.log(`fragments: ${rows.length - 1} on ${files.length} pages (${[...judgedPages].length} pages judged by a grammar file)`);
  for (const rule of ["judged", "cites"] as const) {
    for (const where of ["page", "summary"] as const) {
      const t = totals[rule][where];
      const sum = Object.values(t).reduce((a, b) => a + b, 0);
      console.log(`  ${rule} rule, ${where}: ${sum} total, ${[...buckets, "tagged" as const].map((b) => `${b} ${t[b]}`).join(", ")}`);
    }
  }
  console.log(`  of the unresolved (judged rule): ${onUnjudged} on pages no grammar file judges; ${oneFormAnywhere} spell one form of any set`);
  console.log(`  multi-token spans holding a native-letter token that is no word (not counted): ${multiToken}`);
  console.log("top pages by unresolved (judged rule):");
  for (const [rel, n] of [...unresolvedByPage].sort((a, b) => b[1] - a[1]).slice(0, 10)) {
    console.log(`  ${n}\t${rel}${judgedPages.has(basename(rel)) ? "" : " (judged by no grammar file)"}`);
  }
  console.log(`full list: ${relative(REPO_ROOT, log)}`);
}

/** Inline spans of two or more tokens with a native-letter token that is no word: left out of the count, reported. */
function multiTokenNonWords(text: string): number {
  let n = 0;
  walkAgebenSpans(text, {
    text: (span) => {
      const tokens = span.trim().split(/\s+/);
      if (tokens.length > 1 && tokens.some((token) => fragmentLetters(token) !== undefined)) n += 1;
    },
  });
  return n;
}

function main(): void {
  const { flags, args } = cli.parse(process.argv.slice(2));
  const { paths } = args;
  const { "order-report": orderReport, deps } = flags;
  const cache = !flags["no-cache"];
  if (deps && paths.length > 0) cli.refuse("--deps reads the whole corpus; drop the paths.");
  if (flags.fragments) {
    reportFragments(resolveTargets(paths));
    return;
  }
  // `--deps` prints only its report: the lint findings are silenced while the corpus is read.
  const quiet = { log: console.log, error: console.error };
  if (deps) Object.assign(console, { log: () => {}, error: () => {} });
  // Seed only: a build job leaves the cache file to the processes that save it.
  useLookaheadCache(undefined, { save: false });
  const hostIssues = lintOverlayHosts();
  const files = resolveTargets(paths);
  const tables = loadDefaultTables();
  const totals = zeroCounts();
  const spanStats = emptySpanStats();
  const pages = new Map<string, PageSections>();
  const uses: ConstructionUse[] = [];
  const code = cache ? cacheCode() : [];
  // The lookahead file changes no result, so it is covered (no page depends on it) but left out of the key.
  const covered = [...code, relative(REPO_ROOT, LOOKAHEAD_CACHE_FILE)];
  const pageCache = cache ? new PageCache<PageResult>(tmpPath("cache", "lint-ageben-pages.json"), REPO_ROOT, treeKey(REPO_ROOT, code, [process.version]), covered) : undefined;

  for (const file of files) {
    const source = blankEditorData(readFileSync(file, "utf8"));
    const rel = relative(REPO_ROOT, file);
    const result = pageCache ? pageCache.get(rel, source, () => lintPage(file, source, tables)) : lintPage(file, source, tables);
    for (const [stream, line] of result.out) console[stream](line);
    for (const key of Object.keys(totals) as (keyof typeof totals)[]) totals[key] += result.counts[key];
    for (const key of Object.keys(spanStats) as (keyof AgebenSpanStats)[]) spanStats[key] += result.spanStats[key];
    if (isSittingFile(file)) {
      const original = fillSelf(source);
      const ps = pageSections(basename(file), original);
      pages.set(ps.page, ps);
      pageMarkdown.set(ps.page, original);
      for (const use of result.uses) uses.push({ id: use.id, section: sectionAt(ps.sections, use.index), line: use.line, text: use.text });
    }
  }
  pageCache?.save();
  const { count, morphCount, morphChecked, morphWithLoose, morphRedundantOmitted, bankCount, practiceCount, speechCount, spanCount, duplicateIdCount, retieFormatCount, freeEnglishCount, wordOrderCount, fragmentCount } = totals;
  let { staleNameCount } = totals;

  if (deps) {
    Object.assign(console, quiet);
    printDependencies(learningOrder(pathPages(), pages), uses);
    return;
  }

  let terminologyCount = 0;
  const terminology = pageMarkdown.get(TERMINOLOGY_PAGE);
  if (terminology !== undefined) {
    // terminology.md links pages a scoped run did not load: read the rest from disk for this lint only.
    const sitting = new Map(listMarkdown(grammarDir).filter(isSittingFile).map((file) => [basename(file), file]));
    const allPages = terminologyPages(pageMarkdown, sitting.keys(), (page) => fillSelf(readFileSync(sitting.get(page)!, "utf8")));
    const names = new Map<string, string>();
    for (const [page, md] of allPages) {
      const h1 = /^# (.+)$/m.exec(md)?.[1];
      if (h1) names.set(page, h1.replace(/\s*\{#[^}]+\}\s*$/, "").trim());
    }
    for (const item of lessonPages()) names.set(item.page, item.title);
    for (const finding of lintTerminology(terminology, allPages, tables, glossLabels(tables.overlays.values()), names)) {
      terminologyCount += 1;
      console.error(`docs/grammar/${TERMINOLOGY_PAGE}:${lineNumberAt(terminology, finding.index)}  terminology  (${finding.detail})`);
    }
  }

  if (paths.length === 0) {
    for (const file of listMarkdown(metaDir)) {
      const source = readFileSync(file, "utf8");
      if (RETIE_SKIP_RE.test(source)) continue;
      for (const line of staleNameLines(relative(REPO_ROOT, file), source, tables)) {
        staleNameCount += 1;
        console.error(line);
      }
    }
  }

  let coverageCount = 0;
  let orderCount = 0;
  let drillCount = 0;
  let coreCount = 0;
  let lookAlikeCount = 0;
  let reviewCount = 0;
  let inventoryCount = 0;
  if (paths.length === 0) {
    // Each level review is last in its group, so it closes that level.
    const orderPages = pathPages();
    const order = learningOrder(orderPages, pages);
    coverageCount = checkConstructionCoverage(uses);
    orderCount = reportLearningOrder(order, uses, orderReport);
    drillCount = reportDrillCoverage(order, uses);
    inventoryCount = reportCheckpointInventory(orderPages);
    const checkpoints = stageCheckpoints(orderPages, (page) => pageMarkdown.get(page), tables, levelReviewPages);
    const core = storedCore();
    for (const finding of lintCoreCounts(checkpoints, core)) {
      coreCount += 1;
      console.error(`docs/grammar/${finding.page}:${finding.line}  core-vocabulary  (${finding.detail})`);
    }
    for (const finding of lintLookAlikes(checkpoints, core)) {
      lookAlikeCount += 1;
      console.error(`docs/grammar/${finding.page}:${finding.line}  look-alike  (${finding.detail})`);
    }
    for (const reviewPage of levelReviewPages) {
      const reviewMarkdown = pageMarkdown.get(reviewPage);
      if (reviewMarkdown === undefined) continue;
      for (const finding of lintLevelReview(order, reviewPage, reviewMarkdown, levelReviewPages)) {
        reviewCount += 1;
        console.error(`docs/grammar/${reviewPage}:${lineNumberAt(reviewMarkdown, finding.index)}  level-review  (${finding.detail})`);
      }
    }
  } else {
    // A scoped run checks learning order on its own pages, so a word cited before its home fails in
    // the writer's worktree, not first at the full verify. The other pages give only their headings.
    const scope = new Set(pages.keys());
    for (const file of listMarkdown(grammarDir)) {
      if (!isSittingFile(file) || pages.has(basename(file))) continue;
      pages.set(basename(file), pageSections(basename(file), readFileSync(file, "utf8")));
    }
    orderCount = reportLearningOrder(learningOrder(pathPages(), pages), uses, orderReport, scope);
  }

  if (count > 0) {
    console.error(`\n${count} Ageben word issue(s) in docs/grammar/.`);
  }
  if (spanCount > 0) {
    console.error(`\n${spanCount} Ageben sentence / span issue(s) in docs/grammar/.`);
  }
  if (staleNameCount > 0) {
    console.error(`\n${staleNameCount} stale name(s). A house or example name follows its root; respell it from the lexicon.`);
  }
  if (duplicateIdCount > 0) {
    console.error(
      `\n${duplicateIdCount} duplicate id(s). Give each heading a unique id (rename it, or pin one with {#id}); drop an <a id> that repeats its heading's id.`,
    );
  }
  if (retieFormatCount > 0) {
    console.error(
      `\n${retieFormatCount} retie-format issue(s). ${LINT_HINTS.retieFormat}`,
    );
  }
  if (fragmentCount > 0) {
    console.error(`\n${fragmentCount} fragment-tag issue(s). ${LINT_HINTS.fragmentTag}`);
  }
  if (terminologyCount > 0) {
    console.error(`\n${terminologyCount} terminology.md issue(s). Update the entry to match its teaching page.`);
  }
  if (freeEnglishCount > 0) {
    console.error(
      `\n${freeEnglishCount} free English issue(s). ${LINT_HINTS.freeEnglish}`,
    );
  }
  if (morphCount > 0) {
    console.log(`\n${morphCount} morph-gloss issue(s).`);
  }
  if (bankCount > 0) {
    console.log(`\n${bankCount} translation word-bank issue(s). ${LINT_HINTS.wordBank}`);
  }
  if (practiceCount > 0) {
    console.error(
      `\n${practiceCount} checkpoint item issue(s). ${LINT_HINTS.practiceItem}`,
    );
  }

  if (speechCount > 0) {
    console.log(`\n${speechCount} number pronunciation issue(s).`);
  }
  if (coreCount > 0) {
    console.error(
      `\n${coreCount} core-vocabulary issue(s). ${LINT_HINTS.coreVocabulary}`,
    );
  }
  if (lookAlikeCount > 0) {
    console.error(
      `\n${lookAlikeCount} look-alike issue(s). ${LINT_HINTS.lookAlike}`,
    );
  }
  if (inventoryCount > 0) {
    console.error(
      `\n${inventoryCount} checkpoint-inventory issue(s). ${LINT_HINTS.checkpointInventory}`,
    );
  }
  if (reviewCount > 0) {
    console.error(
      `\n${reviewCount} level-review issue(s). ${LINT_HINTS.levelReview}`,
    );
  }
  if (orderCount > 0) {
    console.error(
      `\n${orderCount} learning-order issue(s). ${LINT_HINTS.learningOrder}`,
    );
  }

  if (drillCount > 0) {
    console.error(
      `\n${drillCount} drill-coverage issue(s). ${LINT_HINTS.drillCoverage}`,
    );
  }

  if (wordOrderCount > 0) {
    console.log(
      `\nwarning: ${wordOrderCount} example(s) leave their speech act's default word order. Warnings only; use the default order unless the example shows a move (docs/grammar/beginner/speech-moves.md#act-word-order).`,
    );
  }

  const fail =
    hostIssues +
    count +
    spanCount +
    staleNameCount +
    duplicateIdCount +
    retieFormatCount +
    fragmentCount +
    freeEnglishCount +
    morphCount +
    terminologyCount +
    bankCount +
    practiceCount +
    speechCount +
    coverageCount +
    orderCount +
    drillCount +
    coreCount +
    lookAlikeCount +
    reviewCount +
    inventoryCount;
  if (fail > 0) {
    process.exit(1);
  }
  console.log("OK: overlay hosts match the published lexicon.");
  console.log("OK: Ageben words in docs/grammar/ parse as legal and match the lexicon.");
  console.log(
    `OK: code spans — ${spanStats.sentence} sentence(s) and ${spanStats.phrase} phrase(s) parsed; ` +
      `${spanStats.template} template(s) and ${spanStats["marked-fragment"]} fragment(s) traced; ` +
      `${spanStats["marked-error"]} Fix it wrong form(s), ${spanStats["marked-moved"]} moved on purpose; ` +
      `${spanStats.word} single word(s), ${spanStats.english} English, ${spanStats["text-fence"]} text fence(s); 0 unclassified.`,
  );
  console.log(
    `OK: ${morphChecked} morph gloss(es) compared; ${morphRedundantOmitted} redundant-omitted / ${morphWithLoose} with loose English; glosses match the parser.`,
  );
  console.log("OK: every heading and <a id> on a grammar page is unique.");
  console.log("OK: translation word-bank English matches the lexicon.");
  if (paths.length === 0) console.log("OK: converted checkpoint banks match the core vocabulary; level reviews cover their levels.");
  if (paths.length === 0) console.log("OK: every sitting has one allowlist row; checkpoint settings match it and are unique.");
  console.log("OK: checkpoint items follow the template; decision items and Also correct variants check out.");
  console.log("OK: number pronunciation rows match their shorthand.");
  if (paths.length === 0) {
    console.log(`OK: ${STATIC_CONSTRUCTIONS.size} constructions, all exercised by their anchor page.`);
    console.log("OK: learning order — every construction is taught at home and used no earlier.");
  }
}

try {
  main();
} catch (err) {
  const message = err instanceof Error ? err.message : String(err);
  console.error(message);
  process.exit(1);
}
