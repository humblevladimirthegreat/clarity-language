/**
 * Validate data/lexicon-compounds.csv against published roots and uniqueness rules,
 * and the published roots against their tails and the hook-compound and holder checks (src/root-tails.ts).
 */
import { readFileSync } from "node:fs";

import { defineCli } from "../src/define-cli.mjs";
import {
  parseCompoundCsv,
  validateCompoundRows,
  type CompoundValidationError,
} from "../src/lexicon-compounds.js";
import { parseOverlayCsv, parsePublishedCsv } from "../src/lexicon-search.js";
import { dataPath } from "../src/repo-paths.js";
import { holderHostForms, validateRootTails } from "../src/root-tails.js";

const publishedPath = dataPath("lexicon-published.csv");
const compoundsPath = dataPath("lexicon-compounds.csv");

const cli = defineCli({
  summary:
    "Validates data/lexicon-compounds.csv against published roots and uniqueness rules, and the published roots\n" +
    "against their tails and the hook-compound and holder checks (src/root-tails.ts).",
  flags: {
    json: { type: "boolean", help: "print the result as JSON ({ ok, count, errors }) instead of text" },
  },
  exits: { 0: "every compound and root passed", 1: "a compound or root failed a check" },
});

function main(): void {
  const { json } = cli.parse(process.argv.slice(2)).flags;
  const publishedRoots = new Set(
    parsePublishedCsv(readFileSync(publishedPath, "utf8"))
      .map((row) => row.root.trim())
      .filter(Boolean),
  );
  const published = parsePublishedCsv(readFileSync(publishedPath, "utf8"));
  const publishedSenses = new Set(
    published.flatMap((row) => [row.concrete, row.abstract]).map((s) => s.trim().toLowerCase()).filter(Boolean),
  );
  const compounds = parseCompoundCsv(readFileSync(compoundsPath, "utf8"));
  const errors: CompoundValidationError[] = [
    ...validateCompoundRows(compounds, publishedRoots, publishedSenses),
    ...validateRootTails(
      published,
      holderHostForms(parseOverlayCsv(readFileSync(dataPath("lexicon-overlays.csv"), "utf8"))),
    ).map((e) => ({
      stem: e.key,
      reason: `lexicon-published.csv: ${e.reason}`,
    })),
  ];

  if (json) {
    console.log(JSON.stringify({ ok: errors.length === 0, count: compounds.length, errors }, null, 2));
  } else if (errors.length === 0) {
    console.log(`OK: ${compounds.length} compound lemma(s) in lexicon-compounds.csv`);
  } else {
    console.error(`lexicon-compounds.csv: ${errors.length} error(s)`);
    for (const err of errors) {
      console.error(`  row ${err.row ?? "?"} ${err.stem ?? ""}: ${err.reason}`);
    }
  }

  process.exit(errors.length === 0 ? 0 : 1);
}

main();
