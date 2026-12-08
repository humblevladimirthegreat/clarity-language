/**
 * The free (English) gloss that sits next to a found example, for the hand-check list of a `find.mjs` edit run.
 * Free glosses are never rewritten; a run only lists them (`docs/meta/glosses.md`, the free gloss and where it sits).
 */
import type { Example } from "./examples.js";

/** Longest gloss returned; a longer one is cut and ends in `…`. */
const MAX_GLOSS = 100;

function clip(text: string): string | null {
  const flat = text.replace(/\s+/g, " ").trim();
  if (!/[A-Za-z]/.test(flat)) return null;
  return flat.length > MAX_GLOSS ? `${flat.slice(0, MAX_GLOSS - 1).trimEnd()}…` : flat;
}

/** A morph gloss (`z-Azozon | v-walk`, `wish-x-guidance`): PoS-labelled pieces, not free English. */
function isMorphGloss(text: string): boolean {
  const body = text.trim().replace(/^[*"]|[*"]$/g, "");
  if (/\s\\?\|\s/.test(body) || /^\[/.test(body)) return true;
  return /^[a-z]{1,2}-\S/.test(body) || /^[a-z]+(-x-|-[a-z]+-x)[a-z]/.test(body);
}

/** A wrapped free-English piece at the start of `rest`: `*…*` (not bold) or `"…"`, with a following `(note)`. */
function leadingFree(rest: string): string | null {
  const italic = /^\*(?!\*)([^*\n]+)\*/.exec(rest);
  const quoted = /^"([^"\n]+)"/.exec(rest);
  const hit = italic ?? quoted;
  if (!hit) return null;
  const note = /^ \([^()\n]*\)/.exec(rest.slice(hit[0].length));
  return hit[0] + (note?.[0] ?? "");
}

// ── Markdown ──

/** Where the code span around `example` closes on the page, or -1 when the body is not a closed inline span. */
function spanEnd(text: string, example: Example): number {
  const end = example.index + example.source.length;
  if (text.startsWith("</code>", end)) return end + "</code>".length;
  let at = end;
  while (text[at] === " " && text[at + 1] === "`") at += 1;
  if (text[at] !== "`") return -1;
  while (text[at] === "`") at += 1;
  return at;
}

/** `` `…` *gloss* ``, `` `…`, *gloss* ``, `` `…` (*gloss*) ``, `` `…` ("Gloss") ``, `` `…` = gloss ``. */
function inlineGloss(text: string, after: number): string | null {
  const line = text.slice(after, text.indexOf("\n", after) === -1 ? text.length : text.indexOf("\n", after));
  const lead = /^,? \(?/.exec(line);
  if (lead) {
    const free = leadingFree(line.slice(lead[0].length));
    if (free && !isMorphGloss(free)) return free;
  }
  const eq = /^ (?:=|→) /.exec(line);
  if (!eq) return null;
  const rest = line.slice(eq[0].length);
  const free = leadingFree(rest);
  if (free) return isMorphGloss(free) ? null : free;
  if (rest.startsWith("`")) return null;
  const plain = /^[^`;()\n]+?(?=[;()`]| vs | \/ |\. |$)/.exec(rest)?.[0];
  return plain && !isMorphGloss(plain) ? plain : null;
}

/** Split a table row into cells with their offsets, keeping `\|` and `|` inside code spans in the cell. */
function tableCells(row: string): { text: string; start: number }[] {
  const cells: { text: string; start: number }[] = [];
  let start = row.indexOf("|") + 1;
  let inCode = false;
  for (let i = start; i < row.length; i += 1) {
    const ch = row[i];
    if (ch === "\\") i += 1;
    else if (ch === "`") inCode = !inCode;
    else if (ch === "|" && !inCode) {
      cells.push({ text: row.slice(start, i), start });
      start = i + 1;
    }
  }
  if (row.slice(start).trim()) cells.push({ text: row.slice(start), start });
  return cells;
}

/** A free-English table cell: italic or quoted, holding no code span and no morph gloss. */
function freeCell(cell: string): string | null {
  const body = cell.trim();
  if (!body || body.includes("`")) return null;
  const free = leadingFree(body);
  if (!free || isMorphGloss(free)) return null;
  return body;
}

/** The English column on the example's table row: the first free cell right of it, else one left of it. */
function tableGloss(row: string, column: number): string | null {
  if (!/^\s*\|/.test(row)) return null;
  const cells = tableCells(row);
  const at = cells.findIndex((cell, i) => column >= cell.start && (i + 1 === cells.length || column < cells[i + 1]!.start));
  if (at < 0) return null;
  for (let i = at + 1; i < cells.length; i += 1) {
    const free = freeCell(cells[i]!.text);
    if (free) return free;
  }
  for (let i = at - 1; i >= 0; i -= 1) {
    const free = freeCell(cells[i]!.text);
    if (free) return free;
  }
  return null;
}

/** The quoted line after the example in its blockquote; a morph line is passed over, another example ends the search. */
function blockquoteGloss(lines: string[], lineAt: number): string | null {
  if (!/^\s*>/.test(lines[lineAt]!)) return null;
  for (let i = lineAt + 1; i < lines.length; i += 1) {
    const quoted = /^\s*>\s?(.*)$/.exec(lines[i]!);
    if (!quoted) return null;
    const body = quoted[1]!.trim();
    if (body.includes("`")) return null;
    if (body.startsWith('"') && !isMorphGloss(body)) return body;
  }
  return null;
}

function markdownGloss(text: string, example: Example): string | null {
  const after = spanEnd(text, example);
  if (after >= 0) {
    const inline = inlineGloss(text, after);
    if (inline) return inline;
  }
  const lineStart = text.lastIndexOf("\n", example.index - 1) + 1;
  const lineEnd = text.indexOf("\n", example.index);
  const row = text.slice(lineStart, lineEnd === -1 ? text.length : lineEnd);
  const table = tableGloss(row, example.index - lineStart);
  if (table) return table;
  const lines = text.split("\n");
  const lineAt = text.slice(0, lineStart).split("\n").length - 1;
  return blockquoteGloss(lines, lineAt);
}

// ── TSV ──

const ENGLISH_HEADER = /^(english|gloss|free|free gloss|translation|meaning|en)$/i;

/** Another English cell on the example's row: the column headed *english* (or *gloss*, …), else a sentence-like cell. */
function tsvGloss(text: string, example: Example): string | null {
  const lineStart = text.lastIndexOf("\n", example.index - 1) + 1;
  const lineEnd = text.indexOf("\n", example.index);
  const cells = text.slice(lineStart, lineEnd === -1 ? text.length : lineEnd).split("\t");
  let col = 0;
  for (let at = lineStart, i = 0; i < cells.length; at += cells[i]!.length + 1, i += 1) {
    if (example.index >= at && example.index <= at + cells[i]!.length) col = i;
  }
  const header = text.split("\n").find((line) => line.trim() && !line.startsWith("#"))?.split("\t") ?? [];
  const usable = (i: number) => i !== col && !!cells[i]?.trim() && !isMorphGloss(cells[i]!);
  const named = header.findIndex((name, i) => ENGLISH_HEADER.test(name.trim()) && usable(i));
  if (named >= 0) return clipOrNull(cells[named]);
  const sentence = cells.findIndex((cell, i) => usable(i) && /^["*]?[A-Z][^\t]*\s\S/.test(cell.trim()));
  return sentence >= 0 ? clipOrNull(cells[sentence]) : null;
}

function clipOrNull(cell: string | undefined): string | null {
  return cell === undefined ? null : clip(cell);
}

// ── Source ──

const ENGLISH_KEYS = ["english", "en", "free", "freeGloss", "translation", "meaning", "gloss"];

/**
 * The object literal whose direct property holds the string at `index`, as `[open, close]` offsets, or `null` when the
 * string sits in an array, a call, or at top level. Strings and comments are skipped; regex literals are not read.
 */
function enclosingObject(text: string, index: number): [number, number] | null {
  const stack: { ch: string; at: number }[] = [];
  let owner: { ch: string; at: number } | null | undefined;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i]!;
    if (ch === "/" && text[i + 1] === "/") {
      i = text.indexOf("\n", i);
      if (i < 0) break;
    } else if (ch === "/" && text[i + 1] === "*") {
      i = text.indexOf("*/", i + 2) + 1;
      if (i <= 0) break;
    } else if (ch === '"' || ch === "'" || ch === "`") {
      const start = i;
      for (i += 1; i < text.length && text[i] !== ch; i += 1) if (text[i] === "\\") i += 1;
      if (owner === undefined && index > start && index <= i) owner = stack.at(-1) ?? null;
    } else if (ch === "{" || ch === "[" || ch === "(") {
      stack.push({ ch, at: i });
    } else if (ch === "}" || ch === "]" || ch === ")") {
      const open = stack.pop();
      if (owner && open === owner) return owner.ch === "{" ? [owner.at, i] : null;
    }
  }
  return null;
}

/** The object's direct properties, `key: "string"`, with nested brackets masked. */
function directStringProps(body: string): Map<string, { value: string; at: number }> {
  let depth = 0;
  let masked = "";
  for (let i = 0; i < body.length; i += 1) {
    const ch = body[i]!;
    if (ch === '"' || ch === "'" || ch === "`") {
      const start = i;
      for (i += 1; i < body.length && body[i] !== ch; i += 1) if (body[i] === "\\") i += 1;
      const literal = body.slice(start, i + 1);
      masked += depth === 0 ? literal : " ".repeat(literal.length);
      continue;
    }
    if (ch === "{" || ch === "[" || ch === "(") depth += 1;
    masked += depth === 0 ? ch : " ";
    if (ch === "}" || ch === "]" || ch === ")") depth -= 1;
  }
  const props = new Map<string, { value: string; at: number }>();
  for (const m of masked.matchAll(/([A-Za-z_$][\w$]*|"[^"]+")\s*:\s*(["'`])((?:\\.|(?!\2)[^\\])*)\2/g)) {
    const key = m[1]!.replace(/"/g, "");
    if (!props.has(key)) props.set(key, { value: m[3]!, at: m.index! + m[0].length - m[3]!.length - 1 });
  }
  return props;
}

/** An English property beside the literal in the same object (`english`, then `en`, `free`, …, `gloss`). */
function sourceGloss(text: string, example: Example): string | null {
  const range = enclosingObject(text, example.index);
  if (!range) return null;
  const props = directStringProps(text.slice(range[0] + 1, range[1]));
  const own = example.index - range[0] - 1;
  for (const key of ENGLISH_KEYS) {
    const prop = props.get(key);
    if (!prop || prop.at === own || prop.value === example.source || isMorphGloss(prop.value)) continue;
    const gloss = clip(prop.value);
    if (gloss) return gloss;
  }
  return null;
}

const SOURCE_FILE = /\.(?:[cm]?[jt]sx?|vue)$/;

/**
 * The English gloss that sits next to `example` in `text` (the file at `path`), clipped, or `null`.
 * Markdown: an italic or quoted gloss right after the code span (also after `,`, `(` or `=`), the English column on a
 * table row (right of the example first, then left), or the quoted line after the example in its blockquote. TSV:
 * the column headed *english* (or *gloss*, …) on the row, else another sentence-like cell. Source: an `english`
 * (or `en`, `free`, `translation`, `meaning`, `gloss`) string property in the same object literal. A morph gloss
 * line (`z-Azozon | v-walk`) is never a free gloss.
 */
export function freeGlossNear(path: string, text: string, example: Example): string | null {
  let gloss: string | null = null;
  if (path.endsWith(".md")) gloss = markdownGloss(text, example);
  else if (path.endsWith(".tsv")) gloss = tsvGloss(text, example);
  else if (SOURCE_FILE.test(path) && !path.endsWith(".d.ts")) gloss = sourceGloss(text, example);
  return gloss === null ? null : clip(gloss);
}
