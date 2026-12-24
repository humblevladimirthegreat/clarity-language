// The `// <word>: <reason>` markers of a source file, which a lint takes as an allowed case on their line or the line
// below: `// fallback:` (scripts/lint-fallbacks.ts) and `// default inventory:` (scripts/lint-inventory-sides.ts); and
// the `// works around:` markers, which a lint counts (scripts/lib/workarounds.ts).
import ts from "typescript";

/** A file's markers by 0-based line, each its reason, trimmed: `""` for a bare one. */
export type LineMarkers = ReadonlyMap<number, readonly string[]>;

/** The `// <word>: <reason>` comments of a file; text in a string or a block comment is none. */
export function lineMarkers(sf: ts.SourceFile, word: string): LineMarkers {
  const out = new Map<number, string[]>();
  if (!sf.text.includes(`${word}:`)) return out;
  const seen = new Set<number>();
  const add = (ranges: ts.CommentRange[] | undefined): void => {
    for (const r of ranges ?? []) {
      if (r.kind !== ts.SyntaxKind.SingleLineCommentTrivia || seen.has(r.pos)) continue;
      seen.add(r.pos);
      const text = sf.text.slice(r.pos + 2, r.end).trimStart();
      if (!text.startsWith(`${word}:`)) continue;
      const line = sf.getLineAndCharacterOfPosition(r.pos).line;
      out.set(line, [...(out.get(line) ?? []), text.slice(word.length + 1).trim()]);
    }
  };
  // Every token, not only every node: a comment in an empty block or before a closing brace is a token's trivia.
  const visit = (node: ts.Node): void => {
    add(ts.getLeadingCommentRanges(sf.text, node.pos));
    add(ts.getTrailingCommentRanges(sf.text, node.end));
    for (const child of node.getChildren(sf)) visit(child);
  };
  visit(sf);
  return out;
}

/** Whether a marker with a reason is on the 0-based line or the one above. */
export function isMarked(markers: LineMarkers, line: number): boolean {
  return [...(markers.get(line) ?? []), ...(markers.get(line - 1) ?? [])].some((reason) => reason !== "");
}

/** The 0-based lines that hold a marker with no reason. */
export function bareMarkers(markers: LineMarkers): number[] {
  return [...markers].filter(([, reasons]) => reasons.includes("")).map(([line]) => line);
}
