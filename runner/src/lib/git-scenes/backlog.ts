/**
 * The git scenes of `backlog.ts` (`git-scene.ts`): `next`'s tie between top-level epics broken by each epic file's
 * first commit, on commits made at given days, and a backlog whose epic has no priority, on a repo with no commit.
 * The backlog fixture lives here, so the scene's hash covers it; the test builds its own checkouts with it.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";

import { type Backlog, loadBacklog, next, type Story, type StoryState, validate } from "../backlog.ts";
import { type StoryFile, storyFileText, writeStoryFile } from "../backlog-files.ts";
import { forgetStore } from "../backlog-store-for.ts";
import { seedRoot } from "../backlog-store-seed.ts";
import { type Checkout, mainCheckout } from "../checkouts.ts";
import { defineScenes, type SceneSetup } from "../git-scene.ts";
import type { GitRun } from "../git-run.ts";
import { DONE_STORIES_DIR, EPICS_DIR, epicFile, storyId } from "../plan-paths.ts";

export type StorySpec = Partial<Omit<Story, "id" | "body">> & { body?: string };

/** A story in an epic unless `epic: null`, in area `tooling` at effort `high` and not cloud-safe unless `spec` says otherwise; ready by default (todo, priority 1). */
export function story(id: string, spec: StorySpec = {}): Story {
  const { body, ...front } = spec;
  return { status: "todo", epic: "e.md", priority: 1, after: [], related: [], effort: "high", size: 1, defer_until: null, cloud: false, areas: ["tooling"], ...front, id: storyId(id), body: body ?? "The part.\n\n## Definition of Done\n\n- The part is done.\n" };
}

export const lone = (id: string, spec: StorySpec = {}): Story => story(id, { epic: null, body: "The spec.\n\n**Design authority:** *none*.\n\n## Definition of Done\n\n- The spec holds.\n", ...spec });

export function epic(name: string, header: string): [string, string] {
  return [`${EPICS_DIR}/${name}`, `# ${name}\n\n**Status:** READY\n${header}\n## Problem\n`];
}

/** `s` as the file it is written as: none of its state, and `done` for a story that is done. */
export function fileOf(s: Story): StoryFile {
  const { status, priority: _priority, skipRetro: _skipRetro, created: _created, ...front } = s;
  // A story's optional keys may be undefined, which a file's may not; the writer leaves those out.
  return { ...front, done: status === "done" } as StoryFile;
}

/** The run a seeded story that is planned, running or finishing has. */
const UNDER_WAY: StoryState = { phases: ["1"], phase: "1", rest: false };
const PRIORITY_LINE = /^\*\*Priority:\*\* (\S+)\n/m;

/** An epic file's text as written: its **Priority:** line seeds the store and is left out. */
const written = (text: string): string => text.replace(PRIORITY_LINE, "");

/**
 * The backlog of the checkout `root`, with `files` and `stories` written and its store seeded with each story's
 * status, priority and `skipRetro`. An epic's priority is its record's: the **Priority:** line of a file here seeds
 * the store and is left out of the file.
 */
export function layBacklog(root: Checkout, stories: Story[], files: [string, string][] = [epic("e.md", "**Priority:** 1\n")]): Backlog {
  const epics: Record<string, number | null> = {};
  for (const [rel, text] of files) {
    mkdirSync(join(root, rel, ".."), { recursive: true });
    const priority = text.match(PRIORITY_LINE);
    if (priority) epics[basename(rel)] = Number(priority[1]);
    writeFileSync(join(root, rel), written(text));
  }
  for (const s of stories) {
    const file = fileOf(s);
    if (!file.done) writeStoryFile(root, file);
    else {
      mkdirSync(join(root, DONE_STORIES_DIR), { recursive: true });
      writeFileSync(join(root, DONE_STORIES_DIR, `${s.id}.md`), storyFileText(file));
    }
  }
  const states = Object.fromEntries(stories.filter((s) => s.status !== "todo" && s.status !== "done").map((s) => [s.id, UNDER_WAY]));
  seedRoot(root, stories, states, epics);
  const backlog = loadBacklog(root, new Date());
  backlog.today = "2026-12-05";
  return backlog;
}

/** Two top-level epics of priority 1, each with a body of its own (so `--follow` takes neither for the other), and a story in each. */
const TIED: [string, string][] = [epic("a.md", "**Priority:** 1\n\nThe first epic's own design, unlike any other.\n"), epic("z.md", "**Priority:** 1\n\nA second, quite different body of text.\n")];
const TIED_STORIES = (): Story[] => [story("a1", { epic: "a.md" }), story("z1", { epic: "z.md" })];

/** Commits epic `name` of {@link TIED}, as written, at `time` (the author's date; {@link datesAsWritten} makes it the committer's too). */
function commitEpic(s: SceneSetup, name: string, time: string): void {
  const [rel, text] = TIED.find(([path]) => path.endsWith(`/${name}`))!;
  s.write({ [rel]: written(text) });
  s.git("add", "-A");
  s.git("commit", "-q", "-m", name, `--date=${time}`);
}

/** Rewrites every commit's committer date to its author date: the recorder fixes both, and `git log --format=%ct` reads the committer's. */
const datesAsWritten = (s: SceneSetup): void => void s.git("rebase", "-q", "--root", "--committer-date-is-author-date");

/** `build`'s result on {@link TIED}'s backlog in `root`, `next` asking `git` (its calls kept); the store forgotten after. */
function onTied<T>(root: string, git: GitRun, build: (b: Backlog, nextId: () => string | undefined, calls: string[]) => T): T {
  const at = mainCheckout(root);
  const calls: string[] = [];
  const run: GitRun = (cwd, ...args) => (calls.push(args.join(" ")), git(cwd, ...args));
  try {
    const b = layBacklog(at, TIED_STORIES(), TIED);
    return build(b, () => next(b, { git: run }).story?.id, calls);
  } finally {
    forgetStore(at);
  }
}

export const SCENES = defineScenes("backlog", {
  /**
   * `z.md` first committed on 2026-01-01 and `a.md` on 2026-02-01: the story `next` gives with the epics' record times
   * (no git asked), and with none.
   */
  olderFirst: {
    repo: {},
    setup: (s) => {
      commitEpic(s, "z.md", "2026-01-01T00:00:00Z");
      commitEpic(s, "a.md", "2026-02-01T00:00:00Z");
      datesAsWritten(s);
    },
    run: ({ root, git }) =>
      onTied(root, git, (b, nextId, calls) => {
        const withTimes = { next: nextId(), calls: calls.length };
        for (const e of b.epics.values()) e.created = null;
        return { withTimes, byCommit: nextId(), calls };
      }),
  },
  /**
   * Both epic files first committed on 2026-02-01: the story `next` gives with no record times, then as `z.md`'s time
   * is set to 2026-01-15 and `a.md`'s to 2026-01-10, then 2026-02-02.
   */
  sameDay: {
    repo: {},
    setup: (s) => {
      commitEpic(s, "a.md", "2026-02-01T00:00:00Z");
      commitEpic(s, "z.md", "2026-02-01T00:00:00Z");
      datesAsWritten(s);
    },
    run: ({ root, git }) =>
      onTied(root, git, (b, nextId, calls) => {
        for (const e of b.epics.values()) e.created = null;
        const tie = nextId();
        const tieCalls = [...calls];
        b.epics.get(epicFile("z.md"))!.created = "2026-01-15T00:00:00.000Z";
        const zTime = nextId();
        b.epics.get(epicFile("a.md"))!.created = "2026-01-10T00:00:00.000Z";
        const aEarlier = nextId();
        b.epics.get(epicFile("a.md"))!.created = "2026-02-02T00:00:00.000Z";
        return { tie, tieCalls, zTime, aEarlier, aLater: nextId() };
      }),
  },
  /** Story `s` in epic `n.md`, which has no priority, and lone story `l` with none, on a repo with no commit. */
  noPriority: {
    repo: {},
    run: ({ root, git }) => {
      const at = mainCheckout(root);
      try {
        const b = layBacklog(at, [story("s", { epic: "n.md" }), lone("l", { priority: null })], [epic("n.md", "")]);
        const n = next(b, { git });
        return { story: n.story?.id ?? null, noPriority: n.noPriority.map((i) => i.name), problems: validate(b) };
      } finally {
        forgetStore(at);
      }
    },
  },
});
