#!/usr/bin/env tsx
/**
 * The paid model eval of the English helper's quality loop ([english-helper-eval.md](../docs/meta/procedures/english-helper-eval.md#model-eval-paid)):
 * the model eval. For each sampled English → Ageben checkpoint item, build the helper's
 * LLM prompt with the item's own answers held out of the examples, have a small model write
 * the Ageben, check the draft for free (exact match with an accepted answer, parse, unknown
 * words, the verify checks), back-translate it with the Ageben → English prompt, and have a
 * stronger model judge the draft against the item's English. Each miss is read against the free
 * metrics: was the sentence self-contained, and was each reference word the draft did not use
 * in the prompt (word), shown as a pattern, or missing (coverage.ts)?
 *
 * Shortcuts: a draft equal to an accepted answer is right with no further call, and a draft
 * that does not parse is wrong with no further call. Calls a paid model, so it costs money and is
 * not part of `npm test`.
 *
 * Output goes to `tmp/state/english-helper-eval/` (gitignored; paid results, never cleaned): `results.jsonl` (one row per item; a
 * rerun with the same settings reuses rows whose prompt is unchanged), `report.md`, `report.json`.
 *
 * The plain run (`helper`) leaves the section rules (the linked sections' summaries and form
 * lines) out of the prompt; `summaries` puts them in and changes nothing else, so the pair shows
 * what the summaries add.
 *
 * Oracle ablations say where the misses come from. Each adds one section to the helper prompt
 * with the section rules in, built from the item's first accepted answer, and changes nothing else:
 *   oracle-words  that answer's words with their glosses, in alphabetical order: finding and
 *                 choosing the words is done, so what still misses is putting them in order
 *   oracle-gloss  that answer's gloss line, in sentence order: the plan is done, so what still
 *                 misses is spelling each word from the analysis
 * Run a variant on the items of a stored plain run, then compare them. A variant keeps its own
 * `results-<variant>.jsonl` and report, so one run never clears another's stored replies.
 *
 * The sample is spread evenly over the three levels (beginner, intermediate, advanced), not in
 * proportion to the pool, so every level shows its misses in a small batch.
 */
import { createHash } from "node:crypto";
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";

import { defineCli } from "../src/define-cli.mjs";
import { analyzeEnglish } from "../src/english-helper/analyze.js";
import { coverWord, parseAnswers, promptShows, treeWords, type Coverage } from "../src/english-helper/coverage.js";
import { buildHelperPrompt } from "../src/english-helper/llm-prompt.js";
import { checkpointAnswers, loadHelperData } from "../src/english-helper/load.js";
import { readsOrNoParse, verifyDraft } from "../src/english-helper/verify.js";
import { BANDS, pageSections, type Band } from "../src/lint/learning-order.js";
import { practiceItems } from "../src/lint/practice-items.js";
import { loadDefaultTables } from "../src/parse/default-tables.js";
import { loadPromptContext } from "../src/parse/llm-examples.js";
import { featureWeights, type PromptContext } from "../src/parse/llm-prompt.js";
import { morphGlossLine, morphGlossWords } from "../src/parse/morph-gloss.js";
import { unlessRejected } from "../src/parse/try-parse.js";
import { listMarkdown } from "../src/markdown-files.js";
import { REPO_ROOT } from "../src/repo-paths.js";
import { withRetry, type CompleteResult } from "./lib/models/provider.js";
import { costKnown, modelCaller, ModelIdUnsetError, UnknownModelError, type ModelCaller } from "./lib/models/registry.js";
import { rng, shuffle } from "./lib/seeded-random.js";
import { tmpPath } from "../src/tmp-paths.js";

// ---------------------------------------------------------------------------------------------
// Options

const VARIANTS = ["helper", "summaries", "oracle-words", "oracle-gloss"] as const;
type Variant = (typeof VARIANTS)[number];
const wholeNumber = (value: string) => /^\d+$/.test(value) || "a whole number";

const cli = defineCli({
  summary:
    "The paid model eval of the English helper (docs/meta/procedures/english-helper-eval.md#model-eval-paid). For each\n" +
    "sampled English → Ageben checkpoint item: the helper's LLM prompt with the item's own answers held out, a small\n" +
    "model's Ageben draft, the free checks (exact match, parse, unknown words, the verify checks), a back-translation, and\n" +
    "a stronger model's verdict against the item's English; each miss is read against the free metrics. A draft equal to\n" +
    "an accepted answer is right, and one that does not parse is wrong, with no further call. Calls a paid model, so it\n" +
    "costs money. Writes tmp/state/english-helper-eval/: results.jsonl (one row per item; a rerun with the same settings\n" +
    "reuses rows whose prompt is unchanged), report.md and report.json. The sample is spread evenly over the three levels.",
  flags: {
    n: { type: "string", value: "N", default: "100", check: wholeNumber, help: "how many items to sample" },
    seed: { type: "string", value: "S", default: "1", check: wholeNumber, help: "the sampling seed" },
    concurrency: { type: "string", value: "C", default: "2", check: wholeNumber, help: "items in flight at once" },
    translator: { type: "string", value: "M", default: "fast", help: "the model that writes the Ageben: a tier or an alias (npm run models)" },
    back: { type: "string", value: "M", default: "fast", help: "the model that back-translates a draft: a tier or an alias" },
    judge: { type: "string", value: "M", default: "deep", help: "the model that judges a draft against the English: a tier or an alias" },
    fresh: { type: "boolean", help: "ignore the stored results and pay for every item again" },
    only: { type: "string", value: "PAGE:LINE,…", help: "run those items (page.md:line, comma-separated), no sampling" },
    dry: { type: "boolean", help: "list the sample and prompt sizes; with --only, print the prompts; no model calls" },
    variant: {
      type: "string",
      value: "V",
      default: "helper",
      choices: VARIANTS,
      help:
        "an ablation. The plain run (`helper`) leaves the section rules (the linked sections' summaries and form lines) out\n" +
        "of the prompt; `summaries` puts them in and changes nothing else. Each oracle adds one section to the prompt with\n" +
        "the section rules in, built from the item's first accepted answer: `oracle-words` that answer's words with their\n" +
        "glosses, in alphabetical order (what still misses is putting them in order); `oracle-gloss` its gloss line, in\n" +
        "sentence order (what still misses is spelling each word). Run a variant on the items of a stored plain run, naming\n" +
        "them with --only (each row's `source` in tmp/state/english-helper-eval/results.jsonl), then --compare; the same\n" +
        "--n and --seed give the same sample only while no checkpoint item has changed. A variant keeps its own\n" +
        "results-<variant>.jsonl and report",
    },
    compare: {
      type: "boolean",
      help: "print the stored variants side by side on the items they share, paired on the English; no model calls",
    },
    variants: {
      type: "string",
      value: "A,B",
      check: (value) =>
        value.split(",").filter(Boolean).every((name) => (VARIANTS as readonly string[]).includes(name)) || `variant names from ${VARIANTS.join(", ")}`,
      help: "with --compare, pair only the variants named (default every stored one)",
    },
  },
  exits: {
    0: ["the run scored every item and wrote its report", "--dry or --compare printed"],
    1: "an item failed (listed in the report)",
  },
});
const { flags } = cli.parse(process.argv.slice(2));
const N = Number(flags.n);
const SEED = Number(flags.seed);
const CONCURRENCY = Number(flags.concurrency);
const FRESH = flags.fresh;
const ONLY = (flags.only ?? "").split(",").filter(Boolean);
const DRY = flags.dry;
const COMPARE = flags.compare;
const VARIANT = flags.variant as Variant;
const isOracle = (variant: Variant) => variant === "oracle-words" || variant === "oracle-gloss";
const COMPARED = (flags.variants ?? "").split(",").filter(Boolean) as Variant[];

const OUT = tmpPath("state", "english-helper-eval");
const EMPTY = join(OUT, "empty");

/** The caller a model flag names; an unknown name, or a model whose cost would be unknown, is refused before any call. */
function callerOf(flag: string, name: string): ModelCaller {
  let caller: ModelCaller;
  try {
    caller = modelCaller(name, { cwd: EMPTY });
  } catch (error) {
    if (error instanceof UnknownModelError || error instanceof ModelIdUnsetError) cli.refuse(`--${flag}: ${error.message}`);
    throw error;
  }
  if (!costKnown(caller.model)) cli.refuse(`--${flag} ${name}: ${caller.model.id} has no price and its provider reports no cost, so the run's cost could not be counted`);
  return caller;
}
const TRANSLATOR_CALLER = callerOf("translator", flags.translator);
const BACK_CALLER = callerOf("back", flags.back);
const JUDGE_CALLER = callerOf("judge", flags.judge);
// The concrete ids, as the rows, their keys and the report name the models.
const TRANSLATOR = TRANSLATOR_CALLER.model.id;
const BACK = BACK_CALLER.model.id;
const JUDGE = JUDGE_CALLER.model.id;
/** The plain run keeps the unsuffixed file names; each ablation has its own. */
const fileOf = (stem: string, ext: string, variant: Variant = VARIANT) => join(OUT, `${stem}${variant === "helper" ? "" : `-${variant}`}.${ext}`);
const RESULTS = fileOf("results", "jsonl");
const GRAMMAR_DIR = join(REPO_ROOT, "docs", "grammar");

// ---------------------------------------------------------------------------------------------
// Items

type Item = { source: string; band: Band | "none"; english: string; answers: string[] };

const tables = loadDefaultTables();
const data = loadHelperData();
const context = loadPromptContext(tables);
const backWeights = featureWeights(context.index);

/** Every English → Ageben checkpoint item with its accepted answers and its level. */
function checkpointItems(): Item[] {
  const out: Item[] = [];
  for (const file of listMarkdown(GRAMMAR_DIR)) {
    const page = basename(file);
    const markdown = readFileSync(file, "utf8");
    const sections = pageSections(page, markdown).sections;
    for (const item of practiceItems(markdown, { review: page === "review.md" }).items) {
      if (item.type !== "en-ag" || !item.promptEnglish) continue;
      const source = `${page}:${markdown.slice(0, item.index).split("\n").length}`;
      const band = sections.filter((s) => s.offset <= item.index && item.index < s.end).at(-1)?.band ?? "none";
      out.push({ source, band, english: item.promptEnglish, answers: checkpointAnswers(item, source) });
    }
  }
  return out;
}

const pool = checkpointItems();
/** Round-robin over the levels, each shuffled, so a small batch covers all three. */
function sampleItems(): Item[] {
  if (ONLY.length) {
    const picked = pool.filter((item) => ONLY.includes(item.source));
    const found = new Set(picked.map((item) => item.source));
    const absent = ONLY.filter((source) => !found.has(source));
    if (absent.length) cli.refuse(`--only: no item at ${absent.join(", ")}`);
    return picked;
  }
  const random = rng(SEED);
  const queues = [...BANDS, "none" as const].map((band) => shuffle(pool.filter((item) => item.band === band), random)).filter((q) => q.length);
  const out: Item[] = [];
  while (out.length < Math.min(N, pool.length)) for (const queue of queues) if (queue.length && out.length < N) out.push(queue.shift()!);
  return out;
}

// ---------------------------------------------------------------------------------------------
// Prompts

/** Lowercase, one space between words, no final period: what two spellings of one answer share. */
const normalize = (ageben: string) => ageben.toLowerCase().replace(/\s+/g, " ").trim().replace(/\s*\.$/, "");
const wordsOf = (ageben: string) => normalize(ageben).split(/[\s.,;:!?]+/).filter(Boolean);

/** The example pool without any pair that shows this item's English or one of its answers. */
function heldOut(item: Item): PromptContext {
  const answers = new Set(item.answers.map(normalize));
  const english = item.english.trim().toLowerCase();
  const index = context.index.filter((pair) => !answers.has(normalize(pair.ageben)) && pair.sentence.trim().toLowerCase() !== english);
  return { ...context, index };
}

/** The strict gloss line, or null when the parser rejects the sentence; any other throw (a bug) propagates. */
function glossOf(ageben: string): string | null {
  return unlessRejected(() => morphGlossLine(/[.]$/.test(ageben) ? ageben : `${ageben}.`, tables, { strict: true })) ?? null;
}

/**
 * The section an oracle variant adds before the task, from the item's first accepted answer;
 * none for a run that is not an oracle. Throws when that answer has no gloss, before any paid call.
 */
function oracleSection(item: Item): string[] | null {
  if (!isOracle(VARIANT)) return null;
  const answer = item.answers[0]!;
  const sentences = (answer.match(/[.?!](\s|$)/g) ?? []).length || 1;
  if (VARIANT === "oracle-gloss") {
    const gloss = glossOf(answer);
    if (!gloss) throw new Error(`${item.source}: the first accepted answer does not parse, so it has no gloss for the oracle section: ${answer}`);
    return [
      "## Gloss of a right answer",
      "",
      "One right answer has the gloss below: one gloss word per Ageben word, in sentence order, written like the Gloss lines of the examples. Write the Ageben word for each gloss word, in this order.",
      "",
      `Gloss: ${gloss}`,
    ];
  }
  const words = morphGlossWords(answer, tables);
  const sorted = [...words].sort((a, b) => a.raw.localeCompare(b.raw));
  return [
    "## Words of a right answer",
    "",
    `One right answer uses exactly the ${words.length} words below, each as often as it is listed, in ${sentences === 1 ? "one sentence" : `${sentences} sentences`}. They are in alphabetical order, not sentence order: put them in order.`,
    "",
    ...sorted.map((w) => `- \`${w.raw}\` ${w.gloss}`),
  ];
}

/**
 * The prompt the translator gets, and the free metrics: is each word of the closest accepted
 * answer in the helper prompt? The metrics never read the oracle section, so an item keeps its
 * self-contained label across variants.
 */
function promptFor(item: Item) {
  const analysis = analyzeEnglish(data, item.english);
  const ctx = heldOut(item);
  // The plain run is the one without the section rules; every other variant keeps them.
  const helperPrompt = buildHelperPrompt([{ english: item.english, analysis }], data, ctx, VARIANT === "helper" ? { summaries: false } : {});
  const shows = promptShows(helperPrompt, [analysis]);
  const oracle = oracleSection(item);
  const TASK = "\n## Task\n";
  if (oracle && !helperPrompt.includes(TASK)) throw new Error("the helper prompt has no ## Task heading to put the oracle section before");
  const prompt = oracle ? helperPrompt.replace(TASK, `\n${oracle.join("\n")}\n${TASK}`) : helperPrompt;
  const coverage = new Map<string, Map<string, Coverage>>();
  // An answer the parser rejects has no coverage; the report lists it under its own heading.
  const { parsed, rejected } = parseAnswers(item.answers, tables);
  for (const { answer, tree } of parsed) coverage.set(answer, new Map(treeWords(tree).map((w) => [w.raw, coverWord(w, shows)])));
  return { analysis, prompt, ctx, coverage, rejected, oracle: oracle !== null };
}

// ---------------------------------------------------------------------------------------------
// Translate, back-translate, judge

const TRANSLATOR_SYSTEM = "You translate English into a constructed language. Follow the instructions in the message exactly.";
const BACK_SYSTEM = "You translate glossed sentences into English. Follow the instructions in the message exactly.";
const JUDGE_SYSTEM = "You are a careful, strict judge of translations. Answer only with the requested structured verdict.";

/**
 * `AGEBEN: <sentence> (<note>)`, lenient about backticks; the last such line wins. Ageben writes
 * parentheses itself (`th(…)`), so the note starts at the first parenthesis after a sentence's
 * final period, and may hold parentheses of its own.
 */
function parseDraft(text: string): { ageben: string; note: string | null } | null {
  const line = text.split("\n").filter((l) => /^\s*`?AGEBEN:/.test(l)).at(-1)?.replace(/`/g, "").trim();
  if (!line) return null;
  const m = /^AGEBEN:\s*(.*?[.?!])\s+\((.*)\)\s*$/.exec(line) ?? /^AGEBEN:\s*(.*?)\s*(?:\(([^()]*)\))?\s*$/.exec(line);
  if (!m || !m[1]) return null;
  return { ageben: m[1], note: m[2]?.trim() || null };
}

/** `ENGLISH: "…"`, lenient about curly quotes; the last such line wins. */
function parseEnglish(text: string): string | null {
  const line = text.replace(/[“”]/g, '"').split("\n").filter((l) => /^\s*`?ENGLISH:/.test(l)).at(-1)?.replace(/`/g, "").trim();
  return (line && /^ENGLISH:\s*"(.*)"/.exec(line)?.[1]?.trim()) || null;
}

const SENTENCE = ["same", "partly", "wrong"] as const;
type Verdict = { sentence: (typeof SENTENCE)[number]; lost: string[]; badWords: string[]; why: string };
const VERDICT_SCHEMA = {
  type: "object",
  properties: {
    sentence: { type: "string", enum: SENTENCE },
    lost: { type: "array", items: { type: "string" } },
    badWords: { type: "array", items: { type: "string" } },
    why: { type: "string" },
  },
  required: ["sentence", "lost", "badWords", "why"],
  additionalProperties: false,
};

function judgePrompt(item: Item, draft: string, back: string | null): string {
  const glossed = (ageben: string) => `${ageben}\n  Gloss: ${glossOf(ageben) ?? "(does not parse)"}`;
  return [
    "A model that has never seen this constructed language translated an English sentence into it, from an analyzer's suggestions. Judge whether its draft says what the English says.",
    "",
    `English: "${item.english}"`,
    "",
    "Accepted answers from the language's documentation (any one is right; others may be too):",
    ...item.answers.map((a) => `- ${glossed(a)}`),
    "",
    `Draft: ${glossed(draft)}`,
    `A second model, reading only the draft, translated it back as: ${back == null ? "(no readable reply)" : `"${back}"`}`,
    "",
    'SENTENCE: does the draft make the same claim as the English? Judge meaning, not wording: a different root with the same meaning, a different but valid word order, or an equally natural tense is fine. Use the glosses; the back-translation is one reader\'s view and may itself be wrong. "same" = same claim; "partly" = the core is right but a piece of meaning is lost, added, or shifted (who, negation, stance, scope, count, tense the English insists on); "wrong" = a different claim.',
    "lost: the English words or phrases (copied verbatim from the English) whose meaning the draft lost or changed; empty when same.",
    "badWords: the draft words (copied verbatim from the draft) that are wrong: a wrong root or sense, a wrong role letter or ending, or a word with no reading; empty when same.",
    "why: one short sentence.",
  ].join("\n");
}

type Step = "translate" | "back" | "judge";
type Outcome = "exact" | "same" | "partly" | "wrong" | "no-parse" | "unreadable";
type Row = {
  key: string;
  source: string;
  band: string;
  english: string;
  answers: string[];
  variant: Variant;
  /** An oracle variant whose section could not be built (the answer has no gloss) ran without it. */
  oracle: boolean;
  promptChars: number;
  /** Free metrics on the prompt: every word of some accepted answer is word or pattern. */
  selfContained: boolean;
  draftRaw: string;
  draft: string | null;
  note: string | null;
  parses: boolean;
  unknown: string[];
  checks: string[];
  /** The accepted answer sharing most words with the draft, and its words the draft did not use, with their coverage. */
  closest: string | null;
  diverged: { word: string; coverage: Coverage }[];
  /** English words the analyzer had no suggestion for. */
  gaps: string[];
  back: string | null;
  verdict: Verdict | null;
  outcome: Outcome | null;
  models: Record<Step, string>;
  cost: Record<Step, number>;
  tokens: Record<Step, { input: number; output: number }>;
  /** The reading refused a draft that parses (a body with no verb): scored as a no-parse. */
  readError?: string;
  error?: string;
};

const MODELS: Record<Step, string> = { translate: TRANSLATOR, back: BACK, judge: JUDGE };

function keyOf(item: Item, prompt: string): string {
  return createHash("sha256").update([TRANSLATOR, BACK, JUDGE, item.source, item.answers.join("\n"), prompt].join("\0")).digest("hex").slice(0, 16);
}

/**
 * One item. A `cached` row for the same prompt lends its draft, and its back-translation and
 * verdict when the draft reads the same, so a rerun re-scores stored replies for free.
 */
async function evaluate(item: Item, job: ReturnType<typeof promptFor>, cached?: Row): Promise<{ row: Row; spent: number }> {
  const { analysis, prompt, ctx, coverage } = job;
  const row: Row = {
    key: keyOf(item, prompt),
    source: item.source,
    band: item.band,
    english: item.english,
    answers: item.answers,
    variant: VARIANT,
    oracle: job.oracle,
    promptChars: prompt.length,
    selfContained: [...coverage.values()].some((words) => [...words.values()].every((c) => c !== "missing")),
    draftRaw: "",
    draft: null,
    note: null,
    parses: false,
    unknown: [],
    checks: [],
    closest: null,
    diverged: [],
    gaps: analysis.gaps.map((g) => g.word),
    back: null,
    verdict: null,
    outcome: null,
    models: { ...MODELS },
    cost: { translate: 0, back: 0, judge: 0 },
    tokens: { translate: { input: 0, output: 0 }, back: { input: 0, output: 0 }, judge: { input: 0, output: 0 } },
  };
  let spent = 0;
  const spend = (step: Step, call: CompleteResult) => {
    spent += call.cost ?? 0;
    row.cost[step] += call.cost ?? 0;
    row.tokens[step].input += call.tokens.input;
    row.tokens[step].output += call.tokens.output;
  };
  try {
    if (cached) {
      row.draftRaw = cached.draftRaw;
      row.cost.translate = cached.cost.translate;
      row.tokens.translate = cached.tokens.translate;
    } else {
      const translated = await withRetry(() => TRANSLATOR_CALLER.complete({ system: TRANSLATOR_SYSTEM, prompt }));
      spend("translate", translated);
      row.draftRaw = translated.text;
    }
    const reply = parseDraft(row.draftRaw);
    if (!reply) {
      row.outcome = "unreadable";
      return { row, spent };
    }
    row.draft = reply.ageben;
    row.note = reply.note;

    // Free checks.
    const verified = verifyDraft(item.english, reply.ageben, tables, data, analysis);
    row.parses = !verified.error;
    row.unknown = verified.unknown.map((u) => u.raw);
    row.checks = (verified.words ?? []).filter((w) => w.check).map((w) => `${w.raw} (${w.check})`);
    const drafted = new Set(wordsOf(reply.ageben));
    const overlap = (answer: string) => wordsOf(answer).filter((w) => drafted.has(w)).length;
    row.closest = [...coverage.keys()].sort((a, b) => overlap(b) - overlap(a))[0] ?? null;
    if (row.closest) {
      row.diverged = [...coverage.get(row.closest)!].filter(([word]) => !drafted.has(word)).map(([word, c]) => ({ word, coverage: c }));
    }
    if (item.answers.some((a) => normalize(a) === normalize(reply.ageben))) {
      row.outcome = "exact";
      return { row, spent };
    }
    if (!row.parses) {
      row.outcome = "no-parse";
      return { row, spent };
    }

    if (cached?.verdict && cached.draft === reply.ageben) {
      for (const step of ["back", "judge"] as const) [row.cost[step], row.tokens[step]] = [cached.cost[step], cached.tokens[step]];
      row.back = cached.back;
      row.verdict = cached.verdict;
      row.outcome = cached.verdict.sentence;
      return { row, spent };
    }
    const reads = readsOrNoParse(reply.ageben, tables, ctx, backWeights);
    if ("readError" in reads) {
      row.parses = false;
      row.outcome = "no-parse";
      row.readError = reads.readError;
      return { row, spent };
    }
    const backed = await withRetry(() => BACK_CALLER.complete({ system: BACK_SYSTEM, prompt: reads.prompt }));
    spend("back", backed);
    // fallback: model input that is reported: an unreadable back-translation reaches the judge and the report as such
    row.back = parseEnglish(backed.text);

    const judged = await withRetry(() => JUDGE_CALLER.complete({ system: JUDGE_SYSTEM, prompt: judgePrompt(item, reply.ageben, row.back), schema: VERDICT_SCHEMA }));
    spend("judge", judged);
    const verdict = judged.structured as Verdict | undefined;
    if (!verdict || !SENTENCE.includes(verdict.sentence)) throw new Error(`bad verdict: ${judged.text.slice(0, 300)}`);
    row.verdict = verdict;
    row.outcome = verdict.sentence;
  } catch (error) { // fallback: model input that is reported: a failed call or a bad reply is listed under Errors, and the run exits 1
    row.error = error instanceof Error ? error.message : String(error);
  }
  return { row, spent };
}

// ---------------------------------------------------------------------------------------------
// Run

const MISS: Record<Outcome, number> = { exact: 0, same: 0, partly: 0.5, wrong: 1, "no-parse": 1, unreadable: 1 };
const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const pct = (x: number) => `${Math.round(x * 100)}%`;

/**
 * The variants' stored results side by side (those `--variants` names, or every stored one), on
 * the items every one of them scored. Items
 * pair on their English, since an item's line moves when its page is edited. The self-contained
 * label is the helper prompt's own, read from the first stored variant.
 */
function compareVariants(): void {
  const stored = VARIANTS.filter((variant) => !COMPARED.length || COMPARED.includes(variant)).flatMap((variant) => {
    const file = fileOf("results", "jsonl", variant);
    if (!existsSync(file)) return [];
    const rows = readFileSync(file, "utf8").split("\n").filter(Boolean).map((line) => JSON.parse(line) as Row).filter((row) => row.outcome);
    return rows.length ? [{ variant, rows: new Map(rows.map((row) => [row.english, row])) }] : [];
  });
  if (stored.length < 2) cli.refuse("--compare needs stored results of at least two variants (run each on the same items)");
  const common = [...stored[0]!.rows.keys()].filter((source) => stored.every((s) => s.rows.has(source)));
  const base = stored[0]!;
  const missOf = (s: (typeof stored)[number], sources: string[]) => (sources.length ? pct(mean(sources.map((source) => MISS[s.rows.get(source)!.outcome!]))) : "-");
  const count = (s: (typeof stored)[number], outcomes: Outcome[]) => common.filter((source) => outcomes.includes(s.rows.get(source)!.outcome!)).length;
  const selfContained = common.filter((source) => base.rows.get(source)!.selfContained);
  const notSelfContained = common.filter((source) => !base.rows.get(source)!.selfContained);
  const line = (label: string, f: (s: (typeof stored)[number]) => string | number) => `| ${label} | ${stored.map(f).join(" | ")} |`;
  const cell = (text: string) => text.replace(/\|/g, "\\|");
  const md = [
    "# English helper model evaluation: variants",
    "",
    `${common.length} items scored by every variant (${stored.map((s) => `${s.variant} ${s.rows.size}`).join(", ")}).`,
    "",
    `| | ${stored.map((s) => s.variant).join(" | ")} |`,
    `|---|${stored.map(() => "---").join("|")}|`,
    line("**Miss**", (s) => `**${missOf(s, common)}**`),
    line(`Miss, self-contained (${selfContained.length})`, (s) => missOf(s, selfContained)),
    line(`Miss, not self-contained (${notSelfContained.length})`, (s) => missOf(s, notSelfContained)),
    ...[...BANDS, "none"].flatMap((band) => {
      const sources = common.filter((source) => base.rows.get(source)!.band === band);
      return sources.length ? [line(`Miss, ${band} (${sources.length})`, (s) => missOf(s, sources))] : [];
    }),
    line("exact", (s) => count(s, ["exact"])),
    line("same", (s) => count(s, ["same"])),
    line("partly", (s) => count(s, ["partly"])),
    line("wrong", (s) => count(s, ["wrong"])),
    line("no parse or unreadable", (s) => count(s, ["no-parse", "unreadable"])),
    line("oracle section missing", (s) => common.filter((source) => isOracle(s.variant) && !s.rows.get(source)!.oracle).length),
    "",
    "## Items",
    "",
    `| Item | Level | Self-contained | ${stored.map((s) => s.variant).join(" | ")} |`,
    `|---|---|---|${stored.map(() => "---").join("|")}|`,
    ...common.map((source) => `| ${base.rows.get(source)!.source}: ${cell(source)} | ${base.rows.get(source)!.band} | ${base.rows.get(source)!.selfContained ? "yes" : "no"} | ${stored.map((s) => s.rows.get(source)!.outcome).join(" | ")} |`),
  ];
  const out = join(OUT, "report-variants.md");
  writeFileSync(out, md.join("\n") + "\n");
  console.log(md.slice(0, md.indexOf("## Items") - 1).join("\n"));
  console.log(`\nReport: ${out}`);
}
if (COMPARE) {
  compareVariants();
  process.exit(0);
}

mkdirSync(EMPTY, { recursive: true });
const previous = new Map<string, Row>();
if (!FRESH && existsSync(RESULTS)) {
  for (const line of readFileSync(RESULTS, "utf8").split("\n").filter(Boolean)) {
    const row = JSON.parse(line) as Row;
    if (!row.error) previous.set(row.key, row);
  }
}

const jobs = sampleItems().map((item) => ({ item, job: promptFor(item) }));
if (DRY) {
  for (const { item, job } of jobs) {
    const cached = previous.has(keyOf(item, job.prompt)) ? " (cached)" : "";
    console.log(`${item.source}\t${item.band}\t${job.prompt.length} chars${cached}\t${item.english}`);
    if (ONLY.length) console.log(`\n${job.prompt}`);
  }
  process.exit(0);
}
writeFileSync(RESULTS, "");
const STEPS: Step[] = ["translate", "back", "judge"];
const rows: Row[] = [];
/** What this run's own calls cost, apart from rows reused from the last run. */
let spentNow = 0;
let done = 0;
let next = 0;
async function worker() {
  while (next < jobs.length) {
    const { item, job } = jobs[next++]!;
    const cached = previous.get(keyOf(item, job.prompt));
    const { row, spent } = await evaluate(item, job, cached);
    rows.push(row);
    appendFileSync(RESULTS, JSON.stringify(row) + "\n");
    done++;
    spentNow += spent;
    process.stderr.write(`[${done}/${jobs.length}] ${row.source} ${row.error ? "ERROR" : row.outcome} $${spent.toFixed(3)}${cached ? " (reused draft)" : ""}\n`);
  }
}
await Promise.all(Array.from({ length: CONCURRENCY }, worker));

// ---------------------------------------------------------------------------------------------
// Report

const scored = rows.filter((row) => row.outcome);
const failed = rows.filter((row) => row.error);
const miss = (row: Row) => MISS[row.outcome!];
const money = (x: number) => `$${x.toFixed(3)}`;
const costOf = (row: Row) => STEPS.reduce((sum, step) => sum + row.cost[step], 0);
const total = rows.reduce((sum, row) => sum + costOf(row), 0);
const perItem = rows.length ? total / rows.length : 0;

const groupBy = (key: (row: Row) => string) => {
  const by = new Map<string, Row[]>();
  for (const row of scored) by.set(key(row), [...(by.get(key(row)) ?? []), row]);
  return [...by].map(([group, members]) => ({ group, n: members.length, miss: mean(members.map(miss)) }));
};
const outcomes = Object.fromEntries((Object.keys(MISS) as Outcome[]).map((o) => [o, scored.filter((row) => row.outcome === o).length]));
const byBand = groupBy((row) => row.band).sort((a, b) => [...BANDS, "none"].indexOf(a.group) - [...BANDS, "none"].indexOf(b.group));
const bySelf = groupBy((row) => (row.selfContained ? "self-contained" : "not self-contained"));
/** Reference words the draft did not use, by their free coverage label, in hits and in misses. */
const divergence = (["word", "pattern", "missing"] as Coverage[]).map((c) => ({
  coverage: c,
  inMisses: scored.filter((row) => miss(row) > 0).flatMap((row) => row.diverged).filter((d) => d.coverage === c).length,
  inHits: scored.filter((row) => miss(row) === 0).flatMap((row) => row.diverged).filter((d) => d.coverage === c).length,
}));
const steps = STEPS.map((step) => {
  const called = rows.filter((row) => row.cost[step] > 0);
  return {
    step,
    model: MODELS[step],
    calls: called.length,
    cost: called.reduce((sum, row) => sum + row.cost[step], 0),
    input: mean(called.map((row) => row.tokens[step].input)),
    output: mean(called.map((row) => row.tokens[step].output)),
  };
});

const cell = (text: string) => text.replace(/\|/g, "\\|").replace(/\n/g, " ");
const rejectedAnswers = jobs.flatMap(({ item, job }) => job.rejected.map((r) => ({ source: item.source, ...r })));
const md: string[] = [
  "# English helper model evaluation",
  "",
  `Variant \`${VARIANT}\`${VARIANT === "helper" ? "" : ` (${rows.filter((row) => row.oracle).length} of ${rows.length} prompts carry the oracle section)`}. Translator \`${TRANSLATOR}\`, back-translator \`${BACK}\`, judge \`${JUDGE}\`, seed ${SEED}, ${rows.length} items (${scored.length} scored, ${failed.length} errors). Cost ${money(total)} (this run's own calls ${money(spentNow)}), ${money(perItem)} per item; ${N} items at this rate: about ${money(perItem * N)}.`,
  "",
  `Miss per item: exact or same 0, partly 0.5, wrong, no parse or unreadable 1. Overall miss: **${pct(mean(scored.map(miss)))}**.`,
  "",
  `Outcomes: ${Object.entries(outcomes).map(([k, v]) => `${k} ${v}`).join(", ")}. Drafts with an unknown word: ${scored.filter((row) => row.unknown.length).length}; with a \`--verify\` check: ${scored.filter((row) => row.checks.length).length}.`,
  "",
  "## Cost by step",
  "",
  "| Step | Model | Calls | Cost | Per call | Input tokens / call | Output tokens / call |",
  "|---|---|---|---|---|---|---|",
  ...steps.map((s) => `| ${s.step} | \`${s.model}\` | ${s.calls} | ${money(s.cost)} | ${money(s.calls ? s.cost / s.calls : 0)} | ${Math.round(s.input)} | ${Math.round(s.output)} |`),
  "",
  "## By level",
  "",
  "| Level | Pool | Sampled | Miss |",
  "|---|---|---|---|",
  ...byBand.map((g) => `| ${g.group} | ${pool.filter((item) => item.band === g.group).length} | ${g.n} | ${pct(g.miss)} |`),
  "",
  "## Free metrics against the model",
  "",
  "Does the free *self-contained* score predict the model's result?",
  "",
  "| Prompt | n | Miss |",
  "|---|---|---|",
  ...bySelf.map((g) => `| ${g.group} | ${g.n} | ${pct(g.miss)} |`),
  "",
  "Words of the closest accepted answer that the draft did not use, by how the prompt covered them. A word can differ and still be right (another root, another order), so read the hit column as the baseline.",
  "",
  "| Coverage | In misses | In hits |",
  "|---|---|---|",
  ...divergence.map((d) => `| ${d.coverage} | ${d.inMisses} | ${d.inHits} |`),
  "",
  "## Items",
  "",
  ...[...scored]
    .sort((a, b) => miss(b) - miss(a) || a.source.localeCompare(b.source))
    .flatMap((row) => [
      `### ${row.source} (${row.band}): ${row.outcome}`,
      "",
      `- English: "${row.english}"`,
      `- Accepted: ${row.answers.map((a) => `\`${a}\``).join(", ")}`,
      `- Draft: ${row.draft ? `\`${row.draft}\`${row.note ? ` (${row.note})` : ""}${row.outcome === "no-parse" && row.readError ? `; the reading refuses it: ${cell(row.readError.slice(0, 300))}` : ""}` : `unreadable: \`${cell(row.draftRaw.slice(0, 200))}\``}`,
      ...(row.back ? [`- Back: "${row.back}"`] : row.verdict ? ["- Back: no readable reply"] : []),
      ...(row.verdict && row.verdict.sentence !== "same"
        ? [`- Judge: ${row.verdict.why}${row.verdict.lost.length ? ` Lost: ${row.verdict.lost.map((p) => `*${p}*`).join(", ")}.` : ""}${row.verdict.badWords.length ? ` Bad words: ${row.verdict.badWords.map((w) => `\`${w}\``).join(", ")}.` : ""}`]
        : []),
      `- Prompt: ${row.selfContained ? "self-contained" : "not self-contained"}, ${row.promptChars} chars${row.gaps.length ? `, gaps: ${row.gaps.join(", ")}` : ""}`,
      ...(row.diverged.length ? [`- Not used from \`${row.closest}\`: ${row.diverged.map((d) => `\`${d.word}\` (${d.coverage})`).join(", ")}`] : []),
      ...(row.unknown.length || row.checks.length ? [`- Verify: ${[...row.unknown.map((w) => `\`${w}\` unknown`), ...row.checks.map((c) => `\`${c}\``)].join(", ")}`] : []),
      `- Cost: ${money(costOf(row))}`,
      "",
    ]),
  ...(failed.length ? ["## Errors", "", ...failed.map((row) => `- ${row.source}: ${cell(row.error!.slice(0, 300))}`)] : []),
  ...(rejectedAnswers.length
    ? ["", "## Accepted answers the parser rejects", "", "Left out of the free coverage metrics.", "", ...rejectedAnswers.map((r) => `- ${r.source}: \`${r.answer}\`: ${cell(r.error.slice(0, 300))}`)]
    : []),
];
writeFileSync(fileOf("report", "md"), md.join("\n") + "\n");
writeFileSync(
  fileOf("report", "json"),
  JSON.stringify({ variant: VARIANT, translator: TRANSLATOR, back: BACK, judge: JUDGE, seed: SEED, overall: mean(scored.map(miss)), outcomes, byBand, bySelf, divergence, steps, cost: total, perItem }, null, 2),
);
console.log(`${scored.length} scored, ${failed.length} errors, overall miss ${pct(mean(scored.map(miss)))}, ${money(total)} (${money(perItem)} per item; this run ${money(spentNow)}). Report: ${fileOf("report", "md")}`);
if (failed.length) process.exitCode = 1;
