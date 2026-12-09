/**
 * Peel named H3 clusters off a one-sitting grammar page onto a new file.
 *
 * Run: npm run peel-headings -- --parent more-turn-words.md --ids speech-act --to firm-soft.md --title "Firm and soft" --band beginner
 *      npm run peel-headings -- --parent more-turn-words.md --ids speech-act --to firm-soft.md --title "Firm and soft" --band beginner --write
 *
 * --parent <page>   required: the one-sitting grammar page that holds the H3s (any folder or .md/.html is dropped).
 * --ids <a,b>       required: the H3 ids to peel, comma-separated; each takes its cluster.
 * --band <band>     required: the new sitting's band, beginner, intermediate or advanced; the file goes in its folder.
 * --to <page>       required: the new sitting's filename; it must not exist yet.
 * --title "<text>"  required: the new sitting's H1 and sidebar text.
 * --h1-id <id>      the H1's {#id}; default the first free of the title's slug, the page stem, `<slug>-sitting`.
 * --unit "<title>"  put the sidebar row at the end of that unit of the band; default right after the parent.
 * --write           apply the changes; default a dry run that only prints them.
 * -h, --help        print this help.
 *
 * The dry run prints the new sitting, moved ids, sidebar row, hash rows, and construction homes.
 * `--write` writes the new sitting, the parent, the sidebar row, a **generate** row in the drill
 * allowlist, the hash-redirect.ts rows, and link rewrites repo-wide. The sidebar row's default
 * place is in the parent's unit, so a parent in another band needs `--unit`. Split Practice by
 * hand. After `--write`, run `npm run cheat-sheet-blocks -- --write` and `npm run build`.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";

import { BANDS, type Band } from "../src/lint/learning-order.js";
import { grammarFile, REPO_ROOT } from "../src/repo-paths.js";
import { hashRedirects } from "../docs/grammar/.vitepress/lib/hash-redirect.js";
import { applyHashMoves, writeHashRedirects } from "./lib/hash-rows.ts";
import { rewriteRepo } from "./lib/link-rewrite.ts";
import { addAllowlistRow, addSittingToUnit, UNIT_EXPORT } from "./lib/peel-band.ts";
import { peelHeadings } from "./lib/peel-headings.ts";

const grammarDir = join(REPO_ROOT, "docs", "grammar");
const readingOrderPath = join(grammarDir, ".vitepress", "lib", "reading-order.ts");
const allowlistPath = join(REPO_ROOT, "docs", "meta", "procedures", "drill-generation.md");
const hashPath = join(grammarDir, ".vitepress", "lib", "hash-redirect.ts");


type Options = {
  parent: string;
  ids: string[];
  band: Band;
  to: string;
  title: string;
  h1Id?: string | undefined;
  unit?: string | undefined;
  write: boolean;
};

function parseArgs(argv: string[]): Options {
  let parent = "";
  let ids: string[] = [];
  let band: Band | undefined;
  let to = "";
  let title = "";
  let h1Id: string | undefined;
  let unit: string | undefined;
  let write = false;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]!;
    if (arg === "--write") {
      write = true;
      continue;
    }
    if (arg === "--parent" && argv[i + 1]) parent = normalizePage(argv[++i]!);
    else if (arg === "--ids" && argv[i + 1]) {
      ids = argv[++i]!.split(",").map((id) => id.trim()).filter(Boolean);
    } else if (arg === "--band" && argv[i + 1]) {
      const value = argv[++i]!.toLowerCase();
      if (!BANDS.includes(value as Band)) throw new Error(`--band must be ${BANDS.join(" / ")}`);
      band = value as Band;
    } else if (arg === "--to" && argv[i + 1]) to = normalizePage(argv[++i]!);
    else if (arg === "--title" && argv[i + 1]) title = argv[++i]!;
    else if (arg === "--h1-id" && argv[i + 1]) h1Id = argv[++i]!;
    else if (arg === "--unit" && argv[i + 1]) unit = argv[++i]!;
    else throw new Error(`Unknown argument: ${arg}`);
  }
  if (!parent || ids.length === 0 || !band || !to || !title) {
    throw new Error(
      'Usage: npm run peel-headings -- --parent more-turn-words.md --ids speech-act --to firm-soft.md --title "Firm and soft" --band beginner [--unit "<title>"] [--h1-id id] [--write]',
    );
  }
  return { parent, ids, band, to, title, h1Id, unit, write };
}

function normalizePage(value: string): string {
  return `${value.replace(/^.*\//, "").replace(/\.(?:md|html)$/, "")}.md`;
}

function main(): void {
  const options = parseArgs(process.argv.slice(2));
  const parentPath = grammarFile(options.parent);
  const sittingPath = join(grammarDir, options.band, options.to);
  if (!existsSync(parentPath)) throw new Error(`missing ${relative(REPO_ROOT, parentPath)}`);
  if (existsSync(sittingPath)) throw new Error(`${options.to} already exists`);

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
  const nextReadingOrder = addSittingToUnit(readFileSync(readingOrderPath, "utf8"), {
    exportName: UNIT_EXPORT[options.band],
    item: { text: options.title, link: `/${options.to.replace(/\.md$/, "")}` },
    parentLink: `/${options.parent.replace(/\.md$/, "")}`,
    unit: options.unit,
  });
  const where = options.unit ? `at the end of unit "${options.unit}"` : `after ${options.parent}, in its unit`;
  console.log(`Sidebar: add ${result.holding.page} to ${options.band} ${where} (${result.holding.title})`);
  const hashRows = applyHashMoves(
    hashRedirects,
    result.movedIds.map((id) => ({ from: options.parent, id, into: options.to, toId: id })),
  );
  console.log("Hash rows (hash-redirect.ts):");
  for (const note of hashRows.notes) console.log(`  ${note}`);
  console.log("Construction homes:");
  for (const [from, to] of result.homeMap) console.log(`  ${from} → ${to}`);
  console.log("Split Practice by hand. Update the AGENTS.md Owns line if a job left the parent.");
  console.log(`Allowlist: add ${options.to} as **generate** (docs/meta/procedures/drill-generation.md); the build fails until it has a checkpoint or a **skip** reason.`);
  console.log("Then: npm run cheat-sheet-blocks -- --write && npm run build");

  if (!options.write) {
    console.log("\nDry run. Pass --write to apply.");
    return;
  }

  mkdirSync(dirname(sittingPath), { recursive: true });
  writeFileSync(sittingPath, result.sitting);
  writeFileSync(parentPath, result.parent);
  writeFileSync(readingOrderPath, nextReadingOrder);

  writeFileSync(
    allowlistPath,
    addAllowlistRow(readFileSync(allowlistPath, "utf8"), { page: options.to, parent: options.parent, band: options.band }),
  );

  writeFileSync(hashPath, writeHashRedirects(readFileSync(hashPath, "utf8"), hashRows.rows));

  const skip = new Set([parentPath, sittingPath, readingOrderPath, hashPath]);
  for (const { file, changes } of rewriteRepo(result.linkMap, result.homeMap, { skip, write: true })) {
    console.log(`Rewrote ${file} (${changes.length || "links"})`);
  }
  console.log(`Wrote ${relative(REPO_ROOT, sittingPath)} and updated ${options.parent}.`);
}

if (process.argv.slice(2).some((arg) => arg === "--help" || arg === "-h")) {
  console.log(readFileSync(new URL(import.meta.url), "utf8").split("*/")[0]!.replace(/^\/\*\*\n|^ \* ?/gm, "").trimEnd());
  process.exit(0);
}

try {
  main();
} catch (err) {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
}
