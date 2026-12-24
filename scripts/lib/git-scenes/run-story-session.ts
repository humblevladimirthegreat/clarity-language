/**
 * The git scenes of `run-story-session.ts` (`git-scene.ts`), and the fixtures its test shares: `--footprint` reading
 * one story's handoff from its run worktree and another's from `origin/run/<id>`, its local branch gone.
 */
import { mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import type { Story, StoryState } from "../backlog.ts";
import { type StoryFile, storyFileText } from "../backlog-files.ts";
import { forgetStore } from "../backlog-store-for.ts";
import { seedRoot } from "../backlog-store-seed.ts";
import { mainCheckout, type MainCheckout } from "../checkouts.ts";
import { defineScenes, type SceneSetup } from "../git-scene.ts";
import type { GitRun } from "../git-run.ts";
import { DONE_STORIES_DIR, EPICS_DIR, STORIES_DIR, storyId } from "../plan-paths.ts";
import { worktreePath } from "../run-queue-procs.ts";
import { readRunWork, removeRun, sessionBuild, type SessionBuildArgs, type SessionBuildDeps } from "../run-story-session.ts";

export type StorySpec = Partial<Omit<Story, "id" | "body">> & { body?: string };

/** A story of epic `e.md`, ready (todo, priority 1). */
export function inEpic(id: string, spec: StorySpec = {}): Story {
  const { body, ...front } = spec;
  return { status: "todo", epic: "e.md", priority: 1, after: [], related: [], size: 1, defer_until: null, ...front, id: storyId(id), body: body ?? "The part.\n\n## Definition of Done\n\n- The part is done.\n" } as Story;
}

export const lone = (id: string, spec: StorySpec = {}): Story => inEpic(id, { epic: null, body: "The spec.\n\n**Design authority:** *none*.\n\n## Definition of Done\n\n- The spec holds.\n", ...spec });

/** Writes epic `e.md`, ready, in `root`. */
export function putEpic(root: MainCheckout): void {
  mkdirSync(join(root, EPICS_DIR), { recursive: true });
  writeFileSync(join(root, EPICS_DIR, "e.md"), "# e.md\n\n**Status:** READY\n\n## Problem\n");
}

/** Writes each story's file and seeds the store of `root` with a record per story, in its state of `states` (else one phase). */
export function put(root: MainCheckout, list: Story[], states: Record<string, StoryState> = {}): void {
  for (const story of list) {
    const done = story.status === "done";
    const dir = join(root, done ? DONE_STORIES_DIR : STORIES_DIR);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, `${story.id}.md`), storyFileText({ ...story, done } as unknown as StoryFile));
  }
  const fill = (s: Story): StoryState => states[s.id] ?? (s.status === "running" ? { phases: ["1"], phase: "1" } : {});
  seedRoot(root, list, Object.fromEntries(list.map((s) => [s.id, fill(s)])), Object.fromEntries(readdirSync(join(root, EPICS_DIR)).map((n) => [n, 1])));
}

export type World = { deps: SessionBuildDeps; lines: string[]; made: string[]; costs: string[]; removed: string[] };

/** A git these claims never run: a launch check or a footprint that asked git would fail the test, naming the call. */
export const noGit: GitRun = (_cwd, ...args) => {
  throw new Error(`git ${args.join(" ")} ran`);
};

/**
 * Fakes: no git, a worktree made by making its folder, packages in step, no doctor line, a reading of 40, session `s1`,
 * a build with a commit and its handoff, and a removal that only records the story.
 */
export function fakes(root: MainCheckout, over: Partial<SessionBuildDeps> = {}): World {
  const lines: string[] = [];
  const made: string[] = [];
  const costs: string[] = [];
  const removed: string[] = [];
  const deps: SessionBuildDeps = {
    git: noGit,
    makeWorktree: (id) => {
      made.push(id);
      mkdirSync(worktreePath(id, root), { recursive: true });
      writeFileSync(join(worktreePath(id, root), ".git"), "gitdir: elsewhere\n");
      return { ok: true, out: "" };
    },
    sync: async () => null,
    doctor: () => [],
    reading: () => ({ used: 40, resets_at: null }),
    session: () => "s1",
    cost: (id) => void costs.push(id),
    runWork: () => ({ commits: ["work"], uncommitted: [], handoff: true }),
    removeRun: (id) => (removed.push(id), null),
    now: () => new Date("2026-12-11T12:00:00Z"),
    log: (line) => void lines.push(line),
    claimRead: { projects: join(root, "no-projects") },
    ...over,
  };
  return { deps, lines, made, costs, removed };
}

export const args = (id: string, spec: Partial<SessionBuildArgs> = {}): SessionBuildArgs => ({ mode: "session", id, action: "claim", force: null, paths: [], ...spec });

/** The handoff of `p`, on `origin/run/p` only. */
const P_HANDOFF = "# p\n\n## Work map\n\n- `scripts/w.ts`\n";

/** Builds the release scenes' runs: the commits first, since `commit` adds everything and would take in a worktree's folder. */
function releaseBuilds({ git, commit, write }: SceneSetup): void {
  git("checkout", "-q", "-b", "run/r");
  commit({ "s.md": "pruned\n" }, "r: refill source pruned of 1 quoted item(s)");
  git("checkout", "-q", "-b", "run/h", "main");
  commit({ "docs/plans/active/h.md": "# h\n" }, "h: the handoff");
  git("checkout", "-q", "main");
  for (const id of ["e", "d"]) git("worktree", "add", "-q", "-b", `run/${id}`, `.claude/worktrees/${id}`);
  write({ ".claude/worktrees/d/a.txt": "edited\n", ".claude/worktrees/d/x.txt": "x\n" });
}

export const SCENES = defineScenes("run-story-session", {
  /**
   * Story `a` beside `o` and `p`, both under way: `o`'s handoff is in its run worktree, `p`'s on `origin/run/p` alone,
   * since its local branch was deleted after the push. `--footprint` runs twice: paths that overlap both, then one
   * that overlaps neither.
   */
  footprint: {
    repo: { files: { "a.txt": "a\n" } },
    origin: true,
    ignore: [{ path: "tmp", why: "the backlog store the run seeds: SQLite files, whose bytes differ from run to run" }],
    setup: ({ git, commit }) => {
      git("checkout", "-q", "-b", "run/p");
      commit({ "docs/plans/active/p.md": P_HANDOFF }, "p: handoff");
      git("push", "-q", "origin", "run/p");
      git("checkout", "-q", "main");
      git("branch", "-q", "-D", "run/p");
    },
    run: async (c) => {
      const root = mainCheckout(c.root);
      const calls: string[] = [];
      const git: GitRun = (cwd, ...a) => (calls.push(a.join(" ")), c.git(cwd, ...a));
      try {
        putEpic(root);
        put(root, [lone("a"), lone("o", { status: "running" }), lone("p", { status: "running" })]);
        const handoff = join(worktreePath("o", root), "docs", "plans", "active", "o.md");
        mkdirSync(join(handoff, ".."), { recursive: true });
        writeFileSync(handoff, "# o\n\n## Work map\n\n- `scripts/x.ts`\n\n## Clusters left\n\n1. `docs/meta/y.md`\n");
        const w = fakes(root, { git });
        const codes = [
          await sessionBuild(root, args("a", { action: "footprint", paths: ["scripts/x.ts", "scripts/w.ts", "scripts/z.ts"] }), w.deps),
          await sessionBuild(root, args("a", { action: "footprint", paths: ["scripts/z.ts"] }), w.deps),
        ];
        return { codes, lines: w.lines, calls };
      } finally {
        forgetStore(root);
      }
    },
  },
  /**
   * What a release reads of five builds: `e` an empty branch with a clean worktree, `d` an empty one whose worktree
   * has an edit nobody staged, then an untracked file, `r` a refill's take-up commit alone, `h` a commit and its handoff, and `n` no branch and no
   * worktree.
   */
  releaseWork: {
    repo: { files: { "a.txt": "a\n" } },
    setup: releaseBuilds,
    run: (c) => {
      const root = mainCheckout(c.root);
      return Object.fromEntries(["e", "d", "r", "h", "n"].map((id) => [id, readRunWork(root, id, c.git)]));
    },
  },
  /** The removal of the two builds with no work, `e` with its worktree and `r` with none, and the branches left. */
  releaseRemove: {
    repo: { files: { "a.txt": "a\n" } },
    ignore: [{ path: ".claude", why: "the run worktrees, which git removes when recording and replay neither makes nor removes" }],
    setup: releaseBuilds,
    run: (c) => {
      const root = mainCheckout(c.root);
      const removed = ["e", "r"].map((id) => removeRun(root, id, c.git));
      return { removed, left: c.git(root, "branch", "--format=%(refname:short)").out.split("\n").filter(Boolean) };
    },
  },
});
