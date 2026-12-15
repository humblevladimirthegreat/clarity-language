/**
 * Peel one band sitting off a grammar page onto a new file.
 *
 * The dry run prints the new sitting, moved ids, hash rows, sidebar row, and construction homes
 * on retired band fragments. Applied, it writes the new sitting with a **generate** `checkpoint`
 * entry in its front matter, the parent, the hash rows as `movedFrom` entries on the pages they
 * land on, the sidebar row in reading-order.json, and link rewrites repo-wide. The sidebar
 * row's default place is in the parent's unit, so a parent in another band names a unit.
 * Afterwards, regenerate the cheat-sheet blocks and run the build.
 */
import { readFileSync } from "node:fs";

import { defineCli } from "../src/define-cli.mjs";
import { BANDS } from "../src/lint/learning-order.js";
import { loadHashRows } from "../src/lint/moved-from.js";
import { GRAMMAR_DIR as grammarDir } from "../src/repo-paths.js";
import { peelBand } from "./lib/peel-band.ts";
import { bandCheck, peelPaths, runPeel, sidebarStep, SITTING_FLAGS, sittingOptions, type SittingOptions, writePeel } from "./lib/peel-cli.ts";

const cli = defineCli({
  summary:
    "Peel one band sitting off a grammar page onto a new file. A dry run by default: prints the new sitting, moved ids,\n" +
    "hash rows (movedFrom entries), the sidebar row and construction homes on retired band fragments.\n" +
    "After --write, run `npm run cheat-sheet-blocks -- --write` and `npm run build`.",
  flags: {
    parent: { type: "string", value: "PAGE", help: "required: the grammar page that holds the band (any folder or .md/.html is dropped)" },
    band: {
      type: "string",
      value: "BAND",
      help: `required: the band to peel (${BANDS.join(", ")}); the new file goes in its folder`,
      check: bandCheck,
    },
    ...SITTING_FLAGS,
    write: {
      type: "boolean",
      help: "apply: write the sitting (with a generate checkpoint entry), the parent, the movedFrom rows, the sidebar row\nin reading-order.json, and link rewrites repo-wide; default a dry run that only prints them",
    },
  },
  exits: {
    0: "the dry run printed, or the changes were written",
    1: ["the parent page is missing", "the new sitting already exists", "the peel failed (its message on stderr)"],
  },
});

type Options = SittingOptions;

function readOptions(argv: string[]): Options {
  const { flags } = cli.parse(argv);
  const { parent, band, to, title } = flags;
  if (!parent || !band || !to || !title) return cli.refuse("--parent, --band, --to and --title are required");
  return sittingOptions({ ...flags, parent, band, to, title });
}

function main(options: Options): void {
  const paths = peelPaths(options);
  const { parentPath } = paths;

  const result = peelBand({
    parentPage: options.parent,
    parentMarkdown: readFileSync(parentPath, "utf8"),
    band: options.band,
    newPage: options.to,
    title: options.title,
    h1Id: options.h1Id,
  });

  console.log(`Sitting ${options.to} (${options.band}):`);
  console.log(`  H1 ${options.title}`);
  console.log(`  moved ids: ${result.movedIds.join(", ") || "(none)"}`);
  console.log("Hash rows (movedFrom on the page each lands on):");
  for (const row of result.hashRedirects) {
    const dest = row.to === row.page ? `${row.page} (top)` : row.to;
    console.log(`  ${row.page}#${row.hash} → ${dest}`);
  }
  const nextReadingOrder = sidebarStep(options, result.holding);
  console.log("Construction homes on retired band fragments:");
  for (const [from, to] of result.homeMap) console.log(`  ${from} → ${to}`);
  console.log("Update the AGENTS.md Owns line if a job left the parent.");
  console.log(`Checkpoint: ${options.to} gets a **generate** checkpoint entry in its front matter (npm run allowlist); the build fails until it has a checkpoint or a **skip** reason.`);
  console.log("Then: npm run cheat-sheet-blocks -- --write && npm run build");

  if (!options.write) {
    console.log("\nDry run. Pass --write to apply.");
    return;
  }

  writePeel(options, paths, result, nextReadingOrder, [...loadHashRows(grammarDir), ...result.hashRedirects]);
}

const options = readOptions(process.argv.slice(2));
runPeel(() => main(options));
