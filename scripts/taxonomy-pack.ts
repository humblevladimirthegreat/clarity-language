/**
 * The taxonomy pack (docs/meta/knowledge-store.md#taxonomy): writes data/packs/taxonomy/ from WordNet's hypernyms over
 * the published roots, or checks that the folder is what they give, and reports each root that got no sentence.
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";

import { invariant } from "../src/assert.js";
import { defineCli } from "../src/define-cli.mjs";
import { loadPack } from "../src/knowledge/pack.js";
import { packFiles, packFolder } from "../src/knowledge/read-pack.js";
import { taxonomy, TAXONOMY_PACK, taxonomyPack, WRONG_KINDS, type KindOf } from "../src/knowledge/taxonomy.js";
import { parsePublishedCsv } from "../src/lexicon-search.js";
import { loadDefaultTables } from "../src/parse/default-tables.js";
import { dataPath, REPO_ROOT } from "../src/repo-paths.js";
import { tmpPath } from "../src/tmp-paths.js";
import { ensureWordnet, Wordnet } from "../src/wordnet.js";

const cli = defineCli({
  summary:
    "The taxonomy pack of the knowledge store, data/packs/taxonomy/, written from WordNet: which root is a kind of which.\n" +
    "With no flag it checks the folder, as --check. Both write the report, every root with no sentence and why, to\n" +
    "tmp/logs/taxonomy-pack.log. Fetches Open English WordNet 2025 into tmp/cache/oewn-2025/ once.",
  flags: {
    write: { type: "boolean", help: "write the pack's files, and delete any other file in its folder" },
    check: { type: "boolean", help: "exit 1 when the folder is not what WordNet gives; the default when no flag is given" },
  },
  exits: { 0: "the pack is current, or written", 1: "the pack is stale" },
});
const { flags } = cli.parse(process.argv.slice(2));

const rows = parsePublishedCsv(readFileSync(dataPath("lexicon-published.csv"), "utf8"));
const found = taxonomy(rows, new Wordnet(await ensureWordnet()));
const unused = WRONG_KINDS.filter((w) => !found.wrong.some(({ sense }) => sense === w.sense));
invariant(!unused.length, () => `the rule no longer finds ${unused.map(({ sense }) => sense).join(", ")}: take each out of WRONG_KINDS in src/knowledge/taxonomy.ts`);
const want = taxonomyPack(found.kinds, rows);
// A pack that does not load is never written: `loadPack` throws with every problem.
loadPack(want, loadDefaultTables());

const kindOf = ({ sense, above }: KindOf): string => `${sense}: ${above}`;
const reasons: [string, string[]][] = [
  ["senses reach different roots, or some none (`-`)", found.disagree.map(({ sense, reaches }) => `${sense}: ${reaches.map((r) => r.join(" and ") || "-").join(" | ")}`)],
  ["the root above is of another kind in the lexicon", found.otherKind.map(kindOf)],
  ["a pair the code lists as wrong", found.wrong.map(kindOf)],
  ["no hypernym among the roots", found.noHypernym],
  ["no noun synset", found.noSynset],
];
const report = tmpPath("logs", "taxonomy-pack.log");
mkdirSync(dirname(report), { recursive: true });
writeFileSync(report, reasons.map(([why, list]) => `== ${why}: ${list.length}\n${list.join("\n")}\n`).join("\n"));

const folder = packFolder(TAXONOMY_PACK);
if (flags.write) mkdirSync(folder, { recursive: true });
const have = packFiles(folder);
const stale = [...new Set([...Object.keys(want), ...Object.keys(have)])].filter((file) => want[file] !== have[file]).sort();
const count = `${found.kinds.length} of ${rows.length} roots have a kind`;
if (flags.write) {
  for (const file of stale) {
    const text = want[file];
    if (text === undefined) rmSync(join(folder, file));
    else writeFileSync(join(folder, file), text);
  }
  console.log(`taxonomy-pack: ${stale.length ? `wrote ${stale.join(", ")}` : "up to date"}: ${count}`);
} else if (stale.length) {
  console.error(`taxonomy-pack: stale: ${stale.join(", ")}. Run npm run taxonomy-pack -- --write`);
  process.exitCode = 1;
} else console.log(`OK: the taxonomy pack is current: ${count}`);
for (const [why, list] of reasons) console.log(`  ${list.length} without: ${why}`);
console.log(`  each root: ${relative(REPO_ROOT, report)}`);
