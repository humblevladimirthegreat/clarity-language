// What the tests of a story run in the cloud share: the stories a test puts under its root with their seeded store
// (`lone`, `inEpic`, `putEpic`, `put`), and the fakes of the watcher and the landing (`watchFakes`), which answer git,
// the merge, the fire and the clock, so no test needs a network.

import { mkdirSync, writeFileSync, rmSync, existsSync } from "node:fs";
import { join } from "node:path";
import { storyFileText, type StoryFile } from "./backlog-files.ts";
import { seedRoot } from "./backlog-store-seed.ts";
import { type Story, type StoryState, storyText } from "./backlog.ts";
import { runCheckout } from "./checkouts.ts";
import { EPICS_READY_DIR, STORIES_DIR, DONE_STORIES_DIR } from "./plan-paths.ts";
import type { StoryRun } from "./run-queue-life.ts";
import type { GitResult } from "./run-queue-procs.ts";
import type { Routine, FireResult } from "./run-story-fire.ts";
import type { WatchDeps } from "./run-story-land.ts";

export type StorySpec = Partial<Omit<Story, "id" | "body">> & { body?: string };

/** A lone story, ready and cloud-safe by default (todo, priority 1, `cloud: true`, a design authority line). */
export function lone(id: string, spec: StorySpec = {}): Story {
  const { body, ...front } = spec;
  return { status: "todo", epic: null, priority: 1, after: [], related: [], size: 1, defer_until: null, cloud: true, ...front, id, body: body ?? "The spec.\n\n**Design authority:** *none*.\n" };
}

export const inEpic = (id: string, spec: StorySpec = {}): Story => lone(id, { epic: "e.md", body: "The part.\n", ...spec });

/** The ready epic `e.md`'s file, with no priority in it: the store holds that. */
export function putEpic(root: string): void {
  const epic = join(root, EPICS_READY_DIR, "e.md");
  mkdirSync(join(epic, ".."), { recursive: true });
  writeFileSync(epic, "# e.md\n\n**Status:** READY\n\n## Problem\n");
}

/** The stories a test put under its root so far, each with the state its record was seeded with. */
export type Known = Map<string, { story: Story; state: StoryState }>;

/**
 * Puts `list` among the stories of `root` that a test put before (`known`): each one's file, with no state in it, in
 * the folder its status belongs in, and the store of `root` seeded with a record per story so far, in its state of
 * `states`, else a plan of one phase for a story planned or running, and with epic `e.md` at priority 1 once it has a file.
 */
export function put(root: string, known: Known, list: Story[], states: Record<string, StoryState> = {}): void {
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
  const epics = existsSync(join(root, EPICS_READY_DIR, "e.md")) ? { "e.md": 1 } : {};
  seedRoot(root, all.map((k) => k.story), Object.fromEntries(all.map((k) => [k.story.id, k.state])), epics);
}

export const ROUTINE: Routine = { id: "trig_1", token: "sk-secret" };

/** The branch `run/<id>` on a fake `origin`: its tip, story status and state file. */
type FakeBranch = { tip: string; status: Story["status"]; state: StoryState };

export type WatchWorld = {
  deps: WatchDeps;
  fires: string[];
  gitCalls: string[][];
  merged: StoryRun[];
  worktrees: string[];
  lines: string[];
};

/**
 * Fakes for the watcher: `ls-remote` answers each poll with the next of `tips` (the last one again once they run out,
 * null for no branch), `show` reads `branches` by the tip fetched last, a push of `main` fails when `pushFails`,
 * `merge` runs `mergeFn`, `main` is `ahead` commits past `origin/main`, the routine's fire answers with `fire` (else a
 * new session), each pause first runs `onPause` with its count, and the `ends`-th pause ends the loop by throwing `end`.
 * The landing's pid is `pid` (777 by default).
 * `lsRemote`, when set, answers `ls-remote` in place of `tips`; `now` is the clock (12:00 by default).
 */
export function watchFakes(o: {
  tips: (string | null)[];
  branches: Record<string, FakeBranch>;
  pushFails?: boolean;
  mergeFn?: (s: StoryRun) => Promise<string | null | void>;
  ends?: number;
  ahead?: number;
  fire?: () => FireResult;
  onPause?: (n: number) => void;
  pid?: number;
  lsRemote?: (args: string[]) => GitResult;
  now?: () => Date;
}): WatchWorld {
  const fires: string[] = [];
  const gitCalls: string[][] = [];
  const merged: StoryRun[] = [];
  const worktrees: string[] = [];
  const lines: string[] = [];
  let polls = 0;
  let pauses = 0;
  let fetched: string | null = null;
  const current = () => o.tips[Math.min(polls - 1, o.tips.length - 1)] ?? null;
  const git = (_cwd: string, ...args: string[]): GitResult => {
    gitCalls.push(args);
    const [cmd] = args;
    if (cmd === "ls-remote") {
      polls++;
      if (o.lsRemote) return o.lsRemote(args);
      const tip = current();
      return { ok: true, out: tip ? `${tip}\trefs/heads/run/w` : "" };
    }
    if (cmd === "fetch") {
      fetched = current() ?? o.tips.find((t) => t !== null) ?? null;
      return { ok: true, out: "" };
    }
    if (cmd === "rev-parse") return fetched ? { ok: true, out: fetched } : { ok: false, out: "unknown revision", reason: "no-such-ref" };
    if (cmd === "show") {
      const b = fetched ? o.branches[fetched] : undefined;
      if (!b) return { ok: false, out: "no such path", reason: "other" };
      if (args[1]!.endsWith(".state.json")) return { ok: true, out: JSON.stringify(b.state) };
      return { ok: true, out: storyText(lone("w", { status: b.status })) };
    }
    if (cmd === "rev-list") return { ok: true, out: String(o.ahead ?? 0) };
    if (cmd === "push" && args[2] === "main" && o.pushFails) return { ok: false, out: "! [rejected] main -> main (fetch first)", reason: "other" };
    return { ok: true, out: "" };
  };
  const deps: WatchDeps = {
    git,
    // Untrimmed: the fake's answers, each with the newline git ends its output with, in the same call list.
    gitRaw: (cwd, ...args) => {
      const r = git(cwd, ...args);
      return r.ok && r.out !== "" && !r.out.endsWith("\n") ? { ok: true, out: `${r.out}\n` } : r;
    },
    makeWorktree: (id, start) => {
      worktrees.push(`${id} ${start}`);
      return { ok: true, out: "" };
    },
    worktree: (id) => runCheckout(`/wt/${id}`),
    merge: async (story) => {
      merged.push(story);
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
  };
  return { deps, fires, gitCalls, merged, worktrees, lines };
}

/** The phases of the plan a branch's state names. */
export const PHASES = ["P1", "P2"];

export const RETRO: StoryState = { phase: "P2", spent: [{ step: "P1", points: 2 }, { step: "retro", points: 1 }] };
