/**
 * The backlog as its files and git history hold it, read into plain values: every story with its run, its priority and
 * who set it and when, its `skipRetro` and its first commit; every epic with its **Priority:** and its first commit;
 * and what stands in the way of moving the backlog out of the files (a cloud record, a run branch on the remote).
 * `readLegacy` reads files and runs read-only git commands; it writes nothing. No CLI.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, dirname, join, relative } from "node:path";

import { tmpRel } from "../../src/tmp-paths.ts";
import { firstCommit, parseStoryText, STORY_STATUSES, type StoryStatus } from "./backlog.ts";
import { loadFiles, type StoryFile } from "./backlog-files.ts";
import { aiCommit } from "./backlog-refine.ts";
import { PRIORITY_COMMIT_PREFIX, setsPriorityByRule } from "./backlog-standing.ts";
import { ATTRIBUTION } from "./this-project.ts";
import { DONE_STORIES_DIR, EPICS_DIR, OLD_EPIC_DIRS, STORIES_DIR, STORY_DIRS } from "./plan-paths.ts";
import { parseRun, type RunResult, type StorySpec } from "./run-queue-life.ts";
import { git as realGit, type GitRun } from "./git-run.ts";
import type { Checkout } from "./checkouts.ts";

/** Every folder an epic sat in before the store's upgrade to version 5: the one folder first, then the old ones. */
const EPIC_DIRS = [EPICS_DIR, ...OLD_EPIC_DIRS] as const;

/** The folder, from the checkout's root, where a cloud story's record was once a file: `<id>.json`. */
export const LEGACY_CLOUD_DIR = tmpRel("state", "queues", "cloud");

/** The ids with a cloud record in a file of the old format under `root`, sorted; the files are listed and not read. */
export function legacyCloudIds(root: Checkout): string[] {
  const dir = join(root, LEGACY_CLOUD_DIR);
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((name) => name.endsWith(".json"))
    .map((name) => name.slice(0, -".json".length))
    .sort();
}

/**
 * The number on the **Priority:** line of the epic at `file`, where it still has one; null when it has none. The file
 * is the one `listed` found, in the one folder or an old one, since a checkout before version 5 keeps its epics there.
 */
function epicPriority(file: string): number | null {
  const line = readFileSync(file, "utf8").match(/^\*\*Priority:\*\*(.*)$/m);
  const m = line?.[1]!.match(/^\s*(-?\d+(?:\.\d+)?)\b/);
  return m ? Number(m[1]) : null;
}

/** Who set a priority, as the commit that last changed it tells. */
export type LegacyBy = "user" | "ui" | "agent" | "runner-carryover" | "auditor";

/** A priority, who set it, and when (an ISO time); `at` is null only for a file git has no commit of, as every file is where there is no repository or no commit yet. */
export type LegacyPriority = { value: number; by: LegacyBy; at: string | null };

/** A story by its id, or an epic by its file name with `.md`. */
export type LegacySubject = { kind: "story" | "epic"; id: string };

/** One story file: its folder (repo-relative), its run or why it did not parse, its priority, and its first commit's time. */
export type LegacyStory = { id: string; folder: string; run: RunResult; priority: LegacyPriority | null; skipRetro: boolean; created: string | null };

/** One epic file: its name with `.md`, its folder (repo-relative), its priority, and its first commit's time. */
export type LegacyEpic = { file: string; folder: string; priority: LegacyPriority | null; created: string | null };

/**
 * A second file of a story or an epic that has one in an earlier folder. Only the first is read, so the values of
 * `file` are in no story and no epic of the result; `kept` is the file that was read. Both paths are repo-relative.
 */
export type LegacyTwin = { kind: "story" | "epic"; id: string; file: string; kept: string };

/** What `readLegacy` returns. */
export type Legacy = {
  /** Every story that parsed, by file name across both story folders. */
  stories: LegacyStory[];
  /** Every `.md` file of the epic folders, by folder and then by name. */
  epics: LegacyEpic[];
  /** Ids of story files that did not parse. */
  unparsed: string[];
  /** What is wrong with the story files, one line each, but for a file found in two folders, which is in `twins`. */
  problems: string[];
  /** Each story file and each epic file that was not read, since an earlier folder has one of its name. */
  twins: LegacyTwin[];
  /** Each priority no commit was found for: it reads as the user's, dated by the file's first commit. */
  undated: LegacySubject[];
  /** What a move out of the files must wait for: the ids with a cloud record, and the `origin/run/*` branches. */
  blocking: { cloud: string[]; branches: string[] };
};

const posix = (path: string): string => path.replace(/\\/g, "/");
const iso = (seconds: number | null): string | null => (seconds === null ? null : new Date(seconds * 1000).toISOString());

/** How the runner UI's commit of a priority reads: `<file>: priority <value> (runner UI)`. */
const UI_PRIORITY_SUBJECT = /: priority \S+ \(runner UI\)$/;

/**
 * Who set the priority a commit changed. The auditor's and the runner's carryover commits are known by their subjects;
 * any other commit with an AI's mark is an agent's. The runner UI commits with no such mark, so its subject is read
 * only after that test, and a commit with none of these is the user's.
 */
function priorityBy(subject: string, coAuthors: string): LegacyBy {
  if (setsPriorityByRule(subject)) return subject.startsWith(PRIORITY_COMMIT_PREFIX.audit) ? "auditor" : "runner-carryover";
  if (aiCommit(subject, coAuthors)) return "agent";
  return UI_PRIORITY_SUBJECT.test(subject.trimEnd()) ? "ui" : "user";
}

type PriorityCommit = { by: LegacyBy; at: string };

/**
 * The last commit that changed a line matching `pattern` in each of the files `rels` (repo-relative), from one
 * `git log -G`. With `moves` false the result is keyed by the path, and a file is read at its own path only. With
 * `moves` true a commit that only moved a file between the paths given is not one that changed the line, and the
 * result is keyed by file name, which a move keeps. A file with no such commit is left out. Throws when git fails.
 */
function priorityCommits(root: Checkout, pattern: string, rels: readonly string[], moves: boolean, git: GitRun): Map<string, PriorityCommit> {
  const out = new Map<string, PriorityCommit>();
  if (!rels.length) return out;
  const format = `--format=%x00%ct%x01%(trailers:key=${ATTRIBUTION.key},valueonly,separator=%x20)%x01%s`;
  const log = git(root, "log", "--relative", ...(moves ? ["-M"] : []), `-G${pattern}`, format, "--name-only", "--", ...rels);
  if (!log.ok) throw new Error(`git log -G${pattern} failed in ${root} (${log.reason}): ${log.out}`);
  for (const chunk of log.out.split("\0").slice(1)) {
    const [head, ...files] = chunk.split("\n");
    const [time, coAuthors, subject] = head!.split("\x01") as [string, string, string];
    const commit = { by: priorityBy(subject, coAuthors), at: iso(Number(time))! };
    for (const file of files) {
      const key = moves ? basename(file) : file;
      if (key && !out.has(key)) out.set(key, commit);
    }
  }
  return out;
}

/** The `origin/run/*` branches `git branch -r` lists, sorted. Throws when git fails. */
function remoteRunBranches(root: Checkout, git: GitRun): string[] {
  const branches = git(root, "branch", "-r");
  if (!branches.ok) throw new Error(`git branch -r failed in ${root} (${branches.reason}): ${branches.out}`);
  return branches.out
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.startsWith("origin/run/") && !line.includes(" -> "))
    .sort();
}

type Listed = { first: Map<string, string>; twins: { name: string; kept: string; dir: string }[] };

/**
 * The `.md` files of the folders `dirs` (repo-relative), read in that order: each name with the first folder that has
 * it, and each later file of a name already met, with the folder that was first (`kept`) and its own (`dir`).
 */
function listed(root: Checkout, dirs: readonly string[]): Listed {
  const out: Listed = { first: new Map(), twins: [] };
  for (const dir of dirs) {
    const folder = join(root, dir);
    for (const name of existsSync(folder) ? readdirSync(folder).filter((f) => f.endsWith(".md")).sort() : []) {
      const kept = out.first.get(name);
      if (kept === undefined) out.first.set(name, dir);
      else out.twins.push({ name, kept, dir });
    }
  }
  return out;
}

/** What git says of a folder that is in no repository. */
const NO_REPOSITORY = /not a git repository/i;

/**
 * What git holds for the folder `root`: `none` when it is in no repository, `empty` when its repository has no commit
 * yet, else `commits`. Throws when git answers neither question (git did not start, a repository it cannot read).
 */
function history(root: Checkout, git: GitRun): "none" | "empty" | "commits" {
  const inside = git(root, "rev-parse", "--is-inside-work-tree");
  if (!inside.ok) {
    if (inside.reason === "other" && NO_REPOSITORY.test(inside.out)) return "none";
    throw new Error(`git rev-parse --is-inside-work-tree failed in ${root} (${inside.reason}): ${inside.out}`);
  }
  const head = git(root, "rev-parse", "--verify", "HEAD");
  if (head.ok) return "commits";
  if (head.reason === "no-such-ref") return "empty";
  throw new Error(`git rev-parse --verify HEAD failed in ${root} (${head.reason}): ${head.out}`);
}

/** A story file's three values the store now holds. */
type OldValues = { status: StoryStatus; priority: number | null; skipRetro: boolean };

/**
 * The status, priority and `skipRetro` of a story file's frontmatter, or what is wrong with one of them. A key the
 * file leaves out reads as a new story's value: `todo`, no priority, and a retro that is not skipped.
 */
function oldValues(front: Record<string, unknown>): OldValues | string {
  const { status = "todo", priority = null, skipRetro = false } = front;
  if (!STORY_STATUSES.includes(status as StoryStatus)) return `status \`${String(status)}\` is not one of ${STORY_STATUSES.join(", ")}`;
  if (priority !== null && !(typeof priority === "number" && Number.isFinite(priority))) return "`priority` must be a number or null";
  if (typeof skipRetro !== "boolean") return "`skipRetro` must be true or false, or left out";
  return { status: status as StoryStatus, priority, skipRetro };
}

/** The run of the story whose file is `path`: its state file beside it (none reads as `{}`) and `status`, parsed together. */
function runOf(root: Checkout, id: string, path: string, spec: StorySpec, status: StoryStatus): RunResult {
  const file = join(dirname(path), `${id}.state.json`);
  let state: unknown = {};
  if (existsSync(file)) {
    try {
      state = JSON.parse(readFileSync(file, "utf8"));
    } catch (e) {
      if (!(e instanceof SyntaxError)) throw e;
      return { ok: false, problem: { file: relative(root, file), issues: [`not JSON: ${(e as Error).message}`] } };
    }
  }
  if (typeof state !== "object" || state === null || Array.isArray(state)) return { ok: false, problem: { file: relative(root, file), issues: ["(root): not a JSON object"] } };
  // life write: a story read from the files of before the store, which migrate copies into it
  return parseRun(root, id, { id, spec, life: { ...state, status } });
}

/**
 * The backlog of the checkout at `root` as its files and its history hold it. It reads the files themselves and no
 * store, so it gives the same answer whatever store the folder has. A story in the open folder is dated and its
 * priority traced at its own path, as `next` and `refine` did; a done story and an epic are followed across the
 * folders they moved between. A file whose name an earlier folder has is not read: it is a twin. Never throws on a
 * file's content. A folder in no repository, or in one with no commit yet, has no history to read: every priority
 * there is the user's and undated, and no file has a first commit. Throws when a git command fails for any other
 * reason. `git` runs every git command, the first commit's (`firstCommit`) too.
 */
export function readLegacy(root: Checkout, git: GitRun = realGit): Legacy {
  const files = loadFiles(root, new Date());
  // The files' reader takes the first file of a story id and reports each later one in these words: here it is a twin.
  const storyTwins = listed(root, STORY_DIRS).twins;
  const twinLines = new Set(storyTwins.map((t) => `story \`${t.name.slice(0, -3)}\`: a file in both \`${t.kept}/\` and \`${t.dir}/\``));
  const problems = files.problems.filter((line) => !twinLines.has(line));
  const unparsed = [...files.unparsed];
  const twins = storyTwins.map((t): LegacyTwin => ({ kind: "story", id: t.name.slice(0, -3), file: `${t.dir}/${t.name}`, kept: `${t.kept}/${t.name}` }));
  const undated: LegacySubject[] = [];
  const held = history(root, git);
  const traced = (pattern: string, rels: readonly string[], moves: boolean): Map<string, PriorityCommit> => (held === "commits" ? priorityCommits(root, pattern, rels, moves, git) : new Map());
  /** The time of `file`'s first commit; with no history there is none, and git is not asked. */
  const first = (file: string, follow: boolean): string | null => (held === "commits" ? iso(firstCommit(root, file, follow, git)) : null);

  const placed: { story: StoryFile; old: OldValues; file: string; folder: string }[] = [];
  for (const story of files.stories) {
    const folder: string = story.done ? DONE_STORIES_DIR : STORIES_DIR;
    const file = join(root, folder, `${story.id}.md`);
    const old = oldValues(parseStoryText(readFileSync(file, "utf8")).front);
    if (typeof old === "string") {
      problems.push(`story \`${story.id}\`: ${old}`);
      unparsed.push(story.id);
      continue;
    }
    const home = old.status === "done" ? DONE_STORIES_DIR : STORIES_DIR;
    if (folder !== home) problems.push(`story \`${story.id}\`: status \`${old.status}\` belongs in \`${home}/\`, not \`${folder}/\` (move it and its state file with \`git mv\`)`);
    placed.push({ story, old, file, folder });
  }
  const open = placed.filter((s) => s.folder === STORIES_DIR);
  const moved = placed.filter((s) => s.folder !== STORIES_DIR);
  const storyPattern = '"priority":';
  const atPath = traced(storyPattern, open.map((s) => posix(relative(root, s.file))), false);
  const byName = traced(storyPattern, moved.flatMap((s) => [STORIES_DIR, DONE_STORIES_DIR].map((dir) => `${dir}/${s.story.id}.md`)), true);

  const priority = (subject: LegacySubject, value: number | null, commit: PriorityCommit | undefined, created: string | null): LegacyPriority | null => {
    if (value === null) return null;
    if (commit) return { value, ...commit };
    undated.push(subject);
    return { value, by: "user", at: created };
  };

  const stories = placed.map(({ story, old, file, folder }): LegacyStory => {
    const isOpen = folder === STORIES_DIR;
    const created = first(file, !isOpen);
    const commit = isOpen ? atPath.get(posix(relative(root, file))) : byName.get(`${story.id}.md`);
    const { done: _done, ...front } = story;
    const spec: StorySpec = { ...front, priority: old.priority, ...(old.skipRetro ? { skipRetro: true } : {}) };
    return { id: story.id, folder, run: runOf(root, story.id, file, spec, old.status), priority: priority({ kind: "story", id: story.id }, old.priority, commit, created), skipRetro: old.skipRetro, created };
  });

  // An epic's name once, in the folder `epicPriority` reads it from: the first of the epic folders that has it.
  const epicFiles = listed(root, EPIC_DIRS);
  const epicFolders = epicFiles.first;
  for (const t of epicFiles.twins) twins.push({ kind: "epic", id: t.name, file: `${t.dir}/${t.name}`, kept: `${t.kept}/${t.name}` });
  const epicCommits = traced("^\\*\\*Priority:\\*\\*",[...epicFolders.keys()].flatMap((name) => EPIC_DIRS.map((dir) => `${dir}/${name}`)), true);
  const epics = [...epicFolders].map(([file, folder]): LegacyEpic => {
    const created = first(join(root, folder, file), true);
    return { file, folder, priority: priority({ kind: "epic", id: file }, epicPriority(join(root, folder, file)), epicCommits.get(file), created), created };
  });

  // A repository with no commit can still have fetched a remote's branches, so only a folder in none is not asked.
  const blocking = { cloud: legacyCloudIds(root), branches: held === "none" ? [] : remoteRunBranches(root, git) };
  return { stories, epics, unparsed, problems, twins, undated, blocking };
}
