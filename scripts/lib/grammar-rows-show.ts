/** `grammar-rows --show NAME…`: some rows printed short, to compare with the page sentences they quote; the solver notes are left out. */
import { citesIn } from "../../src/grammar/cites.js";
import type { Accept, ConstructionRow, GrammarFile, Reject } from "../../src/grammar/types.js";
import { clip } from "./clip.ts";
import { allRows } from "./grammar-rows-impact.ts";

/** A NAME that is no row's id: the CLI refuses it. */
export class ShowNameError extends Error {}

type Row = Partial<ConstructionRow>;
const WITNESSES = ["accept", "reject", "same", "differ"] as const;
const witnessesOf = (row: Row, field: (typeof WITNESSES)[number]): string[] =>
  field === "same" || field === "differ" ? (row[field] ?? []).map((pair) => pair.join(" / ")) : (row[field] ?? []).map((w: Accept | Reject) => (typeof w === "string" ? w : w.text));

/** The lines of each row the names select, a row once; `~REGEX` selects by the text of a quote or a witness. */
export function showRows(names: readonly string[], files: readonly GrammarFile[]): { id: string; lines: string[] }[] {
  // A set row comes before its member rows, and a member row shows only when its set row does not.
  const rows = new Map<string, { file: string; row: Row; set?: string }>();
  for (const r of allRows(files)) {
    const set = r.kind === "construction" && r.written.id !== r.id ? r.written : undefined;
    if (set && !rows.has(set.id)) rows.set(set.id, { file: r.file, row: set });
    rows.set(r.id, { file: r.file, row: r.row as Row, ...(set ? { set: set.id } : {}) });
  }
  const unknown = names.filter((n) => !n.startsWith("~") && !rows.has(n));
  if (unknown.length) throw new ShowNameError(`--show: no row has the id ${unknown.join(", ")}`);
  const regexes = names.filter((n) => n.startsWith("~")).map((n) => new RegExp(n.slice(1), "u"));
  const hit = (text: string) => regexes.some((re) => re.test(text));
  const out = new Map<string, string[]>();
  for (const [id, { file, row, set }] of rows) {
    const cites = citesIn(row).filter((c) => c.quote !== undefined);
    const matching = names.includes(id) ? cites : cites.filter((c) => hit(c.quote!));
    if (set && out.has(set)) continue;
    if (!names.includes(id) && !matching.length && !WITNESSES.some((f) => witnessesOf(row, f).some(hit))) continue;
    const lines = [`${id}  ${file.replace(/^src\/grammar\//, "")}  ${row.status ?? "no status"}`];
    if (row.message) lines.push(`  message: ${row.message}`);
    if (row.slots) lines.push(`  slots: ${JSON.stringify(row.slots)}`);
    lines.push(...new Set(matching.map((c) => `  cite: ${c.anchor} "${c.quote}"`)));
    for (const field of WITNESSES) {
      // The witnesses that match come first, so the clip does not hide them.
      const texts = witnessesOf(row, field).sort((a, b) => Number(hit(b)) - Number(hit(a)));
      if (texts.length) lines.push(`  ${field} (${texts.length}): ${texts.join(" | ")}`);
    }
    out.set(id, lines.map(clip));
  }
  return [...out].map(([id, lines]) => ({ id, lines }));
}
