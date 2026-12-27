/**
 * What the guess test asks about (docs/meta/procedures/fresh-reader.md): an item is one form in one
 * sentence, with what the sentence means. Taught items are made from the grammar rows (`taught.ts`); the audit's are in
 * an items file, which this module reads and checks against the tables of the reports it came from.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import type { Band } from "../../../src/lint/learning-order.ts";
import { REPO_ROOT } from "../../../src/repo-paths.ts";

/** How a report rates an idea. An idea with no good meaning (`none` in the tables) is never an item. */
export type Rating = "strong" | "possible" | "weak";

/**
 * Where an item comes from: the row and section that teach a form, or the report and table row that propose it.
 * `taughtElsewhere` is the section that teaches a proposed form's word in another place, with another meaning.
 */
export type Origin =
  | { kind: "taught"; row: string; anchor: string; band: Band; wordKind: string }
  | { kind: "proposed"; report: string; row: string; rating: Rating; shortlist: boolean; taughtElsewhere?: string };

/** One form in one sentence. */
export type GuessItem = {
  /** The word or words to guess, as they stand in the sentence. */
  form: string;
  sentence: string;
  /** What the sentence means, in English. */
  english: string;
  /** What the form means there. */
  meaning: string;
  /** Every spelling that counts as right when a reader has to say it. */
  spellings: string[];
  from: Origin;
};

/** A reading of an item's origin as one string, unique among the items: what the replies and the report name it by. */
export const itemId = (item: GuessItem): string =>
  item.from.kind === "taught" ? `${item.from.row} ${item.form}` : `${item.from.report} ${item.from.row}`;

/** The section that teaches a proposed form's word in another place, for an item that its file marks so. */
export const elsewhereOf = ({ from }: GuessItem): string | undefined => (from.kind === "proposed" ? from.taughtElsewhere : undefined);

/** The section or the report an item comes from: two items of one source explain each other, so they never share a call. */
export const itemSource = (item: GuessItem): string => (item.from.kind === "taught" ? item.from.anchor : item.from.report);

// ── Where a form stands in a sentence ──

/** A text's words, each without the punctuation that ends it (a span's own brackets and marks stay). */
const wordsOf = (text: string): { word: string; start: number; end: number }[] =>
  [...text.matchAll(/\S+/g)].map((m) => {
    const word = m[0].replace(/[.,?!]+$/, "");
    return { word: word || m[0], start: m.index, end: m.index + (word || m[0]).length };
  });

/** Every run of whole words of `text` that is `form`, as character ranges; empty when the form stands nowhere in it. */
export function formRuns(text: string, form: string): { start: number; end: number }[] {
  const words = wordsOf(text);
  const want = wordsOf(form).map((w) => w.word);
  if (want.length === 0) return [];
  return words.flatMap((w, i) => (want.every((f, j) => words[i + j]?.word === f) ? [{ start: w.start, end: words[i + want.length - 1]!.end }] : []));
}

/** The sentence with every run of the form replaced by `gap`. */
export function withGap(item: Pick<GuessItem, "sentence" | "form">, gap: string): string {
  let out = item.sentence;
  for (const run of formRuns(item.sentence, item.form).reverse()) out = out.slice(0, run.start) + gap + out.slice(run.end);
  return out;
}

// ── The items file ──

/** The audit's folder and its items file, from the repo root. */
export const AUDIT_DIR = "docs/backlog/ideas/unassigned-audit";
export const AUDIT_ITEMS = `${AUDIT_DIR}/guess-items.json`;

/** An idea as the file names it: its report, the form cell of its table row word for word, and its rating. */
export type IdeaRef = { report: string; row: string; rating: Rating };

/**
 * An items file: the items, and each idea that has none with the reason. `taughtElsewhere` is a person's word that the
 * summaries give the form another meaning than the one asked about, in the `section` (`page.md#id`) beside it.
 */
export type ItemsFile = {
  items: (IdeaRef & { shortlist?: true; taughtElsewhere?: true; section?: string; form: string; sentence: string; english: string; meaning: string; spellings: string[] })[];
  none: (IdeaRef & { reason: string })[];
};

/** What is wrong with an items file on its own: an empty field, a form its sentence does not hold, a form its own spellings leave out, a mark with no section or a section with no mark. */
export function itemsFileProblems(file: ItemsFile): string[] {
  const out: string[] = [];
  for (const i of file.items) {
    const at = `${i.report} ${i.row}`;
    for (const field of ["form", "sentence", "english", "meaning"] as const) if (!i[field]?.trim()) out.push(`${at}: no ${field}`);
    if (formRuns(i.sentence, i.form).length === 0) out.push(`${at}: its sentence does not hold \`${i.form}\``);
    if (!i.spellings?.includes(i.form)) out.push(`${at}: its spellings leave out \`${i.form}\``);
    if (i.taughtElsewhere && !/^[\w-]+\.md#[\w-]+$/.test(i.section ?? "")) out.push(`${at}: marked \`taughtElsewhere\` with no \`section\` (page.md#id)`);
    if (i.section !== undefined && !i.taughtElsewhere) out.push(`${at}: a \`section\` with no \`taughtElsewhere\``);
  }
  for (const n of file.none) if (!n.reason?.trim()) out.push(`${n.report} ${n.row}: no item and no reason`);
  return out;
}

/** The items of an items file; one with a problem throws, naming each. */
export function readItems(path: string): GuessItem[] {
  const file = JSON.parse(readFileSync(path, "utf8")) as ItemsFile;
  const problems = itemsFileProblems(file);
  if (problems.length) throw new Error(`${path}:\n${problems.join("\n")}`);
  return file.items.map(({ report, row, rating, shortlist, taughtElsewhere, section, form, sentence, english, meaning, spellings }) => ({
    form, sentence, english, meaning, spellings, from: { kind: "proposed", report, row, rating, shortlist: shortlist === true, ...(taughtElsewhere ? { taughtElsewhere: section! } : {}) },
  }));
}

// ── The reports' tables ──

const TABLE_HEAD = "| Form | Proposed meaning | Rating |";
/** The files of the audit's folder that are no report, so they have no such table. */
const NO_REPORT: readonly string[] = ["00-summary.md", "bugs-met.md", "guess-results.md"];
const RATINGS: readonly string[] = ["strong", "possible", "weak"];

/** The ideas a report's table rates, in its order; a row rated `none` is left out, and a report with no table throws. */
export function reportIdeas(report: string, markdown: string): IdeaRef[] {
  const lines = markdown.split("\n");
  const head = lines.indexOf(TABLE_HEAD);
  if (head < 0) throw new Error(`${report}: no ideas table (${TABLE_HEAD})`);
  const out: IdeaRef[] = [];
  for (let i = head + 2; lines[i]?.startsWith("|"); i++) {
    const cells = lines[i]!.split(/(?<!\\)\|/).slice(1, -1).map((c) => c.trim());
    const rating = cells.at(-1)!;
    if (rating === "none") continue;
    if (!RATINGS.includes(rating)) throw new Error(`${report}: ${cells[0]} is rated ${rating}, not ${RATINGS.join(", ")} or none`);
    out.push({ report, row: cells[0]!, rating: rating as Rating });
  }
  return out;
}

/** Every idea the audit's reports rate. */
export function auditIdeas(dir = join(REPO_ROOT, AUDIT_DIR)): IdeaRef[] {
  return readdirSync(dir)
    .filter((f) => f.endsWith(".md") && !NO_REPORT.includes(f))
    .sort()
    .flatMap((f) => reportIdeas(f, readFileSync(join(dir, f), "utf8")));
}

/** Where the file and the tables part: a strong or possible idea the file leaves out or holds twice, and an entry no table row has. */
export function coverageProblems(file: ItemsFile, ideas: readonly IdeaRef[]): string[] {
  const key = (r: IdeaRef): string => `${r.report} ${r.row} (${r.rating})`;
  const count = (refs: readonly IdeaRef[]): Map<string, number> => refs.reduce((m, r) => m.set(key(r), (m.get(key(r)) ?? 0) + 1), new Map<string, number>());
  const held = count([...file.items, ...file.none]);
  const rated = count(ideas);
  return [
    ...[...rated].filter(([k]) => !k.endsWith("(weak)")).flatMap(([k, n]) => ((held.get(k) ?? 0) === n ? [] : [`${k}: ${held.get(k) ?? 0} entries for ${n} row(s)`])),
    ...[...held.keys()].filter((k) => !rated.has(k)).map((k) => `${k}: no such row in the reports`),
  ];
}
