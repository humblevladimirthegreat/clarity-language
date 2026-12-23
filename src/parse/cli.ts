#!/usr/bin/env node
/**
 * The `scripts/parse.mjs` command: parses each Ageben input and prints its morph gloss or error and its unknown
 * words, or the parse tree, rejection ids, constructions, reading-order check or an LLM translation prompt.
 */

import { readFileSync } from "node:fs";

import { classifyAgebenSpan, wordSpanConstructions } from "../lint/ageben-docs.js";
import { orderRegistry } from "../lint/construction-order.js";
import { formatLater, laterConstructions, orderPoint, stageLearningOrder } from "../lint/draft-order.js";
import { cli, parseArgsOrExit } from "./cli-args.js";
import { describeError, describeUnknown, rejectionOf, reportInput } from "./cli-report.js";
import { parse, parseWithTables } from "./index.js";
import { loadDefaultTables } from "./default-tables.js";
import { errorShape } from "./inspect.js";
import { unknownWords } from "./lexicon-check.js";
import { loadPromptContext } from "./llm-examples.js";
import { promptForPassage } from "./llm-passage.js";
import { withShape } from "../forms/word-shape-rows.js";
import { isParseRejection } from "./try-parse.js";

const { checkAmbiguity, constructions, checkLexicon, llmPrompt, loose, examples, json, rejections, at, args } = parseArgsOrExit(process.argv.slice(2));

// Each argument is one input; `-` (or no arguments with piped stdin) reads one input per line.
const readStdin = args.includes("-") || (args.length === 0 && !process.stdin.isTTY);
const inputs = [
  ...args.filter((arg) => arg !== "-"),
  ...(readStdin ? readFileSync(0, "utf8").split("\n") : []),
]
  .map((text) => text.trim())
  .filter(Boolean);

if (inputs.length === 0) cli.refuse("give at least one Ageben input, or - to read them from stdin");

if (llmPrompt) {
  try {
    const tables = loadDefaultTables();
    const prompt = promptForPassage(inputs, tables, loadPromptContext(tables), { loose, examples });
    process.stdout.write(prompt);
  } catch (error) {
    console.error(withShape(error instanceof Error ? error.message : String(error), errorShape(error)));
    process.exit(1);
  }
} else if (!json) {
  const tables = loadDefaultTables();
  // `--at`: the learning-order check of lint:ageben, run on drafts at one point.
  let draftOrder: { check: (ids: readonly string[]) => string[] } | undefined;
  if (at !== undefined) {
    const order = stageLearningOrder();
    const registry = orderRegistry(tables.overlays.values());
    let point: ReturnType<typeof orderPoint>;
    try {
      point = orderPoint(order, at);
    } catch (error) {
      console.error(error instanceof Error ? error.message : String(error));
      process.exit(1);
    }
    draftOrder = { check: (ids) => laterConstructions(order, registry, point, ids).map((later) => formatLater(later, point)) };
  }
  let failed = false;
  for (const input of inputs) {
    const report = reportInput(input, tables, { checkAmbiguity, constructions, checkLexicon, rejections });
    if (draftOrder) {
      let ids: readonly string[] = [];
      try {
        // A lone word (one word, no period) is a word span to lint:ageben, which counts its token id and every id the word carries.
        if (classifyAgebenSpan(input) === "word") ids = wordSpanConstructions(input, tables);
        else ids = parseWithTables(input, tables, { constructions: true }).constructions ?? [];
      } catch (error) {
        // The report already shows the parse error.
        if (!isParseRejection(error)) throw error;
      }
      const lines = draftOrder.check(ids);
      for (const line of lines) report.lines.push(`  ${line}`);
      if (lines.length > 0) report.failed = true;
    }
    console.log(report.lines.join("\n"));
    if (report.failed) failed = true;
  }
  if (failed) process.exit(1);
} else if (inputs.length === 1) {
  try {
    const result = parse(inputs[0]!, undefined, { checkAmbiguity, constructions });
    console.log(JSON.stringify(result, null, 2));
    if (checkLexicon) {
      const unknown = unknownWords(result);
      for (const word of unknown) console.error(describeUnknown(word));
      if (unknown.length > 0) process.exit(1);
    }
  } catch (error) {
    console.error(describeError(error, { rejections }));
    process.exit(1);
  }
} else {
  let failed = false;
  const results = inputs.map((input) => {
    try {
      const result = parse(input, undefined, { checkAmbiguity, constructions });
      if (checkLexicon) {
        const unknown = unknownWords(result);
        if (unknown.length > 0) {
          failed = true;
          return { input, result, unknownWords: unknown };
        }
      }
      return { input, result };
      // fallback: user input that is reported: each failure is printed for its input, so one bad input does not end the batch.
    } catch (error) {
      failed = true;
      const message = error instanceof Error ? error.message : String(error);
      const id = rejections ? rejectionOf(error) : undefined;
      return id === undefined ? { input, error: message } : { input, error: message, rejection: id };
    }
  });
  console.log(JSON.stringify(results, null, 2));
  if (failed) process.exit(1);
}
