/**
 * The engines' safety net: records what the parser, the reader and the solver give for a fixed set of
 * sentences, and compares a later run with the record.
 *
 *   npm run engine-diff -- --save [--reuse] [--only parse,sub,read,solve,realize] [--jobs N]
 *   npm run engine-diff -- --diff [--save] [--only parse,sub,read,solve,realize] [--jobs N]
 *
 * The sentences: every doc example (`exampleBlocks` over the Markdown under docs/grammar/, `SELF` filled,
 * deduplicated by text), and every same-letter substitution by the method of `pairings-probe.md`
 * (in the run state of `checkable-section-rules`, under `RUN_STATE_DIR` of plan-paths.ts), over the accepted doc examples and the sentence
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
 * `--save` writes tmp/state/engine-diff.json (with `--only`, only those kinds are replaced). `--diff`
 * runs the same, prints a count per kind of difference with five examples each, and writes the full
 * list to tmp/logs/engine-diff.txt. On an unchanged tree `--diff` shows zero differences; it exits 1
 * on any difference.
 *
 * The record names the HEAD it ran on (`head`) and whether the tree had no tracked change (`clean`).
 * `--save --reuse` keeps the record without running when it ran clean, the tree is clean now, and either
 * it ran on HEAD or every path changed from its `head` to HEAD lies under `PLAN_ONLY_PATHS` of
 * engine-diff-record.ts (the plans, the backlog, tmp/), which the engines never read; a reuse across
 * commits rewrites the record's `head` to HEAD. Otherwise it saves as `--save` does. `--diff --save` writes the record from the same run after
 * a zero diff, and nothing on any difference.
 *
 * Inside a unit worktree, where workers never commit, `--diff` refuses (exit 2) a record that names no
 * `head` or one other than the fork commit (`tmp/state/unit-fork.json`, else HEAD): it is a stale copy.
 * Outside, it runs, and its last line says how far the record's `head` is behind HEAD.
 *
 * `--jobs N` splits `sub`, `solve` and `realize` over N child processes (scripts/lib/engine-diff-shard.ts): the
 * parent parses, builds the substitution list, reads, builds the round-trip corpora, and deals each kind's sentences round robin;
 * the values come back in serial order, so the record and the diff do not change. The default is 6,
 * and 2 during a wave or inside a unit worktree; `--jobs 1` runs in one process.
 *
 * A run of the engines (not a reuse, nor a refusal) is a heavy run (scripts/lib/heavy-lock.mjs): it takes
 * its checkout's lock, shared with a unit worktree's owner, and a heavy-build slot, so it waits for a build
 * or a full `npm test` anywhere in the clone, and they wait for it.
 */
import { mkdirSync, readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { pathToFileURL } from "node:url";

import { spawnSync } from "node:child_process";

import { loadClosedWords } from "../src/closed-words.js";
import { collectExamples } from "../src/find/examples.js";
import { flattenWords } from "../src/find/query.js";
import { formatReadings } from "../src/interpret/cli.js";
import type { ProbeCase } from "../src/interpret/probe.js";
import { readText } from "../src/interpret/read.js";
import type { Reading } from "../src/interpret/types.js";
import { fillSelf } from "../src/learner-name.js";
import { exampleBlocks } from "../src/lint/free-english.js";
import { loadDefaultTables } from "../src/parse/index.js";
import type { ClassifyTables } from "../src/parse/classify.js";
import { parseWord } from "../src/parse/word.js";
import type { MeaningReading } from "../src/realize/meaning.js";
import { corpus, isPhrase } from "../src/round-trip/corpus.js";
import { variantCorpus } from "../src/round-trip/variants.js";
import { TMP_ROOT, tmpPath } from "../src/tmp-paths.js";
import {
  diffRecords,
  differenceLine,
  fromSaved,
  parseJobs,
  parseOnly,
  recordProvenance,
  reusable,
  sentenceKey,
  substitutions,
  summarize,
  textValue,
  toSaved,
  type EngineRecords,
  type RecordKind,
  type RecordOrigin,
  type SavedRecords,
  type TreeState,
} from "./lib/engine-diff-record.js";
import { parseOne, realizeOne, solveValue, startShards, type Parsed, type RealizeItem, type Shards } from "./lib/engine-diff-shard.js";
import { holdHeavyLock } from "./lib/heavy-lock.mjs";
import { inUnitWorktree, waveActive } from "./lib/wave-active.js";

const DOCS = join(dirname(TMP_ROOT), "docs", "grammar");
const SAVED = tmpPath("state", "engine-diff.json");
const FORK = tmpPath("state", "unit-fork.json");
const LOG = tmpPath("logs", "engine-diff.txt");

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

/** Substitute groups: the letter `parseWord` gives each closed word and overlay spelling (`-` for none). */
function substituteGroups(tables: ClassifyTables): Map<string, string[]> {
  const groups = new Map<string, Set<string>>();
  const add = (group: string, form: string): void => {
    groups.set(group, (groups.get(group) ?? new Set()).add(form));
  };
  const letterOf = (form: string): string | undefined => {
    try {
      return parseWord(form).pos ?? "-";
    } catch {
      return undefined;
    }
  };
  for (const row of loadClosedWords()) {
    const letter = letterOf(row.form);
    if (letter) add(letter, row.form);
  }
  for (const row of tables.overlays.values()) {
    if (row.pos === "cite") continue;
    const form = row.pos + row.senseForm;
    const letter = letterOf(form);
    if (letter && letter !== "-") add(letter, form);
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
  readings.length > 0 && readings.every((r) => r.frames.some((f) => f.family === "force" && f.values.ask !== undefined));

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

async function runWith(kinds: readonly RecordKind[], examples: string[], shards: Shards | undefined, realizeTexts: (tables: ClassifyTables) => RealizeText[]): Promise<Run> {
  const tables = loadDefaultTables();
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
    const items: RealizeItem[] = texts.map((t) => ({ meanings: t.meanings, phrase: isPhrase(t.ageben) }));
    const values = shards ? await shards.realize(items) : items.map((item) => realizeOne(item, tables));
    texts.forEach((t, i) => put("realize", t.ageben, values[i]!));
  });
  return { records, texts, seconds, counts };
}

function readSaved(): SavedRecords | undefined {
  return existsSync(SAVED) ? (JSON.parse(readFileSync(SAVED, "utf8")) as SavedRecords) : undefined;
}

const ROOT = dirname(TMP_ROOT);
const shown = (path: string): string => relative(ROOT, path);

/** HEAD's sha and whether the tree has no tracked change; an empty head outside git. */
function treeState(): TreeState {
  const head = spawnSync("git", ["rev-parse", "HEAD"], { cwd: ROOT, encoding: "utf8" });
  const status = spawnSync("git", ["status", "--porcelain", "--untracked-files=no"], { cwd: ROOT, encoding: "utf8" });
  return { head: head.status === 0 ? head.stdout.trim() : "", clean: status.status === 0 && status.stdout.trim() === "" };
}

/**
 * For `--save --reuse` against a record from another commit: the commits from `from` to HEAD and the
 * paths changed between them (`--no-renames`, so a file moved out of an engine folder lists its old
 * path too); null when `from` is not an ancestor of HEAD.
 */
function sinceRecord(from: string): NonNullable<TreeState["sinceRecord"]> | null {
  const git = (args: string[]) => spawnSync("git", args, { cwd: ROOT, encoding: "utf8" });
  if (git(["merge-base", "--is-ancestor", from, "HEAD"]).status !== 0) return null;
  const count = git(["rev-list", "--count", `${from}..HEAD`]);
  const diff = git(["diff", "--name-only", "--no-renames", from, "HEAD"]);
  if (count.status !== 0 || diff.status !== 0) return null;
  const paths = diff.stdout.split("\n").filter((line) => line !== "");
  return { from, commits: Number(count.stdout.trim()), paths };
}

/** The commit this unit worktree forked from (`unit-fork.json`, which `unit-worktree add` writes); HEAD when it is missing. */
function forkCommit(head: string): string {
  if (!existsSync(FORK)) return head;
  const fork = (JSON.parse(readFileSync(FORK, "utf8")) as { head?: unknown }).head;
  return typeof fork === "string" && fork ? fork : head;
}

/** What `--diff` needs to judge its record: the fork inside a unit worktree; outside, HEAD and the commits since the record. */
function recordOrigin(saved: SavedRecords, head: string): RecordOrigin {
  const recordHead = saved.head || undefined;
  if (inUnitWorktree(ROOT)) return { recordHead, base: forkCommit(head), inWorktree: true };
  const origin: RecordOrigin = { recordHead, base: head, inWorktree: false };
  if (!recordHead || recordHead === head) return origin;
  const git = (args: string[]) => spawnSync("git", args, { cwd: ROOT, encoding: "utf8" });
  if (git(["merge-base", "--is-ancestor", recordHead, "HEAD"]).status !== 0) return { ...origin, since: null };
  const count = (paths: string[]): number => Number(git(["rev-list", "--count", `${recordHead}..HEAD`, ...paths]).stdout.trim());
  return { ...origin, since: { behind: count([]), touching: count(["--", "docs/grammar", "src", "data"]) } };
}

/** The default job count: 6, and 2 during a wave or inside a unit worktree, where other runs share the machine. */
function defaultJobs(): number {
  return waveActive(ROOT) || inUnitWorktree(ROOT) ? 2 : 6;
}

function timingLine(run: Run, jobs: number): string {
  const kinds = (Object.keys(run.seconds) as RecordKind[]).map((k) => `${k} ${run.counts[k]} in ${run.seconds[k]!.toFixed(1)} s`).join(", ");
  return `${jobs} job${jobs === 1 ? "" : "s"}; ${kinds}`;
}

function writeSaved(run: Run, base: SavedRecords | undefined, tree: TreeState): void {
  mkdirSync(dirname(SAVED), { recursive: true });
  writeFileSync(SAVED, JSON.stringify(toSaved(run.records, base, tree.head ? tree : undefined)) + "\n");
}

const USAGE = "Usage: npm run engine-diff -- --save [--reuse] | --diff [--save] [--only parse,sub,read,solve,realize] [--jobs N]";

/** A flag's value, as `--flag value` or `--flag=value`. */
function flagValue(args: string[], flag: string): string | undefined {
  const at = args.findIndex((a) => a === flag || a.startsWith(`${flag}=`));
  return at < 0 ? undefined : args[at]!.includes("=") ? args[at]!.split("=")[1] : args[at + 1];
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const save = args.includes("--save");
  const diff = args.includes("--diff");
  const reuse = args.includes("--reuse");
  if ((!save && !diff) || (reuse && (!save || diff))) {
    console.error(USAGE);
    process.exit(2);
  }
  const kinds = parseOnly(flagValue(args, "--only"));
  const jobs = parseJobs(flagValue(args, "--jobs"), defaultJobs());
  const tree = treeState();
  const saved = readSaved();
  if (reuse && saved?.head && tree.head && saved.head !== tree.head && saved.clean === true && tree.clean) {
    tree.sinceRecord = sinceRecord(saved.head);
  }
  if (reuse && reusable(saved, tree, kinds)) {
    if (saved!.head === tree.head) {
      console.log(`engine-diff: record reused (${tree.head})`);
      return;
    }
    const commits = tree.sinceRecord!.commits;
    writeFileSync(SAVED, JSON.stringify({ ...saved!, head: tree.head, clean: true }) + "\n");
    console.log(`engine-diff: record reused (${saved!.head}, ${commits} plan-only commit${commits === 1 ? "" : "s"} since)`);
    return;
  }
  if (diff) {
    if (!saved) {
      console.error(`engine-diff: no saved run at ${shown(SAVED)}; run --save first`);
      process.exit(2);
    }
    const missing = kinds.filter((k) => !saved.kinds[k]);
    if (missing.length) {
      console.error(`engine-diff: the saved run has no ${missing.join(", ")}; run --save --only ${missing.join(",")} first`);
      process.exit(2);
    }
  }
  const provenance = diff ? recordProvenance(recordOrigin(saved!, tree.head)) : { line: null };
  if ("refuse" in provenance) {
    console.error(provenance.refuse);
    process.exit(2);
  }
  // A run of the engines is a heavy run: it re-runs this script under the checkout lock and a heavy-build slot.
  await holdHeavyLock(ROOT);
  const start = performance.now();
  const run = await runEngines(kinds, docExamples(), jobs);
  const total = ((performance.now() - start) / 1000).toFixed(1);
  if (!diff) {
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
    if (provenance.line) console.log(provenance.line);
    process.exit(1);
  }
  if (save) {
    writeSaved(run, saved, tree);
    console.log(`engine-diff: saved ${shown(SAVED)}`);
  }
  if (provenance.line) console.log(provenance.line);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) await main();
