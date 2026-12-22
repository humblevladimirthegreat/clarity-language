/**
 * Print the reader's classification rows for part keys, with the grammar file and line of the row or form that states
 * each key.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { defineCli } from "../src/define-cli.mjs";
import { GRAMMAR_FILES } from "../src/grammar/index.js";
import { constructionRegistry } from "../src/grammar/registry.js";
import { CLASSES, constructionKey } from "../src/interpret/classes.js";
import { classNotes } from "../src/interpret/read-rows.js";
import { loadDefaultTables } from "../src/parse/default-tables.js";
import { REPO_ROOT } from "../src/repo-paths.js";
import { classRows, formatRow, idsByKey, keySources, rowsFor } from "./lib/class-row.ts";

const cli = defineCli({
  summary:
    "Prints the reader's classification rows for part keys. It reads `CLASSES` (src/interpret/classes.ts), the notes the\n" +
    "grammar rows give (`classNotes()`, src/interpret/read-rows.ts), and the grammar file and line of the row or form\n" +
    "that states each key: `src/grammar/FILE:LINE  key  class  anchor  note`, or `classes.ts` for a key written by hand.",
  flags: {
    ids: {
      type: "boolean",
      help: "follow each key's line with the construction ids that map to it (`constructionKey`, over `constructionRegistry()`)",
    },
  },
  args: [
    {
      name: "KEY",
      variadic: true,
      help:
        "the full key a `left` entry names (`joinSeries:anythingBut`, `overlay:clause_hinge:stance`); a type or a partial key\n" +
        "(`joinSeries`, `overlay:clause_hinge`) lists every row under it",
    },
  ],
  exits: { 0: "a row printed for every key", 1: "some key has no classification row" },
});

const { flags, args } = cli.parse(process.argv.slice(2));
const withIds = flags.ids;
const keys = args.KEY;
const rows = classRows(CLASSES, keySources(GRAMMAR_FILES, (file) => readFileSync(join(REPO_ROOT, file), "utf8")), classNotes());
const overlays = withIds ? [...loadDefaultTables().overlays.values()] : [];
const ids = withIds ? idsByKey(constructionRegistry(overlays).keys(), (id) => constructionKey(id, overlays)) : new Map<string, string[]>();
let missing = 0;
for (const key of keys) {
  const found = rowsFor(rows, key);
  if (!found.length) {
    console.log(`${key}: no classification row`);
    missing++;
  }
  for (const row of found) {
    console.log(formatRow(row));
    if (withIds) console.log(`    ids: ${(ids.get(row.key) ?? []).join(" ") || "(none)"}`);
  }
}
process.exit(missing ? 1 : 0);
