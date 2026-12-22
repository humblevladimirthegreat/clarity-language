/**
 * Entry for the published parser bundle (`/tools/ageben.mjs`, built by
 * [agent-bundle.ts](../../scripts/lib/agent-bundle.ts)): the browser parser with the lexicon and
 * the translation prompt's doc examples inlined, so an agent can run it with no repo and no network;
 * and the permissions check ([agent-permissions.md](../../docs/meta/agent-permissions.md)), whose solver loads on its first call.
 * Importable from Node, Deno, Bun, or a browser; run directly with Node it is a small CLI.
 */
import { defineCli } from "../define-cli.mjs";
import type { Turn } from "../interpret/log.js";
import { createClassifyTables, inspectText, morphGlossLine, type InspectResult } from "../parse/browser.js";
import { reportInput } from "../parse/cli-report.js";
import { promptForPassage } from "../parse/llm-passage.js";
import type { PromptContext } from "../parse/llm-prompt.js";
import { parseWithTables } from "../parse/parse-core.js";
import { isParseRejection } from "../parse/try-parse.js";
import type { ParseResult } from "../parse/types.js";
import { unknownWordsWith, type UnknownWord } from "../parse/unknown-words.js";
import { canonicalText as canonicalWith } from "./permissions/canonical.js";
import { checkPermission as checkWith, type CheckOptions, type PermissionResult } from "./permissions/check.js";
import { type ToolCall } from "./permissions/act.js";
import { askState as askWith, type AskStateOptions, type StateAnswer } from "./permissions/readback.js";
// Resolved by the bundle build: the three lexicon CSVs and the prompt context as JSON-safe data.
import { compoundsCsv, contextData, overlaysCsv, publishedCsv } from "ageben:data";

const tables = createClassifyTables(publishedCsv, overlaysCsv, compoundsCsv);

const promptContext: PromptContext = {
  index: contextData.index.map((pair) => ({ ...pair, source: "" })),
  labelGlosses: new Map(contextData.labelGlosses),
  readers: new Map(contextData.readers),
};

/** What checking one input gives: whether it parses, its morph gloss or the error, and the unknown words. */
export type CheckResult = {
  input: string;
  /** The input parses (its gloss may still fail, with `error` set). */
  ok: boolean;
  /** Bracketed morph gloss, when the input parses and every word has a sense. */
  gloss?: string;
  /** One-line parse error. */
  error?: string;
  /** Words that parse but are not in the lexicon. */
  unknown: UnknownWord[];
};

/** Parse one input: its morph gloss, or the error, plus words the lexicon does not know. */
export function check(input: string): CheckResult {
  let result: ParseResult;
  try {
    result = parseWithTables(input, tables);
  } catch (error) {
    if (!isParseRejection(error)) throw error;
    return { input, ok: false, error: firstLine(error), unknown: [] };
  }
  const unknown = unknownWordsWith(result, tables);
  try {
    return { input, ok: true, gloss: morphGlossLine(input, tables, { strict: true }), unknown };
  } catch (error) {
    if (!isParseRejection(error)) throw error;
    return { input, ok: true, error: `no gloss: ${firstLine(error)}`, unknown };
  }
}

/** The same report `parse.mjs` prints for one input: the input, then its gloss or error lines. */
export function report(input: string): string {
  return reportInput(input, tables, { checkAmbiguity: false, constructions: false, checkLexicon: false }).lines.join(
    "\n",
  );
}

/** The parse tree. Throws on a parse error. */
export function parseTree(input: string): ParseResult {
  return parseWithTables(input, tables);
}

/** Per-word inspect data, as the Inspect page shows it. */
export function inspect(input: string): InspectResult {
  return inspectText(input, tables);
}

/**
 * A prompt asking an LLM to translate `inputs` into English (several inputs are one passage), the
 * same as the Inspect page's Copy Translation Prompt. Throws when an input does not parse.
 */
export function translationPrompt(inputs: string | readonly string[], options: { loose?: boolean; examples?: number } = {}): string {
  const list = typeof inputs === "string" ? inputs.split("\n").map((line) => line.trim()).filter(Boolean) : inputs;
  return promptForPassage(list, tables, promptContext, options);
}

export type { Basis, CheckOptions, DecidingRecord, PermissionResult, Silence, Unread } from "./permissions/check.js";
export type { ActionClass, ResourceKind, ToolCall } from "./permissions/act.js";
export type { Question } from "./permissions/question.js";
export type { AskStateOptions, StateAnswer } from "./permissions/readback.js";
export type { Turn } from "../interpret/log.js";

/**
 * Check one tool call against a log of Ageben turns, a policy and a conversation, with the built-in lexicon: allow,
 * deny or ask, with the records that decided it (docs/meta/agent-permissions.md). The call's `kind` and `folders` are
 * the facts a grant over a set needs, given to the solver alone (docs/meta/agent-permissions.md#sets).
 */
export function checkPermission(turns: readonly Turn[], call: ToolCall, options: Omit<CheckOptions, "tables"> = {}): Promise<PermissionResult> {
  return checkWith(turns, call, { ...options, tables });
}

/**
 * Answer a yes / no, fill or why question about the state of a log of Ageben turns, with the built-in lexicon
 * (docs/meta/agent-permissions.md#reading-back).
 */
export function askState(turns: readonly Turn[], question: string, options: Omit<AskStateOptions, "tables"> = {}): Promise<StateAnswer> {
  return askWith(turns, question, { ...options, tables });
}

/** The state of a log of Ageben turns as its canonical text, with the built-in lexicon (docs/meta/agent-permissions.md#canonical-text). */
export function canonicalText(turns: readonly Turn[]): string {
  return canonicalWith(turns, { tables });
}

function firstLine(error: unknown): string {
  return (error instanceof Error ? error.message : String(error)).split("\n")[0]!;
}

type NodeProcess = {
  argv: string[];
  exitCode?: number;
  stdin: AsyncIterable<unknown>;
  stdout: { write(text: string): void };
  stderr: { write(text: string): void };
};

/** True when Node runs this file directly (not when it is imported). */
function runAsCli(proc: NodeProcess | undefined): proc is NodeProcess {
  const script = proc?.argv?.[1];
  if (!script || !import.meta.url.startsWith("file:")) return false;
  const self = decodeURIComponent(new URL(import.meta.url).pathname).replace(/^\/([A-Za-z]:)/, "$1");
  return self === script.replace(/\\/g, "/");
}

async function cli(proc: NodeProcess): Promise<void> {
  const spec = defineCli({
    summary:
      "Print each input, then its morph gloss or a one-line error, then words the lexicon does not know. Import it instead for check(), report(), parseTree(), inspect() and translationPrompt().",
    flags: {
      prompt: { type: "boolean", help: "Print a prompt that asks an LLM to translate the inputs (several inputs make one passage)." },
      loose: { type: "boolean", help: "With --prompt: ask for the sentence only, no note." },
      examples: {
        type: "string",
        value: "N",
        check: (value) => (/^\d+$/.test(value) ? true : "a whole number"),
        help: "With --prompt: how many doc examples to show (default 4; 0 for none).",
      },
      json: { type: "boolean", help: "Print check() results as JSON." },
    },
    args: [{ name: "TEXT", help: "An Ageben text; `-` reads one input per line from stdin.", variadic: true }],
    exits: { 1: "an input does not parse, or the prompt cannot be built" },
  });
  const io = {
    argv1: proc.argv[1]!,
    out: (text: string) => void proc.stdout.write(text),
    err: (text: string) => void proc.stderr.write(text),
    exit: (code: number): never => {
      throw new Exit(code);
    },
  };
  let parsed;
  try {
    parsed = spec.parse(proc.argv.slice(2), io);
  } catch (error) {
    if (!(error instanceof Exit)) throw error;
    proc.exitCode = error.code;
    return;
  }
  const { prompt, loose, json } = parsed.flags;
  const examples = parsed.flags.examples === undefined ? undefined : Number(parsed.flags.examples);
  const inputs: string[] = [];
  for (const arg of parsed.args.TEXT) {
    if (arg === "-") {
      let text = "";
      for await (const chunk of proc.stdin) text += String(chunk);
      inputs.push(...text.split("\n").map((line) => line.trim()).filter(Boolean));
    } else inputs.push(arg);
  }
  const refuse = (message: string): void => {
    try {
      spec.refuse(message, io);
    } catch (error) {
      if (!(error instanceof Exit)) throw error;
      proc.exitCode = error.code;
    }
  };
  if (inputs.length === 0) return refuse("no input");
  if (prompt && json) return refuse("--prompt prints text; it does not combine with --json");
  if (!prompt && (loose || examples !== undefined)) return refuse("--loose and --examples go with --prompt");
  if (prompt) {
    try {
      proc.stdout.write(translationPrompt(inputs, { loose, ...(examples !== undefined && { examples }) }));
    } catch (error) {
      if (!isParseRejection(error)) throw error;
      proc.stderr.write(`${firstLine(error)}\n`);
      proc.exitCode = 1;
    }
    return;
  }
  const results = inputs.map(check);
  if (json) proc.stdout.write(`${JSON.stringify(results.length === 1 ? results[0] : results, null, 2)}\n`);
  else proc.stdout.write(`${inputs.map(report).join("\n")}\n`);
  if (results.some((result) => !result.ok)) proc.exitCode = 1;
}

/** Thrown by the injected `exit`, so `cli` can set the exit code and return instead of ending the process. */
class Exit {
  constructor(readonly code: number) {}
}

const proc = (globalThis as { process?: NodeProcess }).process;
if (runAsCli(proc)) await cli(proc);
