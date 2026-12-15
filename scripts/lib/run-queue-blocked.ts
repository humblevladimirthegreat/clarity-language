/**
 * What `npm run run-queue` does with a phase that returned `PARKED` (an older conductor's `BLOCKED`)
 * (docs/meta/procedures/queues.md#a-parked-story): the open decisions taken from the phase report, which the story's
 * park in the backlog's store holds, once they keep the shape.
 */
import { type DecisionInput, parseDecisions, sectionDepartures } from "./backlog-decisions.ts";

/** The text of a report's `- Blocked:` field (also `- **Blocked:**`), with its indented continuation lines; null when it has none. */
function blockedField(report: string): string | null {
  const lines = report.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i]!.match(/^\s*[-*]\s+(?:\*\*Blocked:\*\*|Blocked:)\s*(.*)$/);
    if (!m) continue;
    const parts = [m[1]!.trim()];
    for (let j = i + 1; j < lines.length && /^\s+\S/.test(lines[j]!) && !/^\s*[-*]\s/.test(lines[j]!); j++) parts.push(lines[j]!.trim());
    const text = parts.join(" ").trim();
    return text || null;
  }
  return null;
}

/** The content of a report's `## Open decisions` section, up to the next `## ` heading or the end, trimmed; null when it has none. */
function decisionSection(report: string | null): string | null {
  const lines = (report ?? "").split("\n");
  const start = lines.findIndex((line) => /^##\s+Open decisions\s*$/i.test(line));
  if (start < 0) return null;
  let end = start + 1;
  while (end < lines.length && !/^##\s/.test(lines[end]!)) end++;
  return lines.slice(start + 1, end).join("\n").trim();
}

/**
 * The open decisions of a phase report, as a park holds them: those `parseDecisions` reads in the text under its
 * `## Open decisions` heading, up to the next `## ` heading or the end. When the report (null: none was found) has no
 * such section, or it is empty or *none*, one decision built from the report's `- Blocked:` field, so that a
 * phase-parked story always has a decision for the user to answer.
 */
export function phaseDecisions(report: string | null): DecisionInput[] {
  const section = decisionSection(report);
  const decisions = section === null ? [] : parseDecisions(section);
  if (decisions.length) return decisions;
  const blocked = (report === null ? null : blockedField(report)) ?? "The phase returned BLOCKED and its report names no blocker";
  return [{ n: 1, text: `**${blocked}** (from the phase report, which gave no options).`, recommendation: null, confidence: null }];
}

/**
 * How a phase report's `## Open decisions` section departs from the shape (`sectionDepartures`), each as
 * `decision <n>: <reason>` or the bare reason when it names no item; none when the report has no such section, or it
 * is empty or *none*, or it keeps the shape.
 */
export function phaseDepartures(report: string | null): string[] {
  const section = decisionSection(report);
  if (section === null) return [];
  return sectionDepartures(section).map((d) => (d.item === null ? d.reason : `decision ${d.item}: ${d.reason}`));
}
