/**
 * The doc lines the bare gloss index does not spell (docs/meta/realizer.md#probes): every morph-glossed example in
 * docs/grammar glossed, then spelled back with `buildGlossIndex(tables)` (no doc lines). Prints the miss total and the
 * misses by word family (the leaf gloss's PoS letter and first segment, digits as `_N`), the commonest first; saves
 * every miss (family, file, leaf, line, gloss) to tmp/logs/spell-docs.txt. The ceiling in gloss-inverse.test.ts holds
 * the total; each spell unit lowers it.
 *
 * With --variants, the same for the variant corpus (src/round-trip/variants.ts, docs/meta/realizer.md#variants): each
 * variant's gloss spelled with the bare index, the misses saved to tmp/logs/spell-docs-variants.txt (the file is the
 * example's, with the change in brackets). No ceiling holds this count.
 *
 * Run: npm run spell-docs
 *      npm run spell-docs -- --variants
 */
import { spellDocMisses } from "../src/parse/gloss-doc-misses.js";
import { loadDefaultTables } from "../src/parse/index.js";
import { variantCorpus, variantSpellMisses } from "../src/round-trip/variants.js";
import { writeLog } from "./lib/trip-triage.ts";

const args = process.argv.slice(2);
if (args.some((a) => a !== "--variants")) {
  console.error(`Unknown argument ${args.find((a) => a !== "--variants")}. Usage: npm run spell-docs [-- --variants]`);
  process.exit(1);
}
const variants = args.includes("--variants");
const tables = loadDefaultTables();
const misses = variants ? variantSpellMisses(tables) : spellDocMisses(tables);
const byFamily = new Map<string, number>();
for (const miss of misses) byFamily.set(miss.family, (byFamily.get(miss.family) ?? 0) + 1);
const families = [...byFamily].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
const rows = misses
  .slice()
  .sort((a, b) => a.family.localeCompare(b.family) || a.source.localeCompare(b.source))
  .map((m) => `${m.family}\t${m.source}\t${m.leaf || "-"}\t${m.ageben}\t${m.gloss}`);
const file = writeLog(variants ? "spell-docs-variants.txt" : "spell-docs.txt", rows);
const what = variants ? `variants (of ${variantCorpus(tables).length})` : "doc lines";
console.log(`spell-docs: ${misses.length} ${what} do not spell (${families.length} families)`);
for (const [family, count] of families) console.log(`  ${String(count).padStart(4)}  ${family}`);
console.log(`Full list: ${file}`);
