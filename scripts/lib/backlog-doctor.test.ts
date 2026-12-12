import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, describe, it } from "node:test";

import type { BacklogRecords } from "./backlog-commands.ts";
import { doctor, type DoctorDeps } from "./backlog-doctor.ts";
import type { Cloud, EpicRecord, Interactive, StoryRecord } from "./backlog-record.ts";
import type { JournalEntry, Park } from "./backlog-schemas.ts";
import { DONE_STORIES_DIR, EPICS_DIR, EPICS_READY_DIR, STORIES_DIR, phaseName } from "./plan-paths.ts";
import type { GitResult } from "./git-run.ts";
import { worktreePath } from "./run-queue-procs.ts";
import type { Life } from "./run-queue-life.ts";
import type { RunStep } from "./story-stage.ts";
import { tempCheckout } from "./temp-checkout.ts";

const ROOT = tempCheckout("backlog-doctor-");

/** A story's record with `life`, and no priority. */
const rec = (life: Life, more: Partial<StoryRecord> = {}): StoryRecord => ({ life, priority: null, skipRetro: false, created: null, staged: {}, ...more });

const todo = (): Life => ({ status: "todo" });
const done = (): Life => ({ status: "done" });
const planned = (): Life => ({ status: "planned", phases: [phaseName("1")], phase: phaseName("1") });
const running = (): Life => ({ status: "running", phases: [phaseName("1")], phase: phaseName("1"), rest: false, finished: [] });
const finishing = (end?: JournalEntry): Life => ({ status: "finishing", phases: [phaseName("1")], finished: [phaseName("1")], ...(end ? { end } : {}) });
const entry = (step: JournalEntry["step"], tip: string): JournalEntry => ({ step, main: "m0", tip, at: "2026-12-01T10:00:00Z" });

/**
 * A fixture: the records, each story's file (in `stories/` or `done/`, or none), whether it has a worktree,
 * its branch's tip, and the commits main holds.
 */
type World = {
  stories: Record<string, StoryRecord>;
  files: Record<string, "open" | "done">;
  worktrees: string[];
  branches: Record<string, string>;
  main: string[];
  /** A story file's text by story id (empty when not given), and each epic's file in the epic folder by its name. */
  texts: Record<string, string>;
  epics: Record<string, { record: EpicRecord; text: string }>;
  /** The files under the old epic folders at a branch tip, by tip (none when not given). */
  oldEpics?: Record<string, string[]>;
  /** The branches on origin, by name, and the stories whose watcher is alive or whose landing is under way. */
  origin: Record<string, string>;
  watchers: string[];
  landing: string[];
  /** The step a live runner's lock names, by story id. */
  steps: Record<string, RunStep>;
  /** The store's last event, and the backup's (null with no backup). */
  last: number;
  backed: number | null;
  /** More paths that exist, under the root (a claim's worktree). */
  paths?: string[];
};

/** The doctor's deps reading `w`: its paths exist, and git answers `rev-parse` of a branch and `merge-base --is-ancestor`. */
function depsOf(w: World): DoctorDeps {
  const paths = new Set<string>();
  const texts = new Map<string, string>();
  for (const [id, where] of Object.entries(w.files)) {
    const file = join(ROOT, where === "open" ? STORIES_DIR : DONE_STORIES_DIR, `${id}.md`);
    paths.add(file);
    texts.set(file, w.texts[id] ?? "");
  }
  for (const [name, { text }] of Object.entries(w.epics)) {
    paths.add(join(ROOT, EPICS_DIR, name));
    texts.set(join(ROOT, EPICS_DIR, name), text);
  }
  for (const id of w.worktrees) paths.add(worktreePath(id, ROOT));
  for (const rel of w.paths ?? []) paths.add(join(ROOT, rel));
  const git = (_cwd: string, ...args: string[]): GitResult => {
    if (args[0] === "rev-parse" && args.at(-1) === "--git-common-dir") return { ok: true, out: join(ROOT, ".git") };
    if (args[0] === "rev-parse") {
      const id = /^refs\/heads\/run\/(.+)\^\{commit\}$/.exec(args.at(-1)!)?.[1];
      const tip = id === undefined ? undefined : w.branches[id];
      return tip === undefined ? { ok: false, out: "", reason: "other" } : { ok: true, out: tip };
    }
    if (args[0] === "ls-tree") return { ok: true, out: (w.oldEpics?.[args[3]!] ?? []).join("\n") };
    if (args[0] === "merge-base" && args[1] === "--is-ancestor") return w.main.includes(args[2]!) ? { ok: true, out: "" } : { ok: false, out: "", reason: "other" };
    if (args[0] === "ls-remote" && args[1] === "origin") {
      const tip = w.origin[args[2]!.replace(/^refs\/heads\//, "")];
      return { ok: true, out: tip === undefined ? "" : `${tip}\t${args[2]}` };
    }
    throw new Error(`unexpected git ${args.join(" ")}`);
  };
  const records: BacklogRecords = { stories: w.stories, epics: Object.fromEntries(Object.entries(w.epics).map(([name, e]) => [name, e.record])), settings: {} };
  return {
    git,
    exists: (p) => paths.has(p),
    read: (p) => texts.get(p) ?? null,
    records: () => records,
    watchers: () => w.watchers.map((id, i) => ({ id, pid: 100 + i })),
    landing: (id) => w.landing.includes(id),
    runnerStep: (id) => w.steps[id] ?? null,
    lastEvent: () => w.last,
    backedEvent: () => w.backed,
    claims: {},
  };
}

/** A clean world: one story of each status, each where the store says it is, and one in the cloud with no worktree. */
function clean(): World {
  return {
    stories: {
      todo1: rec(todo()),
      done1: rec(done()),
      plan1: rec(planned()),
      run1: rec(running()),
      fin1: rec(finishing(entry("retro", "t-fin1"))),
      fin2: rec(finishing()),
      cloud1: rec(running(), { cloud: { session: null, url: null, fired: null } }),
    },
    files: { todo1: "open", done1: "done", plan1: "open", run1: "open", fin1: "open", fin2: "open", cloud1: "open" },
    worktrees: ["plan1", "run1", "fin1", "fin2"],
    branches: { plan1: "t-plan1", run1: "t-run1", fin1: "t-fin1", fin2: "t-fin2" },
    main: ["m0"],
    texts: {},
    epics: {},
    origin: {},
    watchers: ["cloud1"],
    landing: [],
    steps: {},
    last: 4,
    backed: 4,
  };
}

/** A park by the planner on two decisions, the first recommending "yes", with the store's answers `answers` by number. */
function park(answers: Record<number, string> = {}): Park {
  const decisions = [1, 2].map((n) => ({
    n,
    text: `Question ${n}?`,
    recommendation: n === 1 ? "yes" : null,
    confidence: null,
    ...(answers[n] === undefined ? {} : { answer: { text: answers[n]!, accepted: false, at: "2026-12-02T09:00:00Z" } }),
  }));
  return { at: "2026-12-01T10:00:00Z", by: "planner", decisions };
}

/** A file's **Open decisions** section with the two questions of `park`, each answered on 2026-12-03 when `answers` gives it. */
function decisionsText(answers: Record<number, string> = {}): string {
  const items = [1, 2].flatMap((n) => [`${n}. Question ${n}?`, ...(answers[n] === undefined ? [] : ["", `   **User decision (2026-12-03):** ${answers[n]}`]), ""]);
  return ["# A story", "", "## Open decisions", "", ...items].join("\n");
}

/** A record in the cloud, fired, with `more` on its cloud part. */
const inCloud = (more: Partial<Cloud> = {}): Partial<StoryRecord> => ({ cloud: { session: "s1", url: "https://cloud/s1", fired: "2026-12-01T10:00:00Z", ...more } });

/** A record claimed by an interactive session, with `more` on its claim: session `s-<id>`, worktree `.claude/worktrees/<id>`. */
const claimed = (id: string, more: Partial<Interactive> = {}): Partial<StoryRecord> => ({ interactive: { sessions: [`s-${id}`], claimed: "2026-12-11T00:00:00Z", reading: null, worktree: `.claude/worktrees/${id}`, ...more } });

/** A transcripts' root folder holding ROOT's project folder, with session `session`'s transcript last modified at each `at`. */
function projectsWith(transcripts: Record<string, string>): string {
  const projects = mkdtempSync(join(tmpdir(), "doctor-projects-"));
  after(() => rmSync(projects, { recursive: true, force: true }));
  const dir = join(projects, ROOT.replace(/[^A-Za-z0-9]/g, "-"));
  mkdirSync(dir);
  for (const [session, at] of Object.entries(transcripts)) {
    const file = join(dir, `${session}.jsonl`);
    writeFileSync(file, "{}\n");
    utimesSync(file, new Date(at), new Date(at));
  }
  return projects;
}

describe("backlog doctor", () => {
  it("finds nothing on a clean backlog", () => {
    assert.deepEqual(doctor(ROOT, depsOf(clean())), []);
  });

  it("finds nothing when parks, cloud runs and the backup agree with the files, origin and the watchers", () => {
    const w = clean();
    Object.assign(w.stories, { parked: rec({ status: "todo", park: park({ 1: "no" }) }), cloud2: rec(running(), inCloud({ tip: "c2" })), landed: rec(running(), inCloud({ tip: "c3", stop: "a stop" })) });
    Object.assign(w.files, { parked: "open", cloud2: "open", landed: "open" });
    w.texts["parked"] = decisionsText({ 1: "no" });
    w.epics["e.md"] = { record: { priority: null, created: null, park: park() }, text: decisionsText() };
    Object.assign(w.origin, { "run/cloud2": "c2", "run/landed": "c3" });
    w.watchers.push("cloud2");
    assert.deepEqual(doctor(ROOT, depsOf(w)), []);
  });

  it("settles a park's answer the file has and the store lacks, and stops on one the file lacks", () => {
    const w = clean();
    Object.assign(w.stories, { filed: rec({ status: "todo", park: park() }), stored: rec({ status: "running", phases: [phaseName("1")], phase: phaseName("1"), rest: false, finished: [], park: park({ 2: "later" }) }) });
    Object.assign(w.files, { filed: "open", stored: "open" });
    w.worktrees.push("stored");
    Object.assign(w.branches, { stored: "t-stored" });
    w.texts["filed"] = decisionsText({ 1: "yes", 2: "only on Sundays" });
    w.texts["stored"] = decisionsText();
    w.epics["e.md"] = { record: { priority: null, created: null, park: park() }, text: decisionsText({ 2: "drop it" }) };
    const lines = doctor(ROOT, depsOf(w));
    assert.deepEqual(
      lines.map((l) => [l.check, l.subject, l.severity, l.fix]),
      [
        ["decision", "filed", "note", "npm run backlog -- decide filed 1 --accept"],
        ["decision", "filed", "note", 'npm run backlog -- decide filed 2 "only on Sundays"'],
        ["decision", "stored", "stop", 'npm run backlog -- decide stored 2 "later"'],
        ["decision", "e.md", "note", 'npm run backlog -- decide e.md 2 "drop it"'],
      ],
    );
    assert.deepEqual(
      lines.map((l) => l.settle),
      [
        { kind: "decision-answered", subject: { kind: "story", id: "filed" }, n: 1, text: "yes", accepted: true, at: "2026-12-03T00:00:00.000Z" },
        { kind: "decision-answered", subject: { kind: "story", id: "filed" }, n: 2, text: "only on Sundays", accepted: false, at: "2026-12-03T00:00:00.000Z" },
        undefined,
        { kind: "decision-answered", subject: { kind: "epic", id: "e.md" }, n: 2, text: "drop it", accepted: false, at: "2026-12-03T00:00:00.000Z" },
      ],
    );
  });

  it("notes a cloud story's branch gone from origin, a cloud story with no watcher, and a watcher of a story not in the cloud", () => {
    const w = clean();
    Object.assign(w.stories, { gone: rec(running(), inCloud({ tip: "c-gone" })), ahead: rec(running(), inCloud({ tip: "c-old" })), busy: rec(running(), inCloud({ tip: "c-busy" })) });
    Object.assign(w.files, { gone: "open", ahead: "open", busy: "open" });
    Object.assign(w.origin, { "run/ahead": "c-new", "run/busy": "c-busy" });
    w.watchers.push("gone", "todo1");
    w.landing.push("busy");
    const lines = doctor(ROOT, depsOf(w));
    assert.deepEqual(
      lines.map((l) => [l.check, l.subject, l.severity, l.fix]),
      [
        ["watcher", "ahead", "note", "npm run run-story -- --watch ahead"],
        ["cloud", "gone", "note", "git push origin c-gone:refs/heads/run/gone"],
        ["watcher", "todo1", "note", "kill 102"],
      ],
    );
    assert.match(lines[0]!.problem, /run\/ahead on origin is at c-new, past the copied c-old/);
  });

  it("stops on a claim whose worktree or branch is missing, until its landing has merged", () => {
    const w = clean();
    const ids = ["here1", "nowt", "nobr", "neither", "landed"];
    Object.assign(w.stories, Object.fromEntries(ids.map((id) => [id, rec(running(), id === "landed" ? claimed(id, { landing: "merged" }) : claimed(id))])));
    for (const id of ids) w.files[id] = "open";
    w.paths = ["here1", "nobr"].map((id) => `.claude/worktrees/${id}`);
    Object.assign(w.branches, { here1: "t-here1", nowt: "t-nowt" });
    const projects = projectsWith(Object.fromEntries(ids.map((id) => [`s-${id}`, "2026-12-11T01:00:00Z"])));
    const lines = doctor(ROOT, { ...depsOf(w), claims: { now: new Date("2026-12-11T02:00:00Z"), projects } });
    assert.deepEqual(
      lines.map((l) => [l.check, l.subject, l.severity, l.fix]),
      [
        ["branch", "neither", "stop", "git branch run/neither <commit> (the claim's last commit, from `git reflog`), or npm run run-story -- neither --release"],
        ["worktree", "neither", "stop", "git worktree add .claude/worktrees/neither run/neither"],
        ["branch", "nobr", "stop", "git -C .claude/worktrees/nobr switch -c run/nobr"],
        ["worktree", "nowt", "stop", "git worktree add .claude/worktrees/nowt run/nowt"],
      ],
    );
    assert.match(lines[2]!.problem, /nobr is claimed by an interactive session, and there is no branch run\/nobr/);
  });

  it("notes a claim with no transcript activity past STALE_MS, by the clock it is given", () => {
    const w = clean();
    const ids = ["fresh", "edge", "idle", "silent", "young"];
    Object.assign(w.stories, Object.fromEntries(ids.map((id) => [id, rec(running(), claimed(id, id === "young" ? { claimed: "2026-12-11T05:00:00Z" } : {}))])));
    for (const id of ids) w.files[id] = "open";
    w.paths = ids.map((id) => `.claude/worktrees/${id}`);
    Object.assign(w.branches, Object.fromEntries(ids.map((id) => [id, `t-${id}`])));
    // At 10:00, `edge` was last active 6 h before to the minute, `idle` a minute earlier; `silent` has no transcript since its claim at 00:00.
    const projects = projectsWith({ "s-fresh": "2026-12-11T09:00:00Z", "s-edge": "2026-12-11T04:00:00Z", "s-idle": "2026-12-11T03:59:00Z" });
    const lines = doctor(ROOT, { ...depsOf(w), claims: { now: new Date("2026-12-11T10:00:00Z"), projects } });
    assert.deepEqual(
      lines.map((l) => [l.check, l.subject, l.severity]),
      [
        ["claim", "idle", "note"],
        ["claim", "silent", "note"],
      ],
    );
    assert.match(lines[0]!.problem, /idle is claimed by an interactive session since 2026-12-11T00:00:00Z, and its sessions are stale \(active 6 h ago, stale\)/);
    assert.match(lines[1]!.problem, /\(no activity seen, stale\)/);
    assert.equal(lines[1]!.fix, "resume one of its sessions (s-silent), or npm run run-story -- silent --release");
  });

  it("notes the backup's distance from the store", () => {
    const behind = clean();
    behind.backed = 1;
    assert.deepEqual(
      doctor(ROOT, depsOf(behind)).map((l) => [l.check, l.subject, l.severity, l.fix, l.problem]),
      [["backup", "store", "note", "npm run backlog -- backup", "the store's last event is 4, and the backup's 1: 3 events are not backed up"]],
    );
    assert.equal(doctor(ROOT, depsOf(behind))[0]!.behind, 3);
    const none = clean();
    none.backed = null;
    assert.deepEqual(doctor(ROOT, depsOf(none)).map((l) => [l.check, l.fix, l.behind]), [["backup", "npm run backlog -- backup", undefined]]);
    none.last = 0;
    assert.deepEqual(doctor(ROOT, depsOf(none)), [], "an empty store needs no backup");
    const level = clean();
    assert.equal(level.backed, level.last);
    assert.deepEqual(doctor(ROOT, depsOf(level)), []);
    const ahead = clean();
    ahead.backed = 6;
    assert.deepEqual(doctor(ROOT, depsOf(ahead)).map((l) => [l.check, l.fix, l.behind]), [["backup", "npm run backlog -- state-log", undefined]]);
    const unread = { ...depsOf(clean()), backedEvent: () => { throw new Error("no cat-file"); } };
    assert.deepEqual(doctor(ROOT, unread).map((l) => [l.check, l.problem]), [["backup", "the backup could not be read: no cat-file"]]);
  });

  it("stops on each merge driver .gitattributes names that git's config lacks, and not on git's own", () => {
    const deps = depsOf(clean());
    const attributes = ["# drivers", "a.txt merge=union", "data/x.csv merge=ageben-lexicon", "data/y.csv merge=ageben-lexicon", "z.json merge=ageben-sidebar", "w.md merge=other", ""].join("\n");
    const defined = new Set(["ageben-sidebar"]);
    const withDrivers: Partial<DoctorDeps> = {
      ...deps,
      read: (p) => (p === join(ROOT, ".gitattributes") ? attributes : deps.read(p)),
      git: (cwd, ...args) => {
        if (args[0] !== "config") return deps.git(cwd, ...args);
        const name = /^merge\.(.+)\.driver$/.exec(args[2]!)![1]!;
        return defined.has(name) ? { ok: true, out: "npx --no-install tsx x.ts %O %A %B" } : { ok: false, out: "", reason: "other" };
      },
    };
    assert.deepEqual(
      doctor(ROOT, withDrivers).map((l) => [l.check, l.subject, l.severity, l.fix]),
      [
        ["merge-driver", "ageben-lexicon", "stop", "node scripts/merge-drivers/install.mjs"],
        ["merge-driver", "other", "stop", "git config merge.other.driver '<command> %O %A %B'"],
      ],
    );
    defined.add("ageben-lexicon").add("other");
    assert.deepEqual(doctor(ROOT, withDrivers), []);
  });

  it("gives one line for each mismatch, naming its check and its fix", () => {
    const w = clean();
    Object.assign(w.stories, {
      folder: rec(done()),
      gone: rec(planned()),
      nowt: rec(planned()),
      nobranch: rec(running()),
      journal: rec(finishing(entry("fold", "t-journal"))),
    });
    Object.assign(w.files, { folder: "open", nowt: "open", nobranch: "open", journal: "open" });
    w.worktrees.push("gone", "nobranch", "journal");
    Object.assign(w.branches, { gone: "t-gone", nowt: "t-nowt", journal: "t-journal" });
    const lines = doctor(ROOT, depsOf(w));
    assert.deepEqual(
      lines.map((l) => [l.check, l.subject, l.severity]),
      [
        ["folder", "folder", "note"],
        ["story-file", "gone", "stop"],
        ["journal", "journal", "stop"],
        ["branch", "nobranch", "stop"],
        ["worktree", "nowt", "stop"],
      ],
    );
    const fix = Object.fromEntries(lines.map((l) => [l.subject, l.fix]));
    assert.equal(fix["folder"], `git mv ${STORIES_DIR}/folder.md ${DONE_STORIES_DIR}/folder.md`);
    assert.match(fix["gone"]!, new RegExp(`^git checkout .*-- ${STORIES_DIR}/gone\\.md$`));
    assert.equal(fix["journal"], "git merge --no-ff run/journal");
    assert.equal(fix["nobranch"], "git -C .claude/worktrees/nobranch switch -c run/nobranch");
    assert.equal(fix["nowt"], "git worktree add .claude/worktrees/nowt run/nowt");
  });

  it("stops on a run branch that still has an epic in an old folder, with the git mv that settles it", () => {
    const w = clean();
    w.oldEpics = { "t-run1": [`${EPICS_READY_DIR}/e.md`] };
    const lines = doctor(ROOT, depsOf(w));
    assert.deepEqual(
      lines.map((l) => [l.check, l.subject, l.severity, l.problem]),
      [["epic-folder", "run1", "stop", `run/run1 has the epic ${EPICS_READY_DIR}/e.md in an old folder`]],
    );
    assert.equal(lines[0]!.fix, `git -C .claude/worktrees/run1 mv ${EPICS_READY_DIR}/e.md ${EPICS_DIR}/e.md && git -C .claude/worktrees/run1 commit -m "run1: ${EPICS_DIR}/e.md in the one epic folder"`);
  });

  it("reads a journal entry against git: a merge main holds early, a branch moved or lost, and a merge landed past it", () => {
    const w = clean();
    Object.assign(w.stories, {
      early: rec(finishing(entry("verify", "t-early"))),
      moved: rec(finishing(entry("rebase", "t-old"))),
      lost: rec(finishing(entry("audit", "t-lost"))),
      folded: rec(finishing(entry("cleanup", "t-folded"))),
      folder2: rec(finishing(entry("fold", "t-folder2"))),
    });
    Object.assign(w.files, { early: "open", moved: "open", lost: "open", folded: "done", folder2: "done" });
    w.worktrees.push("early", "moved", "lost");
    Object.assign(w.branches, { early: "t-early", moved: "t-new" });
    w.main.push("t-early", "t-folded", "t-folder2");
    const lines = doctor(ROOT, depsOf(w));
    assert.deepEqual(
      lines.map((l) => [l.check, l.subject, l.severity, l.fix]),
      [
        ["journal", "early", "note", "npm run run-queue"],
        ["folder", "folded", "note", "npm run run-queue"],
        ["folder", "folder2", "note", "npm run run-queue"],
        ["journal", "lost", "stop", "git branch run/lost t-lost"],
        ["journal", "moved", "note", "npm run run-queue"],
      ],
    );
  });

  it("stays quiet on a moved branch or an early merge while a live runner is in the journal's step, the lock's merge spanning the rebase", () => {
    const w = clean();
    Object.assign(w.stories, {
      optimizing: rec(finishing(entry("optimize", "t-opt"))),
      rebasing: rec(finishing(entry("rebase", "t-reb"))),
      other: rec(finishing(entry("optimize", "t-oth"))),
      merging: rec(finishing(entry("merge", "t-mer"))),
      landed: rec(finishing(entry("merge", "t-lan"))),
    });
    Object.assign(w.files, { optimizing: "open", rebasing: "open", other: "open", merging: "open", landed: "open" });
    w.worktrees.push("optimizing", "rebasing", "other", "merging", "landed");
    Object.assign(w.branches, { optimizing: "t-opt2", rebasing: "t-reb2", other: "t-oth2", merging: "t-mer", landed: "t-lan" });
    w.main.push("t-mer", "t-lan");
    Object.assign(w.steps, { optimizing: "optimize", rebasing: "merge", other: "retro", merging: "merge" });
    assert.deepEqual(
      doctor(ROOT, depsOf(w)).map((l) => [l.check, l.subject]),
      [
        ["journal", "landed"],
        ["journal", "other"],
      ],
    );
  });
});
