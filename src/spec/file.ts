/**
 * The spec reader: a spec file's sentences and their log. The file is one solver fixture case (`parseProbe`): `@ id`
 * tags the next sentence, `= English` gives the English of the sentence before it, `#` lines and blanks are skipped,
 * `Name:` sets the speaker. A spec has no cases and asks nothing, so a `---` or `?` line is an error.
 */
import { readFileSync } from "node:fs";
import { buildLog } from "../interpret/log.js";
import { parseProbe } from "../interpret/probe.js";
import type { ReadingId } from "../interpret/types.js";
import type { ClassifyTables } from "../parse/classify.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import type { SpecFile, SpecSentence } from "./types.js";

const fail = (path: string, line: number, message: string): never => {
  throw new Error(`${path}:${line}: ${message}`);
};

/** A spec file's text read into its sentences and log. Throws, naming the line, on a `---`, `?` or stray `=` line. */
export function parseSpec(text: string, path: string, tables: ClassifyTables = loadDefaultTables()): SpecFile {
  const lines = text.split("\n");
  lines.forEach((raw, i) => {
    const line = raw.trim();
    if (line.startsWith("---")) fail(path, i + 1, "a spec is one case: no `---` line");
    if (line.startsWith("?")) fail(path, i + 1, "a spec asks nothing: no `?` line");
  });
  const turns = parseProbe(text)[0]?.turns ?? [];
  const sentences: SpecSentence[] = turns.map((t, turn) => ({ id: t.tag ?? `L${t.line}`, line: t.line, text: t.text, turn }));
  // `parseProbe` skips the English lines: each goes to the latest sentence above it.
  const english = new Map<SpecSentence, string[]>();
  lines.forEach((raw, i) => {
    const line = raw.trim();
    if (!line.startsWith("=")) return;
    const sentence = sentences.filter((s) => s.line < i + 1).at(-1) ?? fail(path, i + 1, "an English line with no sentence before it");
    english.set(sentence, [...(english.get(sentence) ?? []), line.slice(1).trim()]);
  });
  for (const [sentence, parts] of english) sentence.english = parts.join(" ");
  const seen = new Map<string, number>();
  for (const s of sentences) {
    const before = seen.get(s.id);
    if (before !== undefined) fail(path, s.line, `the id \`${s.id}\` is already the sentence on line ${before}`);
    seen.set(s.id, s.line);
  }
  const log = buildLog(turns.map(({ speaker, at, text }) => ({ speaker, at, text })), tables);
  const rejected = log.rejected.map((r) => {
    const s = sentences[r.at]!;
    return { id: s.id, line: s.line, error: r.error.split("\n")[0]! };
  });
  return { path, sentences, log, rejected, tables };
}

/** The spec file at `path`, read with the default tables. */
export function readSpec(path: string, tables?: ClassifyTables): SpecFile {
  return parseSpec(readFileSync(path, "utf8"), path, tables);
}

/** The sentence a reading belongs to: its own, or, for a nested reading (`t:0.1/d`), the sentence of the reading that holds it. */
export function sentenceOf(spec: SpecFile, readingId: ReadingId): SpecSentence | undefined {
  const top = readingId.split("/")[0]!;
  const entry = spec.log.entries.find((e) => e.readings.some((r) => r.id === top));
  return entry && spec.sentences[entry.at];
}
