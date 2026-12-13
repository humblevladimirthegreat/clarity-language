/**
 * The git scenes of `verify-snapshot.ts` (`git-scene.ts`): the snapshot worktree of a commit, made and removed from a
 * linked worktree `wt/unit` (so its folder's name, which names the snapshot, is the same in every recording), and the
 * `engine-diff` record the shared store holds for a commit's engine-inputs key.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { PLAN_ONLY_PATHS, RECORD_KINDS, type SavedRecords } from "../engine-diff-record.ts";
import { defineScenes } from "../git-scene.ts";
import type { GitRun } from "../git-run.ts";
import { ENGINE_DIFF_STORE, fileSharedRecord, treeInputsKey } from "../shared-store.ts";
import { headOf, makeSnapshot, removeSnapshot, reuseEngineRecord, snapshotPath } from "../verify-snapshot.ts";

/** `run`'s git, each call's arguments kept in `calls`. */
function logged(run: GitRun): { git: GitRun; calls: string[] } {
  const calls: string[] = [];
  return { calls, git: (cwd, ...args) => (calls.push(args.join(" ")), run(cwd, ...args)) };
}

/** The message `f` throws. */
function thrown(f: () => unknown): string {
  try {
    f();
  } catch (e) {
    if (!(e instanceof Error)) throw e;
    return e.message;
  }
  throw new Error("expected a throw");
}

/** The kinds of an `engine-diff` record that holds every kind. */
export const KINDS = Object.fromEntries(RECORD_KINDS.map((kind) => [kind, { a: "b" }]));

export const SCENES = defineScenes("verify-snapshot", {
  /**
   * `main` holds `file.txt` "one"; the linked worktree `wt/unit` (branch `unit`) commits "two", then edits the file
   * and keeps `tmp/state/other.json`. Its snapshot of `main` is made, then removed; then one of a commit that does not
   * exist fails.
   */
  snapshot: {
    repo: { files: { ".gitignore": "tmp/\nwt/\n", "file.txt": "one" }, message: "one" },
    setup: ({ git, commit, write }) => {
      git("checkout", "-q", "-b", "unit");
      commit({ "file.txt": "two" }, "two");
      git("checkout", "-q", "main");
      git("worktree", "add", "-q", "wt/unit", "unit");
      write({ "wt/unit/file.txt": "edited", "wt/unit/tmp/state/other.json": "{}" });
    },
    ignore: [{ path: "tmp/worktrees", why: "the snapshot worktree git adds in the recording, which replay does not make" }],
    run: ({ root, clean }) => {
      const unit = join(root, "wt", "unit");
      const read: GitRun = clean.git;
      const first = read(root, "rev-parse", "main").out;
      const head = headOf(unit, clean.gitRaw);
      const path = makeSnapshot(unit, first, clean.gitRaw);
      const made = { path, at: snapshotPath(unit, clean.gitRaw), head: read(path, "rev-parse", "HEAD").out, seeded: existsSync(join(path, "tmp/state/other.json")) };
      removeSnapshot(unit, clean.gitRaw);
      const removed = { gone: !existsSync(path), worktrees: read(root, "worktree", "list", "--porcelain").out };
      const { git, calls } = logged(clean.gitRaw);
      const failed = thrown(() => makeSnapshot(unit, "nosuch", git));
      return { unit, first, head, unitHead: read(root, "rev-parse", "unit").out, made, removed, failed, failedCalls: calls };
    },
  },
  /** A folder that is no repo: no HEAD, and the snapshot under the folder itself. */
  noRepo: {
    repo: null,
    run: ({ root, clean }) => ({ head: thrown(() => headOf(root, clean.gitRaw)), path: snapshotPath(root, clean.gitRaw) }),
  },
  /**
   * `main~2` and `main~1` differ only under `docs/meta/`, a plan-only path; `main` changes `file.txt`, an engine
   * input. A record of `main~2` is filed in the shared store, then reused for `main~1`, and for `main` not.
   */
  reuse: {
    repo: { files: { "file.txt": "one", "docs/meta/a.md": "a\n" } },
    setup: ({ commit }) => {
      commit({ "docs/meta/a.md": "b\n" }, "meta");
      commit({ "file.txt": "two" }, "engine input");
    },
    run: ({ root, clean }) => {
      const rev = (name: string) => clean.git(root, "rev-parse", name).out;
      const [h1, h2, h3] = [rev("main~2"), rev("main~1"), rev("main")];
      const inputs = treeInputsKey(root, h1, PLAN_ONLY_PATHS, clean.gitRaw)!;
      fileSharedRecord(root, ENGINE_DIFF_STORE, inputs, { version: 1, head: h1, clean: true, inputs, kinds: KINDS } satisfies SavedRecords, clean.gitRaw);
      const { git, calls } = logged(clean.gitRaw);
      const line = reuseEngineRecord(root, h2, git);
      const record = JSON.parse(readFileSync(join(root, "tmp/state/engine-diff.json"), "utf8")) as SavedRecords;
      return { h1, h2, inputs, line, calls: calls.splice(0), record, other: reuseEngineRecord(root, h3, git) };
    },
  },
});
