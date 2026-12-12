/**
 * A small backlog in a git repository of its own, for the tests that read today's backlog files: stories in both story
 * folders, state files, two epics, a cloud record and a run branch on the remote, committed in dated commits by each
 * kind of author a priority can have. `legacyFixture` makes it in a new temp folder and returns what a reader should
 * find there; the caller removes the folder. Each kind of fixture is built once a process, in a template folder, and
 * copied: a copy costs a small part of a build.
 */
import { cpSync, mkdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { type Story, storyText } from "./backlog.ts";
import { LEGACY_CLOUD_DIR } from "./backlog-legacy.ts";
import { CARRYOVER_COMMIT_NOTE, PRIORITY_COMMIT_PREFIX } from "./backlog-standing.ts";
import { DONE_STORIES_DIR, EPICS_READY_DIR, EPICS_REFINING_DIR, STORIES_DIR, storyId } from "./plan-paths.ts";
import type { MainCheckout } from "./checkouts.ts";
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

/** Commits everything at `at`, with a Claude co-author trailer when `ai`. */
function commitIn(root: string, at: string, subject: string, ai = false): void {
  gitIn(root, ["add", "-A"]);
  gitIn(root, ["commit", "-q", "-m", ai ? `${subject}\n\nCo-Authored-By: Claude <noreply@anthropic.com>` : subject], { GIT_AUTHOR_DATE: at, GIT_COMMITTER_DATE: at });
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
  const story = (dir: string, id: string, front: Partial<Story>): void => storyIn(root, dir, id, front);
  const state = (dir: string, id: string, value: unknown): void => stateIn(root, dir, id, value);
  const epic = (dir: string, name: string, priority: number | null): void => {
    writeIn(root, `${dir}/${name}`, [`# ${name}`, "", ...(priority === null ? [] : [`**Priority:** ${priority}`]), "**Depends on:** nothing", "", "## Summary", "", "What the epic is for.", ""].join("\n"));
  };
  const commit = (at: string, subject: string, ai = false): void => commitIn(root, at, subject, ai);

  // No sample hooks, and below one pack for the loose objects: fewer files for each copy.
  git(["init", "-q", "-b", "main", "--template="]);
  git(["config", "user.name", "t"]);
  git(["config", "user.email", "t@t"]);
  git(["config", "commit.gpgsign", "false"]);
  git(["config", "core.hooksPath", "/dev/null"]);
  // No repack in the background after a commit, in the template or a copy.
  git(["config", "maintenance.auto", "false"]);

  // Day 5, the user: two open stories, one that will be done, and both epics.
  writeIn(root, ".gitignore", "tmp/\n");
  story(STORIES_DIR, "alpha", { epic: "paced.md", priority: 2 });
  story(STORIES_DIR, "bare", {});
  story(STORIES_DIR, "finished", { priority: 7 });
  epic(EPICS_READY_DIR, "paced.md", 3);
  epic(EPICS_REFINING_DIR, "open.md", null);
  commit(DAY(5), "backlog: the first stories");

  // Day 6, an agent: a planned story with its state file, which has spent points, and a new priority for the epic.
  story(STORIES_DIR, "planned", { status: "planned", priority: 1 });
  state(STORIES_DIR, "planned", { phases: ["1", "2"], phase: "1", spent: [{ step: "planning", points: 3 }] });
  epic(EPICS_READY_DIR, "paced.md", 1.5);
  commit(DAY(6), "refine the backlog", true);

  // Day 7, the auditor: a story it gave a priority, with `skipRetro`.
  story(STORIES_DIR, "audited", { priority: 4, skipRetro: true });
  commit(DAY(7), `${PRIORITY_COMMIT_PREFIX.audit}audited: auto, priority 4`);

  // Day 8, the runner: a carryover story.
  story(STORIES_DIR, "carried", { priority: 2.5, from: "alpha" });
  commit(DAY(8), `alpha: planned: 2 phase(s), ${CARRYOVER_COMMIT_NOTE}carried`);

  // Day 9, the runner UI: a new priority for the story that will be done.
  story(STORIES_DIR, "finished", { priority: 5 });
  commit(DAY(9), "finished.md: priority 5 (runner UI)");

  // Day 10, the runner: that story done, moved to the done folder with a state file. Its priority is still day 9's.
  mkdirSync(join(root, DONE_STORIES_DIR), { recursive: true });
  renameSync(join(root, STORIES_DIR, "finished.md"), join(root, DONE_STORIES_DIR, "finished.md"));
  story(DONE_STORIES_DIR, "finished", { status: "done", priority: 5 });
  state(DONE_STORIES_DIR, "finished", { phases: ["1"], finished: ["1"], sessions: ["s1"] });
  commit(DAY(10), "finished: done");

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

  // Day 11, the runner: a `todo` story whose state file holds a planned story's fields.
  if (misfit) {
    storyIn(root, STORIES_DIR, "misfit", {});
    stateIn(root, STORIES_DIR, "misfit", { phases: ["1"], phase: "1" });
    commitIn(root, DAY(11), "misfit: stopped: the plan check failed");
  }

  // Not in the history: a cloud record (under the ignored `tmp/`) and remote branches, one of them a run's.
  if (blocking) {
    mkdirSync(join(root, LEGACY_CLOUD_DIR), { recursive: true });
    writeFileSync(join(root, LEGACY_CLOUD_DIR, "planned.json"), `${JSON.stringify({ session: null, url: null, fired: null, watcher: null }, null, 2)}\n`);
  }
  git(["update-ref", "refs/remotes/origin/main", "HEAD"]);
  if (blocking) git(["update-ref", "refs/remotes/origin/run/planned", "HEAD"]);
  templates.set(key, root);
  return root;
}

/** Makes the fixture repository, a copy of the template for `opts`, and returns it with the values a reader should find. Each part of `opts` is built unless it is false. */
export function legacyFixture(opts: LegacyFixtureOptions = {}): LegacyFixture {
  const misfit = opts.misfit !== false;
  const blocking = opts.blocking !== false;
  const root = copyOf(variant(misfit, blocking), "backlog-legacy-");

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
