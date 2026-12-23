/**
 * The generated entries of docs/meta/unassigned-reserved.md, from the reservation rows of src/grammar/ (rows with
 * status `open` or `closed`; src/grammar/render-reserved.ts).
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { defineCli } from "../src/define-cli.mjs";
import { expandFiles } from "../src/grammar/expand.js";
import { GRAMMAR_FILES } from "../src/grammar/index.js";
import { RESERVED_PAGE, reservedBlocks, takenBy, writeBlocks, type ReservedBlock } from "../src/grammar/render-reserved.js";
import { REPO_ROOT } from "../src/repo-paths.js";
import { tmpPath, tmpRel } from "../src/tmp-paths.js";

const PAGE_PATH = join(REPO_ROOT, "docs/meta", RESERVED_PAGE);
const RENDER_LOG = ["unassigned-rows-render.md"] as const;

const cli = defineCli({
  summary:
    "The generated entries of docs/meta/unassigned-reserved.md, from the reservation rows of src/grammar/ (rows with\n" +
    "status `open` or `closed`). Prints a summary. With no flag it checks the page, as --check.",
  flags: {
    render: { type: "boolean", help: "each family's blocks under their headings, to tmp/logs/unassigned-rows-render.md" },
    write: {
      type: "boolean",
      help: "put the blocks on the page, between `<!-- generated:unassigned-rows FAMILY -->` and `<!-- /generated -->`, right\nafter each section's `Source:` line",
    },
    check: { type: "boolean", help: "exit 1 when the page's blocks are stale (or a row has no heading); the default when no flag is given" },
    taken: {
      type: "string",
      value: "FORM",
      help:
        "the rows whose reject witnesses spell FORM (a word or a whole sentence, such as zragelxezuyel), one line each\n" +
        '(family, id, status, witness, parser\'s rejection), or "no row rejects it"; exits 0 either way',
    },
  },
  exits: {
    0: "the page is current, written, or rendered, or --taken printed",
    1: ["the page is stale", "a reservation row has no heading (no PLACEMENT places it)"],
  },
});

/** The blocks, or undefined (with the unplaced rows printed) when a row has no heading. */
function blocks(): ReservedBlock[] | undefined {
  const { blocks, unplaced } = reservedBlocks(expandFiles(GRAMMAR_FILES));
  if (unplaced.length === 0) return blocks;
  console.log(`unassigned-rows: ${unplaced.length} reservation row(s) with no heading; add a PLACEMENT key in src/grammar/render-reserved.ts, for the section (family|page.md#id) or, when every section of the page goes under one heading, for the page (family|page.md):`);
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
  const args = cli.parse(process.argv.slice(2)).flags;
  if (!args.render && !args.write && !args.check && !args.taken) args.check = true;
  let ok = true;
  if (args.render) ok = runRender() && ok;
  if (args.write) ok = runWrite(false) && ok;
  if (args.check) ok = runWrite(true) && ok;
  if (args.taken) ok = runTaken(args.taken) && ok;
  process.exitCode = ok ? 0 : 1;
}

main();
