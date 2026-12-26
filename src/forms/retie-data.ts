/**
 * The closed-form retie's inventories (`retie-docs --forms MAP`): the members of `data/closed-words.csv`,
 * `data/lexicon-overlays.csv` and `data/lexicon-compounds.csv` whose spelling holds a moved form, respelled as the pages
 * are (retie.ts: `respellWords`), so that the data and the pages spell each word one way.
 *
 * A closed word's `form` is a whole word. An overlay's `sense_form` is respelled as it is written in a sentence, with its
 * PoS letter (`havel`; overlaySpelling, classify.ts), the letter then taken off again. A compound row is respelled by its
 * parts: `stem` as a word (a hook compound's stem is one, `owurolul`; a dictionary compound's is a root inside a word,
 * which the respeller reads whole and never moves), and on a row whose stem the respeller moves, `join` through the
 * ending map and an extra-noun hook in `right` through its set's moves. Each CSV is edited line by line: a changed row's
 * line is written again from its fields, every other byte is kept.
 *
 * A closed word or an overlay row that is itself a member the map moves is left alone: the inventory edit the map was
 * made from spelled it, and a trade of two members, respelled again, would move both back.
 */
import { camelKind } from "../../scripts/grammar-sets.ts";
import { escapeCsvField, parseCsvLine } from "../csv.js";
import { overlayPrefix } from "../parse/classify.js";
import { memberJob, memberSpelling } from "./set-jobs.js";
import { respellWords, type FormsRetieContext, type FormsRetieLevel, type FormsRetieLine } from "./retie.js";

/** The data files this module respells, by their name under `data/`. */
export const RETIE_DATA_FILES = ["closed-words.csv", "lexicon-overlays.csv", "lexicon-compounds.csv"] as const;

export type RetieDataFile = (typeof RETIE_DATA_FILES)[number];

/** One respelled cell: `column` on line `line` (1-based, the header is line 1), `from` written `to`. */
export type DataRetieChange = { line: number; column: string; from: string; to: string };

/** One line of the dry run about a cell. */
export type DataRetieLine = { level: FormsRetieLevel; line: number; text: string; detail: string };

/** A respelled CSV: the new text, each respelled cell, and each line for the dry run. */
export type DataRetieResult = { text: string; changes: DataRetieChange[]; lines: DataRetieLine[] };

/** The set whose members a compound row's `right` names when it is a hook (`owurolul`: `owuro` + `l` + `ul`). */
const HOOK_SET = "parser.HOOK_EXTRA_NOUN";

/** The set whose member a compound row's `join` names, by its job. */
const ENDING_SET = "parser.WORD_ENDING_CONSTRUCTIONS";

type RowRespell = (row: Record<string, string>, lines: Omit<DataRetieLine, "line">[]) => Record<string, string>;

/**
 * Each record line of `text` given to `respell` as a row by header; a line whose row changes is written again. Throws
 * on a header without one of `columns` and on a row whose field count differs from the header's.
 */
function respellCsv(text: string, file: string, columns: readonly string[], respell: RowRespell): DataRetieResult {
  const out = text.split("\n");
  const headerLine = out.findIndex((line) => line.trim().length > 0);
  if (headerLine < 0) throw new Error(`${file}: CSV is empty`);
  const headers = parseCsvLine(out[headerLine]!.replace(/\r$/, ""));
  const absent = columns.filter((column) => !headers.includes(column));
  if (absent.length > 0) throw new Error(`${file}: header has no column ${absent.join(", ")}`);
  const changes: DataRetieChange[] = [];
  const lines: DataRetieLine[] = [];
  for (let i = headerLine + 1; i < out.length; i++) {
    const raw = out[i]!;
    const cr = raw.endsWith("\r") ? "\r" : "";
    const body = cr ? raw.slice(0, -1) : raw;
    if (body.length === 0) continue;
    const fields = parseCsvLine(body);
    if (fields.length !== headers.length) throw new Error(`${file}:${i + 1}: ${fields.length} fields, but the header has ${headers.length}`);
    const row = Object.fromEntries(headers.map((header, k) => [header, fields[k]!]));
    const rowLines: Omit<DataRetieLine, "line">[] = [];
    const next = respell(row, rowLines);
    for (const line of rowLines) lines.push({ ...line, line: i + 1 });
    const moved = headers.filter((header) => next[header] !== row[header]);
    if (moved.length === 0) continue;
    for (const column of moved) changes.push({ line: i + 1, column, from: row[column]!, to: next[column]! });
    out[i] = `${headers.map((header) => escapeCsvField(next[header]!)).join(",")}${cr}`;
  }
  return { text: out.join("\n"), changes, lines };
}

/** `text` respelled as the pages' words are, each review line of the respeller kept without its index. */
function respellCell(text: string, ctx: FormsRetieContext, lines: Omit<DataRetieLine, "line">[]): string {
  const found: FormsRetieLine[] = [];
  const next = respellWords(text, ctx, 0, [], found);
  for (const { level, text: word, detail } of found) lines.push({ level, text: word, detail });
  return next;
}

/** Whether a row is a member the map moves: the edit the map was made from wrote its spelling. */
function editedRow(source: "closed" | "overlay", row: Record<string, string>, ctx: FormsRetieContext): boolean {
  return ctx.moved.has(`${source}.${camelKind(row["kind"]!)}.${row["job"]!}`);
}

/** `data/closed-words.csv`: each `form` respelled as a whole word, a row the edit moved left alone. */
export function respellClosedWordsCsv(text: string, ctx: FormsRetieContext): DataRetieResult {
  return respellCsv(text, "closed-words.csv", ["form", "kind", "job"], (row, lines) => (editedRow("closed", row, ctx) ? row : { ...row, form: respellCell(row["form"]!, ctx, lines) }));
}

/** `data/lexicon-overlays.csv`: each `sense_form` respelled as the word its PoS letter writes (`havel` → `haven`), less the letter; a row the edit moved is left alone. */
export function respellOverlaysCsv(text: string, ctx: FormsRetieContext): DataRetieResult {
  return respellCsv(text, "lexicon-overlays.csv", ["sense_form", "pos", "kind", "job"], (row, lines) => {
    if (editedRow("overlay", row, ctx)) return row;
    const prefix = overlayPrefix(row["pos"]!);
    const word = `${prefix}${row["sense_form"]!}`;
    const next = respellCell(word, ctx, lines);
    if (next === word) return row;
    if (!next.startsWith(prefix)) {
      lines.push({ level: "review", text: word, detail: `respelled ${next}, which no longer starts with its PoS letter ${prefix}; left as written` });
      return row;
    }
    return { ...row, sense_form: next.slice(prefix.length) };
  });
}

/**
 * `data/lexicon-compounds.csv`: a row whose `stem` the respeller moves (a hook compound: `owurolul`, *walk* cited `-l`
 * + the hook `ul`) is respelled by its parts, its `join` through the ending map and a hook `right` through the hook
 * set's moves; a `warning` when the parts no longer join to the respelled stem. A row whose stem the respeller leaves
 * (a dictionary compound, read as one root) is left whole, so that it still spells the stem the pages write.
 */
export function respellCompoundsCsv(text: string, ctx: FormsRetieContext): DataRetieResult {
  const joinAs = (join: string): string => {
    if (join === "") return "";
    const ending = memberSpelling(ENDING_SET, memberJob(ENDING_SET, join), ctx.source.inventory);
    return ctx.inventory.slots.ending?.get(ending) ?? ending;
  };
  const hookMove = (right: string): string => {
    const ref = (ctx.movedBySpelling.get(right) ?? []).find((member) => member.startsWith(`${HOOK_SET}.`));
    return ref === undefined ? right : ctx.moved.get(ref)!.to;
  };
  return respellCsv(text, "lexicon-compounds.csv", ["stem", "left", "join", "right"], (row, lines) => {
    const stem = respellCell(row["stem"]!, ctx, lines);
    if (stem === row["stem"]) return row;
    const right = row["join"] === "" ? row["right"]! : hookMove(row["right"]!);
    const parts = `${row["left"]}${joinAs(row["join"]!)}${right}`;
    if (parts !== stem) lines.push({ level: "warning", text: row["stem"]!, detail: `the respeller spells the stem ${stem}, its parts under the map ${parts}` });
    return { ...row, stem, right };
  });
}

/** The respeller of one data file, by its name under `data/`. */
export function respellDataCsv(file: RetieDataFile, text: string, ctx: FormsRetieContext): DataRetieResult {
  if (file === "closed-words.csv") return respellClosedWordsCsv(text, ctx);
  if (file === "lexicon-overlays.csv") return respellOverlaysCsv(text, ctx);
  return respellCompoundsCsv(text, ctx);
}
