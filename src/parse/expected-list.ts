// The expected list a word's syntax error shows (inspect.ts's `inspectErrorFrom`), apart from the inspector so the
// differential test of two word grammars (word-diff.ts) compares what a reader is shown without loading the parser.

export function formatExpectation(item: { type: string; text?: string; description?: string }): string {
  if (item.type === "literal" && item.text) return `"${item.text}"`;
  if (item.type === "other" && item.description) return item.description;
  if (item.type === "end") return "end of word";
  if (item.type === "any") return "any character";
  return item.type;
}

/** The expected list a peggy syntax error's `expected` shows: its first eight items, formatted, each once. */
export function shownExpected(expected: readonly { type: string; text?: string; description?: string }[] | null | undefined): string | undefined {
  const unique = [...new Set(expected?.slice(0, 8).map((item) => formatExpectation(item)).filter(Boolean))];
  return unique.length > 0 ? unique.join(", ") : undefined;
}
