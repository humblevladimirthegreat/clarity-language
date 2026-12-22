/**
 * The simulated learner of the dossier (docs/meta/design-search.md#dossier): a model drafts the one teaching paragraph
 * and the two examples the easy-to-use criterion asks for (docs/meta/feature-criteria.md#easy-to-use), then the
 * fresh-reader test (../fresh-reader.ts) runs on that draft alone, and the share of the candidate's witnesses the fresh
 * reader gave as accepted sentences goes into the dossier beside the draft. Both calls go through the spending guard
 * (spending.ts) and refuse inside a run or under verify; the callers are passed in, so the tests call no model.
 */
import { mkdirSync } from "node:fs";

import type { DrillContext } from "../../../src/forms/drill.js";
import { DEFAULT_INVENTORY, respellText } from "../../../src/forms/respell.js";
import { tmpPath } from "../../../src/tmp-paths.js";
import { withRetry, type CompleteResult } from "../models/provider.js";
import { modelCaller, resolveModelName } from "../models/registry.js";
import { buildPrompt, FRESH_READER_SYSTEM, parseReply, PREDICTIONS_SCHEMA, refusal } from "../fresh-reader.js";
import { buildCandidate } from "./build.js";
import type { BuildRecord, LearnerDraft, LearnerResult } from "./build-record.js";
import type { Candidate, Design } from "./cost.js";
import { movedSets } from "./oracle.js";
import { callTokens, estimateCallUsd, guardSpend, logCall, replyCost, spentLine, type PlannedCall } from "./spending.js";
import { sweepPlacements } from "./sweep.js";

/** The model that drafts and reads, a tier, as the fresh-reader command's default (scripts/fresh-reader.ts). */
export const LEARNER_MODEL = "standard";
/** Sentences of each verdict the fresh reader is asked for, as the fresh-reader command's default. */
export const LEARNER_COUNT = 4;

const STEP = "simulated learner";

/** One model call: a system prompt, a prompt and a schema in, the reply out. */
export type Caller = (system: string, prompt: string, schema: object) => Promise<CompleteResult>;

/** The simulated learner refused in this environment: inside a run or under verify, where no paid call is made. */
export class LearnerRefusal extends Error {}

// ── Witnesses ──

const acceptTexts = (candidate: Candidate): string[] => (candidate.rows?.add ?? []).flatMap((a) => a.row.accept.map((w) => (typeof w === "string" ? w : w.text)));

/**
 * The candidate's witnesses as the candidate spells them, sorted, each once. A searched candidate's: the sweep's
 * placements over the sets it moves, each respelled to the candidate, and the accept witnesses of the rows it adds. A
 * structural candidate's code lives in its worktree, so nothing is built: only the accept witnesses of its added rows.
 */
export function candidateWitnesses(record: BuildRecord, design: Design, ctx: DrillContext): string[] {
  const out = acceptTexts(record.candidate);
  if (record.kind === "searched") {
    const built = buildCandidate(record.candidate, ctx);
    for (const p of sweepPlacements(design, movedSets(ctx.tables.inventory, built.tables.inventory))) out.push(respellText(p.text, DEFAULT_INVENTORY, built.to));
  }
  return [...new Set(out)].sort();
}

// ── Draft ──

export const DRAFT_SYSTEM =
  "You write the learner-facing grammar of a constructed language, Ageben, in the house style of its grammar sections: " +
  "plain English addressed to a learner, every Ageben word or sentence in backticks, no talk of the design or its history. " +
  "Answer only with the JSON the schema asks for.";

export const DRAFT_SCHEMA = {
  type: "object",
  properties: {
    paragraph: { type: "string" },
    examples: {
      type: "array",
      minItems: 2,
      maxItems: 2,
      items: { type: "object", properties: { ageben: { type: "string" }, english: { type: "string" } }, required: ["ageben", "english"] },
    },
  },
  required: ["paragraph", "examples"],
};

/** The candidate's trade as lines, set → job → new spelling. */
function tradeLines(candidate: Candidate): string {
  const lines = Object.entries(candidate.trade ?? {}).flatMap(([set, byJob]) => Object.entries(byJob).map(([job, form]) => `- ${set}: ${job} → \`${form}\``));
  return lines.length ? lines.join("\n") : "(none)";
}

/** The prompt of the draft call: the move, its inventory change and its row change, then the task. */
export function draftPrompt(record: BuildRecord): string {
  const rows = record.candidate.rows;
  const rowChange = rows && ((rows.remove?.length ?? 0) > 0 || (rows.add?.length ?? 0) > 0) ? JSON.stringify(rows) : "(none)";
  return [
    "## The change",
    "",
    record.move,
    "",
    "## Inventory change (set: job → new spelling)",
    "",
    tradeLines(record.candidate),
    "",
    "## Row change (JSON: row ids removed, rows added with their file)",
    "",
    rowChange,
    "",
    "## Task",
    "",
    "Write what a learner needs to use the grammar as it is after this change: one teaching paragraph, as a grammar section would put it, " +
      "and two example sentences that show it, each as `ageben` (the Ageben alone) and `english` (what it means). " +
      "Teach the language as it stands after the change; never say what it was before. Use only spellings the change or its rows give.",
  ].join("\n");
}

/** The draft a reply gives (its structured output, or JSON in its text); a reply without the shape throws, saying what it lacks. */
export function readDraft(reply: Pick<CompleteResult, "structured" | "text">): LearnerDraft {
  const bad = (why: string): never => {
    throw new Error(`${STEP} draft: malformed reply: ${why}`);
  };
  let body = reply.structured;
  if (body === undefined) {
    const json = reply.text.match(/\{[\s\S]*\}/)?.[0];
    if (!json) bad("no JSON object");
    try {
      body = JSON.parse(json!);
    } catch {
      bad("its JSON does not parse");
    }
  }
  const { paragraph, examples } = (body ?? {}) as { paragraph?: unknown; examples?: unknown };
  if (typeof paragraph !== "string" || !paragraph.trim()) bad("no paragraph");
  if (!Array.isArray(examples)) return bad("no `examples` array");
  if (examples.length !== 2) bad(`${examples.length} example(s), not two`);
  const read = examples.map((e: { ageben?: unknown; english?: unknown } | null, i) => {
    const text = (k: "ageben" | "english"): string => (typeof e?.[k] === "string" && e[k].trim() ? e[k].trim() : bad(`example ${i + 1} has no ${k}`));
    return { ageben: text("ageben"), english: text("english") };
  });
  return { paragraph: (paragraph as string).trim(), examples: read };
}

/** The draft as the section the fresh reader reads: the paragraph, then each example with its English. */
export function draftSection(draft: LearnerDraft): string {
  return [draft.paragraph, "", ...draft.examples.map((e) => `- \`${e.ageben.replaceAll("`", "")}\`: ${e.english}`)].join("\n");
}

// ── Estimate ──

/** Output tokens the draft is allowed. */
const DRAFT_OUTPUT = 1000;
/** Characters of the draft the fresh reader reads back as input, about `DRAFT_OUTPUT` tokens. */
const DRAFT_CHARS = 4000;
/** Output tokens one prediction is allowed. */
const OUTPUT_PER_PREDICTION = 150;

/** The draft call and the fresh-reader call as the estimator reads them: prompt lengths and output allowances. */
export function learnerCalls(record: BuildRecord, count: number = LEARNER_COUNT): PlannedCall[] {
  return [
    { promptChars: DRAFT_SYSTEM.length + draftPrompt(record).length, output: DRAFT_OUTPUT },
    { promptChars: FRESH_READER_SYSTEM.length + buildPrompt("", "", { count }).length + DRAFT_CHARS, output: OUTPUT_PER_PREDICTION * 2 * count },
  ];
}

/** The estimated dollars of the draft call and the fresh-reader call, from the shared estimator. */
export function estimateLearner(model: string, record: BuildRecord, count: number = LEARNER_COUNT): number {
  return estimateCallUsd(model, learnerCalls(record, count));
}

// ── Run ──

const norm = (s: string): string => s.trim().replace(/\s+/g, " ");

/**
 * Drafts the candidate's paragraph and examples, then has the fresh reader predict from the draft alone. Refuses
 * (`LearnerRefusal`) inside a run or under verify before anything else; the estimate is logged and guarded before any
 * call, so `OverCapError` is thrown with none made; what was spent is logged beside it after.
 */
export async function simulatedLearner(
  record: BuildRecord,
  witnesses: readonly string[],
  opts: { draftCall: Caller; readerCall: Caller; overCap: boolean; env?: NodeJS.ProcessEnv; log?: (line: string) => void; model?: string; count?: number },
): Promise<LearnerResult> {
  const why = refusal(opts.env ?? process.env);
  if (why) throw new LearnerRefusal(`${STEP}: ${why}`);
  const model = opts.model ?? LEARNER_MODEL;
  const count = opts.count ?? LEARNER_COUNT;
  const log = opts.log ?? console.log;
  const id = resolveModelName(model).id;
  const estimateUsd = estimateLearner(model, record, count);
  log(`${STEP}: ${record.id}, a draft call and a fresh-reader call, model ${id}`);
  guardSpend(STEP, estimateUsd, opts.overCap, log);
  const draftReply = await opts.draftCall(DRAFT_SYSTEM, draftPrompt(record), DRAFT_SCHEMA);
  const draft = readDraft(draftReply);
  const readerReply = await opts.readerCall(FRESH_READER_SYSTEM, buildPrompt("", draftSection(draft), { count }), PREDICTIONS_SCHEMA);
  const predictions = parseReply(`${STEP} ${record.id}`, readerReply);
  const accepted = new Set(predictions.filter((p) => p.verdict === "accept").map((p) => norm(p.sentence)));
  const predicted = witnesses.filter((w) => accepted.has(norm(w)));
  const spentUsd = replyCost(STEP, draftReply) + replyCost(STEP, readerReply);
  log(spentLine(STEP, estimateUsd, spentUsd));
  return { draft, predictions, witnesses: [...witnesses], predicted, estimateUsd, spentUsd };
}

/**
 * The real caller: the model's one-shot call through the registry (a tier or an alias; the Claude CLI runs from an
 * empty directory), retried on failure, each attempt logged
 * (`logCall`) with its estimate: the draft's output allowance for the draft call, the predictions' at `count` for the
 * fresh reader's.
 */
export function claudeCaller(model: string = LEARNER_MODEL, count: number = LEARNER_COUNT): Caller {
  const empty = tmpPath("state", "design-search-learner", "empty");
  mkdirSync(empty, { recursive: true });
  const caller = modelCaller(model, { cwd: empty });
  return (system, prompt, schema) =>
    withRetry(async (attempt) => {
      const reply = await caller.complete({ system, prompt, schema });
      const output = system === DRAFT_SYSTEM ? DRAFT_OUTPUT : OUTPUT_PER_PREDICTION * 2 * count;
      logCall(STEP, callTokens(system.length + prompt.length, output), reply, attempt);
      return reply;
    });
}

/** The dossier's line: how many of the candidate's witnesses the fresh reader predicted. */
export function shareLine(r: LearnerResult): string {
  if (r.witnesses.length === 0) return "simulated learner: the candidate has no witnesses, so there is no share to give";
  return `simulated learner: the fresh reader predicted ${r.predicted.length} of ${r.witnesses.length} witnesses (${Math.round((100 * r.predicted.length) / r.witnesses.length)}%)`;
}
