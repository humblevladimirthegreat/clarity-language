/**
 * Validate data/lexicon-published.csv literal vs abstract sense separation, and
 * that every root + ending glosses to its own label (docs/meta/glosses.md § Round trip).
 */
import { readFileSync } from "node:fs";

import { defineCli } from "../src/define-cli.mjs";
import {
  validatePublishedSenseSeparation,
  type PublishedSenseError,
} from "../src/lexicon-published-lint.js";
import { parsePublishedCsv } from "../src/lexicon-search.js";
import { glossCollisions } from "../src/parse/gloss-inverse.js";
import { loadDefaultTables } from "../src/parse/default-tables.js";
import { dataPath } from "../src/repo-paths.js";

const publishedPath = dataPath("lexicon-published.csv");

const cli = defineCli({
  summary:
    "Validates data/lexicon-published.csv: each row's concrete and abstract senses differ, its event column says which of\n" +
    "them name an event (docs/meta/procedures/lexicon.md § Event senses), and every root + ending\n" +
    "glosses to its own label, which no other root and no closed word has (docs/meta/glosses.md § Round trip).",
  flags: {
    json: {
      type: "boolean",
      help: "print the sense check as JSON ({ ok, count, errors }) instead of text; gloss collisions still set the exit but are not printed",
    },
  },
  exits: { 0: "every row passed and no gloss label collides", 1: ["a row's concrete and abstract senses collide", "one morph gloss label names several forms"] },
});

function main(): void {
  const { json } = cli.parse(process.argv.slice(2)).flags;
  const rows = parsePublishedCsv(readFileSync(publishedPath, "utf8"));
  const errors: PublishedSenseError[] = validatePublishedSenseSeparation(rows);

  if (json) {
    console.log(JSON.stringify({ ok: errors.length === 0, count: rows.length, errors }, null, 2));
  } else if (errors.length === 0) {
    console.log(`OK: ${rows.length} published lexicon row(s); concrete and abstract senses differ`);
  } else {
    console.error(`lexicon-published.csv: ${errors.length} concrete/abstract collision(s)`);
    for (const err of errors) {
      console.error(
        `  row ${err.row} ${err.emoji} concrete=${err.literal} abstract=${err.abstract}: ${err.reason}`,
      );
    }
  }

  const collisions = glossCollisions(loadDefaultTables());
  if (collisions.length > 0 && !json) {
    console.error(`${collisions.length} morph gloss label collision(s) (one label, several forms):`);
    for (const c of collisions) console.error(`  ${c.gloss}: ${c.forms.join(" / ")}`);
  }

  process.exit(errors.length === 0 && collisions.length === 0 ? 0 : 1);
}

main();
