#!/usr/bin/env node
/**
 * The `spec` CLI (ageben-spec.md#implementation-and-read-back): `check` runs every check on a spec file, `readback`
 * holds an implementer's Ageben summary against the spec. Each prints a summary and writes its full output under
 * `tmp/logs/`, naming the file. `prompt` writes the implementation prompt and `render` the glossed HTML page under
 * `tmp/out/`, and print the path.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { basename, dirname } from "node:path";

import type { CliIo } from "../define-cli.mjs";
import { tmpPath } from "../tmp-paths.js";
import { CHECKS, LEVELS, runChecks, type CheckResult } from "./check.js";
import { cli } from "./cli-args.js";
import { readSpec } from "./file.js";
import { specPrompt } from "./prompt.js";
import { readback, type Readback, type ReadbackPair } from "./readback.js";
import { renderSpec } from "./render.js";
import type { Finding } from "./types.js";

/** Where a command's full output goes: tmp/logs/spec-<command>-<file name>.txt. */
const logPath = (command: string, file: string): string => tmpPath("logs", `spec-${command}-${basename(file).replace(/\.spec\.ab$|\.ab$/, "")}.txt`);

/** Where a command's output file goes: tmp/out/spec-<command>-<file name>.<ext>. */
const outPath = (command: string, file: string, ext: string): string =>
  tmpPath("out", `spec-${command}-${basename(file).replace(/\.spec\.ab$|\.ab$/, "")}.${ext}`);

function writeText(path: string, text: string): void {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text.endsWith("\n") ? text : `${text}\n`);
}

const writeLog = (path: string, lines: string[]): void => writeText(path, lines.join("\n"));

/** One line per finding: level, check, the sentence ids, and its message. */
export const formatFinding = (f: Finding): string => `${f.level} ${f.check} [${f.ids.join(", ")}] ${f.message}`;

/** The findings counted by check and level, in the order of the checks table, one line per check with any. */
export function countFindings(findings: readonly Finding[]): string[] {
  const lines: string[] = [];
  for (const check of Object.keys(CHECKS)) {
    const counts = LEVELS.map((level) => [level, findings.filter((f) => f.check === check && f.level === level).length] as const).filter(([, n]) => n > 0);
    if (counts.length) lines.push(`  ${check}: ${counts.map(([level, n]) => `${n} ${level}`).join(", ")}`);
  }
  const totals = LEVELS.map((level) => `${findings.filter((f) => f.level === level).length} ${level}`).join(", ");
  return [`findings: ${totals}`, ...lines];
}

/** The full output of `check`: the verdict, the counts, then every finding. */
export function formatCheck(file: string, result: CheckResult): string[] {
  return [
    `${file}: ${result.records.length} sentences, ${result.ready ? "ready to implement" : "not ready to implement"}`,
    ...countFindings(result.findings),
    "",
    ...result.findings.map(formatFinding),
  ];
}

/** A pair's diff in one line per difference. */
function formatPair(pair: ReadbackPair): string[] {
  const { diff } = pair;
  const head = `pair ${pair.spec.id} ~ ${pair.summary.id}: ${diff.verdict}`;
  return [
    head,
    ...diff.missing.map((f) => `  missing frame ${f.family} ${f.key} (sentence ${f.sentence})`),
    ...diff.extra.map((f) => `  extra frame ${f.family} ${f.key} (sentence ${f.sentence})`),
    ...diff.changed.map((f) => `  changed frame ${f.family} ${f.key} (sentence ${f.sentence}): ${f.fields.join(", ")}`),
    ...diff.sentences.map((s) => `  sentence ${s.sentence} differs in ${s.fields.join(", ")}`),
  ];
}

const differs = (pair: ReadbackPair): boolean => pair.diff.verdict !== "same";

/** The counts of a read-back. */
export function countReadback(r: Readback): string[] {
  return [
    `pairs: ${r.pairs.length} (${r.pairs.filter(differs).length} differ)`,
    `missing: ${r.missing.length}`,
    `extra: ${r.extra.length}`,
    `conflicts: ${r.conflicts.length}`,
    `clashes within one side: ${r.clashes.length}`,
    `left by the solver: ${r.left.length}`,
    ...(r.refused ? [`refused: ${r.refused}`] : []),
  ];
}

/** The full output of `readback`: the counts, then each pair, missing and extra sentence, conflict and clash. */
export function formatReadback(file: string, summary: string, r: Readback): string[] {
  return [
    `${summary} against ${file}`,
    ...countReadback(r),
    "",
    ...r.pairs.flatMap(formatPair),
    ...r.missing.map((s) => `missing ${s.id} (line ${s.line}): ${s.text}`),
    ...r.extra.map((s) => `extra ${s.id} (line ${s.line}): ${s.text}`),
    ...r.conflicts.map((c) => `conflict [${c.spec.map((s) => s.id).join(", ")}] vs [${c.summary.map((s) => s.id).join(", ")}]: ${c.clash.english}`),
    ...r.clashes.map((c) => `clash ${c.readings.join(", ")}: ${c.english}`),
    ...r.left.map((l) => `left ${l.reading}: ${l.construction}${l.key ? ` (${l.key})` : ""} ${l.reason}`),
  ];
}

/** The read-back as JSON-safe data: each sentence as its id, line and text. */
function readbackJson(r: Readback): unknown {
  const s = ({ id, line, text }: { id: string; line: number; text: string }) => ({ id, line, text });
  return {
    pairs: r.pairs.map((p) => ({ spec: s(p.spec), summary: s(p.summary), bindings: p.bindings, diff: p.diff })),
    missing: r.missing.map(s),
    extra: r.extra.map(s),
    conflicts: r.conflicts.map((c) => ({ spec: c.spec.map(s), summary: c.summary.map(s), clash: c.clash })),
    clashes: r.clashes,
    left: r.left,
    ...(r.refused ? { refused: r.refused } : {}),
  };
}

/** The CLI on `raw`; the tests pass their own `io` for the helper's help and refusals. */
export async function main(raw: string[] = process.argv.slice(2), io: CliIo = {}): Promise<void> {
  const parsed = cli.parse(raw, io);
  const { command } = parsed;
  if (parsed.command === "check") {
    const { file } = parsed.args;
    const json = parsed.flags.json;
    const result = await runChecks(readSpec(file));
    if (json) console.log(JSON.stringify({ ready: result.ready, records: result.records, findings: result.findings }, null, 2));
    else {
      const lines = formatCheck(file, result);
      const path = logPath("check", file);
      writeLog(path, lines);
      console.log([...lines.slice(0, lines.indexOf("")), `full output: ${path}`].join("\n"));
    }
    if (!result.ready) process.exitCode = 1;
  } else if (parsed.command === "readback") {
    const { file, summary } = parsed.args;
    const json = parsed.flags.json;
    const r = await readback(readSpec(file), readSpec(summary));
    if (json) console.log(JSON.stringify(readbackJson(r), null, 2));
    else {
      const lines = formatReadback(file, summary, r);
      const path = logPath("readback", summary);
      writeLog(path, lines);
      console.log([...lines.slice(0, lines.indexOf("")), `full output: ${path}`].join("\n"));
    }
    if (r.refused) process.exitCode = 1;
  } else {
    const { file } = parsed.args;
    const { records, findings } = await runChecks(readSpec(file));
    const path = command === "prompt" ? outPath("prompt", file, "md") : outPath("render", file, "html");
    writeText(path, command === "prompt" ? specPrompt(records, findings) : renderSpec(records, findings, basename(file)));
    console.log(`${command === "prompt" ? "implementation prompt" : "glossed HTML"}: ${path}`);
  }
}

if (/^(spec\.mjs|cli\.bundle\.mjs)$/.test(basename(process.argv[1] ?? ""))) await main();
