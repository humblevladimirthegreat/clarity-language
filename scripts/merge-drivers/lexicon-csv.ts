/**
 * Git merge driver `ageben-lexicon` for the lexicon CSVs (`.gitattributes`; `.runner/node_modules/story-runner/docs/slots.md#merge-safe-paths`):
 * `tsx scripts/merge-drivers/lexicon-csv.ts %O %A %B`. It merges rows by their key, read from the header: `root`
 * (`lexicon-published.csv`), `stem` (`lexicon-compounds.csv`), or `sense_form` and `pos` together
 * (`lexicon-overlays.csv`). A row one side adds lands after the row it followed there; a cell one side changed is taken,
 * and a row both sides changed in different cells takes both. A row both sides changed in one cell differently, or one
 * side changed and the other dropped, is a conflict around that row only, and the driver exits 1. A header that differs
 * between the three, a key not found or not unique, or a blank line falls back to git's text merge. A row whose field
 * count differs from its header's throws, naming the side and line, so the driver exits non-zero with OURS unwritten
 * and git reports a conflict. Rows the merge takes whole from one side keep their bytes.
 */
import { escapeCsvField, parseCsvLine } from "../../src/csv.ts";
import { conflictLines, hasConflict, mergeOrdered, mergeScalar, runDriver, uniqueKeys } from "./lib.ts";

/** A row: its line as the file has it (without the `\n`), and its cells. */
type Row = { raw: string; cells: string[] };

/** A CSV file split into its header line, its rows, and its line ending; null when a line is blank. */
type Table = { header: string; rows: Row[]; eol: string; finalNewline: boolean };

/** The key columns of a lexicon CSV with header `headers`, in the order the doc comment gives; null for another file. */
export function keyColumns(headers: readonly string[]): number[] | null {
  for (const names of [["root"], ["stem"], ["sense_form", "pos"]]) {
    const at = names.map((n) => headers.indexOf(n));
    if (at.every((i) => i >= 0)) return at;
  }
  return null;
}

/** Throws, naming `side` and the line, on a row whose field count differs from the header's. */
function readTable(text: string, side: string): Table | null {
  const finalNewline = text.endsWith("\n");
  const lines = (finalNewline ? text.slice(0, -1) : text).split("\n");
  const header = lines[0]!;
  if (header.replace(/\r$/, "") === "" || lines.some((l) => l.replace(/\r$/, "") === "")) return null;
  const eol = header.endsWith("\r") ? "\r\n" : "\n";
  const width = parseCsvLine(header.replace(/\r$/, "")).length;
  const rows = lines.slice(1).map((raw, i) => {
    const cells = parseCsvLine(raw.replace(/\r$/, ""));
    if (cells.length !== width) throw new Error(`lexicon CSV (${side}) line ${i + 2}: ${cells.length} fields, but the header has ${width}`);
    return { raw, cells };
  });
  return { header, rows, eol, finalNewline };
}

/** The merged text of three lexicon CSVs, or null to fall back to git's text merge. */
export function mergeLexicon(baseText: string, oursText: string, theirsText: string): { text: string; conflict: boolean } | null {
  const [base, ours, theirs] = [readTable(baseText, "base"), readTable(oursText, "ours"), readTable(theirsText, "theirs")];
  if (!base || !ours || !theirs) return null;
  const strip = (line: string) => line.replace(/\r$/, "");
  if (strip(base.header) !== strip(ours.header) || strip(base.header) !== strip(theirs.header)) return null;
  const headers = parseCsvLine(strip(base.header));
  const columns = keyColumns(headers);
  if (columns === null) return null;
  // readTable gave every row the header's width, and the three headers are equal, so every cell index below hits.
  const key = (row: Row) => JSON.stringify(columns.map((i) => row.cells[i]!));
  if (![base, ours, theirs].every((t) => uniqueKeys(t.rows, key))) return null;

  const merged = mergeOrdered(base.rows, ours.rows, theirs.rows, {
    key,
    same: (a, b) => strip(a.raw) === strip(b.raw),
    merge: (b, o, t) => {
      if (b === undefined) return null;
      const cells: string[] = [];
      for (let i = 0; i < headers.length; i++) {
        const cell = mergeScalar(b.cells[i]!, o.cells[i]!, t.cells[i]!);
        if (cell === null) return null;
        cells.push(cell.value);
      }
      const raw = cells.map(escapeCsvField).join(",");
      return { raw: o.raw.endsWith("\r") ? `${raw}\r` : raw, cells };
    },
  });
  const cr = ours.eol === "\r\n" ? "\r" : "";
  const lines = [ours.header];
  for (const m of merged) {
    if ("ok" in m) lines.push(m.ok.raw);
    else lines.push(...conflictLines(m.ours.map((r) => strip(r.raw)), m.theirs.map((r) => strip(r.raw))).map((l) => l + cr));
  }
  return { text: lines.join("\n") + (ours.finalNewline ? "\n" : ""), conflict: hasConflict(merged) };
}

if (import.meta.main) process.exit(runDriver("lexicon-csv", process.argv.slice(2), mergeLexicon));
