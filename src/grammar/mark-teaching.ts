// The bulk mark of teaching witnesses (grammar-tables.md#teaching-witnesses), `grammar-rows --mark-teaching`: in a
// grammar file's source, each named string literal of a row's `accept` array literal becomes
// `{ text: <the same literal>, teach: true }`. A row is an object literal with an `id` string, or a member's entry in a
// row's `members` object (`rowId`), and an `accept` array literal; the edit keeps the literal's quoting and touches no other text. Which witnesses to mark comes from
// `markableWitnesses` (teaching.ts); this module only rewrites the source. `adoptTeaching` writes `--adopt-examples`:
// a section example made a teaching witness, or a row's `noTeaching` reason.
import ts from "typescript";

/** The new source, how many literals it marks, and each row id (or `id: "witness"`) the source holds no literal for. */
export type MarkResult = { source: string; marked: number; unfound: string[] };

/** Whether a node is a plain string literal (quoted or a template with no substitution). */
export const isText = (node: ts.Node): node is ts.StringLiteral | ts.NoSubstitutionTemplateLiteral =>
  ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node);

/** An expression without its parentheses and `as`/`satisfies` wrappers. */
export function bare(node: ts.Expression): ts.Expression {
  while (ts.isParenthesizedExpression(node) || ts.isAsExpression(node) || ts.isSatisfiesExpression(node)) node = node.expression;
  return node;
}

/** A property of an object literal by its plain name. */
export function property(node: ts.ObjectLiteralExpression, name: string): ts.Expression | undefined {
  for (const p of node.properties)
    if (ts.isPropertyAssignment(p) && (ts.isIdentifier(p.name) || ts.isStringLiteral(p.name)) && p.name.text === name) return bare(p.initializer);
  return undefined;
}

/**
 * The id of the row an object literal is: its `id` string, or, for the entry of key `<member>` in a row's `members`
 * object (a folded group, grammar-tables.md#rows), the row's `memberId` with `{member}` filled. Needs a source file
 * built with its parent nodes set.
 */
export function rowId(node: ts.ObjectLiteralExpression): string | undefined {
  const id = property(node, "id");
  if (id) return isText(id) ? id.text : undefined;
  const entry = node.parent;
  if (!ts.isPropertyAssignment(entry) || !(ts.isIdentifier(entry.name) || ts.isStringLiteral(entry.name)) || !ts.isObjectLiteralExpression(entry.parent)) return undefined;
  const members = entry.parent.parent;
  if (!ts.isPropertyAssignment(members) || !ts.isIdentifier(members.name) || members.name.text !== "members" || !ts.isObjectLiteralExpression(members.parent)) return undefined;
  const template = property(members.parent, "memberId");
  return template && isText(template) ? template.text.split("{member}").join(entry.name.text) : undefined;
}

/** Mark, in `text` (the source of `file`), the witnesses `marks` gives per row id. */
export function markTeaching(file: string, text: string, marks: ReadonlyMap<string, ReadonlySet<string>>): MarkResult {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const edits: { start: number; end: number; text: string }[] = [];
  const found = new Map<string, Set<string>>();
  const visit = (node: ts.Node): void => {
    if (ts.isObjectLiteralExpression(node)) {
      const id = rowId(node);
      const accept = property(node, "accept");
      const wanted = id === undefined ? undefined : marks.get(id);
      if (id !== undefined && wanted && accept && ts.isArrayLiteralExpression(accept)) {
        const seen = found.get(id) ?? new Set<string>();
        found.set(id, seen);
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

/** What `adoptTeaching` writes on one row: teaching witnesses to add, and by a quoted cite's anchor the reason its section shows none (`noTeaching`). */
export type Adoption = { witnesses: readonly string[]; reasons?: ReadonlyMap<string, string> };

/** The new source, how many witnesses and reasons it writes, and each row id the source holds no row for. */
export type AdoptResult = { source: string; added: number; reasons: number; unfound: string[] };

/** The text of a `{ text, teach }` witness literal; undefined for any other element. */
function teachingText(element: ts.Expression): string | undefined {
  if (!ts.isObjectLiteralExpression(element)) return undefined;
  const text = property(element, "text");
  return text && isText(text) ? text.text : undefined;
}

/** The text before `node` on its own line, when only spaces stand there: the indent a new line beside it takes. */
export function lineIndent(text: string, node: ts.Node, source: ts.SourceFile): string | undefined {
  const start = node.getStart(source);
  const lineStart = text.lastIndexOf("\n", start - 1) + 1;
  const before = text.slice(lineStart, start);
  return /^\s*$/.test(before) ? before : undefined;
}

/**
 * Write, in `text` (the source of `file`), each row's adoption (`grammar-rows --adopt-examples`): a witness already
 * written as a plain literal is marked as {@link markTeaching} marks it, one already teaching is left, and any other is
 * appended to the row's `accept` array as `{ text: "…", teach: true }`, on a line of its own when the array's last
 * witness has one; a reason goes in the row's `noTeaching` object under its anchor, the object written just before
 * `accept` when the row has none, and a reason for an anchor the object already holds is left.
 */
export function adoptTeaching(file: string, text: string, adoptions: ReadonlyMap<string, Adoption>): AdoptResult {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const edits: { start: number; end: number; text: string }[] = [];
  const found = new Set<string>();
  let added = 0;
  let reasons = 0;
  const visit = (node: ts.Node): void => {
    if (ts.isObjectLiteralExpression(node)) {
      const id = rowId(node);
      const accept = property(node, "accept");
      const adoption = id === undefined ? undefined : adoptions.get(id);
      if (id !== undefined && adoption && accept && ts.isArrayLiteralExpression(accept)) {
        found.add(id);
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
        const existing = property(node, "noTeaching");
        const held = existing && ts.isObjectLiteralExpression(existing) ? existing : undefined;
        if (existing && !held) throw new Error(`${file}: row ${id}: noTeaching is not an object literal`);
        const have = new Set(held ? held.properties.map((p) => (p.name && (ts.isStringLiteral(p.name) || ts.isIdentifier(p.name)) ? p.name.text : "")) : []);
        const fresh = [...(adoption.reasons ?? new Map<string, string>())].filter(([anchor]) => !have.has(anchor));
        if (fresh.length) {
          const prop = node.properties.find((p) => ts.isPropertyAssignment(p) && bare(p.initializer) === (held ?? accept))!;
          const propIndent = lineIndent(text, prop, source);
          const entry = ([anchor, reason]: [string, string]) => `${JSON.stringify(anchor)}: ${JSON.stringify(reason)}`;
          if (held) {
            const lastEntry = held.properties.at(-1);
            const at = lastEntry ? lastEntry.getEnd() : held.properties.pos;
            const sep = propIndent !== undefined && held.getText(source).includes("\n") ? `\n${propIndent}  ` : " ";
            edits.push({ start: at, end: at, text: fresh.map((e, i) => `${lastEntry || i ? "," : ""}${sep}${entry(e)}`).join("") });
          } else {
            const start = prop.getStart(source);
            const body = propIndent === undefined ? `{ ${fresh.map(entry).join(", ")} }` : `{\n${fresh.map((e) => `${propIndent}  ${entry(e)},`).join("\n")}\n${propIndent}}`;
            edits.push({ start, end: start, text: `noTeaching: ${body},${propIndent === undefined ? " " : `\n${propIndent}`}` });
          }
          reasons += fresh.length;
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
