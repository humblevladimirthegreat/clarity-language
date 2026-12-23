/**
 * The wizard pack (docs/meta/wizard-game.md#pack): writes data/packs/wizard/ from the game's engine, or checks that the
 * folder is what the engine gives (`src/game/pack.test.ts` checks the same).
 */
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { defineCli } from "../src/define-cli.mjs";
import { buildApplicationData } from "../src/game/build.js";
import { WIZARD_PACK, wizardPack } from "../src/game/pack.js";
import { loadPack } from "../src/knowledge/pack.js";
import { packFiles, packFolder } from "../src/knowledge/read-pack.js";
import { loadDefaultTables } from "../src/parse/default-tables.js";

const cli = defineCli({
  summary: "The wizard pack of the knowledge store, data/packs/wizard/, written from the game's engine.\nWith no flag it checks the folder, as --check.",
  flags: {
    write: { type: "boolean", help: "write the pack's files, and delete any other file in its folder" },
    check: { type: "boolean", help: "exit 1 when the folder is not what the engine gives; the default when no flag is given" },
  },
  exits: { 0: "the pack is current, or written", 1: "the pack is stale" },
});
const { flags } = cli.parse(process.argv.slice(2));

const tables = loadDefaultTables();
const folder = packFolder(WIZARD_PACK);
const want = wizardPack(buildApplicationData(), tables);
// A pack that does not load is never written: `loadPack` throws with every problem.
const { entries, manifests } = loadPack(want, tables);

if (flags.write) mkdirSync(folder, { recursive: true });
const have = packFiles(folder);
const stale = [...new Set([...Object.keys(want), ...Object.keys(have)])].filter((file) => want[file] !== have[file]).sort();
if (flags.write) {
  for (const file of stale) {
    const text = want[file];
    if (text === undefined) rmSync(join(folder, file));
    else writeFileSync(join(folder, file), text);
  }
  console.log(`wizard-pack: ${stale.length ? `wrote ${stale.join(", ")}` : "up to date"}: ${entries.length} entries, ${manifests[0]!.functions.length} tools`);
} else if (stale.length) {
  console.error(`wizard-pack: stale: ${stale.join(", ")}. Run npm run wizard-pack -- --write`);
  process.exitCode = 1;
} else console.log(`OK: the wizard pack is current: ${entries.length} entries, ${manifests[0]!.functions.length} tools`);
