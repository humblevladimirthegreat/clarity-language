/**
 * The grammar tables' row tool (src/grammar/). The build runs `--rulings --check --render --prose` (the `grammar rows` job).
 *
 * A row names its page through its cite: `page.md#id`, the first cite being where the row sits. A page name below
 * selects the files with a row that cites that page.
 *
 * Run (with no flag, it runs `--check` on every file):
 *   npm run grammar-rows -- --check [FILE…]   check every row of the files src/grammar/index.ts lists (or only those
 *                                             named, by file or by a page their rows cite; a file from the repo root
 *                                             or from src/grammar/, `hooks/discourse.ts`): witnesses, same/differ
 *                                             pairs, cites, solver placeholders (src/grammar/check.ts)
 *   npm run grammar-rows -- --page PAGE        coverage: every construction id, rejection id, classification row and
 *                                             pair row whose anchor is on PAGE, and whether some row names it
 *
 *   npm run grammar-rows -- --lint [FILE…]     the grammar files (or those named) hold literals only (src/lint/grammar-literals.ts)
 *
 *   npm run grammar-rows -- --statuses         the rejection ids no row gives a status (`open` or `closed`) or states
 *                                             as a taught rule (`ruled`: a cited `allowed` row): a count, never a
 *                                             failure; the list goes to tmp/logs/grammar-rows-statuses.txt
 *
 *   npm run grammar-rows -- --rulings          the agent rulings ledger (src/grammar/agent-rulings.tsv): counts of the
 *                                             unreviewed ones, the list in the audit's reading order to a log, and a
 *                                             failure on a malformed line or an unknown target
 *   npm run grammar-rows -- --prose [PAGE…]   each prose sentence with an absolute (always, never, only, every, no)
 *                                             and its verdict (src/lint/grammar-absolutes.ts): backed by a row's cite,
 *                                             or a `prose.noise` or `prose.pending` entry; with no page, the pages a
 *                                             file judges (`prose.judged`). Fails on a sentence with no verdict on a
 *                                             judged page, and on a noise or pending quote the page no longer holds;
 *                                             on a page no file judges, counts only (of the sentences in cited
 *                                             sections). The list goes to tmp/logs/grammar-rows-prose.txt
 *
 *   npm run grammar-rows -- --render [PAGE…|FILE…]  each heading's generated block (src/grammar/render.ts), beside
 *                                             its agent summary on every grammar page a row cites (or only the pages
 *                                             named), and after them a trial heading's plain-words trait badge
 *                                             (src/grammar/trait-badge.ts): fails when a page's blocks or badges are
 *                                             stale; with --write, writes them.
 *                                             A grammar file (as --check names one, `hooks/joined.ts`) prints its
 *                                             rows' blocks instead, every anchor's, a meta page's too, then its word
 *                                             rules (which no page block shows); never written
 *
 * A name after a flag that takes none (`--render --write PAGE…`) is one more name of the last flag that takes names,
 * and a flag given twice adds to its names. A page given as a path must be the stage page its name finds
 * (`docs/grammar/intermediate/word-reach.md` or `intermediate/word-reach.md`); a cheat sheet's path is refused.
 * `--help` (or `-h`) prints this comment and exits 0, before any other argument is read.
 *
 * Prints a summary; a list past about 30 lines goes to tmp/logs/grammar-rows.txt. Exits 1 on a finding or an
 * unnamed coverage id, 2 on a bad argument.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";

import { checkGrammarFiles, citesIn, coverage, pairId, rejectionStatuses, splitAnchor, type CoverageItem, type CoverageRegistries, type Finding } from "../src/grammar/check.js";
import { REJECTION_IDS } from "../src/grammar/ids.generated.js";
import { GRAMMAR_FILES } from "../src/grammar/index.js";
import { constructionRegistry, REJECTIONS } from "../src/grammar/registry.js";
import { BLOCK_START, blockSite, headingLines, pageBlocks, placeBlocks, renderBlocks, wordRuleLines, type Inventory } from "../src/grammar/render.js";
import { BADGE_START, pageBadges, placeBadges, type Badge } from "../src/grammar/trait-badge.js";
import { grammarFilePath, grammarLiteralFiles, lintGrammarLiterals } from "../src/lint/grammar-literals.js";
import { acceptedWith, grammarAbsolutes, hasVerdict, judgedPages, proseVerdicts, rowCites, verdictProblems, type AbsoluteFinding } from "../src/lint/grammar-absolutes.js";
import { expandFiles } from "../src/grammar/expand.js";
import { auditOrder, parseRulings, RULING_RULES, RULINGS_FILE, rulingLine, rulingTargets, type RulingMark } from "../src/grammar/rulings.js";
import type { GrammarFile } from "../src/grammar/types.js";
import { loadClosedWords } from "../src/closed-words.js";
import { CLASSES } from "../src/interpret/classes.js";
import { loadDefaultTables } from "../src/parse/index.js";
import { PAIR_ROWS } from "../src/parse/scope.js";
import { parseOverlayCsv } from "../src/lexicon-search.js";
import { listMarkdown } from "../src/markdown-files.js";
import { GRAMMAR_DIR, grammarFile, readData, REPO_ROOT } from "../src/repo-paths.js";
import { tmpPath, tmpRel } from "../src/tmp-paths.js";
import { camelKind } from "./grammar-sets.ts";

const MAX_PRINTED = 30;
const LOG = ["grammar-rows.txt"] as const;
const STATUSES_LOG = ["grammar-rows-statuses.txt"] as const;
const PROSE_LOG = ["grammar-rows-prose.txt"] as const;

const RULINGS_LOG = ["grammar-rows-rulings.txt"] as const;

export const USAGE = [
  "usage: npm run grammar-rows -- [--check [FILE…]] [--page PAGE] [--lint [FILE…]] [--statuses] [--rulings] [--prose [PAGE…]] [--render [PAGE…|FILE…] [--write]]",
  "  each flag's meaning: npm run grammar-rows -- --help",
].join("\n");

/** A bad argument: `main` prints its message (and the usage, when `usage`) to stderr and exits 2, with no stack. */
export class ArgError extends Error {
  constructor(
    message: string,
    readonly usage = true,
  ) {
    super(message);
  }
}

export type Args = { check?: string[]; page?: string; lint?: string[]; render?: string[]; write?: true; statuses?: true; prose?: string[]; rulings?: true; help?: true };

type ListFlag = "check" | "render" | "prose" | "lint";

/** The flags and their names, by the rules in this file's header comment. */
export function parseArgs(argv: string[]): Args {
  if (argv.includes("--help") || argv.includes("-h")) return { help: true };
  const args: Args = {};
  let last: ListFlag | undefined;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]!;
    if (a === "--check" || a === "--render" || a === "--prose" || a === "--lint") {
      last = a.slice(2) as ListFlag;
      args[last] ??= [];
    } else if (a === "--page") {
      const value = argv[++i];
      if (!value) throw new ArgError(`${a} takes a page (join-relations.md)`);
      args.page = value;
    } else if (a === "--write") args.write = true;
    else if (a === "--statuses") args.statuses = true;
    else if (a === "--rulings") args.rulings = true;
    else if (last && !a.startsWith("--")) args[last]!.push(a);
    else throw new ArgError(`unknown argument ${a}`);
  }
  if (args.write && !args.render) throw new ArgError("--write goes with --render");
  if (!args.check && !args.page && !args.lint && !args.render && !args.statuses && !args.prose && !args.rulings) args.check = [];
  return args;
}

/**
 * A page argument's file name. A bare name is looked up as before; a path (one with a `/`) is accepted only when the
 * name's lookup finds the file the path names, from the repo root or from docs/grammar/, so a cheat sheet or another
 * folder's page of the same name is refused rather than read as the stage page.
 */
function pageName(arg: string): string {
  const name = arg.split("/").pop()!;
  const path = name ? grammarPath(name) : undefined;
  if (!arg.includes("/")) {
    if (!path) throw new ArgError(`not a grammar page: ${arg}`, false);
    return name;
  }
  if (path && (resolve(REPO_ROOT, arg) === path || resolve(GRAMMAR_DIR, arg) === path)) return name;
  throw new ArgError(`${arg} is not a grammar stage page; give a page name (word-reach.md) or its path under docs/grammar/<band>/`, false);
}

/** Print up to MAX_PRINTED lines; past that, write them all to the log and print where. */
function printList(title: string, lines: string[]): void {
  if (lines.length === 0) return;
  if (lines.length <= MAX_PRINTED) {
    console.log(title);
    for (const l of lines) console.log(`  ${l}`);
    return;
  }
  const path = tmpPath("logs", ...LOG);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${title}\n${lines.map((l) => `  ${l}`).join("\n")}\n`);
  console.log(`${title} ${lines.length} lines, in ${tmpRel("logs", ...LOG)}`);
}

/** The pages a file's cites name (`page.md` of each `page.md#id`). */
function citedPages(file: GrammarFile): Set<string> {
  return new Set(citesIn(file).map((c) => splitAnchor(c.anchor).page).filter(Boolean));
}

/** The files named by file, or by a page one of their rows cites. */
function selectFiles(names: string[]): GrammarFile[] {
  if (names.length === 0) return [...GRAMMAR_FILES];
  const named = (f: GrammarFile, n: string) => f.file === grammarFilePath(n) || citedPages(f).has(n.split("/").pop()!);
  const unknown = names.filter((n) => !GRAMMAR_FILES.some((f) => named(f, n)));
  if (unknown.length) throw new ArgError(`no file in src/grammar/index.ts is, or has a row citing, ${unknown.join(", ")}`, false);
  return GRAMMAR_FILES.filter((f) => names.some((n) => named(f, n)));
}

function runCheck(names: string[]): boolean {
  const files = selectFiles(names);
  const tables = loadDefaultTables();
  // A grammar page by name, else a meta page (every-program.ts cites solver.md).
  const readPage = (page: string) => {
    for (const path of [grammarFile(page), join(REPO_ROOT, "docs/meta", page)]) if (existsSync(path)) return readFileSync(path, "utf8");
    return undefined;
  };
  const { rows, findings } = checkGrammarFiles(files, { tables, readPage });
  const byKind = new Map<string, number>();
  for (const f of findings) byKind.set(f.kind, (byKind.get(f.kind) ?? 0) + 1);
  const counts = [...byKind].map(([k, n]) => `${n} ${k}`).join(", ");
  console.log(`grammar-rows --check: ${files.length} files, ${rows} rows, ${findings.length} findings${counts ? ` (${counts})` : ""}`);
  printList("findings:", findings.map((f: Finding) => `${f.file} ${f.row} [${f.kind}] ${f.message}`));
  return findings.length === 0;
}

/**
 * The registries coverage reads: the row registry's construction and rejection ids (by code point, so `--page` lists
 * its ids no row names in an order that does not move with the rows), the classification keys (`CLASSES`), the pair
 * table.
 */
function registries(): CoverageRegistries {
  const constructions = constructionRegistry(loadDefaultTables().overlays.values());
  return {
    construction: [...constructions].sort(([a], [b]) => byCodePoint(a, b)).map(([id, e]) => ({ id, anchors: [e.anchor] })),
    rejection: REJECTION_IDS.map((id) => ({ id, anchors: [REJECTIONS[id]!.anchor] })),
    class: Object.entries(CLASSES).map(([id, row]) => ({ id, anchors: [row.anchor] })),
    pair: PAIR_ROWS.map((row) => ({ id: pairId(row.pair[0], row.pair[1]), anchors: row.cases.flatMap((c) => c.anchors) })),
  };
}

const byCodePoint = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

function runPage(page: string): boolean {
  const items = coverage(page, GRAMMAR_FILES, registries());
  const missing = items.filter((i) => !i.named);
  const kinds = ["construction", "rejection", "class", "pair"] as const;
  const counts = kinds.map((k) => `${items.filter((i) => i.kind === k).length} ${k}`).join(", ");
  console.log(`grammar-rows --page ${page}: ${items.length} ids (${counts}); ${missing.length} named by no row`);
  printList("named by no row:", missing.map((i: CoverageItem) => `${i.kind} ${i.id}`));
  return missing.length === 0;
}

function runLint(names: string[]): boolean {
  const findings = lintGrammarLiterals(names.length ? names : undefined);
  console.log(`grammar-rows --lint: ${names.length || grammarLiteralFiles().length} files, ${findings.length} finding(s)`);
  printList("not a literal:", findings.map((f) => `${f.file}:${f.line}: ${f.message}`));
  return findings.length === 0;
}

/** The rejection ids with no status: a count, with the list in the log (each section by code point). Never a failure. */
function runStatuses(): boolean {
  const items = rejectionStatuses(GRAMMAR_FILES, REJECTION_IDS);
  const count = (status: string) => items.filter((i) => i.status === status).length;
  const without = items.filter((i) => i.status === "noStatus" || i.status === "noRow");
  const path = tmpPath("logs", ...STATUSES_LOG);
  mkdirSync(dirname(path), { recursive: true });
  const section = (title: string, status: string) => [`${title} (${count(status)}):`, ...items.filter((i) => i.status === status).map((i) => `  ${i.id}`)];
  const text = [
    `rejection ids: ${items.length}; no status: ${without.length}`,
    ...section("a row enforces it with no status", "noStatus"),
    ...section("no row enforces it", "noRow"),
    ...section("ruled (a cited row states it as a taught rule)", "ruled"),
    ...section("open", "open"),
    ...section("closed", "closed"),
  ];
  writeFileSync(path, `${text.join("\n")}\n`);
  console.log(
    `grammar-rows --statuses: ${without.length} of ${items.length} rejection ids have no status (${count("noRow")} with no row, ${count("noStatus")} with a row that gives none); ${count("ruled")} ruled, ${count("open")} open, ${count("closed")} closed; list in ${tmpRel("logs", ...STATUSES_LOG)}`,
  );
  return true;
}

/**
 * Each page's sentences with an absolute and their verdicts (with no page, the judged pages): counts, the list in the
 * log. Fails on a sentence with no verdict on a judged page, and on a noise or pending entry that fails its cite check.
 */
/**
 * The agent rulings ledger (src/grammar/rulings.ts): fails on a malformed line or a target that is no row id and no
 * `page.md#id` of an existing grammar or meta page; the list, in the audit's reading order, goes to the log.
 */
function runRulings(): boolean {
  const ids = rulingTargets(GRAMMAR_FILES);
  const pageExists = (target: string) => {
    const page = /^([\w.-]+\.md)(#[\w-]+)?$/.exec(target)?.[1];
    return page !== undefined && [grammarFile(page), join(REPO_ROOT, "docs/meta", page)].some((path) => existsSync(path));
  };
  const { rulings, problems } = parseRulings(readFileSync(join(REPO_ROOT, RULINGS_FILE), "utf8"), (t) => ids.has(t) || pageExists(t));
  const open = rulings.filter((r) => !r.reviewed);
  const mark = (m: RulingMark) => open.filter((r) => r.marks.includes(m)).length;
  const byRule = RULING_RULES.map((rule) => [rule, open.filter((r) => r.rule === rule).length] as const).filter(([, n]) => n > 0);
  const path = tmpPath("logs", ...RULINGS_LOG);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${auditOrder(rulings).map(rulingLine).join("\n")}\n`);
  console.log(
    `grammar-rows --rulings: ${rulings.length} ruling(s), ${open.length} unreviewed (${mark("load-bearing")} load-bearing, ${mark("flagged")} flagged, ${mark("tentative")} tentative${byRule.length ? `; ${byRule.map(([rule, n]) => `${n} ${rule}`).join(", ")}` : ""}); ${problems.length} problem(s); list in ${tmpRel("logs", ...RULINGS_LOG)}`,
  );
  printList("problems:", problems.map((p) => `${RULINGS_FILE}:${p.line} ${p.message}`));
  return problems.length === 0;
}

function runProse(pages: string[]): boolean {
  const judged = judgedPages(GRAMMAR_FILES);
  const names = pages.length ? pages.map(pageName) : [...judged.keys()];
  const verdicts = proseVerdicts(GRAMMAR_FILES);
  const problems = verdictProblems(GRAMMAR_FILES, (page) => (grammarPath(page) ? readFileSync(grammarPath(page)!, "utf8") : undefined));
  const cites = rowCites(expandFiles(GRAMMAR_FILES));
  const options = { verdicts, accepted: acceptedWith(loadDefaultTables()) };
  const lines: string[] = [];
  const missing: string[] = [];
  const kind = (k: "noise" | "pending") => verdicts.filter((v) => v.kind === k).length;
  if (!pages.length) console.log(`grammar-rows --prose: ${names.length} judged page(s); entries: ${kind("noise")} noise, ${kind("pending")} pending`);
  for (const page of names) {
    const isJudged = judged.has(page);
    const found = grammarAbsolutes(page, readFileSync(grammarPath(page)!, "utf8"), cites, options);
    const scope = isJudged ? found : found.filter((f) => f.cited);
    const count = (v: AbsoluteFinding["verdict"]) => scope.filter((f) => f.verdict === v).length;
    const none = scope.filter((f) => !hasVerdict(f));
    const outside = found.length - scope.length;
    console.log(
      `grammar-rows --prose ${page}${isJudged ? " (judged)" : ""}: ${scope.length} sentence(s) with an absolute${isJudged ? "" : " in cited sections"}; ${count("backed")} backed, ${count("noise")} noise, ${count("pending")} pending; ${none.length} with no verdict (${count("accepted")} backed only by a row whose reject witness the engine accepts, ${count("quotedOnly")} quoted by a row that runs nothing, ${count("unquoted")} quoted by nothing)${outside ? `; ${outside} more outside cited sections` : ""}`,
    );
    for (const f of found)
      lines.push(`${page}:${f.line} #${f.section}${f.cited ? "" : " (uncited)"} [${f.verdict}] (${f.words.join(", ")})${f.rows.length ? ` rows: ${f.rows.join("; ")}` : ""}\n    ${f.sentence.replace(/\s+/g, " ")}`);
    if (isJudged) for (const f of none) missing.push(`${page}:${f.line} #${f.section} [${f.verdict}] ${f.sentence.replace(/\s+/g, " ")}`);
  }
  const path = tmpPath("logs", ...PROSE_LOG);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${lines.join("\n")}\n`);
  if (lines.length) console.log(`list in ${tmpRel("logs", ...PROSE_LOG)}`);
  printList("no verdict on a judged page (back it by a row's cite, or add a prose.noise or prose.pending entry):", missing);
  printList("noise and pending entries:", problems.map((p) => `${p.file} ${p.entry}: ${p.message}`));
  return missing.length === 0 && problems.length === 0;
}

/** The inventory rows the renderer shows, by set name: `closed-words.csv` and `lexicon-overlays.csv` (as grammar-sets.ts). */
function loadInventory(): Inventory {
  const inventory: Inventory = {};
  const add = (set: string, entry: Inventory[string][number]) => (inventory[set] ??= []).push(entry);
  for (const row of loadClosedWords())
    add(`closed.${camelKind(row.kind)}`, { member: row.form, form: row.form, english: row.english.replace(/\*/g, ""), job: row.job });
  for (const row of parseOverlayCsv(readData("lexicon-overlays.csv")))
    add(`overlay.${camelKind(row.kind)}`, { member: row.senseForm, form: `${row.pos}${row.senseForm}`, english: row.gloss, job: row.job });
  return inventory;
}

/** A grammar page's path, or undefined for a page outside docs/grammar/ (solver.md, design-decisions.md). */
function grammarPath(page: string): string | undefined {
  const path = grammarFile(page);
  return existsSync(path) ? path : undefined;
}

/** A page's badge drift: `missing`, the anchors whose heading's section holds no badge region; `stale`, any other difference. */
export interface BadgeDrift {
  /** The page as `--render --write` leaves it. */
  markdown: string;
  /** Badges whose anchor no heading holds. */
  unplaced: string[];
  missing: string[];
  stale: boolean;
}

/**
 * Tells a missing badge from a stale one on a page whose grammar-rows blocks `withBlocks` has in place: a badge whose
 * heading's section in `markdown` holds no badge region is missing; a region that differs, one under a heading with
 * no badge, or a block that differs makes the page stale.
 */
export function badgeDrift(markdown: string, withBlocks: string, badges: readonly Badge[]): BadgeDrift {
  const badged = placeBadges(withBlocks, badges);
  const lines = markdown.split("\n");
  const headingLine = headingLines(markdown);
  const starts = [...new Set(headingLine.values())].sort((a, b) => a - b);
  const missing = badges
    .filter((b) => {
      const at = headingLine.get(blockSite(b.anchor).id);
      if (at === undefined) return false;
      const next = starts.find((l) => l > at) ?? lines.length;
      return !lines.slice(at + 1, next).includes(BADGE_START);
    })
    .map((b) => b.anchor);
  const present = badges.filter((b) => !missing.includes(b.anchor));
  const stale = placeBadges(withBlocks, present).markdown !== markdown;
  return { markdown: badged.markdown, unplaced: badged.unplaced, missing, stale };
}

/** A page's lines in the check's list: one for its missing badges, one when it is stale. */
export function driftLines(page: string, drift: Pick<BadgeDrift, "missing" | "stale">): string[] {
  const out: string[] = [];
  if (drift.missing.length) out.push(`  ${page}: ${drift.missing.length} trait badge(s) missing`);
  if (drift.stale) out.push(`  ${page}: grammar-rows blocks or trait badges are stale`);
  return out;
}

/**
 * Each grammar page a block's anchor names gets its blocks beside its headings' summaries (src/grammar/render.ts),
 * and each badge `pageBadges` gives under its heading. Without `--write`, a page prints a line for its missing badges
 * and one when it is stale ({@link badgeDrift}); a block on no grammar page (a cite on a meta page, a bare cite, a row
 * with only a note) is counted, never a failure: the check reports a bare cite.
 */
function runRender(args: string[], write: boolean): boolean {
  const inventory = loadInventory();
  const fileOf = (a: string) => GRAMMAR_FILES.find((f) => f.file === grammarFilePath(a));
  const files = args.filter(fileOf);
  if (files.length && write) throw new ArgError(`--render --write takes pages, not grammar files (${files.join(", ")}); name the pages their rows cite`, false);
  for (const a of files) printFileBlocks(fileOf(a)!, inventory);
  const pages = args.filter((a) => !fileOf(a));
  if (files.length && !pages.length) return true;
  const byPage = pageBlocks(GRAMMAR_FILES, inventory);
  const badgesByPage = pageBadges(GRAMMAR_FILES);
  const names = pages.map(pageName);
  // A page no row cites any more still has its old blocks taken out.
  const holding = listMarkdown(GRAMMAR_DIR)
    .filter((f) => {
      const text = readFileSync(f, "utf8");
      return text.includes(BLOCK_START) || text.includes(BADGE_START);
    })
    .map((f) => basename(f));
  const targets = names.length ? names : [...new Set([...byPage.keys(), ...badgesByPage.keys(), ...holding])].filter((p) => p && grammarPath(p)).sort();
  const off = [...byPage].filter(([p]) => !names.length && !(p && grammarPath(p))).flatMap(([, bs]) => bs);
  const problems: string[] = [];
  const unplaced: string[] = [];
  let blocks = 0;
  let badges = 0;
  let missing = 0;
  let written = 0;
  const lostBadges: string[] = [];
  for (const page of targets) {
    const path = grammarPath(page)!;
    const markdown = readFileSync(path, "utf8");
    const placed = placeBlocks(markdown, byPage.get(page) ?? []);
    blocks += (byPage.get(page)?.length ?? 0) - placed.unplaced.length;
    unplaced.push(...placed.unplaced);
    const drift = badgeDrift(markdown, placed.markdown, badgesByPage.get(page) ?? []);
    badges += (badgesByPage.get(page)?.length ?? 0) - drift.unplaced.length;
    lostBadges.push(...drift.unplaced);
    missing += drift.missing.length;
    const rel = relative(REPO_ROOT, path);
    problems.push(...driftLines(rel, drift));
    if (drift.markdown === markdown) continue;
    written++;
    if (write) writeFileSync(path, drift.markdown);
  }
  const offNote = off.length ? `; ${off.length} on no grammar page (${[...new Set(off.map((b) => blockSite(b.anchor).page || b.anchor))].join(", ")})` : "";
  const unplacedNote = unplaced.length ? `; ${unplaced.length} under no heading (${unplaced.join(", ")})` : "";
  const offBadges = [...badgesByPage].filter(([p]) => !grammarPath(p)).flatMap(([, bs]) => bs.map((b) => b.anchor));
  lostBadges.push(...offBadges.filter((a) => !names.length || names.includes(blockSite(a).page)));
  if (lostBadges.length) {
    console.error(
      `Trait badges under no heading (${lostBadges.length}): ${lostBadges.join(", ")}; fix the row's anchor in src/grammar/, or name the heading in BADGE_SKIP (src/grammar/trait-badge.ts); a trait a heading's badge leaves out is in BADGE_OMIT there`,
    );
    return false;
  }
  if (write || problems.length === 0) {
    console.log(`grammar-rows --render: ${blocks} block(s) and ${badges} badge(s) on ${targets.length} page(s), ${write ? `${written} page(s) written` : "up to date"}, ${missing} missing${offNote}${unplacedNote}`);
    return true;
  }
  console.error(`Grammar row blocks (${problems.length}):`);
  for (const p of problems) console.error(p);
  console.error("Run `npm run grammar-rows -- --render --write` to refresh.");
  return false;
}

/**
 * A grammar file's rows as the pages show them: each block's lines, under its anchor (a meta page's or no cite too),
 * then its word rules, which no page block shows (`wordRuleLines`). One write, so a pipe to `head` takes it before it closes.
 */
function printFileBlocks(file: GrammarFile, inventory: Inventory): void {
  const blocks = renderBlocks(file, inventory);
  const out = [`grammar-rows --render ${file.file}: ${blocks.reduce((n, b) => n + b.rows, 0)} row(s) in ${blocks.length} block(s)`];
  for (const b of blocks) {
    const { page } = blockSite(b.anchor);
    out.push("", `${b.anchor}${page && !grammarPath(page) ? " (on no grammar page)" : ""}`, ...b.lines.slice(1, -1).map((l) => `  ${l}`));
  }
  const rules = file.wordRules ?? [];
  if (rules.length) out.push("", `word rules: ${rules.length}`, ...rules.flatMap(wordRuleLines).map((l) => `  ${l}`));
  console.log(out.join("\n"));
}

/** The help: this file's header comment, without its comment marks. */
export function helpText(): string {
  return readFileSync(new URL(import.meta.url), "utf8").split("*/")[0]!.replace(/^\/\*\*\n?|^ \* ?/gm, "").trimEnd();
}

function main(): void {
  try {
    run(process.argv.slice(2));
  } catch (e) {
    if (!(e instanceof ArgError)) throw e;
    console.error(`grammar-rows: ${e.message}`);
    if (e.usage) console.error(USAGE);
    process.exitCode = 2;
  }
}

function run(argv: string[]): void {
  const args = parseArgs(argv);
  if (args.help) {
    console.log(helpText());
    return;
  }
  let ok = true;
  if (args.check) ok = runCheck(args.check) && ok;
  if (args.page) ok = runPage(args.page) && ok;
  if (args.lint) ok = runLint(args.lint) && ok;
  if (args.statuses) ok = runStatuses() && ok;
  if (args.rulings) ok = runRulings() && ok;
  if (args.prose) ok = runProse(args.prose) && ok;
  if (args.render) ok = runRender(args.render, args.write === true) && ok;
  process.exitCode = ok ? 0 : 1;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) main();
