// The bulk writer of cites (grammar-tables.md#verdicts), `grammar-rows --add-verdicts --from TSV`: in a grammar file's
// source, a cite appended to a row's `cite` array literal. A row is an object literal with an `id` string, or a
// member's entry in a row's `members` object (`rowId`, mark-teaching.ts). The edits touch no other text, and a cite the
// source already holds is left. Which rows a file holds is the caller's to join (scripts/grammar-rows.ts); this module
// only rewrites one source.
import ts from "typescript";

import { invariant } from "../assert.js";
import { isText, lineIndent, property, rowId } from "./mark-teaching.js";

/** A cite to append to a row. */
export type NewCite = { anchor: string; quote: string };

/** The new source, how many cites it writes, and each row id the source holds no row for. */
export type VerdictsResult = { source: string; cites: number; unfound: string[] };

/** One replacement in a source, by its offsets. */
export type Edit = { start: number; end: number; text: string };

/** A source with its edits made; they may not overlap. */
export function applyEdits(text: string, edits: readonly Edit[]): string {
  let out = text;
  for (const e of [...edits].sort((a, b) => b.start - a.start)) out = out.slice(0, e.start) + e.text + out.slice(e.end);
  return out;
}

/** Append element literals to an array literal: each on a line of its own when the last element has one, else after `, `. */
function appendElements(text: string, source: ts.SourceFile, array: ts.ArrayLiteralExpression, literals: readonly string[]): Edit[] {
  if (!literals.length) return [];
  const last = array.elements.at(-1);
  if (!last) return [{ start: array.getStart(source) + 1, end: array.getEnd() - 1, text: literals.join(", ") }];
  const own = lineIndent(text, last, source);
  return [{ start: last.getEnd(), end: last.getEnd(), text: literals.map((l) => `,${own === undefined ? " " : `\n${own}`}${l}`).join("") }];
}

const textOf = (node: ts.Expression | undefined): string | undefined => (node && isText(node) ? node.text : undefined);
const keyOf = (anchor: string | undefined, quote: string | undefined): string => `${anchor}\u0000${quote}`;
const citeLiteral = (c: NewCite): string => `{ anchor: ${JSON.stringify(c.anchor)}, quote: ${JSON.stringify(c.quote)} }`;

/** A row's object literal, with its `cite` literal and the cites that holds, by anchor and by anchor and quote. */
type RowNode = { node: ts.ObjectLiteralExpression; cite: ts.ArrayLiteralExpression | ts.ObjectLiteralExpression | undefined; anchors: Set<string>; keys: Set<string> };

function rowNode(file: string, id: string, node: ts.ObjectLiteralExpression): RowNode {
  const cite = property(node, "cite");
  if (cite && !ts.isArrayLiteralExpression(cite) && !ts.isObjectLiteralExpression(cite)) throw new Error(`${file}: row ${id}: \`cite\` is neither an array nor an object literal`);
  const held = !cite ? [] : ts.isArrayLiteralExpression(cite) ? cite.elements.filter(ts.isObjectLiteralExpression) : [cite];
  return {
    node,
    cite,
    anchors: new Set(held.flatMap((c) => textOf(property(c, "anchor")) ?? [])),
    keys: new Set(held.map((c) => keyOf(textOf(property(c, "anchor")), textOf(property(c, "quote"))))),
  };
}

/**
 * Write, in `text` (the source of `file`), the cites of `wantedCites`, by row id. Where rows of the file share an id, a
 * cite goes to the one that already cites its anchor; when none or more than one does, it throws and names them, since
 * the id does not say which row is meant.
 */
export function addVerdicts(file: string, text: string, wantedCites: ReadonlyMap<string, readonly NewCite[]>): VerdictsResult {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const rowsById = new Map<string, RowNode[]>();
  const visit = (node: ts.Node): void => {
    if (ts.isObjectLiteralExpression(node)) {
      const id = rowId(node);
      if (id !== undefined && wantedCites.has(id)) rowsById.set(id, [...(rowsById.get(id) ?? []), rowNode(file, id, node)]);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);

  const fresh = new Map<RowNode, NewCite[]>();
  let cites = 0;
  for (const [id, rows] of rowsById) {
    for (const c of wantedCites.get(id)!) {
      const key = keyOf(c.anchor, c.quote);
      if (rows.some((row) => row.keys.has(key))) continue;
      const citing = rows.length === 1 ? rows : rows.filter((row) => row.anchors.has(c.anchor));
      if (citing.length !== 1) {
        const lines = rows.map((row) => `line ${source.getLineAndCharacterOfPosition(row.node.getStart(source)).line + 1}`).join(", ");
        throw new Error(`${file}: ${rows.length} rows have the id ${id} (${lines}), and ${citing.length === 0 ? "none" : citing.length} of them cite ${c.anchor}: write this cite by hand on the row it is for`);
      }
      const row = citing[0]!;
      row.keys.add(key);
      fresh.set(row, [...(fresh.get(row) ?? []), c]);
      cites += 1;
    }
  }

  const edits: Edit[] = [];
  for (const [{ node, cite }, added] of fresh) {
    const literals = added.map(citeLiteral);
    if (cite && ts.isArrayLiteralExpression(cite)) edits.push(...appendElements(text, source, cite, literals));
    else if (cite) edits.push({ start: cite.getStart(source), end: cite.getEnd(), text: `[${[cite.getText(source), ...literals].join(", ")}]` });
    else {
      const idProp = node.properties.find((p) => ts.isPropertyAssignment(p) && ts.isIdentifier(p.name) && p.name.text === "id");
      invariant(idProp, () => `${file}: row ${rowId(node)}: no \`id\` property to write \`cite\` after`);
      edits.push({ start: idProp.getEnd(), end: idProp.getEnd(), text: `, cite: [${literals.join(", ")}]` });
    }
  }
  return { source: applyEdits(text, edits), cites, unfound: [...wantedCites.keys()].filter((id) => !rowsById.has(id)) };
}
