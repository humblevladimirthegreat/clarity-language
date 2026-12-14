#!/usr/bin/env tsx
/**
 * Regenerate documented morph glosses from the parser emitter
 * ([glosses.md § Phrase brackets](../docs/meta/glosses.md#phrase-brackets)).
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";

import { defineCli } from "../src/define-cli.mjs";
import { loadDefaultTables } from "../src/parse/default-tables.js";
import { listMarkdown } from "../src/markdown-files.js";
import { reglossMarkdown } from "../src/regloss.js";

const cli = defineCli({
  summary:
    "Regenerates documented morph glosses under docs/grammar from the parser emitter: blockquote lines, Morph table\n" +
    "cells, and translation-exercise gloss lines (the same pairs lint:ageben checks). A dry run by default: it prints\n" +
    "each edit it would make.",
  flags: {
    write: { type: "boolean", help: "save the regenerated glosses to the pages instead of printing them" },
  },
  exits: { 0: "the glosses printed or saved" },
});

const write = cli.parse(process.argv.slice(2)).flags.write;
// docs/meta examples omit antecedents on purpose; bracket those by hand.
const roots = ["docs/grammar"].filter((root) => existsSync(root));
const tables = loadDefaultTables();

let changed = 0;
let unplaced = 0;
let rejected = 0;
for (const root of roots) {
  for (const file of listMarkdown(root)) {
    const result = reglossMarkdown(readFileSync(file, "utf8"), tables);
    for (const edit of result.edits) {
      if (!write) console.log(`${file}:${edit.line + 1}\n  - ${edit.from}\n  + ${edit.to}`);
    }
    for (const miss of result.unplaced) {
      unplaced += 1;
      console.warn(`${file}:${miss.line + 1} could not place: ${miss.from}`);
    }
    for (const miss of result.rejected) {
      rejected += 1;
      console.warn(`${file}:${miss.line + 1} does not parse, gloss left as is: ${miss.ageben}`);
    }
    if (result.edits.length > 0) {
      changed += result.edits.length;
      if (write) writeFileSync(file, result.text);
    }
  }
}
console.log(`${write ? "rewrote" : "would rewrite"} ${changed} morph gloss(es); ${unplaced} unplaced; ${rejected} rejected`);
