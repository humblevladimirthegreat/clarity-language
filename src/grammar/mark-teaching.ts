// The bulk mark of teaching witnesses (grammar-tables.md#teaching-witnesses), `grammar-rows --mark-teaching`: in a
// grammar file's source, each named string literal of a row's `accept` array literal becomes
// `{ text: <the same literal>, teach: true }`. A row is an object literal with an `id` string and an `accept` array
// literal; the edit keeps the literal's quoting and touches no other text. Which witnesses to mark comes from
// `markableWitnesses` (teaching.ts); this module only rewrites the source. `adoptTeaching` writes `--adopt-examples`:
// a section example made a teaching witness, or a row's `noTeaching` reason.
import ts from "typescript";

/** The new source, how many literals it marks, and each row id (or `id: "witness"`) the source holds no literal for. */
export type MarkResult = { source: string; marked: number; unfound: string[] };

const isText = (node: ts.Node): node is ts.StringLiteral | ts.NoSubstitutionTemplateLiteral =>
  ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node);

/** An expression without its parentheses and `as`/`satisfies` wrappers. */
function bare(node: ts.Expression): ts.Expression {
  while (ts.isParenthesizedExpression(node) || ts.isAsExpression(node) || ts.isSatisfiesExpression(node)) node = node.expression;
  return node;
}

/** A property of an object literal by its plain name. */
function property(node: ts.ObjectLiteralExpression, name: string): ts.Expression | undefined {
  for (const p of node.properties)
    if (ts.isPropertyAssignment(p) && (ts.isIdentifier(p.name) || ts.isStringLiteral(p.name)) && p.name.text === name) return bare(p.initializer);
  return undefined;
}

/** Mark, in `text` (the source of `file`), the witnesses `marks` gives per row id. */
export function markTeaching(file: string, text: string, marks: ReadonlyMap<string, ReadonlySet<string>>): MarkResult {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const edits: { start: number; end: number; text: string }[] = [];
  const found = new Map<string, Set<string>>();
  const visit = (node: ts.Node): void => {
    if (ts.isObjectLiteralExpression(node)) {
      const id = property(node, "id");
      const accept = property(node, "accept");
      const wanted = id && isText(id) ? marks.get(id.text) : undefined;
      if (id && isText(id) && wanted && accept && ts.isArrayLiteralExpression(accept)) {
        const seen = found.get(id.text) ?? new Set<string>();
        found.set(id.text, seen);
        for (const element of accept.elements) {
          if (!isText(element) || !wanted.has(element.text)) continue;
          seen.add(element.text);
          edits.push({ start: element.getStart(source), end: element.getEnd(), text: `{ text: ${element.getText(source)}, teach: true }` });
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  let out = text;
  for (const e of edits.sort((a, b) => b.start - a.start)) out = out.slice(0, e.start) + e.text + out.slice(e.end);
  const unfound = [...marks].flatMap(([id, witnesses]) => {
    const seen = found.get(id);
    if (!seen) return [id];
    return [...witnesses].filter((w) => !seen.has(w)).map((w) => `${id}: ${JSON.stringify(w)}`);
  });
  return { source: out, marked: edits.length, unfound };
}

/** What `adoptTeaching` writes on one row: teaching witnesses to add, and the reason it shows none (`noTeaching`). */
export type Adoption = { witnesses: readonly string[]; reason?: string };

/** The new source, how many witnesses and reasons it writes, and each row id the source holds no row for. */
export type AdoptResult = { source: string; added: number; reasons: number; unfound: string[] };

/** The text of a `{ text, teach }` witness literal; undefined for any other element. */
function teachingText(element: ts.Expression): string | undefined {
  if (!ts.isObjectLiteralExpression(element)) return undefined;
  const text = property(element, "text");
  return text && isText(text) ? text.text : undefined;
}

/** The text before `node` on its own line, when only spaces stand there: the indent a new line beside it takes. */
function lineIndent(text: string, node: ts.Node, source: ts.SourceFile): string | undefined {
  const start = node.getStart(source);
  const lineStart = text.lastIndexOf("\n", start - 1) + 1;
  const before = text.slice(lineStart, start);
  return /^\s*$/.test(before) ? before : undefined;
}

/**
 * Write, in `text` (the source of `file`), each row's adoption (`grammar-rows --adopt-examples`): a witness already
 * written as a plain literal is marked as {@link markTeaching} marks it, one already teaching is left, and any other is
 * appended to the row's `accept` array as `{ text: "…", teach: true }`, on a line of its own when the array's last
 * witness has one; a reason goes in a `noTeaching` property just before `accept`.
 */
export function adoptTeaching(file: string, text: string, adoptions: ReadonlyMap<string, Adoption>): AdoptResult {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const edits: { start: number; end: number; text: string }[] = [];
  const found = new Set<string>();
  let added = 0;
  let reasons = 0;
  const visit = (node: ts.Node): void => {
    if (ts.isObjectLiteralExpression(node)) {
      const id = property(node, "id");
      const accept = property(node, "accept");
      const adoption = id && isText(id) ? adoptions.get(id.text) : undefined;
      if (id && isText(id) && adoption && accept && ts.isArrayLiteralExpression(accept)) {
        found.add(id.text);
        const elements = [...accept.elements];
        const last = elements.at(-1);
        const indent = last ? lineIndent(text, last, source) : undefined;
        for (const witness of new Set(adoption.witnesses)) {
          const plain = elements.find((e) => isText(e) && e.text === witness);
          if (plain) {
            edits.push({ start: plain.getStart(source), end: plain.getEnd(), text: `{ text: ${plain.getText(source)}, teach: true }` });
            added++;
            continue;
          }
          if (elements.some((e) => teachingText(e) === witness)) continue;
          const literal = `{ text: ${JSON.stringify(witness)}, teach: true }`;
          const at = last ? last.getEnd() : accept.elements.pos;
          edits.push({ start: at, end: at, text: last ? `,${indent === undefined ? " " : `\n${indent}`}${literal}` : literal });
          added++;
        }
        if (adoption.reason !== undefined && property(node, "noTeaching") === undefined) {
          const prop = node.properties.find((p) => ts.isPropertyAssignment(p) && bare(p.initializer) === accept)!;
          const propIndent = lineIndent(text, prop, source);
          const start = prop.getStart(source);
          edits.push({ start, end: start, text: `noTeaching: ${JSON.stringify(adoption.reason)},${propIndent === undefined ? " " : `\n${propIndent}`}` });
          reasons++;
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  let out = text;
  for (const e of edits.sort((a, b) => b.start - a.start)) out = out.slice(0, e.start) + e.text + out.slice(e.end);
  return { source: out, added, reasons, unfound: [...adoptions.keys()].filter((id) => !found.has(id)) };
}
