/**
 * The git scenes of `backlog-decide.ts` (`git-scene.ts`): a parked story's and a parked epic's decisions answered and
 * committed, answers that need no commit, refusals, and a commit a hook refuses. The fixture lives here, so the
 * scene's hash covers it; the test imports it from here.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import type { Story } from "../backlog.ts";
import { decide, type DecideRequest } from "../backlog-decide.ts";
import type { NewPark } from "../backlog-schemas.ts";
import { forgetStore, storeFor, type Subject } from "../backlog-store-for.ts";
import { seedRoot } from "../backlog-store-seed.ts";
import { mainCheckout, type MainCheckout } from "../checkouts.ts";
import { defineScenes } from "../git-scene.ts";
import type { GitRun } from "../git-run.ts";
import { EPICS_DIR, epicFile, STORIES_DIR, storyId } from "../plan-paths.ts";
import { parkOf } from "../run-queue-life.ts";

export const ID = storyId("2026-12-01-pick");
export const EPIC = "e.md";
export const STORY_REL = `${STORIES_DIR}/${ID}.md`;
export const EPIC_REL = `${EPICS_DIR}/${EPIC}`;
export const NOW = new Date("2026-12-10T09:00:00.000Z");

const FIRST = "Pick A or B.\n\n   **Recommendation (high):** A.";
const SECOND = "Name the flag.\n\n   *No recommendation.*";
export const STORY_TEXT = `---\nepic: e.md\n---\n\nThe part.\n\n## Open decisions\n\n1. ${FIRST}\n\n2. ${SECOND}\n`;
export const EPIC_TEXT = "# E\n\n**Status:** ready.\n\n## Open decisions\n\n1. Split it?\n\n   **Recommendation (medium):** no.\n";

/** The story's text with decision 1 answered on 2026-12-08. */
export const ANSWERED = STORY_TEXT.replace("**Recommendation (high):** A.\n", "**Recommendation (high):** A.\n\n   **User decision (2026-12-08):** A.\n");

const PARK: NewPark = {
  at: "2026-12-09T09:00:00.000Z",
  by: "phase",
  decisions: [
    { n: 1, text: FIRST, recommendation: "A.", confidence: "high" },
    { n: 2, text: SECOND, recommendation: null, confidence: null },
  ],
};
const EPIC_PARK: NewPark = {
  at: "2026-12-09T09:00:00.000Z",
  by: "planner",
  decisions: [{ n: 1, text: "Split it?\n\n   **Recommendation (medium):** no.", recommendation: "no.", confidence: "medium" }],
};

const story = (): Story => ({ status: "todo", epic: EPIC, priority: 1, after: [], related: [], size: 1, defer_until: null, id: storyId(ID), body: "The part.\n" });

/** The story's and the epic's files, committed. */
const FILES = { [STORY_REL]: STORY_TEXT, [EPIC_REL]: EPIC_TEXT };

/** What a run reads back: `decide`'s results, the commits and other git calls it made, and the store and files after. */
type Probe = {
  /** `decide` as `by` user, its git logged. */
  decide: (req: DecideRequest) => ReturnType<typeof decide>;
  /** The calls since the last `take`, each its arguments joined by spaces. */
  take: () => string[];
  /** The number of `decision-answered` events of `subject`. */
  answers: (subject: Subject) => number;
  /** The story's park. */
  storyPark: () => ReturnType<typeof parkOf>;
  text: (rel: string) => string;
  at: MainCheckout;
};

/** `build`'s result in the checkout `root`, its store seeded with the story parked; the store forgotten after. */
function withPark<T>(root: string, git: GitRun, build: (p: Probe) => T): T {
  const at = mainCheckout(root);
  seedRoot(at, [story()], {}, { [EPIC]: 1 });
  const parked = storeFor(at).apply({ kind: "parked", subject: { kind: "story", id: ID }, park: PARK }, "runner");
  if (!parked.ok) throw new Error(JSON.stringify(parked));
  let calls: string[] = [];
  const run: GitRun = (cwd, ...args) => (calls.push(args.join(" ")), git(cwd, ...args));
  try {
    return build({
      decide: (req) => decide(at, req, "user", { git: run, now: () => NOW, pause: () => {} }),
      take: () => {
        const taken = calls;
        calls = [];
        return taken;
      },
      answers: (subject) => storeFor(at).events(subject).filter((e) => e.command.kind === "decision-answered").length,
      storyPark: () => parkOf(storeFor(at).story(storyId(ID))!.life),
      text: (rel) => readFileSync(join(root, rel), "utf8"),
      at,
    });
  } finally {
    forgetStore(at);
  }
}

export const SCENES = defineScenes("backlog-decide", {
  /** Decision 1 accepted, then answered again with other text; then the commit `main` is on. */
  twice: {
    repo: { files: FILES },
    run: ({ root, git }) =>
      withPark(root, git, (p) => {
        const first = p.decide({ target: ID, n: 1, answer: { accept: true } });
        const second = p.decide({ target: ID, n: 1, answer: { text: "B, after all" } });
        const calls = p.take();
        return { first, second, calls, head: git(root, "rev-parse", "HEAD").out, text:p.text(STORY_REL), answers: p.answers({ kind: "story", id: ID }), answer: p.storyPark()!.decisions[0]!.answer };
      }),
  },
  /** Decision 2 answered, then every decision accepted. */
  acceptAll: {
    repo: { files: FILES },
    run: ({ root, git }) =>
      withPark(root, git, (p) => {
        const one = p.decide({ target: ID, n: 2, answer: { text: "--quiet" } });
        const all = p.decide({ target: ID, n: "all", answer: { accept: true } });
        return { one, all, calls: p.take(), lifted: p.storyPark()!.lifted, answers: p.answers({ kind: "story", id: ID }) };
      }),
  },
  /** The epic parked too, and its one decision answered. */
  epic: {
    repo: { files: FILES },
    run: ({ root, git }) =>
      withPark(root, git, (p) => {
        const parked = storeFor(p.at).apply({ kind: "parked", subject: { kind: "epic", id: EPIC }, park: EPIC_PARK }, "runner");
        if (!parked.ok) throw new Error(JSON.stringify(parked));
        const result = p.decide({ target: EPIC, n: 1, answer: { text: "yes, in two" } });
        return { result, calls: p.take(), park: storeFor(p.at).epic(epicFile(EPIC))!.park, text: p.text(EPIC_REL) };
      }),
  },
  /**
   * Refusals (accepting all over a decision with no recommendation, an epic not parked, a number out of range, a story
   * not found), the files and the store read after; then the story's file holds decision 1's answer, which is given.
   */
  noCommit: {
    repo: { files: FILES },
    run: ({ root, git }) =>
      withPark(root, git, (p) => {
        const refused = [
          p.decide({ target: ID, n: "all", answer: { accept: true } }),
          p.decide({ target: EPIC, n: 1, answer: { text: "x" } }),
          p.decide({ target: ID, n: 3, answer: { text: "x" } }),
          p.decide({ target: "2026-12-01-none", n: 1, answer: { text: "x" } }).ok,
        ];
        const afterRefused = { calls: p.take(), texts: [p.text(STORY_REL), p.text(EPIC_REL)], events: storeFor(p.at).events().filter((e) => e.command.kind === "decision-answered").length };
        mkdirSync(join(root, STORIES_DIR), { recursive: true });
        writeFileSync(join(root, STORY_REL), ANSWERED);
        const answered = p.decide({ target: ID, n: 1, answer: { text: "A." } });
        return { refused, afterRefused, answered, calls: p.take(), text: p.text(STORY_REL), answer: p.storyPark()!.decisions[0]!.answer?.text };
      }),
  },
  /** A pre-commit hook refuses decision 1's commit. */
  refused: {
    repo: { files: FILES },
    setup: ({ root }) => {
      mkdirSync(join(root, ".git/hooks"), { recursive: true });
      writeFileSync(join(root, ".git/hooks/pre-commit"), "#!/bin/sh\necho 'hook said no' >&2\nexit 1\n", { mode: 0o755 });
    },
    run: ({ root, git }) =>
      withPark(root, git, (p) => {
        const result = p.decide({ target: ID, n: 1, answer: { accept: true } });
        return { result, text: p.text(STORY_REL), answers: p.answers({ kind: "story", id: ID }), answer: p.storyPark()!.decisions[0]!.answer };
      }),
  },
});
