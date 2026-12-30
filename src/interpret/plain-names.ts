/**
 * Foreign names read as the text they hold, for a host whose spans are exact texts: a path, a command, a value of an
 * application. `d@<README>` is something called *README* and `d<README>` the word used as a noun (spans.md#pos), two things
 * to the solver and the matcher; to such a host both are the one file. One bearer of a name (`d^@<README>`) stays as it is.
 */
import type { Log } from "./log.js";
import { copyChanged } from "./normalize.js";
import { carriedOf, setCarried } from "./reply-record.js";
import type { Reading, Term } from "./types.js";
import { isNamedLiteral, isNameInstance } from "./value.js";

type LiteralTerm = Extract<Term, { kind: "literal" }>;

const isName = (part: object): part is LiteralTerm => {
  const term = part as Term;
  return term.kind === "literal" && "word" in term && isNamedLiteral(term) && !isNameInstance(term);
};

/** A name's literal as the plain span's, in place. */
function unmark(term: LiteralTerm): void {
  const { family } = term.word;
  if (family.kind !== "writingSpan") return;
  const marks = family.marks.filter((mark) => mark !== "@");
  term.word = { ...term.word, family: { ...family, marks } };
  if (term.values?.["marks"] === undefined) return;
  const { marks: _marks, ...values } = term.values;
  term.values = marks.length ? { ...values, marks: marks.join("") } : values;
}

/** What gives each of these readings, and any part of one, with its foreign names read as plain spans. */
export function plainNames(readings: readonly Reading[]): <T>(part: T) => T {
  const partOf = copyChanged(readings, isName, (copy, of) => {
    if (isName(copy)) unmark(copy);
    const carried = carriedOf(of as Reading);
    if (carried) setCarried(copy as Reading, { ...carried, parts: new Set([...carried.parts].map(partOf)) });
  });
  return partOf;
}

/** A log with its foreign names read as plain spans; its turns' texts and its parse are as they were. */
export function plainLog(log: Log, partOf = plainNames(log.readings)): Log {
  return { ...log, entries: log.entries.map((e) => ({ ...e, readings: e.readings.map(partOf) })), readings: log.readings.map(partOf) };
}
