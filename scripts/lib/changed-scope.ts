/**
 * Scope for `npm run verify -- --changed`: the checkout's uncommitted paths (modified, added and
 * untracked, from `git status --porcelain`) mapped to the jobs that check them. The repo-wide lints
 * always run, one at a time, under build.mjs's labels and commands so their keys compare against the
 * phase baseline; `lint ageben` runs on the changed grammar pages and `test` on the changed test
 * files plus the `X.test.ts` beside each changed `X.ts` / `X.mjs`.
 */

export type ScopedJob = { label: string; cmd: string; args: string[]; env?: Record<string, string> };

export type ChangedScope = { pages: string[]; tests: string[] };

/** The lint jobs of scripts/build.mjs that need no site build, in build order; labels and commands match it. */
export const LINT_JOBS: readonly ScopedJob[] = [
  { label: "tsc", cmd: "node_modules/.bin/tsc", args: [] },
  { label: "lint md balance", cmd: "node", args: ["scripts/lint-md-balance.mjs"] },
  ...[
    ["lint sidebar", "scripts/lint-sidebar-pages.ts"],
    ["lint forward links", "scripts/lint-forward-links.ts"],
    ["lint anchors", "scripts/lint-anchors.ts"],
    ["lint source size", "scripts/lint-source-size.ts"],
    ["lint prose style", "scripts/lint-prose-style.ts"],
    ["lint agent summaries", "scripts/lint-agent-summaries.ts"],
    ["lint cheat sheets", "scripts/lint-cheat-sheets.ts"],
    ["lint claritish editor", "scripts/lint-claritish-editor.ts"],
    ["lint json format", "scripts/format-json.ts", "--check"],
    // Check mode: without `--write` it only reports stale blocks.
    ["cheat sheet blocks", "scripts/cheat-sheet-blocks.ts"],
    ["page readers", "scripts/page-readers.ts"],
  ].map(([label, ...args]) => ({ label: label!, cmd: "node_modules/.bin/tsx", args })),
];

/** Jobs that check only part of the tree: their baseline keys count as not checked, never resolved. */
export const PARTIAL_JOBS: ReadonlySet<string> = new Set(["lint ageben", "test"]);

/** Every job for a scope: the lints, then `lint ageben` and `test` when the scope has pages / test files. */
export function scopedJobs(scope: ChangedScope): ScopedJob[] {
  const jobs = [...LINT_JOBS];
  if (scope.pages.length) jobs.push({ label: "lint ageben", cmd: "node_modules/.bin/tsx", args: ["scripts/lint-ageben-docs.ts", ...scope.pages] });
  if (scope.tests.length) {
    jobs.push({ label: "test", cmd: "npm", args: ["test", "--silent", "--", ...scope.tests], env: { TEST_REPORT: "raw", TEST_SHARDS: "1" } });
  }
  return jobs;
}

/**
 * Paths in `git status --porcelain -z --untracked-files=all` output, repo-relative. A rename or copy
 * entry gives its new path (the old one follows it as a separate field and is skipped).
 */
export function porcelainPaths(output: string): string[] {
  const fields = output.split("\0");
  const paths: string[] = [];
  for (let i = 0; i < fields.length; i += 1) {
    const field = fields[i]!;
    if (field.length < 4) continue;
    paths.push(field.slice(3));
    if (/[RC]/.test(field.slice(0, 2))) i += 1;
  }
  return paths;
}

const TEST_ROOTS = ["src/", "scripts/", "docs/grammar/.vitepress/"];
const SOURCE = /\.(?:ts|mjs)$/;

/** Changed grammar pages and the test files that cover the changed code; `exists` sees the working tree. */
export function changedScope(paths: readonly string[], exists: (rel: string) => boolean): ChangedScope {
  const pages = new Set<string>();
  const tests = new Set<string>();
  for (const path of paths) {
    if (!exists(path)) continue;
    if (path.startsWith("docs/grammar/") && !path.startsWith("docs/grammar/.vitepress/") && path.endsWith(".md")) pages.add(path);
    if (!TEST_ROOTS.some((root) => path.startsWith(root)) || !SOURCE.test(path)) continue;
    if (path.endsWith(".test.ts")) tests.add(path);
    else if (!path.endsWith(".d.ts")) {
      const sibling = path.replace(SOURCE, ".test.ts");
      if (exists(sibling)) tests.add(sibling);
    }
  }
  return { pages: [...pages].sort(), tests: [...tests].sort() };
}
