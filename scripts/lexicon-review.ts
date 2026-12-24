#!/usr/bin/env node
/**
 * LLM-driven lexicon review with a local model (LM Studio).
 *
 * The model only sees English: every check is one atomic question about a concrete / abstract /
 * mnemonic tuple or a word pair. Results are a triage queue for a human; nothing here edits
 * the lexicon CSVs. Plan: docs/meta/lexicon-review.md.
 */
import { mkdirSync, writeFileSync, existsSync } from "node:fs";

import { defineCli } from "../src/define-cli.mjs";
import { concreteAbstractCollide } from "../src/lexicon-published-lint.js";
import { REPO_ROOT } from "../src/repo-paths.js";
import {
  chatCompletion,
  chatCompletionJson,
  checkLlmHealth,
  embedTexts,
  type LlmClientConfig,
} from "./lib/models/adapters/openai-compatible.js";
import { ModelIdUnsetError, serverConfigOf, UnknownModelError, type ResolvedModel } from "./lib/models/registry.js";
import { loadProjectEnv } from "./lib/load-env.js";
import { CHECKS, getCheck } from "./lib/lexicon-review-checks.js";
import { goldPath, readGold, sampleForGold, scoreCalibration } from "./lib/lexicon-review-calibrate.js";
import {
  clusterMessages,
  clusterPairs,
  countByKind,
  embeddingPairs,
  exactPairs,
  parseClusterResponse,
} from "./lib/lexicon-review-pairs.js";
import {
  buildTriage,
  evaluate,
  formatWorst,
  readTriage,
  serializeTriage,
  triagePath,
  withBiasTags,
  type Finding,
} from "./lib/lexicon-review-report.js";
import {
  DEFAULT_REVIEW_MODEL,
  NotChatModelError,
  llmAsk,
  modelTag,
  reviewModel,
  runCheck,
  selectSubjects,
  type Reasoning,
} from "./lib/lexicon-review-runner.js";
import { ReviewStore, storedTag } from "./lib/lexicon-review-store.js";
import {
  REVIEW_DIR,
  allSubjects,
  loadLexiconData,
  pairsPath,
} from "./lib/lexicon-review-subjects.js";
import type { Check, Subject } from "./lib/lexicon-review-types.js";

const REASONING: Reasoning[] = ["none", "low", "medium", "high", "default"];

const number = (value: string) => Number.isFinite(Number(value)) || "a number";
const checkIds = (list: boolean) => (value: string) =>
  value === "all" ||
  (list ? value.split(",") : [value]).every((id) => CHECKS.some((c) => c.id === id.trim())) ||
  `${list ? "check ids, comma-separated, or all" : "a check id"} (${CHECKS.map((c) => c.id).join(", ")})`;

const model = {
  type: "string",
  value: "NAME",
  help:
    "the model, a tier or an alias with an OpenAI-compatible provider (default: local, the LM Studio model whose id is\n" +
    "LEXICON_REVIEW_MODEL, else LM_STUDIO_MODEL; `ping` lists loaded models)",
} as const;
const reasoning = {
  type: "string",
  value: "LEVEL",
  choices: REASONING,
  help: "the model's reasoning effort (default: LEXICON_REVIEW_REASONING, else none; none is about 6x faster)",
} as const;
const asked = { model, reasoning };

const cli = defineCli({
  summary:
    "LLM-driven lexicon review with a local model (LM Studio). The model only sees English: every check is one atomic\n" +
    "question about a concrete / abstract / mnemonic tuple or a word pair. Results are a triage queue for a human;\n" +
    "nothing here edits the lexicon CSVs. Plan: docs/meta/lexicon-review.md.\n" +
    "Env: LM_STUDIO_BASE_URL, LM_STUDIO_MODEL (or LEXICON_REVIEW_MODEL), LEXICON_REVIEW_EMBED_MODEL.",
  commands: {
    ping: {
      summary: "Checks the LM Studio server and lists its loaded models.",
      flags: {
        "smoke-test": { type: "boolean", help: "also ask the model for one short reply" },
        model,
      },
      exits: { 0: "the server answered", 1: "the server or the model failed" },
    },
    calibrate: {
      summary: "Writes a gold.jsonl skeleton to label (--sample), or scores the labeled gold against the model.",
      flags: {
        sample: { type: "string", value: "N", check: number, help: "write a skeleton of N entries per check instead of scoring" },
        seed: { type: "string", value: "S", check: number, help: "the sampling seed (default 1)" },
        force: { type: "boolean", help: "with --sample, overwrite gold.jsonl, discarding its labels" },
        ...asked,
      },
      args: [{ name: "checks", check: checkIds(true), help: "check ids, comma-separated, or all" }],
      exits: { 0: "the skeleton written or the scores printed", 1: ["gold.jsonl exists (without --force)", "the model or a file failed"] },
    },
    run: {
      summary:
        "Asks the model one check over its subjects, caching each answer. By default adaptive: the 2nd pass only near\n" +
        "the flag boundary.",
      flags: {
        limit: { type: "string", value: "N", check: number, help: "ask about at most N subjects" },
        only: { type: "string", value: "A,B", help: "only these subject keys, comma-separated" },
        "single-pass": { type: "boolean", help: "one pass per subject, never a second" },
        full: { type: "boolean", help: "two passes for every subject" },
        ...asked,
      },
      args: [{ name: "check", check: checkIds(false), help: "the check id" }],
      exits: { 0: "the check ran", 1: ["the check has no subjects (run pairs or run bias-prone first)", "the model failed"] },
    },
    pairs: {
      summary: "Writes the word pairs the pair checks ask about: spelling-based, then by embeddings or a synonym scan.",
      flags: {
        embed: { type: "boolean", help: "add pairs by embedding similarity (LEXICON_REVIEW_EMBED_MODEL)" },
        scan: { type: "boolean", help: "add pairs from one synonym-scan prompt over every abstract" },
        "min-sim": { type: "string", value: "X", check: number, help: "with --embed, the least similarity of a pair (default 0.85)" },
        "max-pairs": { type: "string", value: "N", check: number, help: "with --embed, at most N row pairs (default 300)" },
        "max-overlay": { type: "string", value: "N", check: number, help: "with --embed, at most N overlay pairs (default 100)" },
        ...asked,
      },
      exits: { 0: "the pairs written", 1: "the model failed" },
    },
    report: {
      summary: "Prints the worst findings of each check from the cached answers.",
      flags: {
        worst: { type: "string", value: "N", check: number, help: "how many findings per check (default 30)" },
        ...asked,
      },
      args: [{ name: "checks", check: checkIds(true), help: "check ids, comma-separated, or all" }],
      exits: { 0: "the findings printed" },
    },
    triage: {
      summary: "Writes the triage queue from every check's cached answers, keeping human_decision and notes.",
      flags: asked,
      exits: { 0: "the triage queue written" },
    },
    status: {
      summary: "Counts each check's subjects by status from the cached answers.",
      flags: asked,
      exits: { 0: "the counts printed" },
    },
  },
  exits: {
    1: "the run failed",
    2: [
      "a bad argument",
      "no model set (LM_STUDIO_MODEL or --model) for a command that calls the model, or for one that reads cached results when they hold no tag or several",
      "--model names no tier or alias, or one whose provider is not OpenAI-compatible",
    ],
  },
});

const parsed = cli.parse(process.argv.slice(2));

loadProjectEnv(REPO_ROOT);

type Args = { command: string; positional: string[]; flags: Map<string, string | true> };

function parseArgs(): Args {
  const flags = new Map<string, string | true>();
  for (const { name, value } of parsed.given) flags.set(name, Array.isArray(value) ? value.join(",") : value);
  const positional = Object.values(parsed.args as Record<string, string>);
  return { command: parsed.command, positional, flags };
}

const flagStr = (a: Args, name: string): string | undefined => {
  const v = a.flags.get(name);
  return typeof v === "string" ? v : undefined;
};
const flagNum = (a: Args, name: string, fallback: number): number => {
  const v = flagStr(a, name);
  if (v === undefined) return fallback;
  const n = Number(v);
  if (!Number.isFinite(n)) throw new Error(`--${name} must be a number`);
  return n;
};

const NO_MODEL =
  "no model set: set LM_STUDIO_MODEL or LEXICON_REVIEW_MODEL (e.g. qwen/qwen3.8-27b), or pass --model; `ping` lists loaded models";

/**
 * The model `--model` names (default `local`) through the registry, or `null` when it is `local` left at its default
 * with no id set; refuses a name the registry does not know and one the chat API cannot reach.
 */
function modelOf(args: Args): { model: ResolvedModel; config: LlmClientConfig } | null {
  const name = flagStr(args, "model");
  try {
    return reviewModel(name);
  } catch (error) {
    if (error instanceof ModelIdUnsetError && name === undefined) return null;
    if (error instanceof ModelIdUnsetError) cli.refuse(`${NO_MODEL} (${error.message})`, {}, args.command);
    if (error instanceof UnknownModelError || error instanceof NotChatModelError) cli.refuse(error.message, {}, args.command);
    throw error;
  }
}

/** For a command that calls the model: refuses when no model is set. */
function config(args: Args): LlmClientConfig {
  return (modelOf(args) ?? cli.refuse(NO_MODEL, {}, args.command)).config;
}

/**
 * For a command that reads cached results only: the set model's tag, else the one tag the stored results were asked
 * under; refuses when no model is set and the stores hold none, or several.
 */
function readTag(args: Args): string {
  const set = modelOf(args);
  if (set) return modelTag(set.model.id, reasoningOf(args));
  const found = storedTag(CHECKS.map((check) => new ReviewStore(check.id)));
  return "refusal" in found ? cli.refuse(found.refusal, {}, args.command) : found.tag;
}

/** `none` skips the thinking trace (about 6x faster); calibrate before trusting it over `default`. */
function reasoningOf(args: Args): Reasoning {
  const value = flagStr(args, "reasoning") ?? process.env["LEXICON_REVIEW_REASONING"] ?? "none";
  if (!REASONING.includes(value as Reasoning)) throw new Error(`--reasoning must be one of ${REASONING.join(", ")}`);
  return value as Reasoning;
}

/** Model id plus reasoning setting: the tag results are cached and looked up under. */
function tagOf(args: Args, cfg: LlmClientConfig): string {
  return modelTag(cfg.model, reasoningOf(args));
}

function checksFrom(arg: string | undefined): Check[] {
  if (!arg) throw new Error(`Name a check: ${CHECKS.map((c) => c.id).join(", ")}`);
  return arg === "all" ? CHECKS : arg.split(",").map((id) => getCheck(id.trim()));
}

/** Subjects with `bias-image` inputs filled in from the current `bias-prone` results. */
function subjectsFor(model: string): Subject[] {
  const subjects = allSubjects(loadLexiconData());
  const biasStore = new ReviewStore("bias-prone");
  const findings = evaluate(getCheck("bias-prone"), subjects, model, biasStore);
  return withBiasTags(subjects, findings);
}

async function cmdPing(args: Args): Promise<void> {
  const cfg = modelOf(args)?.config ?? serverConfigOf(DEFAULT_REVIEW_MODEL);
  const health = await checkLlmHealth(cfg);
  console.log(`Base URL: ${health.baseUrl}\nModel: ${cfg.model || "(not set)"}\nHealth: ${health.ok ? "ok" : "failed"}`);
  for (const id of health.models) console.log(`  - ${id}${id === cfg.model ? " *" : ""}`);
  if (health.error) throw new Error(health.error);
  if (args.flags.has("smoke-test")) {
    const reply = await chatCompletion(
      config(args),
      [{ role: "user", content: 'Reply with exactly: {"status":"ok"}' }],
      { temperature: 0, maxTokens: 512 },
    );
    console.log(`Smoke test: ${reply.slice(0, 120)}`);
  }
}

function status(args: Args): void {
  const tag = readTag(args);
  const subjects = subjectsFor(tag);
  console.log("check".padEnd(24), "subjects".padStart(8), "flagged".padStart(8), "unstable".padStart(9), "missing".padStart(8), "error".padStart(6));
  for (const check of CHECKS) {
    const findings = evaluate(check, subjects, tag, new ReviewStore(check.id));
    const n =(s: string) => findings.filter((f) => f.result.status === s).length;
    console.log(
      check.id.padEnd(24),
      String(findings.length).padStart(8),
      String(n("flagged")).padStart(8),
      String(n("unstable")).padStart(9),
      String(n("missing")).padStart(8),
      String(n("error")).padStart(6),
    );
  }
}

async function cmdRun(args: Args): Promise<void> {
  const cfg = config(args);
  const check = checksFrom(args.positional[0])[0]!;
  const store = new ReviewStore(check.id);
  const only = flagStr(args, "only");
  const limit = flagStr(args, "limit");
  const subjects = subjectsFor(tagOf(args, cfg));
  const singlePass = args.flags.has("single-pass");
  const full = args.flags.has("full");
  const variants: Array<0 | 1> = singlePass ? [0] : [0, 1];
  const mode = singlePass ? "single pass" : full ? "2 passes" : "adaptive 2nd pass";
  const picked = selectSubjects({ check, subjects });
  if (picked.length === 0) {
    const hint = check.kind === "pair" ? " Run `pairs` first." : check.id === "bias-image" ? " Run `run bias-prone` first." : "";
    throw new Error(`No subjects for ${check.id}.${hint}`);
  }
  console.log(`${check.id}: ${picked.length} subjects, ${mode}, model ${tagOf(args, cfg)}`);
  const summary = await runCheck({
    check,
    subjects,
    model: tagOf(args, cfg),
    store,
    ask: llmAsk(cfg, reasoningOf(args)),
    variants,
    adaptive: !singlePass && !full,
    limit: limit ? Number(limit) : undefined,
    only: only ? new Set(only.split(",")) : undefined,
    onProgress: ({ done, total, etaMs }) => {
      if (done % 25 === 0 || done === total) {
        console.log(`  ${done}/${total}  eta ${(etaMs / 60000).toFixed(1)} min`);
      }
    },
  });
  console.log(`done: asked ${summary.asked}, cached ${summary.cached}, errors ${summary.errors}`);
}

async function cmdCalibrate(args: Args): Promise<void> {
  const cfg = config(args);
  const checks = checksFrom(args.positional[0]);
  const subjects = subjectsFor(tagOf(args, cfg));
  const sample = flagStr(args, "sample");

  if (sample !== undefined) {
    if (existsSync(goldPath()) && !args.flags.has("force")) {
      throw new Error(`${goldPath()} exists; pass --force to overwrite (this discards labels).`);
    }
    const lines = checks.flatMap((check) => {
      const pool = selectSubjects({ check, subjects });
      const suspect = (s: Subject) =>
        Boolean(s.data["abstract"] && concreteAbstractCollide(s.data["concrete"] ?? "", s.data["abstract"])) ||
        (s.data["mnemonic"] ?? "").split(/\s+/).length < 4;
      return sampleForGold(pool, [check.id], Number(sample), flagNum(args, "seed", 1), suspect);
    });
    mkdirSync(REVIEW_DIR, { recursive: true });
    writeFileSync(goldPath(), `${lines.map((l) => JSON.stringify(l)).join("\n")}\n`, "utf8");
    console.log(`Wrote ${lines.length} entries to ${goldPath()}. Set "label" to good | bad | borderline, then rerun without --sample.`);
    return;
  }

  const gold = readGold();
  for (const check of checks) {
    const entries = gold.filter((g) => g.check === check.id && g.label);
    const bySubject = new Map(subjects.filter((s) => s.kind === check.kind).map((s) => [s.key, s]));
    const store = new ReviewStore(check.id);
    const targets = entries.map((e) => bySubject.get(e.key)).filter((s): s is Subject => Boolean(s));
    await runCheck({ check, subjects: targets, model: tagOf(args, cfg), store, ask: llmAsk(cfg, reasoningOf(args)) });
    const findings = new Map(evaluate(check, targets, tagOf(args, cfg), store).map((f) => [f.subject.key, f]));
    const result = scoreCalibration(
      entries.map((e) => ({
        key: e.key,
        label: e.label as "good" | "bad" | "borderline",
        flagged: findings.get(e.key)?.result.status === "flagged",
      })),
    );
    console.log(
      `${check.id}: n=${result.n} accuracy=${result.accuracy.toFixed(2)} recall=${result.recall.toFixed(2)} precision=${result.precision.toFixed(2)} → ${result.verdict}`,
    );
    if (result.falsePositives.length) console.log(`  false positives: ${result.falsePositives.join(" ")}`);
    if (result.misses.length) console.log(`  misses: ${result.misses.join(" ")}`);
  }
}

async function cmdPairs(args: Args): Promise<void> {
  const data = loadLexiconData();
  const map = exactPairs(data);
  console.log(`spelling-based: ${JSON.stringify(countByKind(map))}`);
  const cfg = config(args);

  if (args.flags.has("embed")) {
    const model = process.env["LEXICON_REVIEW_EMBED_MODEL"] ?? "text-embedding-nomic-embed-text-v1.5";
    await embeddingPairs(
      data,
      (texts) => embedTexts(cfg, model, texts),
      {
        maxRowPairs: flagNum(args, "max-pairs", 300),
        maxOverlayPairs: flagNum(args, "max-overlay", 100),
        minSim: flagNum(args, "min-sim", 0.85),
      },
      map,
    );
    console.log(`after embeddings (${model}): ${JSON.stringify(countByKind(map))}`);
  }

  if (args.flags.has("scan")) {
    const words = [...new Set(data.published.map((r) => r.abstract).filter(Boolean))].sort();
    console.log(`synonym scan: ${words.length} unique abstracts in one prompt`);
    const groups = await chatCompletionJson(
      cfg,
      clusterMessages(words),
      { temperature: 0, maxTokens: 16384, seed: 1, reasoningEffort: reasoningOf(args) === "default" ? undefined : (reasoningOf(args) as "none" | "low" | "medium" | "high") },
      (v) => parseClusterResponse(v, new Set(words)),
    );
    clusterPairs(data, groups, map);
    console.log(`after scan (${groups.length} groups): ${JSON.stringify(countByKind(map))}`);
  }

  mkdirSync(REVIEW_DIR, { recursive: true });
  const lines = [...map.values()].sort((a, b) => a.key.localeCompare(b.key)).map((s) => JSON.stringify(s));
  writeFileSync(pairsPath(), `${lines.join("\n")}\n`, "utf8");
  console.log(`Wrote ${lines.length} pairs to ${pairsPath()}`);
}

function cmdReport(args: Args): void {
  const tag = readTag(args);
  const subjects = subjectsFor(tag);
  for (const check of checksFrom(args.positional[0])) {
    const findings = evaluate(check, subjects, tag, new ReviewStore(check.id));
    console.log(`${formatWorst(check, findings, flagNum(args, "worst", 30))}\n`);
  }
}

function cmdTriage(args: Args): void {
  const tag = readTag(args);
  const subjects = subjectsFor(tag);
  const perCheck: Array<{ check: Check; findings: Finding[] }> = CHECKS.map((check) => ({
    check,
    findings: evaluate(check, subjects, tag, new ReviewStore(check.id)),
  }));
  const rows = buildTriage(perCheck, readTriage());
  mkdirSync(REVIEW_DIR, { recursive: true });
  writeFileSync(triagePath(), serializeTriage(rows), "utf8");
  const subjectsFlagged = new Set(rows.map((r) => r.key)).size;
  console.log(`Wrote ${rows.length} findings for ${subjectsFlagged} subjects to ${triagePath()} (human_decision / notes preserved).`);
}

async function main(): Promise<void> {
  const args = parseArgs();
  switch (args.command) {
    case "ping":
      return cmdPing(args);
    case "run":
      return cmdRun(args);
    case "calibrate":
      return cmdCalibrate(args);
    case "pairs":
      return cmdPairs(args);
    case "report":
      return cmdReport(args);
    case "triage":
      return cmdTriage(args);
    case "status":
      return status(args);
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
