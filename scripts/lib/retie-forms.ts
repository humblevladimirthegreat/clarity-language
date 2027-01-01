/**
 * `retie-docs --forms MAP`: the closed-form retie. Applies the forms map `npm run forms -- --map REV` wrote to what a
 * lexicon retie walks (the Markdown pages, solver and Spec fixtures, the Claritish keyword forms, source literals: row
 * witnesses and tests), with src/forms/retie.ts, and the inventories in data/ that spell words (closed words, overlay
 * sense forms, compounds), with src/forms/retie-data.ts. A dry run prints each respelling and each `blocking`,
 * `warning` and `review` line; `--write` writes them, stamps the map as applied, and runs `FORMS_REGENERATE`
 * (`runFormsSteps`), naming the commands left when one stops.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";

import { CLARITISH_KEYWORDS_FILE, respellKeywordForms } from "../../src/claritish-keywords.js";
import { parseFormsMap, type FormsMap } from "../../src/forms/map.js";
import { oldNameLabels, respellNameLabels } from "../../src/forms/name-labels.js";
import { extractMorphPairs } from "../../src/lint/morph-gloss-docs.js";
import { memberJob } from "../../src/forms/set-jobs.js";
import { ENDING } from "../../src/grammar/jobs.generated.js";
import { endingMoves, endingsAlone, respellPageEndings } from "../../src/forms/bare-endings.js";
import { onEnding } from "../../src/forms/word-endings.js";
import { RETIE_DATA_FILES, respellDataCsv } from "../../src/forms/retie-data.js";
import { followNamesInPage, formsRetieContext, listOldNameLabels, mapProblems, nameMoves, namesWritten, respellMarkdownForms, writtenNameMoves, type FormsRetieChange, type FormsRetieContext, type FormsRetieLevel, type FormsRetieLine, type FormsRetieResult } from "../../src/forms/retie.js";
import { quotesOf } from "../../src/forms/moved-text.js";
import { loadDefaultTables } from "../../src/parse/default-tables.js";
import { respellSourceForms, respellTextForms } from "../../src/forms/retie-source.js";
import { isTestFile } from "../../src/forms/literal-reader.js";
import { WitnessRecord } from "../../src/forms/witness.js";
import { headingIdRenames } from "../../src/retie/anchors.js";
import { fixtureFromMarkdown, fixtureToMarkdown } from "../../src/retie/fixtures.js";
import { FORMS_RETIE_SKIP_RE, sourceLiterals, vueLiterals } from "../../src/retie/source.js";
import { NOT_NAMES } from "../../src/lint/stale-names.js";
import { lineNumberAt } from "../../src/retie/tokens.js";
import { GRAMMAR_DIR, REPO_ROOT, dataPath } from "../../src/repo-paths.js";
import { applyMaps, pageKeyOf, rewriteRepo } from "./link-rewrite.ts";
import { isNoLinkPath } from "../../.runner/node_modules/story-runner/src/exports/backlog-paths.ts";
import { commonEnglish } from "./retie-steps.ts";

/** Source the closed-form retie never reads: the inventories themselves, the forms tools and their tests, and the oracle's test, which hold both spellings. */
export const FORMS_SOURCE_SKIP = [join(REPO_ROOT, "src", "grammar", "forms"), join(REPO_ROOT, "src", "forms"), join(REPO_ROOT, "scripts", "lib", "retie-forms.ts"), join(REPO_ROOT, "scripts", "lib", "retie-forms.test.ts"), join(REPO_ROOT, "scripts", "lib", "design-search", "oracle.test.ts")];

/** A module a generator writes, which the retie leaves to it. */
const GENERATED_RE = /\.generated\.[mc]?ts$/;

/** What the walk reads: the pages (retie-skip pages already left out), the fixtures among them, and the source files. */
export type FormsRetieInputs = { markdownFiles: string[]; fixtureFiles: string[]; sourceFiles: string[]; textFiles: string[] };

/** `leftovers`: print what the respelling leaves behind (`formsLeftovers`) in place of the dry run's lines, and write nothing. */
export type FormsRetieOptions = { mapPath: string; write: boolean; force: boolean; leftovers?: boolean };

/**
 * A command `--write` runs: `npm <args>`, with `env` set. `needed` marks one whose output every later step loads, so its
 * failure stops the run; `first` is what someone does before running it again by hand.
 */
export type FormsStep = { args: readonly string[]; env?: Readonly<Record<string, string>>; needed?: true; first?: string };

/** The golden a test file writes under `UPDATE_GOLDEN`, by the test's flags and path. */
const golden = (...args: string[]): FormsStep => ({ args: ["test", "--", ...args], env: { UPDATE_GOLDEN: "1" } });

/**
 * What `--write` runs after the respelled files are written, in order: the set files and the job tables generated from
 * the inventories and the word parser compiled from the grammar they fill, which everything after them loads; the lists and blocks read
 * from the rows, the data and the pages' heading ids; the goldens of the solver fixtures (the tests named by a
 * `solve-*.txt`, not the file's others, which may hold an old spelling of their own) and of the expanded rows; then
 * the row blocks, which stop on a section whose stamp the respelled witnesses no longer match, until someone reads it;
 * and last the row check, which writes nothing and stops on each claim stamp that a respelled sentence or word group no
 * longer matches. Nothing before these two waits for a stamp.
 */
export const FORMS_REGENERATE: readonly FormsStep[] = [
  { args: ["run", "grammar-sets", "--", "--write"], needed: true },
  { args: ["run", "inventory-jobs", "--", "--write"], needed: true },
  { args: ["run", "generate:word"], needed: true },
  { args: ["run", "grammar-exceptions", "--", "--write"] },
  { args: ["run", "unassigned-rows", "--", "--write"] },
  { args: ["run", "page-readers", "--", "--write"] },
  { args: ["run", "cheat-sheet-blocks", "--", "--write"] },
  golden("--test-name-pattern", "solve-", "src/interpret/translate.test.ts"),
  golden("src/grammar/expand-rows.test.ts"),
  { args: ["run", "grammar-rows", "--", "--render", "--write"], first: "read each section whose stamp it names, then run its `npm run grammar-rows -- --confirm …`" },
  { args: ["run", "grammar-rows", "--", "--check"], first: "have a reader that did not write the claims compare each claimed sentence and word group it names, then run `npm run grammar-rows -- --confirm-claims PAGE#ID|group:ID`" },
];

/** What someone runs once every step has. */
const FORMS_NEXT = "npm run round-trip -- --lower, npm run build, npm test and npm run grammar-check, then read the review lines above.";

/** A step as typed at a shell. */
export const stepCommand = ({ args, env = {} }: FormsStep): string => [...Object.entries(env).map(([name, value]) => `${name}=${value}`), "npm", ...args].join(" ");

function runStep({ args, env }: FormsStep): void {
  execFileSync("npm", ["--silent", ...args], { cwd: REPO_ROOT, stdio: "inherit", env: { ...process.env, ...env } });
}

/**
 * Runs the steps in order, going on past one that fails unless the rest need it. When any failed, throws with each
 * command left to run, as the last lines the retie prints.
 */
export function runFormsSteps(steps: readonly FormsStep[], log: (line: string) => void, run: (step: FormsStep) => void = runStep): void {
  const left: FormsStep[] = [];
  let cause: unknown;
  for (const [at, step] of steps.entries()) {
    log(stepCommand(step));
    try {
      run(step);
    } catch (e) {
      // A command that ran and failed; one that could not run, or was stopped, has no exit status.
      if (typeof (e as { status?: unknown }).status !== "number") throw e;
      cause ??= e;
      log(`${stepCommand(step)} failed (its output is above)`);
      left.push(...(step.needed ? steps.slice(at) : [step]));
      if (step.needed) break;
    }
  }
  if (left.length === 0) return;
  const lines = left.map((step) => `  ${stepCommand(step)}${step.first ? `  (first ${step.first})` : ""}`);
  throw new Error(["The respelled files are written. Left to run, in order, each once what stopped it is fixed:", ...lines, `Then ${FORMS_NEXT}`].join("\n"), { cause });
}

/**
 * The heading ids a respelling moves, as a link map (`page.md#old` → `page.md#new`): a heading that spells a moved
 * form (`### Only when / never (`hal`)`) takes its slug from the spelling. Pinned `{#id}` ids never move.
 */
export function headingIdMoves(pages: readonly { file: string; before: string; after: string }[]): Map<string, string> {
  const linkMap = new Map<string, string>();
  for (const { file, before, after } of pages) {
    const page = pageKeyOf(file);
    for (const [from, to] of headingIdRenames(before, after)) linkMap.set(`${page}#${from}`, `${page}#${to}`);
  }
  return linkMap;
}

/**
 * A reader of the quotes of the respelled pages: a quote of the page a cite names (`joins.md` the stage page,
 * `cheat-sheets/joins.md` the sheet) as that page moved, its links to the headings in `idMoves` with it. A file under
 * `docs/backlog/` or `docs/plans/` is never cited, and a name that a grammar page shares is the grammar page's.
 */
export function pageQuotes(pages: readonly { file: string; before: string; after: string }[], idMoves: Map<string, string>): (page: string, quote: string) => string | undefined {
  const readers = new Map<string, (quote: string) => string | undefined>();
  for (const { file, before, after } of pages) {
    const key = pageKeyOf(file);
    if (isNoLinkPath(relative(REPO_ROOT, file)) || (readers.has(key) && !file.startsWith(`${GRAMMAR_DIR}/`))) continue;
    readers.set(key, quotesOf([{ before, after: applyMaps(after, file, idMoves).text }]));
  }
  return (page, quote) => readers.get(page)?.(quote);
}

/** The `named` ending's move, when the map makes one. */
const namedMove = (map: FormsMap): { from: string; to: string } | undefined => map.sets.find((change) => change.set === "parser.WORD_ENDING_CONSTRUCTIONS")?.moved.find((member) => member.job === memberJob("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.named));

/**
 * A page's morph lines with each name label respelled as the map moves the `named` ending (`z-Azozon | v-walk` →
 * `z-Azozol | v-walk`): the morph-gloss lint holds each line to the parser's gloss, which labels a name as it is
 * spelled (name-labels.ts). A name on a dictionary compound takes its stem's new spelling in `stems` (`Inventory.stems`).
 * A table cell writes the `|` between words as `\|`. `missed` holds each morph with a label to
 * move that the page does not hold as extracted, with the line its example starts on.
 */
export function respellMorphNameLabels(markdown: string, map: FormsMap, stems?: ReadonlyMap<string, string>): { text: string; changes: number; missed: { morph: string; line: number }[] } {
  const kept = onEnding("", ENDING.named);
  const { from, to } = namedMove(map) ?? { from: kept, to: kept };
  const respell = (morph: string): string => respellNameLabels(morph, from, to, stems);
  const missed: { morph: string; line: number }[] = [];
  let text = markdown;
  let changes = 0;
  const pairs = extractMorphPairs(markdown).sort((a, b) => b.index - a.index);
  for (const { morph: read, index } of pairs) {
    if (respell(read) === read) continue;
    const morph = [read, read.replaceAll("|", "\\|")].find((one) => text.includes(one, index));
    if (morph === undefined) {
      missed.push({ morph: read, line: lineNumberAt(markdown, index) });
      continue;
    }
    const at = text.indexOf(morph, index);
    text = `${text.slice(0, at)}${respell(morph)}${text.slice(at + morph.length)}`;
    changes += 1;
  }
  return { text, changes, missed };
}

/** A conversation file's witness lines (`+ abodun heard, ahelan saw`), English around bare names, which no sentence reading covers. */
const respellWitnessLines = (text: string, ctx: FormsRetieContext, names: ReadonlyMap<string, string>): string => text.replace(/^\+ .*$/gm, (line) => respellTextForms(line, ctx, names).text);

/** Where the walk prints its lines. */
export type FormsRetieOut = { log: (line: string) => void; warn: (line: string) => void; error: (line: string) => void };

/** A text the walk read, before and after, with its respellings and the lines the dry run names for someone to weigh. */
export type FormsWalkText = { file: string; before: string; after: string; changes: readonly { from: string; to: string }[]; named: ReadonlySet<number> };

/** Lines (`file:line  words  text`) where an old word still stands: beside a respelling, on a line left whole, those whose old words are all spelled as English, and those where an old ending stands alone. */
export type FormsLeftovers = { changed: string[]; whole: string[]; english: string[]; endings: string[] };

/** A source file with all but its string literals blanked, and their escapes; any other text without its HTML comments. Lines keep their numbers. */
function readableText(file: string, text: string): string {
  const blank = (part: string): string => part.replace(/[^\n]/g, " ");
  if (!/\.(?:[mc]?ts|vue|json)$/.test(file)) return text.replace(/<!--[\s\S]*?-->/g, blank);
  let out = "";
  for (const { index, body } of file.endsWith(".vue") ? vueLiterals(text) : sourceLiterals(text, file)) {
    out += blank(text.slice(out.length, index)) + body.replace(/\\[a-z]/g, "  ");
  }
  return out + blank(text.slice(out.length));
}

/**
 * The old words a respelling leaves standing that no line of the dry run names. The run's own word respellings are the
 * dictionary, with a name's gloss label by `named`, the move of its ending (`z-←Azozon`), whether or not any word spells
 * the name. Words are compared by their place in the line, so one that another word moved onto is not a leftover. An
 * ending of `endings`, old to new, that stands with no word (`-l`, `"l"`, after a template's gap) is compared so too. A
 * name in English on the old ending counts when its root or compound's stem is in `stems`, the lexicon's.
 */
export function formsLeftovers(texts: readonly FormsWalkText[], english: ReadonlySet<string>, named?: { from: string; to: string }, endings: ReadonlyMap<string, string> = new Map(), stems: { has(stem: string): boolean } = new Set()): FormsLeftovers {
  const moves = new Map(texts.flatMap(({ changes }) => changes.map(({ from, to }) => [from.toLowerCase(), to.toLowerCase()] as const)).filter(([from, to]) => from !== to && /^[a-z]{2,}$/.test(from)));
  const wordsOf = (line: string): string[] => line.toLowerCase().match(/[a-z]+/g) ?? [];
  const found: FormsLeftovers = { changed: [], whole: [], english: [], endings: [] };
  for (const { file, before, after, named: listed } of texts) {
    const old = readableText(file, before).split("\n");
    const written = after.split("\n");
    const spelled = new Set([...endings].flat());
    const isCode = /\.(?:[mc]?ts|vue)$/.test(file);
    const [stoodAlone, alone] = [before, after].map((text) => endingsAlone(text, readableText(file, text), spelled, isCode)) as [string[][], string[][]];
    for (const [at, line] of readableText(file, after).split("\n").entries()) {
      if (listed.has(at + 1)) continue;
      const [had, has] = [stoodAlone[at] ?? [], alone[at] ?? []]; // fallback: a respelling that added a line
      const kept = has.filter((ending, k) => endings.has(ending) && (had.length === has.length ? had[k] === ending : had.includes(ending)));
      if (kept.length > 0) found.endings.push(`${relative(REPO_ROOT, file)}:${at + 1}  ${[...new Set(kept)].join(" ")}  ${written[at]!.trim().slice(0, 200)}`);
      const [was, now] = [wordsOf(old[at] ?? ""), wordsOf(line)];
      const stood = now.filter((word, k) => moves.has(word) && (was.length === now.length ? was[k] === word : !was.some((from) => moves.get(from) === word)));
      const labels = named ? oldNameLabels(line, named.from, named.to, NOT_NAMES).map(({ label }) => label.toLowerCase()) : [];
      stood.push(...labels.filter((label) => !stood.includes(label)));
      const names = named ? namesWritten(line, named.from, stems).map(({ word }) => word.toLowerCase()) : [];
      stood.push(...names.filter((name) => !stood.includes(name)));
      if (stood.length === 0) continue;
      const foreign = stood.filter((word) => labels.includes(word) || !english.has(word));
      const group = foreign.length === 0 ? found.english : old[at] === line ? found.whole : found.changed;
      group.push(`${relative(REPO_ROOT, file)}:${at + 1}  ${[...new Set(foreign.length > 0 ? foreign : stood)].join(" ")}  ${written[at]!.trim().slice(0, 200)}`);
    }
  }
  return found;
}

/** Prints each group's count and the files with the most lines, and saves the lines. */
function reportLeftovers({ changed, whole, english, endings }: FormsLeftovers): void {
  const log = join(REPO_ROOT, "tmp", "logs", "retie-leftovers.txt");
  const groups = [["on lines the retie changed", changed], ["on lines it left whole", whole], ["spelled as English (only in the saved list)", english], ["that is an ending alone", endings]] as const;
  for (const [title, lines] of groups) {
    console.log(`${lines.length} lines with an old word ${title}`);
    if (lines === english) continue;
    const files = new Map<string, number>();
    for (const file of lines.map((line) => line.slice(0, line.indexOf(":")))) files.set(file, (files.get(file) ?? 0) + 1);
    for (const [file, count] of [...files].sort((a, b) => b[1] - a[1]).slice(0, 10)) console.log(`  ${count}  ${file}`);
  }
  mkdirSync(dirname(log), { recursive: true });
  writeFileSync(log, groups.map(([title, lines]) => [`## ${lines.length} ${title}`, ...lines, ""].join("\n")).join("\n"));
  console.log(`Every line: ${relative(REPO_ROOT, log)}. Nothing else written.`);
}

/** What a map respells over some inputs, nothing written: each file's new text, the respellings in them, the heading ids they move, the lines by weight, and each page, source and text file as read (not the inventories in `data/`, which the edit itself respelled). */
export type FormsWalk = { texts: FormsWalkText[]; english: ReadonlySet<string>; endings: ReadonlyMap<string, string>; written: { file: string; text: string }[]; respellings: number; idMoves: Map<string, string>; reviews: number; warnings: number; blocking: number };

/**
 * Reads every input under `map` and respells it, writing nothing: the pages and fixtures, the Claritish keyword forms,
 * the inventories in `data/`, then the source literals. Prints each respelling and each line to weigh to `out`.
 */
export async function walkForms(map: FormsMap, inputs: FormsRetieInputs, out: FormsRetieOut): Promise<FormsWalk> {
  const rel = (file: string) => relative(REPO_ROOT, file);
  let blocking = 0;
  let warnings = 0;
  let reviews = 0;
  let total = 0;
  const block = (line: string) => {
    blocking += 1;
    out.error(line);
  };
  const ctx = formsRetieContext(map, await commonEnglish());
  for (const problem of mapProblems(map, ctx)) block(`map  ${problem}`);
  const stems = nameStems();

  const written: { file: string; text: string }[] = [];
  const texts: FormsWalkText[] = [];
  const keep = (file: string, before: string, after: string, read: string, { changes, lines }: FormsRetieResult, listed: readonly number[] = []): void => {
    texts.push({ file, before, after, changes, named: new Set([...lines.map(({ index }) => lineNumberAt(read, index)), ...listed]) });
  };
  const weigh = (level: FormsRetieLevel, where: string, text: string, detail: string): void => {
    const rendered = `${where}  ${level}  \`${text}\`  (${detail})`;
    if (level === "blocking") block(rendered);
    else if (level === "warning") {
      warnings += 1;
      out.warn(rendered);
    } else {
      reviews += 1;
      out.log(rendered);
    }
  };
  const report = (file: string, original: string, result: FormsRetieResult): void => {
    for (const line of result.lines) weigh(line.level, `${rel(file)}:${lineNumberAt(original, line.index)}`, line.text, line.detail);
    for (const change of result.changes) out.log(`${rel(file)}:${lineNumberAt(original, change.index)}  ${change.from} → ${change.to}`);
    total += result.changes.length;
  };

  // Pages and fixtures (each fixture line a code span), every word they hold before the retie collected.
  const wordsSeen = new Set<string>();
  const fixtures = new Set(inputs.fixtureFiles);
  const respelledPages: { file: string; before: string; after: string }[] = [];
  const pages = inputs.markdownFiles.map((file) => {
    const raw = readFileSync(file, "utf8");
    const page = fixtures.has(file) ? fixtureToMarkdown(raw) : raw;
    const own: { changes: FormsRetieChange[]; lines: FormsRetieLine[] } = { changes: [], lines: [] };
    const result = respellMarkdownForms(fixtures.has(file) ? page : respellPageEndings(page, ctx, own.changes, own.lines), ctx, wordsSeen);
    return { file, raw, page, result: { ...result, changes: [...own.changes, ...result.changes], lines: [...own.lines, ...result.lines] } };
  });
  // Source files the walk reads, the inventories, the tools that hold both spellings and what a generator writes left out.
  const sources = inputs.sourceFiles
    .filter((file) => !GENERATED_RE.test(file) && !FORMS_SOURCE_SKIP.some((skip) => file === skip || file.startsWith(`${skip}/`)))
    .map((file) => ({ file, original: readFileSync(file, "utf8") }))
    .filter(({ original }) => !FORMS_RETIE_SKIP_RE.test(original));
  const textFiles = inputs.textFiles.map((file) => ({ file, original: readFileSync(file, "utf8") }));
  // A name's English moves with the name's word, whichever page spells it, and a name that only English writes by its root.
  const names = new Map([
    ...[...pages.map(({ raw }) => raw), ...[...sources, ...textFiles].map(({ original }) => original)].flatMap((text) => [...writtenNameMoves(text, ctx, stems)]),
    ...nameMoves(pages.flatMap(({ result }) => result.changes), ctx),
  ]);
  for (const { file, raw, page, result } of pages) {
    report(file, page, result);
    // The names in its English and its gloss labels (a fixture's are its `=` lines and comments).
    const english = followNamesInPage(result.text, names);
    if (english.changes.length > 0) out.log(`${rel(file)}  ${english.changes.length} names in its English and its glosses respelled`);
    total += english.changes.length;
    // Then a morph line's labels by the ending alone, for a name that no page spells (a fixture holds none).
    const labels = fixtures.has(file) ? { text: english.text, changes: 0, missed: [] } : respellMorphNameLabels(english.text, map, ctx.inventory.stems);
    if (labels.changes > 0) out.log(`${rel(file)}  ${labels.changes} morph lines with name labels respelled`);
    total += labels.changes;
    const left = [
      ...labels.missed.map(({ morph, line }) => ({ line, text: morph, detail: "a morph line with an old name label, which the page does not hold as read; not respelled" })),
      ...listOldNameLabels(labels.text, ctx).map(({ index, ...one }) => ({ ...one, line: lineNumberAt(labels.text, index) })),
    ];
    for (const { line, text, detail } of left) weigh("review", `${rel(file)}:${line}`, text, detail);
    const changed = result.changes.length > 0 || labels.changes > 0 || english.changes.length > 0;
    const text = !changed ? raw : fixtures.has(file) ? respellWitnessLines(fixtureFromMarkdown(labels.text, raw), ctx, names) : labels.text;
    if (changed) written.push({ file, text });
    keep(file, raw, text, page, result, left.map(({ line }) => line));
    if (changed && !fixtures.has(file)) respelledPages.push({ file, before: raw, after: english.text });
  }
  // Heading ids spelled from a moved form move with it; every link and `page.md#id` cite follows, as a heading move's do.
  const idMoves = headingIdMoves(respelledPages);
  for (const [from, to] of idMoves) out.log(`anchor  ${from} → ${to}`);
  // A moved whole word whose new spelling a page already uses for a word that does not move.
  for (const [from, to] of ctx.inventory.words) {
    if (!ctx.inventory.words.has(to) && wordsSeen.has(to)) block(`collision  ${to}  ${from} moves to ${to}, which the pages already spell for a word that does not move`);
  }

  // Data that spells a form: the Claritish keyword forms, each read as a backtick span.
  const keywordsPath = dataPath(CLARITISH_KEYWORDS_FILE);
  const keywords = respellKeywordForms(readFileSync(keywordsPath, "utf8"), (form) => respellMarkdownForms(`\`${form}\``, ctx).text.slice(1, -1));
  for (const change of keywords.changes) out.log(`${rel(keywordsPath)}:${change.line}  ${change.from} → ${change.to}`);
  if (keywords.changes.length > 0) {
    total += keywords.changes.length;
    written.push({ file: keywordsPath, text: keywords.text });
  }
  // The inventories that spell words: a closed word, an overlay's sense form, a compound row by its parts.
  for (const name of RETIE_DATA_FILES) {
    const file = dataPath(name);
    const original = readFileSync(file, "utf8");
    const result = respellDataCsv(name, original, ctx);
    for (const line of result.lines) weigh(line.level, `${rel(file)}:${line.line}`, line.text, line.detail);
    for (const change of result.changes) out.log(`${rel(file)}:${change.line}  ${change.column}  ${change.from} → ${change.to}`);
    total += result.changes.length;
    if (result.changes.length > 0) written.push({ file, text: result.text });
  }

  // Source literals: row witnesses under src/grammar/, sample fillers, tests, JSON. The rows come first and the tests last,
  // since a test may quote a message, a row's or the code's, or repeat a wrong form a row's witness shows, and a row's
  // quote moves with the page.
  const page = pageQuotes(respelledPages, idMoves);
  const messages: { before: string; after: string }[] = [];
  const witnesses = new WitnessRecord();
  const isRow = (file: string): boolean => rel(file).startsWith("src/grammar/") && !isTestFile(file);
  const passOf = (file: string): number => (isRow(file) ? 0 : isTestFile(file) ? 2 : 1);
  for (const pass of [0, 1, 2]) {
    const message = quotesOf(messages);
    for (const { file, original } of sources) {
      if (passOf(file) !== pass) continue;
      const result = respellSourceForms(original, file, ctx, names, { page, message, witnesses: witnesses.moves });
      messages.push(...result.messages);
      if (pass === 0) witnesses.addAll(result.witnesses);
      report(file, original, result);
      keep(file, original, result.text, original, result);
      if (result.text !== original) written.push({ file, text: result.text });
    }
  }
  for (const { file, original } of textFiles) {
    const result = respellTextForms(original, ctx, names);
    report(file, original, result);
    keep(file, original, result.text, original, result);
    if (result.text !== original) written.push({ file, text: result.text });
  }
  return { texts, english: ctx.english, endings: endingMoves(ctx), written, respellings: total, idMoves, reviews, warnings, blocking };
}

/** What a name is spelled on: the lexicon's roots, and its dictionary compounds' stems as the data still spells them. */
export function nameStems(): { has(stem: string): boolean } {
  const { published, compounds } = loadDefaultTables();
  return { has: (stem) => published.has(stem) || compounds.has(stem) };
}

/** Runs the closed-form retie; throws (exit 1) on `--write` with a blocking line and no `--force`, or a map already applied. */
export async function retieForms(options: FormsRetieOptions, inputs: FormsRetieInputs): Promise<void> {
  const mapText = readFileSync(options.mapPath, "utf8");
  const map = parseFormsMap(mapText);
  const appliedAt = (JSON.parse(mapText) as { appliedAt?: string }).appliedAt;
  const rel = (file: string) => relative(REPO_ROOT, file);
  let blocking = 0;
  const block = (line: string) => {
    blocking += 1;
    console.error(line);
  };

  if (appliedAt) {
    const why = `${rel(options.mapPath)} was already applied at ${appliedAt}; a second retie would respell the new spellings again. Write a fresh map with npm run forms -- --map REV.`;
    if (!options.force) {
      if (options.write) throw new Error(`Not written: ${why}`);
      console.log(why);
      return;
    }
    block(`map  ${why}`);
  }
  if (map.sets.every((change) => change.moved.length === 0)) {
    console.log(`${rel(options.mapPath)} moves no member (${map.sets.length} sets changed); nothing to retie.`);
    return;
  }

  if (options.leftovers) {
    const quiet = (): void => {};
    const { texts, english, endings } = await walkForms(map, inputs, { log: quiet, warn: quiet, error: console.error });
    reportLeftovers(formsLeftovers(texts, english, namedMove(map), endings, nameStems()));
    return;
  }
  const walk = await walkForms(map, inputs, console);
  const { written, idMoves } = walk;
  blocking += walk.blocking;

  const relinks = (write: boolean) => (idMoves.size === 0 ? [] : rewriteRepo(idMoves, new Map(), { skip: new Set(), write }));
  const relinkCount = (files: ReturnType<typeof relinks>) => files.reduce((sum, { changes }) => sum + changes.length, 0);
  const summary = `${walk.respellings} respellings in ${written.length} files; ${idMoves.size} heading ids moved; ${walk.reviews} to review; ${walk.warnings} warning; ${blocking} blocking`;
  if (!options.write) {
    const files = relinks(false);
    console.log(`Dry-run: ${summary}; ${relinkCount(files)} links to them in ${files.length} files. Pass --write to apply.`);
    return;
  }
  if (blocking > 0 && !options.force) throw new Error(`Not written: ${summary}. Fix the map or pass --force.`);
  for (const { file, text } of written) writeFileSync(file, text);
  const relinked = relinks(true);
  for (const { file, changes } of relinked) for (const change of changes) console.log(`${file}  anchor  ${change.from} → ${change.to}`);
  writeFileSync(options.mapPath, `${JSON.stringify({ ...(JSON.parse(mapText) as object), appliedAt: new Date().toISOString() }, null, 2)}\n`);
  console.log(`Wrote ${summary}. Stamped ${rel(options.mapPath)} as applied.`);
  runFormsSteps(FORMS_REGENERATE, console.log);
  console.log(`Next: ${FORMS_NEXT}`);
}
