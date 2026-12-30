import { globSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join, relative, resolve, sep } from "node:path";

// The test files `npm test` runs, as globs from the repo root; scripts/test.mjs and scripts/test-doc-reads.ts share them.
// Recursive, so a test file in a new subfolder runs; test-files.test.ts fails on a test file in a root none names.
export const TEST_PATTERNS = ["src/**/*.test.ts", "scripts/**/*.test.ts", "docs/grammar/.vitepress/**/*.test.ts"];

// What a session's environment holds that a test must not see, in a run of the tests and in the recorder's alike.
// A cloud session's CLAUDE_CODE_REMOTE is dropped, so a test reads the same there as here; one that needs it sets it.
// So is a reloaded runner's RUN_QUEUE_RELOADED, which its phases inherit: with it, `isRunning` reads a lock held
// by the test's parent as a reload's launcher, not as a live runner.
// And VERIFY_RESULT, which the runner's gate gives its test run too: a verify that a test starts writes no result for it.
const DROPPED_ENV = { CLAUDE_CODE_REMOTE: undefined, RUN_QUEUE_RELOADED: undefined, VERIFY_RESULT: undefined };

// The environment a process of the tests starts with, in a run of them and in the recorder's alike: this one's without
// DROPPED_ENV, and with a machine folder under the run's temp folder, so no test takes a slot of the machine's or writes
// in its real one (.runner/node_modules/story-runner/src/lib/machine-folder.ts).
export function testEnv(env: NodeJS.ProcessEnv = process.env): NodeJS.ProcessEnv {
  return { ...env, ...DROPPED_ENV, STORY_RUNNER_MACHINE: join(tmpdir(), "machine") };
}

// The files `npm test -- ARG…` runs: a named file passes through as given; a named directory
// becomes the test files under it that match TEST_PATTERNS, sorted, as paths from `root`.
// A named directory with no test files under it throws an error naming it, and paths not on disk one that lists each
// with the test files of a like name.
export function expandTestArgs(root: string, named: readonly string[]): string[] {
  let found: string[] | undefined;
  const all = () => (found ??= globSync(TEST_PATTERNS, { cwd: root }).map((file) => file.split(sep).join("/")).sort());
  const files: string[] = [];
  const missing: string[] = [];
  for (const arg of named) {
    const abs = resolve(root, arg);
    let isDir = false;
    try {
      isDir = statSync(abs).isDirectory();
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
      // fallback: user input that is reported: every path not on disk is named in one error below
      missing.push(arg);
      continue;
    }
    if (!isDir) {
      files.push(arg);
      continue;
    }
    const rel = relative(root, abs).split(sep).join("/");
    const under = rel === "" ? all() : all().filter((file) => file.startsWith(`${rel}/`));
    if (!under.length) throw new Error(`npm test: no test files under ${arg} (matching TEST_PATTERNS in scripts/lib/test-files.ts)`);
    files.push(...under);
  }
  if (missing.length) {
    const lines = missing.map((arg) => {
      const like = likeNames(arg, all());
      return `  ${arg}${like.length ? `; like it: ${like.join(" ")}` : ""}`;
    });
    throw new Error(`npm test: not on disk, so nothing ran:\n${lines.join("\n")}`);
  }
  return files;
}

/** How many like names a missing path gets. */
const LIKE_NAMES = 3;

/** The test files whose name is most like a missing path's: those that share the most of its words, at least half of them. */
function likeNames(arg: string, tests: readonly string[]): string[] {
  const words = (path: string) => new Set(basename(path).replace(/(?:\.test)?\.\w+$/, "").toLowerCase().split(/[^a-z0-9]+/).filter(Boolean));
  const wanted = words(arg);
  return tests
    .map((file) => {
      const own = words(file);
      const shared = [...wanted].filter((word) => own.has(word)).length;
      return { file, shared, extra: own.size - shared };
    })
    .filter(({ shared }) => shared > 0 && shared * 2 >= wanted.size)
    .sort((a, b) => b.shared - a.shared || a.extra - b.extra)
    .slice(0, LIKE_NAMES)
    .map(({ file }) => file);
}
