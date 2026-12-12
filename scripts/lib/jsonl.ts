/**
 * The JSONL reader for transcripts and run logs (code-layout.md#fail-loudly). A writer may be mid-append, so a last
 * line with no newline after it that does not parse is a cut-off line and is dropped. A crash can also leave a line of
 * NUL bytes mid-file, where the file grew but the record was never written, and the next process appended after it;
 * that line is dropped too. Any other line that does not parse, a blank line included, throws naming the file and
 * the line.
 */

import { readRequired } from "../../src/fs-required.ts";

/** The records of JSONL `text`; `file` names it in errors. */
export function parseJsonl<T = unknown>(text: string, file: string): T[] {
  const lines = text.split("\n");
  const ended = lines.at(-1) === "";
  if (ended) lines.pop();
  const records: T[] = [];
  for (const [index, raw] of lines.entries()) {
    const line = raw.endsWith("\r") ? raw.slice(0, -1) : raw;
    if (/^\0+$/.test(line)) continue; // a crash's unwritten record: the bytes were never written, so nothing is lost here
    try {
      records.push(JSON.parse(line) as T);
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
      if (!ended && index === lines.length - 1) break;
      throw new Error(`${file}:${index + 1}: not a JSON line: ${error.message}`, { cause: error });
    }
  }
  return records;
}

/** The records of the JSONL file at `path`, which must exist. */
export function readJsonl<T = unknown>(path: string): T[] {
  return parseJsonl<T>(readRequired(path), path);
}
