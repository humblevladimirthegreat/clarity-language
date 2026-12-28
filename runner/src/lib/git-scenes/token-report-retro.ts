/** The git scenes of `token-report-retro.ts` (`git-scene.ts`): the `--retro` view, whose cluster growth section lists the commits on any ref. */
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import type { Story, StoryState } from "../backlog.ts";
import { phaseStep } from "../backlog-schemas.ts";
import { forgetStore } from "../backlog-store-for.ts";
import { seedRoot } from "../backlog-store-seed.ts";
import type { MainCheckout } from "../checkouts.ts";
import { defineScenes } from "../git-scene.ts";
import { phaseName, storyId } from "../plan-paths.ts";
import { retroLines } from "../token-report-retro.ts";
import { resolveStory } from "../token-report-story.ts";
import { tempCheckout } from "../temp-checkout.ts";

export const at = (hhmm: string) => `2026-01-01T${hhmm}:00.000Z`;

/** A synthetic main checkout, its seeded store and its projects folder, and how to remove them. */
export type RetroCheckout = { root: MainCheckout; projects: string; remove: () => void };

/**
 * A main checkout whose epic `big.md` has done stories before and after its last retro, one of another epic, one with
 * no epic, and the open stories `current` (of `big.md`) and `alone` (of none); each with one phase session.
 */
export function retroCheckout(): RetroCheckout {
  const root = tempCheckout("retro-root-");
  const projects = mkdtempSync(join(tmpdir(), "retro-projects-"));
  const done = join(root, "docs", "backlog", "done");
  const open = join(root, "docs", "backlog", "stories");
  mkdirSync(done, { recursive: true });
  mkdirSync(open, { recursive: true });
  const state = join(root, "tmp", "state");
  mkdirSync(state, { recursive: true });
  const runs: object[] = [];
  const stories: Story[] = [];
  const states: Record<string, StoryState> = {};
  /**
   * A story with one phase conductor session from `from` to `to`, recording `usd`, and a `retro` entry (skipped with
   * `skipped`): its file, and its record for the store, where its run is read from.
   */
  const story = (dir: string, id: string, epic: string | null, from: string, to: string, usd: number, skipped?: string) => {
    writeFileSync(join(dir, `${id}.md`), `---\n${JSON.stringify({ epic })}\n---\n\nBody.\n`);
    const retro = skipped === undefined ? { step: "retro" as const, points: 1 } : { step: "retro" as const, points: 0, usd: 0, skipped };
    stories.push({ id: storyId(id), status: dir === done ? "done" : "finishing", epic, priority: 1, after: [], related: [], size: null, defer_until: null, body: "Body.\n" });
    states[id] = { phases: ["1", "2"], spent: [{ step: phaseStep(phaseName("1")), points: 1 }, retro], sessions: [`${id}-s`] };
    runs.push({ proposal: `${id}.md`, phase: "1", session: `${id}-s`, start: at(from), end: at(to), exit: 0, cost_usd: usd });
  };
  story(done, "early-skip", "big.md", "08:00", "08:30", 1, "small: $1.00, no incident");
  story(done, "last-retro", "big.md", "09:00", "09:40", 5);
  story(done, "skip-one", "big.md", "10:00", "10:45", 2, "small: $2.00, no incident");
  story(done, "skip-two", "big.md", "11:00", "11:20", 3, "skipRetro on the story");
  story(done, "other-epic", "small.md", "12:00", "12:10", 4, "small: $4.00, no incident");
  story(done, "lone-skip", null, "12:00", "12:10", 4, "small: $4.00, no incident");
  story(open, "current", "big.md", "13:00", "13:30", 6);
  story(open, "alone", null, "13:00", "13:30", 6);
  writeFileSync(join(state, "full-runs.jsonl"), runs.map((r) => JSON.stringify(r)).join("\n") + "\n");
  mkdirSync(join(state, "full-runs"), { recursive: true });
  // The store is seeded, so reading a story's run asks git for no clone's store.
  seedRoot(root, stories, states);
  const remove = () => {
    forgetStore(root);
    rmSync(root, { recursive: true, force: true });
    rmSync(projects, { recursive: true, force: true });
  };
  return { root, projects, remove };
}

export const SCENES = defineScenes("token-report-retro", {
  /** Story `current`'s whole view, with no transcripts, over a main checkout whose repo has no commit. */
  noCommits: {
    repo: {},
    run: ({ root: mainRoot, gitRaw }) => {
      const { root, projects, remove } = retroCheckout();
      try {
        const run = resolveStory(root, "current", projects);
        return retroLines({ run, analyses: [], readings: [], heavyRuns: [], parentWaits: [], sharedRuns: [], fires: [], skipped: [], root, mainRoot, git: gitRaw });
      } finally {
        remove();
      }
    },
  },
});
