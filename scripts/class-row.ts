/**
 * Print the reader's classification rows for part keys. It reads `CLASSES` (src/interpret/classes.ts), the notes the
 * grammar rows give (`classNotes()`, src/interpret/read-rows.ts), and the grammar file and line of the row or form
 * that states each key: `src/grammar/FILE:LINE  key  class  anchor  note`, or `classes.ts` for a key written by hand.
 * A key is the full key a `left` entry names (`joinSeries:ue`, `overlay:clause_hinge:th`); a type or a partial key
 * (`joinSeries`, `overlay:clause_hinge`) lists every row under it. With `--ids`, each key's line is followed by the
 * construction ids that map to it (`constructionKey`, over `constructionRegistry()`).
 *
 * Run: npm run class-row -- joinSeries:ue
 *      npm run class-row -- --ids edge:force shared:equative
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { GRAMMAR_FILES } from "../src/grammar/index.js";
import { constructionRegistry } from "../src/grammar/registry.js";
import { CLASSES, constructionKey } from "../src/interpret/classes.js";
import { classNotes } from "../src/interpret/read-rows.js";
import { loadDefaultTables } from "../src/parse/index.js";
import { REPO_ROOT } from "../src/repo-paths.js";
import { classRows, formatRow, idsByKey, keySources, rowsFor } from "./lib/class-row.ts";

const args = process.argv.slice(2);
const withIds = args.includes("--ids");
const keys = args.filter((a) => a !== "--ids");
if (!keys.length || keys.some((k) => k.startsWith("-"))) {
  console.error("Usage: npm run class-row -- [--ids] KEY …   (such as joinSeries:ue)");
  process.exit(1);
}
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
