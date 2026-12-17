/**
 * `retie-docs --forms MAP`: the closed-form retie. Applies the forms map `npm run forms -- --map REV` wrote to what a
 * lexicon retie walks (the Markdown pages, solver and Spec fixtures, the Claritish keyword forms, source literals: row
 * witnesses and tests), with src/forms/retie.ts. A dry run prints each respelling and each `blocking`, `warning` and
 * `review` line; `--write` writes them, stamps the map as applied, and writes the set files, the row blocks and the cheat-sheet blocks
 * again.
 */
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";

import { CLARITISH_KEYWORDS_FILE, respellKeywordForms } from "../../src/claritish-keywords.js";
import { parseFormsMap } from "../../src/forms/map.js";
import { formsRetieContext, mapProblems, respellMarkdownForms, respellSourceForms, type FormsRetieResult } from "../../src/forms/retie.js";
import { fixtureFromMarkdown, fixtureToMarkdown } from "../../src/retie/fixtures.js";
import { SOURCE_RETIE_SKIP_RE } from "../../src/retie/source.js";
import { lineNumberAt } from "../../src/retie/tokens.js";
import { REPO_ROOT, dataPath } from "../../src/repo-paths.js";
import { commonEnglish } from "./retie-steps.ts";

/** Source the closed-form retie never reads: the inventories themselves and the forms tools, which hold both spellings. */
export const FORMS_SOURCE_SKIP = [join(REPO_ROOT, "src", "grammar", "forms"), join(REPO_ROOT, "src", "forms"), join(REPO_ROOT, "scripts", "lib", "retie-forms.ts")];

/** What the walk reads: the pages (retie-skip pages already left out), the fixtures among them, and the source files. */
export type FormsRetieInputs = { markdownFiles: string[]; fixtureFiles: string[]; sourceFiles: string[] };

export type FormsRetieOptions = { mapPath: string; write: boolean; force: boolean };

/** Runs the closed-form retie; throws (exit 1) on `--write` with a blocking line and no `--force`, or a map already applied. */
export async function retieForms(options: FormsRetieOptions, inputs: FormsRetieInputs): Promise<void> {
  const mapText = readFileSync(options.mapPath, "utf8");
  const map = parseFormsMap(mapText);
  const appliedAt = (JSON.parse(mapText) as { appliedAt?: string }).appliedAt;
  const rel = (file: string) => relative(REPO_ROOT, file);
  let blocking = 0;
  let warnings = 0;
  let reviews = 0;
  let total = 0;
  const block = (line: string) => {
    blocking += 1;
    console.error(line);
  };

  if (appliedAt) {
    const why = `${rel(options.mapPath)} was already applied at ${appliedAt}; a second retie would respell the new spellings again. Write a fresh map with npm run forms -- --map REV.`;
    if (!options.force) {
      if (options.write) throw new Error(`Not written: ${why}`);
      console.log(why);
      return;
    }
    block(`map  ${why}`);
  }
  if (map.sets.every((change) => change.moved.length === 0)) {
    console.log(`${rel(options.mapPath)} moves no member (${map.sets.length} sets changed); nothing to retie.`);
    return;
  }

  const ctx = formsRetieContext(map, await commonEnglish());
  for (const problem of mapProblems(map, ctx)) block(`map  ${problem}`);

  const written: { file: string; text: string }[] = [];
  const report = (file: string, original: string, result: FormsRetieResult): void => {
    for (const line of result.lines) {
      const rendered = `${rel(file)}:${lineNumberAt(original, line.index)}  ${line.level}  \`${line.text}\`  (${line.detail})`;
      if (line.level === "blocking") block(rendered);
      else if (line.level === "warning") {
        warnings += 1;
        console.warn(rendered);
      } else {
        reviews += 1;
        console.log(rendered);
      }
    }
    for (const change of result.changes) console.log(`${rel(file)}:${lineNumberAt(original, change.index)}  ${change.from} → ${change.to}`);
    total += result.changes.length;
  };

  // Pages and fixtures (each fixture line a code span), every word they hold before the retie collected.
  const wordsSeen = new Set<string>();
  const fixtures = new Set(inputs.fixtureFiles);
  for (const file of inputs.markdownFiles) {
    const raw = readFileSync(file, "utf8");
    const page = fixtures.has(file) ? fixtureToMarkdown(raw) : raw;
    const result = respellMarkdownForms(page, ctx, wordsSeen);
    report(file, page, result);
    if (result.changes.length > 0) written.push({ file, text: fixtures.has(file) ? fixtureFromMarkdown(result.text, raw) : result.text });
  }
  // A moved whole word whose new spelling a page already uses for a word that does not move.
  for (const [from, to] of ctx.inventory.words) {
    if (!ctx.inventory.words.has(to) && wordsSeen.has(to)) block(`collision  ${to}  ${from} moves to ${to}, which the pages already spell for a word that does not move`);
  }

  // Data that spells a form: the Claritish keyword forms, each read as a backtick span.
  const keywordsPath = dataPath(CLARITISH_KEYWORDS_FILE);
  const keywords = respellKeywordForms(readFileSync(keywordsPath, "utf8"), (form) => respellMarkdownForms(`\`${form}\``, ctx).text.slice(1, -1));
  for (const change of keywords.changes) console.log(`${rel(keywordsPath)}:${change.line}  ${change.from} → ${change.to}`);
  if (keywords.changes.length > 0) {
    total += keywords.changes.length;
    written.push({ file: keywordsPath, text: keywords.text });
  }

  // Source literals: row witnesses under src/grammar/, sample fillers, tests.
  for (const file of inputs.sourceFiles) {
    if (FORMS_SOURCE_SKIP.some((skip) => file === skip || file.startsWith(`${skip}/`))) continue;
    const original = readFileSync(file, "utf8");
    if (SOURCE_RETIE_SKIP_RE.test(original)) continue;
    const result = respellSourceForms(original, file, ctx);
    report(file, original, result);
    if (result.text !== original) written.push({ file, text: result.text });
  }

  const summary = `${total} respellings in ${written.length} files; ${reviews} to review; ${warnings} warning; ${blocking} blocking`;
  if (!options.write) {
    console.log(`Dry-run: ${summary}. Pass --write to apply.`);
    return;
  }
  if (blocking > 0 && !options.force) throw new Error(`Not written: ${summary}. Fix the map or pass --force.`);
  for (const { file, text } of written) writeFileSync(file, text);
  writeFileSync(options.mapPath, `${JSON.stringify({ ...(JSON.parse(mapText) as object), appliedAt: new Date().toISOString() }, null, 2)}\n`);
  console.log(`Wrote ${summary}. Stamped ${rel(options.mapPath)} as applied.`);
  // Files generated from the inventories, then blocks generated from the rows and the data: written again from the
  // respelled sources.
  for (const script of [["grammar-sets", "--", "--write"], ["grammar-rows", "--", "--render", "--write"], ["cheat-sheet-blocks", "--", "--write"]]) {
    console.log(`npm run ${script.join(" ")}`);
    execFileSync("npm", ["run", "--silent", ...script], { cwd: REPO_ROOT, stdio: "inherit" });
  }
  console.log("Next: npm run build, npm test and npm run grammar-check, then read the review lines above.");
}
