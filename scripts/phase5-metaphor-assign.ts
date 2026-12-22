#!/usr/bin/env node
/**
 * Phase 5: two-pass LLM metaphor assignment (Approach B — target lemma): propose candidates for a lemma,
 * review them, and apply the human's decision to lexicon-published.csv.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

import { escapeCsvField, parseCsv } from "../src/csv.js";
import { defineCli } from "../src/define-cli.mjs";
import {
  chunkEmptyRowsRandom,
  enrichPass2Candidates,
  getEmptyRows,
  getUsedMetaphors,
  isValidLemma,
  loadPublishedRows,
  mergePass1Picks,
  normalizeLemma,
  publishedPath,
  selectGoldExamples,
  slugLemma,
  stagingPathForLemma,
  validateApply,
  type Pass1Pick,
  type StagingFile,
} from "./lib/metaphor-assign-data.js";
import {
  chatCompletion,
  chatCompletionJson,
  checkLlmHealth,
  extractJsonPayload,
  type LlmClientConfig,
} from "./lib/models/adapters/openai-compatible.js";
import { ModelIdUnsetError, openAiConfigOf, resolveModelName } from "./lib/models/registry.js";
import { localServerConfig } from "./lib/lexicon-review-runner.js";
import {
  parsePass1Response,
  parsePass2Response,
  pass1SystemPrompt,
  pass1UserPrompt,
  pass2SystemPrompt,
  pass2UserPrompt,
} from "./lib/metaphor-assign-prompts.js";
import { loadProjectEnv } from "./lib/load-env.js";
import { REPO_ROOT, dataPath } from "../src/repo-paths.js";

const lemmaFlag = { type: "string", value: "WORD", help: "the target lemma (required)" } as const;
const integer = (least?: number) => (value: string) =>
  (Number.isInteger(Number(value)) && (least === undefined || Number(value) >= least)) ||
  (least === undefined ? "an integer" : `an integer >= ${least}`);

const cli = defineCli({
  summary:
    "Phase 5: two-pass LLM metaphor assignment (Approach B — target lemma).\n" +
    "Calls the model alias local (LM Studio), never a paid tier.\n" +
    "Env: LM_STUDIO_BASE_URL, LM_STUDIO_MODEL (else METAPHOR_ASSIGN_MODEL), OPENAI_API_KEY.",
  commands: {
    propose: {
      summary: "Pass 1 (random chunks → pool 50) + Pass 2 (top 5 + mnemonics), saved to the lemma's staging file.",
      flags: {
        lemma: lemmaFlag,
        seed: { type: "string", value: "N", default: "42", check: integer(), help: "the seed for the random chunks" },
        chunks: { type: "string", value: "N", default: "5", check: integer(1), help: "how many chunks pass 1 asks about" },
        "per-chunk": { type: "string", value: "N", default: "10", check: integer(1), help: "rows per chunk" },
        pass: { type: "string", value: "PASS", default: "all", choices: ["1", "2", "all"], help: "run only pass 1, only pass 2, or both" },
      },
      exits: { 0: "the staging file written", 1: ["the lemma is invalid or already assigned", "pass 2 alone with an empty pass 1 pool", "the model failed"] },
    },
    review: {
      summary: "Prints the top-5 table for human review.",
      flags: { lemma: lemmaFlag },
      exits: { 0: "the table printed", 1: "the lemma has no staging file" },
    },
    apply: {
      summary: "Writes the human accept decision to lexicon-published.csv.",
      flags: {
        lemma: lemmaFlag,
        "dry-run": { type: "boolean", help: "print the change instead of writing it" },
      },
      exits: { 0: "the decision applied (or REVIEW: no change)", 1: ["the lemma has no staging file", "the staging decision is not valid", "the chosen row was not found"] },
    },
    ping: {
      summary: "Checks the LM Studio server and lists its models.",
      flags: { "smoke-test": { type: "boolean", help: "also send one chat completion" } },
      exits: { 0: "the server answered", 1: "the server or the model failed" },
    },
  },
});

const assignDir = dataPath("phase5-assign");

type CliArgs = {
  command: "propose" | "review" | "apply" | "ping";
  lemma: string;
  seed: number;
  chunks: number;
  perChunk: number;
  pass: "1" | "2" | "all";
  dryRun: boolean;
  smokeTest: boolean;
};

function parseArgs(argv: string[]): CliArgs {
  const parsed = cli.parse(argv);
  const args: CliArgs = { command: parsed.command, lemma: "", seed: 42, chunks: 5, perChunk: 10, pass: "all", dryRun: false, smokeTest: false };
  if (parsed.command === "ping") return { ...args, smokeTest: parsed.flags["smoke-test"] };
  args.lemma = parsed.flags.lemma ?? "";
  if (!args.lemma) cli.refuse(`${parsed.command}: --lemma=WORD is required`);
  if (parsed.command === "apply") args.dryRun = parsed.flags["dry-run"];
  if (parsed.command === "propose") {
    const { seed, chunks, "per-chunk": perChunk, pass } = parsed.flags;
    return { ...args, seed: Number(seed), chunks: Number(chunks), perChunk: Number(perChunk), pass: pass as CliArgs["pass"] };
  }
  return args;
}

function loadStaging(lemma: string): StagingFile | null {
  const path = stagingPathForLemma(lemma);
  if (!existsSync(path)) return null;
  return JSON.parse(readFileSync(path, "utf8")) as StagingFile;
}

function saveStaging(lemma: string, staging: StagingFile): string {
  mkdirSync(assignDir, { recursive: true });
  const path = stagingPathForLemma(lemma);
  writeFileSync(path, `${JSON.stringify(staging, null, 2)}\n`, "utf8");
  return path;
}

function emptyStaging(lemma: string, model: string, seed: number): StagingFile {
  return {
    lemma: normalizeLemma(lemma),
    model,
    seed,
    pass1: { chunk_count: 0, per_chunk_top: 0, chunks: [], pool: [] },
    pass2: { candidates: [], gold_examples: [], recommend_review: false },
    human: { decision: null, chosen_rank: null, mnemonic_final: null, notes: "" },
  };
}

async function runPass1(
  config: LlmClientConfig,
  staging: StagingFile,
  chunkCount: number,
  perChunkTop: number,
): Promise<void> {
  const rows = loadPublishedRows();
  const empty = getEmptyRows(rows);
  if (empty.length === 0) {
    throw new Error("No empty abstract rows in lexicon-published.csv");
  }

  const rowByEmoji = new Map(rows.map((r) => [r.emoji, r]));
  const chunks = chunkEmptyRowsRandom(empty, staging.seed, chunkCount);

  console.log(
    `Pass 1: ${empty.length} empty rows → ${chunks.length} chunks (seed=${staging.seed})`,
  );

  const chunkResults: Array<{
    chunk_index: number;
    row_count: number;
    picks: Pass1Pick[];
  }> = [];

  for (let chunkIndex = 0; chunkIndex < chunks.length; chunkIndex++) {
    const chunkRows = chunks[chunkIndex]!;
    const used = [...getUsedMetaphors(rows)];
    const messages = [
      { role: "system" as const, content: pass1SystemPrompt() },
      {
        role: "user" as const,
        content: pass1UserPrompt(staging.lemma, chunkRows, perChunkTop, used),
      },
    ];
    const picks = await chatCompletionJson(
      config,
      messages,
      { temperature: 0.5 },
      parsePass1Response,
    );
    console.log(`  chunk ${chunkIndex + 1}/${chunks.length}: ${picks.length} picks`);
    chunkResults.push({
      chunk_index: chunkIndex,
      row_count: chunkRows.length,
      picks,
    });
  }

  const allPicks: Pass1Pick[] = chunkResults.flatMap((c) => c.picks);
  const pool = mergePass1Picks(allPicks, rowByEmoji, 50);

  staging.pass1 = {
    chunk_count: chunkCount,
    per_chunk_top: perChunkTop,
    chunks: chunkResults,
    pool,
  };

  console.log(`Pass 1 pool: ${pool.length} rows (from ${allPicks.length} raw picks)`);
}

async function runPass2(config: LlmClientConfig, staging: StagingFile): Promise<void> {
  const pool = staging.pass1.pool;
  if (pool.length === 0) {
    throw new Error("Pass 1 pool is empty — run propose --pass=1 first");
  }

  const rows = loadPublishedRows();
  const rowByEmoji = new Map(rows.map((r) => [r.emoji, r]));
  const filled = rows.filter((r) => r.abstract);
  const gold = selectGoldExamples(filled, staging.lemma, staging.seed, 5);
  const used = [...getUsedMetaphors(rows)];

  const messages = [
    { role: "system" as const, content: pass2SystemPrompt() },
    {
      role: "user" as const,
      content: pass2UserPrompt(staging.lemma, pool, gold, used),
    },
  ];

  const response = await chatCompletionJson(
    config,
    messages,
    { temperature: 0.15 },
    parsePass2Response,
  );

  const candidates = enrichPass2Candidates(response.candidates, rowByEmoji);
  staging.pass2 = {
    candidates,
    gold_examples: gold,
    recommend_review: response.recommend_review,
  };

  console.log(`Pass 2: ${candidates.length} candidates (recommend_review=${response.recommend_review})`);
}

function cmdReview(lemma: string): void {
  const staging = loadStaging(lemma);
  if (!staging) {
    throw new Error(`No staging file for lemma "${lemma}" (${stagingPathForLemma(lemma)})`);
  }

  console.log(`Lemma: ${staging.lemma}`);
  console.log(`Model: ${staging.model}  Seed: ${staging.seed}`);
  console.log(`Pass 1 pool size: ${staging.pass1.pool.length}`);
  if (staging.pass2.recommend_review) {
    console.log("Model recommends REVIEW (no strong fit)");
  }
  console.log("");

  const header = ["rank", "emoji", "literal", "subgroup", "teach", "mnemonic"];
  const widths = [4, 4, 18, 16, 5, 50];
  console.log(header.map((h, i) => h.padEnd(widths[i]!)).join("  "));
  console.log(widths.map((w) => "-".repeat(w)).join("  "));

  for (const c of staging.pass2.candidates) {
    const cols = [
      String(c.rank),
      c.emoji,
      c.literal.slice(0, widths[2]!),
      c.subgroup.slice(0, widths[3]!),
      String(c.teachability),
      c.mnemonic.slice(0, widths[5]!),
    ];
    console.log(cols.map((v, i) => v.padEnd(widths[i]!)).join("  "));
  }

  console.log("");
  console.log("Human review: edit staging JSON — set human.chosen_rank (1-5),");
  console.log('human.decision to "accept" or "REVIEW", optional human.mnemonic_final.');
  console.log(`File: ${stagingPathForLemma(lemma)}`);
}

function writePublishedCsv(rows: Record<string, string>[], fieldnames: string[]): void {
  const out = [
    fieldnames.join(","),
    ...rows.map((row) => fieldnames.map((h) => escapeCsvField(row[h] ?? "")).join(",")),
  ].join("\n");
  writeFileSync(publishedPath(), `${out}\n`, "utf8");
}

function cmdApply(lemma: string, dryRun: boolean): void {
  const staging = loadStaging(lemma);
  if (!staging) {
    throw new Error(`No staging file for lemma "${lemma}"`);
  }

  const content = readFileSync(publishedPath(), "utf8");
  const { rows } = parseCsv(content, publishedPath());
  const fieldnames = ["emoji", "concrete", "root", "abstract", "mnemonic", "english_by_pos", "english_aliases", "core"];
  const published = loadPublishedRows();
  const validation = validateApply(staging, published);

  for (const w of validation.warnings) {
    console.warn(`Warning: ${w}`);
  }

  if (!validation.ok) {
    throw new Error(validation.errors.join("; "));
  }

  if (staging.human.decision === "REVIEW") {
    console.log(`Lemma "${staging.lemma}": human decision is REVIEW — no CSV changes.`);
    return;
  }

  const emoji = validation.emoji!;
  const mnemonic = validation.mnemonic!;
  let updated = false;

  for (const row of rows) {
    if ((row["emoji"] ?? "") === emoji) {
      row["abstract"] = staging.lemma;
      row["mnemonic"] = mnemonic;
      updated = true;
      break;
    }
  }

  if (!updated) {
    throw new Error(`Row not found for emoji ${emoji}`);
  }

  if (dryRun) {
    console.log(`[dry-run] Would set ${emoji} abstract=${staging.lemma} mnemonic=${mnemonic}`);
    return;
  }

  writePublishedCsv(rows, fieldnames);
  console.log(`Applied ${staging.lemma} → ${emoji} in ${publishedPath()}`);
}

async function ensureLlmHealthy(config: LlmClientConfig): Promise<void> {
  const health = await checkLlmHealth(config);
  if (!health.ok) {
    throw new Error(
      health.error ??
        `LM Studio health check failed for ${health.baseUrl}. Run \`npm run metaphor-assign -- ping\`.`,
    );
  }
}

/** The model this tool calls: the alias `local` (LM Studio, never a paid tier), through the registry. */
const MODEL = "local";

/** The `local` model's chat config, or `null` when neither LM_STUDIO_MODEL nor METAPHOR_ASSIGN_MODEL sets its id. */
function localConfig(): LlmClientConfig | null {
  try {
    return openAiConfigOf(resolveModelName(MODEL));
  } catch (error) {
    if (error instanceof ModelIdUnsetError) return null;
    throw error;
  }
}

/** For a command that calls the model: refuses when its id is not set. */
function requireLocalConfig(): LlmClientConfig {
  const config = localConfig();
  if (config) return config;
  throw new Error(
    [
      "LM_STUDIO_MODEL or METAPHOR_ASSIGN_MODEL is required.",
      "Example: export LM_STUDIO_MODEL=qwen/qwen3.6-27b",
      "Run `npm run metaphor-assign -- ping` to list models from LM Studio.",
    ].join(" "),
  );
}

async function cmdPing(smokeTest: boolean): Promise<void> {
  const config = localConfig() ?? localServerConfig();
  const health = await checkLlmHealth(config);

  console.log(`Base URL: ${health.baseUrl}`);
  console.log(`Model: ${config.model || "(not set)"}`);
  console.log(`Health: ${health.ok ? "ok" : "failed"}`);

  if (health.models.length > 0) {
    console.log("\nAvailable models:");
    for (const id of health.models) {
      const marker = id === config.model ? " *" : "";
      console.log(`  - ${id}${marker}`);
    }
  }

  if (!config.model) {
    console.log("\nSet LM_STUDIO_MODEL to one of the ids above.");
  }

  if (health.error) {
    console.error(`\nError: ${health.error}`);
    process.exit(1);
  }

  if (!smokeTest) return;

  if (!config.model) {
    throw new Error("LM_STUDIO_MODEL is required for --smoke-test");
  }

  console.log("\nSmoke test: sending chat completion...");
  const reply = await chatCompletion(
    config,
    [
      { role: "system", content: "Reply with JSON only." },
      { role: "user", content: 'Return exactly: {"status":"ok"}' },
    ],
    { temperature: 0, maxTokens: 512 },
  );
  console.log(`Response: ${reply.slice(0, 200)}`);
  const problem = smokeReplyProblem(reply);
  if (problem !== null) throw new Error(`Smoke test failed: ${problem}`);
  console.log("Smoke test passed.");
}

/** What is wrong with the smoke test's reply, null when it is the JSON object `{"status":"ok"}` asked for. */
function smokeReplyProblem(reply: string): string | null {
  let value: unknown;
  try {
    value = JSON.parse(extractJsonPayload(reply));
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    return `the reply is not JSON (${error.message})`;
  }
  if (typeof value !== "object" || value === null || Array.isArray(value)) return "the reply is not a JSON object";
  const status = (value as Record<string, unknown>)["status"];
  return status === "ok" ? null : `the reply's status is ${JSON.stringify(status)}, not "ok"`;
}

async function cmdPropose(args: CliArgs): Promise<void> {
  const lemma = normalizeLemma(args.lemma);
  if (!isValidLemma(lemma)) {
    throw new Error(`Invalid lemma format: ${lemma} (expected lowercase word or hyphenated lemma)`);
  }

  const rows = loadPublishedRows();
  const used = getUsedMetaphors(rows);
  if (used.has(lemma)) {
    throw new Error(`Lemma "${lemma}" is already assigned in lexicon-published.csv`);
  }

  const config = requireLocalConfig();
  await ensureLlmHealthy(config);
  const existing = loadStaging(lemma);
  const staging =
    existing ??
    emptyStaging(lemma, config.model, args.seed);

  staging.lemma = lemma;
  staging.model = config.model;
  if (args.pass === "1" || args.pass === "all") {
    staging.seed = args.seed;
  }

  if (args.pass === "1" || args.pass === "all") {
    await runPass1(config, staging, args.chunks, args.perChunk);
  }

  if (args.pass === "2" || args.pass === "all") {
    if (args.pass === "2" && staging.pass1.pool.length === 0) {
      throw new Error("Pass 1 pool empty — run propose --pass=1 first");
    }
    await runPass2(config, staging);
    staging.human = { decision: null, chosen_rank: null, mnemonic_final: null, notes: "" };
  }

  const path = saveStaging(lemma, staging);
  console.log(`Wrote ${path}`);
  console.log(`Run: npm run metaphor-assign -- review --lemma=${slugLemma(lemma)}`);
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  loadProjectEnv(REPO_ROOT);

  switch (args.command) {
    case "propose":
      await cmdPropose(args);
      break;
    case "review":
      cmdReview(args.lemma);
      break;
    case "apply":
      cmdApply(args.lemma, args.dryRun);
      break;
    case "ping":
      await cmdPing(args.smokeTest);
      break;
    default:
      throw new Error(`Unknown command: ${args.command}`);
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
