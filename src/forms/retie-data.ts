/**
 * The closed-form retie's inventories (`retie-docs --forms MAP`): the members of `data/closed-words.csv`,
 * `data/lexicon-overlays.csv` and `data/lexicon-compounds.csv` whose spelling holds a moved form, respelled as the pages
 * are (retie.ts: `respellWords`), so that the data and the pages spell each word one way.
 *
 * A closed word's `form` is a whole word. An overlay's `sense_form` is respelled as it is written in a sentence, with its
 * PoS letter (`havel`; overlaySpelling, classify.ts), the letter then taken off again. A compound row is respelled by its
 * parts: `stem` as the pages' words are (a hook compound's is a word, `owurolul`; a dictionary compound's moves with its
 * join, `Inventory.stems`), and an extra-noun hook in `right` through its set's moves. Its `join` names an ending by its
 * job, which no map moves. The notes of a row (`definition`, `mnemonic`, a closed word's `cue`) name an ending bare
 * (*-l makes it the only door*, *set join a+n as verb*), which moves as the endings do, on a row the edit moved too; a cue names a vowel bare as well
 * (`` `ao` ≈ add ``), which moves with the set its kind of word is made of. Each CSV is edited line by line: a changed row's
 * line is written again from its fields, every other byte is kept.
 *
 * A closed word or an overlay row that is itself a member the map moves is left alone: the inventory edit the map was
 * made from spelled it, and a trade of two members, respelled again, would move both back.
 */
import { camelKind } from "../../scripts/grammar-sets.ts";
import type { ClosedWordKind } from "../closed-words.js";
import { escapeCsvField, parseCsvLine } from "../csv.js";
import { isCompoundJoin, joinText } from "../lexicon-compounds.js";
import { overlayPrefix } from "../parse/classify.js";
import { isTreeRoot } from "../parse/default-tables.js";
import { respellLoneWords } from "./lone-words.js";
import { HOOK_SET, otherSplits } from "./moved-stems.js";
import { respellNote, type NoteVowels } from "./bare-endings.js";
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

type RowRespell = (row: Record<string, string>, lines: Omit<DataRetieLine, "line">[], line: number) => Record<string, string>;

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
    const next = respell(row, rowLines, i + 1);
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

/** `row` with the endings and the Ageben words that its notes in `columns` name respelled. A note is English, so a word of it that is short or spelled like English is no form, and is not listed. */
function respellNotes(row: Record<string, string>, columns: readonly string[], ctx: FormsRetieContext): Record<string, string> {
  return { ...row, ...Object.fromEntries(columns.map((column) => [column, respellLoneWords(respellNote(row[column]!, ctx), ctx, 4, [], [])])) };
}

/** Whether a row is a member the map moves: the edit the map was made from wrote its spelling. */
function editedRow(source: "closed" | "overlay", row: Record<string, string>, ctx: FormsRetieContext): boolean {
  return ctx.moved.has(`${source}.${camelKind(row["kind"]!)}.${row["job"]!}`);
}

/** The closed-word kinds made of a join series, whose cues name its vowels; any other kind's cue names a hook's, of the vowel series. */
const SERIES_KINDS: ReadonlySet<string> = new Set<ClosedWordKind>(["polar", "stance", "turn"]);
const cueVowels = (kind: string): NoteVowels => (SERIES_KINDS.has(kind) ? "parser.JOIN_SERIES" : "form.vowelSeries");

/** `data/closed-words.csv`: each `form` respelled as a whole word, a row the edit moved left alone, and the bare endings and vowels its `cue` names, which its page states word for word. */
export function respellClosedWordsCsv(text: string, ctx: FormsRetieContext): DataRetieResult {
  return respellCsv(text, "closed-words.csv", ["form", "kind", "job", "cue"], (row, lines) => ({ ...row, cue: respellNote(row["cue"]!, ctx, cueVowels(row["kind"]!)), form: editedRow("closed", row, ctx) ? row["form"]! : respellCell(row["form"]!, ctx, lines) }));
}

/** `data/lexicon-overlays.csv`: each `sense_form` respelled as the word its PoS letter writes (`havel` → `haven`), less the letter; a row the edit moved is left alone, but for its notes. */
export function respellOverlaysCsv(text: string, ctx: FormsRetieContext): DataRetieResult {
  return respellCsv(text, "lexicon-overlays.csv", ["sense_form", "pos", "kind", "job", "definition", "mnemonic"], (written, lines) => {
    const row = respellNotes(written, ["definition", "mnemonic"], ctx);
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

/** The parts of a compound row that say how its stem reads, as the file's cells give them. */
type CompoundCells = { stem: string; left: string; join: string; right: string };

/** A row's join as an ending's job, or nothing on a tail-suffix row; throws on any other cell. */
function rowJoin({ stem, join }: CompoundCells): Parameters<typeof joinText>[0] {
  if (join !== "" && !isCompoundJoin(join)) throw new Error(`lexicon-compounds.csv: ${stem}: ${join} is no ending's job`);
  return join;
}

/**
 * `data/lexicon-compounds.csv`: each row respelled by its parts, its `stem` as the respeller spells it (a hook
 * compound, `owurolul`, by its cited ending and its hook; a dictionary compound by its join) and a hook in `right`
 * through the hook set's moves; a `warning` when the parts no longer join to the respelled stem. A stem that another
 * split takes after the move and none took before is a `warning`, since the dictionary still lists the word but its
 * letters no longer say which it is; one that then spells a published root or another row's stem is `blocking`.
 */
export function respellCompoundsCsv(text: string, ctx: FormsRetieContext): DataRetieResult {
  const hookMove = (right: string): string => {
    const ref = (ctx.movedBySpelling.get(right) ?? []).find((member) => member.startsWith(`${HOOK_SET}.`));
    return ref === undefined ? right : ctx.moved.get(ref)!.to;
  };
  const found: { line: number; before: CompoundCells; after: CompoundCells }[] = [];
  const result = respellCsv(text, "lexicon-compounds.csv", ["stem", "left", "join", "right", "mnemonic"], (row, lines, line) => {
    const before = row as CompoundCells;
    const join = rowJoin(before);
    const stem = respellCell(before.stem, ctx, lines);
    const right = join === "" ? before.right : hookMove(before.right);
    const ending = joinText(join, ctx.source.inventory);
    const parts = `${before.left}${ctx.inventory.slots.ending?.get(ending) ?? ending}${right}`;
    if (parts !== stem) lines.push({ level: "warning", text: before.stem, detail: `the respeller spells the stem ${stem}, its parts under the map ${parts}` });
    const after = { ...before, stem, right };
    found.push({ line, before, after });
    return { ...respellNotes(row, ["mnemonic"], ctx), stem, right };
  });
  const lineOf = new Map<string, number>();
  for (const { line, before, after } of found) {
    const moved = after.stem !== before.stem;
    const twin = lineOf.get(after.stem);
    lineOf.set(after.stem, line);
    if (moved && isTreeRoot(after.stem)) result.lines.push({ level: "blocking", line, text: before.stem, detail: `moves to ${after.stem}, which spells a published root` });
    if (twin !== undefined) result.lines.push({ level: "blocking", line, text: before.stem, detail: `is spelled ${after.stem} after the move, as the row on line ${twin} is` });
    const join = rowJoin(after);
    const splits = otherSplits({ ...after, join }, ctx.tree.inventory);
    if (splits.length === 0 || otherSplits({ ...before, join }, ctx.source.inventory).length > 0) continue;
    result.lines.push({ level: "warning", line, text: before.stem, detail: `is spelled ${after.stem} after the move, which also splits as ${splits.join(", ")}` });
  }
  return result;
}

/** The respeller of one data file, by its name under `data/`. */
export function respellDataCsv(file: RetieDataFile, text: string, ctx: FormsRetieContext): DataRetieResult {
  if (file === "closed-words.csv") return respellClosedWordsCsv(text, ctx);
  if (file === "lexicon-overlays.csv") return respellOverlaysCsv(text, ctx);
  return respellCompoundsCsv(text, ctx);
}
