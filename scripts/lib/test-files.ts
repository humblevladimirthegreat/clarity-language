import { globSync, statSync } from "node:fs";
import { relative, resolve, sep } from "node:path";

// The test files `npm test` runs, as globs from the repo root; scripts/test.mjs and scripts/test-doc-reads.ts share them.
export const TEST_PATTERNS = [
  "src/**/*.test.ts",
  "docs/grammar/.vitepress/components/*.test.ts",
  "docs/grammar/.vitepress/lib/*.test.ts",
  "scripts/lib/*.test.ts",
  "scripts/*.test.ts",
  "scripts/hooks/*.test.ts",
  "scripts/runner-ui/*.test.ts",
];

// The files `npm test -- ARG…` runs: a named file passes through as given; a named directory
// becomes the test files under it that match TEST_PATTERNS, sorted, as paths from `root`.
// A named directory with no test files under it throws an error naming it.
export function expandTestArgs(root: string, named: readonly string[]): string[] {
  let all: string[] | undefined;
  const files: string[] = [];
  for (const arg of named) {
    const abs = resolve(root, arg);
    let isDir = false;
    try {
      isDir = statSync(abs).isDirectory();
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
      // fallback: user input that is reported: a path not on disk goes to the runner, which reports it
    }
    if (!isDir) {
      files.push(arg);
      continue;
    }
    all ??= globSync(TEST_PATTERNS, { cwd: root }).map((file) => file.split(sep).join("/")).sort();
    const rel = relative(root, abs).split(sep).join("/");
    const under = rel === "" ? all : all.filter((file) => file.startsWith(`${rel}/`));
    if (!under.length) throw new Error(`npm test: no test files under ${arg} (matching TEST_PATTERNS in scripts/lib/test-files.ts)`);
    files.push(...under);
  }
  return files;
}
