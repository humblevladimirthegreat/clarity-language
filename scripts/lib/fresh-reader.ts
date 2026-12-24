/**
 * The fresh-reader test (docs/meta/procedures/fresh-reader.md): a model reads a grammar section as a learner does
 * (the agent summaries of the reading path up to it, then its prose, tables and examples, never its own summary or
 * row block), predicts sentences the grammar accepts and rejects, and the parser scores each prediction. A mismatch
 * is a place to look, not a verdict. The command is `scripts/fresh-reader.ts`; this module holds everything it does
 * but the paid call, so the tests run from recorded replies with no key.
 */
import { createHash } from "node:crypto";
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { basename, isAbsolute, join, relative } from "node:path";

import { pageRelPath } from "../../docs/grammar/.vitepress/lib/reading-order.js";
import { outlineMarkdown, summariesDump, throughPages } from "../outline.ts";
import type { ClassifyTables } from "../../src/parse/classify.ts";
import { unknownWords } from "../../src/parse/lexicon-check.ts";
import { GlossLabelError, UnknownWordError } from "../../src/parse/morph-gloss-tables.ts";
import { morphGlossLine } from "../../src/parse/morph-gloss.ts";
import { parseWithTables } from "../../src/parse/parse-core.ts";
import { isParseRejection } from "../../src/parse/try-parse.ts";
import { LEAD_ID, pageSections } from "../../src/lint/sections.ts";
import { GRAMMAR_DIR, REPO_ROOT } from "../../src/repo-paths.ts";
import type { CompleteResult } from "./models/provider.ts";
import { VERIFY_JOB_ENV } from "./verify.ts";

// ── Refusal ──


/** Whether this environment is inside a run: a child of the queue runner, or a phase owner. */
export const insideRun = (env: NodeJS.ProcessEnv): boolean => Boolean(env["RUN_QUEUE_CHILD"] || env["PHASE_OWNER_CONTEXT"]);

/** Why a paid command must not run under `verify`, when this is one of its jobs. */
export const verifyRefusal = (env: NodeJS.ProcessEnv): string | undefined =>
  env[VERIFY_JOB_ENV] ? "refuses to run under npm run verify: it makes paid calls, and runs only on request" : undefined;

/** Why the command must not run in this environment: inside a run or under `verify`; undefined when it may. */
export function refusal(env: NodeJS.ProcessEnv): string | undefined {
  if (insideRun(env)) return "refuses to run inside a run: it makes paid calls, and runs only on request";
  return verifyRefusal(env);
}

// ── Sections ──

/** A section as the command names it: a page under docs/grammar/ (repo-relative) and one of its H2 / H3 ids. */
export type SectionRef = { page: string; id: string };

export const refName = (ref: SectionRef): string => `${basename(ref.page)}#${ref.id}`;

/** `PAGE#ID`, PAGE a path or a file name under docs/grammar/ (`clause.md` finds `beginner/clause.md`). */
export function parseRef(arg: string, grammarDir = GRAMMAR_DIR): SectionRef {
  const hash = arg.lastIndexOf("#");
  if (hash <= 0 || hash === arg.length - 1) throw new Error(`${arg}: wants PAGE#ID`);
  const page = arg.slice(0, hash);
  const candidates = [isAbsolute(page) ? page : join(REPO_ROOT, page), join(grammarDir, pageRelPath(page))];
  const found = candidates.find((path) => existsSync(path));
  if (!found) throw new Error(`${arg}: no page ${page}`);
  return { page: relative(REPO_ROOT, found), id: arg.slice(hash + 1) };
}

/** What the model reads of a section: its 0-based heading line on the page, and its text with every HTML comment (agent summary, row blocks, read-by block), anchor line and heading `{#id}` removed. */
export type SectionText = { line: number; text: string };

/** The section `id` names on a page (its heading id, or an `<a id>` line in it): an H2 or H3 down to the next H2 or H3, as `changed-sections` counts it. */
export function sectionText(markdown: string, ref: SectionRef): SectionText {
  const { sections } = pageSections(markdown);
  const section = sections.find((s) => s.id === ref.id) ?? sections.find((s) => s.lines.some((l) => l.trim() === `<a id="${ref.id}"></a>`));
  if (!section) throw new Error(`${refName(ref)}: no H2 or H3 section with that id`);
  const text = section.lines
    .join("\n")
    .replace(/<!--[\s\S]*?-->/g, "")
    .split("\n")
    .filter((l) => !/^<a id="[^"]*"><\/a>\s*$/.test(l.trim()))
    .map((l) => (/^#{1,6} /.test(l) ? l.replace(/\s*\{#[^}]*\}\s*$/, "") : l))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return { line: section.line, text };
}

/** Markdown heading depth the summaries dump reads (all of them). */
export const DEPTH = 6;

/**
 * The agent summaries of the reading path up to the section: every page before the section's page as
 * `outline --summaries` dumps it, then the section's own page cut before its heading, so neither the section's
 * summary nor its row block, nor anything after it, is shown.
 */
export function readingContext(ref: SectionRef, markdown: string, line: number): string {
  let pages: string[];
  try {
    pages = throughPages(basename(ref.page));
  } catch {
    throw new Error(`${refName(ref)}: the page is off the reading path, so there are no summaries up to it`);
  }
  const before = summariesDump(pages.slice(0, -1), DEPTH);
  const own = outlineMarkdown(ref.page, markdown.split("\n").slice(0, line).join("\n"), { depth: DEPTH, summaries: true });
  return [...before, ...(before.length ? [""] : []), ...own].join("\n");
}

// ── Prompt ──

export const FRESH_READER_SYSTEM =
  "You are learning Ageben, a constructed language, from its grammar. You know only what the text you are given says. " +
  "Answer only with the JSON the schema asks for.";

export const PREDICTIONS_SCHEMA = {
  type: "object",
  properties: {
    predictions: {
      type: "array",
      items: {
        type: "object",
        properties: {
          sentence: { type: "string" },
          verdict: { type: "string", enum: ["accept", "reject"] },
          rests_on: { type: "string" },
          english: { type: "string" },
        },
        required: ["sentence", "verdict", "rests_on"],
      },
    },
  },
  required: ["predictions"],
};

/** What one prompt asks for: how many sentences of each verdict, and the words an earlier reply used that the lexicon lacks. */
export type Ask = { count: number; avoid?: readonly string[] };

/** The prompt for one section: the summaries read so far, the section, then the task. */
export function buildPrompt(context: string, section: string, ask: Ask): string {
  const avoid = ask.avoid?.length
    ? `\n\nThe lexicon has no word ${ask.avoid.map((w) => `\`${w}\``).join(", ")}. Do not use ${ask.avoid.length > 1 ? "them" : "it"}; use only roots the text spells.`
    : "";
  return [
    "## What you have read so far",
    "",
    "The agent summaries of every section before the one you are reading, in reading order:",
    "",
    context,
    "",
    "## The section you are reading",
    "",
    section,
    "",
    "## Task",
    "",
    `From what this section says, write ${ask.count} Ageben sentence(s) you expect the grammar to accept and ${ask.count} you expect it to reject. ` +
      "A sentence to reject breaks exactly one rule the section states; every other part of it is well formed. " +
      "Use only words and roots spelled in the section or the summaries. " +
      "For each, give `sentence` (the Ageben alone), `verdict` (`accept` or `reject`), `rests_on` (the sentence of the section, quoted word for word, that your prediction rests on), " +
      "and for `accept`, `english` (what you expect the sentence to mean)." +
      avoid,
  ].join("\n");
}

// ── Replies ──

/** One prediction: the sentence, accept or reject, the section sentence it rests on, and for accept the English expected. */
export type Prediction = { sentence: string; verdict: "accept" | "reject"; restsOn: string; english?: string };

const nonEmpty = (value: unknown): value is string => typeof value === "string" && value.trim() !== "";

/** The predictions of a reply (its structured output, or JSON in its text); a malformed reply throws an error naming the section. */
export function parseReply(name: string, reply: Pick<CompleteResult, "text" | "structured">): Prediction[] {
  const bad = (why: string): never => {
    throw new Error(`${name}: malformed reply: ${why}`);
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
  const list = (body as { predictions?: unknown } | null)?.predictions;
  if (!Array.isArray(list)) return bad("no `predictions` array");
  return list.map((item: Record<string, unknown>, i) => {
    const at = `prediction ${i + 1}`;
    if (typeof item !== "object" || item === null) return bad(`${at} is not an object`);
    const { sentence, verdict, rests_on: restsOn, english } = item;
    if (!nonEmpty(sentence)) bad(`${at} has no sentence`);
    if (verdict !== "accept" && verdict !== "reject") bad(`${at}: verdict is ${JSON.stringify(verdict)}, not accept or reject`);
    if (!nonEmpty(restsOn)) bad(`${at} names no section sentence it rests on`);
    if (verdict === "accept" && !nonEmpty(english)) bad(`${at} is an accept with no expected English`);
    const p: Prediction = { sentence: (sentence as string).trim(), verdict: verdict as Prediction["verdict"], restsOn: (restsOn as string).trim() };
    if (nonEmpty(english)) p.english = english.trim();
    return p;
  });
}

// ── Scoring ──

/** How the parser met a prediction: `match`, `mismatch`, or `lexicon` (a word the lexicon lacks; dropped and asked again). */
export type Outcome = "match" | "mismatch" | "lexicon";

export type Scored = Prediction & {
  outcome: Outcome;
  /** Whether the parser accepts the sentence (for `lexicon`, whether it parsed apart from the word). */
  accepted: boolean;
  /** The morph gloss line, when the sentence parses and each of its words has a label. */
  reading?: string;
  /** The parser's refusal, when it rejects the sentence. */
  error?: string;
  /** The words the lexicon lacks, for `lexicon`. */
  unknown?: string[];
};

/**
 * The parser's verdict on one prediction. A sentence with a word the lexicon lacks is `lexicon`, whatever the parse
 * says: the parse accepts an unknown root, and a refusal of one (an `UnknownWordError`) says nothing of the rule.
 */
export function scorePrediction(p: Prediction, tables: ClassifyTables): Scored {
  const lexicon = (unknown: string[], accepted: boolean, error?: string): Scored => ({ ...p, outcome: "lexicon", accepted, unknown, ...(error ? { error } : {}) });
  let tree: unknown;
  try {
    tree = parseWithTables(p.sentence, tables);
  } catch (error) {
    if (!isParseRejection(error)) throw error;
    if (error instanceof UnknownWordError) return lexicon([], false, error.message);
    return { ...p, outcome: p.verdict === "reject" ? "match" : "mismatch", accepted: false, error: error.message };
  }
  const unknown = unknownWords(tree).map((w) => w.raw);
  if (unknown.length) return lexicon(unknown, true);
  const accepted: Scored = { ...p, outcome: p.verdict === "accept" ? "match" : "mismatch", accepted: true };
  try {
    return { ...accepted, reading: morphGlossLine(p.sentence, tables) };
  } catch (error) {
    if (error instanceof UnknownWordError) return lexicon([], true, error.message);
    // fallback: the parser accepts some hooks side by side that no label names, and the verdict on them still stands
    if (error instanceof GlossLabelError) return accepted;
    throw error;
  }
}

// ── Asking ──

/** One model call: the system prompt, the prompt and the schema in, the reply with its cost out. */
export type Caller = (system: string, prompt: string, schema: object) => Promise<CompleteResult>;

/** A call as the report counts it: its cost (0 when the provider and the price give none), and whether a recorded reply answered it. */
export type CallRecord = { cost: number; cached: boolean };

/** The recorded replies, one JSON line each: the key of the model (its concrete id) and prompt, and the reply. */
type Recorded = { key: string; reply: { text: string; structured?: unknown; cost: number } };

export const replyKey = (model: string, system: string, prompt: string, reader?: string): string =>
  createHash("sha256").update([model, system, prompt, ...(reader === undefined ? [] : [reader])].join("\0")).digest("hex").slice(0, 16);

/**
 * `call`, answered from the recorded replies in `file` when one has the same model and prompt (a cached reply costs
 * nothing again), and each new reply appended to `file`. `fresh` ignores the recording. `calls` collects each call.
 * `reader` names one of several readers given the same prompt: each has replies of its own.
 */
export function recordedCaller(call: Caller, model: string, file: string, calls: CallRecord[], fresh = false, reader?: string): Caller {
  const recorded = new Map<string, Recorded["reply"]>();
  if (!fresh && existsSync(file)) {
    for (const line of readFileSync(file, "utf8").split("\n").filter(Boolean)) {
      const row = JSON.parse(line) as Recorded;
      recorded.set(row.key, row.reply);
    }
  }
  return async (system, prompt, schema) => {
    const key = replyKey(model, system, prompt, reader);
    const hit = recorded.get(key);
    if (hit) {
      calls.push({ cost: hit.cost, cached: true });
      return { ...hit, model, models: [model], tokens: { input: 0, cacheRead: 0, cacheWrite: 0, output: 0 } };
    }
    const result = await call(system, prompt, schema);
    const cost = result.cost ?? 0;
    calls.push({ cost, cached: false });
    const reply = { text: result.text, structured: result.structured, cost };
    recorded.set(key, reply);
    appendFileSync(file, JSON.stringify({ key, reply } satisfies Recorded) + "\n");
    return result;
  };
}

/** A section's result: its scored predictions, and those dropped for a word the lexicon lacks. */
export type SectionResult = { name: string; scored: Scored[]; dropped: Scored[]; rounds: number };

/** What a section's run needs: the predictions of each verdict to ask for, and how many times to ask again for dropped ones. */
export type AskOptions = { count: number; retries: number };

/**
 * Asks for a section's predictions and scores them. Each prediction that fails only for a lexicon word is dropped,
 * and the model is asked again for as many, told which words to avoid, at most `retries` more times.
 */
export async function askSection(name: string, context: string, section: string, call: Caller, tables: ClassifyTables, opts: AskOptions): Promise<SectionResult> {
  const scored: Scored[] = [];
  const dropped: Scored[] = [];
  const avoid: string[] = [];
  let count = opts.count;
  let rounds = 0;
  while (count > 0 && rounds <= opts.retries) {
    rounds++;
    const reply = await call(FRESH_READER_SYSTEM, buildPrompt(context, section, { count, avoid }), PREDICTIONS_SCHEMA);
    const round = parseReply(name, reply).map((p) => scorePrediction(p, tables));
    scored.push(...round.filter((s) => s.outcome !== "lexicon"));
    const lost = round.filter((s) => s.outcome === "lexicon");
    dropped.push(...lost);
    for (const w of lost.flatMap((s) => s.unknown ?? [])) if (!avoid.includes(w)) avoid.push(w);
    // Ask again for the larger of the two verdicts' losses, so each verdict gets back what it lost.
    count = Math.max(lost.filter((s) => s.verdict === "accept").length, lost.filter((s) => s.verdict === "reject").length);
  }
  return { name, scored, dropped, rounds };
}

/** The sections `changed-sections --json` lists, as refs; the page lead has no section and is left out. */
export function changedRefs(rows: readonly { page: string; id: string }[]): SectionRef[] {
  return rows.filter((r) => r.id !== LEAD_ID).map((r) => ({ page: r.page, id: r.id }));
}

// ── Report ──

const quote = (s: string): string => `\`${s.replaceAll("`", "'")}\``;

/** The report: each section's mismatches with the sentence they rest on, the expected English beside each reading (not scored), and the calls and their cost. */
export function reportLines(results: readonly SectionResult[], calls: readonly CallRecord[], model: string): string[] {
  const out = ["# Fresh-reader report", "", `Model \`${model}\`. A mismatch is a place to look: the prose, the engine or the model may be wrong.`];
  for (const r of results) {
    const mismatches = r.scored.filter((s) => s.outcome === "mismatch");
    out.push("", `## ${r.name}`, "", `${r.scored.length} scored, ${mismatches.length} mismatch(es), ${r.dropped.length} dropped for a word the lexicon lacks, ${r.rounds} call(s).`);
    if (mismatches.length) {
      out.push("", "### Mismatches", "");
      for (const s of mismatches) {
        const parser = s.accepted ? `the parser accepts it, reading ${quote(s.reading ?? "")}` : `the parser rejects it: ${s.error ?? ""}`;
        out.push(`- ${quote(s.sentence)}: predicted ${s.verdict}, ${parser}`, `  - rests on: ${s.restsOn}`);
      }
    }
    const compared = r.scored.filter((s) => s.verdict === "accept" && s.accepted);
    if (compared.length) {
      out.push("", "### Expected English beside the reading (not scored)", "");
      for (const s of compared) out.push(`- ${quote(s.sentence)}: expected "${s.english ?? ""}"; reads ${quote(s.reading ?? "")}`);
    }
    if (r.dropped.length) {
      out.push("", "### Dropped", "");
      for (const s of r.dropped) out.push(`- ${quote(s.sentence)}: ${s.unknown?.length ? `not in the lexicon: ${s.unknown.join(", ")}` : (s.error ?? "")}`);
    }
  }
  const cost = calls.reduce((sum, c) => sum + c.cost, 0);
  const spent = calls.filter((c) => !c.cached).reduce((sum, c) => sum + c.cost, 0);
  const cached = calls.filter((c) => c.cached).length;
  out.push("", "## Calls", "", `${calls.length} call(s), ${cached} answered from recorded replies. Cost $${cost.toFixed(2)}, of which $${spent.toFixed(2)} this run.`);
  return out;
}
