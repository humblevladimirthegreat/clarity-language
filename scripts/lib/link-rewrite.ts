/**
 * Repo-wide `page.md#id` retargets for peel-band, peel-headings, move-heading and retarget-id.
 *
 * Covers docs (grammar pages, cheat sheets, Claritish `<!-- Source -->`, meta), src (constructions,
 * game `source`), scripts, data (overlay CSV, lexicon `core` column), AGENTS.md and README.md.
 * Markdown files get relative-link rewrites (`](a.md#x)`, `](/a#x)`, `](./a.html#x)`); every file
 * gets bare `a.md#x` refs. Proposals and plans (`NO_LINK_ROOTS` of plan-paths.ts) get link rewrites only, so
 * their records of what moved (bare `a.md#x` in prose or backticks) stay as written.
 */
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { basename, join, relative } from "node:path";

import { blankEditorData } from "../../src/lint/page-front-matter.ts";
import { grammarFile, GRAMMAR_DIR, REPO_ROOT } from "../../src/repo-paths.js";
import { pageKeyOf, resolveLinkPage, rewriteAnchorRefs, rewriteMarkdownLinks } from "./peel-band.ts";
import { isNoLinkPath, REJECTED_DIR } from "../../.runner/node_modules/story-runner/src/exports/backlog-paths.ts";

export { pageKeyOf, resolveLinkPage };

const SCAN_DIRS = ["docs", "src", "scripts", "runner", "data"].map((dir) => join(REPO_ROOT, dir));
const SCAN_FILES = ["AGENTS.md", "README.md"].map((name) => join(REPO_ROOT, name));
const SKIP_DIRS = new Set(["node_modules", "public", "dist", "generated", basename(REJECTED_DIR)]);
const SKIP_PREFIX = /^(?:peel-band|peel-headings|move-heading|retarget-id|link-rewrite|hash-rows|heading-clusters)/;

export type Change = { from: string; to: string };

/** A page key (`feelings.md`, `claritish/feelings.md`, `cheat-sheets/roles.md`) or path under docs/grammar/ → page key. */
export function pageKeyArg(value: string): string {
  const stem = value.replace(/^\.?\//, "").replace(/\.(?:md|html)$/, "");
  return pageKeyOf(`${stem}.md`);
}

/** The absolute file of a page key: a lesson under `claritish/`, a sheet under `cheat-sheets/`, a stage page in its band folder. */
export function pageKeyFile(key: string): string {
  return key.includes("/") ? join(GRAMMAR_DIR, key) : grammarFile(key);
}

/** Every file a link rewrite scans; throws on a scan file or folder that is missing, whose links would go stale. */
export function rewriteTargets(scanFiles: readonly string[] = SCAN_FILES, scanDirs: readonly string[] = SCAN_DIRS): string[] {
  const missing = [...scanFiles, ...scanDirs].filter((path) => !existsSync(path));
  if (missing.length) throw new Error(`link rewrite: cannot scan ${missing.join(", ")}; their links would go stale`);
  const out: string[] = [...scanFiles];
  const stack = [...scanDirs];
  while (stack.length) {
    const dir = stack.pop()!;
    for (const name of readdirSync(dir)) {
      if (name.startsWith(".") && name !== ".vitepress") continue;
      const full = join(dir, name);
      if (statSync(full).isDirectory()) {
        if (SKIP_DIRS.has(name)) continue;
        stack.push(full);
      } else if (/\.(?:md|ts|vue|csv|tsv)$/.test(name) && !SKIP_PREFIX.test(name)) {
        out.push(full);
      }
    }
  }
  return out;
}

/**
 * `homeMap` (construction homes) applies to code and data files only. In a Markdown file the matches are found
 * in `blankEditorData(text)`, so editor data (`checkpoint:`, `movedFrom:` routes such as `from: /a.html#x`)
 * keeps its text: those lines come back from `text` unchanged.
 */
export function applyMaps(
  text: string,
  file: string,
  linkMap: Map<string, string>,
  homeMap: Map<string, string> = new Map(),
): { text: string; changes: Change[] } {
  const markdown = file.endsWith(".md");
  const scanned = markdown ? blankEditorData(text) : text;
  const result = applyMapsTo(scanned, file, markdown, linkMap, homeMap);
  if (scanned === text) return result;
  return { text: restoreBlanked(text, scanned, result.text), changes: result.changes };
}

function applyMapsTo(
  text: string,
  file: string,
  markdown: boolean,
  linkMap: Map<string, string>,
  homeMap: Map<string, string>,
): { text: string; changes: Change[] } {
  const code = /\.(?:ts|vue|csv|tsv)$/.test(file);
  const map = code ? new Map([...linkMap, ...homeMap]) : linkMap;
  const changes: Change[] = [];
  let next = text;
  if (markdown) next = rewriteMarkdownLinks(next, file, map, changes);
  if (isNoLinkPath(relative(REPO_ROOT, file))) return { text: next, changes };
  const refs = rewriteAnchorRefs(next, map, markdown ? file : undefined);
  changes.push(...refs.changes);
  return { text: refs.text, changes };
}

/**
 * `rewritten` (the edit of `blanked`) with each line that `blankEditorData` blanked taken back from `original`.
 * A rewrite changes no line breaks, so line numbers agree; a blanked line holds no match, so it is unedited.
 */
function restoreBlanked(original: string, blanked: string, rewritten: string): string {
  const from = original.split("\n");
  const was = blanked.split("\n");
  const out = rewritten.split("\n");
  if (from.length !== out.length) throw new Error("link rewrite: a rewrite changed the line count");
  return out.map((line, i) => (was[i] === from[i] ? line : from[i]!)).join("\n");
}

/** Rewrite every target file except `skip`; returns per-file changes. Writes only with `write`. */
export function rewriteRepo(
  linkMap: Map<string, string>,
  homeMap: Map<string, string>,
  opts: { skip: ReadonlySet<string>; write: boolean },
): { file: string; changes: Change[] }[] {
  const out: { file: string; changes: Change[] }[] = [];
  for (const file of rewriteTargets()) {
    if (opts.skip.has(file)) continue;
    const original = readFileSync(file, "utf8");
    const { text, changes } = applyMaps(original, file, linkMap, homeMap);
    if (text === original) continue;
    if (opts.write) writeFileSync(file, text);
    out.push({ file: relative(REPO_ROOT, file), changes });
  }
  return out;
}
