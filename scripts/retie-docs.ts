/**
 * Retie Ageben in the docs, AGENTS.md / README.md, source string literals, and solver and Spec fixtures
 * from the map dumped by convert-word --lexicon (which already retied the lexicon CSVs).
 *
 * Run and flags: printUsage below (`npm run retie-docs -- --help`).
 *
 * Only spans the doc lint reads as Ageben are rewritten (plus emphasised prose runs that parse
 * as an Ageben sentence or phrase); other hits are listed for review. English copies follow
 * their Ageben: named-word names, quoted payloads, morph lines, and heading anchors.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync, unlinkSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";

import { CLARITISH_KEYWORDS_FILE, respellKeywordForms } from "../src/claritish-keywords.js";
import { CLOSED_ENTRIES, HOUSE_CAST, closedRootsIn, namedEnglish } from "../src/closed-roots.js";
import { parseCompoundCsv, validateCompoundRows } from "../src/lexicon-compounds.js";
import { ensureFrequencyFile, loadFrequencyRanks } from "../src/lexicon-place.js";
import { listMarkdown } from "../src/markdown-files.js";
import { ENGLISH_IN_CODE } from "../src/lint/ageben-docs.js";
import { loadDefaultTables } from "../src/parse/index.js";
import { parseWord } from "../src/parse/word.js";
import { headingIdRenames, relinkMarkdown, relinkOverlayAnchors, type AnchorRenames } from "../src/retie/anchors.js";
import { mergeFollowPairs } from "../src/retie/follow.js";
import { finishFollow, rewriteMarkdown, type RetieMarkdownResult } from "../src/retie/markdown.js";
import {
  checkMapCollisions,
  parseRetieMapJson,
  RETIE_MAP_RELATIVE_PATH,
  unreadableOldRoots,
} from "../src/retie/map.js";
import { rewriteSourceComments } from "../src/retie/comments.js";
import { rewriteSourceLiterals, SOURCE_RETIE_SKIP_RE } from "../src/retie/source.js";
import { respellDerived, wordPairsOf } from "../src/retie/derived.js";
import { respellInitials } from "../src/retie/initials.js";
import { letterNameTable, respellLetterNames } from "../src/retie/letter-names.js";
import { lineNumberAt, peelChunk } from "../src/retie/tokens.js";
import { lexiconConverted, retieTables } from "../src/retie/tables.js";
import { verifyRetiedSpans } from "../src/retie/verify.js";
import { REPO_ROOT, dataPath, grammarFile } from "../src/repo-paths.js";
import { BACKLOG_ROOT, PLANS_ROOT, REJECTED_DIR } from "./lib/plan-paths.js";
import { fixtureFromMarkdown, fixtureToMarkdown, goldenOf, listFixtures } from "../src/retie/fixtures.js";
import { applyResumeKeeps, bareResumeDrift, newLintFindings, rootsInUse } from "../src/retie/drift.js";

/** The backlog and plan folders: retied like the docs, but a collision only they see is theirs to fix. */
const NOTE_DIRS = [BACKLOG_ROOT, PLANS_ROOT].map((root) => join(REPO_ROOT, root.slice(0, -1)));
const markdownDirs = [
  join(REPO_ROOT, "docs", "grammar"),
  join(REPO_ROOT, "docs", "examples"),
  join(REPO_ROOT, "docs", "meta"),
  ...NOTE_DIRS,
];
/** Rejected ideas and epics record a past design, spelled as it was. */
const SKIP_DIRS = [join(REPO_ROOT, REJECTED_DIR)];
/** TODO.md is planning notes and is never retied. */
const topLevelMarkdown = ["AGENTS.md", "README.md"].map((name) => join(REPO_ROOT, name));
/** Page-level opt-out for records of past spellings and tooling notes (the marker on a line of its own, not quoted in prose). */
const RETIE_SKIP_RE = /^<!--\s*retie:\s*skip\s*-->\s*$/m;
const compoundsPath = dataPath("lexicon-compounds.csv");
const overlaysPath = dataPath("lexicon-overlays.csv");
const grammarDir = join(REPO_ROOT, "docs", "grammar");
/** Source whose string literals hold Ageben. The retie tool's own tests use their own maps. */
const sourceDirs = [join(REPO_ROOT, "src"), join(REPO_ROOT, "scripts"), join(grammarDir, ".vitepress")];
/** Skipped by the source scan. `closed-roots.ts` is resynced by emoji in `convert-word --lexicon`. */
const SOURCE_SKIP = [
  join(REPO_ROOT, "src", "retie"),
  join(REPO_ROOT, "src", "generated"),
  join(REPO_ROOT, "scripts", "retie-docs.ts"),
  join(REPO_ROOT, "src", "closed-roots.ts"),
  join(REPO_ROOT, "src", "closed-roots.test.ts"),
];
/** Solver fixtures: Ageben one sentence to a line, retied as Markdown (src/retie/fixtures.ts). */
const fixtureDir = join(REPO_ROOT, "src", "interpret", "fixtures");
/** Spec fixtures: the same line format (parseProbe's), retied the same way. */
const specFixtureDir = join(REPO_ROOT, "src", "spec", "fixtures");
/** Frequency rank below which a word counts as common English for review. */
const COMMON_ENGLISH_RANK = 30000;

type CliOptions = {
  mapPath: string;
  write: boolean;
  force: boolean;
};

function parseArgs(argv: string[]): CliOptions {
  let mapPath = join(REPO_ROOT, RETIE_MAP_RELATIVE_PATH);
  let write = false;
  let force = false;
  if (argv.includes("--help") || argv.includes("-h")) {
    printUsage();
    process.exit(0);
  }

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]!;
    if (arg === "--write") {
      write = true;
      continue;
    }
    if (arg === "--force") {
      force = true;
      continue;
    }
    if (arg === "--map") {
      const value = argv[++i];
      if (!value) {
        throw new Error("Missing value for --map");
      }
      mapPath = value;
      continue;
    }
    throw new Error(`Unknown argument: ${arg}`);
  }

  return { mapPath, write, force };
}

function printUsage(): void {
  console.log(`Usage: npm run retie-docs -- [--map PATH] [--write] [--force]

Reties Ageben from the map convert-word --lexicon wrote (it already retied the lexicon CSVs;
this only checks them) in docs/grammar/, docs/examples/, docs/meta/, ${BACKLOG_ROOT} (not
${REJECTED_DIR}/), ${PLANS_ROOT}, AGENTS.md, README.md, string literals under src/ (tests
included), scripts/ and the grammar site, solver fixtures (src/interpret/fixtures/*.txt), Spec
fixtures (src/spec/fixtures/*.spec.ab), and overlay anchors.

  (no flag)    dry run: prints each retie (file:line old → new, and english, morph and anchor
               lines), each review, warning and blocking line, a language-name line when 👓
               moves (then run rename-language), and a summary; writes nothing
  --map PATH   the retie map (default ${RETIE_MAP_RELATIVE_PATH})
  --write      writes the reties and stamps the map as applied, then rebuilds the solve-*.lp
               golden of each retied solver fixture and regenerates the cheat-sheet blocks, the
               English-helper WordNet index and the row blocks (grammar-rows --render --write)
  --force      writes despite blocking findings: a rewrite that stops parsing, moves an
               unmapped root, rebinds a resume or splits a marked shared short cut, a map
               collision, an old spelling the word grammar cannot read, a lint finding the
               retie would add, or a map already applied (which, without --force, also stops
               the dry run)
  --help, -h   print this help`);
}

function listSource(dir: string): string[] {
  if (!existsSync(dir) || SOURCE_SKIP.some((skip) => dir === skip)) {
    return [];
  }
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (name === "node_modules" || name === "cache" || name === "dist" || SOURCE_SKIP.includes(full)) {
      continue;
    }
    if (statSync(full).isDirectory()) {
      out.push(...listSource(full));
    } else if (/\.(ts|mts|mjs|vue)$/.test(name) && !name.endsWith(".d.ts")) {
      out.push(full);
    }
  }
  return out.sort();
}

async function commonEnglish(): Promise<Set<string>> {
  try {
    await ensureFrequencyFile();
  } catch {
    console.warn("English word list unavailable; English-word review limited to the doc lint's list.");
    return new Set(ENGLISH_IN_CODE);
  }
  const words = new Set(ENGLISH_IN_CODE);
  for (const [word, rank] of loadFrequencyRanks()) {
    if (rank <= COMMON_ENGLISH_RANK) words.add(word);
  }
  return words;
}

type MapFileState = { appliedAt?: string };

async function main(): Promise<void> {
  const options = parseArgs(process.argv.slice(2));
  if (!existsSync(options.mapPath)) {
    throw new Error(
      `Retie map not found: ${options.mapPath}\nRun npm run convert-word -- --lexicon first, or pass --map.`,
    );
  }

  const mapText = readFileSync(options.mapPath, "utf8");
  const map = parseRetieMapJson(mapText);
  const mapState = JSON.parse(mapText) as MapFileState;
  // Pre-retie text reads against the old lexicon, retied text against the current one.
  const tables = retieTables(map);
  const english = await commonEnglish();
  // The language's own name is the 👓 root + -n. It is renamed by `npm run rename-language`, never by a retie:
  // the English name, identifiers (`ageben` fences, `lint:ageben`), file names and URLs all carry it.
  const oldLanguageRoot = closedRootsIn(tables.old.published).glasses;
  const newLanguageRoot = closedRootsIn(tables.current.published).glasses;
  const keep = new Set([`${oldLanguageRoot}n`, namedEnglish(oldLanguageRoot)]);
  // A dated log of past spellings (`<!-- retie: skip -->`) keeps them: retieing it would rewrite history.
  // A tooling note keeps its illustrative Ageben as written.
  const markdownFiles = [...markdownDirs.filter(existsSync).flatMap((dir) => listMarkdown(dir)), ...topLevelMarkdown.filter(existsSync)].filter(
    (file) => {
      if (SKIP_DIRS.some((dir) => file.startsWith(`${dir}/`))) return false;
      if (!RETIE_SKIP_RE.test(readFileSync(file, "utf8"))) return true;
      console.log(`${relative(REPO_ROOT, file)}  skipped (retie: skip)`);
      return false;
    },
  );
  // Solver and Spec fixtures go through the Markdown passes as pages, each Ageben line a code span.
  const fixtureFiles = [...listFixtures(fixtureDir), ...listFixtures(specFixtureDir, ".spec.ab")];
  const fixtureRaw = new Map(fixtureFiles.map((file) => [file, readFileSync(file, "utf8")]));
  markdownFiles.push(...fixtureRaw.keys());
  const sources = new Map(
    markdownFiles.map((file) => [file, fixtureRaw.has(file) ? fixtureToMarkdown(fixtureRaw.get(file)!) : readFileSync(file, "utf8")]),
  );
  let total = 0;
  let blocking = 0;
  let warnings = 0;
  let info = 0;
  let reviewCount = 0;
  const block = (line: string) => {
    blocking += 1;
    console.error(line);
  };
  const review = (line: string) => {
    reviewCount += 1;
    console.log(line);
  };

  // The map must be applied once: its new roots are often other rows' old roots.
  // Every later check would read the map's own new spellings in the docs as collisions, so stop here.
  if (mapState.appliedAt && !options.force) {
    const why =
      `${relative(REPO_ROOT, options.mapPath)} was already applied at ${mapState.appliedAt}; nothing to retie. ` +
      "Only a lexicon respelling needs a retie: run convert-word --lexicon for a fresh map. " +
      "A closed-grammar respelling (digits, closed forms in src/) is edited by hand.";
    if (options.write) throw new Error(`Not written: ${why}`);
    console.log(why);
    return;
  }
  if (mapState.appliedAt) {
    block(`map  already applied at ${mapState.appliedAt}; a second retie would chain old → new → newer`);
  }
  // Old spellings the word grammar cannot read would be skipped silently.
  for (const oldRoot of unreadableOldRoots(map, (word) => {
    try {
      parseWord(word);
      return true;
    } catch {
      return false;
    }
  })) {
    block(`map  old root ${oldRoot} is not a legal spelling now; do spelling-rule passes before convert-word --lexicon or after the retie`);
  }
  // A collision only a backlog file or plan sees (a coined form there) is its to fix, not a block.
  const inUse = (files: string[]) => rootsInUse(files.map((file) => sources.get(file)!));
  const learnerRoots = inUse(markdownFiles.filter((file) => !NOTE_DIRS.some((dir) => file.startsWith(`${dir}/`))));
  for (const collision of checkMapCollisions(map, {
    rootsInUse: inUse(markdownFiles),
    englishWords: ENGLISH_IN_CODE,
  })) {
    if (collision.reason.startsWith("already spells") && !learnerRoots.has(collision.newRoot)) {
      warnings += 1;
      console.warn(`collision  ${collision.newRoot}  ${collision.reason} (only in ${BACKLOG_ROOT} or ${PLANS_ROOT}: fix the epic, story or plan)`);
      continue;
    }
    block(`collision  ${collision.newRoot}  ${collision.reason}`);
  }

  // convert-word --lexicon retied the compound CSV once; retieing it again here would chain.
  const publishedRoots = new Set(loadDefaultTables().published.keys());
  for (const error of validateCompoundRows(parseCompoundCsv(readFileSync(compoundsPath, "utf8")), publishedRoots)) {
    block(`${relative(REPO_ROOT, compoundsPath)}:${error.row ?? "?"}  ${error.stem ?? ""}  ${error.reason}`);
  }

  if (!lexiconConverted(publishedRoots, map)) {
    block("data/lexicon-published.csv still spells the old roots (run convert-word --lexicon first)");
  }

  // Closed roots named in code must already follow the lexicon (convert-word --lexicon resyncs them),
  // or the lint below glosses house names, pronouns and linkers from stale spellings.
  const rootByEmoji = new Map([...loadDefaultTables().published.values()].map((row) => [row.emoji, row.root]));
  for (const entry of CLOSED_ENTRIES) {
    const published = rootByEmoji.get(entry.emoji);
    if (published !== entry.root) {
      block(`src/closed-roots.ts  ${entry.name} ${entry.emoji} spells ${entry.root}, lexicon has ${published ?? "no row"} (run convert-word --lexicon)`);
    }
  }

  // Pass 1: code. Pass 2: English copies, with name pairs from every page
  // (a house-cast name can sit in prose on a page with no code for it).
  const firstPass = new Map<string, RetieMarkdownResult>();
  for (const file of markdownFiles) {
    firstPass.set(file, rewriteMarkdown(sources.get(file)!, map, tables, { deferFollow: true, english, keep }));
  }
  const follow = mergeFollowPairs(...[...firstPass.values()].map((result) => result.followPairs));
  // House names follow from the closed roots, wherever English spells them (prose, plurals, code).
  const oldClosed = closedRootsIn(tables.old.published);
  const newClosed = closedRootsIn(tables.current.published);
  follow.house = new Map();
  for (const name of HOUSE_CAST) {
    if (oldClosed[name] === newClosed[name]) continue;
    follow.house.set(namedEnglish(oldClosed[name]), namedEnglish(newClosed[name]));
    follow.names.set(namedEnglish(oldClosed[name]), namedEnglish(newClosed[name]));
  }
  for (const word of keep) {
    follow.names.delete(word);
    follow.words.delete(word);
  }
  const results = new Map<string, RetieMarkdownResult>();
  for (const file of markdownFiles) {
    results.set(file, finishFollow(sources.get(file)!, firstPass.get(file)!, follow, tables));
  }

  // A bare short resume in prose reads as its stem's root; the retie can change which root that is.
  // One the retie left unchanged takes the spelling that keeps its reading; the rest are warned.
  for (const [file, result] of results) {
    const drifts = bareResumeDrift(sources.get(file)!, result.text, map, tables, english, follow.names);
    const kept = applyResumeKeeps(result.text, drifts);
    if (kept.applied.length > 0) {
      results.set(file, {
        ...result,
        text: kept.text,
        changes: [...result.changes, ...kept.applied.map((drift) => ({ from: drift.to, to: drift.keep!, index: drift.index }))],
      });
    }
    for (const drift of kept.left) {
      warnings += 1;
      console.warn(
        `${relative(REPO_ROOT, file)}:${lineNumberAt(result.text, drift.index)}  warning  bare resume \`${drift.from}\` → \`${drift.to}\` read ${drift.was}, now reads ${drift.reads}; check the prose around it${drift.keep ? ` (\`${drift.keep}\` keeps ${drift.was})` : ""}`,
      );
    }
  }

  // A word spelled out letter by letter (`<!-- retie: letter-names -->`) takes its new letters' names.
  for (const [file, result] of results) {
    const spelled = respellLetterNames(result.text);
    if (spelled.fixes.length === 0) continue;
    results.set(file, {
      ...result,
      text: spelled.text,
      changes: [...result.changes, ...spelled.fixes.map((fix) => ({ from: fix.from, to: fix.to, index: fix.index }))],
    });
  }

  // IPA lines, syllable hints and inline spelled-out words copy a word's letters; they follow the page's word changes.
  const letterNames = letterNameTable(readFileSync(grammarFile("phonology.md"), "utf8"));
  for (const [file, result] of results) {
    const derived = respellDerived(result.text, wordPairsOf(result.changes), letterNames);
    if (derived.fixes.length === 0) continue;
    results.set(file, {
      ...result,
      text: derived.text,
      changes: [...result.changes, ...derived.fixes.map((fix) => ({ from: fix.from, to: fix.to, index: fix.index }))],
    });
  }

  // A title's initials (`z@_nl`), their 🔊 lines and English capitals follow the title's roots.
  for (const [file, result] of results) {
    const original = sources.get(file)!;
    const initials = respellInitials(original, result.text, wordPairsOf(result.changes));
    for (const item of initials.reviews) {
      review(`${relative(REPO_ROOT, file)}:${lineNumberAt(original, item.index)}  review  \`${item.text}\`  (${item.reason})`);
    }
    if (initials.fixes.length === 0) continue;
    results.set(file, {
      ...result,
      text: initials.text,
      changes: [...result.changes, ...initials.fixes.map((fix) => ({ from: fix.from, to: fix.to, index: fix.index }))],
    });
  }

  // Heading ids spelled from Ageben move with it; links and overlay anchors follow.
  const renames: AnchorRenames = new Map();
  for (const file of markdownFiles) {
    const moved = headingIdRenames(sources.get(file)!, results.get(file)!.text);
    if (moved.size > 0) renames.set(file, moved);
  }

  const written: { file: string; text: string }[] = [];
  for (const file of markdownFiles) {
    const original = sources.get(file)!;
    const result = results.get(file)!;
    const rel = relative(REPO_ROOT, file);
    // Respellings keep their length, so an index the follow pass rewrote lines up with the review.
    const followed = result.followChanges.map((change) => change.index);
    for (const item of result.reviews) {
      // A capitalised name or a quoted payload in prose is the follow pass's job; it was respelled with its Ageben.
      if (follow.names.has(peelChunk(item.text).core)) continue;
      if (followed.some((at) => at >= item.index && at < item.index + item.text.length)) continue;
      review(`${rel}:${lineNumberAt(original, item.index)}  review  \`${item.text}\`  (${item.reason})`);
    }
    for (const failure of verifyRetiedSpans(result.spans, map, tables, keep)) {
      const line = lineNumberAt(original, failure.span.index);
      const rendered = `${rel}:${line}  ${failure.level}  \`${failure.span.before}\` → \`${failure.span.after}\`  (${failure.detail})`;
      if (failure.level === "info") {
        info += 1;
        console.log(rendered);
      } else if (failure.level === "warning") {
        warnings += 1;
        console.warn(rendered);
      } else {
        block(rendered);
      }
    }
    for (const change of result.changes) {
      console.log(`${rel}:${lineNumberAt(original, change.index)}  ${change.from} → ${change.to}`);
      // Code spans are Ageben by policy; only an emphasised prose run can hold English.
      if (change.prose && english.has(change.from)) {
        review(`${rel}:${lineNumberAt(original, change.index)}  review  ${change.from} is also an English word; check it was Ageben`);
      }
    }
    for (const change of result.followChanges) {
      console.log(`${rel}  english  ${change.from} → ${change.to}`);
    }
    for (const edit of result.reglossEdits) {
      console.log(`${rel}:${edit.line + 1}  morph  ${edit.from} → ${edit.to}`);
    }
    const relinked = relinkMarkdown(result.text, file, renames);
    for (const change of relinked.changes) {
      console.log(`${rel}  anchor  ${change.from} → ${change.to}`);
    }
    const count = result.changes.length + result.followChanges.length + result.reglossEdits.length + relinked.changes.length;
    if (count === 0) {
      continue;
    }
    total += count;
    const raw = fixtureRaw.get(file);
    written.push({ file, text: raw === undefined ? relinked.text : fixtureFromMarkdown(relinked.text, raw) });
  }

  // Lexicon anchor cells: overlay `anchor`, and the core-vocabulary `core` column.
  for (const csvPath of [overlaysPath, dataPath("lexicon-published.csv"), compoundsPath, dataPath("closed-words.csv")]) {
    const relinked = relinkOverlayAnchors(readFileSync(csvPath, "utf8"), grammarDir, renames);
    for (const change of relinked.changes) {
      console.log(`${relative(REPO_ROOT, csvPath)}  anchor  ${change.from} → ${change.to}`);
    }
    if (relinked.changes.length > 0) {
      total += relinked.changes.length;
      written.push({ file: csvPath, text: relinked.text });
    }
  }

  // Claritish keywords: each form in the forms column is respelled as a backtick span in the docs is.
  const keywordsPath = dataPath(CLARITISH_KEYWORDS_FILE);
  const keywordForms = respellKeywordForms(readFileSync(keywordsPath, "utf8"), (form) =>
    rewriteMarkdown(`\`${form}\``, map, tables, { english, keep }).text.slice(1, -1),
  );
  for (const change of keywordForms.changes) {
    console.log(`${relative(REPO_ROOT, keywordsPath)}:${change.line}  ${change.from} → ${change.to}`);
  }
  if (keywordForms.changes.length > 0) {
    total += keywordForms.changes.length;
    written.push({ file: keywordsPath, text: keywordForms.text });
  }

  // Source: root tables, sample fillers, test fixtures; then backticked Ageben in comments.
  const currentRoots = publishedRoots;
  for (const file of sourceDirs.flatMap((dir) => listSource(dir))) {
    const original = readFileSync(file, "utf8");
    const rel = relative(REPO_ROOT, file);
    // A file whose spellings are arbitrary (IPA fixtures) opts out with `// retie: skip`.
    if (SOURCE_RETIE_SKIP_RE.test(original)) {
      console.log(`${rel}  skipped (retie: skip)`);
      continue;
    }
    const ctx = { map, tables: tables.old, current: tables.current, follow, english, currentRoots, keep };
    const result = rewriteSourceLiterals(original, file, ctx);
    const comments = rewriteSourceComments(result.text, file, ctx);
    for (const item of result.reviews) {
      review(`${rel}:${lineNumberAt(original, item.index)}  review  ${item.reason}`);
    }
    for (const item of comments.reviews) {
      review(`${rel}:${lineNumberAt(original, item.index)}  review  comment \`${item.text}\`  (${item.reason})`);
    }
    for (const failure of verifyRetiedSpans(comments.spans, map, tables, keep)) {
      const rendered = `${rel}:${lineNumberAt(original, failure.span.index)}  ${failure.level}  comment \`${failure.span.before}\` → \`${failure.span.after}\`  (${failure.detail})`;
      if (failure.level === "info") {
        info += 1;
        console.log(rendered);
      } else if (failure.level === "warning") {
        warnings += 1;
        console.warn(rendered);
      } else {
        block(rendered);
      }
    }
    for (const change of [...result.changes, ...comments.changes]) {
      console.log(`${rel}:${lineNumberAt(original, change.index)}  ${change.from} → ${change.to}`);
    }
    if (comments.text !== original) {
      total += result.changes.length + comments.changes.length;
      written.push({ file, text: comments.text });
    }
  }

  // Same checks `npm run build` makes on grammar pages, before anything is written.
  const current = tables.current;
  let lintCount = 0;
  for (const { file, text } of written.filter(({ file }) => file.startsWith(`${grammarDir}/`) && file.endsWith(".md"))) {
    for (const finding of newLintFindings(relative(REPO_ROOT, file), sources.get(file)!, text, tables.old, current)) {
      lintCount += 1;
      block(`lint  ${finding}`);
    }
  }
  if (lintCount > 0) {
    console.error(`${lintCount} lint finding(s) the retie would add to grammar pages (blocking).`);
  }

  if (oldLanguageRoot !== newLanguageRoot) {
    console.log(
      `language name  👓 ${oldLanguageRoot} → ${newLanguageRoot}: ${[...keep].join(" / ")} left as is; run npm run rename-language (docs/meta/procedures/retie.md#language-name)`,
    );
  }

  const summary = `${total} reties in ${written.length} files; ${reviewCount} to review; ${warnings} warning; ${info} info; ${blocking} blocking`;
  if (!options.write) {
    console.log(`Dry-run: ${summary}. Pass --write to apply.`);
    return;
  }
  if (blocking > 0 && !options.force) {
    throw new Error(`Not written: ${summary}. Fix the map or pass --force.`);
  }
  for (const { file, text } of written) {
    writeFileSync(file, text);
  }
  const stamped = { ...(JSON.parse(mapText) as object), appliedAt: new Date().toISOString() };
  writeFileSync(options.mapPath, `${JSON.stringify(stamped, null, 2)}\n`);
  console.log(`Wrote ${summary}. Stamped ${relative(REPO_ROOT, options.mapPath)} as applied.`);

  // A retied solve-* fixture's golden program is rebuilt: translate.test.ts writes a missing one.
  const goldens = written.flatMap(({ file }) => {
    const golden = fixtureRaw.has(file) ? goldenOf(file) : null;
    return golden && existsSync(golden) ? [golden] : [];
  });
  if (goldens.length > 0) {
    for (const golden of goldens) unlinkSync(golden);
    console.log(`rebuilding ${goldens.length} solver golden(s): ${goldens.map((golden) => relative(REPO_ROOT, golden)).join(", ")}`);
    try {
      execFileSync("npx", ["--no-install", "tsx", "--test", "src/interpret/translate.test.ts"], { cwd: REPO_ROOT, stdio: "ignore" });
    } catch {
      console.warn("translate.test.ts failed after the rebuild: a retied fixture has a reading with no row; read npm test");
    }
  }

  // Files generated from the lexicon, and each heading's row block (from the retied rows under
  // src/grammar/): regenerate rather than retie.
  for (const script of [
    ["cheat-sheet-blocks", "--", "--write"],
    ["english-helper-wordnet"],
    ["grammar-rows", "--", "--render", "--write"],
  ]) {
    console.log(`npm run ${script.join(" ")}`);
    execFileSync("npm", ["run", "--silent", ...script], { cwd: REPO_ROOT, stdio: "inherit" });
  }

  console.log("Next: npm run build, npm test and npm run grammar-check, then read the review list above.");
}

main().catch((err: unknown) => {
  const message = err instanceof Error ? err.message : String(err);
  console.error(message);
  process.exit(1);
});
