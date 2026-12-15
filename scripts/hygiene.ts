// The hygiene checks (docs/meta/hygiene-checks.md): findings that block nothing, reported only when someone asks, so they are
// fixed in bulk by the stories of a standing epic's refill rather than in passing. No build, verify, test or hook runs
// this script.
import { existsSync, globSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { defineCli } from "../src/define-cli.mjs";
import { REPO_ROOT } from "../src/repo-paths.ts";
import { tmpPath, tmpRel } from "../src/tmp-paths.ts";
import { clip } from "./lib/build-output.ts";
import { filesOver } from "./lib/deps.ts";
import { loadMetaPages } from "./lib/meta-docs-pages.ts";
import { gitRaw } from "./lib/git-run.ts";
import { copies, smells } from "./lib/hygiene-linters.ts";
import { costHygiene, timeAlone } from "./lib/test-cost.ts";
import type { MetaFinding } from "./lib/meta-docs-types.ts";
import { CONTENT_RULES, failsBuild, runLint, SIZE_RULES } from "./lint-meta-docs.ts";

/** Lines a hand-written source file may reach (docs/meta/code-layout.md#limits). */
export const CEILING = 1500;
/** Lines past which a source file marks its sections with banners (docs/meta/code-layout.md#limits). */
export const SOFT_TARGET = 800;
/** A section banner: a line comment `// ── Title ──`, its closing rule any length. */
const BANNER = /^\s*\/\/ ── \S.*? ──/m;
/** Findings printed per check on stdout; the rest are in the list file. */
const SHOWN = 5;

export interface HygieneFinding {
  check: string;
  /** Repo-relative, forward slashes. */
  file: string;
  line: number;
  message: string;
}

export interface HygieneCheck {
  name: string;
  /** What a finding of the check is, for `--help` and the summary. */
  finds: string;
  run: (root: string) => HygieneFinding[] | Promise<HygieneFinding[]>;
}

/** Whether `text` holds a `// ── Title ──` section banner. */
export function hasBanner(text: string): boolean {
  return BANNER.test(text);
}

/** A `source-size` finding per file over {@link CEILING} lines. */
export function sourceSize(root: string): HygieneFinding[] {
  return filesOver(CEILING, ["src", "scripts"], root).map(({ file, lines }) => ({
    check: "source-size",
    file,
    line: CEILING + 1,
    message: `${lines} lines, over the ${CEILING}-line ceiling; split it at a clean point (docs/meta/code-layout.md#splitting-a-file)`,
  }));
}

/** A `soft-target` finding per file over {@link SOFT_TARGET} lines (and within the ceiling) with no section banner. */
export function softTarget(root: string): HygieneFinding[] {
  return filesOver(SOFT_TARGET, ["src", "scripts"], root)
    .filter(({ lines }) => lines <= CEILING)
    .filter(({ file }) => !hasBanner(readFileSync(join(root, file), "utf8")))
    .map(({ file, lines }) => ({
      check: "soft-target",
      file,
      line: 1,
      message: `${lines} lines, over the ${SOFT_TARGET}-line soft target with no \`// ── Title ──\` banner (docs/meta/code-layout.md#limits)`,
    }));
}

/** A meta-docs lint finding as a hygiene finding of `check`. */
function fromMeta(check: string, finding: MetaFinding): HygieneFinding {
  const note = finding.note ? ` (${finding.note})` : "";
  return { check, file: finding.file, line: finding.line, message: `${finding.rule}: ${finding.span.replace(/\s+/g, " ").trim()}${note}` };
}

/** A `meta-size` finding per finding of the meta-docs lint's size group: a page, section or task load past its record or cap. */
export function metaSize(root: string): HygieneFinding[] {
  return runLint(SIZE_RULES, { root, pages: loadMetaPages(root) }).map((finding) => fromMeta("meta-size", finding));
}

/** A `meta-content` finding per content finding of the meta-docs lint that does not fail it: one on a page no cap holds. */
export function metaContent(root: string): HygieneFinding[] {
  return runLint(CONTENT_RULES, { root, pages: loadMetaPages(root) })
    .filter((finding) => !failsBuild(finding, "content"))
    .map((finding) => fromMeta("meta-content", finding));
}

/**
 * A `test-cost` finding per test file, test or allow row of the last full `npm test` run in this checkout that breaks
 * the test cost budget (docs/meta/testing.md#test-cost), or that started more processes than its row allows, each
 * likely new file timed again alone. A finding on a file that is gone is dropped. One finding says so when no full run left times here, and one leads when that run is older
 * than HEAD's commit, since its times may then be stale.
 */
export function testCost(root: string): HygieneFinding[] {
  const finding = (file: string, message: string): HygieneFinding => ({ check: "test-cost", file, line: 1, message });
  const reporter = join(root, "scripts", "lib", "test-times-reporter.mjs");
  const found = costHygiene(root, tmpPath("logs"), (file) => timeAlone(root, reporter, tmpPath("logs", "test-cost-alone.json"), file));
  if (!found) return [finding(tmpRel("logs"), "no full `npm test` run left times in this checkout: run one, then this check")];
  const ranAt = Math.max(...globSync("test-times-*.json", { cwd: tmpPath("logs") }).map((log) => statSync(tmpPath("logs", log)).mtimeMs));
  const head = gitRaw(root, "log", "-1", "--format=%ct");
  if (!head.ok) throw new Error(`test-cost: git log: ${head.out}`);
  const committed = Number(head.out.trim()) * 1000;
  const stale =
    ranAt < committed
      ? [finding(tmpRel("logs"), `the last full npm test ran ${new Date(ranAt).toISOString().slice(0, 16)} UTC, before HEAD's commit: run one for current times`)]
      : [];
  return [...stale, ...found.filter((f) => existsSync(join(root, f.file))).map((f) => ({ check: "test-cost", ...f }))];
}

/** Every check, in the order the summary prints them. */
export const CHECKS: readonly HygieneCheck[] = [
  { name: "source-size", finds: `a hand-written .ts or .mjs file under src/ or scripts/ over ${CEILING} lines`, run: sourceSize },
  { name: "soft-target", finds: `one over ${SOFT_TARGET} lines with no section banner`, run: softTarget },
  {
    name: "meta-size",
    finds: "a meta page, a section of one or a procedure task's load past its size record, or AGENTS.md or an agent definition past its cap",
    run: metaSize,
  },
  { name: "meta-content", finds: "a history, tool-output or restated finding of the meta-docs lint on a page other than AGENTS.md and an agent definition", run: metaContent },
  { name: "copies", finds: "a stretch of code repeated elsewhere, found by jscpd (test files and grammar rows left out)", run: copies },
  {
    name: "test-cost",
    finds:
      "in the last full npm test, a test file over 5 s or a test over half a second with no allow row, a run over the suite record, an allow row no longer needed, or a test file that started more processes than its row allows",
    run: testCost,
  },
  { name: "smells", finds: "a code smell or likely bug of the sonarjs rules the check runs, a function too complex to follow among them", run: smells },
];

/** One finding as a list line: `check: file:line: message`. */
export function findingLine(f: HygieneFinding): string {
  return `${f.check}: ${f.file}:${f.line}: ${f.message}`;
}

/** The stdout summary: per check, its count and its first {@link SHOWN} findings, then the total and where the list is. */
export function summaryLines(ran: readonly HygieneCheck[], findings: readonly HygieneFinding[], listRel: string): string[] {
  const out: string[] = [];
  for (const check of ran) {
    const own = findings.filter((f) => f.check === check.name);
    out.push(`${check.name}: ${own.length} finding(s)`);
    for (const f of own.slice(0, SHOWN)) out.push(`  ${clip(`${f.file}:${f.line}: ${f.message}`)}`);
    if (own.length > SHOWN) out.push(`  … ${own.length - SHOWN} more`);
  }
  out.push(`hygiene: ${findings.length} finding(s)${findings.length ? `, every one in ${listRel}` : ""}`);
  return out;
}

const cli = defineCli({
  summary: [
    "Runs the hygiene checks, whose findings block nothing (docs/meta/hygiene-checks.md), and prints a count per check with",
    `its first few findings. Every finding goes to ${tmpRel("logs", "hygiene.txt")}, one \`check: file:line: message\` line each.`,
    "The checks:",
    ...CHECKS.map((c) => `  ${c.name.padEnd(13)} ${c.finds}`),
  ].join("\n"),
  flags: {
    check: { type: "string", value: "NAME", help: "run one check only" },
    json: { type: "boolean", help: `also write the findings as JSON to ${tmpRel("logs", "hygiene.json")}, for a hygiene refill` },
  },
  exits: { 0: "always: a finding is never a failure", 2: ["a bad argument", "an unknown --check name"] },
});

async function main(): Promise<void> {
  const { flags } = cli.parse(process.argv.slice(2));
  const ran = flags.check === undefined ? CHECKS : CHECKS.filter((c) => c.name === flags.check);
  if (!ran.length) cli.refuse(`unknown check: ${flags.check}; checks: ${CHECKS.map((c) => c.name).join(", ")}`);
  const findings: HygieneFinding[] = [];
  for (const check of ran) findings.push(...(await check.run(REPO_ROOT)));
  mkdirSync(tmpPath("logs"), { recursive: true });
  writeFileSync(tmpPath("logs", "hygiene.txt"), findings.map((f) => `${findingLine(f)}\n`).join(""));
  if (flags.json) writeFileSync(tmpPath("logs", "hygiene.json"), `${JSON.stringify(findings, null, 2)}\n`);
  for (const line of summaryLines(ran, findings, tmpRel("logs", "hygiene.txt"))) console.log(line);
  if (flags.json) console.log(`json: ${tmpRel("logs", "hygiene.json")}`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
