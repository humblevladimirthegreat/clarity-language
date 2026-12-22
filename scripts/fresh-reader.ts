#!/usr/bin/env tsx
/**
 * The fresh-reader test (docs/meta/procedures/fresh-reader.md): for each named section, a model that reads it as a
 * learner does predicts sentences the grammar accepts and rejects, and the parser scores them. Calls a paid model, so
 * it costs money: it runs on request only, refuses inside a run or under `verify`, and nothing in the build or
 * `npm test` calls it. Output goes to `tmp/state/fresh-reader/` (gitignored; paid results, never cleaned):
 * `replies.jsonl` (each reply by model and prompt, reused by a rerun), and `report.md`.
 */
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { defineCli } from "../src/define-cli.mjs";
import { loadDefaultTables } from "../src/parse/default-tables.js";
import { REPO_ROOT } from "../src/repo-paths.js";
import { tmpPath } from "../src/tmp-paths.js";
import { withRetry } from "./lib/models/provider.js";
import { costKnown, modelCaller, ModelIdUnsetError, UnknownModelError, type ModelCaller } from "./lib/models/registry.js";
import {
  askSection,
  buildPrompt,
  changedRefs,
  parseRef,
  readingContext,
  recordedCaller,
  refName,
  refusal,
  reportLines,
  sectionText,
  type CallRecord,
  type SectionRef,
  type SectionResult,
} from "./lib/fresh-reader.js";

const wholeNumber = (value: string) => /^\d+$/.test(value) || "a whole number";

const cli = defineCli({
  summary:
    "The fresh-reader test: for each section, a model reads the agent summaries of the reading path up to it and the\n" +
    "section's prose, tables and examples (never its own summary or row block), predicts sentences the grammar accepts\n" +
    "and rejects, and the parser scores them. Calls a paid model, so it costs money; refuses inside a run or under\n" +
    "`npm run verify`. Writes tmp/state/fresh-reader/: replies.jsonl (replies by model and prompt, reused by a rerun)\n" +
    "and report.md. Procedure: docs/meta/procedures/fresh-reader.md.",
  flags: {
    changed: { type: "string", value: "REV", help: "also every section `npm run changed-sections -- REV` lists (the page lead left out)" },
    "dry-run": { type: "boolean", help: "print each section's prompt and make no call" },
    model: { type: "string", value: "M", default: "standard", help: "the model that reads the section: a tier or an alias (npm run models)" },
    count: { type: "string", value: "N", default: "4", check: wholeNumber, help: "sentences to ask for of each verdict, per section" },
    retries: { type: "string", value: "N", default: "2", check: wholeNumber, help: "times to ask again for predictions dropped for a word the lexicon lacks" },
    fresh: { type: "boolean", help: "ignore recorded replies and call again" },
  },
  args: [{ name: "sections", optional: true, variadic: true, help: "sections as PAGE#ID, PAGE a path or a file name (clause.md#role-letters)" }],
  exits: { 0: "the report written (mismatches are findings, not failures)", 1: "a section is missing or a reply is malformed" },
});

const { flags, args } = cli.parse(process.argv.slice(2));
const why = refusal(process.env);
if (why) cli.refuse(why);

const refs: SectionRef[] = [];
try {
  refs.push(...args.sections.map((arg) => parseRef(arg)));
  if (flags.changed) {
    const listed = spawnSync("npx", ["--no-install", "tsx", "scripts/changed-sections.ts", "--json", flags.changed], { cwd: REPO_ROOT, encoding: "utf8" });
    if (listed.status !== 0) throw new Error(`changed-sections ${flags.changed} failed: ${listed.stderr.trim()}`);
    refs.push(...changedRefs(JSON.parse(listed.stdout) as { page: string; id: string }[]));
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
if (refs.length === 0) cli.refuse("wants a section (PAGE#ID) or --changed REV");

const COUNT = Number(flags.count);
const OUT = tmpPath("state", "fresh-reader");
mkdirSync(join(OUT, "empty"), { recursive: true });
let caller: ModelCaller;
try {
  caller = modelCaller(flags.model, { cwd: join(OUT, "empty") });
} catch (error) {
  if (error instanceof UnknownModelError || error instanceof ModelIdUnsetError) cli.refuse(`--model: ${error.message}`);
  throw error;
}
if (!costKnown(caller.model)) cli.refuse(`--model ${flags.model}: ${caller.model.id} has no price and its provider reports no cost, so the run's cost could not be counted`);
// The concrete id keys the recorded replies and names the model in the report.
const MODEL = caller.model.id;
const calls: CallRecord[] = [];
const call = recordedCaller((system, prompt, schema) => withRetry(() => caller.complete({ system, prompt, schema })), MODEL, join(OUT, "replies.jsonl"), calls, flags.fresh);
const tables = loadDefaultTables();

const results: SectionResult[] = [];
for (const ref of refs) {
  const name = refName(ref);
  try {
    const markdown = readFileSync(join(REPO_ROOT, ref.page), "utf8");
    const section = sectionText(markdown, ref);
    let context: string;
    try {
      context = readingContext(ref, markdown, section.line);
    } catch (error) {
      // fallback: a listed section on a page off the reading path is skipped and reported; a named one is an error
      if (!flags.changed || args.sections.some((a) => a.endsWith(`#${ref.id}`))) throw error;
      console.error(`skipped ${name}: off the reading path`);
      continue;
    }
    if (flags["dry-run"]) {
      console.log(`===== ${name}\n${buildPrompt(context, section.text, { count: COUNT })}\n`);
      continue;
    }
    const result = await askSection(name, context, section.text, call, tables, { count: COUNT, retries: Number(flags.retries) });
    results.push(result);
    process.stderr.write(`${name}: ${result.scored.length} scored, ${result.scored.filter((s) => s.outcome === "mismatch").length} mismatch(es)\n`);
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
}
if (flags["dry-run"]) process.exit(0);

const report = join(OUT, "report.md");
writeFileSync(report, reportLines(results, calls, MODEL).join("\n") + "\n");
const cost = calls.filter((c) => !c.cached).reduce((sum, c) => sum + c.cost, 0);
console.log(`${results.length} section(s), ${results.reduce((n, r) => n + r.scored.filter((s) => s.outcome === "mismatch").length, 0)} mismatch(es), ${calls.length} call(s), $${cost.toFixed(2)} this run. Report: ${report}`);
