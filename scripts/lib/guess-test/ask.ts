/**
 * What the guess test sends its readers (docs/meta/procedures/fresh-reader.md): the summaries a learner has read by
 * then, the sentences, and the English of their content roots, batched several forms to a call since the summaries are
 * nearly all of the cost. No prompt holds a form in its summaries but one marked as taught elsewhere, no call holds two
 * forms of one section or report, and nothing tells a reader whether a form is taught in the place asked about.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { pageRelPath, pathPages } from "../../../docs/grammar/.vitepress/lib/reading-order.js";
import { pageSections } from "../../../src/lint/learning-order.ts";
import type { ClassifyTables } from "../../../src/parse/classify.ts";
import { GRAMMAR_DIR, REPO_ROOT } from "../../../src/repo-paths.ts";
import { summariesDump, throughPages } from "../../outline.ts";
import { DEPTH, readingContext } from "../fresh-reader.ts";
import type { CompleteResult } from "../models/provider.ts";
import type { PlannedCall } from "../design-search/spending.ts";
import { elsewhereOf, formRuns, itemId, itemSource, withGap, type GuessItem } from "./items.ts";
import { contentRoots } from "./taught.ts";
import { ENDING } from "../../../src/grammar/jobs.generated.js";
import { onEnding } from "../../../src/forms/word-endings.js";

/** What a call asks: the English of a sentence, the word for a gap, or the English with no summaries at all (a taught form known from memory). */
export type Direction = "read" | "say" | "memory";

/** One call to one reader. */
export type ReaderCall = { direction: Direction; reader: string; items: GuessItem[]; system: string; prompt: string; schema: object };

/** The most forms one call asks about. */
export const FORMS_PER_CALL = 15;
export const GAP = "____";

// ── What a reader has read ──

const END = "the end of the path";

/** The key of the summaries an item's reader sees: items with one key can share a call. */
const contextKey = (item: GuessItem): string => (item.from.kind === "taught" ? item.from.anchor : END);

const contexts = new Map<string, string>();

/** The summaries of the reading path a learner has read by the item: up to the section that teaches a taught form, the whole path for a proposed one. */
export function contextOf(item: GuessItem): string {
  const key = contextKey(item);
  let text = contexts.get(key);
  if (text === undefined) {
    if (item.from.kind === "taught") {
      const [name, id] = item.from.anchor.split("#") as [string, string];
      const page = join("docs/grammar", pageRelPath(name));
      const markdown = readFileSync(join(REPO_ROOT, page), "utf8");
      const section = pageSections(name, markdown).anchors.get(id);
      if (!section) throw new Error(`${item.from.anchor}: no such section`);
      text = readingContext({ page, id }, markdown, markdown.slice(0, section.offset).split("\n").length - 1);
    } else {
      text = summariesDump(throughPages(pathPages().at(-1)!, GRAMMAR_DIR), DEPTH).join("\n");
    }
    contexts.set(key, text);
  }
  return text;
}

const agebenParts = new Map<string, readonly string[]>();

/** Where a text of the grammar shows Ageben: the code marks of each line, and the forms that a row line names (`form thahum / gahum = because | set overlay.clauseHinge`), which stand in none. */
function agebenIn(text: string): readonly string[] {
  let parts = agebenParts.get(text);
  if (!parts) {
    parts = text.split("\n").flatMap((line) => {
      const row = /^\s*form (.+?)(?: = .+?)? \| (?:.* \| )?set \S+$/.exec(line);
      return row ? [row[1]!] : [...line.matchAll(/(`+)(.+?)\1(?!`)/g)].map((m) => m[2]!);
    });
    agebenParts.set(text, parts);
  }
  return parts;
}

/**
 * Whether a text shows the form as words of its own. English that is spelled like it doesn't count (*on* for `on`), and
 * neither does a part of a word, whose cut side has an ellipsis or a hyphen (the ending `…on`).
 */
export function holdsForm(text: string, form: string): boolean {
  const body = form.trim().split(/\s+/).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("\\s+");
  const whole = new RegExp(`(?<![\\p{L}\\p{N}…-])${body}(?![\\p{L}\\p{N}…-])`, "u");
  return agebenIn(text).some((part) => whole.test(part));
}

/** Whether an item's summaries would give its form away: they hold it, and no mark says that they teach it with another meaning. */
const leaks = (context: string, item: GuessItem): boolean => elsewhereOf(item) === undefined && holdsForm(context, item.form);

/** A prompt refused before it is sent: its summaries hold the form it asks about. */
export class LeakError extends Error {}

/** The marks that no longer fit the pages: each item marked as taught in a section that is gone, or that doesn't hold its form. */
export function staleMarks(items: readonly GuessItem[]): string[] {
  return items.flatMap((item) => {
    const anchor = elsewhereOf(item);
    if (anchor === undefined) return [];
    const [name, id] = anchor.split("#") as [string, string];
    const file = join(REPO_ROOT, "docs/grammar", pageRelPath(name));
    const markdown = existsSync(file) ? readFileSync(file, "utf8") : "";
    const section = pageSections(name, markdown).anchors.get(id);
    if (!section) return [`${itemId(item)}: marked as taught in ${anchor}, which is no section`];
    return holdsForm(markdown.slice(section.offset, section.end), item.form) ? [] : [`${itemId(item)}: marked as taught in ${anchor}, which doesn't hold \`${item.form}\``];
  });
}

// ── The roots' English ──

/** The published roots inside a word the parser does not read, longest first from the left, each of four letters or more. */
function rootsInside(word: string, tables: ClassifyTables): string[] {
  const out: string[] = [];
  for (let start = 0; start < word.length; ) {
    let end = word.length;
    while (end - start >= 4 && !tables.published.has(word.slice(start, end))) end--;
    if (end - start < 4) start++;
    else {
      out.push(word.slice(start, end));
      start = end;
    }
  }
  return out;
}

/** The English of each content root in a sentence: `owuro: walk`. A name (its root on `-n`) gets none, since the prompt says what the names are. */
export function rootLines(sentence: string, tables: ClassifyTables): string[] {
  const out = new Map<string, string>();
  for (const word of sentence.replace(/[.,?!]+(?=\s|$)/g, "").split(/\s+/)) {
    for (const root of contentRoots(word) ?? rootsInside(word, tables)) {
      const row = tables.published.get(root);
      if (row && !word.endsWith(onEnding(root, ENDING.named))) out.set(root, `${root}: ${[row.concrete, row.abstract].filter(Boolean).join(", or ")}`);
    }
  }
  return [...out.values()];
}

// ── Prompts ──

export const READER_SYSTEM =
  "You are learning Ageben, a constructed language. You know only what the text you are given says of it. " +
  "Answer only with the JSON the schema asks for.";

export const SURE = ["sure", "fairly sure", "a guess", "no idea"] as const;
export type Sure = (typeof SURE)[number];

const answersSchema = (fields: readonly string[]): object => ({
  type: "object",
  properties: {
    answers: {
      type: "array",
      items: {
        type: "object",
        properties: { n: { type: "integer" }, ...Object.fromEntries(fields.map((f) => [f, { type: "string" }])), sure: { type: "string", enum: [...SURE] }, went_by: { type: "string" } },
        required: ["n", ...fields, "sure", "went_by"],
      },
    },
  },
  required: ["answers"],
});
const READ_SCHEMA = answersSchema(["english", "form_means"]);
const SAY_SCHEMA = answersSchema(["word"]);

const TASK_END =
  "Give `sure` (`sure`, `fairly sure`, `a guess` or `no idea`) and `went_by` (the words or rules you went by, in a sentence). " +
  "Always give your best guess, also when you have no idea. Answer each on its own, by its number `n`.";

/** Under a form marked as taught elsewhere, since the task calls every form one that the reader has not met. */
const MET_ELSEWHERE = "You may have met this form before, but not in a place like this one.";

/** The prompt of one call. A form its summaries hold, with no mark as taught elsewhere, throws a {@link LeakError} naming the item. */
export function buildPrompt(direction: Direction, items: readonly GuessItem[], context: string | undefined, tables: ClassifyTables): string {
  for (const item of items) if (context !== undefined && leaks(context, item)) throw new LeakError(`${itemId(item)}: the summaries hold \`${item.form}\``);
  const asked = items.flatMap((item, i) => {
    const roots = rootLines(item.sentence, tables);
    return [
      `### ${i + 1}`,
      "",
      `Sentence: \`${direction === "say" ? withGap(item, GAP) : item.sentence}\``,
      direction === "say" ? `It means: ${item.english}` : `The form: \`${item.form}\``,
      ...(direction === "read" && elsewhereOf(item) !== undefined ? [MET_ELSEWHERE] : []),
      ...(roots.length ? [`Roots: ${roots.join("; ")}`] : []),
      "",
    ];
  });
  const task =
    direction === "say"
      ? `Each sentence below has a gap, \`${GAP}\`, for one word or a few. Say what goes in the gap so that the sentence means the English under it. Give \`word\` (the Ageben for the gap alone). ${TASK_END}`
      : `Each sentence below holds a form you have not met. Say what the sentence means. Give \`english\` (the whole sentence in natural English) and \`form_means\` (what the form means there, in a few words). ${TASK_END}`;
  return [
    ...(context === undefined ? [] : ["## What you have read so far", "", "The summaries of the grammar's sections, in reading order:", "", context, ""]),
    "## Task",
    "",
    task,
    "",
    "The English of the roots is given under each sentence. Words like Azozon, Alazun and Ahelan are people's names.",
    "",
    ...asked,
  ].join("\n");
}

// ── Batches ──

/** Whether two items may share a call: from two sources, and neither's sentence holding the other's form. */
const mayShare = (a: GuessItem, b: GuessItem): boolean =>
  itemSource(a) !== itemSource(b) && formRuns(a.sentence, b.form).length === 0 && formRuns(b.sentence, a.form).length === 0;

/** The items in batches that share their summaries, each item in the first batch that may take it. */
export function batches(items: readonly GuessItem[], keyOf: (item: GuessItem) => string = contextKey, size = FORMS_PER_CALL): GuessItem[][] {
  const byKey = new Map<string, GuessItem[][]>();
  for (const item of items) {
    const open = byKey.get(keyOf(item)) ?? [];
    byKey.set(keyOf(item), open);
    const batch = open.find((b) => b.length < size && b.every((other) => mayShare(other, item)));
    if (batch) batch.push(item);
    else open.push([item]);
  }
  return [...byKey.values()].flat();
}

/** What the calls need besides the items. */
export type PlanOptions = { readers: number; tables: ClassifyTables; context?: (item: GuessItem) => string };

/** The calls of a run, and each item withheld since its summaries hold its form and nothing marks it as taught elsewhere. */
export type Plan = { calls: ReaderCall[]; asked: GuessItem[]; withheld: GuessItem[] };

/**
 * The calls: each batch to `readers` readers in each direction, a call each, a reader of one direction never one of the
 * other; and each taught form once with no summaries.
 */
export function planCalls(items: readonly GuessItem[], opts: PlanOptions): Plan {
  const context = opts.context ?? contextOf;
  const withheld = items.filter((i) => leaks(context(i), i));
  const asked = items.filter((i) => !withheld.includes(i));
  const call = (direction: Direction, reader: string, batch: GuessItem[], text: string | undefined): ReaderCall => ({
    direction, reader, items: batch, system: READER_SYSTEM, prompt: buildPrompt(direction, batch, text, opts.tables), schema: direction === "say" ? SAY_SCHEMA : READ_SCHEMA,
  });
  const calls = batches(asked).flatMap((batch) =>
    (["read", "say"] as const).flatMap((direction) => Array.from({ length: opts.readers }, (_, r) => call(direction, `${direction}-${r + 1}`, batch, context(batch[0]!)))),
  );
  const taught = asked.filter((i) => i.from.kind === "taught");
  return { calls: [...calls, ...batches(taught, () => "memory").map((batch) => call("memory", "memory", batch, undefined))], asked, withheld };
}

/** A reader's output for one form, in tokens: a sentence, a gloss and what it went by, with the JSON around them. */
const OUTPUT_PER_FORM = 180;

/** A call as the estimator reads it. */
export const plannedCall = (c: Pick<ReaderCall, "system" | "prompt" | "items">): PlannedCall => ({ promptChars: c.system.length + c.prompt.length, output: OUTPUT_PER_FORM * c.items.length });

// ── Replies ──

/** A reader's answer on one form: `english` and `means` when reading, `word` when saying. */
export type Answer = { item: GuessItem; direction: Direction; reader: string; english?: string; means?: string; word?: string; sure: Sure; wentBy: string };

/** The answers of a call's reply, one for each of its items; a reply that leaves one out, or gives one twice, throws. */
export function readAnswers(call: ReaderCall, reply: Pick<CompleteResult, "text" | "structured">): Answer[] {
  const at = `${call.reader} on ${itemId(call.items[0]!)}`;
  const body = (reply.structured ?? JSON.parse(reply.text.match(/\{[\s\S]*\}/)?.[0] ?? "null")) as { answers?: Record<string, unknown>[] } | null;
  if (!Array.isArray(body?.answers)) throw new Error(`${at}: malformed reply: no \`answers\` array`);
  return call.items.map((item, i) => {
    const got = body.answers!.filter((a) => a["n"] === i + 1);
    if (got.length !== 1) throw new Error(`${at}: ${got.length} answers to number ${i + 1}`);
    const text = (field: string): string => {
      const value = got[0]![field];
      if (typeof value !== "string") throw new Error(`${at}: number ${i + 1} has no \`${field}\``);
      return value.trim();
    };
    const sure = text("sure") as Sure;
    if (!SURE.includes(sure)) throw new Error(`${at}: number ${i + 1} is \`${sure}\`, not one of ${SURE.join(", ")}`);
    const said = call.direction === "say" ? { word: text("word").replace(/[`.]/g, "").trim() } : { english: text("english"), means: text("form_means") };
    return { item, direction: call.direction, reader: call.reader, ...said, sure, wentBy: text("went_by") };
  });
}
