/**
 * The doc lines the bare gloss index does not spell (docs/meta/realizer.md#probes): every morph-glossed example in
 * docs/grammar glossed, then spelled back with `buildGlossIndex(tables)` (no doc lines). Prints the miss total and the
 * misses by word family (the leaf gloss's PoS letter and first segment, digits as `_N`), the commonest first; saves
 * every miss (family, file, leaf, line, gloss) to tmp/logs/spell-docs.txt. The ceiling in gloss-inverse.test.ts holds
 * the total; each spell unit lowers it.
 *
 * Run: npm run spell-docs
 */
import { spellDocMisses } from "../src/parse/gloss-doc-misses.js";
import { loadDefaultTables } from "../src/parse/index.js";
import { writeLog } from "./lib/trip-triage.ts";

const misses = spellDocMisses(loadDefaultTables());
const byFamily = new Map<string, number>();
for (const miss of misses) byFamily.set(miss.family, (byFamily.get(miss.family) ?? 0) + 1);
const families = [...byFamily].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
const rows = misses
  .slice()
  .sort((a, b) => a.family.localeCompare(b.family) || a.source.localeCompare(b.source))
  .map((m) => `${m.family}\t${m.source}\t${m.leaf || "-"}\t${m.ageben}\t${m.gloss}`);
const file = writeLog("spell-docs.txt", rows);
console.log(`spell-docs: ${misses.length} doc lines do not spell (${families.length} families)`);
for (const [family, count] of families) console.log(`  ${String(count).padStart(4)}  ${family}`);
console.log(`Full list: ${file}`);
