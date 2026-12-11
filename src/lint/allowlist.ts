/**
 * The checkpoint allowlist (docs/meta/procedures/drill-generation.md#allowlist): each grammar page's `checkpoint`
 * front matter says whether the page has a `### Practice` checkpoint. Every reader of the allowlist goes through
 * this loader; `npm run allowlist` prints it as one table per band group.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { BANDS, type Band } from "./bands.js";
import { readFrontMatter } from "./page-front-matter.js";
import { checkpointFrontMatter } from "../page-contracts.js";
import { GRAMMAR_DIR } from "../repo-paths.js";

/** The `checkpoint` front matter key. Cells are Markdown, as the allowlist table showed them. */
export type Checkpoint = {
  /** Cross-doc path number (docs/meta/learning-levels.md#cross-doc-path); omitted for `—`. */
  path?: string | number;
  /** `exists`, `skip`, or `generate`. */
  status: string;
  /** The checkpoint's setting; omitted for `—` (a **skip** page). */
  setting?: string;
  /** What the checkpoint may test; omitted for `—`. */
  introduces?: string;
  /** Sibling-OK and other notes; a **skip** page's reason. */
  notes?: string;
};

/** One page's allowlist entry. */
export type AllowlistRow = {
  /** Page file name (`clause.md`). */
  file: string;
  /** The page's `band:`; Beginner for a page with none (orientation). */
  band: Band;
  /** Lowercased: `exists`, `skip`, or `generate`. */
  status: string;
  /** `""` when none. */
  setting: string;
  /** `""` when none. */
  introduces: string;
  /** `""` when none. */
  path: string;
  /** `""` when none. */
  notes: string;
};

const text = (value: unknown): string => (value === undefined || value === null ? "" : String(value).replace(/\s*\n\s*/g, " ").trim());

/** The page's allowlist row, or undefined when its front matter has no `checkpoint`. */
export function allowlistRow(file: string, markdown: string): AllowlistRow | undefined {
  const front = readFrontMatter(markdown);
  const cp = front[checkpointFrontMatter.id!];
  if (!cp || typeof cp !== "object") return undefined;
  const c = cp as Record<string, unknown>;
  const band = text(front["band"]).toLowerCase();
  return {
    file,
    band: BANDS.find((b) => b === band) ?? "beginner",
    status: text(c["status"]).toLowerCase(),
    setting: text(c["setting"]),
    introduces: text(c["introduces"]),
    path: text(c["path"]),
    notes: text(c["notes"]),
  };
}

/** Whether the page's front matter has a `checkpoint` entry. */
export function hasCheckpointEntry(markdown: string): boolean {
  return checkpointFrontMatter.id! in readFrontMatter(markdown);
}

/** Rows of the given pages, in the pages' order. */
export function allowlistRows(pages: readonly { file: string; markdown: string }[]): AllowlistRow[] {
  return pages.flatMap(({ file, markdown }) => allowlistRow(file, markdown) ?? []);
}

/** Folders of `docs/grammar/` that hold pages with allowlist entries: the root (orientation) and the bands. */
const PAGE_DIRS = ["", ...BANDS];

/** Every grammar page's allowlist row, sorted by file. */
export function loadAllowlist(grammarDir: string = GRAMMAR_DIR): AllowlistRow[] {
  const pages = PAGE_DIRS.flatMap((dir) =>
    readdirSync(join(grammarDir, dir))
      .filter((f) => f.endsWith(".md"))
      .map((file) => ({ file, markdown: readFileSync(join(grammarDir, dir, file), "utf8") })),
  );
  return allowlistRows(pages).sort((a, b) => a.file.localeCompare(b.file));
}

const NONE = "—";
const cell = (value: string) => value || NONE;
const statusCell = (status: string) => (status === "skip" ? status : `**${status}**`);
const bandName = (band: Band) => band[0]!.toUpperCase() + band.slice(1);

/**
 * The allowlist as Markdown: the Beginner path (no Band column; orientation pages too), then Intermediate and
 * Advanced, each row in `order` (page files in reading order), pages off it last.
 */
export function formatAllowlist(rows: readonly AllowlistRow[], order: readonly string[]): string {
  const rank = (file: string) => {
    const i = order.indexOf(file);
    return i < 0 ? order.length : i;
  };
  const sorted = [...rows].sort((a, b) => rank(a.file) - rank(b.file) || a.file.localeCompare(b.file));
  const beginner = sorted.filter((r) => r.band === "beginner");
  const later = sorted.filter((r) => r.band !== "beginner");
  const out: string[] = [];
  if (beginner.length > 0) {
    out.push(
      "### Beginner path",
      "",
      "| Path | File | Status | Setting | Introduces (test these) | Sibling OK / notes |",
      "|------|------|--------|---------|-------------------------|--------------------|",
      ...beginner.map((r) => `| ${cell(r.path)} | \`${r.file}\` | ${statusCell(r.status)} | ${cell(r.setting)} | ${cell(r.introduces)} | ${r.notes} |`),
    );
  }
  if (later.length > 0) {
    if (out.length > 0) out.push("");
    out.push(
      "### Intermediate then Advanced",
      "",
      "| Path | File | Band | Status | Setting | Introduces (test these) | Notes |",
      "|------|------|------|--------|---------|-------------------------|-------|",
      ...later.map((r) => `| ${cell(r.path)} | \`${r.file}\` | ${bandName(r.band)} | ${statusCell(r.status)} | ${cell(r.setting)} | ${cell(r.introduces)} | ${r.notes} |`),
    );
  }
  return out.join("\n");
}
