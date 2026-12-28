/**
 * The git scenes of `run-queue-branch-files.ts` (`git-scene.ts`): `commitChanges` writing, deleting and moving paths in
 * one commit and nothing on a second call, a commit another commit beat to it, a commit a hook refuses, a failed step
 * whose paths cannot be put back while the index is locked, a path in conflict, and an index git cannot read.
 */
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { defineScenes, leaveConflict, must } from "../git-scene.ts";
import { type GitRun } from "../git-run.ts";
import { type BranchChange, commitChanges } from "../run-queue-branch-files.ts";

const BASE = { files: { "a.md": "a\n", "b.md": "b\n", "dir/c.md": "c\n" } };

/** `root`'s file `path`, or null when it is absent. */
const read = (root: string, path: string): string | null => (existsSync(join(root, path)) ? readFileSync(join(root, path), "utf8") : null);

/**
 * `gitRaw` keeping each call's arguments in `calls`; `before` runs ahead of each call. A `git rm` (not `--cached`) or
 * `git mv` that passed leaves the files on disk as git does: a replay moves and removes none, and the next calls
 * answer on the files git left.
 */
function logged(gitRaw: GitRun, calls: string[], before: (args: string[]) => void = () => {}): GitRun {
  return (cwd, ...args) => {
    calls.push(args.join(" "));
    before(args);
    const r = gitRaw(cwd, ...args);
    const paths = args.slice(args.indexOf("--") + 1);
    if (r.ok && args[0] === "rm" && !args.includes("--cached")) for (const p of paths) rmSync(join(cwd, p), { force: true });
    if (r.ok && args[0] === "mv" && existsSync(join(cwd, paths[0]!))) renameSync(join(cwd, paths[0]!), join(cwd, paths[1]!));
    return r;
  };
}

/** A write, a delete of a tracked and of an untracked file, a move into a new folder, and a move made on disk alone. */
export const CHANGES: BranchChange[] = [
  { kind: "write", path: "new/deep/n.md", content: "n\n" },
  { kind: "delete", path: "b.md" },
  { kind: "delete", path: "loose.md" },
  { kind: "move", from: "dir/c.md", to: "done/c.md" },
  { kind: "move", from: "a.md", to: "moved.md" },
];

/** The changes whose commit fails: a write over a file with an unstaged edit, a new file, a delete and a move. */
export const REFUSED: BranchChange[] = [
  { kind: "write", path: "a.md", content: "a2\n" },
  { kind: "write", path: "n.md", content: "n\n" },
  { kind: "delete", path: "b.md" },
  { kind: "move", from: "dir/c.md", to: "done/c.md" },
];

export const SCENES = defineScenes("run-queue-branch-files", {
  /**
   * `CHANGES` committed, beside an untracked `stray.md` and an untracked `loose.md`, with `a.md` moved to `moved.md` on
   * disk by an earlier call that stopped before git heard of it; then the same changes again.
   */
  commits: {
    repo: BASE,
    setup: ({ root, write }) => {
      write({ "stray.md": "stray\n", "loose.md": "loose\n", "moved.md": "a\n" });
      rmSync(join(root, "a.md"));
    },
    run: ({ root, gitRaw }) => {
      const first: string[] = [];
      const again: string[] = [];
      const result = commitChanges(logged(gitRaw, first), root, CHANGES, "all five");
      const subject = gitRaw(root, "log", "-1", "--format=%s").out.trim();
      const shown = gitRaw(root, "show", "--format=", "--name-status", "--no-renames", "HEAD").out.trim().split("\n").sort();
      const second = commitChanges(logged(gitRaw, again), root, CHANGES, "all five");
      const count = gitRaw(root, "rev-list", "--count", "HEAD").out.trim();
      const status = gitRaw(root, "status", "--porcelain=v1").out.trim();
      return { result, first, subject, shown, second, again, count, status, loose: read(root, "loose.md") };
    },
  },
  /** Another commit takes `a.md`'s change in just before the module's own commit. */
  beaten: {
    repo: BASE,
    run: ({ root, gitRaw }) => {
      const race = (args: string[]) => {
        if (args[0] === "commit") must(gitRaw(root, "commit", "-q", "-m", "first", "--", "a.md"));
      };
      return commitChanges(logged(gitRaw, [], race), root, [{ kind: "write", path: "a.md", content: "a2\n" }], "a");
    },
  },
  /** `REFUSED`, with `a.md` edited by hand and unstaged, committed under a pre-commit hook that refuses it. */
  refused: {
    repo: BASE,
    setup: ({ root, write }) => {
      write({ "a.md": "a unstaged\n" });
      mkdirSync(join(root, ".git/hooks"), { recursive: true });
      writeFileSync(join(root, ".git/hooks/pre-commit"), "#!/bin/sh\necho 'commit refused' >&2\nexit 1\n", { mode: 0o755 });
    },
    run: ({ root, gitRaw }) => {
      const before = gitRaw(root, "ls-files", "-s").out;
      const calls: string[] = [];
      const result = commitChanges(logged(gitRaw, calls), root, REFUSED, "fails");
      const after = gitRaw(root, "ls-files", "-s").out;
      const files = ["a.md", "n.md", "b.md", "dir/c.md", "done/c.md"].map((p) => read(root, p));
      return { result, before, after, puts: calls.filter((c) => c.startsWith("update-index")), files };
    },
  },
  /** `b.md` deleted, then a move of a file that does not exist; the index is locked before the paths are put back. */
  locked: {
    repo: BASE,
    run: ({ root, gitRaw }) => {
      const lock = join(root, ".git/index.lock");
      const locking = (args: string[]) => {
        if (args[0] === "update-index" && !existsSync(lock)) writeFileSync(lock, "");
      };
      const changes: BranchChange[] = [
        { kind: "delete", path: "b.md" },
        { kind: "move", from: "missing.md", to: "done/missing.md" },
      ];
      const result = commitChanges(logged(gitRaw, [], locking), root, changes, "fails");
      rmSync(lock, { force: true });
      return { result, b: read(root, "b.md") };
    },
  },
  /** `b.md` deleted and `a.md`, in conflict, written over: the index and both files before and after. */
  conflict: {
    repo: { files: { "a.md": "a\n", "b.md": "b\n" } },
    setup: (s) => leaveConflict(s, "a.md"),
    run: ({ root, gitRaw }) => {
      const state = () => ({ index: gitRaw(root, "ls-files", "-s").out.trim(), files: ["a.md", "b.md"].map((p) => read(root, p)) });
      const before = state();
      const result = commitChanges(gitRaw, root, [{ kind: "delete", path: "b.md" }, { kind: "write", path: "a.md", content: "a2\n" }], "x");
      return { result, before, after: state() };
    },
  },
  /** An index git cannot read. */
  corrupt: {
    repo: BASE,
    setup: ({ root }) => writeFileSync(join(root, ".git/index"), "not an index\n"),
    run: ({ root, gitRaw }) => ({ result: commitChanges(gitRaw, root, [{ kind: "delete", path: "b.md" }], "x"), b: read(root, "b.md") }),
  },
});
