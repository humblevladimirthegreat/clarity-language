/**
 * The hashes kept beside the packs (docs/meta/knowledge-store.md#hash-version): writes data/packs/hashes.json from the
 * packs' text, or checks that it is what they give, and says what changed.
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { defineCli } from "../src/define-cli.mjs";
import { packFolder, readPack } from "../src/knowledge/read-pack.js";
import { rehash, storedHashesText, type StoredHashes } from "../src/knowledge/stored-hashes.js";
import { loadDefaultTables } from "../src/parse/default-tables.js";

const cli = defineCli({
  summary:
    "The hashes of the knowledge store's entries, data/packs/hashes.json, made from the packs' text.\n" +
    "With no flag it checks the file, as --check. A hash that changed while what the entry says did not needs a new\n" +
    "HASH_VERSION (src/knowledge/hash.ts): the file then maps the old hash to the new one.",
  flags: {
    write: { type: "boolean", help: "write the file" },
    check: { type: "boolean", help: "exit 1 when the file is not what the packs give; the default when no flag is given" },
    renamed: { type: "string", value: "OLD=NEW", help: "concrete senses renamed since the file was written, comma-separated" },
  },
  exits: { 0: "the file is current, or written", 1: ["the file is stale", "a change needs a new version or --renamed; nothing is written"] },
});
const { flags } = cli.parse(process.argv.slice(2));

const tables = loadDefaultTables();
const file = join(dirname(packFolder("core")), "hashes.json");
const text = readFileSync(file, "utf8");
const names = readdirSync(dirname(file), { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort();
const packs = names.map((name) => ({ name, entries: readPack(name, tables).entries }));
const renamed = new Map((flags.renamed?.split(",") ?? []).map((pair): [string, string] => {
  const [before, now, ...rest] = pair.split("=");
  if (!before || !now || rest.length) return cli.refuse(`--renamed takes OLD=NEW, not ${pair}`);
  return [before, now];
}));
const { next, edited, equal, problems } = await rehash(JSON.parse(text) as StoredHashes, packs, tables, { renamed });

if (edited.length) console.log(`these say something else now: ${edited.join(", ")}`);
for (const group of equal) console.log(`these say the same now, so review them: ${group.join(", ")}`);
if (problems.length) {
  console.error(problems.map((problem) => `pack-hashes: ${problem}`).join("\n"));
  process.exit(1);
}
const want = storedHashesText(next);
if (want === text) console.log("pack-hashes: up to date");
else if (flags.write) {
  writeFileSync(file, want);
  console.log("pack-hashes: wrote data/packs/hashes.json");
} else {
  console.error("pack-hashes: stale: data/packs/hashes.json. Run npm run pack-hashes -- --write");
  process.exit(1);
}
