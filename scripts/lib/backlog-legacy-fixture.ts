/**
 * A small backlog in a git repository of its own, for the tests that read today's backlog files: stories in both story
 * folders, state files, two epics, a cloud record and a run branch on the remote, committed in dated commits by each
 * kind of author a priority can have. `legacyFixture` makes it in a new temp folder and returns what a reader should
 * find there; the caller removes the folder. Each kind of fixture is built once a process, in a template folder, and
 * copied: a copy costs a small part of a build. `legacyFiles` writes the same files with no repository, and
 * `legacyGitAnswers` is what git says of the repository, so every test but one reads the fixture through `mockGit`.
 */
import { cpSync, mkdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { type Story, storyText } from "./backlog.ts";
import { LEGACY_CLOUD_DIR } from "./backlog-legacy.ts";
import { CARRYOVER_COMMIT_NOTE, PRIORITY_COMMIT_PREFIX } from "./backlog-standing.ts";
import { DONE_STORIES_DIR, EPICS_READY_DIR, EPICS_REFINING_DIR, STORIES_DIR, storyId } from "./plan-paths.ts";
import type { MainCheckout } from "./checkouts.ts";
import type { GitAnswer } from "./git-mock.ts";
import { type GitEnv, gitWithEnv } from "./git-run.ts";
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

/** Runs git in `root`, with `env` added to this process's; throws when git fails. */
function gitIn(root: string, args: string[], env: GitEnv = {}): void {
  const r = gitWithEnv(env).git(root, ...args);
  if (!r.ok) throw new Error(`git ${args.join(" ")} failed in ${root} (${r.reason}): ${r.out}`);
}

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

/** Commits everything at `at`, with a Claude co-author trailer when `ai`. */
function commitIn(root: string, at: string, subject: string, ai = false): void {
  gitIn(root, ["add", "-A"]);
  gitIn(root, ["commit", "-q", "-m", ai ? `${subject}\n\nCo-Authored-By: Claude <noreply@anthropic.com>` : subject], { GIT_AUTHOR_DATE: at, GIT_COMMITTER_DATE: at });
}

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

/** The templates, each built on its first use and removed when the process exits: `base` with the history of days 5 to 10, which every fixture holds, and one for each set of options. */
const templates = new Map<string, MainCheckout>();

/** Removes the template folder `root` when the process exits. */
function removeAtExit(root: MainCheckout): MainCheckout {
  process.on("exit", () => rmSync(root, { recursive: true, force: true }));
  return root;
}

/** A copy of the repository at `from` in a new temp folder named from `prefix`, its index up to date. */
function copyOf(from: MainCheckout, prefix: string): MainCheckout {
  const root = tempCheckout(prefix);
  // Timestamps kept, so the files are older than the index the refresh writes: git never finds them racily clean.
  cpSync(from, root, { recursive: true, preserveTimestamps: true });
  gitIn(root, ["update-index", "-q", "--refresh"]);
  return root;
}

/** Builds the base template's repository: the history of days 5 to 10. */
function buildBase(): MainCheckout {
  const root = removeAtExit(tempCheckout("backlog-legacy-base-"));
  const git = (args: string[]): void => gitIn(root, args);

  // No sample hooks, and below one pack for the loose objects: fewer files for each copy.
  git(["init", "-q", "-b", "main", "--template="]);
  git(["config", "user.name", "t"]);
  git(["config", "user.email", "t@t"]);
  git(["config", "commit.gpgsign", "false"]);
  git(["config", "core.hooksPath", "/dev/null"]);
  // No repack in the background after a commit, in the template or a copy.
  git(["config", "maintenance.auto", "false"]);

  for (const day of DAYS) {
    day.write(root);
    commitIn(root, DAY(day.day), day.subject, day.ai);
  }

  git(["repack", "-a", "-d", "-q"]);
  return root;
}

/** The template for one set of options: a copy of the base with day 11 and the remote added. */
function variant(misfit: boolean, blocking: boolean): MainCheckout {
  const key = `misfit ${misfit}, blocking ${blocking}`;
  const made = templates.get(key);
  if (made !== undefined) return made;
  let base = templates.get("base");
  if (base === undefined) {
    base = buildBase();
    templates.set("base", base);
  }
  const root = removeAtExit(copyOf(base, "backlog-legacy-template-"));
  const git = (args: string[]): void => gitIn(root, args);

  if (misfit) {
    MISFIT_DAY.write(root);
    commitIn(root, DAY(MISFIT_DAY.day), MISFIT_DAY.subject);
  }

  // Not in the history: a cloud record and remote branches, one of them a run's.
  if (blocking) cloudIn(root);
  git(["update-ref", "refs/remotes/origin/main", "HEAD"]);
  if (blocking) git(["update-ref", "refs/remotes/origin/run/planned", "HEAD"]);
  templates.set(key, root);
  return root;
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

/** Makes the fixture repository, a copy of the template for `opts`, and returns it with the values a reader should find. Each part of `opts` is built unless it is false. */
export function legacyFixture(opts: LegacyFixtureOptions = {}): LegacyFixture {
  const misfit = opts.misfit !== false;
  const blocking = opts.blocking !== false;
  return found(copyOf(variant(misfit, blocking), "backlog-legacy-"), misfit, blocking);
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

// ---------------------------------------------------------------------------
// What git answers on the fixture, for `mockGit`. Each text is the real git's, taken from a run of `readLegacy` on
// `legacyFixture`, and the one real-repository test of backlog-legacy.test.ts and of backlog-migrate.test.ts compares
// every answer here with the one git gave it.

/** One commit as `readLegacy`'s `git log -G` prints it: its time in seconds, its co-authors, its subject and the files of the command it changed. */
const logged = (seconds: number, coAuthors: string, subject: string, ...files: string[]): string => `\0${seconds}\x01${coAuthors}\x01${subject}\n\n${files.join("\n")}`;

/** `git log -G"priority":` over the open stories' files, the newest commit first, without day 11's. */
const STORY_LOG = [
  logged(1767866400, "", "alpha: planned: 2 phase(s), carryover story written as carried", "docs/backlog/stories/carried.md"),
  logged(1767780000, "", "audit audited: auto, priority 4", "docs/backlog/stories/audited.md"),
  logged(1767693600, "Claude <noreply@anthropic.com>", "refine the backlog", "docs/backlog/stories/planned.md"),
  logged(1767607200, "", "backlog: the first stories", "docs/backlog/stories/alpha.md", "docs/backlog/stories/bare.md"),
].join("\n");
const MISFIT_LOG = logged(1768125600, "", "misfit: stopped: the plan check failed", "docs/backlog/stories/misfit.md");

/** `git log -M -G"priority":` over the done story's two paths: the move of day 10 changed no priority line. */
const DONE_LOG = [
  logged(1767952800, "", "finished.md: priority 5 (runner UI)", "docs/backlog/stories/finished.md"),
  logged(1767607200, "", "backlog: the first stories", "docs/backlog/stories/finished.md"),
].join("\n");

/** `git log -M -G^\*\*Priority:\*\*` over every folder an epic may be in. */
const EPIC_LOG = [
  logged(1767693600, "Claude <noreply@anthropic.com>", "refine the backlog", "docs/backlog/epics/ready/paced.md"),
  logged(1767607200, "", "backlog: the first stories", "docs/backlog/epics/ready/paced.md"),
].join("\n");

/** `git log [--follow] --format=%ct -- <file>` for each file of the history: its commits' times in seconds, the newest first. */
const COMMIT_TIMES: Readonly<Record<string, string>> = {
  "docs/backlog/stories/alpha.md": "1767607200",
  "docs/backlog/stories/audited.md": "1767780000",
  "docs/backlog/stories/bare.md": "1767607200",
  "docs/backlog/stories/carried.md": "1767866400",
  "docs/backlog/stories/planned.md": "1767693600",
  "docs/backlog/stories/misfit.md": "1768125600",
  "docs/backlog/done/finished.md": "1768039200\n1767952800\n1767607200",
  "docs/backlog/epics/ready/paced.md": "1767693600\n1767607200",
  "docs/backlog/epics/refining/open.md": "1767607200",
};

/** The commit times of the file a `git log -- <file>` names last; git prints nothing for a file it has no commit of. */
function commitTimes(args: string[]): string {
  const file = args.at(-1)!;
  return file in COMMIT_TIMES ? COMMIT_TIMES[file]! : "";
}

/**
 * The answer to each git command `readLegacy` runs on the fixture built with `opts`, as a table for `mockGit`: spread
 * it under a test's own answers. The id of `HEAD` is some commit's, since no reader looks at it.
 */
export function legacyGitAnswers(opts: LegacyFixtureOptions = {}): Record<string, GitAnswer> {
  return {
    "rev-parse --is-inside-work-tree": "true",
    "rev-parse --verify HEAD": "b4a1be5b180c9dcd873afccf667582d1da0149ac",
    'log --relative -G"priority":': opts.misfit !== false ? `${MISFIT_LOG}\n${STORY_LOG}` : STORY_LOG,
    'log --relative -M -G"priority":': DONE_LOG,
    "log --relative -M -G^\\*\\*Priority:\\*\\*": EPIC_LOG,
    "log --format=%ct --": commitTimes,
    "log --follow --format=%ct --": commitTimes,
    "branch -r": opts.blocking !== false ? "origin/main\n  origin/run/planned" : "origin/main",
  };
}
