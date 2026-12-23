// The source edits of `grammar-rows --own-summaries --write` (own-summaries.ts): in a grammar file's source, `agentText`
// on each owner, the summary quotes that go from its `cite` array, and in the `summaries` object the entries that own
// their sentences, the page moved from `judged` to `rendered`, and the order lists. An owner is found by its place in
// the file (`holderAt`, summary-only.ts), so each list is one literal per row. No other text is touched.
import ts from "typescript";

import { invariant } from "../assert.js";
import { appendElements, applyEdits, type Edit } from "./add-verdicts.js";
import { isText, lineIndent, property } from "./mark-teaching.js";
import { entryKey, type FileChange } from "./own-summaries.js";
import { holderAt } from "./summary-only.js";
import type { GrammarFile } from "./types.js";

/** An object of string fields as the grammar files write one: `{ anchor: "…", says: "…" }`. */
const literal = (value: Record<string, string | readonly string[] | undefined>): string =>
  `{ ${Object.entries(value).flatMap(([k, v]) => (v === undefined ? [] : [`${k}: ${typeof v === "string" ? JSON.stringify(v) : `[${v.map((x) => JSON.stringify(x)).join(", ")}]`}`])).join(", ")} }`;

/** The edits that take the elements at `drop` out of an array literal, each with its comma and the comments above it. */
function dropElements(source: ts.SourceFile, array: ts.ArrayLiteralExpression, drop: ReadonlySet<number>): Edit[] {
  const { elements } = array;
  if (elements.length > 0 && elements.every((_, i) => drop.has(i))) return [{ start: array.getStart(source) + 1, end: array.getEnd() - 1, text: "" }];
  const out: Edit[] = [];
  for (let i = 0; i < elements.length; i++) {
    if (!drop.has(i)) continue;
    let next = i;
    while (drop.has(next)) next++;
    if (next === elements.length) out.push({ start: elements[i]!.pos - 1, end: elements[next - 1]!.getEnd(), text: "" });
    else if (i === 0) out.push({ start: elements[0]!.getStart(source), end: elements[next]!.getStart(source), text: "" });
    else out.push({ start: elements[i]!.pos, end: elements[next]!.pos, text: "" });
    i = next;
  }
  return out;
}

/** `text`, the source of `file`, with `change` made; throws where the source has no literal for an owner or an entry the change names. */
export function writeOwnText(file: GrammarFile, text: string, change: FileChange): string {
  const source = ts.createSourceFile(file.file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const edits: Edit[] = [];
  const wanted = new Set([...change.texts.keys(), ...change.cites.map((c) => c.at)]);
  const found = new Set<string>();
  let summariesSeen = false;

  const assignment = (node: ts.ObjectLiteralExpression, name: string): ts.PropertyAssignment | undefined =>
    node.properties.find((p): p is ts.PropertyAssignment => ts.isPropertyAssignment(p) && (ts.isIdentifier(p.name) || ts.isStringLiteral(p.name)) && p.name.text === name);
  const arrayAt = (node: ts.ObjectLiteralExpression, name: string): ts.ArrayLiteralExpression => {
    const value = property(node, name);
    invariant(value && ts.isArrayLiteralExpression(value), `${file.file}: \`${name}\` is not an array literal`);
    return value;
  };
  /** A new array property's text, to stand right after the property `after`: on lines of its own where that one is. */
  const newArray = (after: ts.Node, name: string, literals: readonly string[], lines: boolean): string => {
    const indent = lineIndent(text, after, source);
    if (indent === undefined) return `, ${name}: [${literals.join(", ")}]`;
    return `,\n${indent}${name}: ${lines ? `[\n${literals.map((l) => `${indent}  ${l},`).join("\n")}\n${indent}]` : `[${literals.join(", ")}]`}`;
  };

  const owner = (node: ts.ObjectLiteralExpression, name: string): void => {
    if (!wanted.has(name)) return;
    found.add(name);
    const texts = (change.texts.get(name) ?? []).map((t) => literal(t));
    if (texts.length) {
      if (property(node, "agentText")) edits.push(...appendElements(text, source, arrayAt(node, "agentText"), texts));
      else {
        const after = assignment(node, "cite") ?? assignment(node, "anchor") ?? node.properties.at(-1);
        invariant(after, `${file.file}: ${name}: no property to write \`agentText\` after`);
        edits.push({ start: after.getEnd(), end: after.getEnd(), text: newArray(after, "agentText", texts, true) });
      }
    }
    const c = change.cites.find((x) => x.at === name);
    if (c) {
      const cite = arrayAt(node, "cite");
      const drop = new Set(c.drop);
      if (c.first !== undefined) {
        // The first cite is where the row sits, so another quote of its section takes its place.
        const [gone, moved] = [cite.elements[0]!, cite.elements[c.first]!];
        edits.push({ start: gone.getStart(source), end: gone.getEnd(), text: moved.getText(source) });
        drop.delete(0);
        drop.add(c.first);
      }
      edits.push(...dropElements(source, cite, drop));
    }
  };

  const summaries = (node: ts.ObjectLiteralExpression): void => {
    summariesSeen = true;
    const judged = arrayAt(node, "judged");
    const out = new Set(judged.elements.flatMap((e, i) => (isText(e) && change.rendered.includes(e.text) ? [i] : [])));
    if (out.size) edits.push(...dropElements(source, judged, out));
    let seen = 0;
    for (const kind of ["noise", "pending"] as const) {
      const array = arrayAt(node, kind);
      const drop = new Set<number>();
      array.elements.forEach((element, index) => {
        const becomes = change.entries.get(entryKey({ kind, index }));
        if (!becomes) return;
        seen++;
        const indent = lineIndent(text, element, source);
        if (!becomes.length) drop.add(index);
        else edits.push({ start: element.getStart(source), end: element.getEnd(), text: becomes.map((v) => literal(v)).join(indent === undefined ? ", " : `,\n${indent}`) });
      });
      edits.push(...dropElements(source, array, drop));
    }
    invariant(seen === change.entries.size, `${file.file}: ${change.entries.size - seen} summary entr(ies) of the change are not in the source`);
    if (!change.rendered.length) return;
    const pages = change.rendered.map((p) => JSON.stringify(p));
    const order = change.order.map((o) => literal(o));
    const last = assignment(node, "pending")!;
    let added = "";
    if (property(node, "rendered")) edits.push(...appendElements(text, source, arrayAt(node, "rendered"), pages));
    else added += newArray(last, "rendered", pages, false);
    if (property(node, "order")) edits.push(...appendElements(text, source, arrayAt(node, "order"), order));
    else added += newArray(last, "order", order, true);
    if (added) edits.push({ start: last.getEnd(), end: last.getEnd(), text: added });
  };

  const visit = (node: ts.Node): void => {
    if (!ts.isObjectLiteralExpression(node) || !property(node, "file")) return ts.forEachChild(node, visit);
    for (const list of ["wordRules", "constructions", "families", "pairExceptions"] as const) {
      const rows = property(node, list);
      if (!rows || !ts.isArrayLiteralExpression(rows)) continue;
      invariant(rows.elements.length === file[list]?.length, `${file.file}: \`${list}\` is not written as one literal per row`);
      rows.elements.forEach((row, index) => {
        if (!ts.isObjectLiteralExpression(row)) return;
        owner(row, holderAt(list, index));
        const members = property(row, "members");
        if (members && ts.isObjectLiteralExpression(members))
          for (const p of members.properties)
            if (ts.isPropertyAssignment(p) && (ts.isIdentifier(p.name) || ts.isStringLiteral(p.name)) && ts.isObjectLiteralExpression(p.initializer)) owner(p.initializer, holderAt(list, index, p.name.text));
      });
    }
    const held = property(node, "summaries");
    if (held && ts.isObjectLiteralExpression(held)) summaries(held);
  };
  visit(source);
  const unfound = [...wanted].filter((n) => !found.has(n));
  if (unfound.length) throw new Error(`${file.file}: no literal in the source for ${unfound.join(", ")}`);
  if (!summariesSeen && (change.entries.size || change.rendered.length)) throw new Error(`${file.file}: no \`summaries\` object literal`);
  return applyEdits(text, edits);
}
