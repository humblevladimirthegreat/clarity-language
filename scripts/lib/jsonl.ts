/**
 * The JSONL reader for transcripts and run logs (code-layout.md#fail-loudly). A writer may be mid-append, so a last
 * line with no newline after it that does not parse is a cut-off line and is dropped. A crash can also leave a run of
 * NUL bytes mid-file, where the file grew but the record was never written; the next process appends after it, on
 * the same line when the run has no newline. Leading NUL bytes are dropped from a line, and a line of nothing else is
 * skipped. A record a crash cut off mid-file has the next process's record appended on its line: when the line from
 * some later `{` to its end parses, the cut-off prefix is dropped and that record kept. Any other line that does not
 * parse, a blank line included, throws naming the file and the line.
 */

import { readRequired } from "../../src/fs-required.ts";

/** The records of JSONL `text`; `file` names it in errors. */
export function parseJsonl<T = unknown>(text: string, file: string): T[] {
  return jsonlEntries<T>(text, file).map((e) => e.record);
}

/** Each record of JSONL `text` with its own text (the line, less what a crash left before it), by `parseJsonl`'s rules. */
export function jsonlEntries<T = unknown>(text: string, file: string): { line: string; record: T }[] {
  const lines = text.split("\n");
  const ended = lines.at(-1) === "";
  if (ended) lines.pop();
  const records: { line: string; record: T }[] = [];
  for (const [index, raw] of lines.entries()) {
    const crlf = raw.endsWith("\r") ? raw.slice(0, -1) : raw;
    const line = crlf.replace(/^\0+/, ""); // a crash's unwritten record: those bytes never held one
    if (line === "" && crlf !== "") continue;
    try {
      records.push({ line, record: JSON.parse(line) as T });
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
      if (!ended && index === lines.length - 1) break;
      const appended = appendedRecord<T>(line);
      if (appended === undefined) throw new Error(`${file}:${index + 1}: not a JSON line: ${error.message}`, { cause: error });
      records.push(appended);
    }
  }
  return records;
}

/**
 * The record a crash's next append left after a cut-off one on `line`: the line from the latest `{` whose rest parses
 * as an object, or undefined when none does. A nested object never parses alone, since its rest carries the outer
 * record's closing braces.
 */
function appendedRecord<T>(line: string): { line: string; record: T } | undefined {
  for (let at = line.lastIndexOf("{"); at > 0; at = line.lastIndexOf("{", at - 1)) {
    try {
      const record: unknown = JSON.parse(line.slice(at));
      if (record !== null && typeof record === "object" && !Array.isArray(record)) return { line: line.slice(at), record: record as T };
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
    }
  }
  return undefined;
}

/** The records of the JSONL file at `path`, which must exist. */
export function readJsonl<T = unknown>(path: string): T[] {
  return parseJsonl<T>(readRequired(path), path);
}
