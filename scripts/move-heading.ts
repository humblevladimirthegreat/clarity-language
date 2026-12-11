/**
 * Move H3 clusters from one existing sitting into another existing sitting.
 *
 * The dry run prints the cut clusters, where they land, the hash rows, and every link it would
 * rewrite. Applied, it writes the two pages, `page.md#id` links repo-wide (see
 * scripts/lib/link-rewrite.ts), and one hash row per moved id (`a.html#x` → `b.html#x`) as a
 * `movedFrom` entry on the page it lands on, repointing older rows so no chain forms.
 *
 * Recording a move already made by hand writes only the hash rows: no cut and no link rewrite.
 * Every new id must exist on the page moved into, and no old id may still exist on the page left.
 *
 * A move that would leave the source page with no taught H3 is refused, unless `--emptying` is passed:
 * for a merge whose next step removes the source page. It still cuts, rewrites links and writes the hash rows.
 *
 * Never touches Practice, the allowlist, the sidebar or level reviews; those stay hand work. An applied move that
 * leaves the source page with no taught H3 ends with a `next:` list of the steps still owed to retire it.
 */
import { existsSync, readFileSync } from "node:fs";
import { relative } from "node:path";

import { defineCli } from "../src/define-cli.mjs";
import { idsIn } from "./lib/heading-clusters.ts";
import { planHashMoves, writeMovedPages, type HashMove } from "./lib/hash-rows.ts";
import { rewriteRepo } from "./lib/link-rewrite.ts";
import { emptiedPageSteps, moveHeadings, type Placement } from "./lib/move-heading.ts";
import { GRAMMAR_DIR, grammarFile, REPO_ROOT } from "../src/repo-paths.js";

const cli = defineCli({
  summary:
    "Move H3 clusters from one existing sitting into another existing sitting. A dry run by default: prints the cut\n" +
    "clusters, where they land, the hash rows (movedFrom entries) and every link it would rewrite.\n" +
    "A move takes exactly one of --after, --before, --end; --record-only takes none.\n" +
    "Never touches Practice, the allowlist, the sidebar or level reviews.",
  flags: {
    from: { type: "string", value: "PAGE", help: "required: the sitting the H3s leave (any folder or .md/.html is dropped)" },
    into: { type: "string", value: "PAGE", help: "required: the existing sitting they land on" },
    ids: { type: "string", value: "X,Y", help: "required: the H3 ids to move, comma-separated; with --record-only, `old:new` renames one" },
    after: { type: "string", value: "ID", help: "land the clusters right after that H3's cluster on --into" },
    before: { type: "string", value: "ID", help: "land them right before that H3" },
    end: { type: "boolean", help: "land them just before `### Practice`, or at the page's end when it has none" },
    "record-only": {
      type: "boolean",
      help: "write only the hash rows (`movedFrom`), for a move already made by hand; no cut, no link rewrite.\nEvery new id must exist on --into, and no old id may still exist on --from",
    },
    emptying: {
      type: "boolean",
      help: "allow the move to leave --from with no taught H3, for a merge whose next step removes the source page;\nit still rewrites the links and writes the hash rows",
    },
    write: { type: "boolean", help: "apply: write the pages, the links repo-wide and the movedFrom rows; default a dry run that only prints them" },
  },
  exits: {
    0: "the dry run printed, or the changes were written",
    1: ["a page is missing", "an id is missing or still live", "the move failed (its message on stderr)"],
  },
});

type Options = {
  from: string;
  into: string;
  ids: { id: string; toId: string }[];
  placement?: Placement | undefined;
  recordOnly: boolean;
  emptying: boolean;
  write: boolean;
};

function readOptions(argv: string[]): Options {
  const { flags, given } = cli.parse(argv);
  const recordOnly = flags["record-only"];
  const ids = (flags.ids ?? "")
    .split(",")
    .map((s) => s.trim().replace(/^#/, ""))
    .filter(Boolean)
    .map((pair) => {
      const [id, toId] = pair.split(":");
      return { id: id!, toId: toId || id! };
    });
  const placements: Placement[] = given.flatMap(({ name, value }): Placement[] =>
    name === "end" ? [{ end: true }] : name === "after" ? [{ after: String(value) }] : name === "before" ? [{ before: String(value) }] : [],
  );
  if (!flags.from || !flags.into || ids.length === 0) return cli.refuse("--from, --into and --ids are required");
  if (!recordOnly && ids.some((p) => p.id !== p.toId)) return cli.refuse("old:new id renames need --record-only");
  if (!recordOnly && placements.length !== 1) return cli.refuse("pass exactly one of --after, --before, --end");
  if (recordOnly && placements.length) return cli.refuse("--record-only takes no placement");
  if (recordOnly && flags.emptying) return cli.refuse("--emptying is for a move, not --record-only");
  return { from: normalizePage(flags.from), into: normalizePage(flags.into), ids, placement: placements[0], recordOnly, emptying: flags.emptying, write: flags.write };
}

function normalizePage(value: string): string {
  return `${value.replace(/^.*\//, "").replace(/\.(?:md|html)$/, "")}.md`;
}

function printHashRows(moves: HashMove[]): ReturnType<typeof planHashMoves> {
  const result = planHashMoves(moves);
  console.log("Hash rows (movedFrom on the page each lands on):");
  for (const note of result.notes) console.log(`  ${note}`);
  return result;
}

function recordOnly(options: Options): void {
  const intoPath = grammarFile(options.into);
  if (!existsSync(intoPath)) throw new Error(`missing ${relative(REPO_ROOT, intoPath)}`);
  const intoIds = new Set(idsIn(readFileSync(intoPath, "utf8")));
  const fromPath = grammarFile(options.from);
  const fromIds = existsSync(fromPath) ? new Set(idsIn(readFileSync(fromPath, "utf8"))) : new Set<string>();
  const missing = options.ids.filter((p) => !intoIds.has(p.toId)).map((p) => p.toId);
  if (missing.length) throw new Error(`${options.into} has no #${missing.join(", #")}`);
  const live = options.ids.filter((p) => fromIds.has(p.id) && !(options.from === options.into && p.id === p.toId));
  if (live.length) {
    throw new Error(`${options.from} still has #${live.map((p) => p.id).join(", #")}; a row would hide a live section`);
  }
  const result = printHashRows(options.ids.map((p) => ({ from: options.from, id: p.id, into: options.into, toId: p.toId })));
  if (!options.write) {
    console.log("\nDry run. Pass --write to apply.");
    return;
  }
  const files = writeMovedPages([], result.rows);
  console.log(`Wrote ${result.notes.length} hash-row change(s) in ${files.join(", ") || "no page"}.`);
}

function move(options: Options): void {
  const fromPath = grammarFile(options.from);
  const intoPath = grammarFile(options.into);
  for (const path of [fromPath, intoPath]) {
    if (!existsSync(path)) throw new Error(`missing ${relative(REPO_ROOT, path)}`);
  }
  const fromMarkdown = readFileSync(fromPath, "utf8");
  const intoMarkdown = readFileSync(intoPath, "utf8");
  const result = moveHeadings({
    fromPage: options.from,
    fromMarkdown,
    intoPage: options.into,
    intoMarkdown,
    ids: options.ids.map((p) => p.id),
    placement: options.placement!,
    emptying: options.emptying,
  });

  console.log(`Cut from ${options.from}:`);
  for (const c of result.clusters) console.log(`  line ${c.line}: ### ${c.title} {#${c.id}}`);
  console.log(`Land: ${result.landing}`);
  console.log(`Moved ids: ${result.movedIds.join(", ")}`);
  const crossing = count(result.from, `](${options.into}#`) - count(fromMarkdown, `](${options.into}#`);
  if (crossing > 0) console.log(`${options.from}: ${crossing} same-page link(s) now point to ${options.into}`);
  const hash = printHashRows(result.movedIds.map((id) => ({ from: options.from, id, into: options.into, toId: id })));

  const skip = new Set([fromPath, intoPath]);
  const rewrites = rewriteRepo(result.linkMap, new Map(), { skip, write: options.write });
  console.log(`Links (${rewrites.length} file(s)):`);
  for (const { file, changes } of rewrites) {
    const tally = new Map<string, number>();
    for (const c of changes) tally.set(`${c.from} → ${c.to}`, (tally.get(`${c.from} → ${c.to}`) ?? 0) + 1);
    for (const [change, n] of tally) console.log(`  ${file}: ${change}${n > 1 ? ` (×${n})` : ""}`);
  }
  console.log("Not touched: Practice, the allowlist, the sidebar, level reviews, AGENTS.md Owns lines.");

  if (!options.write) {
    console.log("\nDry run. Pass --write to apply.");
    return;
  }
  const pages = [
    { file: relative(GRAMMAR_DIR, fromPath), markdown: result.from },
    { file: relative(GRAMMAR_DIR, intoPath), markdown: result.into },
  ];
  const files = writeMovedPages(pages, hash.rows);
  console.log(`Wrote ${files.join(", ")} (pages and movedFrom), and ${rewrites.length} linked file(s).`);
  if (!result.emptied) return;
  console.log(`\nnext: ${options.from} has no taught H3 left; to retire it:`);
  for (const step of emptiedPageSteps(options.from, options.into)) console.log(`  - ${step}`);
}

function count(text: string, needle: string): number {
  return text.split(needle).length - 1;
}

try {
  const options = readOptions(process.argv.slice(2));
  if (options.recordOnly) recordOnly(options);
  else move(options);
} catch (err) {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
}
