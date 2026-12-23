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

/** The anchor-and-quote keys of an array literal's object elements. */
function heldKeys(array: ts.ArrayLiteralExpression): Set<string> {
  return new Set(array.elements.map((e) => (ts.isObjectLiteralExpression(e) ? keyOf(textOf(property(e, "anchor")), textOf(property(e, "quote"))) : "")));
}

/** Write, in `text` (the source of `file`), the cites of `wantedCites`, by row id. */
export function addVerdicts(file: string, text: string, wantedCites: ReadonlyMap<string, readonly NewCite[]>): VerdictsResult {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const edits: Edit[] = [];
  const found = new Set<string>();
  let cites = 0;

  const visit = (node: ts.Node): void => {
    if (ts.isObjectLiteralExpression(node)) {
      const id = rowId(node);
      const wanted = id === undefined ? undefined : wantedCites.get(id);
      if (id !== undefined && wanted) {
        const cite = property(node, "cite");
        if (cite && !ts.isArrayLiteralExpression(cite) && !ts.isObjectLiteralExpression(cite)) throw new Error(`${file}: row ${id}: \`cite\` is neither an array nor an object literal`);
        found.add(id);
        const keys = !cite ? new Set<string>() : ts.isArrayLiteralExpression(cite) ? heldKeys(cite) : new Set([keyOf(textOf(property(cite, "anchor")), textOf(property(cite, "quote")))]);
        const fresh = wanted.filter((c) => {
          const key = keyOf(c.anchor, c.quote);
          if (keys.has(key)) return false;
          keys.add(key);
          return true;
        });
        const literals = fresh.map(citeLiteral);
        if (cite && ts.isArrayLiteralExpression(cite)) edits.push(...appendElements(text, source, cite, literals));
        else if (cite && literals.length) edits.push({ start: cite.getStart(source), end: cite.getEnd(), text: `[${[cite.getText(source), ...literals].join(", ")}]` });
        else if (literals.length) {
          const idProp = node.properties.find((p) => ts.isPropertyAssignment(p) && ts.isIdentifier(p.name) && p.name.text === "id");
          invariant(idProp, `${file}: row ${id}: no \`id\` property to write \`cite\` after`);
          edits.push({ start: idProp.getEnd(), end: idProp.getEnd(), text: `, cite: [${literals.join(", ")}]` });
        }
        cites += fresh.length;
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return { source: applyEdits(text, edits), cites, unfound: [...wantedCites.keys()].filter((id) => !found.has(id)) };
}
