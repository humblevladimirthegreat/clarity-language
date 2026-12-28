/** The pages the meta-docs lint scans: the tracked guidance pages in the project's folders of notes and procedures, the runner's (`runner/docs/`), the project's rules (`.runner/rules/`), `AGENTS.md` and the agent definitions, without the record files. */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, posix } from "node:path";

import { INSTALLED, RUNNER_DIR } from "./checkout-root.ts";
import { checkoutFiles } from "./git-files.ts";
import { gitRaw, type GitRun } from "./git-run.ts";
import type { MetaPage } from "./meta-docs-types.ts";
import { PROJECT } from "./this-project.ts";

/** The record files (`notes` in the settings): the ledger and the project's others, logs and not guidance, so no rule reads them. */
export const RECORD_FILES: readonly string[] = [PROJECT.notes.ledger, ...PROJECT.notes.records];

/** The folders whose Markdown files are scanned, their subfolders not. */
const PAGE_FOLDERS: readonly string[] = [".runner/rules", ".claude/agents", PROJECT.folders.notes, PROJECT.folders.procedures, `${RUNNER_DIR}/docs`];
/** Git pathspecs for the scanned pages. `:(glob)` keeps `*` inside one folder. */
const PAGE_SPECS = ["AGENTS.md", ...PAGE_FOLDERS.map((folder) => `:(glob)${folder}/*.md`)];

/** Whether a repo-relative path (forward slashes) is a page the lint scans. Says nothing on whether git tracks it. */
export function isMetaPage(file: string): boolean {
  return (file === "AGENTS.md" || (file.endsWith(".md") && PAGE_FOLDERS.includes(posix.dirname(file)))) && !RECORD_FILES.includes(file);
}

/**
 * The scanned pages the working tree holds, tracked or untracked but not ignored, repo-relative with forward slashes,
 * sorted: a new page is checked before its first commit.
 */
export function metaPageFiles(root: string, run: GitRun = gitRaw): string[] {
  // Git knows nothing of an installed runner's pages.
  const docs = `${RUNNER_DIR}/docs`;
  const installed = INSTALLED && existsSync(join(root, docs)) ? readdirSync(join(root, docs)).map((name) => `${docs}/${name}`) : [];
  return [...checkoutFiles(root, run, ...PAGE_SPECS), ...installed]
    .filter((file) => isMetaPage(file) && existsSync(join(root, file)))
    .sort();
}

/** Every scanned page with its text. */
export function loadMetaPages(root: string, run: GitRun = gitRaw): MetaPage[] {
  return metaPageFiles(root, run).map((file) => ({ file, text: readFileSync(join(root, file), "utf8") }));
}
