/**
 * The git scenes of `git-line-stats.ts` (`git-scene.ts`): the lines committed since a session's start head, by kind,
 * with a moved block, HEAD outside git, and what a merge commit changed on `main`.
 */
import { defineScenes } from "../git-scene.ts";
import { gitHead, lineKinds, mergeChanges, sessionLineStats } from "../git-line-stats.ts";

const BLOCK = Array.from({ length: 20 }, (_, i) => `  const value${i} = computeSomething(${i}, "moved block line");`);
const lines = (...l: string[]) => [...l, ""].join("\n");
const X_START = Array.from({ length: 12 }, (_, i) => `line ${i + 1}`);

export const SCENES = defineScenes("git-line-stats", {
  /**
   * The start commit, then one that moves a 20-line block from `src/a.ts` to `src/b.ts` and adds 3 lines there,
   * replaces lines 3-5 of `x.md` with 5 (one of them looks like a `---` header), deletes its line 10 and adds one at
   * its end, adds a line to `notes.md`, and changes `pic.png`, binary by `.gitattributes`. `src/b.ts` is then edited
   * and not committed.
   */
  session: {
    repo: {
      files: {
        ".gitattributes": "*.png binary\n",
        "src/a.ts": lines("export function a() {", ...BLOCK, "}"),
        "src/b.ts": lines("export function b() {", "}"),
        "x.md": lines(...X_START),
        "notes.md": "n\n",
        "pic.png": "one\n",
      },
      message: "start",
    },
    setup: ({ commit, write }) => {
      commit(
        {
          "src/a.ts": lines("export function a() {", "}"),
          "src/b.ts": lines("export function b() {", ...BLOCK, "  return 1;", "}", "export const c = 2;", "export const d = 3;"),
          "x.md": lines("line 1", "line 2", "--- a removed-looking added line", "b", "c", "d", "e", ...X_START.slice(5, 9), ...X_START.slice(10), "new"),
          "notes.md": "n\nm\n",
          "pic.png": "two\n",
        },
        "move",
      );
      write({ "src/b.ts": "uncommitted\n" });
    },
    run: ({ root, git, gitRaw }) => {
      const start = git(root, "rev-parse", "HEAD~1").out;
      return {
        start,
        head: gitHead(root, git),
        stats: sessionLineStats(root, start, git),
        noStart: sessionLineStats(root, null, git),
        badStart: sessionLineStats(root, "nosuch", git),
        kinds: lineKinds(root, start, "HEAD", gitRaw),
        badEnd: lineKinds(root, start, "nosuch", gitRaw),
      };
    },
  },
  /**
   * A run branch with two commits (a code line replaced and one added, a test file of two lines), rebased onto a
   * `main` that gained a meta page's two lines after it forked, then merged with `--no-ff` as the runner merges.
   */
  merge: {
    repo: { files: { "src/a.ts": lines("a1", "a2", "a3"), "docs/meta/x.md": lines("x1") }, message: "start" },
    setup: ({ git, commit }) => {
      git("checkout", "-b", "run/s");
      commit({ "src/a.ts": lines("a1", "A2", "a3", "a4") }, "s: one");
      commit({ "src/a.test.ts": lines("t1", "t2") }, "s: two");
      git("checkout", "main");
      commit({ "docs/meta/x.md": lines("x1", "x2", "x3") }, "main: other");
      git("checkout", "run/s");
      git("rebase", "main");
      git("checkout", "main");
      git("merge", "--no-ff", "-m", "s: merge run/s", "run/s");
    },
    run: ({ root, git, gitRaw }) => ({
      merged: mergeChanges(root, git(root, "rev-parse", "main").out, gitRaw),
      noMerge: mergeChanges(root, "main^1", gitRaw),
      noCommit: mergeChanges(root, "nosuch", gitRaw),
    }),
  },
  /** A folder that is no repo: no HEAD, and no stats. */
  noRepo: { repo: null, run: ({ root, git }) => ({ head: gitHead(root, git), stats: sessionLineStats(root, null, git) }) },
});
