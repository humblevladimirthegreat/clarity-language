/**
 * The generated entries of docs/meta/unassigned-reserved.md, from the reservation rows of src/grammar/ (rows with
 * status `open` or `closed`; src/grammar/render-reserved.ts).
 *
 * Run:
 *   npm run unassigned-rows -- --render       each family's blocks under their headings, to tmp/logs/unassigned-rows-render.md
 *   npm run unassigned-rows -- --write        put the blocks on the page, between `<!-- generated:unassigned-rows FAMILY -->`
 *                                             and `<!-- /generated -->`, right after each section's `Source:` line
 *   npm run unassigned-rows -- --check        exit 1 when the page's blocks are stale (or a row has no heading);
 *                                             the default when no flag is given
 *   npm run unassigned-rows -- --taken FORM   the rows whose reject witnesses spell FORM (a word or a whole sentence),
 *                                             one line each (family, id, status, witness, parser's rejection), or
 *                                             "no row rejects it"; exits 0 either way
 *   npm run unassigned-rows -- --help         print this text
 *
 * Prints a summary. Exits 1 on a stale page, a row PLACEMENT does not place, or a heading not on the page.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { expandFiles } from "../src/grammar/expand.js";
import { GRAMMAR_FILES } from "../src/grammar/index.js";
import { RESERVED_PAGE, reservedBlocks, takenBy, writeBlocks, type ReservedBlock } from "../src/grammar/render-reserved.js";
import { REPO_ROOT } from "../src/repo-paths.js";
import { tmpPath, tmpRel } from "../src/tmp-paths.js";

const PAGE_PATH = join(REPO_ROOT, "docs/meta", RESERVED_PAGE);
const RENDER_LOG = ["unassigned-rows-render.md"] as const;

type Args = { render?: true; write?: true; check?: true; taken?: string };

function parseArgs(argv: string[]): Args {
  const args: Args = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]!;
    if (a === "--render") args.render = true;
    else if (a === "--write") args.write = true;
    else if (a === "--check") args.check = true;
    else if (a === "--taken") {
      const value = argv[++i];
      if (!value) throw new Error("--taken takes a spelling (zragelxezuyel)");
      args.taken = value;
    } else throw new Error(`unknown argument ${a}; use --render, --write, --check, --taken FORM`);
  }
  if (!args.render && !args.write && !args.check && !args.taken) args.check = true;
  return args;
}

/** The blocks, or undefined (with the unplaced rows printed) when a row has no heading. */
function blocks(): ReservedBlock[] | undefined {
  const { blocks, unplaced } = reservedBlocks(expandFiles(GRAMMAR_FILES));
  if (unplaced.length === 0) return blocks;
  console.log(`unassigned-rows: ${unplaced.length} reservation row(s) with no heading; add a PLACEMENT key in src/grammar/render-reserved.ts:`);
  for (const e of unplaced) console.log(`  ${e.family}|${e.site}  (${e.id})`);
  return undefined;
}

const summary = (bs: readonly ReservedBlock[]): string => `${bs.reduce((n, b) => n + b.entries.length, 0)} rows in ${bs.length} blocks`;

function runRender(): boolean {
  const bs = blocks();
  if (!bs) return false;
  const text = bs.map((b) => `## ${b.heading} (${b.family})\n\n${b.lines.join("\n")}\n`).join("\n");
  const path = tmpPath("logs", ...RENDER_LOG);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text);
  console.log(`unassigned-rows --render: ${summary(bs)}, in ${tmpRel("logs", ...RENDER_LOG)}`);
  for (const b of bs) console.log(`  ${b.heading} (${b.family}): ${b.entries.length} rows`);
  return true;
}

function runWrite(check: boolean): boolean {
  const bs = blocks();
  if (!bs) return false;
  const page = readFileSync(PAGE_PATH, "utf8");
  const next = writeBlocks(page, bs);
  if (check) {
    const fresh = next === page;
    console.log(`unassigned-rows --check: ${summary(bs)}; ${fresh ? "the page is current" : `docs/meta/${RESERVED_PAGE} is stale: run npm run unassigned-rows -- --write`}`);
    return fresh;
  }
  if (next !== page) writeFileSync(PAGE_PATH, next);
  console.log(`unassigned-rows --write: ${summary(bs)}; docs/meta/${RESERVED_PAGE} ${next === page ? "unchanged" : "written"}`);
  return true;
}

function runTaken(form: string): boolean {
  const rows = takenBy(expandFiles(GRAMMAR_FILES), form);
  if (rows.length === 0) console.log(`unassigned-rows --taken ${form}: no row rejects it`);
  for (const r of rows) console.log(`${r.family} ${r.id} (${r.status}): \`${r.witness}\` → ${r.parser}`);
  return true;
}

function main(): void {
  if (process.argv.includes("--help") || process.argv.includes("-h")) {
    console.log(readFileSync(new URL(import.meta.url), "utf8").split("*/")[0]!.replace(/^\/\*\*\n?|^ \* ?/gm, ""));
    return;
  }
  const args = parseArgs(process.argv.slice(2));
  let ok = true;
  if (args.render) ok = runRender() && ok;
  if (args.write) ok = runWrite(false) && ok;
  if (args.check) ok = runWrite(true) && ok;
  if (args.taken) ok = runTaken(args.taken) && ok;
  process.exitCode = ok ? 0 : 1;
}

main();
