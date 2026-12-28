/** The git scenes of `main-commit.ts` (`git-scene.ts`): one commit of given paths on the main checkout. */
import { chmodSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { mainCheckout } from "../checkouts.ts";
import { defineScenes, leaveConflict } from "../git-scene.ts";
import { commitFiles } from "../main-commit.ts";

const noPause = (): void => {};

/** Each path's text in `root`, null when absent. */
const texts = (root: string, paths: string[]): Record<string, string | null> =>
  Object.fromEntries(paths.map((p) => [p, existsSync(join(root, p)) ? readFileSync(join(root, p), "utf8") : null]));

export const SCENES = defineScenes("main-commit", {
  /** Commits `a.md` and a new `dir/new.md` while `b.md` is dirty and `c.md` staged, then reads what the commit holds and what is left. */
  onlyItsPaths: {
    repo: { files: { "a.md": "a.md old\n", "b.md": "b.md old\n", "c.md": "c.md old\n" } },
    setup: ({ git, write }) => {
      write({ "b.md": "b dirty\n", "c.md": "c staged\n" });
      git("add", "c.md");
    },
    run: ({ root, git }) => {
      const result = commitFiles(git, mainCheckout(root), { writes: [{ path: "a.md", text: "a new\n" }, { path: "dir/new.md", text: "fresh\n" }], message: "answer", pause: noPause });
      const read = (...args: string[]) => git(root, ...args).out;
      return { result, head: read("rev-parse", "HEAD"), committed: read("show", "--name-status", "--format=", "HEAD"), a: read("show", "HEAD:a.md"), staged: read("diff", "--cached", "--name-only"), dirty: read("diff", "--name-only") };
    },
  },
  /** Writes `a.md` and deletes `gone.md`. */
  deletes: {
    repo: { files: { "a.md": "a.md old\n", "gone.md": "gone.md old\n" } },
    run: ({ root, git }) => {
      const result = commitFiles(git, mainCheckout(root), { writes: [{ path: "a.md", text: "a new\n" }], deletes: ["gone.md"], message: "drop", pause: noPause });
      return { result, committed: git(root, "show", "--name-status", "--format=", "HEAD").out, files: texts(root, ["a.md", "gone.md"]) };
    },
  },
  /** Another process holds the index until the second wait. */
  busy: {
    repo: { files: { "a.md": "a.md old\n" } },
    setup: ({ root }) => writeFileSync(join(root, ".git/index.lock"), ""),
    run: ({ root, git }) => {
      const pauses: number[] = [];
      const pause = (ms: number): void => {
        if (pauses.push(ms) === 2) rmSync(join(root, ".git/index.lock"), { force: true });
      };
      return { result: commitFiles(git, mainCheckout(root), { writes: [{ path: "a.md", text: "a new\n" }], message: "answer", pause }), pauses };
    },
  },
  /** `gone.md` deleted and `a.md`, in conflict, written over: the index and both files before and after. */
  conflict: {
    repo: { files: { "a.md": "a.md old\n", "gone.md": "gone.md old\n" } },
    setup: (s) => leaveConflict(s, "a.md"),
    run: ({ root, git }) => {
      const state = () => ({ index: git(root, "ls-files", "-s").out, files: texts(root, ["a.md", "gone.md"]) });
      const before = state();
      const result = commitFiles(git, mainCheckout(root), { writes: [{ path: "a.md", text: "a new\n" }], deletes: ["gone.md"], message: "answer", pause: noPause });
      return { result, before, after: state() };
    },
  },
  /**
   * A pre-commit hook refuses the commit of `a.md` (dirty), `c.md` (staged), a new `new.md` and the executable
   * `gone.md` deleted: each path's text and index entry are read before and after.
   */
  refused: {
    repo: { files: { "a.md": "a.md old\n", "c.md": "c.md old\n", "gone.md": "gone.md old\n" } },
    setup: ({ root, git, write }) => {
      chmodSync(join(root, "gone.md"), 0o755);
      git("commit", "-q", "-am", "executable");
      write({ "a.md": "a dirty\n", "c.md": "c staged\n" });
      git("add", "c.md");
      mkdirSync(join(root, ".git/hooks"), { recursive: true });
      writeFileSync(join(root, ".git/hooks/pre-commit"), "#!/bin/sh\necho 'hook refused' >&2\nexit 1\n", { mode: 0o755 });
    },
    run: ({ root, git }) => {
      const paths = ["a.md", "c.md", "gone.md", "new.md"];
      const index = () => git(root, "ls-files", "-s", "--", ...paths).out;
      const before = { index: index(), files: texts(root, paths) };
      const result = commitFiles(git, mainCheckout(root), {
        writes: [{ path: "a.md", text: "a new\n" }, { path: "c.md", text: "c new\n" }, { path: "new.md", text: "fresh\n" }],
        deletes: ["gone.md"],
        message: "answer",
        pause: noPause,
      });
      return { result, before, after: { index: index(), files: texts(root, paths) } };
    },
  },
});
