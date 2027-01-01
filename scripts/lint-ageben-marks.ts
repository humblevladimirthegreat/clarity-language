/**
 * Names each text of a test that reads as Ageben and has no mark (`ab(…)`, `notAgeben(…)`, src/ageben-marks.ts), and each
 * part that a mark names and its text does not hold. The closed-form retie respells what is marked and no other text of a
 * test, so a text with no mark keeps its old spelling after a trade. `--write` adds the marks.
 *
 * Usage: npm run lint:ageben-marks -- [--write] [FILE…]
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";

import ts from "typescript";

import { isTestFile, MARK } from "../src/forms/literal-reader.js";
import { marksOf, placesOf } from "../src/forms/marks.js";
import { unmarkedContext, unmarkedIn, withMarks, type Unmarked } from "../src/forms/unmarked.js";
import { REPO_ROOT } from "../src/repo-paths.js";
import { FORMS_RETIE_SKIP_RE } from "../src/retie/source.js";
import { lineNumberAt } from "../src/retie/tokens.js";
import { defineCli } from "../src/define-cli.mjs";
import { FORMS_SOURCE_SKIP, nameStems } from "./lib/retie-forms.ts";
import { formsRetieInputs } from "./lib/retie-inputs.ts";
import { commonEnglish } from "./lib/retie-steps.ts";

const cli = defineCli({
  summary:
    "Fails on a text of a test that reads as Ageben and has no mark (src/ageben-marks.ts), and on a part that a mark\n" +
    "names and its text does not hold; prints each as `file:line: ageben-mark: message`. It reads the tests that the\n" +
    "closed-form retie respells.",
  flags: {
    write: { type: "boolean", help: "add a mark to each text the lint names, then print the words that may be English, which a mark it wrote leaves out" },
  },
  args: [{ name: "files", variadic: true, optional: true, path: true, help: "the tests to read (default every test the retie respells)" }],
  exits: { 0: "every text has its mark, or --write", 1: "a finding; each is listed on stdout", 2: "a bad argument" },
});

const MODULE = join(REPO_ROOT, "src", "ageben-marks.js");

/** The tests whose Ageben the closed-form retie respells. */
export function markedTests(): string[] {
  return formsRetieInputs(() => {}).sourceFiles.filter((file) => isTestFile(file) && !FORMS_SOURCE_SKIP.some((skip) => file === skip || file.startsWith(`${skip}/`)) && !FORMS_RETIE_SKIP_RE.test(readFileSync(file, "utf8")));
}

/** The parts that a test's marks name and their texts do not hold, each with the line of its mark. */
export function staleParts(source: string, file: string): { line: number; part: string }[] {
  const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
  return marksOf(tree).flatMap(({ call, texts, parts }) =>
    parts.filter((part) => !texts.some((text) => placesOf(part.text, ts.isRegularExpressionLiteral(text) ? text.text.replace(/\\(?=[^A-Za-z0-9])/g, "") : (text as ts.LiteralLikeNode).text).length > 0)).map((part) => ({ line: lineNumberAt(source, call.getStart(tree)), part: part.text })),
  );
}

/** What to write for an unmarked text. */
const markOf = ({ parts, isKey }: Unmarked): string => (isKey ? `[${MARK}("…")]` : `${MARK}(…${parts.map((part) => `, ${JSON.stringify(part)}`).join("")})`);

async function main(): Promise<void> {
  const { args, flags } = cli.parse(process.argv.slice(2));
  const files = args.files.length > 0 ? args.files.map((file) => resolve(file)) : markedTests();
  const context = unmarkedContext(await commonEnglish(), nameStems());
  const lines: string[] = [];
  let marked = 0;
  for (const file of files) {
    const source = readFileSync(file, "utf8");
    const at = (line: number): string => `${relative(REPO_ROOT, file)}:${line}`;
    const found = unmarkedIn(source, file, context);
    lines.push(...staleParts(source, file).map(({ line, part }) => `${at(line)}: ageben-mark: the text holds no ${JSON.stringify(part)} as a word of its own, which its mark names`));
    for (const one of found) {
      const text = one.text.replace(/\s+/g, " ").slice(0, 100);
      const where = at(lineNumberAt(source, one.start));
      if (!flags.write) lines.push(`${where}: ageben-mark: ${text} reads as Ageben with no mark; write ${markOf(one)}, or notAgeben(…) for a text that only reads so${one.doubtful.length > 0 ? ` (${one.doubtful.join(", ")} may be English)` : ""}`);
      else if (one.doubtful.length > 0) lines.push(`${where}: may be Ageben: ${one.doubtful.join(", ")}  in ${text}`);
    }
    const sure = found.filter(({ isSure }) => isSure);
    if (!flags.write || sure.length === 0) continue;
    const path = relative(dirname(file), MODULE);
    writeFileSync(file, withMarks(source, file, sure, path.startsWith(".") ? path : `./${path}`));
    marked += sure.length;
  }
  for (const line of lines) console.log(line);
  if (flags.write) console.log(`${marked} texts marked in ${files.length} tests; ${lines.length} lines above to read.`);
  else if (lines.length === 0) console.log("OK: every Ageben text of a test has its mark.");
  else {
    console.log(`ageben marks: ${lines.length} finding${lines.length === 1 ? "" : "s"}. Fix: npm run lint:ageben-marks -- --write, then read each word it says may be English (docs/meta/testing.md#ageben-marks)`);
    process.exitCode = 1;
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) await main(); // fallback: no script, as in a test
