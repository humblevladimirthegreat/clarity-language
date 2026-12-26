/**
 * The git scenes of `npm run full-check` (`git-scene.ts`): a checkout's code against the commit of `main` it stands on
 * (`full-check-passes.ts`), and the commits of `main` a search goes over (`full-check-blame.ts`).
 */
import { commitLine, mergesSince } from "../full-check-blame.ts";
import { PASSES_REL, treeCode } from "../full-check-passes.ts";
import { defineScenes, must } from "../git-scene.ts";

const REPO = { files: { "src/a.ts": "a\n", "docs/backlog/x.md": "x\n", [PASSES_REL]: "{}\n" }, message: "start" };

export const SCENES = defineScenes("full-check", {
  /** A run branch that wrote stories and a handoff, edited the passes, and holds a story not committed: `main`'s code still. */
  plansOnly: {
    repo: REPO,
    setup: ({ git, commit, write }) => {
      git("checkout", "-b", "run/s");
      commit({ "docs/backlog/y.md": "y\n", "docs/plans/active/s.md": "s\n" }, "s: stories");
      write({ "docs/backlog/z.md": "z\n", [PASSES_REL]: "{ }\n" });
    },
    run: ({ root, gitRaw }) => ({ code: treeCode(root, gitRaw), fork: must(gitRaw(root, "rev-parse", "main")).trim() }),
  },
  /** A branch with one code file committed, one edited and one untracked, while `main` went on after it forked. */
  codeChanged: {
    repo: REPO,
    setup: ({ git, commit, write }) => {
      git("checkout", "-b", "run/s");
      commit({ "src/b.ts": "b\n" }, "s: code");
      git("checkout", "main");
      commit({ "src/c.ts": "c\n" }, "main: other");
      git("checkout", "run/s");
      write({ "src/a.ts": "edited\n", "src/d.ts": "d\n" });
    },
    run: ({ root, gitRaw }) => ({ code: treeCode(root, gitRaw), fork: must(gitRaw(root, "merge-base", "main", "run/s")).trim() }),
  },
  /** `main` after a pass: the merge of a branch of two commits, then a commit of its own. */
  merges: {
    repo: REPO,
    setup: ({ git, commit }) => {
      git("checkout", "-b", "run/s");
      commit({ "src/b.ts": "b\n" }, "s: one");
      commit({ "src/b.ts": "bb\n" }, "s: two");
      git("checkout", "main");
      git("merge", "--no-ff", "-m", "s: merge run/s", "run/s");
      commit({ "src/c.ts": "c\n" }, "main: direct");
    },
    run: ({ root, gitRaw }) => {
      const at = (ref: string) => must(gitRaw(root, "rev-parse", ref)).trim();
      const since = mergesSince(root, at("main~2"), at("main"), gitRaw)!;
      return {
        subjects: since.map((commit) => commitLine(root, commit, gitRaw).replace(/^\S+ /, "")),
        elsewhere: mergesSince(root, at("main"), at("run/s"), gitRaw),
      };
    },
  },
});
