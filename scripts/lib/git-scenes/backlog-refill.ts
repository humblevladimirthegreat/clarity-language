/**
 * The git scenes of `backlog-refill.ts` (`git-scene.ts`): a refill story written and committed, refused while one is
 * open and for an epic that cannot refill, given `-2` when a done refill has today's id, its commit refused by a
 * hook, and an urgent refill written beside an open full one. The fixture lives here, so the scene's hash covers it; the test imports it from here.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { loadBacklog, type Story, validate } from "../backlog.ts";
import { type StoryFile, storyFileText } from "../backlog-files.ts";
import { writeRefill } from "../backlog-refill.ts";
import { refillFileFront } from "../backlog-standing.ts";
import { forgetStore, storeFor } from "../backlog-store-for.ts";
import { seedRoot } from "../backlog-store-seed.ts";
import { mainCheckout, type MainCheckout } from "../checkouts.ts";
import { defineScenes } from "../git-scene.ts";
import type { GitRun } from "../git-run.ts";
import { DONE_STORIES_DIR, EPICS_DIR, STORIES_DIR, storyId } from "../plan-paths.ts";

export const TODAY = "2026-12-08";
export const AUTHORITY = "**Design authority:** `docs/meta/procedures/backlog.md`";

/** Today's refill id of `opt.md`. */
export const REFILL = `opt-refill-${TODAY}`;

/** Standing epic `opt.md` (no **Source:**), standing epic `fu.md` whose Source has no items, and plain epic `plain.md`. */
const FILES: Record<string, string> = {
  [`${EPICS_DIR}/opt.md`]: `# Opt\n\n**Status:** READY\n**Standing:** stories 3\n\n${AUTHORITY}\n\n## Refill\n\nWrite stories.\n`,
  [`${EPICS_DIR}/fu.md`]: "# Fu\n\n**Status:** READY\n**Standing:** stories 5\n**Source:** `docs/backlog/fu-items.md`\n\n**Design authority:** none\n\n## Refill\n\nGroup items.\n",
  "docs/backlog/fu-items.md": "# Items\n\n## Items\n\nNone yet.\n",
  [`${EPICS_DIR}/plain.md`]: "# Plain\n\n**Status:** READY\n\n**Design authority:** none\n\n## Stories\n",
};

/** A done refill of `opt.md` with today's id. */
const DONE: Story = { ...refillFileFront("opt.md"), status: "done", priority: 1, id: storyId(REFILL), body: `${AUTHORITY}\n` };

/** An open full refill of `fu.md`, which does not refuse an urgent one. */
const FU_FULL: Story = { ...refillFileFront("fu.md"), status: "todo", priority: null, id: storyId("fu-refill-2026-12-07"), body: "A refill.\n" };

/** `fu.md`'s Source with one tagged item and one not. */
const URGENT_ITEMS = "# Items\n\n## Items\n\n- 2026-12-07 (user): **urgent:** a check fails on main. Fix `x.md`.\n- 2026-12-07 (user): fix the dead link in `y.md`.\n";

/** The open full refill's file. */
function fuFullFile(): Record<string, string> {
  const { status: _status, priority: _priority, ...file } = FU_FULL;
  return { [`${STORIES_DIR}/${FU_FULL.id}.md`]: storyFileText({ ...file, done: false } as StoryFile) };
}

/** The done refill's file. */
function doneFile(): Record<string, string> {
  const { status: _status, priority: _priority, ...file } = DONE;
  return { [`${DONE_STORIES_DIR}/${REFILL}.md`]: storyFileText({ ...file, done: true } as StoryFile) };
}

/** `run` with every call's arguments kept, joined by spaces; `take` gives the calls since its last call. */
function logged(run: GitRun): { git: GitRun; take: () => string[] } {
  let calls: string[] = [];
  return {
    git: (cwd, ...args) => (calls.push(args.join(" ")), run(cwd, ...args)),
    take: () => {
      const taken = calls;
      calls = [];
      return taken;
    },
  };
}

/** `build`'s result on the checkout `root`, its stories folder made and its store seeded with `stories`; the store forgotten after. */
function withStore<T>(root: string, stories: Story[], build: (at: MainCheckout) => T): T {
  const at = mainCheckout(root);
  mkdirSync(join(root, STORIES_DIR), { recursive: true });
  seedRoot(at, stories);
  try {
    return build(at);
  } finally {
    forgetStore(at);
  }
}

export const SCENES = defineScenes("backlog-refill", {
  /**
   * Writes `opt.md`'s refill for the runner UI, then reads the story, its file, the store and the backlog's checks;
   * then a second refill of `opt.md`, and one of `fu.md` and of `plain.md`, each refused.
   */
  writes: {
    repo: { files: FILES },
    run: ({ root, git }) =>
      withStore(root, [], (at) => {
        const { git: run, take } = logged(git);
        const result = writeRefill(at, "opt.md", { today: TODAY, via: "runner UI", git: run });
        const calls = take();
        const backlog = loadBacklog(at, new Date());
        const { status, priority, epic, standing, kind, cloud, body } = backlog.stories.find((s) => s.id === REFILL)!;
        const story = { status, priority, epic, standing, kind, cloud, body };
        const text = readFileSync(join(root, STORIES_DIR, `${REFILL}.md`), "utf8");
        const stored = storeFor(at).story(storyId(REFILL));
        const problems = validate(backlog);
        const refused = ["opt", "fu", "plain"].map((epic) => writeRefill(at, epic, { today: TODAY, git: run }));
        return { result, calls, story, text, stored, problems, refused, refusedCalls: take() };
      }),
  },
  /** A done refill of `opt.md` already has today's id. */
  second: {
    repo: { files: { ...FILES, ...doneFile() } },
    run: ({ root, git }) =>
      withStore(root, [DONE], (at) => {
        const { git: run, take } = logged(git);
        return { result: writeRefill(at, "opt", { today: TODAY, git: run }), calls: take() };
      }),
  },
  /** An urgent refill of `fu.md` beside its open full refill; then a second urgent one, and one of `opt.md` (no Source), each refused. */
  urgent: {
    repo: { files: { ...FILES, "docs/backlog/fu-items.md": URGENT_ITEMS, ...fuFullFile() } },
    run: ({ root, git }) =>
      withStore(root, [FU_FULL], (at) => {
        const { git: run, take } = logged(git);
        const result = writeRefill(at, "fu.md", { today: TODAY, scope: "urgent", git: run });
        const calls = take();
        const story = loadBacklog(at, new Date()).stories.find((s) => s.id === `fu-urgent-refill-${TODAY}`);
        const refused = ["fu", "opt"].map((epic) => writeRefill(at, epic, { today: TODAY, scope: "urgent", git: run }));
        return { result, calls, scope: story?.scope ?? null, body: story?.body ?? null, refused, refusedCalls: take() };
      }),
  },
  /** A pre-commit hook refuses the refill's commit. */
  refused: {
    repo: { files: FILES },
    setup: ({ root }) => {
      mkdirSync(join(root, ".git/hooks"), { recursive: true });
      writeFileSync(join(root, ".git/hooks/pre-commit"), "#!/bin/sh\necho refused >&2\nexit 1\n", { mode: 0o755 });
    },
    run: ({ root, git }) =>
      withStore(root, [], (at) => {
        const { git: run, take } = logged(git);
        const result = writeRefill(at, "opt", { today: TODAY, git: run });
        return { result, left: existsSync(join(root, STORIES_DIR, `${REFILL}.md`)), calls: take(), staged: git(root, "diff", "--cached", "--name-only").out };
      }),
  },
});
