/**
 * The engines' safety net: records what the parser, the reader and the solver give for a fixed set of
 * sentences, and compares a later run with the record.
 *
 * The sentences: every doc example (`exampleBlocks` over the Markdown under docs/grammar/, `SELF` filled,
 * deduplicated by text), and every same-letter substitution over the accepted doc examples and the sentence
 * and phrase spans (`collectExamples`) of the stage pages: at each word whose chunk is its raw form,
 * each closed word and each overlay spelling (`pos + senseForm`, `cite` rows left out) of the same
 * letter (`parseWord`; closed words with no letter form their own group) replaces it.
 *
 * Kinds: `parse` (doc examples) and `sub` (substitutions) record accept with the morph gloss, or reject
 * with the rejection id (`ConstructionError.rejection`, else the error's class); `read` records the
 * reading text `npm run reading` prints; `solve` records the solver's verdict: a question example asked
 * on an empty log (follows, or fill for a fill question), any other example as a one-turn log's
 * clashes, as `npm run reading -- probe` prints them; `realize` records each text of the round-trip corpus
 * (`corpus`, src/round-trip/corpus.ts) and of the variant corpus (`variantCorpus`, src/round-trip/variants.ts)
 * realized as the round trip realizes it: the realized spelling and gloss, or the first gap's kind and key. Long
 * values are hashed.
 *
 * The record names the HEAD it ran on (`head`), whether the tree had no tracked change outside
 * `PLAN_ONLY_PATHS` of engine-diff-record.ts (the plans, the backlog, docs/meta/, .claude/, tmp/, TODO.md), which the engines never read
 * (`clean`), and HEAD's engine-inputs key (`inputs`, `inputsKey` called with `PLAN_ONLY_PATHS`: a hash of
 * HEAD's tree without those paths; `verify` calls the same function with its own list). Each save of a clean
 * tree also files a copy under its key in the clone's shared store, `engine-diff/` in the common git directory
 * (scripts/lib/shared-store.ts), which keeps the newest `ENGINE_DIFF_STORE.keep`.
 *
 * The start save of a story is usually not run here but by `npm run verify -- --baseline --reuse --snapshot
 * --harness` (scripts/lib/verify-snapshot.ts): it reuses a record for the commit the snapshot built, or runs
 * `--save` in a throwaway worktree of that commit, under this checkout's harness lock, heavy lock and slot, and
 * writes the record to this checkout's tmp/state/engine-diff.json with that commit as `head` and `clean` true,
 * and the run's line to its tmp/state/engine-diff-run.json, so `--wait` here waits for it and prints it.
 *
 * `--diff` settles on a base commit and finds or computes its record itself (scripts/lib/engine-diff-base.ts): in a
 * unit worktree the commit it forked from, else the commit of the record the checkout holds, else the fork from
 * `main`, or the commit `--base` names. A record held in the checkout (in a unit with none of its own, its parent's,
 * read after the parent's heavy lock frees, since the phase's start save may still be writing it) serves when it ran
 * on that commit or on its engine-inputs key; else the shared store's for the key; else `--diff` computes it, holding
 * the store's compute lock, by re-running this script as a compute's child (SNAPSHOT_NEEDS_ENV set), which saves in a
 * snapshot of the base commit (`snapshotBaseline`). It settles once, under the harness lock and before the heavy
 * lock; the re-runs under the heavy lock read the settled base from BASE_ENV, and the diff's last line names it.
 * `--save` in a unit with no record of its own reads the parent's under the heavy lock, as its base for `--only`.
 *
 * A run of the engines (not a reuse, nor a refusal) is a heavy run (.runner/node_modules/story-runner/src/lib/heavy-lock.mjs): it takes
 * its checkout's lock, shared with a unit worktree's owner, and a heavy-build slot, so it waits for a build
 * or a full `npm test` anywhere in the clone, and they wait for it. Before the heavy lock it takes this
 * checkout's harness lock `engine-diff` (holdHarnessLock) and, once it runs, records itself in
 * tmp/state/engine-diff-run.json (ENGINE_DIFF_RUN_PATH overrides it): its args and start, and on exit its
 * code and the last line it printed.
 */
import { mkdirSync, readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { pathToFileURL } from "node:url";

import { spawnSync } from "node:child_process";

import { loadClosedWords } from "../src/closed-words.js";
import { defineCli } from "../src/define-cli.mjs";
import { collectExamples } from "../src/find/examples.js";
import { flattenWords } from "../src/find/query.js";
import { formatReadings } from "../src/interpret/cli.js";
import type { ProbeCase } from "../src/interpret/probe.js";
import { readText } from "../src/interpret/read.js";
import type { Reading } from "../src/interpret/types.js";
import { fillSelf } from "../src/learner-name.js";
import { exampleBlocks } from "../src/lint/free-english.js";
import { loadDefaultTables } from "../src/parse/default-tables.js";
import type { ClassifyTables } from "../src/parse/classify.js";
import type { MorphWord } from "../src/parse/types.js";
import { isParseRejection } from "../src/parse/try-parse.js";
import { parseWord } from "../src/forms/word.js";
import type { MeaningReading } from "../src/realize/meaning.js";
import { corpus, isPhrase } from "../src/round-trip/corpus.js";
import { variantCorpus } from "../src/round-trip/variants.js";
import { TMP_ROOT, tmpPath } from "../src/tmp-paths.js";
import {
  diffRecords,
  differenceLine,
  fromSaved,
  parseJobs,
  PLAN_ONLY_PATHS,
  planOnly,
  parseOnly,
  reusable,
  sentenceKey,
  substitutions,
  summarize,
  textValue,
  toSaved,
  unitRecord,
  type EngineRecords,
  type RecordKind,
  type SavedRecords,
  type TreeState,
} from "./lib/engine-diff-record.js";
import { parseOne, realizeItemOf, realizeOne, solveValue, startShards, type Parsed, type RealizeItem, type Shards } from "./lib/engine-diff-shard.js";
import { git, gitRaw, type GitRun } from "./lib/git-run.js";
import { changedPaths, statusEntries } from "./lib/git-status.js";
import { BASE_ENV, baseLine, BaseComputeError, behindHead, chooseBase, computeBase, heldCommitServes } from "./lib/engine-diff-base.js";
import { ENGINE_DIFF_STORE, fileSharedRecord, LOCK_NAME, readSharedRecord, sharedStoreDir, treeInputsKey, underFlock } from "./lib/shared-store.js";
import { guardJob, heavyLockPath, holdHarnessLock, holdHeavyLock, logParentWait, recordHarnessRun, waitHarnessRun } from "../.runner/node_modules/story-runner/src/exports/locks.ts";
import { NotBuildableError, unbuildableLine } from "./lib/design-search/build.js";
import { readCandidate, treeDesign } from "./lib/design-search/cost.js";
import { checkBeforeBuild, failures, judgeCandidate, oracleLines } from "./lib/design-search/oracle.js";
import { formsCorpus } from "../src/forms/corpus.js";
import { drillContext } from "../src/forms/drill.js";
import { engineStartCommit, snapshotBaseline, SNAPSHOT_NEEDS_ENV } from "./lib/verify-snapshot.js";
import { inUnitWorktree, waveActive } from "../.runner/node_modules/story-runner/src/exports/worktrees.ts";

const DOCS = join(dirname(TMP_ROOT), "docs", "grammar");
const SAVED = tmpPath("state", "engine-diff.json");
const FORK = tmpPath("state", "unit-fork.json");
const LOG = tmpPath("logs", "engine-diff.txt");
/** The last run of the engines: its args and start, and once it ends its exit code and last printed line. */
const RUN_FILE = process.env["ENGINE_DIFF_RUN_PATH"] || tmpPath("state", "engine-diff-run.json");

/** Every Markdown file under docs/grammar/, sorted. */
function grammarPages(dir = DOCS): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...grammarPages(path));
    else if (entry.name.endsWith(".md")) out.push(path);
  }
  return out.sort();
}

/** The doc examples: each example block's Ageben, `SELF` filled, deduplicated, in page order. */
export function docExamples(pages = grammarPages()): string[] {
  const out = new Set<string>();
  for (const page of pages) {
    for (const block of exampleBlocks(readFileSync(page, "utf8"))) {
      const text = fillSelf(block.ageben).trim();
      if (text) out.add(text);
    }
  }
  return [...out];
}

/** The method's substitution bases: sentence and phrase spans on the stage pages, deduplicated, in page order. */
export function stageSpans(tables: ClassifyTables, pages = grammarPages()): string[] {
  const out = new Set<string>();
  for (const page of pages) {
    if (!/^(beginner|intermediate|advanced)[/\\]/.test(relative(DOCS, page))) continue;
    for (const example of collectExamples(readFileSync(page, "utf8"), tables)) {
      if (example.cls !== "word") out.add(example.text.trim());
    }
  }
  return [...out];
}

/**
 * The substitution letter of a closed word or overlay spelling: its `parseWord` letter, `-` for none. These
 * forms come from the closed-word and overlay tables, so each must parse: a rejection throws naming the form.
 */
export function substituteLetter(form: string, parse: (input: string) => MorphWord = parseWord): string {
  try {
    return parse(form).pos ?? "-";
  } catch (error) {
    if (isParseRejection(error)) throw new Error(`engine-diff: the table form ${form} does not parse: ${error.message.split("\n")[0]}`);
    throw error;
  }
}

/** Substitute groups: the letter `parseWord` gives each closed word and overlay spelling (`-` for none). */
function substituteGroups(tables: ClassifyTables): Map<string, string[]> {
  const groups = new Map<string, Set<string>>();
  const add = (group: string, form: string): void => {
    groups.set(group, (groups.get(group) ?? new Set()).add(form));
  };
  for (const row of loadClosedWords()) {
    add(substituteLetter(row.form), row.form);
  }
  for (const row of tables.overlays.values()) {
    if (row.pos === "cite") continue;
    const form = row.pos + row.senseForm;
    const letter = substituteLetter(form);
    if (letter !== "-") add(letter, form);
  }
  return new Map([...groups].map(([k, v]) => [k, [...v].sort()]));
}

/** The positions of an accepted example open to substitution: a word whose chunk is its raw form, with its group. */
function substitutionPositions(result: unknown, chunks: string[], closed: Set<string>): { at: number; group: string }[] {
  const out: { at: number; group: string }[] = [];
  for (const found of flattenWords(result, chunks)) {
    const raw = found.word.raw;
    if (found.position < 0 || chunks[found.position] !== raw) continue;
    const group = found.word.pos ?? (closed.has(raw) ? "-" : undefined);
    if (group) out.push({ at: found.position, group });
  }
  return out;
}

type Run = { records: EngineRecords; texts: Map<string, string>; seconds: Partial<Record<RecordKind, number>>; counts: Partial<Record<RecordKind, number>> };

const isQuestion = (readings: Reading[]): boolean =>
  readings.length > 0 && readings.every((r) => r.frames.some((f) => f.family === "force" && f.values["ask"] !== undefined));

/** A text the `realize` kind realizes, with its projected readings. */
export type RealizeText = { ageben: string; meanings: MeaningReading[] };

/** The `realize` texts: the round-trip corpus, then the variant corpus, each text once. */
export function roundTripTexts(tables: ClassifyTables): RealizeText[] {
  const out = new Map<string, RealizeText>();
  for (const entry of [...corpus(tables).entries, ...variantCorpus(tables)]) if (!out.has(entry.ageben)) out.set(entry.ageben, entry);
  return [...out.values()];
}

/**
 * Runs the engines over the sentences for `kinds`; with `jobs` over 1, `sub`, `solve` and `realize` run in that many
 * child processes. `realizeTexts` gives the `realize` kind's texts.
 */
export async function runEngines(kinds: readonly RecordKind[], examples = docExamples(), jobs = 1, realizeTexts = roundTripTexts): Promise<Run> {
  const shards: Shards | undefined = jobs > 1 && (["sub", "solve", "realize"] as const).some((k) => kinds.includes(k)) ? startShards(jobs) : undefined;
  try {
    return await runWith(kinds, examples, shards, realizeTexts);
  } finally {
    shards?.close();
  }
}

/**
 * The record of a run in this process under `tables` (`engine-diff --forms`, scripts/lib/design-search/oracle.ts): the
 * same values as a save, for the sentences given; `subs` gives the `sub` sentences instead of the substitutions of
 * `examples`, so a candidate's run records the base's own substitutions respelled.
 */
export function recordUnder(tables: ClassifyTables, kinds: readonly RecordKind[], examples: string[], realizeTexts: (tables: ClassifyTables) => RealizeText[], subs?: readonly string[]): Promise<Run> {
  return runWith(kinds, examples, undefined, realizeTexts, tables, subs);
}

async function runWith(
  kinds: readonly RecordKind[],
  examples: string[],
  shards: Shards | undefined,
  realizeTexts: (tables: ClassifyTables) => RealizeText[],
  tables: ClassifyTables = loadDefaultTables(),
  given?: readonly string[],
): Promise<Run> {
  const texts = new Map<string, string>();
  const records: EngineRecords = {};
  const seconds: Run["seconds"] = {};
  const counts: Run["counts"] = {};
  const put = (kind: RecordKind, text: string, value: string): void => {
    const key = sentenceKey(text);
    texts.set(key, text);
    (records[kind] ??= new Map()).set(key, value);
  };
  const timed = async (kind: RecordKind, body: () => void | Promise<void>): Promise<void> => {
    if (!kinds.includes(kind)) return;
    const start = performance.now();
    records[kind] = new Map();
    await body();
    seconds[kind] = (performance.now() - start) / 1000;
    counts[kind] = records[kind]!.size;
  };
  const parsed = new Map<string, Parsed>();
  await timed("parse", () => {
    for (const text of examples) {
      const p = parseOne(text, tables);
      parsed.set(text, p);
      put("parse", text, p.value);
    }
  });
  await timed("sub", async () => {
    if (given) {
      for (const sentence of given) put("sub", sentence, parseOne(sentence, tables).value);
      return;
    }
    const groups = substituteGroups(tables);
    const closed = new Set(loadClosedWords().map((r) => r.form));
    const seen = new Set(examples);
    const bases = [...new Set([...examples, ...stageSpans(tables)])];
    const list: string[] = [];
    for (const text of bases) {
      const base = parsed.get(text) ?? parseOne(text, tables);
      if (!base.result) continue;
      const chunks = text.split(/\s+/);
      for (const sentence of substitutions(chunks, substitutionPositions(base.result, chunks, closed), groups)) {
        if (seen.has(sentence)) continue;
        seen.add(sentence);
        list.push(sentence);
      }
    }
    const values = shards ? await shards.sub(list) : list.map((sentence) => parseOne(sentence, tables).value);
    list.forEach((sentence, i) => put("sub", sentence, values[i]!));
  });
  const readings = new Map<string, Reading[]>();
  const read = (text: string): Reading[] | Error => {
    try {
      const r = readings.get(text) ?? readText(text, tables);
      readings.set(text, r);
      return r;
      // fallback: the record keeps any reader error as the text's value (as parseOne and realizeOne do), so a new crash shows in the diff
    } catch (error) {
      return error instanceof Error ? error : new Error(String(error));
    }
  };
  await timed("read", () => {
    for (const text of examples) {
      const r = read(text);
      put("read", text, textValue(r instanceof Error ? { error: r.message.split("\n")[0]! } : { text: formatReadings(r).join("\n") }));
    }
  });
  await timed("solve", async () => {
    const asked: { text: string; probe: ProbeCase }[] = [];
    for (const text of examples) {
      const r = read(text);
      if (r instanceof Error) continue;
      const probe: ProbeCase = isQuestion(r)
        ? { label: "", line: 1, turns: [], questions: [{ text, job: "follows", line: 1 }] }
        : { label: "", line: 1, turns: [{ speaker: "speaker", at: 0, text, line: 1 }], questions: [] };
      asked.push({ text, probe });
    }
    const probes = asked.map((a) => a.probe);
    const values: string[] = [];
    if (shards) values.push(...(await shards.solve(probes)));
    else for (const probe of probes) values.push(await solveValue(probe, tables));
    asked.forEach((a, i) => put("solve", a.text, values[i]!));
  });
  await timed("realize", async () => {
    const texts = realizeTexts(tables);
    const items: RealizeItem[] = texts.map((t) => realizeItemOf(t.meanings, isPhrase(t.ageben)));
    const values = shards ? await shards.realize(items) : items.map((item) => realizeOne(item, tables));
    texts.forEach((t, i) => put("realize", t.ageben, values[i]!));
  });
  return { records, texts, seconds, counts };
}

/** The record at `path` (`unitRecord`: the checkout's own, or in a unit with none, its parent's), or undefined. */
function readSaved(path: string): SavedRecords | undefined {
  return existsSync(path) ? (JSON.parse(readFileSync(path, "utf8")) as SavedRecords) : undefined;
}

const ROOT = dirname(TMP_ROOT);
const shown = (path: string): string => relative(ROOT, path);

/**
 * HEAD's sha and whether the tree has no tracked change outside `PLAN_ONLY_PATHS` (a rename counts both its paths),
 * through `run`; an empty head outside git.
 */
export function gitTreeState(run: GitRun = gitRaw): { head: string; clean: boolean } {
  const head = run(ROOT, "rev-parse", "HEAD");
  if (!head.ok) return { head: "", clean: false };
  return { head: head.out.trim(), clean: planOnly(changedPaths(statusEntries(ROOT, run, "--untracked-files=no"))) };
}

/** `gitTreeState` and HEAD's engine-inputs key. */
function treeState(): TreeState {
  const inputs = treeInputsKey(ROOT, "HEAD", PLAN_ONLY_PATHS);
  return { ...gitTreeState(), ...(inputs ? { inputs } : {}) };
}

/** The shared store's record for an engine-inputs key, or undefined. */
function readShared(inputs: string): SavedRecords | undefined {
  return readSharedRecord<SavedRecords>(ROOT, ENGINE_DIFF_STORE, inputs);
}

/** Files a clean record that names its inputs in the clone's shared store (shared-store.ts), which keeps the newest ENGINE_DIFF_STORE.keep. */
function writeShared(record: SavedRecords): void {
  if (!record.head || record.clean !== true || !record.inputs) return;
  fileSharedRecord(ROOT, ENGINE_DIFF_STORE, record.inputs, record);
}

/** The commit this unit worktree forked from (`unit-fork.json`, which `unit-worktree add` writes); HEAD when it is missing. */
function forkCommit(head: string): string {
  if (!existsSync(FORK)) return head;
  const fork = (JSON.parse(readFileSync(FORK, "utf8")) as { head?: unknown }).head;
  return typeof fork === "string" && fork ? fork : head;
}

/** The commits from `recordHead` to HEAD, all and those touching the engine's inputs, through `run`; null when it is no ancestor of HEAD. */
export function commitsSince(recordHead: string, run: GitRun = git): { behind: number; touching: number } | null {
  if (!run(ROOT, "merge-base", "--is-ancestor", recordHead, "HEAD").ok) return null;
  const count = (paths: string[]): number => {
    const listed = run(ROOT, "rev-list", "--count", `${recordHead}..HEAD`, ...paths);
    // fallback: best-effort provenance; a count git cannot give reads 0, as an empty stdout always did.
    return listed.ok ? Number(listed.out) : 0;
  };
  return { behind: count([]), touching: count(["--", "docs/grammar", "src", "data"]) };
}

/** Whether this run holds the heavy lock already: the re-run under it, or a run a heavy run started. */
const underHeavyLock = (): boolean => Boolean(process.env["HEAVY_LOCK_HELD"] || process.env["HEAVY_CHECKOUT_HELD"]);

/**
 * Waits for a run holding the checkout lock exclusive (in a unit worktree, the parent's: its `engine-diff`
 * save, or a build): takes the lock shared and lets it go at once. Not `holdHeavyLock`'s shared hold, which
 * keeps the lock for the whole re-run: a full save after a failed reuse takes that lock exclusive, and would
 * wait on the shared hold it runs under. `lock` is the checkout's heavy lock (`heavyLockPath`). Without flock
 * or a lock it returns at once. A wait that blocked goes to the parent-wait log (`logParentWait`), so
 * `token-report --story` counts it; the early returns log nothing. `run` starts each flock, `now` reads the clock
 * and `log` writes the wait (a test passes fakes).
 */
export function waitForParentLock(lock: string | null, run: FlockRun = spawnSync, now: () => number = Date.now, log: (wait: ParentWait) => void = (wait) => logParentWait(ROOT, wait)): void {
  if (!lock) return;
  const asked = now();
  const free = run("flock", ["-s", "-n", "-E", "75", lock, "true"], { stdio: "ignore" });
  if (free.error || free.status !== 75) return;
  console.error(`waiting for a build or checks in the parent checkout to finish (${lock})`);
  run("flock", ["-s", lock, "true"], { stdio: "ignore" });
  log({ asked, started: now() });
}

/** A wait on the parent's lock: when it was asked for and when the lock came free, both epoch ms. */
export type ParentWait = { asked: number; started: number };

/** What waitForParentLock needs of `spawnSync`. */
export type FlockRun = (command: string, args: string[], options: { stdio: "ignore" }) => { error?: Error; status: number | null };

/** The default job count: 6, and 2 during a wave or inside a unit worktree, where other runs share the machine. */
function defaultJobs(): number {
  return waveActive(ROOT) || inUnitWorktree(ROOT) ? 2 : 6;
}

function timingLine(run: Run, jobs: number): string {
  const kinds = (Object.keys(run.seconds) as RecordKind[]).map((k) => `${k} ${run.counts[k]} in ${run.seconds[k]!.toFixed(1)} s`).join(", ");
  return `${jobs} job${jobs === 1 ? "" : "s"}; ${kinds}`;
}

function writeSaved(run: Run, base: SavedRecords | undefined, tree: TreeState): void {
  writeRecord(toSaved(run.records, base, tree.head ? tree : undefined));
}

/** Writes the checkout's record, and files it in the clone's shared store when it is clean and names its inputs. */
function writeRecord(record: SavedRecords): void {
  writeOwn(record);
  writeShared(record);
}

/** Writes the checkout's own record (tmp/state/engine-diff.json). */
function writeOwn(record: SavedRecords): void {
  mkdirSync(dirname(SAVED), { recursive: true });
  writeFileSync(SAVED, JSON.stringify(record) + "\n");
}

/** A `check` from a reader that throws on a bad value: accepted, else `wanted`. */
const checkWith =
  (read: (value: string) => unknown, wanted: string) =>
  (value: string): true | string => {
    try {
      read(value);
      return true;
      // fallback: user input that is reported: a flag value the reader rejects becomes defineCli's `wanted` message
    } catch {
      return wanted;
    }
  };

const cli = defineCli({
  summary:
    "The engines' safety net: records what the parser, the reader and the solver give for a fixed set of sentences\n" +
    "(the doc examples and their same-letter substitutions, the stage pages' spans, the round-trip corpora), and\n" +
    "compares a later run with the record. Kinds: parse, sub, read, solve, realize. Give --save, --diff, --forms or --wait.",
  flags: {
    save: {
      type: "boolean",
      help:
        "run the engines and write tmp/state/engine-diff.json (with --only, only those kinds are replaced); a save of a\n" +
        "clean tree also files a copy in the clone's shared store. With --diff, write the record from the same run after\n" +
        "a zero diff, and nothing on any difference. Every save writes the unit worktree's own file",
    },
    reuse: {
      type: "boolean",
      help:
        "with --save (not --diff): keep the record without running when it ran clean, the tree is clean now, and it ran on\n" +
        "HEAD or on the same engine-inputs key; else take the shared store's record for the key when there is one, from\n" +
        "any checkout or branch. A reuse from another commit rewrites the record's `head` to HEAD. Otherwise it saves as\n" +
        "--save does. In a unit worktree it first waits for the parent's lock to free, then keeps a record that is\n" +
        "reusable on the fork by writing it to the unit's own file",
    },
    diff: {
      type: "boolean",
      help:
        "run the engines, print a count per kind of difference with five examples each, and write the full list to\n" +
        "tmp/logs/engine-diff.txt; exit 1 on any difference (zero on an unchanged tree). It compares with the record of\n" +
        "a base commit: --base, else in a unit worktree its fork commit (tmp/state/unit-fork.json, else HEAD), else the\n" +
        "commit of the checkout's record when that is on the fork from main or after it (or the checkout is on main),\n" +
        "else the fork from main. It needs no save first: it takes the record the checkout holds (in a unit with none\n" +
        "of its own, the parent's, after the parent's heavy lock frees) when it ran\n" +
        "on that commit or on its engine-inputs key, else the clone's shared store's, else it computes the base once,\n" +
        "in a snapshot of the commit under the heavy slot, and files it in the store; another checkout computing the\n" +
        "same base meanwhile is waited for. Its last line names the base commit and where its record came from",
    },
    base: {
      type: "string",
      value: "REF",
      help: "with --diff: compare with the record of the commit REF names instead (found or computed as for any base)",
    },
    "base-only": {
      type: "boolean",
      help:
        "with --diff: find or compute the base's record, print the line naming it, and stop before running the engines, so\n" +
        "a later --diff here need not compute it",
    },
    only: {
      type: "string",
      value: "KINDS",
      check: checkWith(parseOnly, "kinds of parse, sub, read, solve, realize, comma-separated"),
      help: "run only the kinds named, comma-separated, of parse, sub, read, solve, realize (default: all five)",
    },
    jobs: {
      type: "string",
      value: "N",
      check: checkWith((value) => parseJobs(value, 1), "a positive whole number"),
      help:
        "split `sub`, `solve` and `realize` over N child processes (scripts/lib/engine-diff-shard.ts); the values come\n" +
        "back in serial order, so the record and the diff do not change. Default 6, and 2 during a wave or inside a\n" +
        "unit worktree; 1 runs in one process",
    },
    forms: {
      type: "string",
      value: "FILE",
      help:
        "judge the candidate in FILE (docs/meta/design-search.md#oracle): check it before any build, build it in this\n" +
        "process, respell each recorded sentence to its inventory, record the base and the candidate under their own\n" +
        "tables, and print a count per verdict (same, changed, lost, gained) with five examples of each failure, the\n" +
        "declared changes apart, then sweep its moved forms through the rows' witnesses; exit 1 unless it passes.\n" +
        "Runs in one process (no --jobs); --only limits the kinds",
    },
    budget: {
      type: "string",
      value: "SECONDS",
      check: checkWith(parseBudget, "a positive number of seconds"),
      help: "with --forms: the sweep's time budget (default 60); the sweep prints how much of it ran",
    },
    wait: {
      type: "boolean",
      help:
        "alone: take no heavy lock, block until a run holding the harness lock ends (at once when none does), print\n" +
        "`engine-diff exit <code> (<args>, ended <time>): <last line>` from the run file, and exit 0",
    },
  },
  exits: {
    0: "the record saved or reused, the diff found no difference, --base-only settled the base, or --wait ended",
    1: ["--diff found a difference", "--forms: the candidate breaks a check before the build, is not buildable, or fails"],
    2: ["a bad argument (a --base git cannot resolve included)", "--diff's base compute failed"],
  },
});

/** The commit `--base` names; a ref git cannot resolve is a bad argument (exit 2). */
function resolveBase(ref: string): string {
  const named = git(ROOT, "rev-parse", "--verify", "--quiet", `${ref}^{commit}`);
  if (!named.ok || !named.out) cli.refuse(`--base: git cannot resolve ${ref} to a commit`);
  return named.out;
}

/**
 * `--diff`'s base (scripts/lib/engine-diff-base.ts): its commit (the one `--base` named, else in a unit worktree its
 * fork, else the held record's commit when it is on the fork from main or after it, or the checkout is on `main`
 * (`heldCommitServes`), else the fork from main) and the record that serves it, found or computed and
 * written as this checkout's own unless it is that already; resolves to the commit and the line to print last. Exits
 * 2 when a compute fails.
 */
async function settleBase(named: { ref: string; sha: string } | undefined, kinds: RecordKind[], head: string): Promise<{ sha: string; line: string }> {
  const record = unitRecord(ROOT);
  // A parent's record may still be in the hands of a save there: wait for the parent's heavy lock to free first.
  if (record.parent && !underHeavyLock()) waitForParentLock(heavyLockPath(ROOT));
  const saved = readSaved(record.path);
  const heldServes = (held: string): boolean =>
    heldCommitServes({
      held,
      fork: engineStartCommit(ROOT, head),
      onMain: git(ROOT, "symbolic-ref", "--quiet", "--short", "HEAD").out === "main",
      isAncestor: (a, b) => git(ROOT, "merge-base", "--is-ancestor", a, b).ok,
    });
  const [sha, what] = named
    ? [named.sha, `--base ${named.ref}`]
    : inUnitWorktree(ROOT)
      ? [forkCommit(head), "this unit's fork"]
      : saved?.head && heldServes(saved.head)
        ? [saved.head, behindHead(saved.head === head ? "on HEAD" : commitsSince(saved.head))]
        : [engineStartCommit(ROOT, head), "the fork from main"];
  const store = sharedStoreDir(ROOT, ENGINE_DIFF_STORE);
  try {
    const choice = await chooseBase(sha, kinds, {
      held: { saved, parent: record.parent },
      key: () => treeInputsKey(ROOT, sha, PLAN_ONLY_PATHS),
      readStore: readShared,
      fileStore: (key, filed) => fileSharedRecord(ROOT, ENGINE_DIFF_STORE, key, filed),
      write: writeOwn,
      // No lock is taken under a heavy lock (heavy-lock.mjs's order): a run a heavy run started computes bare.
      locked: (body) => (underHeavyLock() ? body() : underFlock(store && join(store, LOCK_NAME), "engine-diff --diff", body)),
      compute: (commit) => computeBase(ROOT, commit),
    });
    return { sha, line: baseLine(sha, what, choice) };
  } catch (e) {
    if (!(e instanceof BaseComputeError)) throw e;
    console.error(e.message);
    process.exit(2);
  }
}

/** A sweep budget: a positive number of seconds; throws on any other. */
function parseBudget(value: string): number {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) throw new Error(`not a positive number of seconds: ${value}`);
  return n;
}

/**
 * `--forms FILE`: the oracle over the recorded sentences (scripts/lib/design-search/oracle.ts): the check before any
 * build, then the candidate built and judged in this process, the sweep for `budget` seconds. Resolves to the exit code.
 */
async function runForms(path: string, kinds: RecordKind[], budget: number): Promise<number> {
  const candidate = readCandidate(path);
  const design = treeDesign();
  const refused = await checkBeforeBuild(candidate, design);
  if (refused.length > 0) {
    console.log(`oracle: ${candidate.name}: refused before any build:`);
    for (const line of refused) console.log(`  ${line}`);
    return 1;
  }
  const ctx = drillContext(formsCorpus());
  const input = { kinds, examples: docExamples(), realize: roundTripTexts(ctx.tables).map((t) => t.ageben) };
  try {
    const report = await judgeCandidate(candidate, ctx, input, recordUnder, { design, budget });
    for (const line of oracleLines(report)) console.log(line);
    return failures(report).length > 0 ? 1 : 0;
  } catch (error) {
    if (!(error instanceof NotBuildableError)) throw error;
    console.log(`oracle: ${candidate.name}: refused before any build:`);
    for (const set of error.sets) console.log(`  ${unbuildableLine(set)}`);
    return 1;
  }
}

async function main(): Promise<void> {
  const { flags, given } = cli.parse(process.argv.slice(2));
  // A base compute's child (`computeBase`): the save alone, in a snapshot of the base commit, under the checkout lock and a slot.
  if (process.env[SNAPSHOT_NEEDS_ENV]) process.exit(await snapshotBaseline(ROOT, () => ({ build: false, save: false })));
  const { save, diff, reuse, wait } = flags;
  if (wait) {
    if (given.length > 1) cli.refuse("--wait takes no other flag");
    await waitHarnessRun(ROOT, "engine-diff", RUN_FILE);
    return;
  }
  if (flags.budget !== undefined && flags.forms === undefined) cli.refuse("--budget goes with --forms");
  if (flags.forms !== undefined) {
    if (save || diff || reuse || flags.base !== undefined || flags.jobs !== undefined) cli.refuse("--forms takes no --save, --diff, --reuse, --base or --jobs");
    guardJob("npm run engine-diff -- --forms");
    await holdHeavyLock(ROOT);
    process.exit(await runForms(flags.forms, parseOnly(flags.only), parseBudget(flags.budget ?? "60")));
  }
  if (!save && !diff) cli.refuse("give --save, --diff, --forms or --wait");
  if (reuse && (!save || diff)) cli.refuse("--reuse goes with --save, and not with --diff");
  if (flags.base !== undefined && !diff) cli.refuse("--base goes with --diff");
  if (flags["base-only"] && (!diff || save)) cli.refuse("--base-only goes with --diff, and not with --save");
  const named = flags.base === undefined ? undefined : { ref: flags.base, sha: resolveBase(flags.base) };
  const kinds = parseOnly(flags.only);
  const jobs = parseJobs(flags.jobs, defaultJobs());
  const tree = treeState();
  const record = unitRecord(ROOT);
  if (reuse) {
    // In a unit worktree with no record of its own, the record is the parent checkout's, which a save there may
    // still be writing: wait for that save first.
    if (record.parent && !underHeavyLock()) waitForParentLock(heavyLockPath(ROOT));
    const saved = readSaved(record.path);
    const local = reusable(saved, tree, kinds) ? saved : undefined;
    const shared = local || !tree.inputs ? undefined : readShared(tree.inputs);
    const found = local ?? (reusable(shared, tree, kinds) ? shared : undefined);
    if (found) {
      // Named for HEAD, with this tree's inputs key, and filed in the shared store when it is not there yet.
      writeRecord({ ...found, head: tree.head, clean: true, ...(tree.inputs ? { inputs: tree.inputs } : {}) });
      const where = !local ? " from the clone's shared store" : record.parent ? ` from ${record.path}` : "";
      const made = found.head === tree.head ? found.head : `${found.head!.slice(0, 8)}, engine inputs unchanged since`;
      console.log(`engine-diff: record reused${where} (${made})`);
      return;
    }
  }
  // A run of the engines holds the harness lock a `--wait` waits on, then is a heavy run: it re-runs this
  // script under the harness lock, the checkout lock and a heavy-build slot, and records itself in the run file.
  // The guard stops the run, and everything it started, if it runs away (.runner/node_modules/story-runner/src/lib/mem-guard.mjs).
  guardJob("npm run engine-diff");
  await holdHarnessLock(ROOT, "engine-diff");
  if (flags["base-only"]) {
    console.log((await settleBase(named, kinds, tree.head)).line);
    return;
  }
  // Under the harness lock and before the heavy lock, --diff settles on its base once (a compute there holds no
  // heavy lock while it waits); the re-runs under the heavy lock read it from BASE_ENV.
  if (diff && !process.env[BASE_ENV]) process.env[BASE_ENV] = JSON.stringify(await settleBase(named, kinds, tree.head));
  await holdHeavyLock(ROOT);
  // Under the heavy lock: --diff reads the record its base left as this checkout's own; --save in a unit with no
  // record of its own reads the parent's, which a save there has finished writing.
  const saved = readSaved(diff ? SAVED : record.path);
  const base = diff ? (JSON.parse(process.env[BASE_ENV]!) as { sha: string; line: string }) : undefined;
  if (base && !saved) throw new Error(`engine-diff: no record at ${shown(SAVED)} after the base ${base.sha.slice(0, 12)} was settled`);
  recordHarnessRun(RUN_FILE);
  const start = performance.now();
  const run = await runEngines(kinds, docExamples(), jobs);
  const total = ((performance.now() - start) / 1000).toFixed(1);
  if (!base) {
    writeSaved(run, saved, tree);
    console.log(`engine-diff: saved ${shown(SAVED)} (${timingLine(run, jobs)}; ${total} s in all)`);
    return;
  }
  const differences = diffRecords(fromSaved(saved!), run.records, run.texts);
  mkdirSync(dirname(LOG), { recursive: true });
  writeFileSync(LOG, differences.map(differenceLine).join("\n") + (differences.length ? "\n" : ""));
  for (const line of summarize(differences)) console.log(line);
  console.log(`engine-diff: ${timingLine(run, jobs)}; ${total} s in all; full list in ${shown(LOG)}`);
  if (differences.length) {
    if (save) console.log("engine-diff: not saved: the run differs from the record");
    console.log(base.line);
    process.exit(1);
  }
  if (save) {
    writeSaved(run, saved, tree);
    console.log(`engine-diff: saved ${shown(SAVED)}`);
  }
  console.log(base.line);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) await main();
