/**
 * The git scenes of the runner UI's server (`createRunnerUi`, `runner/src/runner-ui.ts`; `runner/src/runner-ui.test.ts`)
 * (`git-scene.ts`): each starts the server on the scene's folder with the scene's git, sends a case's requests and
 * closes it. Outside a repo, the status asks git for the main checkout and the backup refs, and the doctor asks it too:
 * each status case is built there in turn. In a new repo, a claimed story's view asks for its run branch; a refill, a
 * decision answer, a story's move and a story's flag commit their file.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { request } from "node:http";
import { dirname, join } from "node:path";

import type { Story, StoryState } from "../backlog.ts";
import { type StoryFile, storyFileText } from "../backlog-files.ts";
import type { NewPark } from "../backlog-schemas.ts";
import { type BacklogStore, forgetStore } from "../backlog-store-for.ts";
import { doctor, type DoctorLine } from "../backlog-doctor.ts";
import { seedCloud, seedRoot, seedSessionBuild, seedSettings } from "../backlog-store-seed.ts";
import { type Checkout, mainCheckout, type MainCheckout } from "../checkouts.ts";
import { defineScenes, type Ignore } from "../git-scene.ts";
import type { GitRun } from "../git-run.ts";
import { DONE_STORIES_DIR, EPICS_DIR, STORIES_DIR, epicFile, storyId } from "../plan-paths.ts";
import { parseSettings, type RunnerSettings } from "../run-queue-settings.ts";
import { sendSettings } from "../runner-settings-store.ts";
import { storyFlagReason } from "../runner-settings-commands.ts";
import { landingLockPath, writeWatcherPid } from "../run-story-record.ts";
import { holderOf } from "../live-process.mjs";
import { holderLines } from "../runner-lock.ts";
import { MAX_COMMAND, readReloadCommand, reloadCommandPath } from "../reload-command.ts";
import { setWaitingCommand, waitingFolder, type WaitingCommand } from "../reload-commands.ts";
import { createRunnerUi } from "../../runner-ui.ts";

/** The server's clock in every case but the doctor's. */
export const NOW = new Date("2026-12-10T09:00:00.000Z");

/** A pid no process has: above the kernel's largest (/proc/sys/kernel/pid_max), so a liveness check finds it dead with no process started to die. */
export const DEAD_PID = 2 ** 30;

/** A reply: its status, content type, body, and the page build its `X-Runner-UI-Build` header names (null with none). */
export type Got = { status: number; type: string; text: string; build: string | null };

/** A request to the server on `port` with the headers a page on it sends, `headers` laid over them (an undefined value drops one). */
export function sendTo(port: number, method: string, path: string, body?: string, headers: Record<string, string | undefined> = {}): Promise<Got> {
  const base: Record<string, string | undefined> = { Host: `127.0.0.1:${port}` };
  if (method === "POST") Object.assign(base, { Origin: `http://127.0.0.1:${port}`, "Content-Type": "application/json" });
  const all = Object.fromEntries(Object.entries({ ...base, ...headers }).filter((e): e is [string, string] => e[1] !== undefined));
  return new Promise((resolve, reject) => {
    const req = request({ host: "127.0.0.1", port, method, path, headers: all }, (res) => {
      const chunks: Buffer[] = [];
      res.on("data", (c: Buffer) => chunks.push(c));
      res.on("end", () => {
        const build = res.headers["x-runner-ui-build"];
        resolve({ status: res.statusCode ?? 0, type: String(res.headers["content-type"] ?? ""), text: Buffer.concat(chunks).toString("utf8"), build: typeof build === "string" ? build : null });
      });
    });
    req.on("error", reject);
    req.end(body);
  });
}

/**
 * Writes each story's file in `root`, with none of what its record holds, and seeds the folder's store with a record per
 * story (`states` giving a story's lifecycle) and per epic in `epics`. Returns the store.
 */
export function putIn(root: Checkout, stories: Story[], states: Record<string, StoryState> = {}, epics: Record<string, number | null> = {}): BacklogStore {
  for (const story of stories) {
    const { status, priority: _priority, skipRetro: _skipRetro, created: _created, ...front } = story;
    const dir = join(root, status === "done" ? DONE_STORIES_DIR : STORIES_DIR);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, `${story.id}.md`), storyFileText({ ...front, done: status === "done" } as StoryFile));
  }
  return seedRoot(root, stories, states, epics);
}

/** A lone story `id`, open at `todo` with priority 1. */
export const lone = (id = "lone", body = "# Lone\n"): Story => ({ id: storyId(id), status: "todo", epic: null, priority: 1, size: null, defer_until: null, after: [], related: [], body });

export const DECIDE_ID = "pick";
const FIRST = "Pick A or B.\n\n   **Recommendation (high):** A.";
const SECOND = "Name the flag.\n\n   **Recommendation (low):** `--x`.";
const PARK: NewPark = {
  at: "2026-12-09T09:00:00.000Z",
  by: "phase",
  decisions: [
    { n: 1, text: FIRST, recommendation: "A.", confidence: "high" },
    { n: 2, text: SECOND, recommendation: "`--x`.", confidence: "low" },
  ],
};
const EPIC_PARK: NewPark = { at: "2026-12-09T09:00:00.000Z", by: "planner", decisions: [{ n: 1, text: "Split it?\n\n   **Recommendation (medium):** no.", recommendation: "no.", confidence: "medium" }] };

/** Story `pick` and epic `e.md` in `root`, each parked, and story `free`, not parked; returns the store. */
export function parked(root: Checkout): BacklogStore {
  mkdirSync(join(root, EPICS_DIR), { recursive: true });
  writeFileSync(join(root, EPICS_DIR, "e.md"), "# E\n\n**Status:** READY.\n\n## Open decisions\n\n1. Split it?\n\n   **Recommendation (medium):** no.\n");
  const store = putIn(root, [lone(DECIDE_ID, `The part.\n\n## Open decisions\n\n1. ${FIRST}\n\n2. ${SECOND}\n`), lone("free", "Free.\n")], {}, { "e.md": 1 });
  for (const [kind, id, park] of [["story", DECIDE_ID, PARK], ["epic", "e.md", EPIC_PARK]] as const) {
    const r = store.apply({ kind: "parked", subject: { kind, id }, park }, "runner");
    if (!r.ok) throw new Error(`parking ${id}: ${JSON.stringify(r)}`);
  }
  return store;
}

/** A body's answer as status, ok and message. */
export const reply = (got: Got): { status: number; ok: boolean; message: string } => ({ status: got.status, ...(JSON.parse(got.text) as { ok: boolean; message: string }) });

/** The message of each `git commit` among `calls` (a write's). */
export const commitsIn = (calls: readonly string[]): string[] => calls.flatMap((c) => (c.startsWith("commit ") ? [c.replace(/^commit --only --quiet -m (.*) -- .*$/, "$1")] : []));

/** The server on a checkout, its git logging each call, the watchers it started and its terminal log; sends to it and closes it. */
export type Served = {
  root: MainCheckout;
  calls: string[];
  watchers: string[];
  logged: string[];
  send(method: string, path: string, body?: string, headers?: Record<string, string | undefined>): Promise<Got>;
  close(): Promise<void>;
};

/**
 * Starts the server on `root` with `git`, at `NOW` and with the doctor on that git unless `o` gives others, its watcher
 * start writing this process's pid. Sets the unit cap until it is closed, so the status's workers line asks no git in
 * this process's own checkout for the main checkout's `.env`.
 */
export async function serve(root: MainCheckout, git: GitRun, o: { now?: () => Date; doctor?: (r: Checkout) => Promise<DoctorLine[]> } = {}): Promise<Served> {
  const unitCap = process.env["MAX_WORKERS"];
  process.env["MAX_WORKERS"] = "4";
  const s = { root, calls: [] as string[], watchers: [] as string[], logged: [] as string[] };
  const ui = await createRunnerUi({
    root,
    runsRoot: root,
    port: 0,
    log: (line) => s.logged.push(line),
    startWatcher: (r, id) => {
      s.watchers.push(id);
      writeWatcherPid(r, id, process.pid);
      return process.pid;
    },
    git: (cwd, ...args) => {
      s.calls.push(args.join(" "));
      return git(cwd, ...args);
    },
    now: o.now ?? (() => NOW),
    doctor: o.doctor ?? (async (r) => doctor(r, { git })),
  });
  return {
    ...s,
    send: (method, path, body, headers) => sendTo(ui.port, method, path, body, headers),
    close: async () => {
      await ui.close();
      if (unitCap === undefined) delete process.env["MAX_WORKERS"];
      else process.env["MAX_WORKERS"] = unitCap;
    },
  };
}

const json = async (got: Promise<Got>): Promise<any> => JSON.parse((await got).text);

/** The cloud entry of story `lone` in the `cloud` case. */
export const CLOUD = { session: "session_1", url: "https://claude.ai/code/session_1", fired: "2026-12-07T10:00:00Z" };

/** The status cases outside a repo, each on a server started on the emptied folder with an empty store. */
const CASES = {
  /** Each read once, the git calls of the status apart. */
  reads: async (s: Served) => {
    const status = await s.send("GET", "/api/status");
    const calls = [...s.calls];
    return { status, calls, backlog: await s.send("GET", "/api/backlog"), logs: await s.send("GET", "/api/logs"), live: await s.send("GET", "/api/live") };
  },
  /** The status's reload: with no settings, pending once the watcher asks, none once the user takes it back. */
  reload: async (s: Served) => {
    const reloadOf = async (): Promise<unknown> => (await json(s.send("GET", "/api/status"))).reload;
    const none = await reloadOf();
    seedSettings(s.root, parseSettings('{"ceiling": 80}') as RunnerSettings);
    const asked = sendSettings(s.root, { kind: "settings-reload", on: true, reason: storyFlagReason("lone") }, "watcher").ok;
    const pending = (await reloadOf()) as { by: string; reason: string; at: string };
    const taken = sendSettings(s.root, { kind: "settings-reload", on: false }, "user").ok;
    return { none, asked, pending, taken, after: await reloadOf() };
  },
  /** The command at reload set, replaced, refused and cleared, and the status's view of it between. */
  reloadCommand: async (s: Served) => {
    const set = async (command: unknown): Promise<Got> => s.send("POST", "/api/control/reload-command", JSON.stringify({ command }));
    const shown = async (): Promise<{ command: string } | null> => (await json(s.send("GET", "/api/status"))).reloadCommand;
    const before = await shown();
    const sets = [(await set("echo one")).status, (await set("  echo two  ")).status];
    const set2 = readReloadCommand(s.root)?.command;
    const shownTwo = (await shown())?.command;
    const refused = [(await set("echo a\necho b")).status, (await set("x".repeat(MAX_COMMAND + 1))).status, (await set(3)).status];
    const kept = readReloadCommand(s.root)?.command;
    const cleared = await set(null);
    return { before, sets, set: set2, shownTwo, refused, kept, cleared: { status: cleared.status, body: JSON.parse(cleared.text) }, file: existsSync(reloadCommandPath(s.root)), after: await shown() };
  },
  /** Two commands set from the command line, in the status with their writers and reasons, and one taken back from the page, twice. */
  waitingCommands: async (s: Served) => {
    const shown = async (): Promise<WaitingCommand[]> => (await json(s.send("GET", "/api/status"))).waitingCommands;
    const opts = { standing: () => "open" as const, denial: async () => null, now: new Date("2026-01-02T03:04:05Z") };
    await setWaitingCommand(s.root, { command: "echo one", reason: "for the user", after: null }, { ...opts, env: {} });
    await setWaitingCommand(s.root, { command: "echo two", reason: "for foo", after: "foo" }, { ...opts, env: { CLAUDECODE: "1", CLAUDE_CODE_SESSION_ID: "s1" } });
    const both = await shown();
    const remove = async (): Promise<number> => (await s.send("POST", "/api/control/reload-command-remove", JSON.stringify({ n: 2 }))).status;
    const removed = [await remove(), await remove()];
    const left = await shown();
    rmSync(waitingFolder(s.root), { recursive: true });
    return { both, removed, left };
  },
  /** A story in the cloud, in the status and then in the backlog as running, stopped and held. */
  cloud: async (s: Served) => {
    putIn(s.root, [lone()]);
    seedCloud(s.root, "lone", CLOUD);
    writeWatcherPid(s.root, "lone", process.pid);
    const status = await json(s.send("GET", "/api/status"));
    const storyCloud = async (): Promise<unknown> => (await json(s.send("GET", "/api/backlog"))).items[0].stories[0].cloud;
    const clouds = [await storyCloud()];
    seedCloud(s.root, "lone", { ...CLOUD, stop: "the branch stopped" });
    clouds.push(await storyCloud());
    seedCloud(s.root, "lone", { held: { by: ["sib"], why: "same epic as sib", since: "2026-12-07T10:00:00Z", ceiling: null } });
    clouds.push(await storyCloud());
    return { status, clouds, watchers: [...s.watchers] };
  },
  /** Status polls with cloud stories whose watchers are dead, missing or stopped, one landing under way and then not. */
  watchers: async (s: Served) => {
    seedCloud(s.root, "a");
    seedCloud(s.root, "b", { stop: "the branch stopped" });
    seedCloud(s.root, "c");
    seedCloud(s.root, "d", { held: { by: ["sib"], why: "same epic as sib", since: "2026-12-07T10:00:00Z", ceiling: 30 } });
    seedCloud(s.root, "e");
    for (const id of ["a", "b", "d", "e"]) writeWatcherPid(s.root, id, DEAD_PID);
    const lock = landingLockPath(s.root, "e");
    mkdirSync(dirname(lock), { recursive: true });
    writeFileSync(lock, `${process.pid}\nsince 2026-12-07T10:00:00Z\n${holderLines(holderOf(process.pid))}`);
    const status = await json(s.send("GET", "/api/status"));
    const first = [...s.watchers];
    await s.send("GET", "/api/status");
    const second = [...s.watchers];
    rmSync(lock);
    await s.send("GET", "/api/status");
    return { status, first, second, landed: [...s.watchers] };
  },
};

type CaseResults = { [K in keyof typeof CASES]: Awaited<ReturnType<(typeof CASES)[K]>> };

/** The doctor's lines a status answers, the backup's note left out. */
type Lines = { check: string; subject: string; fix: string; severity: string }[];

/**
 * The status's doctor lines on a clock the case moves: run at the first answer, a minute on (with a record whose story
 * file is missing), within the next minute (the file written), and a minute on again; with the count of doctor runs.
 */
async function doctorCase(root: MainCheckout, git: GitRun) {
  let at = NOW.getTime();
  // Each run of the doctor, so the case awaits a run behind an answer by its promise, never by a poll.
  const runs: Promise<unknown>[] = [];
  const s = await serve(root, git, {
    now: () => new Date(at),
    doctor: (r) => {
      const run = Promise.resolve(doctor(r, { git }));
      runs.push(run);
      return run;
    },
  });
  try {
    const lines = async (): Promise<Lines> => ((await json(s.send("GET", "/api/status"))).doctor as Lines).filter((l) => l.check !== "backup");
    const first = await lines();
    at += 60_000;
    seedRoot(root, [lone()]);
    const stale = await lines();
    const staleRuns = runs.length;
    await runs.at(-1);
    const refreshed = await lines();
    putIn(root, [lone()]);
    at += 59_999;
    const cached = await lines();
    const cachedRuns = runs.length;
    at += 1;
    const minuteOn = await lines();
    const minuteOnRuns = runs.length;
    await runs.at(-1);
    return { first, stale, staleRuns, refreshed, cached, cachedRuns, minuteOn, minuteOnRuns, last: await lines() };
  } finally {
    await s.close();
  }
}

/** Empties the checkout at `root`, keeping an empty `.git` folder as a main checkout's, forgets its store and seeds an empty one. */
function emptied(root: string): MainCheckout {
  forgetStore(root);
  for (const entry of readdirSync(root)) rmSync(join(root, entry), { recursive: true, force: true });
  mkdirSync(join(root, ".git"));
  const checkout = mainCheckout(root);
  seedRoot(checkout, []);
  return checkout;
}

const TMP: Ignore = { path: "tmp", why: "the store's files, and the watchers' pid files and the landing lock, which hold this process's pid" };

export const SCENES = defineScenes("runner-ui", {
  /** Each status case outside a repo, on a server started in the emptied folder; then the doctor's case there. */
  server: {
    repo: null,
    ignore: [TMP],
    run: async (c) => {
      const cases = {} as Record<string, unknown>;
      for (const [name, act] of Object.entries(CASES)) {
        const s = await serve(emptied(c.root), c.git);
        try {
          cases[name] = await (act as (s: Served) => Promise<unknown>)(s);
        } finally {
          await s.close();
        }
      }
      const doctorLines = await doctorCase(emptied(c.root), c.git);
      forgetStore(c.root);
      return { ...(cases as CaseResults), doctor: doctorLines };
    },
  },
  /** A new repo with no commit: a story claimed by a session build, whose view asks for its run branch, which is not there. */
  claimed: {
    repo: {},
    ignore: [TMP],
    run: async (c) => {
      const root = mainCheckout(c.root);
      putIn(root, [{ ...lone(), status: "running" }], { lone: { phases: ["1"], phase: "1" } });
      seedSessionBuild(root, "lone", { forced: { by: ["sib"], why: "the user asked" }, stopped: "2026-12-10T08:00:00Z" });
      const s = await serve(root, c.git);
      try {
        return await json(s.send("GET", "/api/status"));
      } finally {
        await s.close();
        forgetStore(c.root);
      }
    },
  },
  /** A repo with one commit: a standing epic's refill story written and committed, a second refused, then the backlog. */
  refill: {
    repo: { files: { "README.md": "A repo.\n" } },
    ignore: [TMP],
    run: async (c) => {
      const root = mainCheckout(c.root);
      seedRoot(root, []);
      mkdirSync(join(root, EPICS_DIR), { recursive: true });
      mkdirSync(join(root, STORIES_DIR), { recursive: true });
      writeFileSync(join(root, EPICS_DIR, "opt.md"), "# Opt\n\n**Status:** READY\n**Standing:** stories 3\n\n**Design authority:** none\n\n## Refill\n\nWrite stories.\n");
      writeFileSync(join(root, EPICS_DIR, "plain.md"), "# Plain\n\n**Status:** READY\n\n**Design authority:** none\n\n## Stories\n");
      const s = await serve(root, c.git);
      try {
        const refill = (epic: unknown): Promise<Got> => s.send("POST", "/api/control/refill", JSON.stringify({ epic }));
        const first = reply(await refill("opt.md"));
        const written = readdirSync(join(root, STORIES_DIR));
        const firstCalls = [...s.calls];
        const second = reply(await refill("opt.md"));
        const plain = reply(await refill("plain.md"));
        const bad = [(await refill("../x")).status, (await refill(3)).status];
        const commits = commitsIn(s.calls);
        return { first, written, firstCalls, second, plain, bad, commits, backlog: await json(s.send("GET", "/api/backlog")) };
      } finally {
        await s.close();
        forgetStore(c.root);
      }
    },
  },
  /**
   * A repo with one commit: a follow-ups epic's urgent refill written and committed, a second refused, a full refill
   * written beside it, an urgent one refused for an epic with no **Source:** line and for a bad `urgent`, then the backlog.
   */
  urgentRefill: {
    repo: { files: { "README.md": "A repo.\n" } },
    ignore: [TMP],
    run: async (c) => {
      const root = mainCheckout(c.root);
      seedRoot(root, []);
      mkdirSync(join(root, EPICS_DIR), { recursive: true });
      mkdirSync(join(root, STORIES_DIR), { recursive: true });
      mkdirSync(join(root, "docs"), { recursive: true });
      const epic = (title: string, source: string): string => `# ${title}\n\n**Status:** READY\n**Standing:** stories 3\n${source}\n**Design authority:** none\n\n## Refill\n\nWrite stories.\n`;
      writeFileSync(join(root, EPICS_DIR, "fu.md"), epic("Follow-ups", "**Source:** `docs/fu.md`\n"));
      writeFileSync(join(root, EPICS_DIR, "opt.md"), epic("Opt", ""));
      writeFileSync(join(root, "docs/fu.md"), "# Items\n\n## Items\n\n- 2026-12-07 (user): **urgent:** a check fails on main. Fix `x.md`.\n- 2026-12-07 (user): fix the dead link in `y.md`.\n");
      const s = await serve(root, c.git);
      try {
        const refill = (body: unknown): Promise<Got> => s.send("POST", "/api/control/refill", JSON.stringify(body));
        const first = reply(await refill({ epic: "fu.md", urgent: true }));
        const written = readdirSync(join(root, STORIES_DIR));
        const second = reply(await refill({ epic: "fu.md", urgent: true }));
        const full = reply(await refill({ epic: "fu.md", urgent: false }));
        const noSource = reply(await refill({ epic: "opt.md", urgent: true }));
        const bad = (await refill({ epic: "fu.md", urgent: "yes" })).status;
        const commits = commitsIn(s.calls);
        return { first, written, second, full, noSource, bad, commits, backlog: await json(s.send("GET", "/api/backlog")) };
      } finally {
        await s.close();
        forgetStore(c.root);
      }
    },
  },
  /**
   * A repo with one commit: a story moved out of an epic whose areas it takes into another, again (no commit), then made a
   * lone story; moves refused for a story the runner has taken up, an epic not READY and a missing epic; a flag set,
   * set again (no commit) and cleared.
   */
  storyEdit: {
    repo: { files: { "README.md": "A repo.\n" } },
    ignore: [TMP],
    run: async (c) => {
      const root = mainCheckout(c.root);
      mkdirSync(join(root, EPICS_DIR), { recursive: true });
      writeFileSync(join(root, EPICS_DIR, "a.md"), "# A\n\n**Status:** READY\n**Areas:** `tooling`\n\n## Stories\n");
      writeFileSync(join(root, EPICS_DIR, "b.md"), "# B\n\n**Status:** READY\n**Areas:** `engine`\n\n## Stories\n");
      writeFileSync(join(root, EPICS_DIR, "c.md"), "# C\n\n**Status:** REFINING\n\n## Stories\n");
      const part = (id: string, status: Story["status"]): Story => ({ ...lone(id), epic: "a.md", status });
      putIn(root, [part("mover", "todo"), part("taken", "running"), { ...lone("solo"), areas: ["learner"] }], { taken: { phases: ["1"], phase: "1" } });
      const s = await serve(root, c.git);
      try {
        const post = async (path: string, body: unknown) => reply(await s.send("POST", `/api/control/${path}`, JSON.stringify(body)));
        const text = (id: string): string => readFileSync(join(root, STORIES_DIR, `${id}.md`), "utf8");
        const moved = await post("move-story", { id: "mover", epic: "b.md" });
        const movedText = text("mover");
        const movedCalls = [...s.calls];
        const again = await post("move-story", { id: "mover", epic: "b" });
        const madeLone = await post("move-story", { id: "mover", epic: null });
        const refused = [await post("move-story", { id: "taken", epic: "b.md" }), await post("move-story", { id: "solo", epic: "c.md" }), await post("move-story", { id: "solo", epic: "gone.md" })];
        const flagOn = await post("story-flag", { id: "solo", flag: "global", on: true });
        const flagText = text("solo");
        const flagAgain = await post("story-flag", { id: "solo", flag: "global", on: true });
        const flagOff = await post("story-flag", { id: "solo", flag: "global", on: false });
        return { moved, movedText, movedCalls, again, madeLone, refused, flagOn, flagText, flagAgain, flagOff, loneText: text("mover"), offText: text("solo"), commits: commitsIn(s.calls) };
      } finally {
        await s.close();
        forgetStore(c.root);
      }
    },
  },
  /** A repo with one commit: a parked story's and a parked epic's decisions answered in each body shape, one twice. */
  decide: {
    repo: { files: { "README.md": "A repo.\n" } },
    ignore: [TMP],
    run: async (c) => {
      const root = mainCheckout(c.root);
      const store = parked(root);
      const s = await serve(root, c.git);
      try {
        const decide = async (body: Record<string, unknown>) => reply(await s.send("POST", "/api/control/decide", JSON.stringify(body)));
        const first = await decide({ target: DECIDE_ID, n: 1, answer: "B, for speed" });
        const firstCommits = commitsIn(s.calls);
        const again = await decide({ target: DECIDE_ID, n: 1, answer: "C" });
        const againCommits = commitsIn(s.calls).length;
        const accepted = await decide({ target: DECIDE_ID, n: 2, accept: true });
        const all = await decide({ target: "e.md", all: true });
        return {
          first,
          firstCommits,
          again,
          againCommits,
          accepted,
          all,
          commits: commitsIn(s.calls),
          answered: store.events().flatMap((e) => (e.command.kind === "decision-answered" ? [{ by: e.by, n: e.command.n }] : [])),
          epicPark: store.epic(epicFile("e.md"))?.park,
          text: readFileSync(join(root, STORIES_DIR, `${DECIDE_ID}.md`), "utf8"),
        };
      } finally {
        await s.close();
        forgetStore(c.root);
      }
    },
  },
});
