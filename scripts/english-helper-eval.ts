#!/usr/bin/env tsx
/**
 * The paid model eval of the English helper ([english-helper-eval.md](../docs/meta/procedures/english-helper-eval.md)):
 * for each sampled sentence, a model writes a gloss from the helper's prompt, the gloss speller (spell.ts) spells it,
 * and a stronger model judges the result against the English. A gloss that does not spell goes back once with the
 * speller's message, as a reader of the page would paste it back. An answer that is an accepted one needs no judge, and
 * one that never spells is a miss with none.
 *
 * The reference (the part of the prompt that is the same for every sentence) is the system prompt, so each call after
 * the first reads it from the provider's cache. The judge gets the same reference to read glosses by.
 *
 * Each finished item is a row in `tmp/state/english-helper-eval/results.jsonl` (gitignored; paid results, never
 * cleaned), keyed by its prompts and models; a rerun spells the stored replies again and pays only for what changed.
 */
import { createHash } from "node:crypto";
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { defineCli } from "../src/define-cli.mjs";
import { analyzeEnglish } from "../src/english-helper/analyze.js";
import { buildHelperPrompt, referenceText, replyGlosses, retryText, taskText, type PromptSources } from "../src/english-helper/llm-prompt.js";
import { loadHelperData, loadReference } from "../src/english-helper/load.js";
import { spellGloss } from "../src/english-helper/spell.js";
import { checkpointItems, wildItems, type TestItem } from "../src/english-helper/test-sets.js";
import { BANDS } from "../src/lint/learning-order.js";
import { loadDefaultTables } from "../src/parse/default-tables.js";
import { bareGlossIndex } from "../src/parse/gloss-inverse.js";
import { loadPromptContext } from "../src/parse/llm-examples.js";
import { morphGlossLine } from "../src/parse/morph-gloss.js";
import { unlessRejected } from "../src/parse/try-parse.js";
import { tmpPath } from "../src/tmp-paths.js";
import { withRetry } from "./lib/models/provider.js";
import { modelCaller, ModelIdUnsetError, UnknownModelError, type ModelCaller } from "./lib/models/registry.js";
import { rng, shuffle } from "./lib/seeded-random.js";

const wholeNumber = (value: string) => /^\d+$/.test(value) || "a whole number";
const cli = defineCli({
  summary:
    "The paid model eval of the English helper (docs/meta/procedures/english-helper-eval.md). A model writes a gloss for\n" +
    "each sampled sentence from the helper's prompt, the speller spells it (one retry with its message), and a stronger\n" +
    "model judges it against the English. Costs money. Writes tmp/state/english-helper-eval/: results.jsonl (a rerun with\n" +
    "unchanged prompts pays for nothing twice) and report.md.",
  flags: {
    set: { type: "string", value: "SET", default: "both", choices: ["checkpoint", "wild", "both"], help: "which test sentences: the grammar's checkpoint items, the wild set, or both" },
    n: { type: "string", value: "N", default: "60", check: wholeNumber, help: "sentences to sample from each set, spread evenly over the levels" },
    seed: { type: "string", value: "S", default: "1", check: wholeNumber, help: "the sampling seed: tune on one, confirm on another" },
    skip: { type: "string", value: "S,…", help: "leave out the sentences the samples of these seeds (same --n) hold" },
    model: { type: "string", value: "M", default: "standard", help: "the model that writes the gloss: a tier or an alias (npm run models); `fast` is too weak to tell a good prompt from a bad one" },
    judge: { type: "string", value: "M", default: "deep", help: "the model that judges it" },
    vocabulary: { type: "string", value: "V", default: "all", choices: ["all", "found"], help: "the words the prompt lists: all, or only those looked up for the sentence" },
    concurrency: { type: "string", value: "C", default: "6", check: wholeNumber, help: "sentences in flight at once" },
    dry: { type: "boolean", help: "list the sample and the prompt sizes; no model calls" },
  },
  exits: { 1: "a sentence failed on a call (listed in the report); it is run again on the next call" },
});
const { flags } = cli.parse(process.argv.slice(2));
const N = Number(flags.n);
const OUT = tmpPath("state", "english-helper-eval");
const RESULTS = join(OUT, "results.jsonl");

/** The caller a model flag names; an unknown name is refused before any call. */
function callerOf(flag: string, name: string): ModelCaller {
  try {
    return modelCaller(name);
  } catch (error) {
    if (error instanceof UnknownModelError || error instanceof ModelIdUnsetError) cli.refuse(`--${flag}: ${error.message}`);
    throw error;
  }
}
const writer = callerOf("model", flags.model);
const judge = callerOf("judge", flags.judge);

const tables = loadDefaultTables();
const index = bareGlossIndex(tables);
const context = loadPromptContext(tables);
const sources: PromptSources = { data: loadHelperData(), context, reference: loadReference(tables, context.index), tables };
const reference = referenceText(sources.reference);
const glossOf = (ageben: string) => unlessRejected(() => morphGlossLine(ageben, tables, { strict: true })) ?? "(does not parse)";

// ---------------------------------------------------------------------------------------------
// Sample

/** The reference shows a doc example for each word no cheat sheet has, and a few are a checkpoint's whole answer. */
const standsInReference = (item: TestItem) => item.answers.some((a) => reference.includes(`\`${glossOf(a)}\``));

/**
 * Round-robin over the levels, each shuffled, so a small sample covers all three. A sentence whose answer could be
 * copied from the reference is left out.
 */
function sample(pool: readonly TestItem[], seed: number): TestItem[] {
  const random = rng(seed);
  const queues = [...BANDS, "none" as const].map((band) => shuffle(pool.filter((i) => i.band === band), random).filter((i) => !standsInReference(i)));
  const out: TestItem[] = [];
  while (out.length < Math.min(N, queues.flat().length + out.length)) for (const queue of queues) if (queue.length && out.length < N) out.push(queue.shift()!);
  return out;
}
const pools = [...(flags.set === "wild" ? [] : [checkpointItems()]), ...(flags.set === "checkpoint" ? [] : [wildItems()])];
const items = pools.flatMap((pool) => {
  const skipped = new Set((flags.skip ?? "").split(",").filter(Boolean).flatMap((seed) => sample(pool, Number(seed)).map((i) => i.english)));
  return sample(pool.filter((i) => !skipped.has(i.english)), Number(flags.seed));
});

// ---------------------------------------------------------------------------------------------
// One sentence

type Outcome = "exact" | "same" | "partly" | "wrong" | "no-parse";
type Row = {
  key: string;
  set: TestItem["set"];
  source: string;
  band: string;
  english: string;
  answers: string[];
  written: string[];
  /** What the first reply was sent back for, if it was. */
  complaint?: string;
  ageben: string;
  gloss: string;
  /** The reply spelled on the first try. */
  first: boolean;
  outcome: Outcome;
  why: string;
  cost: number;
  promptChars: number;
};

/** A model call that failed every try. */
class CallFailedError extends Error {}
const call = <T>(complete: () => Promise<T>): Promise<T> =>
  withRetry(complete).catch((error: unknown) => {
    throw new CallFailedError(String(error).slice(0, 300), { cause: error });
  });

const normalize = (ageben: string) => ageben.toLowerCase().replace(/([\[(<])\s+/g, "$1").replace(/\s+([\])>])/g, "$1").replace(/\s+/g, " ").trim().replace(/\s*\.$/, "");

const VERDICT = {
  type: "object",
  properties: { why: { type: "string" }, sentence: { type: "string", enum: ["same", "partly", "wrong"] } },
  required: ["why", "sentence"],
  additionalProperties: false,
};
const JUDGE_SYSTEM = `You judge translations from English into Ageben, a constructed language, by their glosses. Judge by what the language's own reference below says a gloss means, not by how it would sound in English.

- Ageben marks no tense, gender, number or definiteness unless the English makes a point of it, so none of them missing is a fault: \`z-dog | v-walk\` is right for *the dog walked*, *dogs walk* and *the dog will walk*.
- \`z-←person\` with nothing earlier is the way to say an unnamed *he*, *she* or *they*, and \`z-speaker-x\` or \`z-interlocutors\` are both ways to say *we*.
- A word order, a root, or a construction other than you would pick is right when the reference gives it that meaning. Where the vocabulary has no closer word, a fair rewording with words it has is right.

Verdicts: "same" when a reader of the gloss gets the English sentence's claim; "partly" when its core is there but a piece of the meaning is lost, added or shifted; "wrong" when it claims something else. Say why first, in one or two sentences.

The rest of this message is the reference the translator worked from.

${reference}`;

async function run(item: TestItem): Promise<Row> {
  const answers = new Set(item.answers.map(normalize));
  const context = { ...sources.context, index: sources.context.index.filter((p) => !answers.has(normalize(p.ageben))) };
  const held = { ...sources, context };
  const inputs = [{ english: item.english, analysis: analyzeEnglish(sources.data, item.english) }];
  const found = flags.vocabulary === "found";
  // With its own vocabulary, the prompt is one message: nothing in it is shared between sentences.
  const system = found ? "You translate English into a constructed language, by the instructions in the message." : reference;
  const task = found ? buildHelperPrompt(inputs, held, { vocabulary: "found" }) : taskText(inputs, held);
  const key = createHash("sha256").update([writer.model.id, judge.model.id, system, task, ...item.answers, JUDGE_SYSTEM].join("\0")).digest("hex").slice(0, 20);
  // The speller is not in the key: a stored reply is spelled again, and only what now comes out different is paid for.
  const stored = previous.get(key);

  let cost = 0;
  const written: string[] = [];
  let spelled: ReturnType<typeof spellGloss> = { error: "no GLOSS line in the reply" };
  let kept: ReturnType<typeof spellGloss> | undefined;
  let complaint: string | undefined;
  for (let attempt = 1; attempt <= 2; attempt++) {
    let line = attempt === 1 ? stored?.written[0] : stored?.complaint === complaint ? stored?.written[1] : undefined;
    if (line === undefined) {
      const prompt = complaint === undefined ? task : `${task}\n\n${retryText(written[0]!, complaint)}`;
      const reply = await call(() => writer.complete({ system, prompt }));
      cost += reply.cost ?? 0;
      line = replyGlosses(reply.text, 1)[0] ?? `(no GLOSS line) ${reply.text.slice(-300)}`;
    }
    written.push(line);
    spelled = line.startsWith("(no GLOSS line)") ? { error: "no GLOSS line in the reply" } : spellGloss(line, tables, index, sources.data);
    const said = "error" in spelled ? spelled.error : spelled.warning;
    if (!said) break;
    if (!("error" in spelled)) kept = spelled;
    if (attempt === 1) complaint = said;
  }
  // A line that spelled with a warning still stands when its rewrite does not spell.
  if ("error" in spelled && kept) spelled = kept;
  const row = { key, set: item.set, source: item.source, band: item.band, english: item.english, answers: item.answers, written, first: written.length === 1, promptChars: system.length + task.length, ...(complaint === undefined ? {} : { complaint }) };
  if (stored && written.every((line, k) => line === stored.written[k]) && written.length === stored.written.length && stored.gloss === ("error" in spelled ? written.at(-1) : spelled.gloss)) return stored;
  if ("error" in spelled) return store({ ...row, ageben: "", gloss: written.at(-1)!, outcome: "no-parse", why: spelled.error, cost });
  const { ageben, gloss } = spelled;
  if (answers.has(normalize(ageben))) return store({ ...row, ageben, gloss, outcome: "exact", why: "", cost });
  const accepted = item.answers.length ? ["", "Accepted answers, any of which is right (others may be too):", ...item.answers.map((a) => `- ${glossOf(a)}`)] : [];
  const verdict = await call(() =>
    judge.complete({ system: JUDGE_SYSTEM, prompt: [`English: "${item.english}"`, ...accepted, "", `Translation: ${gloss}`].join("\n"), schema: VERDICT }),
  );
  const { sentence, why } = verdict.structured as { sentence: "same" | "partly" | "wrong"; why: string };
  return store({ ...row, ageben, gloss, outcome: sentence, why, cost: cost + (verdict.cost ?? 0) });
}

let paid = 0;
function store(row: Row): Row {
  paid += row.cost;
  appendFileSync(RESULTS, JSON.stringify(row) + "\n");
  return row;
}

const previous = new Map<string, Row>();
if (existsSync(RESULTS)) {
  for (const line of readFileSync(RESULTS, "utf8").split("\n").filter(Boolean)) {
    const row = JSON.parse(line) as Row;
    if (row.key) previous.set(row.key, row);
  }
}

if (flags.dry) {
  for (const item of items) {
    const chars = taskText([{ english: item.english, analysis: analyzeEnglish(sources.data, item.english) }], sources).length;
    console.log(`${item.source}\t${item.band}\t${chars} chars\t${item.english}`);
  }
  console.log(`reference ${reference.length} chars, sent as the system prompt`);
  process.exit(0);
}
mkdirSync(OUT, { recursive: true });
const rows: Row[] = [];
const failed: { item: TestItem; error: string }[] = [];
async function work(queue: TestItem[]) {
  for (let item = queue.shift(); item; item = queue.shift()) {
    try {
      rows.push(await run(item));
    } catch (error) {
      // The report lists the sentence, and the rest of the paid run goes on.
      if (!(error instanceof CallFailedError)) throw error;
      failed.push({ item, error: error.message });
    }
  }
}
// One sentence first, alone, so the rest find the reference in the provider's cache.
await work(items.slice(0, 1));
const rest = items.slice(1);
await Promise.all(Array.from({ length: Number(flags.concurrency) }, () => work(rest)));

// ---------------------------------------------------------------------------------------------
// Report

const MISS: Record<Outcome, number> = { exact: 0, same: 0, partly: 0.5, wrong: 1, "no-parse": 1 };
const missOf = (some: readonly Row[]) => (some.length ? `${Math.round((100 * some.reduce((sum, r) => sum + MISS[r.outcome], 0)) / some.length)}%` : "-");
const share = (some: readonly Row[], test: (r: Row) => boolean) => `${Math.round((100 * some.filter(test).length) / (some.length || 1))}%`;
const summary = (["checkpoint", "wild"] as const).flatMap((set) => {
  const some = rows.filter((r) => r.set === set);
  if (!some.length) return [];
  const levels = BANDS.map((b) => `${b} ${missOf(some.filter((r) => r.band === b))}`).join(", ");
  const outcomes = (Object.keys(MISS) as Outcome[]).map((o) => `${o} ${some.filter((r) => r.outcome === o).length}`).join(", ");
  return [`${set}: ${some.length} sentences, miss ${missOf(some)} (${levels}); ${outcomes}; spelled on the first try ${share(some, (r) => r.first)}`];
});
const head = `Model \`${writer.model.id}\`, judge \`${judge.model.id}\`, seed ${flags.seed}, vocabulary ${flags.vocabulary}. This run's calls cost $${paid.toFixed(2)}.`;
const report = [
  "# English helper model evaluation",
  "",
  head,
  "",
  "A miss counts exact and same 0, partly 0.5, wrong and no-parse 1.",
  "",
  ...summary.map((line) => `- ${line}`),
  "",
  "## Misses",
  "",
  ...rows
    .filter((r) => MISS[r.outcome] > 0)
    .sort((a, b) => MISS[b.outcome] - MISS[a.outcome] || a.source.localeCompare(b.source))
    .flatMap((r) => [`### ${r.source} (${r.band}): ${r.outcome}`, "", `- English: "${r.english}"`, ...r.answers.map((a) => `- Accepted: \`${glossOf(a)}\``), `- Gloss: \`${r.gloss}\``, `- Why: ${r.why}`, ""]),
  ...(failed.length ? ["## Calls that failed", "", ...failed.map((f) => `- ${f.item.source}: ${f.error}`)] : []),
];
writeFileSync(join(OUT, "report.md"), report.join("\n") + "\n");
console.log([head, ...summary, `Report: ${join(OUT, "report.md")}`].join("\n"));
if (failed.length) {
  console.log(`${failed.length} failed; run it again to finish them`);
  process.exitCode = 1;
}
