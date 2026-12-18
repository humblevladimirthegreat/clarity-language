/**
 * The git scenes of `backlog-refine.ts` (`git-scene.ts`): the git dates the refinement report reads, on commits made at
 * given days, and each report case's backlog, built in the run on a repo with no commit (where every `git log` fails,
 * so no date is known) unless the case reads dates. The fixtures live here, so the scene's hash covers them; the test
 * reads each case's report lines from here.
 */
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { loadBacklog, type Story, type StoryState } from "../backlog.ts";
import { EPIC_MOVE_SUBJECT, MIGRATION_SUBJECT, type StoryFile, storyFileText, writeStoryFile } from "../backlog-files.ts";
import { firstAdded, lastEdits, refineReport } from "../backlog-refine.ts";
import { phaseStep } from "../backlog-schemas.ts";
import { forgetStore } from "../backlog-store-for.ts";
import { seedPriority, seedRoot } from "../backlog-store-seed.ts";
import { mainCheckout, type MainCheckout } from "../checkouts.ts";
import { defineScenes, type SceneContext, type SceneSetup } from "../git-scene.ts";
import type { GitRun } from "../git-run.ts";
import { AGENT_DECISIONS_HEADER } from "../agent-decisions.ts";
import { AGENT_DECISIONS_LEDGER, DONE_STORIES_DIR, EPICS_DIR, IDEAS_DIR, phaseName, REJECTED_DIR, STORIES_DIR, storyId } from "../plan-paths.ts";

type StorySpec = Partial<Omit<Story, "id" | "body">> & { body?: string };

function story(id: string, spec: StorySpec = {}): Story {
  const { body, ...front } = spec;
  return { status: "todo", epic: "e.md", priority: 1, after: [], related: [], size: 1, defer_until: null, ...front, id: storyId(id), body: body ?? "The part.\n\n## Definition of Done\n\n- The part is done.\n" };
}

/** Story `s`'s file: what of it the file holds. A story's optional keys may be undefined, which a file's may not; the writer leaves those out. */
function fileOf(s: Story): StoryFile {
  const { status, priority: _priority, skipRetro: _skipRetro, created: _created, ...front } = s;
  return { ...front, done: status === "done" } as StoryFile;
}

/** Story `s`'s path, in the folder its status belongs in. */
const storyPath = (s: Story): string => `${s.status === "done" ? DONE_STORIES_DIR : STORIES_DIR}/${s.id}.md`;

/** Epic `name`'s file, relative to the root. */
const inEpics = (name: string): string => `${EPICS_DIR}/${name}`;

/** A backlog built in a checkout: its files written and its store seeded as stories and priorities are put. */
type Fixture = {
  root: MainCheckout;
  write: (rel: string, text: string) => void;
  /** Writes story `s`'s file in the folder its status belongs in, and seeds its record, with `state` as its lifecycle. */
  put: (s: Story, state?: StoryState) => void;
  /** Seeds each epic's priority in the store. */
  priorities: (of: Record<string, number | null>) => void;
  /** Records a `resize` of story `id` from `from` to `to`, made in phase `phase` of its own run or (null) by the retro. */
  resize: (id: string, from: number | null, to: number, phase: string | null) => void;
  /**
   * The report's lines, on 2026-12-05, with no optimization ledger, the agent decisions ledger as written (one with no
   * line unless a case writes it) and the run lines of `RUNS`; its `git log`s through the scene's `gitRaw`.
   */
  report: () => string[];
};

/** `build`'s result on a fixture in `root`, whose report runs `git log` through `run`; the store forgotten after. */
function withFixture<T>(root: string, run: GitRun, build: (f: Fixture) => T): T {
  const at = mainCheckout(root);
  const stories = new Map<string, Story>();
  const states: Record<string, StoryState> = {};
  const epics: Record<string, number | null> = {};
  const resizes: { id: string; from: number | null; to: number; phase: string | null }[] = [];
  const seed = (): void => {
    const store = seedRoot(at, [...stories.values()], states, epics);
    for (const r of resizes) {
      const applied = store.apply({ kind: "resize", id: storyId(r.id), from: r.from, to: r.to, reason: "the scene", after: null, phase: r.phase === null ? null : phaseName(r.phase) }, "agent");
      if (!applied.ok) throw new Error(`the scene's resize of ${r.id}: ${applied.refusal}`);
    }
  };
  const write = (rel: string, text: string): void => {
    mkdirSync(join(root, rel, ".."), { recursive: true });
    writeFileSync(join(root, rel), text);
  };
  seed();
  write(AGENT_DECISIONS_LEDGER, `${AGENT_DECISIONS_HEADER.join("\n")}\n`);
  try {
    return build({
      root: at,
      write,
      put: (s, state) => {
        const file = fileOf(s);
        for (const dir of [STORIES_DIR, DONE_STORIES_DIR]) rmSync(join(root, dir, `${s.id}.md`), { force: true });
        if (file.done) write(storyPath(s), storyFileText(file));
        else writeStoryFile(at, file);
        stories.set(s.id, s);
        if (state) states[s.id] = state;
        seed();
      },
      priorities: (of) => {
        Object.assign(epics, of);
        seed();
      },
      resize: (id, from, to, phase) => {
        resizes.push({ id, from, to, phase });
        seed();
      },
      report: () => {
        const backlog = loadBacklog(at, new Date());
        backlog.today = "2026-12-05";
        return refineReport(backlog, join(root, "no-ledger.md"), run, join(root, RUNS));
      },
    });
  } finally {
    forgetStore(at);
  }
}

/** The fixture's run lines file, relative to its root; none is written unless a case writes it. */
const RUNS = "full-runs.jsonl";

/** A report case on a repo with no commit: every `git log` fails, so no file has a date. */
const noCommit = <T>(build: (f: Fixture) => T): { repo: object; run: (c: SceneContext) => T } => ({ repo: {}, run: ({ root, gitRaw }) => withFixture(root, gitRaw, build) });

/** Commits `files` at noon of ISO day `day` (the author's date; {@link datesAsWritten} makes it the committer's too). */
function commitOn(s: SceneSetup, day: string, files: Record<string, string>, message = day): void {
  s.write(files);
  s.git("add", "-A");
  s.git("commit", "-q", "--allow-empty", "-m", message, `--date=${day}T12:00:00Z`);
}

/** Rewrites every commit's committer date to its author date: the recorder fixes both, and `git log --format=%ct` reads the committer's. */
const datesAsWritten = (s: SceneSetup): void => void s.git("rebase", "-q", "--root", "--committer-date-is-author-date");

const READY_EPIC = (name: string): string => `# ${name}\n\n**Status:** READY\n`;

/** The recheck case's stories: `a` in `e.md`, `b` in `f.md`, `c` in refining `r.md`, `d` in rejected `x.md`. */
const RECHECK = (): Story[] => [story("a"), story("b", { epic: "f.md" }), story("c", { epic: "r.md" }), story("d", { epic: "x.md" })];

const STANDING = `# s\n\n**Status:** READY\n**Standing:** stories 5\n\n## Kinds\n\n| Kind | Tier | Rules |\n|---|---|---|\n| \`move\` | auto | x |\n`;

export const SCENES = defineScenes("backlog-refine", {
  /**
   * `stories/a.md` committed on 2026-09-01 and edited on 2026-11-01, when `old/i.md` (first committed on 2026-09-01)
   * moved to `ideas/i.md`: each file's last edit and each idea's first commit, through its rename.
   */
  dates: {
    repo: {},
    setup: (s) => {
      commitOn(s, "2026-09-01", { "old/i.md": "# i\n", [`${STORIES_DIR}/a.md`]: "one\n" });
      rmSync(join(s.root, "old"), { recursive: true });
      commitOn(s, "2026-11-01", { [`${IDEAS_DIR}/i.md`]: "# i\n", [`${STORIES_DIR}/a.md`]: "two\n" });
      datesAsWritten(s);
    },
    run: ({ root, gitRaw }) => ({
      edits: [...lastEdits(root, [STORIES_DIR], gitRaw)],
      added: [...firstAdded(root, [`${IDEAS_DIR}/i.md`, `${IDEAS_DIR}/none.md`], gitRaw)],
    }),
  },
  /**
   * Epics `e.md`, `f.md` and refining `r.md` committed on 2026-11-01, the stories on 2026-11-10, `e.md` edited on
   * 2026-11-20; then the migration's commit touches every story (2026-11-25) and the epic move's every epic
   * (2026-11-30), both passed over.
   */
  recheck: {
    repo: {},
    setup: (s) => {
      const epics = { [inEpics("e.md")]: READY_EPIC("e"), [inEpics("f.md")]: READY_EPIC("f"), [inEpics("r.md")]: "# r\n\n**Status:** REFINING\n" };
      const stories = Object.fromEntries(RECHECK().map((st) => [storyPath(st), storyFileText(fileOf(st))]));
      commitOn(s, "2026-11-01", { ...epics, [`${REJECTED_DIR}/x.md`]: "# x\n" });
      commitOn(s, "2026-11-10", stories);
      commitOn(s, "2026-11-20", { [inEpics("e.md")]: `${READY_EPIC("e")}\nMore.\n` });
      commitOn(s, "2026-11-25", Object.fromEntries(Object.entries(stories).map(([path, text]) => [path, `${text}\n`])), MIGRATION_SUBJECT);
      commitOn(s, "2026-11-30", Object.fromEntries(Object.entries(epics).map(([path, text]) => [path, `${text}\n`])), EPIC_MOVE_SUBJECT);
      datesAsWritten(s);
    },
    run: ({ root, gitRaw }) =>
      withFixture(root, gitRaw, (f) => {
        f.priorities({ "e.md": 1, "f.md": 2, "r.md": 3 });
        for (const s of RECHECK()) f.put(s);
        return f.report();
      }),
  },
  /** Stories `a` and `b` (lone) carry skipRetro, as does done `c`; then `a` and `b` no longer do. */
  skipRetro: noCommit((f) => {
    f.write(inEpics("e.md"), READY_EPIC("e"));
    f.priorities({ "e.md": 1 });
    for (const s of [story("a", { skipRetro: true }), story("b", { epic: null, skipRetro: true }), story("c", { status: "done", skipRetro: true }), story("d")]) f.put(s);
    const before = f.report();
    f.put(story("a"));
    f.put(story("b", { epic: null }));
    return { before, after: f.report() };
  }),
  /** Todo `a` has a bold Definition of Done line, lone `b` none, done `d` none. */
  noDefinitionOfDone: noCommit((f) => {
    f.write(inEpics("e.md"), READY_EPIC("e"));
    f.priorities({ "e.md": 1 });
    for (const s of [story("a", { body: "The part.\n\n**Definition of Done:** it holds.\n" }), story("b", { epic: null, body: "The spec.\n" }), story("c"), story("d", { status: "done", body: "The part.\n" })]) f.put(s);
    return f.report();
  }),
  /** Epic `n.md` and lone story `t` have no priority, epic `empty.md` no story; idea `old.md` was first committed on 2026-10-01, `new.md` on 2026-11-30. */
  noPriority: {
    repo: {},
    setup: (s) => {
      commitOn(s, "2026-10-01", { [`${IDEAS_DIR}/old.md`]: "# old\n" });
      commitOn(s, "2026-11-30", { [`${IDEAS_DIR}/new.md`]: "# new\n" });
      datesAsWritten(s);
    },
    run: ({ root, gitRaw }) =>
      withFixture(root, gitRaw, (f) => {
        f.write(inEpics("n.md"), READY_EPIC("n"));
        f.write(inEpics("empty.md"), READY_EPIC("empty"));
        f.priorities({ "empty.md": 1 });
        f.put(story("s", { epic: "n.md" }));
        f.put(story("t", { epic: null, priority: null }));
        return f.report();
      }),
  },
  /**
   * Epics `fin.md` and `kept.md` finished, `open.md` with an open story, and an agent decisions ledger with no line; then
   * one with an unreviewed line, one reviewed by the user and one by an agent; then none, which the report refuses.
   */
  finished: noCommit((f) => {
    f.write(inEpics("fin.md"), "# fin\n\n**Status:** READY, 2026-12-01. Plan `fin.md` landed 2026-12-02.\n");
    f.write(inEpics("kept.md"), "# kept\n\n**Status:** READY, 2026-12-01.\n");
    f.write(inEpics("open.md"), READY_EPIC("open"));
    f.write(inEpics("empty.md"), READY_EPIC("empty"));
    f.priorities({ "fin.md": 1, "kept.md": 2, "open.md": 3, "empty.md": 4 });
    for (const s of [story("a", { epic: "fin.md", status: "done" }), story("b", { epic: "kept.md", status: "done" }), story("c", { epic: "open.md", status: "done" }), story("d", { epic: "open.md" })]) f.put(s);
    const before = f.report();
    const line = (id: string, topic: string, reviewed: string, verdict: string): string => [id, "2026-12-01", "b", "kept.md", "review-later", topic, "A choice.", "high", "-", "abc1234", reviewed, verdict, "-"].join("\t");
    f.write(AGENT_DECISIONS_LEDGER, [...AGENT_DECISIONS_HEADER, line("b-1", "open one", "-", "-"), line("b-2", "user's", "2026-12-03 user", "ok"), line("b-3", "agent's", "2026-12-04 agent", "revert"), ""].join("\n"));
    const after = f.report();
    rmSync(join(f.root, AGENT_DECISIONS_LEDGER));
    let missing = "";
    try {
      f.report();
    } catch (e) { // fallback: the error is what the scene reports
      missing = (e as Error).message;
    }
    return { before, after, missing };
  }),
  /** An `after` cycle of `a` and `b`, `c` after `a`, and `g` in epic `f.md`, which depends on rejected `x.md`. */
  blocked: noCommit((f) => {
    f.write(inEpics("e.md"), READY_EPIC("e"));
    f.write(inEpics("f.md"), "# f\n\n**Status:** READY\n\n**Depends on:** `x.md`\n");
    f.priorities({ "e.md": 1, "f.md": 2 });
    f.write(`${REJECTED_DIR}/x.md`, "# x\n");
    for (const s of [story("a", { after: ["b"] }), story("b", { after: ["a"] }), story("c", { after: ["a"] }), story("d"), story("g", { epic: "f.md", after: ["d"] })]) f.put(s);
    return f.report();
  }),
  /**
   * Todo `b` of size 3 at high, `d` at xhigh and lone `g` at max, lone done `c` with no size, and done `a` of size 2
   * with its costs and spent points, written at 4, its map forecast 3 and the retro's resize to 2. The run lines: `a`'s P1 at high, its P2 at high and then its handoff fix at
   * xhigh, its retro's; `c`'s P1 with no effort; another story's P1.
   */
  sizes: noCommit((f) => {
    f.write(inEpics("e.md"), READY_EPIC("e"));
    f.priorities({ "e.md": 1 });
    const run = (story: string, extra: object): string => JSON.stringify({ proposal: `${story}.md`, session: `s-${story}`, schema: 2, story, ...extra });
    const lines = [
      run("a", { role: "phase", phase: "P2", phase_index: 2, effort: "high" }),
      run("a", { role: "phase", phase: "P1", phase_index: 1, effort: "high" }),
      run("a", { role: "phase", phase: "P2", phase_index: 2, effort: "xhigh", handoff_fix: true }),
      run("a", { role: "retro" }),
      run("c", { role: "phase", phase: "P1", phase_index: 1 }),
      run("x", { role: "phase", phase: "P1", phase_index: 1, effort: "low" }),
    ];
    f.write(RUNS, `${lines.join("\n")}\n`);
    f.put(story("b", { size: 3, priority: 2, effort: "high" }));
    f.put(story("d", { size: 1, priority: 3, effort: "xhigh" }));
    f.put(story("g", { epic: null, effort: "max" }));
    f.put(story("c", { status: "done", epic: null, size: null }));
    f.put(story("a", { status: "done", size: 2 }), {
      costs: [
        { phase: phaseName("1"), units: 1, delta: 2 },
        { phase: phaseName("2"), units: 1, delta: 2 },
        { phase: phaseName("2"), units: 1, delta: 1 },
      ],
      spent: [
        { step: "planning", points: 1.5 },
        { step: phaseStep(phaseName("1")), points: 2 },
        { step: phaseStep(phaseName("2")), points: null },
        { step: "retro", before: { used: 20, resets_at: "2026-12-14T00:00:00.000Z" }, after: { used: 21.2, resets_at: "2026-12-14T00:00:00.000Z" } },
        { step: "optimize", before: { used: 90, resets_at: "2026-12-14T00:00:00.000Z" }, after: { used: 1, resets_at: "2026-12-21T00:00:00.000Z" } },
      ],
    });
    f.resize("a", 4, 3, "1");
    f.resize("a", 3, 2, null);
    return f.report();
  }),
  /** Standing epics `s` to `v`: `t`'s refills done and open, `u`'s open refill and stories with no priority, `v`'s ready story. */
  standing: noCommit((f) => {
    for (const name of ["s", "t", "u", "v"]) f.write(inEpics(`${name}.md`), STANDING);
    f.priorities({ "s.md": 9, "t.md": 8, "v.md": 7 });
    f.put(story("r", { epic: "t.md", kind: "refill", priority: 0, status: "done" }), { refill: { at: "2026-12-01", written: 0, auto: 0 } });
    f.put(story("r2", { epic: null, standing: "t.md", kind: "refill", priority: null, status: "done" }), { refill: { at: "2026-12-03T10:00:00Z", written: 4, auto: 1 } });
    f.put(story("r3", { epic: null, standing: "t.md", kind: "refill", priority: null }));
    f.put(story("q", { epic: null, standing: "u.md", kind: "refill", priority: null }));
    f.put(story("w", { epic: "v.md" }));
    for (const id of ["x", "y"]) f.put(story(id, { epic: "u.md", priority: null }));
    return f.report();
  }),
  /** Standing epic `s.md`'s stories with no priority (one with a kind and audit label, one done), one with a priority, and another epic's. */
  awaiting: noCommit((f) => {
    f.write(inEpics("s.md"), STANDING);
    f.write(inEpics("e.md"), READY_EPIC("e"));
    f.priorities({ "s.md": 9, "e.md": 1 });
    f.put(story("b", { epic: "s.md", priority: null, kind: "move", audit: "auto" }));
    f.put(story("a", { epic: "s.md", priority: null }));
    f.put(story("c", { epic: "s.md", priority: null, status: "done" }));
    f.put(story("d", { epic: "s.md", priority: 2 }));
    f.put(story("n", { priority: null }));
    return f.report();
  }),
  /** Each open story's priority set last by another writer, `planner`'s on a day of its own; then the user's and an agent's clearing. */
  agentSet: noCommit((f) => {
    f.write(inEpics("e.md"), READY_EPIC("e"));
    f.priorities({ "e.md": 1 });
    const writers = { user: "user", ui: "ui", agent: "agent", planner: "agent", runner: "runner", carry: "runner-carryover", audit: "auditor", watch: "watcher", done: "agent" } as const;
    for (const id of [...Object.keys(writers), "none"]) f.put(story(id, { priority: null, status: id === "done" ? "done" : "todo" }));
    for (const [id, by] of Object.entries(writers)) seedPriority(f.root, { kind: "story", id: storyId(id) }, id === "planner" ? 0.5 : 2, by, id === "planner" ? "2026-11-20T08:00:00.000Z" : undefined);
    const before = f.report();
    seedPriority(f.root, { kind: "story", id: storyId("agent") }, 3, "user");
    seedPriority(f.root, { kind: "story", id: storyId("planner") }, null, "agent");
    return { before, after: f.report() };
  }),
});
