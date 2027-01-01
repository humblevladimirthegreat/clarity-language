/**
 * Scope for `npm run verify -- --changed`: the checkout's uncommitted paths (modified, added and
 * untracked, from `git status --porcelain`), plus with `--since REV` the paths committed since REV,
 * mapped to the jobs that check them. The repo-wide lints always run, side by side, taken from the
 * build's job table (scripts/lib/build-jobs.ts) so their keys compare against the phase baseline; `tsc` runs only
 * when something other than Markdown or plain text changed, and `tsc vitepress` and `tsc runner-ui`
 * only when a file under their project's folder changed. `lint ageben` runs on the changed grammar
 * pages and `test` on the changed test files, the `X.test.ts` beside each changed `X.ts` / `X.mjs`,
 * the test files that import a changed source directly (not type-only; those it reaches through another file are
 * changed-reach.ts's), the test files that list the folder of a changed file other than a test or Markdown
 * (scripts/lib/folder-tests.ts), the browser-entries test on any `src/` code change, the tests that pin what the
 * engine writes on an engine code change ({@link ENGINE_PINS}), and the tests recorded as reading a changed file, a doc
 * or not (scripts/lib/doc-reads.ts). A change to checkpoint material
 * (a page with a Practice section or `checkpoint` front matter, a deleted grammar page, the recipe-track
 * settings table, or a `core` column) or to the spellings the pages' fragment tags name (`namesForms`)
 * runs `lint ageben` over the whole corpus instead, since the allowlist, core-vocabulary, drill
 * coverage, taught-at-home and level-review checks run only there (a scoped run checks learning order
 * on its own pages only). Changed pages get their spoiler blanks padded first, as the build's own
 * step would.
 */

import { posix } from "node:path";

import { invariant } from "../../src/assert.ts";
import { BUILD_JOBS, scopedJob, type ScopedJob } from "./build-jobs.ts";
import { isTrackedDoc } from "./doc-reads.ts";

/**
 * `corpus`: the change touches checkpoint material or a form table, so `lint ageben` runs over every page.
 * `code`: something other than Markdown or plain text changed, so `tsc` runs.
 * `docs`: the changed docs the doc-reads map tracks, whose reading tests are in `tests`.
 * `projects`: the folders of {@link TSC_PROJECTS} with a changed path under them, whose `tsc -p` jobs run.
 */
export type ChangedScope = { pages: string[]; tests: string[]; corpus: boolean; code: boolean; docs: string[]; projects: string[] };

/** The TypeScript projects the build checks beside the root one, each with its own `tsc -p` job (`vue-tsc -p` for the site, to check its Vue components). */
export const TSC_PROJECTS: readonly string[] = BUILD_JOBS.filter((job) => job.args[0] === "-p").map((job) => job.args[1]!);

/** Files outside the grammar pages that the corpus-only checkpoint checks read: the recipe-track settings table and the `core` columns. */
export const CHECKPOINT_INPUTS: ReadonlySet<string> = new Set([
  "docs/meta/procedures/drill-generation.md",
  "data/lexicon-published.csv",
  "data/lexicon-compounds.csv",
]);

/** The data files with a `job` column, whose sets a page's fragment tag may name (`closed.linker.but`). */
export const JOB_DATA: ReadonlySet<string> = new Set(["data/closed-words.csv", "data/lexicon-overlays.csv"]);

/** Whether a path holds the sets and jobs the pages' fragment tags (`data-form=`) name: a renamed job breaks a tag on any page. */
const namesForms = (path: string): boolean => path.startsWith("src/grammar/forms/") || JOB_DATA.has(path);

/**
 * The build's jobs the scoped check does not take from the table, by label, each with why; `verify --help` prints them.
 * A job added to `BUILD_JOBS` (scripts/lib/build-jobs.ts) runs in every scoped check unless it is named here.
 */
export const NOT_SCOPED: Readonly<Record<string, string>> = {
  test: "runs on the change's own test files, not the full suite",
  "lint ageben": "runs on the changed grammar pages, or on every page for a change to checkpoint material or a form table",
  "lint game": "checks only the wizard game's authored content, which the full verify covers",
  "claims for the solver": "asks the solver every claim it answers after a change to the solver or the rows; --since runs it when the build job cache holds no pass of it",
  "word test": "changes each word of every example the solver takes; --since runs it when the build job cache holds no pass of it",
  eslint: "lints all of scripts, src and the site's components in one run",
  "docs:publish": "builds the site",
  flashcards: "packages every deck and runs the Anki import check",
};

/**
 * The script that runs each part of a build job with `parts` alone, by the part's label. The scoped check runs the
 * scripts side by side, which took less time than the build's one job over a shared program.
 */
const PART_SCRIPTS: Readonly<Record<string, string>> = {
  "lint fallbacks": "scripts/lint-fallbacks.ts",
  "lint unused results": "scripts/lint-unused-results.ts",
  "lint load order": "scripts/lint-load-order.ts",
  "lint inventory sides": "scripts/lint-inventory-sides.ts",
  "lint command readers": "scripts/lint-command-readers.ts",
};

function partJob(label: string): ScopedJob {
  const script = PART_SCRIPTS[label];
  invariant(script, `build job part \`${label}\` has no entry in PART_SCRIPTS (scripts/lib/changed-scope.ts)`);
  return scopedJob({ label, command: "tsx", args: [script] });
}

/**
 * The scoped check's lints: root `tsc`, which the build has no job for, then every job of the build's table but those of
 * {@link NOT_SCOPED}, in build order, under the labels the build reports.
 */
export const LINT_JOBS: readonly ScopedJob[] = [
  scopedJob({ label: "tsc", command: "tsc", args: [] }),
  ...BUILD_JOBS.filter((job) => !Object.hasOwn(NOT_SCOPED, job.label)).flatMap((job) => (job.parts ? job.parts.map(partJob) : [scopedJob(job)])),
];

/** Jobs that checked only part of the tree: their baseline keys count as not checked, never resolved. */
export function partialJobs(scope: ChangedScope): ReadonlySet<string> {
  return new Set(scope.corpus ? ["test"] : ["lint ageben", "test"]);
}

/**
 * Every job for a scope: spoiler-blank padding on the changed pages, the lints, then `lint ageben`
 * (on the changed pages, or the whole corpus for a checkpoint change) and `test` on the test files ({@link testJob}).
 */
export function scopedJobs(scope: ChangedScope): ScopedJob[] {
  const ageben = BUILD_JOBS.find((job) => job.label === "lint ageben");
  invariant(ageben, () => "the build's job table has no `lint ageben`");
  const tsx = "node_modules/.bin/tsx";
  // The pages are repo-relative: an empty INIT_CWD makes a `path` argument resolve against the job's cwd, not where npm ran.
  const atCwd = { INIT_CWD: "" };
  const pad: ScopedJob[] = scope.pages.length ? [{ label: "pad spoiler blanks", cmd: tsx, args: ["scripts/pad-exercise-spoiler-blanks.ts", ...scope.pages], env: atCwd }] : [];
  const runs = (job: ScopedJob) => (job.label === "tsc" ? scope.code : job.args[0] !== "-p" || scope.projects.includes(job.args[1]!));
  const jobs = [...pad, ...LINT_JOBS.filter(runs)];
  if (scope.corpus) jobs.push(scopedJob(ageben));
  else if (scope.pages.length) jobs.push(scopedJob({ ...ageben, args: [...ageben.args, ...scope.pages], env: atCwd }));
  if (scope.tests.length) jobs.push(testJob(scope.tests));
  return jobs;
}

/** The most test files a scoped check runs in one shard ({@link testJob}). */
export const ONE_SHARD_TESTS = 100;
/** The shards of a longer list: two for the files that import the sentence parser, one for the rest ({@link testJob}). */
const LONG_LIST_SHARDS = 3;

/**
 * The `test` job on some test files, logged raw so its keys match the build's: in one shard up to
 * {@link ONE_SHARD_TESTS} files, so several scoped checks fit beside each other and a full run, and in
 * {@link LONG_LIST_SHARDS} above, since a shard has a 2 GB heap (`HEAP_MB`, scripts/test.mjs) and lists of 217 and 376
 * files ran out of it in one. Two shards would not help: `planShards` keeps the files that import the parser out of the
 * last shard, and nearly every file of an engine change's list does. Measured 2027-01-01, as the heap a shard keeps past
 * a full collection: 106 files 0.7 GB, 119 files 0.8 GB, and 1.2 GB at most for a shard of three (194 of 448 files),
 * which is what a full run's shards keep. Three shards peaked at 6.1 GB of memory together, and 448 files took 175 s in
 * them against 324 s in one.
 */
export function testJob(tests: readonly string[]): ScopedJob {
  const shards = tests.length > ONE_SHARD_TESTS ? LONG_LIST_SHARDS : 1;
  return { label: "test", cmd: "npm", args: ["test", "--silent", "--", ...tests], env: { TEST_REPORT: "raw", TEST_SHARDS: String(shards) } };
}

const TEST_ROOTS = ["src/", "scripts/", "docs/grammar/.vitepress/"];
const SOURCE = /\.(?:ts|mjs)$/;
const TEST_FILE = /\.test\.(?:ts|mjs)$/;
/** Bundles each browser entry the site uses (about a second); runs on any `src/` code change, since any file may be reached from one. */
export const BROWSER_ENTRIES_TEST = "src/browser-entries.test.ts";
/** The round-trip ratchet (about 11 s); its inputs besides the engine, the corpus, are its recorded reads. */
export const ROUND_TRIP_RATCHET_TEST = "src/round-trip/round-trip-ratchet.test.ts";
/**
 * The tests that pin what the engine writes. Each reaches the engine through other modules, so no direct import selects
 * it for most engine sources, and it runs on any code change under {@link ENGINE_FOLDERS}. In a wave only those marked
 * `wave` do, and the phase's full verify runs the rest. Each names a run whose scoped check left it out while it failed. All
 * but the ratchet take about 14 s together in one shard (2027-01-01).
 */
export const ENGINE_PINS: readonly { test: string; wave: boolean }[] = [
  // `fail-loudly-interpret` P2: a narrowed `spell` catch broke one sentence's round trip.
  { test: ROUND_TRIP_RATCHET_TEST, wave: true },
  // `solver-follow-ups-2026-12-29` P2: the solver let `sayAgain` answer a *should* that is only stated.
  { test: "src/argument/ending.test.ts", wave: false },
  // `engine-follow-ups-2026-12-28` P1: a change of the reader altered two stored pack hashes.
  { test: "src/knowledge/stored-hashes.test.ts", wave: false },
  // `marker-holds-on-its-row` P1: a new import let src/grammar/check.ts reach solver files.
  { test: "src/truth-check/truth-check.test.ts", wave: false },
  // `engine-follow-ups-2026-12-23` C1: parser and realizer changes, committed with this test failing.
  { test: "src/game/pack.test.ts", wave: false },
  // `engine-follow-ups-2026-12-23` C2: a change to the order the realizer writes.
  { test: "src/round-trip/round-trip.test.ts", wave: false },
  // `forms-vowel-series-codes` P1: a change to the solver's say entries.
  { test: "src/agent/permissions/check.test.ts", wave: false },
];
/** The engine: what the result of each test of {@link ENGINE_PINS} depends on besides its own folder's code and the docs and data it reads. */
const ENGINE_FOLDERS = ["src/forms/", "src/parse/", "src/grammar/", "src/interpret/", "src/realize/", "src/round-trip/"];
/** The grammar row registry (`GRAMMAR_FILES`): its direct importers read every row file. */
export const GRAMMAR_REGISTRY = "src/grammar/index.ts";

/**
 * Changed grammar pages, the test files that cover the changed code and read the changed files, and
 * whether the change touches checkpoint material or a form table; `exists` sees the working tree, `hasCheckpoint` says
 * whether a page holds a Practice section or `checkpoint` front matter (its allowlist row), `docTestsFor` gives the tests whose
 * recorded reads cover any changed path, a doc or not (a deleted one counts: its readers must still pass without it), and `importerTests`
 * gives the test files that import a changed source directly. Of the tests that
 * import one only through other modules, `changedReach` (changed-reach.ts) adds the nearest and names the rest. A changed row file
 * (one of `rowFiles`, from {@link rowFilesOf}) also selects the tests that import {@link GRAMMAR_REGISTRY} directly,
 * which read every row file through it; in a wave the registry is a hub, so `importerTests` gives none.
 * `folderTests` gives the test files that list a folder, or with `recursive` only those whose listing
 * of it recurses into its subfolders; for each changed file that exists (a new one included) and is
 * neither a test nor Markdown, it is asked for the file's own folder, and recursively for each parent.
 * `wave`, the run's unit worktrees exist, leaves out the tests of {@link ENGINE_PINS} that wait for the full verify.
 */
export function changedScope(
  paths: readonly string[],
  exists: (rel: string) => boolean,
  hasCheckpoint: (rel: string) => boolean = () => false,
  docTestsFor: (paths: readonly string[]) => readonly string[] = () => [],
  importerTests: (source: string) => readonly string[] = () => [],
  folderTests: (dir: string, recursive: boolean) => readonly string[] = () => [],
  rowFiles: ReadonlySet<string> = new Set(),
  wave = false,
): ChangedScope {
  const pages = new Set<string>();
  const tests = new Set<string>();
  const docs = new Set<string>();
  let corpus = false;
  let code = false;
  // The tests that read every row through the registry (`GRAMMAR_FILES`), asked for once, as the registry's importers.
  if (paths.some((path) => rowFiles.has(path))) for (const test of importerTests(GRAMMAR_REGISTRY)) if (exists(test)) tests.add(test);
  for (const path of paths) {
    if (isTrackedDoc(path)) docs.add(path);
    // A deleted form table counts: the tags that name it are left behind.
    if (namesForms(path)) corpus = true;
    if (!/\.(?:md|txt)$/.test(path)) code = true;
    const page = path.startsWith("docs/grammar/") && !path.startsWith("docs/grammar/.vitepress/") && path.endsWith(".md");
    if (!exists(path)) {
      // A deleted page can leave a construction without its sitting, or a sitting without its allowlist row.
      if (page) corpus = true;
      continue;
    }
    if (CHECKPOINT_INPUTS.has(path)) corpus = true;
    if (page) {
      pages.add(path);
      if (hasCheckpoint(path)) corpus = true;
    }
    if (!TEST_FILE.test(path) && !path.endsWith(".md")) {
      const dir = posix.dirname(path);
      const listers = [...folderTests(dir, false), ...parentFolders(dir).flatMap((parent) => folderTests(parent, true))];
      for (const test of listers) if (exists(test)) tests.add(test);
    }
    if (!TEST_ROOTS.some((root) => path.startsWith(root)) || !SOURCE.test(path)) continue;
    if (path.endsWith(".test.ts")) tests.add(path);
    else if (!path.endsWith(".d.ts")) {
      const sibling = path.replace(SOURCE, ".test.ts");
      if (exists(sibling)) tests.add(sibling);
      for (const test of importerTests(path)) if (exists(test)) tests.add(test);
      if (path.startsWith("src/") && exists(BROWSER_ENTRIES_TEST)) tests.add(BROWSER_ENTRIES_TEST);
      if (ENGINE_FOLDERS.some((dir) => path.startsWith(dir))) for (const pin of ENGINE_PINS) if ((pin.wave || !wave) && exists(pin.test)) tests.add(pin.test);
    }
  }
  const changedDocs = [...docs].sort();
  for (const test of docTestsFor([...paths].sort())) if (exists(test)) tests.add(test);
  const projects = TSC_PROJECTS.filter((dir) => paths.some((p) => p.startsWith(`${dir}/`)));
  return { pages: [...pages].sort(), tests: [...tests].sort(), corpus, code, docs: changedDocs, projects };
}

/** The folders above `dir`, nearest first, up to the repo root (`.`). */
function parentFolders(dir: string): string[] {
  const out: string[] = [];
  for (let at = dir; at !== "."; ) out.push((at = posix.dirname(at)));
  return out;
}

/** Files each generated cheat-sheet source reads (scripts/cheat-sheet-blocks.ts), besides the grammar pages its links name. */
export const BLOCK_INPUTS: Readonly<Record<string, readonly string[]>> = {
  overlays: ["data/lexicon-overlays.csv"],
  sakes: ["data/lexicon-overlays.csv"],
  "closed-words": ["data/closed-words.csv"],
  "scope-profiles": ["src/parse/scope-profiles.ts"],
  boundaries: ["src/parse/boundaries.ts"],
  "discourse-slots": ["src/parse/discourse-slots.ts"],
};

const BLOCKS_JOB = "cheat sheet blocks";
const STALE_KEY = /^cheat sheet blocks \| .+ \| ([\w.-]+\.md): generated `([\w-]+)` block is stale$/;
const SHEETS = "docs/grammar/cheat-sheets/";

/**
 * Keys of stale generated blocks that the change explains, which the orchestrator's generators after the merge
 * refresh (a worktree never commits generated output): cheat-sheet blocks (`cheat-sheet-blocks --write`), a grammar
 * page's read-by block (`page-readers --write`) and its grammar-rows blocks (`grammar-rows --render --write`).
 * A cheat-sheet block is explained when the change touches one of its source's inputs, or a grammar page outside
 * the cheat sheets (its links show section titles and stages), and leaves its sheet alone: a stale block on a sheet
 * the unit edited may be a hand edit. The other two kinds follow the same rule with their own inputs
 * ({@link regeneratedReaderKeys}, {@link regeneratedRowBlockKeys}). When every block key of a job is explained, the
 * job's header and footer keys are too; the grammar-rows job's frame lines always are.
 */
export function regeneratedBlockKeys(keys: readonly string[], changedPaths: readonly string[]): Set<string> {
  const explained = regeneratedSheetKeys(keys, changedPaths);
  for (const key of regeneratedReaderKeys(keys, changedPaths)) explained.add(key);
  for (const key of regeneratedRowBlockKeys(keys, changedPaths)) explained.add(key);
  return explained;
}

function regeneratedSheetKeys(keys: readonly string[], changedPaths: readonly string[]): Set<string> {
  const changed = new Set(changedPaths);
  const pageChanged = changedPaths.some((p) => p.startsWith("docs/grammar/") && !p.startsWith(SHEETS) && !p.startsWith("docs/grammar/.vitepress/") && p.endsWith(".md"));
  const jobKeys = keys.filter((k) => k.startsWith(`${BLOCKS_JOB} | `));
  const explained = new Set<string>();
  for (const key of jobKeys) {
    const m = STALE_KEY.exec(key);
    if (!m || changed.has(`${SHEETS}${m[1]}`)) continue;
    const inputs = BLOCK_INPUTS[m[2]!];
    invariant(inputs, `cheat sheet block \`${m[2]}\` has no entry in BLOCK_INPUTS (scripts/lib/changed-scope.ts)`);
    if (pageChanged || inputs.some((input) => changed.has(input))) explained.add(key);
  }
  // Block-level keys name a sheet; the header and the "Run … --write" footer do not.
  const blockKeys = jobKeys.filter((k) => /\| [\w.-]+\.md: /.test(k));
  if (explained.size > 0 && blockKeys.every((k) => explained.has(k))) for (const k of jobKeys) explained.add(k);
  return explained;
}

const READERS_JOB = "page readers";
const READERS_STALE_KEY = /^page readers \| .+ \| (docs\/grammar\/\S+\.md): read-by block stale$/;
/** The job's lines that are no finding: the header, the `Fix:` footer, and the line naming the full list past `MAX_PRINTED`. */
const READERS_FRAME_KEY = /^page readers \| (?:Read-by blocks \(N\)|Fix|Read-by blocks \(N\) \| … \d+ more; full list in \S+)$/;
const READERS_MORE_KEY = /^page readers \| .+ \| … \d+ more; /;

/**
 * Keys of stale read-by blocks (`npm run page-readers`) that the change explains, which the orchestrator's
 * `page-readers --write` after the merge refreshes: the change touches a file under `src/` (a reader's code moves the
 * counts and readers a block shows), and leaves the block's page alone. A `missing` or `misplaced` block, a registry or
 * anchor problem, and the whole-site block keep their keys. When at least one block key is explained and every other
 * key of the job is, so are the job's header, footer and `… N more` line; the last only when no changed grammar page
 * could hide among the unprinted ones.
 */
export function regeneratedReaderKeys(keys: readonly string[], changedPaths: readonly string[]): Set<string> {
  const changed = new Set(changedPaths);
  const explained = new Set<string>();
  if (!changedPaths.some((p) => p.startsWith("src/"))) return explained;
  const jobKeys = keys.filter((k) => k.startsWith(`${READERS_JOB} | `));
  for (const key of jobKeys) {
    const m = READERS_STALE_KEY.exec(key);
    if (m && !changed.has(m[1]!)) explained.add(key);
  }
  // Any other key (a missing block, a registry problem, the whole-site block) is a finding, and keeps the frame.
  if (explained.size === 0 || !jobKeys.every((k) => explained.has(k) || READERS_FRAME_KEY.test(k))) return explained;
  const printed = new Set([...explained].map((k) => READERS_STALE_KEY.exec(k)![1]));
  const hidden = changedPaths.some((p) => p.startsWith("docs/grammar/") && p.endsWith(".md") && !printed.has(p));
  for (const k of jobKeys) if (READERS_FRAME_KEY.test(k) && !(hidden && READERS_MORE_KEY.test(k))) explained.add(k);
  return explained;
}

const ROWS_JOB = "grammar rows";
/** A page's stale line or its missing-badges line (`badgeDrift` in scripts/grammar-rows.ts); digits fold to N in a key. */
const ROWS_STALE_KEY = /^grammar rows \| .+ \| (docs\/grammar\/\S+\.md): (?:grammar-rows blocks or trait badges are stale|N trait badge\(s\) missing)$/;
/**
 * The job's lines that are no finding: the header, the `--render --write` footer, the `--check` / `--rulings`
 * summaries, and `--prose`'s summary, its line per judged page and the line naming its list, each for the prose and
 * for the agent summaries (`--prose summaries`). A prose finding prints under a header of its own (`printList`), so it
 * keeps its key.
 */
const ROWS_FRAME_KEY =
  /^grammar rows \| (?:Grammar row blocks \(N\)|Run `npm run grammar-rows -- --render --write` to refresh\.?|grammar-rows --(?:check|rulings)\b.*|grammar-rows --prose(?: summaries)?|grammar-rows --prose(?: summaries)? \S+\.md \(judged\)|list in \S+)$/;
/** What a grammar-rows block shows besides the rows: the inventory's English and jobs. */
const ROWS_INPUTS = ["data/closed-words.csv", "data/lexicon-overlays.csv"];

/**
 * Keys of stale grammar-rows blocks (`npm run grammar-rows -- --render`) that the change explains, which the
 * orchestrator's `--render --write` after the merge refreshes: the change touches a file under `src/grammar/` or an
 * inventory input, and leaves the block's page alone. Its frame lines ({@link ROWS_FRAME_KEY}) are never new, whatever
 * changed: a finding keeps its own key, so the frame around it adds nothing, and `--prose`'s line per judged page
 * would otherwise come back as new beside any real finding.
 */
function regeneratedRowBlockKeys(keys: readonly string[], changedPaths: readonly string[]): Set<string> {
  const changed = new Set(changedPaths);
  const inputChanged = changedPaths.some((p) => p.startsWith("src/grammar/") || ROWS_INPUTS.includes(p));
  const jobKeys = keys.filter((k) => k.startsWith(`${ROWS_JOB} | `));
  const explained = new Set(jobKeys.filter((k) => ROWS_FRAME_KEY.test(k)));
  if (!inputChanged) return explained;
  for (const key of jobKeys) {
    const m = ROWS_STALE_KEY.exec(key);
    if (m && !changed.has(m[1]!)) explained.add(key);
  }
  return explained;
}

/**
 * The keys a `--changed` run passes. In a unit worktree, every stale block the change explains
 * ({@link regeneratedBlockKeys}): its leaf never runs `--write`, and `unit-worktree -- merge --generate` refreshes them
 * after the merge. In any other checkout (an owner's, a run's) nothing refreshes them before the full verify, which
 * fails on them, so the check fails too and passes only the grammar-rows job's frame lines, which are no finding.
 */
export function passedBlockKeys(keys: readonly string[], changedPaths: readonly string[], unitWorktree: boolean): Set<string> {
  if (unitWorktree) return regeneratedBlockKeys(keys, changedPaths);
  return new Set(keys.filter((k) => k.startsWith(`${ROWS_JOB} | `) && ROWS_FRAME_KEY.test(k)));
}

/** A stale section stamp's line (`stampReport` in src/grammar/stamp.ts): the page and section, then the row file. */
const STAMP_KEY = /^grammar rows \| docs\/grammar\/(?:\S+\/)?([\w.-]+\.md)#[\w-]+ \(src\/grammar\/\S+\)$/;

/**
 * One `fix:` line for each generator whose stale blocks are among `keys`, in the order the post-merge generators run
 * them, and for stale section stamps the render that names each section to confirm, with its pages.
 */
export function staleBlockFixes(keys: readonly string[]): string[] {
  const stale = (re: RegExp) => keys.some((k) => re.test(k));
  const fixes: string[] = [];
  if (stale(ROWS_STALE_KEY)) fixes.push("fix: npm run grammar-rows -- --render --write");
  if (stale(READERS_STALE_KEY)) fixes.push("fix: npm run page-readers -- --write");
  if (stale(STALE_KEY)) fixes.push("fix: npm run cheat-sheet-blocks -- --write");
  const stamped = [...new Set(keys.flatMap((k) => STAMP_KEY.exec(k)?.[1] ?? []))].sort();
  if (stamped.length) fixes.push(`fix: npm run grammar-rows -- --render ${stamped.join(" ")} (names each section whose stamp is stale; then --confirm PAGE#ID once its prose is right)`);
  return fixes;
}

/** The grammar row files: each file `src/grammar/index.ts` imports a `grammar` export from (`GRAMMAR_SOURCES`). */
export function rowFilesOf(indexSource: string): Set<string> {
  return new Set([...indexSource.matchAll(/^import \{ grammar as \w+ \} from "\.\/([\w/.-]+)\.js";$/gm)].map((m) => `src/grammar/${m[1]}.ts`));
}
