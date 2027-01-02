/**
 * The parallel jobs of `npm run build` (scripts/build.mjs), in the order it starts them, with what the build job cache
 * (scripts/lib/build-job-cache.ts, docs/meta/test-caches.md#build-job-cache) needs to know of each: its entry, the outputs
 * it writes, the caches of its own it reads, the inputs of a process it starts that the read record cannot follow, and,
 * for a job that always runs, why. What else a job reads each run of it records.
 */
import { invariant } from "../../src/assert.ts";
import { tmpRel } from "../../src/tmp-paths.ts";
import { CLAIMS_STORE, type SharedStore } from "./shared-store.ts";

/** How the cache treats a job. */
export type JobCache =
  /** The job has a cache of its own (`npm test`'s result cache, `eslint --cache`, `vue-tsc`'s build info). */
  | { own: string }
  /** The job is skipped while its key matches the last passing one, unless it states why it always runs. */
  | {
      /** The file the key's import closure starts from: the script the job runs, or the config file a tool reads. */
      entry: string;
      /** Why the job runs on every build: it reads what no key can hash. */
      always?: string;
      /** What the job writes, each a file or a folder ending in `/`: a job whose output is missing runs. */
      outputs?: readonly string[];
      /**
       * Caches of the job's own under tmp/cache/: a read of one is no input. The job must key each on files it reads on
       * every run, since a run the cache answers is recorded like any other.
       */
      caches?: readonly string[];
      /**
       * A store of the clone (shared-store.ts) whose records the job keys on such files too, so that a read of one is no
       * input either. The build names its folder in the variable `env`, since a job that starts git runs on every build.
       */
      shared?: { store: SharedStore; env: string };
      /**
       * With `examples`, the job reads each grammar page through `exampleView` (scripts/lib/example-view.ts): its key hashes that view of
       * the pages in place of the pages, so an edit to prose does not run it. With `none` it reads no page, and a run
       * that reads one saves no key and says so.
       */
      pages?: "examples" | "none";
      /**
       * A process the job starts that the read record cannot follow (not Node), by the program the record names, with
       * the files it reads, listed by hand.
       */
      spawns?: Readonly<Record<string, readonly string[]>>;
    };

export type BuildJob = {
  /** The job's label: its `✓` / `✗` / `↷` line and the first word of its error keys. */
  label: string;
  /** A tool under node_modules/.bin, or a command on the PATH (`node`, `npm`). */
  command: string;
  args: readonly string[];
  env?: Readonly<Record<string, string>>;
  /**
   * For a job that runs several checks in one process: each check's label, in the order it reports them. The process
   * ends each check's output with a {@link PART_MARKER} line, and the build reports each under its own label.
   */
  parts?: readonly string[];
  /** The label of a job above it in the table that it waits for, so the two do not hold their memory at once. */
  after?: string;
  /**
   * The job's sentence parser starts from the saved lookahead cache (docs/meta/parser-pipeline.md#lookahead-cache), in
   * the processes it forks too: {@link seededJob} starts it with {@link SEED_PRELOAD} and leaves the file out of its key.
   * For a `tsx` job whose user CPU the file cuts by 10% or more, since loading the file costs time too. Never for a job
   * that reads the parser's ALL(*) ambiguity reports, which a seeded parser skips; a test holds the table to that.
   */
  seeds?: true;
  cache: JobCache;
};

/** The module a job with {@link BuildJob.seeds} is started with, from the repo root. */
export const SEED_PRELOAD = "scripts/lib/lookahead-seed.ts";

/** The lookahead cache's file, which changes no job's result. */
const LOOKAHEAD_FILE = tmpRel("cache", "lookahead.json");

/** A row of the table as every reader of {@link BUILD_JOBS} sees it: one that `seeds` with the preload and the file among its caches. */
export function seededJob(job: BuildJob): BuildJob {
  if (!job.seeds) return job;
  invariant(job.command === "tsx" && "entry" in job.cache, () => `build job \`${job.label}\`: only a cached job tsx runs can take \`seeds\``);
  return { ...job, args: [`--import=./${SEED_PRELOAD}`, ...job.args], cache: { ...job.cache, caches: [...(job.cache.caches ?? []), LOOKAHEAD_FILE] } };
}

/** A job as `npm run verify` starts it itself, outside the build: `cmd` is a path from the repo root, or a command on the PATH. */
export type ScopedJob = { label: string; cmd: string; args: string[]; env?: Record<string, string> };

/** The commands of {@link BuildJob.command} found on the PATH; every other is a tool under node_modules/.bin. */
const PATH_COMMANDS: ReadonlySet<string> = new Set(["node", "npm"]);

/** A build job as `verify` starts it: the build's PATH holds node_modules/.bin, `verify`'s may not. */
export function scopedJob(job: Pick<BuildJob, "label" | "command" | "args" | "env">): ScopedJob {
  const cmd = PATH_COMMANDS.has(job.command) ? job.command : `node_modules/.bin/${job.command}`;
  return { label: job.label, cmd, args: [...job.args], ...(job.env ? { env: { ...job.env } } : {}) };
}

/** The line a job with {@link BuildJob.parts} prints after each part's output: `::part <label> <exit code>`. */
export const PART_MARKER = /^::part (.+) (\d+)$/;

/** The line that closes one part's output. */
export function partLine(label: string, code: number): string {
  return `::part ${label} ${code}`;
}

/** Each part of a split job's output, by its marker lines; a part the output never closed failed (`code` 1, its lines the rest). */
export function splitParts(out: string, parts: readonly string[], exitCode: number | null): { label: string; code: number; out: string }[] {
  const found = new Map<string, { code: number; out: string }>();
  let pending: string[] = [];
  for (const line of out.split("\n")) {
    const marker = PART_MARKER.exec(line);
    if (marker && parts.includes(marker[1]!)) {
      found.set(marker[1]!, { code: Number(marker[2]), out: pending.join("\n") });
      pending = [];
    } else pending.push(line);
  }
  const rest = pending.join("\n");
  return parts.map((label) => {
    const part = found.get(label);
    if (part) return { label, ...part };
    return { label, code: exitCode === 0 ? 1 : (exitCode ?? 1), out: `${rest}\n${label}: the job ended before this check reported` };
  });
}

/**
 * Runs the build's jobs with `run`: every job but `test` side by side, then the test job alone once they have all
 * ended, and returns their results in that order. Side by side, the test shards and the heaviest other jobs
 * (`lint-typed`, vitepress, and the variants' round trip, a job until 2026-12-26) held about 17.6 GB at once, past the
 * free memory a heavy run starts with (HEAVY_MIN_FREE_MB, .runner/node_modules/story-runner/src/lib/heavy-lock.mjs) and near the memory guard's limit
 * for one job (.runner/node_modules/story-runner/src/lib/mem-guard.mjs).
 * A job with an `after` starts once that job has ended, passed or not. With `atOnce`, no more than that many of the
 * others run side by side, and a job that waits for its `after` counts as none of them.
 */
export async function runBuildJobs<J extends { label: string; after?: string }, R>(jobs: readonly J[], run: (job: J) => Promise<R[]>, atOnce = Infinity): Promise<R[]> {
  const started = new Map<string, Promise<R[]>>();
  const waiting: (() => void)[] = [];
  let running = 0;
  const runInTurn = async (job: J): Promise<R[]> => {
    if (running < atOnce) running++;
    else await new Promise<void>((resolve) => waiting.push(resolve));
    try {
      return await run(job);
    } finally {
      // The next in line takes over this job's place, so `running` stays as it is.
      const next = waiting.shift();
      if (next) next();
      else running--;
    }
  };
  const start = (job: J): Promise<R[]> => {
    const first = job.after === undefined ? undefined : started.get(job.after);
    invariant(job.after === undefined || first, () => `build: no job \`${job.after}\` stands above \`${job.label}\`, which waits for it`);
    const ends = first ? first.then(() => runInTurn(job)) : runInTurn(job);
    started.set(job.label, ends);
    return ends;
  };
  const others = await Promise.all(jobs.filter((job) => job.label !== "test").map(start));
  const tests = await Promise.all(jobs.filter((job) => job.label === "test").map(run));
  return [...others, ...tests].flat();
}

/**
 * The most memory a build with nothing cached holds with every job but `test` side by side, in MB, with room to spare:
 * 16.8 to 17.0 GB on 2026-12-27.
 */
export const WHOLE_BUILD_MB = 17_500;

/** The memory in MB at which the memory guard stops a job, on a machine with `totalMb`: `limitsFrom` of .runner/node_modules/story-runner/src/lib/mem-guard.mjs, which the runner does not export. */
export function guardLimitMb(env: Readonly<Record<string, string | undefined>>, totalMb: number): number {
  if (env["MEM_GUARD"] === "0") return Infinity;
  return Number(env["MEM_GUARD_MAX_MB"]) > 0 ? Number(env["MEM_GUARD_MAX_MB"]) : Math.round(totalMb * 0.6);
}

/**
 * How many jobs the build runs side by side: as many as `BUILD_JOBS_AT_ONCE` says, and when it is unset or empty, every
 * one where the memory guard's limit `limitMb` leaves room for that, else one. Three at once passed the limit of a
 * machine of 16 GB (9.4 GB).
 */
export function jobsAtOnce(value: string | undefined, limitMb: number): number {
  if (!value) return limitMb < WHOLE_BUILD_MB ? 1 : Infinity;
  invariant(/^[1-9]\d*$/.test(value), () => `BUILD_JOBS_AT_ONCE=${value}: give a whole number of 1 or more`);
  return Number(value);
}

/** How many of the test job's shards run side by side where the memory guard's limit leaves no room for a whole build. */
export const FEWER_SHARDS_AT_ONCE = 2;

/**
 * What the build sets for the test job beside its row's `env`: four shards, or `TEST_SHARDS`, and where the memory guard's
 * limit `limitMb` is under what a whole build holds, {@link FEWER_SHARDS_AT_ONCE} of them at a time, or
 * `TEST_SHARDS_AT_ONCE`. Beside the 0.8 GB of `npm run verify`, of the 9.4 GB a machine of 16 GB gives them, all five at once
 * (the four and the one of files in a process of their own) held 8.2 GB, and three at once 8.5: a shard takes up to 2.9 GB,
 * what it holds outside the capped heap included, and its tests' own processes 1.5. Fewer shards would each hold more files
 * under the same cap, and two ran out of it; fewer at a time leave each one's files as they are.
 */
export function testJobEnv(env: Readonly<Record<string, string | undefined>>, limitMb: number): Record<string, string> {
  const atOnce = env["TEST_SHARDS_AT_ONCE"] || (limitMb < WHOLE_BUILD_MB ? String(FEWER_SHARDS_AT_ONCE) : "");
  return { TEST_SHARDS: env["TEST_SHARDS"] ?? "4", ...(atOnce ? { TEST_SHARDS_AT_ONCE: atOnce } : {}) };
}

/** Every label the jobs report, parts included, in order. */
export function jobLabels(jobs: readonly BuildJob[] = BUILD_JOBS): string[] {
  return jobs.flatMap((job) => job.parts ?? [job.label]);
}

/** The job's command line, as its key holds it. */
export function commandLine(job: BuildJob): string {
  const env = Object.entries(job.env ?? {}).map(([name, value]) => `${name}=${value} `).join("");
  return `${env}${job.command} ${job.args.join(" ")}`.trim();
}

const tsx = (script: string, ...args: string[]): Pick<BuildJob, "command" | "args"> => ({ command: "tsx", args: [script, ...args] });
/** The passes both claims jobs share with the clone's other checkouts, and the variable claims-store.ts reads their folder from. */
const CLAIMS_SHARED = { store: CLAIMS_STORE, env: "CLAIMS_STORE_DIR" };
const cached = (entry: string, more: Omit<Extract<JobCache, { entry: string }>, "entry"> = {}): JobCache => ({ entry, ...more });

const TABLE: readonly BuildJob[] = [
  // Four test shards, packed by recorded file times (about 8.5 GB at their peak under the shards' heap cap, scripts/test.mjs;
  // about 80 s), fewer at a time on a small machine (testJobEnv), run alone after every other job
  // (runBuildJobs): the heavy lock keeps scoped checks out while the build runs.
  // BUILD_SKIP_TEST=1 drops the test job (npm run verify -- --fast).
  { label: "test", command: "npm", args: ["test", "--silent"], env: { TEST_REPORT: "raw" }, cache: { own: "npm test's result cache" } },
  { label: "tsc vitepress", command: "vue-tsc", args: ["-p", "docs/grammar/.vitepress"], cache: { own: "its build info" } },
  { label: "lint md balance", command: "node", args: ["scripts/lint-md-balance.mjs"], cache: cached("scripts/lint-md-balance.mjs") },
  { label: "lint sidebar", ...tsx("scripts/lint-sidebar-pages.ts"), cache: cached("scripts/lint-sidebar-pages.ts") },
  { label: "lint forward links", ...tsx("scripts/lint-forward-links.ts"), cache: cached("scripts/lint-forward-links.ts") },
  { label: "lint form literals", ...tsx("scripts/lint-form-literals.ts"), cache: cached("scripts/lint-form-literals.ts") },
  { label: "lint ageben marks", ...tsx("scripts/lint-ageben-marks.ts"), cache: cached("scripts/lint-ageben-marks.ts") },
  { label: "lint anchors", ...tsx("scripts/lint-anchors.ts"), cache: cached("scripts/lint-anchors.ts") },
  // It runs git, for the branches and files its rules compare against.
  { label: "lint meta docs", ...tsx("scripts/lint-meta-docs.ts"), cache: cached("scripts/lint-meta-docs.ts", { always: "it reads git" }) },
  // One TypeScript program for the five type-checker lints (scripts/lint-typed.ts); each reports under its own label.
  { label: "lint typed", ...tsx("scripts/lint-typed.ts"), parts: ["lint fallbacks", "lint unused results", "lint load order", "lint inventory sides", "lint command readers"], cache: cached("scripts/lint-typed.ts") },
  { label: "lint test hooks", ...tsx("scripts/lint-test-hooks.ts"), cache: cached("scripts/lint-test-hooks.ts") },
  { label: "lint test children", ...tsx("scripts/lint-test-children.ts"), cache: cached("scripts/lint-test-children.ts") },
  { label: "lint test git", ...tsx("scripts/lint-test-git.ts"), cache: cached("scripts/lint-test-git.ts") },
  { label: "lint workarounds", ...tsx("scripts/lint-workarounds.ts"), cache: cached("scripts/lint-workarounds.ts") },
  { label: "lint runner edge", ...tsx("scripts/lint-runner-edge.ts"), cache: cached("scripts/lint-runner-edge.ts") },
  { label: "lint cli entries", ...tsx("scripts/lint-cli-entries.ts"), cache: cached("scripts/lint-cli-entries.ts") },
  { label: "lint prose style", ...tsx("scripts/lint-prose-style.ts"), cache: cached("scripts/lint-prose-style.ts") },
  { label: "lint agent summaries", ...tsx("scripts/lint-agent-summaries.ts"), seeds: true, cache: cached("scripts/lint-agent-summaries.ts") },
  { label: "lint cheat sheets", ...tsx("scripts/lint-cheat-sheets.ts"), cache: cached("scripts/lint-cheat-sheets.ts") },
  { label: "lint table sources", ...tsx("scripts/lint-table-sources.ts"), cache: cached("scripts/lint-table-sources.ts") },
  { label: "lint claritish editor", ...tsx("scripts/lint-claritish-editor.ts"), cache: cached("scripts/lint-claritish-editor.ts") },
  { label: "lint claritish keywords", ...tsx("scripts/lint-claritish-keywords.ts"), cache: cached("scripts/lint-claritish-keywords.ts") },
  { label: "lint json format", ...tsx("scripts/format-json.ts", "--check"), cache: cached("scripts/format-json.ts") },
  { label: "realizer tables", ...tsx("scripts/realizer-tables.ts", "--check"), cache: cached("scripts/realizer-tables.ts") },
  { label: "lint game", ...tsx("scripts/lint-game.ts"), cache: cached("scripts/lint-game.ts") },
  { label: "cheat sheet blocks", ...tsx("scripts/cheat-sheet-blocks.ts"), cache: cached("scripts/cheat-sheet-blocks.ts") },
  { label: "page readers", ...tsx("scripts/page-readers.ts"), cache: cached("scripts/page-readers.ts") },
  { label: "agent rules", ...tsx(".runner/node_modules/story-runner/src/agent-rules.ts"), cache: cached(".runner/node_modules/story-runner/src/agent-rules.ts") },
  { label: "runner setup", ...tsx(".runner/node_modules/story-runner/src/setup.ts", "--check"), cache: cached(".runner/node_modules/story-runner/src/setup.ts") },
  // The grammar rows' witnesses and cites, their generated blocks on the pages (check mode: fails when stale), and the
  // judged pages' absolutes (fails on a sentence with no verdict); first, the agent rulings ledger (fails on a
  // malformed line or an unknown target).
  { label: "grammar rows", ...tsx("scripts/grammar-rows.ts", "--rulings", "--check", "--render", "--prose"), seeds: true, cache: cached("scripts/grammar-rows.ts") },
  // The generated list of grammar-exceptions.md from the rows' exception fields (check mode: fails when stale).
  { label: "grammar exceptions", ...tsx("scripts/grammar-exceptions.ts", "--check"), cache: cached("scripts/grammar-exceptions.ts") },
  // The generated blocks of unassigned-reserved.md from the reservation rows (check mode: fails when stale).
  { label: "unassigned rows", ...tsx("scripts/unassigned-rows.ts", "--check"), cache: cached("scripts/unassigned-rows.ts") },
  // The claims' words (docs/meta/grammar-tables.md#claims): it reads no page, and keeps each claim's last pass itself.
  { label: "claims", ...tsx("scripts/claims.ts"), cache: cached("scripts/claims.ts", { caches: ["tmp/cache/claims.json"], shared: CLAIMS_SHARED, pages: "none" }) },
  // The claims the solver answers, which take minutes when the solver changed: only a full build and verify --since run it.
  // `test` waits for it, so it tries its claims in parts beside each other, more parts for more claims (SPLIT,
  // scripts/lib/claims-shard.ts, with their times), none longer than `docs:publish`.
  { label: "claims for the solver", ...tsx("scripts/claims.ts", "--solver"), cache: cached("scripts/claims.ts", { caches: ["tmp/cache/claims-solver.json"], shared: CLAIMS_SHARED, pages: "none" }) },
  { label: "lint ageben", ...tsx("scripts/lint-ageben-docs.ts"), seeds: true, cache: cached("scripts/lint-ageben-docs.ts", { caches: ["tmp/cache/lint-ageben-pages.json"] }) },
  // The word test (docs/meta/solver.md#word-test): fails on a word whose loss or swap the solver does not notice and no
  // list covers. Its inputs are the pages' examples, the parser and rows, the translator and the two lists, so an edit to
  // prose does not run it. Only a full build and verify --since run it. Its processes, each with a parser of its own, hold
  // over 1 GB each, so the job waits for the example lint, when most of the short jobs have ended, and takes three: a build
  // with nothing kept holds the most while it runs, 16.8 to 17.0 GB (2026-12-27) of the 18.7 at which the memory guard
  // stops it, and it ends long before the site build and the claims do (73 against 167 s).
  { label: "word test", ...tsx("scripts/word-test.ts", "--jobs", "3"), after: "lint ageben", cache: cached("scripts/word-test.ts", { pages: "examples" }) },
  { label: "eslint", command: "eslint", args: ["--cache", "--cache-location", tmpRel("cache", "eslint"), "docs/grammar/.vitepress/components", "scripts", "src"], cache: { own: "eslint --cache" } },
  // scripts/lib/site-data.ts makes the loaders' data in tmp/out/site-data/, which VitePress then reads: an output of the
  // job, so no input. VitePress builds dist/grammar/, then the publish extras; .venv/bin/python packages the flashcard
  // decks from the pack JSON Node has just written, so it reads only its script and the genanki pin besides. Of its
  // processes only site-data.ts starts from the lookahead cache, so the job can't take `seeds` and names the file itself.
  {
    label: "docs:publish",
    command: "npm",
    args: ["run", "-s", "docs:publish"],
    cache: cached("scripts/publish-docs-extras.mjs", { outputs: ["dist/grammar/", `${tmpRel("out", "site-data")}/`], caches: [LOOKAHEAD_FILE], spawns: { ".venv/bin/python": ["scripts/flashcards-package.py", "requirements-publish.txt"] } }),
  },
  // .venv/bin/python packages the decks and runs the Anki import check: its scripts and the anki and genanki pins.
  {
    label: "flashcards",
    ...tsx("scripts/flashcards.ts"),
    seeds: true,
    cache: cached("scripts/flashcards.ts", {
      outputs: ["tmp/out/flashcards/"],
      spawns: { ".venv/bin/python": ["scripts/flashcards-package.py", "scripts/flashcards-check.py", "requirements.txt", "requirements-publish.txt"] },
    }),
  },
];

/** `npm run verify -- --changed` runs each of these too, unless `NOT_SCOPED` (scripts/lib/changed-scope.ts) names it with a reason. */
export const BUILD_JOBS: readonly BuildJob[] = TABLE.map(seededJob);
