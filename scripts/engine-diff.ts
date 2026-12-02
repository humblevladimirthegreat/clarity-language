/**
 * The engines' safety net: records what the parser, the reader and the solver give for a fixed set of
 * sentences, and compares a later run with the record.
 *
 *   npm run engine-diff -- --save [--only parse,sub,read,solve]
 *   npm run engine-diff -- --diff [--only parse,sub,read,solve]
 *
 * The sentences: every doc example (`exampleBlocks` over the Markdown under docs/grammar/, `SELF` filled,
 * deduplicated by text), and every same-letter substitution by the method of `pairings-probe.md`
 * (in `docs/proposals/run-state/checkable-section-rules/`), over the accepted doc examples and the sentence
 * and phrase spans (`collectExamples`) of the stage pages: at each word whose chunk is its raw form,
 * each closed word and each overlay spelling (`pos + senseForm`, `cite` rows left out) of the same
 * letter (`parseWord`; closed words with no letter form their own group) replaces it.
 *
 * Kinds: `parse` (doc examples) and `sub` (substitutions) record accept with the morph gloss, or reject
 * with the rejection id (`ConstructionError.rejection`, else the error's class); `read` records the
 * reading text `npm run reading` prints; `solve` records the solver's verdict: a question example asked
 * on an empty log (follows, or fill for a fill question), any other example as a one-turn log's
 * clashes, as `npm run reading -- probe` prints them. Long values are hashed.
 *
 * `--save` writes tmp/state/engine-diff.json (with `--only`, only those kinds are replaced). `--diff`
 * runs the same, prints a count per kind of difference with five examples each, and writes the full
 * list to tmp/logs/engine-diff.txt. On an unchanged tree `--diff` shows zero differences; it exits 1
 * on any difference.
 */
import { mkdirSync, readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { pathToFileURL } from "node:url";

import { loadClosedWords } from "../src/closed-words.js";
import { collectExamples } from "../src/find/examples.js";
import { flattenWords } from "../src/find/query.js";
import { formatReadings } from "../src/interpret/cli.js";
import { formatProbe, runProbeCase, type ProbeCase } from "../src/interpret/probe.js";
import { readText } from "../src/interpret/read.js";
import type { Reading } from "../src/interpret/types.js";
import { fillSelf } from "../src/learner-name.js";
import { exampleBlocks } from "../src/lint/free-english.js";
import { ConstructionError } from "../src/parse/enforce.js";
import { loadDefaultTables, parseWithTables } from "../src/parse/index.js";
import type { ClassifyTables } from "../src/parse/classify.js";
import { morphGlossLine } from "../src/parse/morph-gloss.js";
import { parseWord } from "../src/parse/word.js";
import { TMP_ROOT, tmpPath } from "../src/tmp-paths.js";
import {
  diffRecords,
  differenceLine,
  fromSaved,
  parseOnly,
  parseValue,
  sentenceKey,
  substitutions,
  summarize,
  textValue,
  toSaved,
  type EngineRecords,
  type RecordKind,
  type SavedRecords,
} from "./lib/engine-diff-record.js";

const DOCS = join(dirname(TMP_ROOT), "docs", "grammar");
const SAVED = tmpPath("state", "engine-diff.json");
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

/** A throw's rejection id, or its class when it carries none. */
function rejectionOf(error: unknown): string {
  if (error instanceof ConstructionError) return error.rejection;
  return error instanceof Error ? error.name || "Error" : "error";
}

type Parsed = { value: string; result?: unknown };

function parseOne(text: string, tables: ClassifyTables): Parsed {
  let result: unknown;
  try {
    result = parseWithTables(text, tables);
  } catch (error) {
    return { value: parseValue({ rejection: rejectionOf(error) }) };
  }
  let gloss: string;
  try {
    gloss = morphGlossLine(text, tables, { strict: true });
  } catch (error) {
    gloss = `gloss error ${rejectionOf(error)}`;
  }
  return { value: parseValue({ gloss }), result };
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

/** Runs the engines over the sentences for `kinds`. */
export async function runEngines(kinds: readonly RecordKind[], examples = docExamples()): Promise<Run> {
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
  await timed("sub", () => {
    const groups = substituteGroups(tables);
    const closed = new Set(loadClosedWords().map((r) => r.form));
    const seen = new Set(examples);
    const bases = [...new Set([...examples, ...stageSpans(tables)])];
    for (const text of bases) {
      const base = parsed.get(text) ?? parseOne(text, tables);
      if (!base.result) continue;
      const chunks = text.split(/\s+/);
      for (const sentence of substitutions(chunks, substitutionPositions(base.result, chunks, closed), groups)) {
        if (seen.has(sentence)) continue;
        seen.add(sentence);
        put("sub", sentence, parseOne(sentence, tables).value);
      }
    }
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
    for (const text of examples) {
      const r = read(text);
      if (r instanceof Error) continue;
      const probe: ProbeCase = isQuestion(r)
        ? { label: "", line: 1, turns: [], questions: [{ text, job: "follows", line: 1 }] }
        : { label: "", line: 1, turns: [{ speaker: "speaker", at: 0, text, line: 1 }], questions: [] };
      const result = await runProbeCase(probe, tables, {});
      put("solve", text, textValue({ text: formatProbe(result, 0).slice(1).join("\n") }));
    }
  });
  return { records, texts, seconds, counts };
}

function readSaved(): SavedRecords | undefined {
  return existsSync(SAVED) ? (JSON.parse(readFileSync(SAVED, "utf8")) as SavedRecords) : undefined;
}

function timingLine(run: Run): string {
  return (Object.keys(run.seconds) as RecordKind[]).map((k) => `${k} ${run.counts[k]} in ${run.seconds[k]!.toFixed(1)} s`).join(", ");
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const save = args.includes("--save");
  const diff = args.includes("--diff");
  const onlyAt = args.findIndex((a) => a === "--only" || a.startsWith("--only="));
  const only = onlyAt < 0 ? undefined : args[onlyAt]!.includes("=") ? args[onlyAt]!.split("=")[1] : args[onlyAt + 1];
  if (save === diff) {
    console.error("Usage: npm run engine-diff -- --save | --diff [--only parse,sub,read,solve]");
    process.exit(2);
  }
  const kinds = parseOnly(only);
  const start = performance.now();
  const run = await runEngines(kinds);
  const total = ((performance.now() - start) / 1000).toFixed(1);
  if (save) {
    mkdirSync(dirname(SAVED), { recursive: true });
    writeFileSync(SAVED, JSON.stringify(toSaved(run.records, readSaved())) + "\n");
    console.log(`engine-diff: saved ${relative(dirname(TMP_ROOT), SAVED)} (${timingLine(run)}; ${total} s in all)`);
    return;
  }
  const saved = readSaved();
  if (!saved) {
    console.error(`engine-diff: no saved run at ${relative(dirname(TMP_ROOT), SAVED)}; run --save first`);
    process.exit(2);
  }
  const missing = kinds.filter((k) => !saved.kinds[k]);
  if (missing.length) {
    console.error(`engine-diff: the saved run has no ${missing.join(", ")}; run --save --only ${missing.join(",")} first`);
    process.exit(2);
  }
  const differences = diffRecords(fromSaved(saved), run.records, run.texts);
  mkdirSync(dirname(LOG), { recursive: true });
  writeFileSync(LOG, differences.map(differenceLine).join("\n") + (differences.length ? "\n" : ""));
  for (const line of summarize(differences)) console.log(line);
  console.log(`engine-diff: ${timingLine(run)}; ${total} s in all; full list in ${relative(dirname(TMP_ROOT), LOG)}`);
  if (differences.length) process.exit(1);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) await main();
