/**
 * The git scenes of `run-story-deps.ts` (`git-scene.ts`), and the fixtures its test shares: a cloud run in a clone
 * already on `run/s`, each case one `runInCloud`; `checkoutRun` with origin gone, then from `origin/main`; and a run
 * that checks out `origin/run/s` and opens the record file it brought.
 */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { isDeepStrictEqual } from "node:util";

import type { Deps } from "../../run-queue.ts";
import type { StoryRecord } from "../backlog-record.ts";
import { branchFileText, recordOfBranchFile } from "../backlog-store-branch.ts";
import { speakVersion, storeFor } from "../backlog-store-for.ts";
import { SEED_VERSION } from "../backlog-store-seed.ts";
import { type Checkout, mainCheckout } from "../checkouts.ts";
import { defineScenes, must, type SceneContext } from "../git-scene.ts";
import type { GitRun } from "../git-run.ts";
import { phaseName, runRecordFile, storyId } from "../plan-paths.ts";
import type { Reading } from "../run-queue-procs.ts";
import { installPackages, LANDING_PROJECT } from "../run-queue-world.ts";
import { checkoutRun, type CloudRunDeps, cloudDeps, cloudLimits, runInCloud } from "../run-story-deps.ts";

/** Writes the story file of `id` in the checkout `root`, untracked, marked cloud-safe unless `cloud` is false, of `kind` when given. */
export function addStory(root: string, id: string, cloud = true, kind?: string): void {
  mkdirSync(join(root, "docs", "backlog", "stories"), { recursive: true });
  const front = { epic: null, after: [], related: [], size: 1, defer_until: null, ...(cloud ? { cloud: true } : {}), ...(kind ? { kind } : {}) };
  writeFileSync(join(root, "docs", "backlog", "stories", `${id}.md`), `---\n${JSON.stringify(front, null, 2)}\n---\nThe spec.\n`);
}

/** A planned story's record, as the launch writes it into the branch's record file. */
export const PLANNED: StoryRecord = {
  life: { status: "planned", phases: [phaseName("1"), phaseName("2")], phase: phaseName("1"), rest: false },
  priority: { value: 3, by: "user", at: "2026-12-01T08:00:00.000Z" },
  skipRetro: false,
  created: "2026-12-01T08:00:00.000Z",
  staged: {},
};

/** Writes story `id`'s record file in the checkout `root`, untracked, as the launch's first commit holds it; gives its path. */
export function addRecord(root: Checkout, id: string, text: string = branchFileText(id, PLANNED)): string {
  const file = runRecordFile(root, id);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text);
  return file;
}

/** A git a refused run never reaches: a call fails the test, naming it. */
export const noGit: GitRun = (_cwd, ...args) => {
  throw new Error(`git ${args.join(" ")} ran`);
};

/** `runInCloud`'s deps, recording each call; `git` is the given one, none by default, and the leaf cap is 3. */
export function recording(o: { git?: CloudRunDeps["git"]; reading?: Reading | null } = {}) {
  const calls = { setup: 0, usage: 0, lines: [] as string[], runs: [] as { deps: Deps; options: { resume: true; single: string; defaultCeiling: number } }[] };
  const deps: CloudRunDeps = {
    git: o.git ?? noGit,
    project: () => LANDING_PROJECT,
    setup: async (_setup, checkout) => {
      calls.setup++;
      installPackages(checkout);
      return true;
    },
    usage: () => {
      calls.usage++;
      return o.reading === undefined ? null : o.reading;
    },
    log: (line) => calls.lines.push(line),
    unitCap: 3,
    run: async (d, options) => {
      calls.runs.push({ deps: d, options });
      return 0;
    },
  };
  return { calls, deps };
}

/** The scene's `git`, keeping each call's arguments in `calls`. */
function logged(c: SceneContext): { git: GitRun; calls: string[] } {
  const calls: string[] = [];
  return { calls, git: (cwd, ...args) => (calls.push(args.join(" ")), c.git(cwd, ...args)) };
}

/** Runs `body` with `BACKLOG_STORE_DEFAULT` set to `none`, so a checkout with no store provided has none. */
async function withNoDefaultStore<T>(body: () => Promise<T>): Promise<T> {
  const had = process.env["BACKLOG_STORE_DEFAULT"];
  process.env["BACKLOG_STORE_DEFAULT"] = "none";
  try {
    return await body();
  } finally {
    if (had === undefined) delete process.env["BACKLOG_STORE_DEFAULT"];
    else process.env["BACKLOG_STORE_DEFAULT"] = had;
  }
}

/** The ceiling the run's settings hold. */
const ceilingOf = (d: Deps): number | null | undefined => d.settings()?.ceiling;

/** The record file: the run's store rewrites it with each command it applies, stamped with the time. */
const RUN_STATE = { path: "docs/plans/run-state", why: "the record file, which the run's store rewrites with each command it applies, stamped with the time" };

export const SCENES = defineScenes("run-story-deps", {
  /**
   * A clone already on `run/s`, so each run's checkout is one `symbolic-ref`: the cloud deps' worktree; a run with
   * `node_modules` missing, then present; the ceiling from `--ceiling`, a reading, and no reading; a run that applies a
   * command to the record file; no record file; one of another version; one that is no dump; a run that looks for the
   * file's path in its environment and deps; and a run that throws.
   */
  onRun: {
    repo: { files: { "a.txt": "a\n" } },
    ignore: [RUN_STATE],
    setup: ({ git }) => git("checkout", "-q", "-b", "run/s"),
    run: (c) =>
      withNoDefaultStore(async () => {
        const root = mainCheckout(c.root);
        addStory(root, "s");
        const own = logged(c);
        const made = cloudDeps(root, "s", cloudLimits(90), own.git, 3).makeWorktree("s");
        const worktree = { made, calls: own.calls };

        addRecord(root, "s");
        writeFileSync(join(root, "package-lock.json"), JSON.stringify({ packages: { "": {}, "node_modules/a": { version: "1.0.0" } } }));
        const first = recording({ git: c.git });
        const codes = [await runInCloud(root, { id: "s", ceiling: 50 }, first.deps)];
        const second = recording({ git: c.git });
        codes.push(await runInCloud(root, { id: "s", ceiling: 50 }, second.deps));
        const install = { codes, setups: [first.calls.setup, second.calls.setup], runs: first.calls.runs.map((r) => [r.options.single, r.options.resume, r.deps.worktree("s") === String(root)]) };

        const ceilings = [];
        for (const [ceiling, reading] of [[40, { used: 50, resetsAt: 0 }], [null, { used: 50, resetsAt: 0 }], [null, null]] as const) {
          const r = recording({ git: c.git, reading });
          await runInCloud(root, { id: "s", ceiling }, r.deps);
          const run = r.calls.runs[0]!;
          ceilings.push({ usage: r.calls.usage, ceiling: ceilingOf(run.deps), defaultCeiling: run.options.defaultCeiling, lines: r.calls.lines });
        }

        const applying = recording({ git: c.git });
        let seen: unknown;
        applying.deps.run = async (d) => {
          const store = storeFor(d.root);
          seen = { status: store.story(storyId("s"))?.life.status, ids: Object.keys(store.all().stories), applied: store.apply({ kind: "run-started", id: "s" }, "runner").ok };
          return 0;
        };
        const code = await runInCloud(root, { id: "s", ceiling: 60 }, applying.deps);
        const text = readFileSync(runRecordFile(root, "s"), "utf8");
        const read = recordOfBranchFile(text, "s");
        const events = (JSON.parse(text) as { events: { command: { kind: string } }[] }).events.map((e) => e.command.kind);
        const store = { code, seen, after: read.ok ? read.record.life.status : read.problem, events };

        rmSync(join(root, "docs/plans/run-state"), { recursive: true });
        const missing = recording({ git: c.git, reading: { used: 50, resetsAt: 0 } });
        const noRecord = { code: await runInCloud(root, { id: "s", ceiling: null }, missing.deps), usage: missing.calls.usage, runs: missing.calls.runs.length, lines: missing.calls.lines, file: existsSync(runRecordFile(root, "s")) };

        const dump = JSON.parse(branchFileText("s", PLANNED)) as { version: number };
        const later = JSON.stringify({ ...dump, version: dump.version + 1 }, null, 2) + "\n";
        const file = addRecord(root, "s", later);
        const otherVersion = recording({ git: c.git });
        const version = { code: await runInCloud(root, { id: "s", ceiling: 60 }, otherVersion.deps), runs: otherVersion.calls.runs.length, lines: otherVersion.calls.lines, kept: readFileSync(file, "utf8") === later, version: dump.version };

        addRecord(root, "s", "{}\n");
        const notDump = recording({ git: c.git });
        const noDump = { code: await runInCloud(root, { id: "s", ceiling: 60 }, notDump.deps), runs: notDump.calls.runs.length, lines: notDump.calls.lines };

        addRecord(root, "s");
        const env = { ...process.env };
        const looking = recording({ git: c.git });
        let inRun: unknown;
        looking.deps.run = async (d) => {
          const values = Object.entries(d).filter(([, value]) => typeof value !== "function");
          inRun = { env: isDeepStrictEqual({ ...process.env }, env), path: values.some(([, value]) => JSON.stringify(value)?.includes("record.json")) };
          return 0;
        };
        const alone = { code: await runInCloud(root, { id: "s", ceiling: 60 }, looking.deps), inRun, env: isDeepStrictEqual({ ...process.env }, env), kept: readFileSync(file, "utf8") === branchFileText("s", PLANNED) };

        const throwing = recording({ git: c.git });
        throwing.deps.run = async () => {
          throw new Error("the run broke");
        };
        const thrown = await runInCloud(root, { id: "s", ceiling: 60 }, throwing.deps).then(String, (e: Error) => e.message);

        return { worktree, install, ceilings, store, noRecord, version, noDump, alone, thrown };
      }),
  },
  /** `checkoutRun` in a clone on `main` whose origin is gone, then, origin back, with no `run/s` on it. */
  fromMain: {
    repo: { files: { "a.txt": "a\n" } },
    origin: true,
    run: (c) => {
      const root = mainCheckout(c.root);
      must(c.git(root, "remote", "set-url", "origin", join(root, "gone")));
      const offline = logged(c);
      const failed = { result: checkoutRun(root, "s", offline.git), calls: offline.calls };
      must(c.git(root, "remote", "set-url", "origin", c.origin!));
      const fresh = logged(c);
      const started = { result: checkoutRun(root, "s", fresh.git), calls: fresh.calls };
      const read = (...args: string[]) => c.git(root, ...args).out;
      return { failed, started, head: read("symbolic-ref", "--short", "HEAD"), at: read("rev-parse", "run/s"), main: read("rev-parse", "origin/main") };
    },
  },
  /**
   * A clone on `main` whose origin holds `run/s`: `main` and the record file committed on it. The cloud run checks it
   * out and opens the record file the checkout brought.
   */
  fromOrigin: {
    repo: { files: { "a.txt": "a\n" } },
    origin: true,
    setup: ({ git, commit }) => {
      git("checkout", "-q", "-b", "seed");
      commit({ "docs/plans/run-state/s/record.json": branchFileText("s", PLANNED, SEED_VERSION) }, "record");
      git("push", "-q", "origin", "seed:run/s");
      git("checkout", "-q", "main");
      git("branch", "-q", "-D", "seed");
    },
    run: (c) =>
      withNoDefaultStore(async () => {
        const root = mainCheckout(c.root);
        speakVersion(root, SEED_VERSION);
        addStory(root, "s");
        mkdirSync(join(root, "node_modules"));
        const own = logged(c);
        // A replay checks nothing out: the record file the checkout brings is written as git would have.
        const git: GitRun = (cwd, ...args) => {
          const r = own.git(cwd, ...args);
          if (args[0] === "checkout" && r.ok && !existsSync(runRecordFile(root, "s"))) addRecord(root, "s", branchFileText("s", PLANNED, SEED_VERSION));
          return r;
        };
        const { deps } = recording({ git });
        let status: string | undefined;
        deps.run = async (d) => {
          status = storeFor(d.root).story(storyId("s"))?.life.status;
          return 0;
        };
        const code = await runInCloud(root, { id: "s", ceiling: 60 }, deps);
        const read = (...args: string[]) => c.git(root, ...args).out;
        return { code, status, calls: own.calls, head: read("symbolic-ref", "--short", "HEAD"), at: read("rev-parse", "run/s"), origin: read("rev-parse", "origin/run/s") };
      }),
  },
});
