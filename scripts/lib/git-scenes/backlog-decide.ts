/**
 * The git scenes of `backlog-decide.ts` (`git-scene.ts`): a parked story's and a parked epic's decisions answered and
 * committed, answers that need no commit, refusals, and a commit a hook refuses; `--pick`; and the decisions of a
 * story and an epic with no park, answered from their files with nothing sent to the store. The fixture lives here, so the
 * scene's hash covers it; the test imports it from here.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { mock } from "node:test";

import { run } from "../../backlog.ts";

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

const FIRST = "Pick A or B.\n   - (a) A.\n   - (b) B.\n\n   **Recommendation (high):** A.";
const SECOND = "Name the flag.\n\n   *No recommendation.*";
export const STORY_TEXT = `---\nepic: e.md\n---\n\nThe part.\n\n## Open decisions\n\n1. ${FIRST}\n\n2. ${SECOND}\n`;
export const EPIC_TEXT = "# E\n\n**Status:** REFINING, 2026-12-01.\n\n## Open decisions\n\n1. Split it?\n\n   **Recommendation (medium):** no.\n";

/** The story of the `decide recall-check-back-on 1 --accept` report: no park, one decision in its file. */
export const REPRO = storyId("recall-check-back-on");
export const REPRO_REL = `${STORIES_DIR}/${REPRO}.md`;
export const REPRO_TEXT = [
  "---",
  "epic: e.md",
  "---",
  "",
  "The part.",
  "",
  "## Open decisions",
  "",
  "1. **Who runs the check in a run, with no conductor and no units.** The problem text.",
  "   - (a) The phase owner alone runs the check.",
  "   - (b) As (a), and a leaf also runs it.",
  "",
  "   **Class:** review later.",
  "   **Recommendation (medium):** (a). It keeps decision 1's choice.",
  "",
].join("\n");

/** A story with no park: decision 1 answered in its file, 2 and 3 open, each with a recommendation. */
export const OPEN = storyId("2026-12-02-open");
export const OPEN_REL = `${STORIES_DIR}/${OPEN}.md`;
const item = (n: number, title: string, rec: string, answer = ""): string =>
  `${n}. **${title}.** Why.\n   - (a) One.\n   - (b) Two.\n\n   **Class:** review later.\n   **Recommendation (medium):** ${rec}${answer && `\n\n   **User decision (2026-12-08):** ${answer}`}\n`;
export const OPEN_TEXT = `---\nepic: e.md\n---\n\nThe part.\n\n## Open decisions\n\n${item(1, "First", "(a). Plain.", "(a) One.")}\n${item(2, "Second", "(b). Wider.")}\n${item(3, "Third", "(a). Smaller.")}`;

/** An epic with no park, `REFINING`: decision 1 recommends (a), decision 2 none. */
export const REFINING = "r.md";
export const REFINING_REL = `${EPICS_DIR}/${REFINING}`;
export const REFINING_TEXT = `# R\n\n**Status:** REFINING, 2026-12-01.\n\n## Open decisions\n\n${item(1, "Split it", "(a). Two parts.")}\n${item(2, "Name it", "none of these; ask the user.")}`;

/** A story with no park and no **Open decisions**. */
export const BARE = storyId("2026-12-03-bare");
export const BARE_REL = `${STORIES_DIR}/${BARE}.md`;
export const BARE_TEXT = "---\nepic: e.md\n---\n\nThe part.\n";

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

/** The stories' and the epics' files, committed. */
const FILES = { [STORY_REL]: STORY_TEXT, [EPIC_REL]: EPIC_TEXT, [REPRO_REL]: REPRO_TEXT, [OPEN_REL]: OPEN_TEXT, [REFINING_REL]: REFINING_TEXT, [BARE_REL]: BARE_TEXT };

/** What a run reads back: `decide`'s results, the commits and other git calls it made, and the store and files after. */
type Probe = {
  /** `decide` as `by` user, its git logged. */
  decide: (req: DecideRequest) => ReturnType<typeof decide>;
  /** The calls since the last `take`, each its arguments joined by spaces. */
  take: () => string[];
  /** The number of `decision-answered` events of `subject`, or of every subject. */
  answers: (subject?: Subject) => number;
  /** The story's park. */
  storyPark: () => ReturnType<typeof parkOf>;
  text: (rel: string) => string;
  at: MainCheckout;
};

/** `build`'s result in the checkout `root`, its store seeded with the story parked and `REPRO` not; the store forgotten after. */
function withPark<T>(root: string, git: GitRun, build: (p: Probe) => T): T {
  const at = mainCheckout(root);
  seedRoot(at, [story(), { ...story(), id: REPRO }], {}, { [EPIC]: 1 });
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
      answers: (subject) => (subject ? storeFor(at).events(subject) : storeFor(at).events()).filter((e) => e.command.kind === "decision-answered").length,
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
   * Refusals (accepting all over a decision with no recommendation, a decision an epic with no park lacks, a number out
   * of range, a story not found, a letter decision 1 lacks), the files and the store read after; then the story's file holds decision 1's answer, which is given.
   */
  noCommit: {
    repo: { files: FILES },
    run: ({ root, git }) =>
      withPark(root, git, (p) => {
        const refused = [
          p.decide({ target: ID, n: "all", answer: { accept: true } }),
          p.decide({ target: EPIC, n: 2, answer: { text: "x" } }),
          p.decide({ target: ID, n: 3, answer: { text: "x" } }),
          p.decide({ target: "2026-12-01-none", n: 1, answer: { text: "x" } }).ok,
          p.decide({ target: ID, n: 1, answer: { pick: "c" } }),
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
  /** `--pick` on the park's decision 1, then on story `OPEN` with no park, decision 3 (`B` in capitals). */
  pick: {
    repo: { files: FILES },
    run: ({ root, git }) =>
      withPark(root, git, (p) => {
        const parked = p.decide({ target: ID, n: 1, answer: { pick: "b" } });
        const stored = p.storyPark()!.decisions[0]!.answer;
        const open = p.decide({ target: OPEN, n: 3, answer: { pick: "B" } });
        return { parked, stored, open, calls: p.take(), story: p.text(STORY_REL), text: p.text(OPEN_REL), answers: p.answers() };
      }),
  },
  /**
   * Story `OPEN`, no park: decision 2 answered with text, then `--accept-all` (1 and 2 answered already, 3 accepted),
   * then `--accept-all` again; each run's calls taken.
   */
  noPark: {
    repo: { files: FILES },
    run: ({ root, git }) =>
      withPark(root, git, (p) => {
        const text = p.decide({ target: OPEN, n: 2, answer: { text: "two, and wider" } });
        const textCalls = p.take();
        const afterText = p.text(OPEN_REL);
        const all = p.decide({ target: OPEN, n: "all", answer: { accept: true } });
        const allCalls = p.take();
        const again = p.decide({ target: OPEN, n: "all", answer: { accept: true } });
        return { text, textCalls, afterText, all, allCalls, again, againCalls: p.take(), final: p.text(OPEN_REL), answers: p.answers(), record: storeFor(p.at).story(OPEN) };
      }),
  },
  /**
   * Epic `REFINING`, no park: decision 2's recommendation of none accepted (refused), decision 1 accepted (one left
   * open), then decision 2 picked (none left).
   */
  refining: {
    repo: { files: FILES },
    run: ({ root, git }) =>
      withPark(root, git, (p) => {
        const none = p.decide({ target: REFINING, n: 2, answer: { accept: true } });
        const noneCalls = p.take();
        const first = p.decide({ target: REFINING, n: 1, answer: { accept: true } });
        const firstText = p.text(REFINING_REL);
        const last = p.decide({ target: REFINING, n: 2, answer: { pick: "b" } });
        return { none, noneCalls, first, firstText, last, calls: p.take(), text: p.text(REFINING_REL), answers: p.answers() };
      }),
  },
  /** Refusals with no park: a story with no **Open decisions**, a number past the file's, a letter the decision lacks, `--pick` over all. */
  noParkRefused: {
    repo: { files: FILES },
    run: ({ root, git }) =>
      withPark(root, git, (p) => {
        const refused = [
          p.decide({ target: BARE, n: 1, answer: { text: "x" } }),
          p.decide({ target: OPEN, n: 4, answer: { text: "x" } }),
          p.decide({ target: OPEN, n: 3, answer: { pick: "z" } }),
          p.decide({ target: OPEN, n: "all", answer: { pick: "a" } }),
        ];
        return { refused, calls: p.take(), texts: [p.text(BARE_REL), p.text(OPEN_REL)], answers: p.answers() };
      }),
  },
  /** The report's command line, `backlog decide recall-check-back-on 1 --accept`, as the user runs it, the clock stopped. */
  repro: {
    repo: { files: FILES },
    run: ({ root, git }) =>
      withPark(root, git, (p) => {
        mock.timers.enable({ apis: ["Date"], now: NOW.getTime() });
        try {
          const out = run(["decide", REPRO, "1", "--accept"], root, {}, git);
          return { out, text: p.text(REPRO_REL), answers: p.answers() };
        } finally {
          mock.timers.reset();
        }
      }),
  },
});
