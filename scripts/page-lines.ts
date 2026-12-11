/**
 * Count lines per grammar page, and the taught H3s that decide whether a sitting splits.
 */
import { readFileSync } from "node:fs";
import { relative, sep } from "node:path";

import { defineCli } from "../src/define-cli.mjs";
import { countPageLines, type PageLineCount } from "../src/lint/page-lines.js";
import { listMarkdown } from "../src/markdown-files.js";
import { GRAMMAR_DIR, REPO_ROOT, grammarFile } from "../src/repo-paths.js";

const SITTING_SPLIT = 10;

type Kind = "sitting" | "review" | "orientation" | "recipe" | "claritish" | "cheat-sheet" | "other";
type SortKey = "lines" | "teach" | "practice" | "S";

type Options = {
  sittings: boolean;
  headings: boolean;
  json: boolean;
  sort: SortKey;
  pages: string[];
};

type Row = PageLineCount & { page: string; kind: Kind };

const cli = defineCli({
  summary:
    "Counts lines per docs/grammar page: total, teaching body (everything except Practice and See also), Practice,\n" +
    'See also, and taught H3s (S). A sitting past 10 taught sections splits onto a sibling page and is marked "split (S>10)".',
  flags: {
    sittings: { type: "boolean", help: "only sitting and review pages (pages with a band, and the review pages)" },
    headings: { type: "boolean", help: "under each page, its taught H3s (not Practice), longest first: lines spanned, #id and title" },
    json: { type: "boolean", help: "print the rows as JSON instead of a table (headings only with --headings)" },
    sort: { type: "string", value: "KEY", default: "lines", choices: ["lines", "teach", "practice", "S"], help: "order rows by this count, largest first" },
  },
  args: [{ name: "page.md", optional: true, variadic: true, path: true, help: "only these pages (name, path, or .html); default every page" }],
  exits: { 0: "the counts printed", 1: "no grammar page matched the pages named" },
});

function pageKind(rel: string, count: PageLineCount): Kind {
  if (rel.startsWith("claritish/")) return "claritish";
  if (rel.startsWith("cheat-sheets/")) return "cheat-sheet";
  if (/^(?:english|say-[a-z0-9-]+)\.md$/.test(rel)) return "recipe";
  if (/^review(?:-intermediate|-advanced)?\.md$/.test(rel.replace(/^.*\//, ""))) return "review";
  if (count.band) return "sitting";
  if (/^(?:index|purpose|introduction)\.md$/.test(rel)) return "orientation";
  return "other";
}

function namedPages(args: readonly string[]): Set<string> {
  const out = new Set<string>();
  for (const arg of args) {
    const normalized = arg
      .replace(/\\/g, "/")
      .replace(/^\.\//, "")
      .replace(/^docs\/grammar\//, "")
      .replace(/\.html?$/i, ".md");
    const withMd = normalized.endsWith(".md") ? normalized : `${normalized}.md`;
    out.add(withMd);
    out.add(withMd.replace(/^.*\//, ""));
    out.add(relative(GRAMMAR_DIR, grammarFile(withMd.replace(/^.*\//, ""))));
  }
  return out;
}

function loadRows(options: Options): Row[] {
  const named = namedPages(options.pages);
  const rows: Row[] = [];
  for (const file of listMarkdown(GRAMMAR_DIR)) {
    const page = relative(GRAMMAR_DIR, file);
    if (named.size && !named.has(page) && !named.has(page.replace(/^.*\//, ""))) continue;
    const count = countPageLines(readFileSync(file, "utf8"));
    const kind = pageKind(page, count);
    if (options.sittings && kind !== "sitting" && kind !== "review") continue;
    rows.push({ page, kind, ...count });
  }
  const key = options.sort;
  rows.sort((a, b) => b[key] - a[key] || a.page.localeCompare(b.page));
  return rows;
}

function pad(value: string | number, width: number, align: "left" | "right" = "right"): string {
  const text = String(value);
  if (text.length >= width) return text;
  const fill = " ".repeat(width - text.length);
  return align === "right" ? fill + text : text + fill;
}

function note(row: Row): string {
  return row.kind === "sitting" && row.S > SITTING_SPLIT ? "split (S>10)" : "";
}

function numWidth(rows: readonly Row[], key: "lines" | "teach" | "practice" | "seeAlso" | "S", min: number): number {
  return Math.max(min, ...rows.map((r) => String(r[key]).length));
}

function printTable(rows: Row[], headings: boolean): void {
  const showNote = rows.some((r) => note(r));
  const kindWidth = Math.max(4, ...rows.map((r) => r.kind.length));
  const bandWidth = Math.max(4, ...rows.map((r) => (r.band ?? "").length));
  const pageWidth = Math.max(4, ...rows.map((r) => r.page.length));
  const noteWidth = Math.max(4, ...rows.map((r) => note(r).length));
  const widths = {
    lines: numWidth(rows, "lines", 5),
    teach: numWidth(rows, "teach", 5),
    prac: numWidth(rows, "practice", 4),
    also: numWidth(rows, "seeAlso", 4),
    S: numWidth(rows, "S", 1),
    kind: kindWidth,
    band: bandWidth,
    page: pageWidth,
    note: noteWidth,
  };
  const cells = (row: {
    lines: string | number;
    teach: string | number;
    prac: string | number;
    also: string | number;
    S: string | number;
    kind: string;
    band: string;
    page: string;
    note: string;
  }) =>
    [
      pad(row.lines, widths.lines),
      pad(row.teach, widths.teach),
      pad(row.prac, widths.prac),
      pad(row.also, widths.also),
      pad(row.S, widths.S),
      pad(row.kind, widths.kind, "left"),
      pad(row.band, widths.band, "left"),
      pad(row.page, widths.page, "left"),
      ...(showNote ? [pad(row.note, widths.note, "left")] : []),
    ].join("  ");
  console.log(
    cells({
      lines: "lines",
      teach: "teach",
      prac: "prac",
      also: "also",
      S: "S",
      kind: "kind",
      band: "band",
      page: "page",
      note: "note",
    }),
  );
  for (const row of rows) {
    console.log(
      cells({
        lines: row.lines,
        teach: row.teach,
        prac: row.practice,
        also: row.seeAlso,
        S: row.S,
        kind: row.kind,
        band: row.band ?? "",
        page: row.page,
        note: note(row),
      }),
    );
    if (!headings || row.headings.length === 0) continue;
    for (const heading of [...row.headings].sort((a, b) => b.lines - a.lines)) {
      console.log(`        ${pad(heading.lines, 5)}  #${heading.id}  ${heading.title}`);
    }
  }
  const sittings = rows.filter((r) => r.kind === "sitting");
  if (sittings.length) {
    const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
    console.log("");
    console.log(
      `${sittings.length} sittings: median teach ${median(sittings.map((r) => r.teach))}, mean teach ${mean(sittings.map((r) => r.teach)).toFixed(0)}, median S ${median(sittings.map((r) => r.S))}`,
    );
  }
}

function median(xs: number[]): number {
  const sorted = [...xs].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length === 0) return 0;
  return sorted.length % 2 === 0 ? Math.round((sorted[mid - 1]! + sorted[mid]!) / 2) : sorted[mid]!;
}

function main(): void {
  const { flags, args } = cli.parse(process.argv.slice(2));
  const options: Options = {
    sittings: flags.sittings,
    headings: flags.headings,
    json: flags.json,
    sort: flags.sort as SortKey,
    // Each page as a path from the repo root, which the page matching reads like the name given there.
    pages: args["page.md"].map((page) => relative(REPO_ROOT, page).split(sep).join("/")),
  };
  const rows = loadRows(options);
  if (options.pages.length && rows.length === 0) {
    throw new Error(`No grammar page matched: ${options.pages.join(", ")}`);
  }
  if (options.json) {
    console.log(
      JSON.stringify(
        rows.map((row) => ({
          page: row.page,
          kind: row.kind,
          band: row.band ?? null,
          lines: row.lines,
          teach: row.teach,
          practice: row.practice,
          seeAlso: row.seeAlso,
          S: row.S,
          note: note(row) || null,
          headings: options.headings ? row.headings : undefined,
        })),
        null,
        2,
      ),
    );
    return;
  }
  printTable(rows, options.headings);
}

try {
  main();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
