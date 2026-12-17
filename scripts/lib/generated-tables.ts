// Pipe tables of generated blocks (scripts/cheat-sheet-blocks.ts): rendering, picking a source's columns, and the
// hand-written columns of a mixed table (docs/meta/procedures/cheat-sheets.md#cheat-sheets).
//
// In a mixed table the generator owns the columns its source writes, and each hand-written column (`hand=`) keeps
// its cells keyed by the row's first cell, the form. A form that left the source is an orphan: its hand-written
// cells would vanish with the row, so the block is left as it is and the run fails.

/** A pipe table: its header cells and each row's cells, as written (pipes inside a cell escaped). */
export type GridTable = { header: string[]; rows: string[][] };

/** Escapes the pipes in a cell's text. */
export const cell = (s: string) => s.replace(/\|/g, "\\|");

/** The cells of one table line, trimmed; an escaped pipe stays inside its cell. */
function lineCells(line: string): string[] {
  const inner = line.trim().replace(/^\|/, "").replace(/(?<!\\)\|$/, "");
  return inner.split(/(?<!\\)\|/).map((c) => c.trim());
}

/** The table `render` writes, read back; throws when `text` is not one pipe table. */
export function parseTable(text: string): GridTable {
  const lines = text.split("\n").filter((l) => l.trim());
  if (lines.length < 2 || !lines.every((l) => l.trim().startsWith("|")) || !/^\|[\s|:-]+\|$/.test(lines[1]!.trim())) {
    throw new Error(`not a pipe table: ${JSON.stringify(text.slice(0, 80))}`);
  }
  return { header: lineCells(lines[0]!), rows: lines.slice(2).map(lineCells) };
}

/** The table as Markdown, one line per row, ending in a newline. */
export function renderTable({ header, rows }: GridTable): string {
  const line = (r: string[]) => `| ${r.join(" | ")} |`;
  const rule = `|${header.map((h) => "-".repeat(h.length + 2)).join("|")}|`;
  return [line(header), rule, ...rows.map(line)].join("\n") + "\n";
}

/** The columns `columns=` names, by header and in its order; throws on a header the table lacks. */
export function pickColumns(table: GridTable, headers: readonly string[]): GridTable {
  const at = headers.map((h) => {
    const i = table.header.indexOf(h);
    if (i < 0) throw new Error(`columns=: the source has no column \`${h}\` (it has ${table.header.join(", ")})`);
    return i;
  });
  return { header: at.map((i) => table.header[i]!), rows: table.rows.map((r) => at.map((i) => r[i]!)) };
}

export type HandMerge = {
  /** The fresh table with the hand-written columns after the source's, each cell taken from the old row of its form. */
  table: GridTable;
  /** Forms in the old table that the source no longer has, each with the hand-written cells it would lose. */
  orphans: string[];
  /** Rows whose hand-written cell is missing or empty, to fill by hand. */
  empty: string[];
};

/**
 * Keeps the hand-written columns `hand` of the table now in the block (`old`, empty on a block's first write)
 * on the fresh rows, keyed by the first cell. A missing or empty hand cell is reported in `empty`; an old row
 * whose form the fresh table lacks, with a hand cell that holds text, in `orphans`.
 */
export function keepHandColumns(fresh: GridTable, old: string, hand: readonly string[]): HandMerge {
  const before = old.trim() ? parseTable(old) : { header: [...fresh.header, ...hand], rows: [] };
  const at = hand.map((h) => {
    const i = before.header.indexOf(h);
    if (i < 0) throw new Error(`hand=: the table in the block has no column \`${h}\` (it has ${before.header.join(", ")})`);
    return i;
  });
  const byForm = new Map(before.rows.map((r) => [r[0]!, at.map((i) => r[i] ?? "")]));
  const forms = new Set(fresh.rows.map((r) => r[0]!));
  const orphans = [...byForm]
    .filter(([form, cells]) => !forms.has(form) && cells.some((c) => c))
    .map(([form, cells]) => `${form} (${hand.map((h, i) => `${h}: ${cells[i] || "empty"}`).join("; ")})`);
  const empty: string[] = [];
  const rows = fresh.rows.map((r) => {
    const cells = byForm.get(r[0]!) ?? hand.map(() => "");
    hand.forEach((h, i) => {
      if (!cells[i]) empty.push(`${r[0]} has no hand-written \`${h}\` cell`);
    });
    return [...r, ...cells];
  });
  return { table: { header: [...fresh.header, ...hand], rows }, orphans, empty };
}
