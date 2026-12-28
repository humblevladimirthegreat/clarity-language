// What the tests of a story run in the cloud share: the stories a test puts under its root with their seeded store
// (`lone`, `inEpic`, `putEpic`, `put`), and the fakes of the watcher and the landing (`watchFakes`), which answer git,
// the merge, the fire and the clock, so no test needs a network. The fake `origin` serves a branch's story file and
// the two files a cloud session keeps on its branch: the story's record file and the run's log.

import { mkdirSync, writeFileSync, rmSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { mock } from "node:test";
import { storyFileText, type StoryFile } from "./backlog-files.ts";
import { type Cloud, newStoryRecord, type StoryRecord } from "./backlog-record.ts";
import { branchFileText } from "./backlog-store-branch.ts";
import { storeFor } from "./backlog-store-for.ts";
import { SEED_AT, SEED_VERSION, seedCloud, seedRoot } from "./backlog-store-seed.ts";
import { type Story, type StoryState, storyText } from "./backlog.ts";
import { type Checkout, runCheckout } from "./checkouts.ts";
import { phaseStep } from "./backlog-schemas.ts";
import { DONE_STORIES_DIR, epicFile, epicPath, phaseName, STORIES_DIR, storyId } from "./plan-paths.ts";
import type { StoryRun } from "./run-queue-life.ts";
import type { GitResult, GitRun } from "./git-run.ts";
import type { Routine, FireResult } from "./run-story-fire.ts";
import type { WatchDeps } from "./run-story-land.ts";

export type StorySpec = Partial<Omit<Story, "id" | "body">> & { body?: string };

/** A lone story, ready and cloud-safe by default (todo, priority 1, `cloud: true`, a design authority line). */
export function lone(id: string, spec: StorySpec = {}): Story {
  const { body, ...front } = spec;
  return { status: "todo", epic: null, priority: 1, after: [], related: [], size: 1, defer_until: null, cloud: true, ...front, id: storyId(id), body: body ?? "The spec.\n\n**Design authority:** *none*.\n\n## Definition of Done\n\n- The spec holds.\n" };
}

export const inEpic = (id: string, spec: StorySpec = {}): Story => lone(id, { epic: "e.md", body: "The part.\n\n## Definition of Done\n\n- The part is done.\n", ...spec });

/** The ready epic `e.md`'s file, with no priority in it: the store holds that. */
export function putEpic(root: Checkout): void {
  const epic = epicPath(root, epicFile("e.md"));
  mkdirSync(join(epic, ".."), { recursive: true });
  writeFileSync(epic, "# e.md\n\n**Status:** READY\n\n## Problem\n");
}

/** The stories a test put under its root so far, each with the state its record was seeded with. */
export type Known = Map<string, { story: Story; state: StoryState }>;

/** The lists `put` has seeded a store for: a later `put` of one reads that store before it seeds the next. */
const seededFor = new WeakSet<Known>();

/**
 * Puts `list` among the stories of `root` that a test put before (`known`): each one's file, with no state in it, in
 * the folder its status belongs in, and the store of `root` seeded with a record per story so far, in its state of
 * `states`, else a plan of one phase for a story planned or running, and with epic `e.md` at priority 1 once it has a file.
 * A story that was in the cloud in the store seeded before stays there, with the same `cloud` part; the store's events
 * start over.
 */
export function put(root: Checkout, known: Known, list: Story[], states: Record<string, StoryState> = {}): void {
  for (const story of list) {
    const state = states[story.id] ?? (story.status === "planned" || story.status === "running" ? { phases: ["1"], phase: "1" } : {});
    known.set(story.id, { story, state });
    for (const dir of [STORIES_DIR, DONE_STORIES_DIR]) rmSync(join(root, dir, `${story.id}.md`), { force: true });
    const done = story.status === "done";
    const dir = join(root, done ? DONE_STORIES_DIR : STORIES_DIR);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, `${story.id}.md`), storyFileText({ ...story, done } as unknown as StoryFile));
  }
  const all = [...known.values()];
  const epics = existsSync(epicPath(root, epicFile("e.md"))) ? { "e.md": 1 } : {};
  const clouds: [string, Cloud][] = [];
  if (seededFor.has(known)) {
    for (const [id, record] of Object.entries(storeFor(root).dump().stories)) {
      const cloud = (record as Partial<StoryRecord> | null)?.cloud;
      if (cloud) clouds.push([id, cloud]);
    }
  }
  seedRoot(root, all.map((k) => k.story), Object.fromEntries(all.map((k) => [k.story.id, k.state])), epics);
  seededFor.add(known);
  for (const [id, cloud] of clouds) seedCloud(root, id, cloud);
}

export const ROUTINE: Routine = { id: "trig_1", token: "sk-secret" };

/** The branch `run/<id>` on a fake `origin`: its tip, story status and the run part of its record. */
type FakeBranch = { tip: string; status: Story["status"]; state: StoryState };

/**
 * The two files a cloud session keeps on its branch, as one tip holds them. `record` is the record file's whole text,
 * or null for a tip that holds none; left out, the file is the one a session would write for the tip's entry in
 * `branches` (`recordFileText`), and missing when the tip has no such entry. `log` is the log file's whole text; left
 * out, the tip holds no log.
 */
export type FakeFiles = { record?: string | null; log?: string };

/**
 * The text of story `id`'s record file on its run branch for a lifecycle of `status` and `state`: the story's record
 * with nothing else set, as a branch file. Nothing is checked, so a state no story can be in gives a file whose record
 * is not valid.
 */
export function recordFileText(id: string, status: Story["status"], state: StoryState): string {
  return branchFileText(id, { ...newStoryRecord(SEED_AT), life: { ...state, status } } as StoryRecord, SEED_VERSION);
}

/** The commit a fake `git commit-tree` makes: what `watchFakes` answers a branch commit with. */
export const FAKE_COMMIT = "c0ffee0000000000000000000000000000000001";

export type WatchWorld = {
  deps: WatchDeps;
  fires: string[];
  gitCalls: string[][];
  merged: StoryRun[];
  worktrees: string[];
  lines: string[];
  /** Each launcher the optimize after a landing ran, as `<cwd> <log> <command> <args>`. */
  optimizes: string[];
};

/** The `spent` entry the fakes' measure of an optimize after a landing hands back. */
export const LANDED_OPTIMIZE = { step: "optimize" as const, usd: 0.25 };

/**
 * Fakes for the watcher: `ls-remote` answers each poll with the next of `tips` (the last one again once they run out,
 * null for no branch), `show` reads `branches` by the tip fetched last, a push of `main` fails when `pushFails`,
 * `merge` runs `mergeFn`, `main` is `ahead` commits past `origin/main`, the routine's fire answers with `fire` (else a
 * new session), each pause first runs `onPause` with its count, and the `ends`-th pause ends the loop by throwing `end`.
 * The landing's pid is `pid` (777 by default).
 * `real`, when set, is git itself (a scene's runners, `git-scene.ts`), in place of every answer below; each call is
 * still kept in `gitCalls`, and the throwaway folder of a branch commit goes after `worktree remove`, as git removes
 * it, since a replay removes nothing.
 * `lsRemote`, when set, answers `ls-remote` in place of `tips`; `now` is the clock (12:00 by default). The optimize
 * after a landing runs no launcher: it keeps each run in `optimizes` and exits `optimizeExit` (0 by default; null for
 * one that did not start), and its measure hands back `LANDED_OPTIMIZE`.
 *
 * Git answers from what the test merged and pushed, as a real repo would: `merge-base --is-ancestor A main` holds only
 * for a commit the fake's `merge` merged (the start its run worktree was made from) and `A B` for `A` = `B`;
 * `ls-remote` of `origin`'s `main` names `main` once a push of `main` went through, and of `run/<id>` the run tip
 * until a push deletes the branch. A `fetch` of `run/<id>` fetches the run tip; any other `fetch` leaves it as it was.
 *
 * The record file and the log of a branch (`docs/plans/run-state/<id>/record.json` and `cloud.log`) are served by
 * tip: `show <commit>:<path>` of either reads `files` at that commit, or at the tip fetched last when the commit is
 * named `origin/run/<id>`. A tip with no entry in `files` holds the record file of its `branches` entry and no log
 * (`FakeFiles`). A file the tip does not hold fails as git's `show` does, naming the path. A `fetch` of `run/<id>` with
 * no tip to fetch fails as git does for a branch `origin` lacks.
 *
 * A branch commit goes through too: `rev-parse --verify` of a commit that is not `origin/run/<id>` answers with its
 * name, `commit-tree` with `FAKE_COMMIT`, and `worktree remove` deletes the throwaway folder the commit was built in.
 */
export function watchFakes(o: {
  tips: (string | null)[];
  branches: Record<string, FakeBranch>;
  files?: Record<string, FakeFiles>;
  pushFails?: boolean;
  mergeFn?: (s: StoryRun) => Promise<string | null | void>;
  ends?: number;
  ahead?: number;
  fire?: () => FireResult;
  onPause?: (n: number) => void;
  pid?: number;
  lsRemote?: (args: string[]) => GitResult;
  now?: () => Date;
  real?: { git: GitRun; gitRaw: GitRun };
  optimizeExit?: number | null;
}): WatchWorld {
  const fires: string[] = [];
  const optimizes: string[] = [];
  const gitCalls: string[][] = [];
  const merged: StoryRun[] = [];
  const worktrees: string[] = [];
  const lines: string[] = [];
  let polls = 0;
  let pauses = 0;
  let fetched: string | null = null;
  /** What the test merged into `main` (each merged run worktree's start), and what it pushed to `origin`. */
  const inMain = new Set<string>();
  const madeFrom = new Map<string, string>();
  let mainPushed = false;
  let runDeleted = false;
  const current = () => o.tips[Math.min(polls - 1, o.tips.length - 1)] ?? null;
  /** The text of the branch file `path` at `tip`, or null when the tip does not hold it. */
  const branchFile = (tip: string | null, path: string): string | null => {
    if (tip === null) return null;
    const files = o.files?.[tip] ?? {};
    if (basename(path) === "cloud.log") return files.log ?? null;
    if (files.record !== undefined) return files.record;
    const b = o.branches[tip];
    return b ? recordFileText(basename(dirname(path)), b.status, b.state) : null;
  };
  const git = mock.fn<GitRun>((_cwd, ...args) => {
    gitCalls.push(args);
    const [cmd] = args;
    if (cmd === "ls-remote") {
      if (o.lsRemote) {
        polls++;
        return o.lsRemote(args);
      }
      if (args[2] === "refs/heads/main") return { ok: true, out: mainPushed ? "main\trefs/heads/main" : "" };
      polls++;
      const tip = runDeleted ? null : current();
      return { ok: true, out: tip ? `${tip}\trefs/heads/run/w` : "" };
    }
    if (cmd === "merge-base" && args[1] === "--is-ancestor") {
      const [a, b] = [args[2]!, args[3]!];
      return a === b || (b === "main" && inMain.has(a)) ? { ok: true, out: "" } : { ok: false, out: "", reason: "other" };
    }
    if (cmd === "fetch") {
      if (args[2]?.startsWith("run/") !== true) return { ok: true, out: "" };
      fetched = current() ?? o.tips.find((t) => t !== null) ?? null;
      return fetched === null ? { ok: false, out: `fatal: couldn't find remote ref ${args[2]}`, reason: "no-such-ref" } : { ok: true, out: "" };
    }
    if (cmd === "rev-parse") {
      const name = args.at(-1)!;
      if (name.endsWith("^{commit}") && !name.startsWith("origin/run/")) return { ok: true, out: name.slice(0, -"^{commit}".length) };
      return fetched ? { ok: true, out: fetched } : { ok: false, out: "unknown revision", reason: "no-such-ref" };
    }
    if (cmd === "show") {
      const [commit, path] = [args[1]!.slice(0, args[1]!.indexOf(":")), args[1]!.slice(args[1]!.indexOf(":") + 1)];
      if (/\/run-state\/[^/]+\/(record\.json|cloud\.log)$/.test(path)) {
        const text = branchFile(commit.startsWith("origin/run/") ? fetched : commit, path);
        return text === null ? { ok: false, out: `fatal: path '${path}' does not exist in '${commit}'`, reason: "other" } : { ok: true, out: text };
      }
      const b = fetched ? o.branches[fetched] : undefined;
      if (!b) return { ok: false, out: "no such path", reason: "other" };
      if (args[1]!.endsWith(".state.json")) return { ok: true, out: JSON.stringify(b.state) };
      return { ok: true, out: storyText(lone("w", { status: b.status })) };
    }
    if (cmd === "rev-list") return { ok: true, out: String(o.ahead ?? 0) };
    if (cmd === "push" && args[2] === "main") {
      if (o.pushFails) return { ok: false, out: "! [rejected] main -> main (fetch first)", reason: "other" };
      mainPushed = true;
    }
    if (cmd === "push" && args[2] === "--delete" && args[3]?.startsWith("run/")) runDeleted = true;
    if (cmd === "commit-tree") return { ok: true, out: FAKE_COMMIT };
    // The folder a branch commit was built in is real, under the OS temp folder: gone with its worktree.
    if (cmd === "worktree" && args[1] === "remove") {
      const dir = args.at(-1)!;
      if (dirname(dir) === tmpdir() && basename(dir).startsWith("run-branch-")) rmSync(dir, { recursive: true, force: true });
    }
    return { ok: true, out: "" };
  });
  /** `run`, each call kept in `gitCalls`. */
  const kept = (run: GitRun): GitRun => (cwd, ...args) => {
    gitCalls.push(args);
    const r = run(cwd, ...args);
    if (args[0] === "worktree" && args[1] === "remove") rmSync(args.at(-1)!, { recursive: true, force: true });
    return r;
  };
  const deps: WatchDeps = {
    git: o.real ? kept(o.real.git) : git,
    // Untrimmed: the fake's answers, each with the newline git ends its output with, in the same call list.
    gitRaw: o.real
      ? kept(o.real.gitRaw)
      : mock.fn<GitRun>((cwd, ...args) => {
          const r = git(cwd, ...args);
          return r.ok && r.out !== "" && !r.out.endsWith("\n") ? { ok: true, out: `${r.out}\n` } : r;
        }),
    makeWorktree: (id, start) => {
      worktrees.push(`${id} ${start}`);
      madeFrom.set(id, start);
      return { ok: true, out: "" };
    },
    worktree: (id) => runCheckout(`/wt/${id}`),
    merge: async (story) => {
      merged.push(story);
      const start = madeFrom.get(story.id);
      if (start !== undefined) inMain.add(start);
      return (o.mergeFn ? await o.mergeFn(story) : null) ?? null;
    },
    pause: async () => {
      pauses++;
      o.onPause?.(pauses);
      if (pauses >= (o.ends ?? 1)) throw new Error("end");
    },
    now: o.now ?? (() => new Date("2026-12-07T12:00:00Z")),
    log: (line) => void lines.push(line),
    pid: o.pid ?? 777,
    pollMs: 1,
    fire: async (payload) => {
      fires.push(payload);
      return o.fire ? o.fire() : { ok: true, session: "session_w", url: "https://claude.ai/code/session_w" };
    },
    routine: () => ROUTINE,
    heldPollMs: 1,
    optimize: {
      runLogged: async (cwd, log, command, args) => {
        optimizes.push([cwd, log, command, ...args].join(" "));
        return o.optimizeExit === undefined ? 0 : o.optimizeExit;
      },
      measure: () => () => LANDED_OPTIMIZE,
    },
  };
  return { deps, fires, gitCalls, merged, worktrees, lines, optimizes };
}

/** The phases of the plan a branch's state names. */
export const PHASES = [phaseName("1"), phaseName("2")];

export const RETRO: StoryState = { phase: "2", spent: [{ step: phaseStep(phaseName(1)), points: 2 }, { step: "retro", points: 1 }] };
