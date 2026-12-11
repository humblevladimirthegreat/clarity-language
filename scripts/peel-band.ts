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
import { existsSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

import { defineCli } from "../src/define-cli.mjs";
import { BANDS, type Band } from "../src/lint/learning-order.js";
import { loadHashRows } from "../src/lint/moved-from.js";
import { GRAMMAR_DIR as grammarDir, grammarFile, REPO_ROOT } from "../src/repo-paths.js";
import { addSittingToUnit, peelBand, sidebarPath, UNIT_EXPORT, writeSitting } from "./lib/peel-band.ts";
import { rewriteRepo } from "./lib/link-rewrite.ts";

const readingOrderPath = sidebarPath(grammarDir);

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
      check: (value) => BANDS.includes(value.toLowerCase() as Band) || BANDS.join(" / "),
    },
    to: { type: "string", value: "PAGE", help: "required: the new sitting's filename; it must not exist yet" },
    title: { type: "string", value: "TEXT", help: "required: the new sitting's H1 and sidebar text" },
    "h1-id": { type: "string", value: "ID", help: "the H1's {#id}; default the first free of the title's slug, the page stem, `<slug>-sitting`" },
    unit: { type: "string", value: "TITLE", help: "put the sidebar row at the end of that unit of the band; default right after the parent" },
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

type Options = {
  parent: string;
  band: Band;
  to: string;
  title: string;
  h1Id?: string | undefined;
  unit?: string | undefined;
  write: boolean;
};

function readOptions(argv: string[]): Options {
  const { flags } = cli.parse(argv);
  const { parent, band, to, title } = flags;
  if (!parent || !band || !to || !title) return cli.refuse("--parent, --band, --to and --title are required");
  return {
    parent: normalizePage(parent),
    band: band.toLowerCase() as Band,
    to: normalizePage(to),
    title,
    h1Id: flags["h1-id"],
    unit: flags.unit,
    write: flags.write,
  };
}

function normalizePage(value: string): string {
  return `${value.replace(/^.*\//, "").replace(/\.(?:md|html)$/, "")}.md`;
}

function main(): void {
  const options = readOptions(process.argv.slice(2));
  const parentPath = grammarFile(options.parent);
  const sittingPath = join(grammarDir, options.band, options.to);
  if (!existsSync(parentPath)) throw new Error(`missing ${relative(REPO_ROOT, parentPath)}`);
  if (existsSync(sittingPath)) throw new Error(`${options.to} already exists`);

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
  const nextReadingOrder = addSittingToUnit(readFileSync(readingOrderPath, "utf8"), {
    exportName: UNIT_EXPORT[options.band],
    item: { text: options.title, link: `/${options.to.replace(/\.md$/, "")}` },
    parentLink: `/${options.parent.replace(/\.md$/, "")}`,
    unit: options.unit,
  });
  const where = options.unit ? `at the end of unit "${options.unit}"` : `after ${options.parent}, in its unit`;
  console.log(`Sidebar: add ${result.holding.page} to ${options.band} ${where} (${result.holding.title})`);
  console.log("Construction homes on retired band fragments:");
  for (const [from, to] of result.homeMap) console.log(`  ${from} → ${to}`);
  console.log("Update the AGENTS.md Owns line if a job left the parent.");
  console.log(`Checkpoint: ${options.to} gets a **generate** checkpoint entry in its front matter (npm run allowlist); the build fails until it has a checkpoint or a **skip** reason.`);
  console.log("Then: npm run cheat-sheet-blocks -- --write && npm run build");

  if (!options.write) {
    console.log("\nDry run. Pass --write to apply.");
    return;
  }

  writeSitting({
    grammarDir,
    parentFile: relative(grammarDir, parentPath),
    parent: result.parent,
    sittingFile: relative(grammarDir, sittingPath),
    sitting: result.sitting,
    sidebar: nextReadingOrder,
    hashRows: [...loadHashRows(grammarDir), ...result.hashRedirects],
  });

  const skip = new Set([parentPath, sittingPath, readingOrderPath]);
  for (const { file, changes } of rewriteRepo(result.linkMap, result.homeMap, { skip, write: true })) {
    console.log(`Rewrote ${file} (${changes.length || "links"})`);
  }
  console.log(`Wrote ${relative(REPO_ROOT, sittingPath)} and updated ${options.parent}.`);
}

try {
  main();
} catch (err) {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
}
