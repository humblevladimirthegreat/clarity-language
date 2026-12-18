/**
 * The git scenes of `backlog-resize.ts` (`git-scene.ts`): a story resized on `main` after a finished story, with the
 * doctor reading a file that differs from its last resize; each refusal; and a story resized from its own run, on its
 * run branch. The fixture lives here, so the scene's hash covers it; the test imports it from here.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import type { Story, StoryState } from "../backlog.ts";
import { doctor } from "../backlog-doctor.ts";
import { resize, type ResizeRequest } from "../backlog-resize.ts";
import { forgetStore, storeFor } from "../backlog-store-for.ts";
import { seedRoot } from "../backlog-store-seed.ts";
import { mainCheckout, type MainCheckout } from "../checkouts.ts";
import { defineScenes } from "../git-scene.ts";
import type { GitRun } from "../git-run.ts";
import { DONE_STORIES_DIR, runBranch, STORIES_DIR, storyId } from "../plan-paths.ts";

export const ID = storyId("2026-12-01-grow");
export const BUSY = storyId("2026-12-01-busy");
export const RAN = storyId("2026-12-01-ran");
export const NEW = storyId("2026-12-01-new");
export const STORY_REL = `${STORIES_DIR}/${ID}.md`;
export const NOW = new Date("2026-12-10T09:00:00.000Z");

/** A story file in the shape `storyFileText` writes, of size `size`. */
export const fileText = (size: number | null): string =>
  `---\n{\n  "epic": null,\n  "after": [],\n  "related": [],\n  "effort": "high",\n  "size": ${size},\n  "defer_until": null,\n  "areas": [\n    "tooling"\n  ]\n}\n---\nThe part.\n`;

/** The stories' files, committed: the one to resize, one under way, and one done that ran 3 phases on size 1. */
const FILES = { [STORY_REL]: fileText(2), [`${STORIES_DIR}/${BUSY}.md`]: fileText(2), [`${DONE_STORIES_DIR}/${RAN}.md`]: fileText(1) };

const story = (id: string, status: Story["status"]): Story => ({ status, epic: null, priority: 1, after: [], related: [], size: 2, defer_until: null, id: storyId(id), body: "The part.\n" });
const STARTED: StoryState = { phases: ["1"], phase: "1" };

/** What a run reads back: `resize`'s results, the commits made, the file and the store after. */
type Probe = {
  /** `resize` as an agent, its git logged. */
  resize: (req: Partial<ResizeRequest> & { id: string }) => ReturnType<typeof resize>;
  /** The commit subjects since the scene began, newest first. */
  subjects: () => string[];
  /** The story's record's size changes. */
  sizes: (id: string) => unknown;
  text: (rel: string) => string;
  at: MainCheckout;
};

/** `build`'s result in the checkout `root`, its store seeded with `ID` todo, `BUSY` running and `RAN` done; the store forgotten after. */
function seeded<T>(root: string, git: GitRun, ownStatus: Story["status"], build: (p: Probe) => T): T {
  const at = mainCheckout(root);
  seedRoot(at, [story(ID, ownStatus), story(BUSY, "running"), story(RAN, "done")], { [BUSY]: STARTED, [RAN]: { phases: ["1", "2", "3"], finished: ["1", "2", "3"] }, ...(ownStatus === "running" ? { [ID]: STARTED } : {}) });
  try {
    return build({
      resize: (req) => resize(at, { size: 4, reason: "the map", after: null, ...req }, "agent", { git, now: () => NOW, pause: () => {} }),
      subjects: () => git(root, "log", "--format=%s").out.trim().split("\n"),
      sizes: (id) => storeFor(at).story(storyId(id))?.sizes,
      text: (rel) => readFileSync(join(root, rel), "utf8"),
      at,
    });
  } finally {
    forgetStore(at);
  }
}

export const SCENES = defineScenes("backlog-resize", {
  /** `ID` resized to 4 after `RAN`; then its file set to 5 by hand, and the doctor's size lines read. */
  onMain: {
    repo: { files: FILES },
    run: ({ root, git }) =>
      seeded(root, git, "todo", (p) => {
        const result = p.resize({ id: ID, after: RAN });
        const after = { text: p.text(STORY_REL), subjects: p.subjects(), sizes: p.sizes(ID), branch: git(root, "branch", "--show-current").out.trim() };
        const files = git(root, "show", "--name-only", "--format=", "HEAD").out.trim();
        writeFileSync(join(root, STORY_REL), fileText(5));
        const doctorLines = doctor(p.at, { git }).filter((l) => l.check === "size");
        return { result, after, files, doctorLines };
      }),
  },
  /** Each refusal: a story under way, a size below 1, an empty reason, a story whose file main lacks, and the size it has. */
  refused: {
    repo: { files: FILES },
    run: ({ root, git }) =>
      seeded(root, git, "todo", (p) => {
        writeFileSync(join(root, STORIES_DIR, `${NEW}.md`), fileText(1));
        const results = [p.resize({ id: BUSY }), p.resize({ id: ID, size: 0 }), p.resize({ id: ID, reason: "  " }), p.resize({ id: NEW }), p.resize({ id: ID, size: 2 })];
        return { results, text: p.text(STORY_REL), subjects: p.subjects(), sizes: p.sizes(ID) };
      }),
  },
  /** `ID` running in phase 1, resized from its own run: the checkout on `run/<ID>`. */
  ownRun: {
    repo: { files: FILES },
    run: ({ root, git }) =>
      seeded(root, git, "running", (p) => {
        const branched = git(root, "checkout", "--quiet", "-b", runBranch(ID));
        if (!branched.ok) throw new Error(branched.out);
        const result = p.resize({ id: ID, size: 7, reason: "the map: C1 95k, C2 40k" });
        const onMain = git(root, "show", `main:${STORY_REL}`).out;
        return { result, text: p.text(STORY_REL), onMain, subjects: p.subjects(), sizes: p.sizes(ID), branch: git(root, "branch", "--show-current").out.trim() };
      }),
  },
});
