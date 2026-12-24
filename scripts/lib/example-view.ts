/**
 * A grammar page with only what it marks as Ageben: each code span with its marker (`{lint:…}`), one to a paragraph and
 * each once, and each fenced block whole. The word test (scripts/word-test.ts) reads its pages through this view and
 * the build job cache keys the job on it (`pages: "examples"`, scripts/lib/build-job-cache.ts), so an edit to a page's
 * prose, or to its comments, changes neither. No import: the build loads the cache with Node alone.
 */

/** A fenced block, or a code span on one line with the marker right after it. */
const MARKED = /^```[^\n]*\n[\s\S]*?^```[^\n]*$|(`+)(?!`)[^\n]*?[^`\n]\1(?!`)(?:\{[^}\n]*\})?/gm;

/** The page's marked text alone, in the page's order. */
export function exampleView(markdown: string): string {
  const spans = markdown.replace(/<!--[\s\S]*?-->/g, "").match(MARKED) ?? [];
  return `${[...new Set(spans)].join("\n\n")}\n`;
}
