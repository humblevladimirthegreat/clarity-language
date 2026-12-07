/**
 * The implementation prompt (ageben-spec.md#implementation-and-read-back, step 2): what an implementer is handed. It
 * carries the IR as JSON, one object per sentence with its id, topic, kinds, Ageben, English, morph gloss and meaning
 * views, and nothing of the readings or the parse; then the notes and warnings of the checks, by sentence id; then the
 * rule that every test name and a trace table cite the sentence ids. The prompt is built from the records and the
 * findings only: it reads no spec file and runs no check.
 */
import type { MeaningReading } from "../realize/meaning.js";
import type { Finding, SpecRecord, SpecTopic } from "./types.js";

/** One sentence of the IR as the prompt carries it. */
export type PromptRecord = {
  id: string;
  line: number;
  topic?: SpecTopic;
  kind: SpecRecord["kind"];
  ageben: string;
  english?: string;
  gloss: string;
  meaning: MeaningReading[];
};

/** The prompt's view of a record: the IR fields, the Ageben from the round trip, and no trip internals. */
export function promptRecord(record: SpecRecord): PromptRecord {
  return {
    id: record.id,
    line: record.line,
    ...(record.topic ? { topic: record.topic } : {}),
    kind: record.kind,
    ageben: record.trip.ageben,
    ...(record.english !== undefined ? { english: record.english } : {}),
    gloss: record.gloss,
    meaning: record.meaning,
  };
}

/** The findings the prompt carries: the notes and warnings, not the failures (a failing spec is fixed, not built). */
export function promptFindings(findings: readonly Finding[]): Finding[] {
  return findings.filter((f) => f.level === "warn" || f.level === "note");
}

function findingLine(f: Finding): string {
  return `- ${f.level} (${f.check}): ${f.message}`;
}

/** The notes section: the findings about each sentence under its id, in record order, then those about no sentence. */
function notesSection(records: readonly SpecRecord[], findings: readonly Finding[]): string[] {
  const kept = promptFindings(findings);
  if (kept.length === 0) return ["No check left a note or a warning."];
  const out: string[] = [];
  const known = new Set(records.map((r) => r.id));
  const ids = [...records.map((r) => r.id), ...[...new Set(kept.flatMap((f) => f.ids))].filter((id) => !known.has(id))];
  for (const id of ids) {
    const about = kept.filter((f) => f.ids.includes(id));
    if (about.length === 0) continue;
    out.push(`### ${id}`, "", ...about.map(findingLine), "");
  }
  const general = kept.filter((f) => f.ids.length === 0);
  if (general.length > 0) out.push("### The whole spec", "", ...general.map(findingLine), "");
  while (out.at(-1) === "") out.pop();
  return out;
}

/** The implementation prompt for a spec's records and the findings of its checks. */
export function specPrompt(records: readonly SpecRecord[], findings: readonly Finding[]): string {
  const ir = JSON.stringify(records.map(promptRecord), null, 2);
  const ids = records.map((r) => r.id);
  return [
    "# Implementation prompt",
    "",
    "Implement the behaviour this spec states. The spec is a list of Ageben sentences, each with an id. The IR below",
    "gives each sentence's id, topic, statement kinds, Ageben text, the author's English, its morph gloss, and its",
    "meaning views: the meaning views are what the sentence says; the English and the gloss help you read them.",
    "",
    "## The IR",
    "",
    "```json",
    ir,
    "```",
    "",
    "## Notes and warnings from the checks",
    "",
    ...notesSection(records, findings),
    "",
    "## Citing sentence ids",
    "",
    "- Every test name cites the id of each spec sentence the test checks, in square brackets at its start: `[<id>] <what it checks>`.",
    "- End your report with a trace table, one row per sentence id, naming the code and the tests that carry it:",
    "",
    "| id | code | tests |",
    "| --- | --- | --- |",
    "",
    `- The ids are: ${ids.map((id) => `\`${id}\``).join(", ")}. A sentence you did not build keeps its row, with`,
    "  `not built` and the reason in the code column.",
    "",
  ].join("\n");
}
