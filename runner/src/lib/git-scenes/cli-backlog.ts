/**
 * The git scenes of `runner/src/backlog.ts` (`git-scene.ts`), the command line: `doctor`, `new` and `priority` in a
 * folder that is no git repository (every command fails), a priority staged from a run branch, and `follow-ups-prune
 * --stale` naming the commit that deleted a path; `backup` and `restore` in a clone with a bare origin; `migrate`,
 * written in a repo and dry in a folder that is no repo; `decide` committing answers; `review` committing the ledger
 * and a follow-up; and `done` committing the story's
 * move, with the ledger, the run state and the run worktree; `remove` committing the story file's deletion; `cut --now`
 * reading the handoff on the run branch; `abort` tagging and removing the run, requeued or cut back to an idea; and
 * `refill --urgent` committing an urgent refill beside an open full one. The checkout fixture lives here, so the scene's hash
 * covers it; the test builds its own checkouts with it.
 */
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { mock } from "node:test";
import { isDeepStrictEqual } from "node:util";

import { REPO_ROOT } from "../repo-paths.ts";
import { run } from "../../backlog.ts";
import { LEDGER_PATH } from "../../optimization-ledger.ts";
import type { Story, StoryState } from "../backlog.ts";
import { parseStoryFile, type StoryFile, storyFileSchema, storyFileText } from "../backlog-files.ts";
import { forgetStore, storeFor } from "../backlog-store-for.ts";
import { seedRoot } from "../backlog-store-seed.ts";
import { type Checkout, mainCheckout } from "../checkouts.ts";
import { defineScenes, must, type Scene, type SceneContext, type SceneSetup } from "../git-scene.ts";
import type { GitInputRun, GitRun } from "../git-run.ts";
import { AGENT_DECISIONS_LEDGER, DONE_STORIES_DIR, EPICS_DIR, EPICS_READY_DIR, EPICS_REFINING_DIR, epicFile, IDEAS_DIR, phaseName, PLANS_ACTIVE_DIR, RUN_STATE_DIR, STORIES_DIR, storyId } from "../plan-paths.ts";
import { holderOf } from "../live-process.mjs";
import { writeLock } from "../runner-lock.ts";
import { AGENT_DECISIONS_HEADER } from "../agent-decisions.ts";
import { snapshotGit } from "./backlog-snapshot.ts";

export type StorySpec = Partial<Omit<Story, "id" | "body">> & { body?: string };

/** A story in epic `e.md` unless `epic: null`; ready by default (todo, priority 1). */
export function story(id: string, spec: StorySpec = {}): Story {
  const { body, ...front } = spec;
  return { status: "todo", epic: "e.md", priority: 1, after: [], related: [], size: 1, defer_until: null, ...front, id: storyId(id), body: body ?? "The part.\n\n## Definition of Done\n\n- The part is done.\n" };
}

/** A lone story, in area `tooling` as the fixture epics are, unless `areas` says otherwise. */
export const lone = (id: string, spec: StorySpec = {}): Story => story(id, { epic: null, areas: ["tooling"], body: "The spec.\n\n**Design authority:** *none*.\n\n## Definition of Done\n\n- The spec holds.\n", ...spec });

/** What of `s` its file holds: every field but the record's. */
export function fileOf(s: Story): StoryFile {
  const { status, priority: _priority, skipRetro: _skipRetro, created: _created, id, body, ...front } = s;
  const set = Object.fromEntries(Object.entries(front).filter(([, value]) => value !== undefined));
  return { ...storyFileSchema.parse(set), id, body, done: status === "done" };
}

/** The least a record of a planned or a running story holds. */
export const STARTED: StoryState = { phases: ["1"], phase: "1" };

/** The checkout's files, by path: epics `e.md` and `f.md` READY, `r.md` REFINING, each in area `tooling`, and each story's file in the folder for its status. */
export function checkoutFiles(stories: Story[]): Record<string, string> {
  const files: Record<string, string> = {};
  for (const [name, status] of [["e.md", "READY"], ["f.md", "READY"], ["r.md", "REFINING"]]) files[`${EPICS_DIR}/${name}`] = `# ${name}\n\n**Status:** ${status}\n\n**Areas:** \`tooling\`\n\n## Problem\n`;
  for (const s of stories) files[`${s.status === "done" ? DONE_STORIES_DIR : STORIES_DIR}/${s.id}.md`] = storyFileText(fileOf(s));
  return files;
}

/**
 * Lays the checkout at `root`: {@link checkoutFiles}, both story folders, and a seeded store holding each story's
 * status and priority with its state in `states` (a planned or running story with none gets `STARTED`), and the
 * epics' priorities (`e.md` p1, `f.md` p2, `r.md` p3).
 */
export function layCheckout(root: Checkout, stories: Story[], states: Record<string, StoryState> = {}): void {
  for (const dir of [STORIES_DIR, DONE_STORIES_DIR]) mkdirSync(join(root, dir), { recursive: true });
  for (const [rel, text] of Object.entries(checkoutFiles(stories))) {
    mkdirSync(dirname(join(root, rel)), { recursive: true });
    writeFileSync(join(root, rel), text);
  }
  const seeded: Record<string, StoryState> = {};
  for (const s of stories) {
    const state = states[s.id] ?? (s.status === "planned" || s.status === "running" ? STARTED : undefined);
    if (state) seeded[s.id] = state;
  }
  seedRoot(root, stories, seeded, { "e.md": 1, "f.md": 2, "r.md": 3 });
}

/** The standing epic `follow-ups-prune` reads, its Source file, and the stories that quote its items. */
export const SOURCE = "docs/backlog/follow-ups.md";
export const ITEMS_LINE = "**Items** (`docs/backlog/follow-ups.md`):";
export const FOLLOW_UPS_EPIC = `# Follow-ups\n\n**Status:** READY\n**Standing:** stories 40\n**Source:** \`${SOURCE}\`\n\n## Problem\n`;
/** A Source with one item tagged urgent, dated 2026-12-02, and one not. */
export const URGENT_ITEMS = "# Follow-ups\n\n## Items\n\n- 2026-12-02 (user): **urgent:** a check fails on main. Fix `x.md`.\n- 2026-12-03 (user): fix the dead link in `y.md`.\n";
export const pruneStories = (): Story[] => [
  story("d", { status: "done", body: `The part.\n\n${ITEMS_LINE}\n\n- 2026-12-05 (\`a.md\` P1): "fix the dead link in \`y.md\`"\n\n**Definition of Done:** it passes.\n` }),
  story("t", { body: `The part.\n\n${ITEMS_LINE}\n\n- 2026-12-06 (retro of \`b.md\`): “a long item continued here”\n\nThen a paragraph.\n\n- 2026-12-07 (user): "quoted only outside a list"\n` }),
];

/** The Source's items `--stale` reads: two naming a deleted path, two naming a kept one, and repeats. */
export const STALE_ITEMS = [
  "## Items",
  "",
  "- 2026-12-01 (`a.md` P1): `scripts/brief.ts` misreads a plan",
  "- 2026-12-01 (`a.md` P2): `docs/x.md` still cites `scripts/brief.ts`",
  "- 2026-12-02 (`b.md` P1): `scripts/kept.ts` is 1,600 lines, past the ceiling",
  "- 2026-12-03 (`c.md` P1): `view-spell.test.ts:113` fails",
  "- 2026-12-04 (`d.md` P1): `scripts/kept.ts` is 1600 lines",
  "- 2026-12-05 (`e.md` P1): again `view-spell.test.ts:113` fails",
  "",
];

/**
 * The files as they were before the store: a story's status, priority and `skipRetro` in its frontmatter, the rest of
 * its state in a file beside it, an epic's priority on its **Priority:** line, the epics in the old folders, each with
 * the **Status:** keyword its folder meant. No store is seeded for them.
 */
export function oldFiles(): Record<string, string> {
  const files: Record<string, string> = {};
  for (const [rel, priority, status] of [[`${EPICS_READY_DIR}/e.md`, 1, "READY"], [`${EPICS_READY_DIR}/f.md`, 2, "READY"], [`${EPICS_REFINING_DIR}/r.md`, 3, "REFINING"]] as const) files[rel] = `# ${rel}\n\n**Status:** ${status}\n**Priority:** ${priority}\n\n## Problem\n`;
  const old = (id: string, front: Record<string, unknown>): void => {
    files[`${STORIES_DIR}/${id}.md`] = `---\n${JSON.stringify({ epic: "e.md", after: [], related: [], size: 1, defer_until: null, ...front }, null, 2)}\n---\nThe part.\n\n## Definition of Done\n\n- The part is done.\n`;
  };
  old("a", { status: "todo", priority: 2 });
  old("b", { status: "todo", priority: null, skipRetro: true });
  old("c", { status: "planned", epic: null, priority: 1.5 });
  files[`${STORIES_DIR}/c.state.json`] = JSON.stringify({ phases: ["1", "2"], phase: "1" });
  return files;
}

/**
 * The command line in the checkout at `root` on `git`, as the user runs it (no Claude Code session) or as an agent does,
 * on the clock `now` when given.
 */
function clis(root: string, git: GitRun, now?: () => Date) {
  return { cli: (...argv: string[]) => run(argv, root, {}, git, now), agentCli: (...argv: string[]) => run(argv, root, { CLAUDECODE: "1" }, git, now) };
}

/** Each event of the store at `root`, as its writer and its command. */
const written = (root: Checkout) => storeFor(root).events().map((e) => [e.by, e.command]);

/** `build`'s result in `root`, each case of it laying a fresh checkout with `lay`: the files under `docs/` removed and the store forgotten first. */
function cases<T>(root: string, build: (lay: (stories: Story[], states?: Record<string, StoryState>) => Checkout) => T): T {
  const at = mainCheckout(root);
  const fresh = (): void => {
    forgetStore(at);
    rmSync(join(root, "docs"), { recursive: true, force: true });
  };
  try {
    return build((stories, states) => {
      fresh();
      layCheckout(at, stories, states);
      return at;
    });
  } finally {
    fresh();
  }
}

/**
 * The command line's git in a scene: the context's `gitRaw`, as the real command line's snapshot reads git, with
 * `snapshotGit`'s `input`, which the command line takes from its git, and every call's arguments in `calls`.
 */
function cliGit(c: SceneContext): GitRun & { input: GitInputRun; calls: string[][] } {
  const s = snapshotGit(c);
  return Object.assign(s.run, { input: s.input, calls: s.calls });
}

/** The clone every backup scene works in, with a bare origin. */
const CLONE = { repo: { files: { "a.md": "a\n" } }, origin: true };

/** The time the scenes that write the day into a file they commit run at: each recorded call's tree hash reads the day. */
const AT = "2026-12-09T10:00:00.000Z";

/** The command line's clock in a scene that passes it one: stopped at `AT`. */
const atAT = (): Date => new Date(AT);

/**
 * `act`'s result with the clock stopped at `AT`, for a command that reads the clock itself rather than the command
 * line's: `refill`, whose id and file carry the day.
 */
function stopped<T>(act: () => T): T {
  mock.timers.enable({ apis: ["Date"], now: Date.parse(AT) });
  try {
    return act();
  } finally {
    mock.timers.reset();
  }
}

/** The first of story `a`'s open decisions, and its park: the first decision with a recommendation, the second with none. */
const FIRST = "Pick A or B.\n\n   **Recommendation (high):** A.";
const PARK = {
  at: "2026-12-09T09:00:00.000Z",
  by: "phase" as const,
  phase: phaseName("1"),
  decisions: [
    { n: 1, text: FIRST, recommendation: "A.", confidence: "high" as const },
    { n: 2, text: "Name the flag.", recommendation: null, confidence: null },
  ],
};
/** Story `a` with its two open decisions. */
const parkedStory = (): Story => story("a", { body: `The part.\n\n## Open decisions\n\n1. ${FIRST}\n\n2. Name the flag.\n` });

/** The ledger page, with opportunity `slow-scan` queued, and where a checkout holds it. */
export const LEDGER = ["# Optimization ledger", "", "## Opportunities", "", "### slow-scan", "", "- **Cause:** a scan", "- **Status:** queued: t", "", "## Entries", ""].join("\n");
export const LEDGER_REL = relative(REPO_ROOT, LEDGER_PATH).replace(/\\/g, "/");

/** Lone story `a`'s handoff, and its run state's file. */
export const HANDOFF = `${PLANS_ACTIVE_DIR}/a.md`;
export const RUN_STATE = `${RUN_STATE_DIR}/a/state.json`;

/** The clock of the `abort` scenes, which name the day in the tag. */
export const ABORT_AT = "2026-12-19T09:00:00.000Z";

/** A handoff whose **Landable cut:** line says `cut`. */
const handoffWith = (cut: string): string => `# a\n\n**Status:** IN PROGRESS\n\n**Landable cut:** ${cut}\n\n## Work map\n`;

/** A hook fire in story `a`'s run state. */
export const FIRE = JSON.stringify({ t: "2026-12-10T10:00:00.000Z", hook: "h", kind: "nudge", session: "s" });

/** What a `done` scene's act gets: the checkout, the command line on a git that keeps each call's arguments, and those calls. */
type DoneRun = { root: string; at: Checkout; calls: string[] } & ReturnType<typeof clis>;

/**
 * A `done` scene: the files of `stories`, `a`'s handoff and `extra` committed on `main`, beside a `.gitignore` that
 * keeps `tmp/` out as the repo's does; its run lays the same files again with a seeded store, then acts. With `worktree`,
 * the setup adds story `a`'s run worktree on branch `run/a`, and the run writes a hook fire in its run state.
 */
function doneScene<T>(stories: Story[], extra: Record<string, string>, act: (d: DoneRun) => T, worktree = false, now?: () => Date): Scene<T> & { run: (c: SceneContext) => T } {
  const files = { ...checkoutFiles(stories), [HANDOFF]: "# a\n", ...extra };
  const setup = (s: SceneSetup): void => void s.git("worktree", "add", "-q", "-b", "run/a", ".claude/worktrees/a");
  return {
    repo: { files: { ...files, ".gitignore": "tmp/\n" } },
    ...(worktree ? { setup, ignore: [{ path: ".claude", why: "story a's run worktree, which git adds and removes when recording and replay neither makes nor removes" }] } : {}),
    run: ({ root, git }) =>
      cases(root, (lay) => {
        const at = lay(stories);
        for (const [rel, text] of Object.entries(files)) {
          mkdirSync(dirname(join(root, rel)), { recursive: true });
          writeFileSync(join(root, rel), text);
        }
        if (worktree) {
          mkdirSync(join(root, ".claude/worktrees/a/tmp/state"), { recursive: true });
          writeFileSync(join(root, ".claude/worktrees/a/tmp/state/hook-fires.jsonl"), `${FIRE}\n`);
        }
        const calls: string[] = [];
        const logged: GitRun = (cwd, ...args) => (calls.push(args.join(" ")), git(cwd, ...args));
        return act({ root, at, calls, ...clis(root, logged, now) });
      }),
  };
}

/** A folder that is no git repository, with the empty `.git` folder a main checkout has: every git command fails. */
const NO_REPO = { repo: null, setup: ({ root }: { root: string }) => mkdirSync(join(root, ".git")) };

/** The decision commit a ledger line names by subject, which the `review` scene's setup makes. */
export const DECIDE_SUBJECT = "a: decide cache key (agent, medium)";
/** A subject no commit of the `review` scene has. */
export const MISSING_SUBJECT = "b: decide split (agent, low)";
/**
 * The ledger the `review` scene starts from: story `a`'s high and flagged medium lines, the latter naming its commit by
 * subject; `b`'s lone low line, naming a subject no commit has; and `c`'s line, reviewed already.
 */
export const REVIEW_LEDGER = [
  ...AGENT_DECISIONS_HEADER,
  ["a-1", "2026-12-01", "a", "e.md", "review-later", "flag name", "Named it --quiet, as the other commands do.", "high", "-", "abc1234", "-", "-", "-"].join("\t"),
  ["a-2", "2026-12-01", "a", "e.md", "autonomous", "cache key", "Keyed the cache on blob hashes.", "medium", "flagged", DECIDE_SUBJECT, "-", "-", "-"].join("\t"),
  ["b-1", "2026-12-02", "b", "-", "review-later", "split file", "Split it in two.", "low", "load-bearing", MISSING_SUBJECT, "-", "-", "-"].join("\t"),
  ["c-1", "2026-11-30", "c", "e.md", "review-later", "old one", "Kept it.", "high", "-", "-", "2026-12-03 user", "ok", "-"].join("\t"),
  "",
].join("\n");
/** The follow-ups Source the `review` scene adds to, with one item. */
export const REVIEW_SOURCE = "# Follow-ups\n\n## Items\n\n- 2026-12-02 (user): fix the dead link in `y.md`.\n";

/** The doctor's printed lines less the backup's note and its fix: the checkout has no backup. */
function doctorLines(out: { lines: string[]; code: number }): { lines: string[]; code: number } {
  const at = out.lines.findIndex((l) => l.startsWith("note backup store: "));
  return { lines: at < 0 ? out.lines : out.lines.filter((_, i) => i !== at && i !== at + 1), code: out.code };
}

export const SCENES = defineScenes("cli-backlog", {
  /** `doctor` on a clean backlog, on a done story whose file is in `stories/`, and on a running story with no branch. */
  doctor: {
    ...NO_REPO,
    run: ({ root, git }) =>
      cases(root, (lay) => {
        const { cli } = clis(root, git);
        lay([story("a"), story("b", { status: "done" })]);
        const clean = doctorLines(cli("doctor"));
        lay([story("d", { status: "done" })]);
        renameSync(join(root, DONE_STORIES_DIR, "d.md"), join(root, STORIES_DIR, "d.md"));
        const folder = doctorLines(cli("doctor"));
        lay([story("r", { status: "running" })]);
        return { clean, folder, running: cli("doctor") };
      }),
  },
  /**
   * `new` with a priority, `--after` and a part, its record and events, and `next --count 2` before and after its Done
   * list; then `new` as an agent with a priority.
   */
  newPriority: {
    ...NO_REPO,
    run: ({ root, git }) =>
      cases(root, (lay) => {
        const { cli, agentCli } = clis(root, git);
        const at = lay([story("a")]);
        const out = cli("new", "b", "--effort", "high", "--no-cloud", "--epic", "e", "--priority", "1.5", "--after", "a", "--part", "The second part.");
        const record = storeFor(at).story(storyId("b"));
        const events = written(at);
        const before = cli("next", "--count", "2").lines;
        const path = join(root, STORIES_DIR, "b.md");
        const text = readFileSync(path, "utf8");
        writeFileSync(path, `${text}\n## Definition of Done\n\n- The second part holds.\n`);
        const after = cli("next", "--count", "2").lines;
        const agentAt = lay([]);
        const agent = agentCli("new", "c", "--effort", "high", "--no-cloud", "--epic", "e", "--priority", "2");
        return { out, text, record, events, before, after, agent: { code: agent.code, priority: storeFor(agentAt).story(storyId("c"))?.priority } };
      }),
  },
  /**
   * `priority` set, taken away and set again on a story and an epic, by each writer; refused for an epic as an agent
   * or the auditor, for `--by user` and `--by ui` as an agent, for a story or epic with no file, and for a writer that
   * is none.
   */
  priority: {
    ...NO_REPO,
    run: ({ root, git }) =>
      cases(root, (lay) => {
        const { cli, agentCli } = clis(root, git);
        let at = lay([story("a")]);
        const set = [cli("priority", "a", "2.5"), storeFor(at).story(storyId("a"))?.priority, cli("priority", "f.md", "none"), storeFor(at).epic(epicFile("f.md"))?.priority, cli("priority", "a", "none"), storeFor(at).story(storyId("a"))?.priority, written(at)];
        at = lay([story("a")]);
        const by = (): string | undefined => storeFor(at).story(storyId("a"))?.priority?.by;
        const writers = [
          [cli("priority", "a", "2").code, by()],
          [agentCli("priority", "a", "3"), by()],
          [cli("priority", "a", "4", "--by", "ui").code, by()],
          [cli("priority", "a", "5", "--by", "agent").code, by()],
          [agentCli("priority", "a", "6", "--by", "auditor").code, by()],
          written(at).length,
        ];
        at = lay([story("a")]);
        const before = storeFor(at).epic(epicFile("e.md"))?.priority;
        const refusedEpic = [agentCli("priority", "e.md", "7"), agentCli("priority", "e.md", "none"), agentCli("priority", "e.md", "7", "--by", "auditor")];
        const epicRefused = { refused: refusedEpic, written: written(at), kept: isDeepStrictEqual(storeFor(at).epic(epicFile("e.md"))?.priority, before) };
        at = lay([story("a")]);
        const asAgent = ["user", "ui"].flatMap((who) => ["a", "e.md"].map((subject) => agentCli("priority", subject, "9", "--by", who)));
        const agentRefused = { asAgent, written: written(at), value: storeFor(at).story(storyId("a"))?.priority?.value };
        at = lay([story("a")]);
        const noFile = {
          story: cli("priority", "zz", "1"),
          dotted: cli("priority", "../a", "1"),
          epic: cli("priority", "zz.md", "1"),
          nobody: cli("priority", "a", "1", "--by", "nobody"),
          written: written(at),
          records: [storeFor(at).story(storyId("zz")), storeFor(at).epic(epicFile("zz.md"))],
        };
        return { set, writers, epicRefused, agentRefused, noFile };
      }),
  },
  /**
   * Running story `a`'s file and the epics on `main`, and the checkout on `run/a`: `new c`, its priority as an agent,
   * `a`'s, and `new d` with a priority; then, back on `main`, `c`'s priority.
   */
  staged: {
    repo: { files: checkoutFiles([story("a", { status: "running" })]) },
    setup: ({ git }) => void git("checkout", "-q", "-b", "run/a"),
    run: ({ root, git }) =>
      cases(root, (lay) => {
        const calls: string[] = [];
        const logged: GitRun = (cwd, ...args) => (calls.push(args.join(" ")), git(cwd, ...args));
        const { cli, agentCli } = clis(root, logged);
        const at = lay([story("a", { status: "running" })]);
        const newC = cli("new", "c", "--effort", "high", "--no-cloud", "--epic", "e").code;
        const stagedC = agentCli("priority", "c", "2");
        const records = { c: storeFor(at).story(storyId("c")), staged: storeFor(at).story(storyId("a"))?.staged };
        const setA = agentCli("priority", "a", "3");
        const newD = cli("new", "d", "--effort", "high", "--no-cloud", "--epic", "e", "--priority", "4").lines.slice(1);
        const events = written(at);
        must(git(root, "checkout", "-q", "main"));
        const onMain = cli("priority", "c", "5");
        return { newC, stagedC, records, setA, newD, events, onMain, calls, c: storeFor(at).story(storyId("c"))?.priority };
      }),
  },
  /**
   * `backup` of story `a`'s store, one priority set, while origin is gone (the push fails) and again once it is back,
   * with the refs before and after; then `restore` into the clone, which has no database, and again.
   */
  backup: {
    ...CLONE,
    run: (c) =>
      cases(c.root, (lay) => {
        const git = cliGit(c);
        const read = (...args: string[]) => c.git(c.root, ...args).out;
        const refs = () => read("for-each-ref", "--format=%(refname) %(objectname)");
        const at = lay([story("a")]);
        const set = storeFor(at).apply({ kind: "priority-set", subject: { kind: "story", id: storyId("a") }, value: 2 }, "user").ok;
        const before = refs();
        read("remote", "set-url", "origin", join(c.root, "gone"));
        const first = run(["backup"], at, {}, git);
        read("remote", "set-url", "origin", c.origin!);
        const second = run(["backup"], at, {}, git);
        const after = refs();
        const events = written(at).length;
        const database = join(c.root, ".git", "backlog", "store.db");
        const had = existsSync(database);
        const restored = run(["restore"], at, {}, git);
        const made = existsSync(database);
        const again = run(["restore"], at, {}, git);
        return { set, before, first, second, after, events, had, restored, made, again };
      }),
  },
  /**
   * `restore` with no snapshot in the clone while origin is gone; then, origin back, `backup` from the clone with no
   * store of its own.
   */
  noSnapshot: {
    ...CLONE,
    run: (c) => {
      const git = cliGit(c);
      must(c.git(c.root, "remote", "set-url", "origin", join(c.root, "gone")));
      const restore = run(["restore"], c.root, {}, git);
      const restoreCalls = git.calls.splice(0).map((a) => a.join(" "));
      const made = existsSync(join(c.root, ".git", "backlog", "store.db"));
      must(c.git(c.root, "remote", "set-url", "origin", c.origin!));
      const backup = run(["backup"], c.root, {}, git);
      forgetStore(mainCheckout(c.root));
      return { restore, restoreCalls, made, backup, backupCalls: git.calls.map((a) => a.join(" ")) };
    },
  },
  /**
   * `migrate --write` on {@link oldFiles}, all committed on `main`: what it printed, the commands that change the repo,
   * the records the store holds, the files it left, and `next` on the store; then `migrate --write` again. The agent
   * decisions ledger, with no line, is there for the refinement report the views compare.
   */
  migrateWrite: {
    repo: { files: { ...oldFiles(), [AGENT_DECISIONS_LEDGER]: `${AGENT_DECISIONS_HEADER.join("\n")}\n` } },
    run: ({ root, git }) => {
      const at = mainCheckout(root);
      const calls: string[] = [];
      const logged: GitRun = (cwd, ...args) => (calls.push(args.join(" ")), git(cwd, ...args));
      // `MAX_WORKERS` is set, so the status's workers line asks git for no `.env` of this checkout.
      const env = { MAX_WORKERS: "4" };
      const out = run(["migrate", "--write"], root, env, logged);
      try {
        const store = storeFor(at);
        return {
          out,
          writes: calls.filter((call) => /^(add|commit|reset) /.test(call)).map((call) => call.split(" ")[0]),
          head: git(root, "rev-parse", "HEAD").out,
          database: existsSync(join(root, ".git", "backlog", "store.db")),
          c: store.story(storyId("c"))?.life,
          values: [store.story(storyId("a"))?.priority?.value, store.story(storyId("b"))?.skipRetro, store.epic(epicFile("f.md"))?.priority?.value],
          legacy: parseStoryFile(storyId("b"), readFileSync(join(root, STORIES_DIR, "b.md"), "utf8"), false).legacy,
          state: existsSync(join(root, STORIES_DIR, "c.state.json")),
          next: run(["next"], root, {}, logged),
          again: run(["migrate", "--write"], root, env, logged).code,
        };
      } finally {
        if (out.code === 0) storeFor(at).close();
        forgetStore(at);
      }
    },
  },
  /** `migrate`'s dry run on {@link oldFiles} in a folder that is no git repository. */
  migrateDry: {
    ...NO_REPO,
    run: ({ root, git }) => {
      for (const [rel, text] of Object.entries(oldFiles())) {
        mkdirSync(dirname(join(root, rel)), { recursive: true });
        writeFileSync(join(root, rel), text);
      }
      const calls: string[] = [];
      const logged: GitRun = (cwd, ...args) => (calls.push(args.join(" ")), git(cwd, ...args));
      try {
        return { out: run(["migrate"], root, {}, logged), calls };
      } finally {
        forgetStore(mainCheckout(root));
        rmSync(join(root, "docs"), { recursive: true, force: true });
      }
    },
  },
  /**
   * `decide` on story `a`, parked on `PARK` and committed on `main`: refused as `--by user` for an agent, for an epic
   * with no park and an unknown story; then, on a fresh store, decision 1 accepted (committed), answered again, a
   * decision past the park's, `--accept` with no recommendation, and decision 2 answered; then, with epic `e.md`
   * parked too, decision 1 answered and `show a`.
   */
  decide: {
    repo: { files: checkoutFiles([parkedStory()]) },
    run: ({ root, git }) =>
      cases(root, (lay) => {
        const calls: string[] = [];
        const logged: GitRun = (cwd, ...args) => (calls.push(args.join(" ")), git(cwd, ...args));
        const { cli, agentCli } = clis(root, logged, atAT);
        const parked = (epicToo = false): Checkout => {
          const at = lay([parkedStory()]);
          if (!storeFor(at).apply({ kind: "parked", subject: { kind: "story", id: storyId("a") }, park: PARK }, "runner").ok) throw new Error("the scene's store refused the park");
          if (epicToo && !storeFor(at).apply({ kind: "parked", subject: { kind: "epic", id: epicFile("e.md") }, park: { ...PARK, by: "planner", decisions: [PARK.decisions[0]!] } }, "runner").ok) throw new Error("the scene's store refused the epic's park");
          return at;
        };
        const answers = (at: Checkout): number => storeFor(at).events().filter((e) => e.command.kind === "decision-answered").length;
        let at = parked();
        const refusals = { asUser: agentCli("decide", "a", "1", "--accept", "--by", "user"), epic: cli("decide", "e.md", "1", "x"), unknown: cli("decide", "zz", "1", "x"), answers: answers(at), calls: calls.splice(0) };
        at = parked();
        const accepted = cli("decide", "a", "1", "--accept");
        const acceptCalls = calls.splice(0);
        const head = git(root, "rev-parse", "HEAD").out;
        const text = readFileSync(join(root, STORIES_DIR, "a.md"), "utf8");
        const again = cli("decide", "a", "1", "B");
        const answered = answers(at);
        const past = cli("decide", "a", "3", "x");
        const noRecommendation = cli("decide", "a", "2", "--accept");
        const last = cli("decide", "a", "2", "name it quiet");
        parked(true);
        const plainly = cli("decide", "a", "1", "A, plainly").code;
        const shown = cli("show", "a");
        return { refusals, accepted, acceptCalls, head, text, again, answered, past, noRecommendation, last, plainly, shown };
      }),
  },
  /**
   * `review` of the ledger `REVIEW_LEDGER`, with the follow-ups epic and its Source, and a commit whose subject is
   * `DECIDE_SUBJECT`: the list and `--all`; refused as `--by user` for an agent, for an unknown id and a line reviewed
   * already; `a-1` reviewed `--ok`, `a-2` `--revert` with a note by an agent, `b-1` `--ok`; then the list again.
   */
  review: {
    repo: { files: { ...checkoutFiles([]), [`${EPICS_DIR}/follow-ups.md`]: FOLLOW_UPS_EPIC, [SOURCE]: REVIEW_SOURCE, [AGENT_DECISIONS_LEDGER]: REVIEW_LEDGER } },
    setup: (s) => void s.git("commit", "-q", "--allow-empty", "-m", DECIDE_SUBJECT),
    run: ({ root, git }) => {
      const calls: string[] = [];
      const logged: GitRun = (cwd, ...args) => (calls.push(args.join(" ")), git(cwd, ...args));
      const { cli, agentCli } = clis(root, logged, atAT);
      const decideHash = must(git(root, "log", "-1", "--format=%h"));
      const listed = cli("review");
      const listCalls = calls.splice(0);
      const all = cli("review", "--all");
      calls.splice(0);
      const refusals = { asUser: agentCli("review", "a-1", "--ok", "--by", "user"), unknown: cli("review", "zz-1", "--ok"), reviewed: cli("review", "c-1", "--revert"), calls: calls.splice(0) };
      const ok = cli("review", "a-1", "--ok");
      const okCalls = calls.splice(0);
      const reverted = agentCli("review", "a-2", "--revert", "--note", "keep the old key");
      const revertCalls = calls.splice(0);
      const head = must(git(root, "rev-parse", "HEAD"));
      const ledger = readFileSync(join(root, AGENT_DECISIONS_LEDGER), "utf8");
      const followUps = readFileSync(join(root, SOURCE), "utf8");
      const last = cli("review", "b-1", "--ok").code;
      const none = cli("review");
      return { decideHash, listed, listCalls, all, refusals, ok, okCalls, reverted, revertCalls, head, ledger, followUps, last, none };
    },
  },
  /** `done` on lone story `a`, whose opportunity the ledger has, committing the ledger too; then on `b`, whose opportunity it lacks. */
  doneLedger: doneScene([lone("a", { opportunity: "slow-scan" }), lone("b", { opportunity: "no-such-key" })], { [LEDGER_REL]: LEDGER.replace("queued: t", "queued: a") }, ({ root, at, calls, cli }) => {
    const a = cli("done", "a", "built by hand").lines;
    const aCalls = calls.splice(0);
    const ledger = readFileSync(join(root, LEDGER_REL), "utf8");
    const b = cli("done", "b", "built by hand");
    return { a, aCalls, ledger, b, bStatus: storeFor(at).story(storyId("b"))?.life.status };
  }),
  /** `done` as an agent on story `e1` of epic `e.md`, its last, whose file is in `done/` already. */
  doneInDone: doneScene([story("e1"), lone("a")], {}, ({ root, at, calls, agentCli }) => {
    renameSync(join(root, STORIES_DIR, "e1.md"), join(root, DONE_STORIES_DIR, "e1.md"));
    const out = agentCli("done", "e1", "merged by hand");
    return { out, calls, status: storeFor(at).story(storyId("e1"))?.life.status };
  }),
  /** `done` on lone story `a`, whose run state is committed and whose run worktree is clean and its branch merged. */
  doneRun: doneScene(
    [lone("a")],
    { [RUN_STATE]: "{}\n" },
    ({ root, calls, cli }) => {
      const out = cli("done", "a", "built by hand").lines;
      return { out, calls, fires: readFileSync(join(root, "tmp/state/hook-fires.jsonl"), "utf8"), runState: existsSync(join(root, RUN_STATE_DIR, "a")) };
    },
    true,
  ),
  /** `done` on lone story `a`, whose run worktree holds an untracked file, so git keeps it and its branch. */
  doneKept: doneScene(
    [lone("a")],
    {},
    ({ root, at, cli }) => {
      writeFileSync(join(root, ".claude/worktrees/a/notes.md"), "notes\n");
      return { out: cli("done", "a", "built by hand").lines, status: storeFor(at).story(storyId("a"))?.life.status };
    },
    true,
  ),
  /** `done` on lone story `a`, with story `b` beside it: the files it moves and deletes, the commit, the record, and `done` again. */
  donePlain: doneScene([lone("a"), story("b")], {}, ({ root, at, calls, cli }) => {
    const out = cli("done", "a", "built and merged by hand");
    const outCalls = calls.splice(0);
    const files = [`${DONE_STORIES_DIR}/a.md`, `${STORIES_DIR}/a.md`, HANDOFF].map((rel) => existsSync(join(root, rel)));
    const event = storeFor(at).events().at(-1)!;
    return { out, calls: outCalls, files, status: storeFor(at).story(storyId("a"))?.life.status, event: [event.command, event.by], again: cli("done", "a", "again") };
  }),
  /**
   * `remove` as an agent: story `a` plain; `x` (priority 5) merged into `b`, which has none; `y` (priority 6) merged
   * into `c`, which has 2; then `a` again. Each run's lines and git calls, which files are left, the store's events,
   * and `b`'s and `c`'s priorities.
   */
  remove: doneScene([story("a", { priority: 4 }), story("x", { priority: 5 }), story("b", { priority: null }), story("y", { priority: 6 }), story("c", { priority: 2 })], {}, ({ root, at, calls, agentCli }) => {
    const runs = [["a", "not needed"], ["x", "merged into b", "--merged-into", "b"], ["y", "merged into c", "--merged-into", "c"]].map((argv) => ({ out: agentCli("remove", ...argv), calls: calls.splice(0) }));
    const files = ["a", "x", "y", "b", "c"].map((id) => existsSync(join(root, STORIES_DIR, `${id}.md`)));
    const priorities = ["b", "c"].map((id) => storeFor(at).story(storyId(id))?.priority?.value ?? null);
    return { runs, files, events: written(at), priorities, again: agentCli("remove", "a", "again") };
  }),
  /**
   * `cut --now` of running stories `a` and `b`, which a live runner (this process, in the lock) holds: `run/a`'s handoff
   * says `Landable cut: none (…)`, so `a` is refused; `run/b`'s names `C1`, so `b`'s cut is recorded. The lines, the git
   * calls, and `b`'s mark.
   */
  cutNow: {
    repo: { files: { ...checkoutFiles([story("a", { status: "running" }), story("b", { status: "running" })]), ".gitignore": "tmp/\n" } },
    setup: (s) => {
      for (const [id, cut] of [["a", "none (C2 is half made)"], ["b", "C1 (D1 holds through it)"]]) {
        s.git("checkout", "-q", "-b", `run/${id}`);
        s.commit({ [`${PLANS_ACTIVE_DIR}/${id}.md`]: handoffWith(cut!) }, `${id}: phase 1 handoff`);
        s.git("checkout", "-q", "-");
      }
    },
    ignore: [{ path: "tmp", why: "the runner lock, which names the pid of the process that records or replays" }],
    run: ({ root, git }) =>
      cases(root, (lay) => {
        const at = lay([story("a", { status: "running" }), story("b", { status: "running" })]);
        writeLock(root, { ...holderOf(process.pid), started: null, merged: [], stories: ["a", "b"] });
        const calls: string[] = [];
        const logged: GitRun = (cwd, ...args) => (calls.push(args.join(" ")), git(cwd, ...args));
        const { agentCli } = clis(root, logged, () => new Date(ABORT_AT));
        const a = agentCli("cut", "a", "stop", "--now");
        const b = agentCli("cut", "b", "stop", "--now", "--rest", "idea");
        return { a, b, calls, mark: storeFor(at).story(storyId("b"))?.cut };
      }),
  },
  /**
   * `abort` as an agent of running story `a` (priority 3), its run state committed, its handoff on `main` and an
   * untracked file in its run worktree: tagged, the worktree and branch removed, the handoff and run state deleted in a
   * commit, and the story requeued. The lines, the git calls, whether the run state and the handoff are left, and the record.
   */
  abortRequeue: doneScene(
    [story("a", { status: "running", priority: 3 })],
    { [RUN_STATE]: "{}\n" },
    ({ root, at, calls, agentCli }) => {
      writeFileSync(join(root, ".claude/worktrees/a/notes.md"), "notes\n");
      const out = agentCli("abort", "a", "wrong design");
      const record = storeFor(at).story(storyId("a"));
      const left = [`${RUN_STATE_DIR}/a`, HANDOFF].map((rel) => existsSync(join(root, rel)));
      return { out, calls, left, record: { status: record?.life.status, priority: record?.priority?.value }, events: written(at) };
    },
    true,
    () => new Date(ABORT_AT),
  ),
  /** `done` on lone story `a` and `abort` of running story `b` in a folder whose index git cannot read, and each one's status after. */
  noIndex: {
    ...NO_REPO,
    run: ({ root, git }) =>
      cases(root, (lay) => {
        const at = lay([lone("a"), story("b", { status: "running" })]);
        const { agentCli } = clis(root, git);
        return { done: agentCli("done", "a", "built by hand"), abort: agentCli("abort", "b", "no"), statuses: ["a", "b"].map((id) => storeFor(at).story(storyId(id))?.life.status) };
      }),
  },
  /** `abort --to-idea` of running story `a`, with its run worktree: the idea file it writes, whether the story file is left, and its record. */
  abortToIdea: doneScene(
    [story("a", { status: "running" })],
    {},
    ({ root, at, agentCli }) => {
      const out = agentCli("abort", "a", "not now", "--to-idea");
      return { out, idea: readFileSync(join(root, IDEAS_DIR, "a.md"), "utf8"), story: existsSync(join(root, STORIES_DIR, "a.md")), record: storeFor(at).story(storyId("a")) };
    },
    true,
    () => new Date(ABORT_AT),
  ),
  /** `scripts/brief.ts` committed, then deleted in `main`'s last commit; `scripts/kept.ts` on disk, and the Source's items naming both. */
  stale: {
    repo: { files: { "scripts/brief.ts": "// a brief\n" } },
    setup: ({ git }) => {
      git("rm", "-q", "scripts/brief.ts");
      git("commit", "-q", "-m", "drop the brief");
    },
    run: ({ root, git }) =>
      cases(root, (lay) => {
        const calls: string[] = [];
        const logged: GitRun = (cwd, ...args) => (calls.push(args.join(" ")), git(cwd, ...args));
        lay(pruneStories());
        writeFileSync(join(root, EPICS_DIR, "follow-ups.md"), FOLLOW_UPS_EPIC);
        mkdirSync(join(root, "scripts"), { recursive: true });
        writeFileSync(join(root, "scripts/kept.ts"), "// here\n");
        writeFileSync(join(root, SOURCE), STALE_ITEMS.join("\n"));
        const out = run(["follow-ups-prune", "--stale"], root, {}, logged);
        const source = readFileSync(join(root, SOURCE), "utf8");
        const deleted = git(root, "rev-parse", "--short", "HEAD").out;
        rmSync(join(root, "scripts/kept.ts"));
        return { out, calls, source, deleted };
      }),
  },
  /**
   * `refill follow-ups --urgent` beside an open full refill, with the Source's {@link URGENT_ITEMS}: written and
   * committed, its file's `scope`; then a second one, refused while the first is open.
   */
  urgentRefill: {
    repo: { files: { "a.md": "a\n" } },
    run: ({ root, git }) =>
      stopped(() =>
        cases(root, (lay) => {
          const calls: string[] = [];
          const logged: GitRun = (cwd, ...args) => (calls.push(args.join(" ")), git(cwd, ...args));
          lay([lone("follow-ups-refill-2026-12-01", { priority: null, kind: "refill", standing: "follow-ups.md" })]);
          writeFileSync(join(root, EPICS_DIR, "follow-ups.md"), FOLLOW_UPS_EPIC);
          writeFileSync(join(root, SOURCE), URGENT_ITEMS);
          const out = run(["refill", "follow-ups", "--urgent"], root, {}, logged);
          const id = "follow-ups-urgent-refill-2026-12-09";
          const path = join(root, STORIES_DIR, `${id}.md`);
          const scope = existsSync(path) ? (parseStoryFile(storyId(id), readFileSync(path, "utf8"), false).file.scope ?? null) : null;
          const committed = git(root, "log", "-1", "--format=%s").out;
          return { out, scope, committed, calls, again: run(["refill", "follow-ups", "--urgent"], root, {}, logged) };
        }),
      ),
  },
});
