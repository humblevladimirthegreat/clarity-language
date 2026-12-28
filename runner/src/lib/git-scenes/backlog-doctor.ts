/**
 * The git scenes of `backlog-doctor.ts` (`git-scene.ts`): one clone whose `run/<id>` branches, merges into `main` and
 * origin's branches each case's records name, and the doctor run on each case's records. The cases live here, so the
 * scene's hash covers them; the test asserts on the lines each gives.
 */
import { mkdirSync, mkdtempSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import type { BacklogRecords } from "../backlog-commands.ts";
import { doctor, type DoctorDeps, type DoctorLine } from "../backlog-doctor.ts";
import type { Cloud, EpicRecord, SessionBuild, StoryRecord } from "../backlog-record.ts";
import type { JournalEntry, Park } from "../backlog-schemas.ts";
import { mainCheckout } from "../checkouts.ts";
import type { GitRun } from "../git-run.ts";
import { defineScenes, must, type SceneSetup } from "../git-scene.ts";
import { DONE_STORIES_DIR, EPICS_DIR, EPICS_READY_DIR, phaseName, STORIES_DIR } from "../plan-paths.ts";
import type { Life } from "../run-queue-life.ts";
import { worktreePath } from "../run-queue-procs.ts";
import type { RunStep } from "../story-stage.ts";

/**
 * The commits the setup makes, each off `main` and tagged `tip/<name>`: `old1`'s holds an epic in an old folder, and
 * `main` holds the `MERGED` ones through a merge.
 */
const COMMITS = ["plan1", "run1", "fin1", "fin2", "stored", "here1", "nowt", "fresh", "edge", "idle", "silent", "young", "gone", "journal", "old1", "early", "old", "new", "lost", "opt", "opt2", "reb", "reb2", "oth", "oth2", "mer", "lan", "folded", "folder2", "c2", "c3", "c-new", "c-old", "c-busy", "c-gone"];
const MERGED = ["early", "mer", "lan", "folded", "folder2"];

/** The local branches `run/<id>`, each at the commit it names. */
const LOCAL: Record<string, string> = {
  ...Object.fromEntries(["plan1", "run1", "fin1", "fin2", "stored", "here1", "nowt", "fresh", "edge", "idle", "silent", "young", "gone", "journal", "old1", "early"].map((id) => [id, id])),
  moved: "new",
  optimizing: "opt2",
  rebasing: "reb2",
  other: "oth2",
  merging: "mer",
  landed: "lan",
};

/** Origin's branches `run/<id>`, each at the commit it names. */
const ORIGIN: Record<string, string> = { cloud2: "c2", landed: "c3", ahead: "c-new", busy: "c-busy" };

/** Makes the commits, the merges into `main`, the local branches and origin's, and the one merge driver git's config defines. */
function build({ git, commit }: SceneSetup): void {
  for (const name of COMMITS) {
    git("checkout", "-q", "--detach", "main");
    commit({ [`tips/${name}.txt`]: `${name}\n`, ...(name === "old1" ? { [`${EPICS_READY_DIR}/e.md`]: "# E\n" } : {}) }, name);
    git("tag", `tip/${name}`);
    if (!MERGED.includes(name)) continue;
    git("checkout", "-q", "main");
    git("merge", "-q", "--no-ff", "-m", `merge ${name}`, `tip/${name}`);
  }
  git("checkout", "-q", "main");
  for (const [id, name] of Object.entries(LOCAL)) git("branch", `run/${id}`, `tip/${name}`);
  for (const [id, name] of Object.entries(ORIGIN)) git("push", "-q", "origin", `refs/tags/tip/${name}:refs/heads/run/${id}`);
  git("config", "merge.ageben-sidebar.driver", "npx --no-install tsx x.ts %O %A %B");
}

/** Each commit by its name, and `main`'s tip. */
export type Tips = Record<string, string>;

/**
 * A case's fixture: the records, each story's file (in `stories/` or `done/`, or none), whether it has a worktree,
 * and the files and paths the doctor's other reads see.
 */
type World = {
  stories: Record<string, StoryRecord>;
  files: Record<string, "open" | "done">;
  worktrees: string[];
  /** A story file's text by story id (empty when not given), and each epic's file in the epic folder by its name. */
  texts: Record<string, string>;
  epics: Record<string, { record: EpicRecord; text: string }>;
  /** The stories whose watcher is alive or whose landing is under way. */
  watchers: string[];
  landing: string[];
  /** The step a live runner's lock names, by story id. */
  steps: Record<string, RunStep>;
  /** The store's last event, and the backup's (null with no backup). */
  last: number;
  backed: number | null;
  /** The time of every store event (the scenes' clock, `NOW`, when not given). */
  eventAt?: string;
  /** More paths that exist, under the root (a claim's worktree). */
  paths?: string[];
};

/** A story's record with `life`, and no priority. */
const rec = (life: Life, more: Partial<StoryRecord> = {}): StoryRecord => ({ life, priority: null, skipRetro: false, created: null, staged: {}, ...more });

const todo = (): Life => ({ status: "todo" });
const done = (): Life => ({ status: "done" });
const planned = (): Life => ({ status: "planned", phases: [phaseName("1")], phase: phaseName("1") });
const running = (): Life => ({ status: "running", phases: [phaseName("1")], phase: phaseName("1"), rest: false, finished: [] });
const finishing = (end?: JournalEntry): Life => ({ status: "finishing", phases: [phaseName("1")], finished: [phaseName("1")], ...(end ? { end } : {}) });

/** What one case reads: the clone's root, the scene's git, and the commits. */
type Ctx = { root: string; git: GitRun; t: Tips };

/** A journal entry about to run `step`, with the branch at commit `tip` and `main` at its tip. */
const entry = (c: Ctx, step: JournalEntry["step"], tip: string): JournalEntry => ({ step, main: c.t["main"]!, tip: c.t[tip]!, at: "2026-12-01T10:00:00Z" });

/** The backup scenes' clock, and the deps that read it. */
const NOW = "2026-12-11T10:00:00Z";
const AT_NOW: Partial<DoctorDeps> = { claims: { now: new Date(NOW) } };

/** The doctor's deps reading `w`, with the scene's git: its paths exist, and its files hold its texts. */
function depsOf(c: Ctx, w: World): DoctorDeps {
  const paths = new Set<string>();
  const texts = new Map<string, string>();
  for (const [id, where] of Object.entries(w.files)) {
    const file = join(c.root, where === "open" ? STORIES_DIR : DONE_STORIES_DIR, `${id}.md`);
    paths.add(file);
    texts.set(file, w.texts[id] ?? "");
  }
  for (const [name, { text }] of Object.entries(w.epics)) {
    paths.add(join(c.root, EPICS_DIR, name));
    texts.set(join(c.root, EPICS_DIR, name), text);
  }
  for (const id of w.worktrees) paths.add(worktreePath(id, c.root));
  for (const rel of w.paths ?? []) paths.add(join(c.root, rel));
  const records: BacklogRecords = { stories: w.stories, epics: Object.fromEntries(Object.entries(w.epics).map(([name, e]) => [name, e.record])), settings: {} };
  return {
    git: c.git,
    exists: (p) => paths.has(p),
    read: (p) => texts.get(p) ?? null,
    records: () => records,
    watchers: () => w.watchers.map((id, i) => ({ id, pid: 100 + i })),
    landing: (id) => w.landing.includes(id),
    runnerStep: (id) => w.steps[id] ?? null,
    lastEvent: () => w.last,
    backedEvent: () => w.backed,
    eventAt: () => w.eventAt ?? NOW,
    claims: {},
  };
}

/** A clean world: one story of each status, each where the store says it is, and one in the cloud with no worktree. */
function clean(c: Ctx): World {
  return {
    stories: {
      todo1: rec(todo()),
      done1: rec(done()),
      plan1: rec(planned()),
      run1: rec(running()),
      fin1: rec(finishing(entry(c, "retro", "fin1"))),
      fin2: rec(finishing()),
      cloud1: rec(running(), { cloud: { session: null, url: null, fired: null } }),
    },
    files: { todo1: "open", done1: "done", plan1: "open", run1: "open", fin1: "open", fin2: "open", cloud1: "open" },
    worktrees: ["plan1", "run1", "fin1", "fin2"],
    texts: {},
    epics: {},
    watchers: ["cloud1"],
    landing: [],
    steps: {},
    last: 4,
    backed: 4,
  };
}

/** The doctor's lines on `w`, in the clone. */
const lines = (c: Ctx, w: World, more: Partial<DoctorDeps> = {}): DoctorLine[] => doctor(mainCheckout(c.root), { ...depsOf(c, w), ...more });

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

/** A record in the cloud, fired, last copied at commit `tip`, with `more` on its cloud part. */
const inCloud = (c: Ctx, tip: string, more: Partial<Cloud> = {}): Partial<StoryRecord> => ({ cloud: { session: "s1", url: "https://cloud/s1", fired: "2026-12-01T10:00:00Z", tip: c.t[tip]!, ...more } });

/** A record claimed by a session build, with `more` on its claim: session `s-<id>`, worktree `.claude/worktrees/<id>`. */
const claimed = (id: string, more: Partial<SessionBuild> = {}): Partial<StoryRecord> => ({ sessionBuild: { sessions: [`s-${id}`], claimed: "2026-12-11T00:00:00Z", reading: null, worktree: `.claude/worktrees/${id}`, ...more } });

/**
 * The doctor's lines on `w` at `now`, with a transcripts' root folder holding the clone's project folder, session
 * `session`'s transcript last modified at each `at`; the folder is removed after.
 */
function withTranscripts(c: Ctx, w: World, now: string, transcripts: Record<string, string>): DoctorLine[] {
  const projects = mkdtempSync(join(tmpdir(), "doctor-projects-"));
  try {
    const dir = join(projects, c.root.replace(/[^A-Za-z0-9]/g, "-"));
    mkdirSync(dir);
    for (const [session, at] of Object.entries(transcripts)) {
      const file = join(dir, `${session}.jsonl`);
      writeFileSync(file, "{}\n");
      utimesSync(file, new Date(at), new Date(at));
    }
    return lines(c, w, { claims: { now: new Date(now), projects } });
  } finally {
    rmSync(projects, { recursive: true, force: true });
  }
}

/** The `.gitattributes` the merge-driver cases read: union is git's own, the rest name drivers. */
const ATTRIBUTES = ["# drivers", "a.txt merge=union", "data/x.csv merge=ageben-lexicon", "data/y.csv merge=ageben-lexicon", "z.json merge=ageben-sidebar", "w.md merge=other", ""].join("\n");

/** The clean world, reading `ATTRIBUTES` as the clone's `.gitattributes`, and `manifest` as its `package.json`. */
function withDrivers(c: Ctx, manifest = "{}"): DoctorLine[] {
  const deps = depsOf(c, clean(c));
  const files = new Map([[join(c.root, ".gitattributes"), ATTRIBUTES], [join(c.root, "package.json"), manifest]]);
  return lines(c, clean(c), { read: (p) => files.get(p) ?? deps.read(p) });
}

/** Each case, by name: the doctor's lines on its records. */
const CASES = {
  /** Parks, cloud runs and the backup that agree with the files, origin and the watchers. */
  agree: (c) => {
    const w = clean(c);
    Object.assign(w.stories, { parked: rec({ status: "todo", park: park({ 1: "no" }) }), cloud2: rec(running(), inCloud(c, "c2")), landed: rec(running(), inCloud(c, "c3", { stop: "a stop" })) });
    Object.assign(w.files, { parked: "open", cloud2: "open", landed: "open" });
    w.texts["parked"] = decisionsText({ 1: "no" });
    w.epics["e.md"] = { record: { priority: null, created: null, park: park() }, text: decisionsText() };
    w.watchers.push("cloud2");
    return lines(c, w);
  },
  /** Park answers in a file the store lacks, one in the store the file lacks, and one in an epic's file. */
  parks: (c) => {
    const w = clean(c);
    Object.assign(w.stories, { filed: rec({ status: "todo", park: park() }), stored: rec({ status: "running", phases: [phaseName("1")], phase: phaseName("1"), rest: false, finished: [], park: park({ 2: "later" }) }) });
    Object.assign(w.files, { filed: "open", stored: "open" });
    w.worktrees.push("stored");
    w.texts["filed"] = decisionsText({ 1: "yes", 2: "only on Sundays" });
    w.texts["stored"] = decisionsText();
    w.epics["e.md"] = { record: { priority: null, created: null, park: park() }, text: decisionsText({ 2: "drop it" }) };
    return lines(c, w);
  },
  /** A cloud story whose branch origin lacks, one whose branch moved past its copy with no watcher, one landing, and a watcher of a story not in the cloud. */
  cloud: (c) => {
    const w = clean(c);
    Object.assign(w.stories, { gone: rec(running(), inCloud(c, "c-gone")), ahead: rec(running(), inCloud(c, "c-old")), busy: rec(running(), inCloud(c, "c-busy")) });
    Object.assign(w.files, { gone: "open", ahead: "open", busy: "open" });
    w.watchers.push("gone", "todo1");
    w.landing.push("busy");
    return lines(c, w);
  },
  /** Claims with their worktree and branch, with one of them, with neither, and one whose landing merged. */
  claims: (c) => {
    const w = clean(c);
    const ids = ["here1", "nowt", "nobr", "neither", "landed"];
    Object.assign(w.stories, Object.fromEntries(ids.map((id) => [id, rec(running(), id === "landed" ? claimed(id, { landing: "merged" }) : claimed(id))])));
    for (const id of ids) w.files[id] = "open";
    w.paths = ["here1", "nobr"].map((id) => `.claude/worktrees/${id}`);
    return withTranscripts(c, w, "2026-12-11T02:00:00Z", Object.fromEntries(ids.map((id) => [`s-${id}`, "2026-12-11T01:00:00Z"])));
  },
  /** Claims at 10:00: `edge` last active 6 h before to the minute, `idle` a minute earlier, `silent` with no transcript since its claim at 00:00, `young` claimed at 05:00. */
  stale: (c) => {
    const w = clean(c);
    const ids = ["fresh", "edge", "idle", "silent", "young"];
    Object.assign(w.stories, Object.fromEntries(ids.map((id) => [id, rec(running(), claimed(id, id === "young" ? { claimed: "2026-12-11T05:00:00Z" } : {}))])));
    for (const id of ids) w.files[id] = "open";
    w.paths = ids.map((id) => `.claude/worktrees/${id}`);
    return withTranscripts(c, w, "2026-12-11T10:00:00Z", { "s-fresh": "2026-12-11T09:00:00Z", "s-edge": "2026-12-11T04:00:00Z", "s-idle": "2026-12-11T03:59:00Z" });
  },
  /**
   * The backup behind the store by many events, by a few, by a few a day old and by a few a little younger; then
   * missing, missing on an empty store, ahead, and unreadable.
   */
  backupBehind: (c) => lines(c, { ...clean(c), backed: 1, last: 51 }, AT_NOW),
  backupFew: (c) => lines(c, { ...clean(c), backed: 1, last: 50 }, AT_NOW),
  backupOld: (c) => lines(c, { ...clean(c), backed: 1, eventAt: "2026-12-10T10:00:00Z" }, AT_NOW),
  backupYoung: (c) => lines(c, { ...clean(c), backed: 1, eventAt: "2026-12-10T10:01:00Z" }, AT_NOW),
  backupNone: (c) => lines(c, { ...clean(c), backed: null }),
  backupEmpty: (c) => lines(c, { ...clean(c), backed: null, last: 0 }),
  backupAhead: (c) => lines(c, { ...clean(c), backed: 6 }),
  backupUnread: (c) =>
    lines(c, clean(c), {
      backedEvent: () => {
        throw new Error("no cat-file");
      },
    }),
  /** The drivers `ATTRIBUTES` names, with git's config defining only `ageben-sidebar`; then all of them. */
  driversSome: (c) => withDrivers(c),
  /** The same drivers in a project whose install step sets them. */
  driversPrepared: (c) => withDrivers(c, JSON.stringify({ scripts: { prepare: "node install.mjs" } })),
  driversAll: (c) => {
    must(c.git(c.root, "config", "merge.ageben-lexicon.driver", "npx --no-install tsx x.ts %O %A %B"));
    must(c.git(c.root, "config", "merge.other.driver", "other %O %A %B"));
    return withDrivers(c);
  },
  /** A done story in the open folder, a story file gone, a journal past a merge main lacks, a branch missing, a worktree missing. */
  mismatch: (c) => {
    const w = clean(c);
    Object.assign(w.stories, { folder: rec(done()), gone: rec(planned()), nowt: rec(planned()), nobranch: rec(running()), journal: rec(finishing(entry(c, "fold", "journal"))) });
    Object.assign(w.files, { folder: "open", nowt: "open", nobranch: "open", journal: "open" });
    w.worktrees.push("gone", "nobranch", "journal");
    return lines(c, w);
  },
  /** A run branch whose tip has an epic in an old folder. */
  oldEpic: (c) => {
    const w = clean(c);
    w.stories["old1"] = rec(running());
    w.files["old1"] = "open";
    w.worktrees.push("old1");
    return lines(c, w);
  },
  /** Journal entries: a merge main holds early, a branch moved, a branch lost, and merges landed past the entry. */
  journal: (c) => {
    const w = clean(c);
    Object.assign(w.stories, {
      early: rec(finishing(entry(c, "verify", "early"))),
      moved: rec(finishing(entry(c, "rebase", "old"))),
      lost: rec(finishing(entry(c, "audit", "lost"))),
      folded: rec(finishing(entry(c, "cleanup", "folded"))),
      folder2: rec(finishing(entry(c, "fold", "folder2"))),
    });
    Object.assign(w.files, { early: "open", moved: "open", lost: "open", folded: "done", folder2: "done" });
    w.worktrees.push("early", "moved", "lost");
    return lines(c, w);
  },
  /** Moved branches and early merges while a live runner is in the journal's step, or in another. */
  live: (c) => {
    const w = clean(c);
    Object.assign(w.stories, {
      optimizing: rec(finishing(entry(c, "optimize", "opt"))),
      rebasing: rec(finishing(entry(c, "rebase", "reb"))),
      other: rec(finishing(entry(c, "optimize", "oth"))),
      merging: rec(finishing(entry(c, "merge", "mer"))),
      landed: rec(finishing(entry(c, "merge", "lan"))),
    });
    Object.assign(w.files, { optimizing: "open", rebasing: "open", other: "open", merging: "open", landed: "open" });
    w.worktrees.push("optimizing", "rebasing", "other", "merging", "landed");
    Object.assign(w.steps, { optimizing: "optimize", rebasing: "merge", other: "retro", merging: "merge" });
    return lines(c, w);
  },
} satisfies Record<string, (c: Ctx) => DoctorLine[]>;

export const SCENES = defineScenes("backlog-doctor", {
  /** Each case's lines, and the commits, read back from the clone. */
  cases: {
    repo: { files: { "README.md": "doctor\n" } },
    origin: true,
    setup: build,
    run: ({ root, git }) => {
      const refs = git(root, "for-each-ref", "--format=%(refname) %(objectname)", "refs/tags/tip", "refs/heads/main").out;
      const t: Tips = Object.fromEntries(refs.split("\n").map((line) => {
        const [ref, commit] = line.split(" ");
        return [ref!.replace(/^refs\/(tags\/tip|heads)\//, ""), commit!];
      }));
      const c: Ctx = { root, git, t };
      const lines = Object.fromEntries(Object.entries(CASES).map(([name, make]) => [name, make(c)])) as Record<keyof typeof CASES, DoctorLine[]>;
      return { tips: t, lines };
    },
  },
});
