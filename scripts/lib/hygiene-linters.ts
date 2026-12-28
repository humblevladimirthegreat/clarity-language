// The third-party hygiene checks (docs/meta/hygiene-checks.md#the-checks): eslint-plugin-sonarjs's code-smell rules and
// jscpd's copy detector, each read into hygiene findings. Test files are left out of both: the lean-tests rules own them.
import { readFileSync, rmSync } from "node:fs";
import { relative } from "node:path";

import tsParser from "@typescript-eslint/parser";
import { ESLint, type Linter } from "eslint";
import sonarjs from "eslint-plugin-sonarjs";
import { runJscpd } from "jscpd";

import { tmpPath } from "../../src/tmp-paths.ts";
import type { HygieneFinding } from "../hygiene.ts";
import { enclosingAt } from "./deps.ts";

/** The folders both checks read. */
const ROOTS = ["src", "scripts", "runner/src"];
/** Score past which a function is too complex to follow: about three times sonarjs's default of 15, so only the worst show. */
export const COMPLEXITY = 50;
/** Tokens a repeated stretch must hold before it is a finding: twice jscpd's default of 50, so a shared import list or call shape is not one. */
export const COPY_TOKENS = 100;

/**
 * The sonarjs rules the `smells` check runs: those whose finding is a real smell or a likely bug, not a style choice,
 * and that need no type information. The rest of the plugin's rules were measured on the repo and left out as noise.
 */
export const SMELL_RULES: Linter.RulesRecord = Object.fromEntries(
  [
    "no-identical-functions",
    "no-duplicated-branches",
    "no-all-duplicated-branches",
    "no-identical-conditions",
    "no-identical-expressions",
    "no-collapsible-if",
    "no-inverted-boolean-check",
    "no-redundant-boolean",
    "prefer-single-boolean-return",
    "no-redundant-jump",
    "no-useless-catch",
    "no-gratuitous-expressions",
    "no-dead-store",
    "no-redundant-assignments",
    "no-unused-collection",
    "no-element-overwrite",
    "no-invariant-returns",
    "no-extra-arguments",
    "no-commented-code",
    "no-small-switch",
    "no-collection-size-mischeck",
    "non-existent-operator",
    "no-same-line-conditional",
    "no-ignored-return",
    "max-lines-per-function",
  ]
    .map((rule): [string, Linter.RuleEntry] => [`sonarjs/${rule}`, "error"])
    .concat([["sonarjs/cognitive-complexity", ["error", COMPLEXITY]]]),
);

/** A `smells` finding per sonarjs message of {@link SMELL_RULES} on a hand-written source file. */
export async function smells(root: string): Promise<HygieneFinding[]> {
  const eslint = new ESLint({
    cwd: root,
    overrideConfigFile: true,
    overrideConfig: [
      {
        files: ["**/*.ts", "**/*.mjs"],
        languageOptions: { parser: tsParser, ecmaVersion: "latest", sourceType: "module" },
        plugins: { sonarjs: sonarjs as unknown as ESLint.Plugin },
        linterOptions: { reportUnusedDisableDirectives: "off" },
        rules: SMELL_RULES,
      },
    ],
    ignorePatterns: ["src/generated/**", "**/*.test.ts", "**/*.d.ts"],
    cache: true,
    cacheLocation: tmpPath("cache", "eslint-hygiene"),
  });
  const results = await eslint.lintFiles(ROOTS);
  const findings: HygieneFinding[] = [];
  for (const result of results) {
    const file = relative(root, result.filePath).split("\\").join("/");
    for (const message of result.messages) {
      // A check never passes on what it could not read: a file sonarjs could not parse stops the run.
      if (!message.ruleId) throw new Error(`smells: ${file}:${message.line}: ${message.message}`);
      const rule = message.ruleId.replace("sonarjs/", "");
      const within = enclosingAt(file, readFileSync(result.filePath, "utf8"), message.line, message.column);
      findings.push({ check: "smells", file, line: message.line, message: `${rule}: ${message.message}`, key: `${rule} ${within}` });
    }
  }
  return findings;
}

interface JscpdSide {
  name: string;
  start: number;
  end: number;
}
interface JscpdReport {
  duplicates: { firstFile: JscpdSide; secondFile: JscpdSide }[];
}

/**
 * A `copies` finding per stretch of {@link COPY_TOKENS} tokens or more that jscpd finds twice, at its first copy. A pair
 * with both copies under `src/grammar/` is left out: whether grammar rows share a spelled-out shape is a design
 * question, not hygiene.
 */
export function copies(root: string): HygieneFinding[] {
  const out = tmpPath("logs", "jscpd");
  rmSync(out, { recursive: true, force: true });
  const args = [
    ...ROOTS,
    "--format", "typescript,javascript",
    "--min-tokens", String(COPY_TOKENS),
    "--ignore", "**/node_modules/**,**/src/generated/**,**/*.test.ts,**/*.d.ts",
    "--absolute",
    "--silent",
    "--reporters", "json",
    "--output", out,
  ];
  const run = runJscpd(args, { cwd: root, encoding: "utf8" });
  if (run.error) throw run.error;
  if (run.status !== 0) throw new Error(`copies: jscpd exited ${run.status}: ${run.stderr.trim()}`);
  const report = JSON.parse(readFileSync(`${out}/jscpd-report.json`, "utf8")) as JscpdReport;
  const rel = (side: JscpdSide) => relative(root, side.name).split("\\").join("/");
  return report.duplicates
    .filter((d) => !(rel(d.firstFile).startsWith("src/grammar/") && rel(d.secondFile).startsWith("src/grammar/")))
    .map((d) => ({
      check: "copies",
      file: rel(d.firstFile),
      line: d.firstFile.start,
      message: `${d.firstFile.end - d.firstFile.start + 1} lines repeated at ${rel(d.secondFile)}:${d.secondFile.start}-${d.secondFile.end}`,
      key: rel(d.secondFile),
    }));
}
