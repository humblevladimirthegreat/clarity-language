/**
 * The check runner (ageben-spec.md#checks): every check of `check-form.ts`, `check-solve.ts`, `check-evidence.ts` and
 * `check-frames.ts`, run over one spec's IR records in the order of the checks table, with the findings sorted by level
 * (fail, warn, note) and then by the line of the first sentence each names. A spec is ready to implement when no check
 * fails.
 */
import { incomplete, nameBeforeGlossary, unparsed } from "./check-form.js";
import { clash, left, tension } from "./check-solve.js";
import { noChannel, question, thinEvidence } from "./check-evidence.js";
import { frameChecks } from "./check-frames.js";
import { specRecords } from "./ir.js";
import type { Check, CheckName, Finding, SpecFile, SpecRecord } from "./types.js";

/** Every check, in the order of the rows of ageben-spec.md#checks. */
export const CHECKS: Record<CheckName, Check> = {
  unparsed,
  incomplete,
  question,
  clash,
  tension,
  left,
  thinEvidence,
  openList: frameChecks.openList,
  noChannel,
  revisable: frameChecks.revisable,
  sketch: frameChecks.sketch,
  assumedConsent: frameChecks.assumedConsent,
  nameBeforeGlossary,
};

export const LEVELS: readonly Finding["level"][] = ["fail", "warn", "note"];

/** A spec checked: its IR records, every finding sorted, and whether it is ready to implement (no fail). */
export type CheckResult = { records: SpecRecord[]; findings: Finding[]; ready: boolean };

/** The line of the first sentence a finding names, or Infinity when it names none the spec holds. */
function lineOf(lines: Map<string, number>, finding: Finding): number {
  const found = finding.ids.map((id) => lines.get(id)).filter((l) => l !== undefined);
  return found.length ? Math.min(...found) : Infinity;
}

/** Runs every check on the spec; within one level and line, findings keep the order of the checks table. */
export async function runChecks(spec: SpecFile, records: SpecRecord[] = specRecords(spec)): Promise<CheckResult> {
  const found: Finding[] = [];
  for (const check of Object.values(CHECKS)) found.push(...(await check(spec, records)));
  const lines = new Map<string, number>([...spec.sentences.map((s) => [s.id, s.line] as const), ...spec.rejected.map((r) => [r.id, r.line] as const)]);
  const findings = found
    .map((finding, at) => ({ finding, at, level: LEVELS.indexOf(finding.level), line: lineOf(lines, finding) }))
    .sort((a, b) => a.level - b.level || a.line - b.line || a.at - b.at)
    .map((f) => f.finding);
  return { records, findings, ready: !findings.some((f) => f.level === "fail") };
}
