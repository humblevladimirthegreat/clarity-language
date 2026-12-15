/**
 * The steps `npm run peel-band` and `npm run peel-headings` share: the flags that name the new sitting, the page
 * names, the paths a peel checks, the sidebar row, the writes and link rewrites, and the error exit. Each command keeps
 * its own options and help text.
 */
import { existsSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

import { BANDS, type Band } from "../../src/lint/learning-order.js";
import { GRAMMAR_DIR as grammarDir, grammarFile, REPO_ROOT } from "../../src/repo-paths.js";
import { rewriteRepo } from "./link-rewrite.ts";
import { addSittingToUnit, sidebarPath, UNIT_EXPORT, writeSitting } from "./peel-band.ts";

export const readingOrderPath = sidebarPath(grammarDir);

/** A `--band` value check: a band's name, in any case. */
export const bandCheck = (value: string): true | string => BANDS.includes(value.toLowerCase() as Band) || BANDS.join(" / ");

/** The flags that name the new sitting and place its sidebar row. */
export const SITTING_FLAGS = {
  to: { type: "string", value: "PAGE", help: "required: the new sitting's filename; it must not exist yet" },
  title: { type: "string", value: "TEXT", help: "required: the new sitting's H1 and sidebar text" },
  "h1-id": { type: "string", value: "ID", help: "the H1's {#id}; default the first free of the title's slug, the page stem, `<slug>-sitting`" },
  unit: { type: "string", value: "TITLE", help: "put the sidebar row at the end of that unit of the band; default right after the parent" },
} as const;

/** What both commands read from their flags. */
export type SittingOptions = {
  parent: string;
  band: Band;
  to: string;
  title: string;
  h1Id?: string | undefined;
  unit?: string | undefined;
  write: boolean;
};

/** A page name as a grammar file's base name: any folder and `.md` or `.html` dropped, `.md` added. */
export function normalizePage(value: string): string {
  return `${value.replace(/^.*\//, "").replace(/\.(?:md|html)$/, "")}.md`;
}

/** The options both commands share, from flags their caller has checked are present. */
export function sittingOptions(flags: { parent: string; band: string; to: string; title: string; "h1-id"?: string | undefined; unit?: string | undefined; write: boolean }): SittingOptions {
  return {
    parent: normalizePage(flags.parent),
    band: flags.band.toLowerCase() as Band,
    to: normalizePage(flags.to),
    title: flags.title,
    h1Id: flags["h1-id"],
    unit: flags.unit,
    write: flags.write,
  };
}

/** The parent's path and the new sitting's; throws when the parent is missing or the sitting already exists. */
export function peelPaths(options: SittingOptions): { parentPath: string; sittingPath: string } {
  const parentPath = grammarFile(options.parent);
  const sittingPath = join(grammarDir, options.band, options.to);
  if (!existsSync(parentPath)) throw new Error(`missing ${relative(REPO_ROOT, parentPath)}`);
  if (existsSync(sittingPath)) throw new Error(`${options.to} already exists`);
  return { parentPath, sittingPath };
}

/** Prints the sidebar row and returns reading-order.json with it added. */
export function sidebarStep(options: SittingOptions, holding: { page: string; title: string }): string {
  const nextReadingOrder = addSittingToUnit(readFileSync(readingOrderPath, "utf8"), {
    exportName: UNIT_EXPORT[options.band],
    item: { text: options.title, link: `/${options.to.replace(/\.md$/, "")}` },
    parentLink: `/${options.parent.replace(/\.md$/, "")}`,
    unit: options.unit,
  });
  const where = options.unit ? `at the end of unit "${options.unit}"` : `after ${options.parent}, in its unit`;
  console.log(`Sidebar: add ${holding.page} to ${options.band} ${where} (${holding.title})`);
  return nextReadingOrder;
}

/** Writes the sitting, the parent, the sidebar and the hash rows, then rewrites links repo-wide, printing each file. */
export function writePeel(
  options: SittingOptions,
  paths: { parentPath: string; sittingPath: string },
  result: { parent: string; sitting: string; linkMap: Parameters<typeof rewriteRepo>[0]; homeMap: Parameters<typeof rewriteRepo>[1] },
  sidebar: string,
  hashRows: Parameters<typeof writeSitting>[0]["hashRows"],
): void {
  const { parentPath, sittingPath } = paths;
  writeSitting({
    grammarDir,
    parentFile: relative(grammarDir, parentPath),
    parent: result.parent,
    sittingFile: relative(grammarDir, sittingPath),
    sitting: result.sitting,
    sidebar,
    hashRows,
  });

  const skip = new Set([parentPath, sittingPath, readingOrderPath]);
  for (const { file, changes } of rewriteRepo(result.linkMap, result.homeMap, { skip, write: true })) {
    console.log(`Rewrote ${file} (${changes.length || "links"})`);
  }
  console.log(`Wrote ${relative(REPO_ROOT, sittingPath)} and updated ${options.parent}.`);
}

/** Runs `main`, printing its error's message and exiting 1 when it throws. */
export function runPeel(main: () => void): void {
  try {
    main();
  } catch (err) {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
  }
}
