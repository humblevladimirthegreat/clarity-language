/** The pages the meta-docs lint scans: the tracked guidance pages under `docs/meta/`, the project's rules for the queue runner's pages (`.runner/rules/`), `AGENTS.md` and the agent definitions, without the record files. */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { checkoutFiles } from "./git-files.ts";
import { gitRaw, type GitRun } from "./git-run.ts";
import type { MetaPage } from "./meta-docs-types.ts";
import { GENERAL_DIR } from "../../.runner/node_modules/story-runner/src/exports/procedures.ts";
import { RECORD_FILES } from "../../.runner/node_modules/story-runner/src/exports/project.ts";

export { RECORD_FILES };

/** Git pathspecs for the scanned pages. `:(glob)` keeps `*` inside one folder. */
const PAGE_SPECS = ["AGENTS.md", ":(glob).runner/rules/*.md", ":(glob).claude/agents/*.md", ":(glob)docs/meta/*.md", ":(glob)docs/meta/procedures/*.md"];
const PAGE_SHAPES = [/^AGENTS\.md$/, /^\.runner\/rules\/[^/]+\.md$/, /^\.claude\/agents\/[^/]+\.md$/, /^docs\/meta\/[^/]+\.md$/, /^docs\/meta\/procedures\/[^/]+\.md$/];

/** Whether a repo-relative path (forward slashes) is a page the lint scans. Says nothing on whether git tracks it. */
export function isMetaPage(file: string): boolean {
  return PAGE_SHAPES.some((shape) => shape.test(file)) && !RECORD_FILES.includes(file);
}

/**
 * The scanned pages the working tree holds, tracked or untracked but not ignored, repo-relative with forward slashes,
 * sorted: a new page is checked before its first commit.
 */
export function metaPageFiles(root: string, run: GitRun = gitRaw): string[] {
  return checkoutFiles(root, run, ...PAGE_SPECS)
    .filter((file) => isMetaPage(file) && existsSync(join(root, file)))
    .sort();
}

/** Every scanned page with its text. */
export function loadMetaPages(root: string, run: GitRun = gitRaw): MetaPage[] {
  return metaPageFiles(root, run).map((file) => ({ file, text: readFileSync(join(root, file), "utf8") }));
}

/** The queue runner's own pages, which this repo's pages and code cite and its rules pages add to. They are the installed package's, so no rule finds anything in them. */
export function loadRunnerPages(root: string): MetaPage[] {
  const folder = join(root, GENERAL_DIR);
  if (!existsSync(folder)) return [];
  return readdirSync(folder)
    .filter((name) => name.endsWith(".md"))
    .sort()
    .map((name) => ({ file: `${GENERAL_DIR}/${name}`, text: readFileSync(join(folder, name), "utf8") }));
}
