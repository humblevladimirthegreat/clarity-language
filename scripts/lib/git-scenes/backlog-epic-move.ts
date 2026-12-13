/**
 * The git scenes of `backlog-epic-move.ts` (`git-scene.ts`): the old layout, epics in `epics/ready/` and
 * `epics/refining/`, committed on `main`, moved into the one folder; an epic whose keyword disagrees with its folder;
 * and the move refused on a dirty epic and off `main`. The fixture lives here, so the scene's hash covers it; the test
 * imports it from here.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { explainNext, loadBacklog, next, type Story } from "../backlog.ts";
import { moveEpics } from "../backlog-epic-move.ts";
import { storyFileText, type StoryFile } from "../backlog-files.ts";
import { forgetStore } from "../backlog-store-for.ts";
import { seedRoot } from "../backlog-store-seed.ts";
import { type Checkout, mainCheckout } from "../checkouts.ts";
import { defineScenes, must } from "../git-scene.ts";
import type { GitRun } from "../git-run.ts";
import { STORIES_DIR, storyId } from "../plan-paths.ts";

export const READY = "docs/backlog/epics/ready";
export const REFINING = "docs/backlog/epics/refining";
export const ONE = "docs/backlog/epics";

export const alpha = "# Alpha\n\n**Status:** READY, 2026-12-01. No decision open.\n\nThe design.\n";
export const beta = "# Beta\n\n**Status:** REFINING, 2026-12-01. One decision open.\n\nThe design.\n";
export const gamma = "# Gamma\n\n**Status:** READY, 2026-12-02.\n\nThe design.\n";

const story = (id: string, epic: string, priority: number): Story => ({
  status: "todo",
  epic,
  priority,
  after: [],
  related: [],
  size: 1,
  defer_until: null,
  id: storyId(id),
  body: "The part.\n\n## Definition of Done\n\n- The part is done.\n",
});

/** The fixture's stories, one in each epic. */
export const stories = (): Story[] => [story("a1", "alpha.md", 2), story("b1", "beta.md", 1), story("g1", "gamma.md", 3)];

/** The fixture's epics' priorities, by file. */
export const EPIC_PRIORITIES = { "alpha.md": 2, "beta.md": 1, "gamma.md": 3 };

/** The fixture's files, by path: its stories, and each epic in the folder `folder` gives it, with `beta`'s text `betaText`. */
export function layout(folder: (status: "READY" | "REFINING") => string, betaText = beta): Record<string, string> {
  const files: Record<string, string> = {
    [`${folder("READY")}/alpha.md`]: alpha,
    [`${folder("READY")}/gamma.md`]: gamma,
    [`${folder("REFINING")}/beta.md`]: betaText,
  };
  for (const { status: _status, priority: _priority, ...front } of stories()) files[`${STORIES_DIR}/${front.id}.md`] = storyFileText({ ...front, done: false } as StoryFile);
  return files;
}

/** The old layout: each epic in the folder of its keyword. */
const old = (status: "READY" | "REFINING"): string => (status === "READY" ? READY : REFINING);

/** What `next --explain` prints for the backlog at `at`, its store seeded for the reading and forgotten after. */
export function explain(at: Checkout): string {
  seedRoot(at, stories(), {}, EPIC_PRIORITIES);
  try {
    return explainNext(next(loadBacklog(at, new Date())));
  } finally {
    forgetStore(at);
  }
}

/** `run` with every call's arguments kept, joined by spaces, and the commits among them. */
function logged(run: GitRun): { git: GitRun; commits: () => string[] } {
  const calls: string[] = [];
  return { git: (cwd, ...args) => (calls.push(args.join(" ")), run(cwd, ...args)), commits: () => calls.filter((c) => c.startsWith("commit ")) };
}

/** The error `act` throws, as its message; null when it throws none. */
function thrown(act: () => unknown): string | null {
  try {
    act();
    return null;
  } catch (e) { // fallback: the error is what the scene reports
    return (e as Error).message;
  }
}

const exists = (root: string, path: string): boolean => existsSync(join(root, path));

export const SCENES = defineScenes("backlog-epic-move", {
  /**
   * Moves the old layout's epics, then reads the commits on `main`, the move's renames, the moved texts, whether the
   * old folders are left and what `git status` holds, and `next --explain`; then moves again, and reads the commits.
   */
  moves: {
    repo: { files: { ...layout(old), ".gitignore": "tmp/\n" }, message: "the old layout" },
    run: ({ root, git }) => {
      const at = mainCheckout(root);
      const read = (...args: string[]): string => git(root, ...args).out;
      const commits = (): string[] => read("log", "--format=%H %s").split("\n");
      const base = read("rev-parse", "HEAD");
      const moved = moveEpics(git, at);
      const after = {
        commits: commits(),
        renames: read("diff", "--name-status", "-M", "HEAD~1", "HEAD").split("\n").sort(),
        texts: [readFileSync(join(root, ONE, "alpha.md"), "utf8"), readFileSync(join(root, ONE, "beta.md"), "utf8")],
        oldLeft: exists(root, READY) || exists(root, REFINING),
        status: read("status", "--porcelain"),
        explain: explain(at),
      };
      const again = moveEpics(git, at);
      return { base, moved, after, again, commitsAfterAgain: commits().length };
    },
  },
  /** `beta`, in the refining folder, says READY: the move sets REFINING in the same commit. */
  keyword: {
    repo: { files: layout(old, beta.replace("REFINING", "READY")) },
    run: ({ root, git }) => {
      const { git: run, commits } = logged(git);
      moveEpics(run, mainCheckout(root));
      return { beta: readFileSync(join(root, ONE, "beta.md"), "utf8"), commits: commits() };
    },
  },
  /** `alpha` has a change git has not committed; then, on branch `run/x`, the move is off `main`. */
  refused: {
    repo: { files: layout(old) },
    setup: ({ write }) => write({ [`${READY}/alpha.md`]: `${alpha}More.\n` }),
    run: ({ root, git }) => {
      const { git: run, commits } = logged(git);
      const dirty = thrown(() => moveEpics(run, mainCheckout(root)));
      const leftAlone = exists(root, `${READY}/gamma.md`) && !exists(root, `${ONE}/gamma.md`);
      must(git(root, "checkout", "-q", "-b", "run/x"));
      const offMain = thrown(() => moveEpics(run, mainCheckout(root)));
      return { dirty, leftAlone, offMain, stillOld: exists(root, `${READY}/alpha.md`), commits: commits() };
    },
  },
});
