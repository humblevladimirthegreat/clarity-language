/**
 * Git helpers for comparing grammar pages with a revision (changed-sections, wording-only).
 */
import { existsSync } from "node:fs";
import { relative, resolve } from "node:path";

import { REPO_ROOT } from "../../src/repo-paths.js";
import { headingSlug, headingText } from "../../src/lint/grammar-anchors.js";
import { untrackedFiles } from "./git-files.ts";
import { git, gitRaw, type GitRun } from "./git-run.ts";

const GRAMMAR = "docs/grammar/";

/** Why `rev` is refused, when it does not name a commit: `not a revision: <rev>`; `null` when it does. */
export function revRefusal(rev: string, run: GitRun = git): string | null {
  const r = run(REPO_ROOT, "rev-parse", "--verify", "--quiet", `${rev}^{commit}`);
  return r.ok ? null : `not a revision: ${rev}`;
}

function isPage(path: string): boolean {
  return path.startsWith(GRAMMAR) && path.endsWith(".md") && !path.includes("/.vitepress/");
}

/** Grammar pages changed since `rev` (working tree included) plus untracked ones, repo-relative. */
export function changedPages(rev: string, opts: { includeDeleted?: boolean } = {}, run: GitRun = git): string[] {
  const lines = (...args: string[]) => {
    const r = run(REPO_ROOT, ...args);
    if (!r.ok) throw new Error(`git ${args.join(" ")} failed: ${r.out}`);
    return r.out.split("\n");
  };
  const changed = lines("diff", "--name-only", rev, "--", GRAMMAR);
  const untracked = untrackedFiles(REPO_ROOT, run, GRAMMAR);
  return [...new Set([...changed, ...untracked])]
    .filter(Boolean)
    .filter(isPage)
    .filter((p) => opts.includeDeleted || existsSync(resolve(REPO_ROOT, p)))
    .sort();
}

/** Repo-relative path for a CLI argument (repo-relative, cwd-relative, or `beginner/x.md`). */
export function pagePath(arg: string): string {
  if (existsSync(resolve(REPO_ROOT, arg))) return relative(REPO_ROOT, resolve(REPO_ROOT, arg));
  if (existsSync(resolve(arg))) return relative(REPO_ROOT, resolve(arg));
  if (existsSync(resolve(REPO_ROOT, GRAMMAR, arg))) return `${GRAMMAR}${arg}`;
  return arg;
}

/** The page's text at `rev`, or null when it did not exist there. */
export function showAt(rev: string, path: string, run: GitRun = gitRaw): string | null {
  const r = run(REPO_ROOT, "show", `${rev}:${path}`);
  return r.ok ? r.out : null;
}

/** Every H2 / H3 id on every grammar page at `rev` → the pages that had it. */
export function idsAt(rev: string, run: GitRun = gitRaw): Map<string, string[]> {
  const r = run(REPO_ROOT, "grep", "-n", "-E", "^#{2,3} ", rev, "--", GRAMMAR);
  const out = new Map<string, string[]>();
  for (const line of (r.ok ? r.out : "").split("\n")) {
    const m = /^[^:]+:([^:]+):\d+:#{2,3}\s+(.*)$/.exec(line);
    if (!m || !isPage(m[1]!)) continue;
    const custom = /\{#([^}]+)\}\s*$/.exec(m[2]!);
    const id = custom ? custom[1]! : headingSlug(headingText(m[2]!));
    out.set(id, [...(out.get(id) ?? []), m[1]!]);
  }
  return out;
}
