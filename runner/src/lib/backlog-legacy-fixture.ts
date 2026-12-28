/**
 * A small backlog of today's files, for the tests that read them: stories in both story folders, state files, two
 * epics, a cloud record and a run branch on the remote, committed in dated commits by each kind of author a priority
 * can have. `legacySetup` is the git scene's setup that builds it as a repository (`git-scenes/backlog-legacy.ts`), and
 * `legacyFiles` writes the same files with no repository; each gives the values a reader should find.
 */
import { mkdirSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { type Story, storyText } from "./backlog.ts";
import { LEGACY_CLOUD_DIR } from "./backlog-legacy.ts";
import { CARRYOVER_COMMIT_NOTE, PRIORITY_COMMIT_PREFIX } from "./backlog-standing.ts";
import { DONE_STORIES_DIR, EPICS_READY_DIR, EPICS_REFINING_DIR, STORIES_DIR, storyId } from "./plan-paths.ts";
import type { MainCheckout } from "./checkouts.ts";
import type { SceneSetup } from "./git-scene.ts";
import { tempCheckout } from "./temp-checkout.ts";

/** A priority a reader should find: its value, who set it, and the ISO time of the commit that set it. */
export type FixturePriority = { value: number; by: string; at: string };

/** What a reader should find for one story of the fixture. */
export type FixtureStory = { folder: string; status: string; priority: FixturePriority | null; skipRetro: boolean; created: string };

/** The fixture: its root, and the values a reader of it should return. */
export type LegacyFixture = {
  /** The repository's root, a new folder under the system's temp folder. */
  root: MainCheckout;
  /** Each story by id. */
  stories: Record<string, FixtureStory>;
  /** Each epic by file name. */
  epics: Record<string, { folder: string; priority: FixturePriority | null; created: string }>;
  /** The story whose state file does not fit its status, and that state file's repo-relative path; the fixture has neither when built without it. */
  misfit: { id: string; file: string };
  /** The ids with a cloud record, and the `origin/run/*` branches. */
  blocking: { cloud: string[]; branches: string[] };
};

/** The commit times, one a day, as the ISO strings a reader returns. */
const DAY = (n: number): string => `2026-01-${String(n).padStart(2, "0")}T10:00:00.000Z`;

// Long enough that a change of one frontmatter line leaves the file a rename of itself.
const BODY = ["# The story", "", "The first paragraph says what the story is for, in a full line of text.", "", "The second paragraph names what is in scope and what is left out of it.", "", "The third paragraph says how the work is checked before it is merged.", ""].join("\n");

/** What to leave out of the fixture: the story whose state file does not fit its status, or the cloud record and the run branch on the remote. */
export type LegacyFixtureOptions = { misfit?: boolean; blocking?: boolean };

/** Writes `text` to `rel` under `root`, making its folder. */
function writeIn(root: string, rel: string, text: string): void {
  mkdirSync(dirname(join(root, rel)), { recursive: true });
  writeFileSync(join(root, rel), text);
}

/** Writes a story file with `front` over the defaults. */
function storyIn(root: string, dir: string, id: string, front: Partial<Story>): void {
  writeIn(root, `${dir}/${id}.md`, storyText({ status: "todo", epic: null, priority: null, after: [], related: [], size: 1, defer_until: null, ...front, id: storyId(id), body: BODY }));
}

/** Writes a state file holding `value`. */
function stateIn(root: string, dir: string, id: string, value: unknown): void {
  writeIn(root, `${dir}/${id}.state.json`, `${JSON.stringify(value, null, 2)}\n`);
}

/** Writes an epic file, with a **Priority:** line unless `priority` is null. */
function epicIn(root: string, dir: string, name: string, priority: number | null): void {
  writeIn(root, `${dir}/${name}`, [`# ${name}`, "", ...(priority === null ? [] : [`**Priority:** ${priority}`]), "**Depends on:** nothing", "", "## Summary", "", "What the epic is for.", ""].join("\n"));
}

/** A commit's message: `subject`, with a Claude co-author trailer when `ai`. */
const messageOf = (subject: string, ai = false): string => (ai ? `${subject}\n\nCo-Authored-By: Claude <noreply@anthropic.com>` : subject);

/** One commit of the fixture's history: its day of January, its subject, whether an AI's, and the files it writes under `root`. */
type Day = { day: number; subject: string; ai?: boolean; write: (root: string) => void };

/** The history of days 5 to 10, which every fixture holds. */
const DAYS: readonly Day[] = [
  {
    // The user: two open stories, one that will be done, and both epics.
    day: 5,
    subject: "backlog: the first stories",
    write: (root) => {
      writeIn(root, ".gitignore", "tmp/\n");
      storyIn(root, STORIES_DIR, "alpha", { epic: "paced.md", priority: 2 });
      storyIn(root, STORIES_DIR, "bare", {});
      storyIn(root, STORIES_DIR, "finished", { priority: 7 });
      epicIn(root, EPICS_READY_DIR, "paced.md", 3);
      epicIn(root, EPICS_REFINING_DIR, "open.md", null);
    },
  },
  {
    // An agent: a planned story with its state file, which has spent points, and a new priority for the epic.
    day: 6,
    subject: "refine the backlog",
    ai: true,
    write: (root) => {
      storyIn(root, STORIES_DIR, "planned", { status: "planned", priority: 1 });
      stateIn(root, STORIES_DIR, "planned", { phases: ["1", "2"], phase: "1", spent: [{ step: "planning", points: 3 }] });
      epicIn(root, EPICS_READY_DIR, "paced.md", 1.5);
    },
  },
  // The auditor: a story it gave a priority, with `skipRetro`.
  { day: 7, subject: `${PRIORITY_COMMIT_PREFIX.audit}audited: auto, priority 4`, write: (root) => storyIn(root, STORIES_DIR, "audited", { priority: 4, skipRetro: true }) },
  // The runner: a carryover story.
  { day: 8, subject: `alpha: planned: 2 phase(s), ${CARRYOVER_COMMIT_NOTE}carried`, write: (root) => storyIn(root, STORIES_DIR, "carried", { priority: 2.5, from: "alpha" }) },
  // The runner UI: a new priority for the story that will be done.
  { day: 9, subject: "finished.md: priority 5 (runner UI)", write: (root) => storyIn(root, STORIES_DIR, "finished", { priority: 5 }) },
  {
    // The runner: that story done, moved to the done folder with a state file. Its priority is still day 9's.
    day: 10,
    subject: "finished: done",
    write: (root) => {
      mkdirSync(join(root, DONE_STORIES_DIR), { recursive: true });
      renameSync(join(root, STORIES_DIR, "finished.md"), join(root, DONE_STORIES_DIR, "finished.md"));
      storyIn(root, DONE_STORIES_DIR, "finished", { status: "done", priority: 5 });
      stateIn(root, DONE_STORIES_DIR, "finished", { phases: ["1"], finished: ["1"], sessions: ["s1"] });
    },
  },
];

/** The runner's day 11: a `todo` story whose state file holds a planned story's fields. */
const MISFIT_DAY: Day = {
  day: 11,
  subject: "misfit: stopped: the plan check failed",
  write: (root) => {
    storyIn(root, STORIES_DIR, "misfit", {});
    stateIn(root, STORIES_DIR, "misfit", { phases: ["1"], phase: "1" });
  },
};

/** Writes the cloud record, under the ignored `tmp/`: it is in no commit. */
function cloudIn(root: string): void {
  writeIn(root, `${LEGACY_CLOUD_DIR}/planned.json`, `${JSON.stringify({ session: null, url: null, fired: null, watcher: null }, null, 2)}\n`);
}

/** The fixture at `root` with the values a reader should find there. */
function found(root: MainCheckout, misfit: boolean, blocking: boolean): LegacyFixture {
  const open = (status: string, priority: FixturePriority | null, created: string, skipRetro = false): FixtureStory => ({ folder: STORIES_DIR, status, priority, skipRetro, created });
  return {
    root,
    stories: {
      alpha: open("todo", { value: 2, by: "user", at: DAY(5) }, DAY(5)),
      bare: open("todo", null, DAY(5)),
      planned: open("planned", { value: 1, by: "agent", at: DAY(6) }, DAY(6)),
      audited: open("todo", { value: 4, by: "auditor", at: DAY(7) }, DAY(7), true),
      carried: open("todo", { value: 2.5, by: "runner-carryover", at: DAY(8) }, DAY(8)),
      finished: { folder: DONE_STORIES_DIR, status: "done", priority: { value: 5, by: "ui", at: DAY(9) }, skipRetro: false, created: DAY(5) },
      ...(misfit ? { misfit: open("todo", null, DAY(11)) } : {}),
    },
    epics: {
      "paced.md": { folder: EPICS_READY_DIR, priority: { value: 1.5, by: "agent", at: DAY(6) }, created: DAY(5) },
      "open.md": { folder: EPICS_REFINING_DIR, priority: null, created: DAY(5) },
    },
    misfit: { id: "misfit", file: `${STORIES_DIR}/misfit.state.json` },
    blocking: blocking ? { cloud: ["planned"], branches: ["origin/run/planned"] } : { cloud: [], branches: [] },
  };
}

/**
 * A git scene's setup that builds the fixture's repository in its root with its git, only when `npm run record-git`
 * records: the days' commits, each dated with `--date` and then given that date as its committer's too (the recorder
 * fixes both), the cloud record, and the remote branches. Each part of `opts` is built unless it is false.
 */
export function legacySetup(opts: LegacyFixtureOptions = {}): (s: SceneSetup) => void {
  const misfit = opts.misfit !== false;
  const blocking = opts.blocking !== false;
  return ({ root, git }) => {
    for (const day of misfit ? [...DAYS, MISFIT_DAY] : DAYS) {
      day.write(root);
      git("add", "-A");
      git("commit", "-q", `--date=${DAY(day.day)}`, "-m", messageOf(day.subject, day.ai));
    }
    git("rebase", "-q", "--root", "--committer-date-is-author-date");
    // Not in the history: a cloud record and remote branches, one of them a run's.
    if (blocking) cloudIn(root);
    const tip = git("rev-parse", "main");
    git("update-ref", "refs/remotes/origin/main", tip);
    if (blocking) git("update-ref", "refs/remotes/origin/run/planned", tip);
  };
}

/**
 * The fixture's files as its last commit leaves them, in a new temp folder that is no repository (its `.git` folder is
 * empty), with the same values to find: for a test whose git is `mockGit` over {@link legacyGitAnswers}. Runs no process.
 */
export function legacyFiles(opts: LegacyFixtureOptions = {}): LegacyFixture {
  const misfit = opts.misfit !== false;
  const blocking = opts.blocking !== false;
  const root = tempCheckout("backlog-legacy-files-");
  for (const day of DAYS) day.write(root);
  if (misfit) MISFIT_DAY.write(root);
  if (blocking) cloudIn(root);
  return found(root, misfit, blocking);
}
