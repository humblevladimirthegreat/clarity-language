// The bulk writer of judged verdicts (grammar-tables.md#verdicts), `grammar-rows --add-verdicts --from TSV`: in a
// grammar file's source, a cite appended to a row's `cite` array literal, a page added to `summaries.judged`, and an
// entry appended to `summaries.noise` or `summaries.pending`, the `summaries` object written just after the file's
// `prose` object when it has none. A row is an object literal with an `id` string, or a member's entry in a row's
// `members` object (`rowId`, mark-teaching.ts), and a `cite` array literal. The
// edits touch no other text, and a cite, page or entry the source already holds is left. Which file a line goes to is
// the caller's (scripts/grammar-rows.ts); this module only rewrites one source.
import ts from "typescript";

import { invariant } from "../assert.js";
import { isText, lineIndent, property, rowId } from "./mark-teaching.js";
import type { ProseVerdict } from "./types.js";

/** A cite to append to a row. */
export type NewCite = { anchor: string; quote: string };

/** What {@link addVerdicts} writes in one file: cites by row id, the pages it judges the summaries of, and the summary entries. */
export type Verdicts = {
  cites: ReadonlyMap<string, readonly NewCite[]>;
  judged: readonly string[];
  noise: readonly ProseVerdict[];
  pending: readonly ProseVerdict[];
};

/** The new source, how many cites and summary lines (pages and entries) it writes, and each row id the source holds no row for. */
export type VerdictsResult = { source: string; cites: number; entries: number; unfound: string[] };

/** One replacement in a source, by its offsets. */
export type Edit = { start: number; end: number; text: string };

/** A source with its edits made; they may not overlap. */
export function applyEdits(text: string, edits: readonly Edit[]): string {
  let out = text;
  for (const e of [...edits].sort((a, b) => b.start - a.start)) out = out.slice(0, e.start) + e.text + out.slice(e.end);
  return out;
}

/** Append element literals to an array literal: each on a line of its own when the last element has one, else after `, `; an empty array gets them on lines under `indent` when given. */
export function appendElements(text: string, source: ts.SourceFile, array: ts.ArrayLiteralExpression, literals: readonly string[], indent?: string): Edit[] {
  if (!literals.length) return [];
  const last = array.elements.at(-1);
  if (last) {
    const own = lineIndent(text, last, source);
    return [{ start: last.getEnd(), end: last.getEnd(), text: literals.map((l) => `,${own === undefined ? " " : `\n${own}`}${l}`).join("") }];
  }
  const body = indent === undefined ? literals.join(", ") : `\n${literals.map((l) => `${indent}  ${l},`).join("\n")}\n${indent}`;
  return [{ start: array.getStart(source) + 1, end: array.getEnd() - 1, text: body }];
}

const textOf = (node: ts.Expression | undefined): string | undefined => (node && isText(node) ? node.text : undefined);
const keyOf = (anchor: string | undefined, quote: string | undefined): string => `${anchor}\u0000${quote}`;
const citeLiteral = (c: NewCite): string => `{ anchor: ${JSON.stringify(c.anchor)}, quote: ${JSON.stringify(c.quote)} }`;
const entryLiteral = (v: ProseVerdict): string => `{ anchor: ${JSON.stringify(v.anchor)}, quote: ${JSON.stringify(v.quote)}, why: ${JSON.stringify(v.why)} }`;

/** The anchor-and-quote keys of an array literal's object elements. */
function heldKeys(array: ts.ArrayLiteralExpression): Set<string> {
  return new Set(array.elements.map((e) => (ts.isObjectLiteralExpression(e) ? keyOf(textOf(property(e, "anchor")), textOf(property(e, "quote"))) : "")));
}

/** Write, in `text` (the source of `file`), the cites, judged pages and summary entries of `verdicts`. */
export function addVerdicts(file: string, text: string, verdicts: Verdicts): VerdictsResult {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const edits: Edit[] = [];
  const found = new Set<string>();
  let cites = 0;
  let entries = 0;
  let summariesSeen = false;

  const append = (array: ts.ArrayLiteralExpression, literals: readonly string[], indent?: string): void => {
    edits.push(...appendElements(text, source, array, literals, indent));
  };

  const summaryLines = (prose: ts.PropertyAssignment, owner: ts.ObjectLiteralExpression): void => {
    summariesSeen = true;
    const indent = lineIndent(text, prose, source);
    if (indent === undefined) throw new Error(`${file}: \`prose\` is not on a line of its own`);
    const held = property(owner, "summaries");
    if (held === undefined) {
      const pages = verdicts.judged.filter((p, i, all) => all.indexOf(p) === i);
      const list = (vs: readonly ProseVerdict[]): string => {
        const fresh = vs.filter((v, i, all) => all.findIndex((w) => keyOf(w.anchor, w.quote) === keyOf(v.anchor, v.quote)) === i);
        return fresh.length ? `[\n${fresh.map((v) => `${indent}    ${entryLiteral(v)},`).join("\n")}\n${indent}  ]` : "[]";
      };
      const body = `summaries: {\n${indent}  judged: [${pages.map((p) => JSON.stringify(p)).join(", ")}],\n${indent}  noise: ${list(verdicts.noise)},\n${indent}  pending: ${list(verdicts.pending)},\n${indent}}`;
      edits.push({ start: prose.getEnd(), end: prose.getEnd(), text: `,\n${indent}${body}` });
      entries += pages.length + new Set([...verdicts.noise, ...verdicts.pending].map((v) => keyOf(v.anchor, v.quote))).size;
      return;
    }
    if (!ts.isObjectLiteralExpression(held)) throw new Error(`${file}: \`summaries\` is not an object literal`);
    const field = (name: string): ts.ArrayLiteralExpression => {
      const value = property(held, name);
      if (!value || !ts.isArrayLiteralExpression(value)) throw new Error(`${file}: \`summaries.${name}\` is not an array literal`);
      return value;
    };
    const judged = field("judged");
    const have = new Set(judged.elements.map((e) => textOf(e)));
    const pages = verdicts.judged.filter((p, i, all) => !have.has(p) && all.indexOf(p) === i);
    append(judged, pages.map((p) => JSON.stringify(p)));
    entries += pages.length;
    for (const [name, vs] of [["noise", verdicts.noise], ["pending", verdicts.pending]] as const) {
      const array = field(name);
      const keys = heldKeys(array);
      const fresh = vs.filter((v) => {
        const key = keyOf(v.anchor, v.quote);
        if (keys.has(key)) return false;
        keys.add(key);
        return true;
      });
      append(array, fresh.map(entryLiteral), `${indent}  `);
      entries += fresh.length;
    }
  };

  const wantsSummaries = verdicts.judged.length > 0 || verdicts.noise.length > 0 || verdicts.pending.length > 0;
  const visit = (node: ts.Node): void => {
    if (ts.isObjectLiteralExpression(node)) {
      const id = rowId(node);
      const wanted = id === undefined ? undefined : verdicts.cites.get(id);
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
        if (cite && ts.isArrayLiteralExpression(cite)) append(cite, literals);
        else if (cite && literals.length) edits.push({ start: cite.getStart(source), end: cite.getEnd(), text: `[${[cite.getText(source), ...literals].join(", ")}]` });
        else if (literals.length) {
          const idProp = node.properties.find((p) => ts.isPropertyAssignment(p) && ts.isIdentifier(p.name) && p.name.text === "id");
          invariant(idProp, `${file}: row ${id}: no \`id\` property to write \`cite\` after`);
          edits.push({ start: idProp.getEnd(), end: idProp.getEnd(), text: `, cite: [${literals.join(", ")}]` });
        }
        cites += fresh.length;
      }
      const prose = node.properties.find((p): p is ts.PropertyAssignment => ts.isPropertyAssignment(p) && ts.isIdentifier(p.name) && p.name.text === "prose");
      if (wantsSummaries && prose && ts.isObjectLiteralExpression(prose.initializer) && property(prose.initializer, "judged")) summaryLines(prose, node);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  if (wantsSummaries && !summariesSeen) throw new Error(`${file}: no \`prose\` object with \`judged\` to write \`summaries\` beside`);
  return { source: applyEdits(text, edits), cites, entries, unfound: [...verdicts.cites.keys()].filter((id) => !found.has(id)) };
}
