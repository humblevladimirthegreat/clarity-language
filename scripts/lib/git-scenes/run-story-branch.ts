/**
 * The git scenes of `run-story-branch.ts` (`git-scene.ts`): `run/s` pushed twice from a clone with a dirty checkout,
 * a stale push origin refuses and a base git does not know, the branch's files read back, missing or unreadable, and
 * a throwaway worktree git cannot remove, then cannot prune either.
 */
import { appendFileSync, existsSync, rmSync } from "node:fs";
import { join } from "node:path";

import { defineScenes, must, type SceneContext, type Vary } from "../git-scene.ts";
import type { GitRun } from "../git-run.ts";
import { pushBranchFiles, readBranchFile } from "../run-story-branch.ts";

export const RECORD = "docs/plans/run-state/s/record.json";
export const LOG = "docs/plans/run-state/s/cloud.log";
export const RECORD_TEXT = '{\n  "a": 1\n}\n';

/** The throwaway worktree's folder, which `mkdtemp` names with six random characters. */
const THROWAWAY: Vary = { pattern: /(run-branch-[a-z0-9-]+?-)[A-Za-z0-9]{6}\b/g, as: "$1<random>", why: "mkdtemp names the throwaway worktree's folder at random" };

/** A runner that keeps each call as `<where>: <arguments>`, the checkout as `root` and the throwaway worktree as `<tree>`. */
type Logged = { git: GitRun; calls: string[]; trees: string[] };

/** `run` logged; `after` runs once each call is answered, given its arguments and the throwaway worktree. */
function logged(c: SceneContext, run: GitRun, after?: (args: string[], tree: string | undefined) => void): Logged {
  const calls: string[] = [];
  const trees: string[] = [];
  const git: GitRun = (cwd, ...args) => {
    if (args[0] === "worktree" && args[1] === "add") trees.push(args.at(-2)!);
    const tree = trees.at(-1);
    const where = cwd === c.root ? "root" : cwd === tree ? "<tree>" : cwd;
    calls.push(`${where}: ${args.map((a) => (a === tree ? "<tree>" : a)).join(" ")}`);
    const r = run(cwd, ...args);
    after?.(args, tree);
    return r;
  };
  return { git, calls, trees };
}

/** Removes each throwaway worktree folder: git did when recording, and a replay only made them. */
function tidy(trees: string[]): void {
  for (const tree of trees) rmSync(tree, { recursive: true, force: true });
}

export const SCENES = defineScenes("run-story-branch", {
  /**
   * `main` holds `a.txt` and a submodule entry whose commit is nowhere; the checkout has `a.txt` edited and an untracked
   * file. `run/s` is pushed from `main`, read back, pushed again on `origin/run/s` (an absolute path and a new folder),
   * then pushed stale from `main`, and from a base git does not know. Then reads: the record, a file the tip lacks, one
   * only on disk, the submodule entry, a branch origin lacks, and, origin gone, the record again.
   */
  pushes: {
    repo: { files: { "a.txt": "a\n" } },
    origin: true,
    vary: [THROWAWAY],
    setup: ({ git, write }) => {
      // A gitlink to a commit no repo holds, so `git show` of it fails as neither a missing branch nor a missing file.
      git("update-index", "--add", "--cacheinfo", `160000,${"1".repeat(40)},sub`);
      git("commit", "-q", "-m", "a submodule");
      git("push", "-q", "origin", "main");
      write({ "a.txt": "a, changed\n", "untracked.txt": "u\n" });
    },
    run: (c) => {
      const { root } = c;
      const origin = c.origin!;
      const { git, calls, trees } = logged(c, c.git);
      const raw = logged(c, c.gitRaw);
      const read = (at: string, ...args: string[]) => c.git(at, ...args).out;
      const status = () => read(root, "status", "--porcelain=v2", "--branch");
      const before = status();
      const first = pushBranchFiles(git, root, { id: "s", base: "main", files: [{ path: RECORD, text: RECORD_TEXT }], message: "s: the record" });
      const firstCalls = calls.splice(0);
      const readFirst = readBranchFile(raw.git, root, "s", RECORD);
      const readCalls = raw.calls.splice(0);
      const files = [{ path: join(root, RECORD), text: "two\n" }, { path: "ignored/x.txt", text: "x\n" }];
      const second = pushBranchFiles(git, root, { id: "s", base: "origin/run/s", files, message: "second" });
      const secondCalls = calls.splice(0);
      const branch = {
        main: read(root, "rev-parse", "main"),
        parents: read(origin, "log", "--format=%H", "run/s"),
        files: read(origin, "ls-tree", "-r", "--name-only", "run/s"),
        record: read(origin, "show", `run/s:${RECORD}`),
        x: read(origin, "show", "run/s:ignored/x.txt"),
      };
      const after = { status: status(), worktrees: read(root, "worktree", "list", "--porcelain").split("\n\n").length };
      const stale = pushBranchFiles(git, root, { id: "s", base: "main", files: [{ path: RECORD, text: "stale\n" }], message: "stale" });
      const staleCalls = calls.splice(0);
      const unknown = pushBranchFiles(git, root, { id: "s", base: "origin/run/none", files: [{ path: RECORD, text: "x\n" }], message: "m" });
      const unknownCalls = calls.splice(0);
      const reads = {
        record: readBranchFile(raw.git, root, "s", RECORD),
        log: readBranchFile(raw.git, root, "s", LOG),
        untracked: readBranchFile(raw.git, root, "s", "untracked.txt"),
        sub: readBranchFile(raw.git, root, "s", "sub"),
        noBranch: readBranchFile(raw.git, root, "none", RECORD),
      };
      read(root, "remote", "set-url", "origin", join(root, "gone"));
      const offline = readBranchFile(raw.git, root, "s", RECORD);
      tidy(trees);
      return { before, first, firstCalls, readFirst, readCalls, second, secondCalls, branch, after, stale, staleCalls, unknown, unknownCalls, reads, offline };
    },
  },
  /**
   * A push whose throwaway worktree is locked once added, so `worktree remove --force` fails and a second `--force`
   * drops its record; then one after which the repo's config is broken, so neither can run.
   */
  untidy: {
    repo: { files: { "a.txt": "a\n" } },
    origin: true,
    vary: [THROWAWAY],
    run: (c) => {
      const { root } = c;
      const file = { path: RECORD, text: "two\n" };
      const locked = logged(c, c.git, (args, tree) => {
        if (args[0] === "worktree" && args[1] === "add") must(c.git(root, "worktree", "lock", tree!));
      });
      const noRemove = pushBranchFiles(locked.git, root, { id: "s", base: "main", files: [file], message: "m" });
      const noRemoveLeft = existsSync(locked.trees[0]!);
      const broken = logged(c, c.git, (args) => {
        if (args[0] === "push") appendFileSync(join(root, ".git/config"), "[broken\n");
      });
      const neither = pushBranchFiles(broken.git, root, { id: "t", base: "main", files: [file], message: "m" });
      const neitherLeft = existsSync(broken.trees[0]!);
      tidy([...locked.trees, ...broken.trees]);
      return { noRemove, noRemoveCalls: locked.calls.slice(-2), noRemoveLeft, neither, neitherTree: broken.trees[0]!, neitherCalls: broken.calls.slice(-2), neitherLeft };
    },
  },
});
