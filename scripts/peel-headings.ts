/**
 * Peel named H3 clusters off a one-sitting grammar page onto a new file.
 *
 * The dry run prints the new sitting, moved ids, sidebar row, hash rows, and construction homes.
 * Applied, it writes the new sitting with a **generate** `checkpoint` entry in its front matter, the
 * parent, the sidebar row in reading-order.json, the hash rows as `movedFrom` entries on the pages
 * they land on, and link rewrites repo-wide. The sidebar row's default place is in the parent's
 * unit, so a parent in another band names a unit. Split Practice by hand. Afterwards, regenerate the
 * cheat-sheet blocks and run the build.
 */
import { readFileSync } from "node:fs";

import { defineCli } from "../src/define-cli.mjs";
import { BANDS } from "../src/lint/learning-order.js";
import { GRAMMAR_DIR as grammarDir } from "../src/repo-paths.js";
import { planHashMoves } from "./lib/hash-rows.ts";
import { bandCheck, peelPaths, runPeel, sidebarStep, SITTING_FLAGS, sittingOptions, type SittingOptions, writePeel } from "./lib/peel-cli.ts";
import { peelHeadings } from "./lib/peel-headings.ts";

const cli = defineCli({
  summary:
    "Peel named H3 clusters off a one-sitting grammar page onto a new file. A dry run by default: prints the new sitting,\n" +
    "moved ids, the sidebar row, hash rows (movedFrom entries) and construction homes. Split Practice by hand.\n" +
    "After --write, run `npm run cheat-sheet-blocks -- --write` and `npm run build`.",
  flags: {
    parent: { type: "string", value: "PAGE", help: "required: the one-sitting grammar page that holds the H3s (any folder or .md/.html is dropped)" },
    ids: { type: "string", value: "A,B", help: "required: the H3 ids to peel, comma-separated; each takes its cluster" },
    band: {
      type: "string",
      value: "BAND",
      help: `required: the new sitting's band (${BANDS.join(", ")}); the file goes in its folder`,
      check: bandCheck,
    },
    ...SITTING_FLAGS,
    write: {
      type: "boolean",
      help: "apply: write the sitting (with a generate checkpoint entry), the parent, the sidebar row in reading-order.json,\nthe movedFrom rows, and link rewrites repo-wide; default a dry run that only prints them",
    },
  },
  exits: {
    0: "the dry run printed, or the changes were written",
    1: ["the parent page is missing", "the new sitting already exists", "the peel failed (its message on stderr)"],
  },
});

type Options = SittingOptions & { ids: string[] };

function readOptions(argv: string[]): Options {
  const { flags } = cli.parse(argv);
  const { parent, band, to, title } = flags;
  const ids = (flags.ids ?? "").split(",").map((id) => id.trim()).filter(Boolean);
  if (!parent || ids.length === 0 || !band || !to || !title) return cli.refuse("--parent, --ids, --band, --to and --title are required");
  return {
    ...sittingOptions({ ...flags, parent, band, to, title }),
    ids,
  };
}

function main(options: Options): void {
  const paths = peelPaths(options);
  const { parentPath } = paths;

  const result = peelHeadings({
    parentPage: options.parent,
    parentMarkdown: readFileSync(parentPath, "utf8"),
    ids: options.ids,
    newPage: options.to,
    title: options.title,
    band: options.band,
    h1Id: options.h1Id,
  });

  console.log(`Sitting ${options.to} (${options.band}):`);
  console.log(`  H1 ${options.title}`);
  console.log(`  moved ids: ${result.movedIds.join(", ") || "(none)"}`);
  const nextReadingOrder = sidebarStep(options, result.holding);
  const hashRows = planHashMoves(
    result.movedIds.map((id) => ({ from: options.parent, id, into: options.to, toId: id })),
    grammarDir,
  );
  console.log("Hash rows (movedFrom on the page each lands on):");
  for (const note of hashRows.notes) console.log(`  ${note}`);
  console.log("Construction homes:");
  for (const [from, to] of result.homeMap) console.log(`  ${from} → ${to}`);
  console.log("Split Practice by hand. Update the AGENTS.md Owns line if a job left the parent.");
  console.log(`Checkpoint: ${options.to} gets a **generate** checkpoint entry in its front matter (npm run allowlist); the build fails until it has a checkpoint or a **skip** reason.`);
  console.log("Then: npm run cheat-sheet-blocks -- --write && npm run build");

  if (!options.write) {
    console.log("\nDry run. Pass --write to apply.");
    return;
  }

  writePeel(options, paths, result, nextReadingOrder, hashRows.rows);
}

const options = readOptions(process.argv.slice(2));
runPeel(() => main(options));
