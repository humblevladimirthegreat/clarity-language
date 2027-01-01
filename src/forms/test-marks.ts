/** For the tests of a trade: a test's source with the marks the tool adds, and with its marks taken off. */
import ts from "typescript";

import { marksOf } from "./marks.js";
import { unmarkedIn, withMarks, type UnmarkedContext } from "./unmarked.js";

/** A source with a mark on each text that reads as Ageben, its import of them left out. */
export const markedBy = (source: string, reads: UnmarkedContext): string => withMarks(source, "x.test.ts", unmarkedIn(source, "x.test.ts", reads), "./ageben-marks.js").replace(/^import .*\n/, "");

/** A source with its marks taken off, a marked key's brackets too. */
export function bare(source: string): string {
  const tree = ts.createSourceFile("x.test.ts", source, ts.ScriptTarget.Latest, true);
  const cuts = marksOf(tree).flatMap(({ call }) => {
    const text = call.arguments[0]!; // a mark takes a text
    return [[call.getStart(tree), text.getStart(tree)], [text.getEnd(), call.getEnd()]] as const;
  });
  let out = source;
  for (const [at, end] of [...cuts].sort((a, b) => b[0] - a[0])) out = out.slice(0, at) + out.slice(end);
  return out.replace(/\{ \["(\w+)"\]:/g, "{ $1:").replace(/(?<=\w)\["([a-z]{3,})"\]/g, ".$1");
}
