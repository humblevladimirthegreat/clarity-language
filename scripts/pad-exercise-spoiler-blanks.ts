import fs from "node:fs";
import path from "node:path";
import { defineCli } from "../src/define-cli.mjs";
import { padExerciseSpoilerBlanks } from "../src/lint/pad-exercise-spoiler-blanks.ts";
import { PRACTICE_H3_RE } from "../src/lint/practice-sections.ts";
import { listMarkdown } from "../src/markdown-files.ts";

const GRAMMAR_DIR = path.join(process.cwd(), "docs", "grammar");

const cli = defineCli({
  summary: "Pad the blanks of each exercise spoiler on grammar pages, rewriting the pages that change.",
  args: [{ name: "PAGE", help: "A grammar page to pad (default: every grammar page).", optional: true, variadic: true, path: true }],
});
const pages = cli.parse(process.argv.slice(2)).args.PAGE;
const targets = pages.length > 0 ? pages : listMarkdown(GRAMMAR_DIR);

let changedFiles = 0;
for (const filePath of targets) {
  const before = fs.readFileSync(filePath, "utf8");
  if (!before.split(/\r?\n/).some((line) => PRACTICE_H3_RE.test(line))) continue;
  const after = padExerciseSpoilerBlanks(before);
  if (after !== before) {
    fs.writeFileSync(filePath, after);
    changedFiles += 1;
  }
}
if (changedFiles > 0) {
  console.log(`pad-exercise-spoiler-blanks: updated ${changedFiles} file(s)`);
}
