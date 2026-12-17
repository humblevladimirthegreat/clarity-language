// The bulk mark of teaching witnesses (grammar-tables.md#teaching-witnesses), `grammar-rows --mark-teaching`: in a
// grammar file's source, each named string literal of a row's `accept` array literal becomes
// `{ text: <the same literal>, teach: true }`. A row is an object literal with an `id` string and an `accept` array
// literal; the edit keeps the literal's quoting and touches no other text. Which witnesses to mark comes from
// `markableWitnesses` (teaching.ts); this module only rewrites the source.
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
