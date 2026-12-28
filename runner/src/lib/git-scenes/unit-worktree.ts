/**
 * The git scenes of `runner/src/unit-worktree.ts` (`git-scene.ts`): unit worktrees made, listed, merged and removed from
 * the main checkout, a unit and run checkouts (linked worktrees `run-a` and `run-b` inside the repo, so their paths are
 * the same in every recording), the generators a merge runs, and the CLI in process.
 */
import { existsSync, lstatSync, mkdirSync, readFileSync, readlinkSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { format } from "node:util";

import { defineScenes, type Ignore, must, type SceneSetup } from "../git-scene.ts";
import type { GitRun } from "../git-run.ts";
import { UNIT_OWNER_FILE } from "../heavy-lock.mjs";
import { WORKTREE_SETTINGS_FILE } from "../run-queue-world.ts";
import { npmScript } from "../run-recording-world.ts";
import { addUnits, listUnits, main, mergeUnits, pendingCommits, removeUnits, runGenerators, unitPaths, type GeneratorRunner } from "../../unit-worktree.ts";

/** Each call `run` makes, as `[cwd, arguments]`, kept in `calls`. */
function logged(run: GitRun): { git: GitRun; calls: [string, string][] } {
  const calls: [string, string][] = [];
  return { calls, git: (cwd, ...args) => (calls.push([cwd, args.join(" ")]), run(cwd, ...args)) };
}

/**
 * `run`, and after each `git worktree add` the new worktree's folder and its git folder `.git/worktrees/<name>`: git
 * made them in the recording, and replay does not, while the module reads the one and writes the unit's owner record
 * in the other.
 */
function withGitDirs(root: string, run: GitRun): GitRun {
  return (cwd, ...args) => {
    const result = run(cwd, ...args);
    if (args[0] === "worktree" && args[1] === "add") {
      for (const dir of [args[5]!, join(root, ".git", "worktrees", basename(args[5]!))]) mkdirSync(dir, { recursive: true });
    }
    return result;
  };
}

/** The message `f` throws. */
function thrown(f: () => unknown): string {
  try {
    f();
  } catch (e) {
    if (!(e instanceof Error)) throw e;
    return e.message;
  }
  throw new Error("expected a throw");
}

/** The unit worktrees git adds under `tmp/worktrees/` in the recording, and replay does not; seeding links packages there. */
const WORKTREES: Ignore = { path: "tmp/worktrees", why: "the unit worktrees git adds in the recording, which replay does not make (add seeds them in both)" };

/** The generators a project names for after a merge: two that run only when a path of theirs changed. */
const written = (script: string, ...flags: string[]) => ({ command: ["npm", "run", "-s", script, "--", ...flags, "--write"] });
const PROJECT_OF_GENERATORS = {
  mainBranch: "main",
  generators: {
    afterUnitMerge: [written("sets"), { command: ["npm", "run", "-s", "generate:api"], paths: ["src/api/api.def"] }, written("rows", "--render"), written("exceptions"), written("unassigned"), written("readers"), { ...written("catalog"), paths: ["data/catalog.csv"] }],
    afterRebase: [],
  },
};

/** A main checkout with `a.txt` committed, and a package folder and files under `tmp/` untracked. */
const CHECKOUT = { files: { ".gitignore": "node_modules\n.venv\ntmp/\n", "a.txt": "one\n", ...WORKTREE_SETTINGS_FILE }, prefix: "unit-worktree-" };
function untracked({ write }: SceneSetup): void {
  write({
    "node_modules/pkg/index.js": "pkg",
    "tmp/cache/eslint": "cache",
    "tmp/state/verify-baseline.json": "{}",
    "tmp/state/other.json": "{}",
    "tmp/state/full-runs.jsonl": "",
    "tmp/state/full-runs/x.json": "{}",
  });
}

/** Branch `unit/<key>` off `from` with one commit per file of `commits`, each writing its text; back on `main`. */
function unitBranch({ git, commit }: SceneSetup, key: string, commits: Record<string, string>[], from = "main"): void {
  git("checkout", "-q", "-b", `unit/${key}`, from);
  for (const [i, files] of commits.entries()) commit(files, `${key} ${i + 1}`);
  git("checkout", "-q", "main");
}

/** main() with `run` for git, from `cwd`, and what it prints; a help or a refusal ends it through the io's exit. */
export async function cli(run: GitRun, cwd: string, ...argv: string[]): Promise<{ status: number; stdout: string; stderr: string }> {
  const stdout: string[] = [];
  const stderr: string[] = [];
  const [log, error] = [console.log, console.error];
  console.log = (...args: unknown[]) => void stdout.push(`${format(...args)}\n`);
  console.error = (...args: unknown[]) => void stderr.push(`${format(...args)}\n`);
  const ended = { code: -1 };
  const io = {
    out: (text: string) => void stdout.push(text),
    err: (text: string) => void stderr.push(text),
    exit: (code: number): never => {
      ended.code = code;
      throw ended;
    },
  };
  let status: Promise<number>;
  try {
    // main() reaches no await before it returns for these commands, so the console is swapped only while it runs.
    status = main(argv, cwd, io, run).catch((e: unknown) => {
      if (e !== ended) throw e;
      return ended.code;
    });
  } finally {
    [console.log, console.error] = [log, error];
  }
  return { status: await status, stdout: stdout.join(""), stderr: stderr.join("") };
}

export const SCENES = defineScenes("unit-worktree", {
  /** `unit/U2` exists, then `a.txt` is edited: add refuses each before it makes any worktree. */
  refusals: {
    repo: CHECKOUT,
    setup: ({ git }) => git("branch", "unit/U2"),
    run: ({ root, clean }) => {
      const branch = logged(clean.gitRaw);
      const exists = thrown(() => addUnits(root, ["U1", "U2"], branch.git));
      writeFileSync(join(root, "a.txt"), "edited\n");
      const dirty = logged(clean.gitRaw);
      return { exists, existsLast: branch.calls.at(-1)![1], dirty: thrown(() => addUnits(root, ["U1"], dirty.git)), dirtyLast: dirty.calls.at(-1)![1] };
    },
  },
  /**
   * Units made from main (U1), from U1 after a commit there (U2), from the run checkouts `run-a` (its packages a link
   * to main's, state and cache of its own) and `run-b` (packages of its own), and from run-a's U1; then their paths,
   * owner records and seeding, the list from main and from run-a, and the removals.
   */
  units: {
    repo: CHECKOUT,
    setup: (s) => {
      untracked(s);
      s.git("worktree", "add", "-q", "-b", "run/a", "run-a");
      s.git("worktree", "add", "-q", "-b", "run/b", "run-b");
      s.write({
        ...Object.fromEntries(["run-a", "run-b"].flatMap((run) => Object.entries(WORKTREE_SETTINGS_FILE).map(([path, settings]) => [`${run}/${path}`, settings]))),
        "run-a/tmp/state/verify-baseline.json": '{"run":true}',
        "run-a/tmp/state/engine-diff.json": '{"run":true}',
        "run-a/tmp/state/other.json": '{"run":true}',
        "run-a/tmp/cache/eslint": "run cache",
        // What the runner's `npm ci` leaves: packages of run-b's own.
        "run-b/node_modules/only-in-run/index.js": "run",
      });
    },
    ignore: [WORKTREES, { path: "run-a/node_modules", why: "a link to main's packages, which the tree snapshot cannot read; the run makes it" }],
    run: ({ root, clean }) => {
      const git = withGitDirs(root, clean.gitRaw);
      const read = (cwd: string, ...args: string[]) => clean.git(cwd, ...args).out;
      const [a, b] = [join(root, "run-a"), join(root, "run-b")];
      if (!existsSync(join(a, "node_modules"))) symlinkSync(join(root, "node_modules"), join(a, "node_modules"), "dir");
      const fork = read(root, "rev-parse", "HEAD");
      const before = { main: unitPaths(root, ["U1", "U2"], git), runA: unitPaths(a, ["U1"], git) };
      const u1Existed = existsSync(before.main[0]!);
      const first = logged(git);
      const [u1] = addUnits(root, ["U1"], first.git) as [string];
      // The worker's commit in U1.
      writeFileSync(join(u1, "b.txt"), "b\n");
      read(u1, "add", "b.txt");
      read(u1, "commit", "-q", "-m", "b");
      const u1Head = read(u1, "rev-parse", "HEAD");
      const [u2] = addUnits(u1, ["U2"], git) as [string];
      const [ua] = addUnits(a, ["U1"], git) as [string];
      const [ub] = addUnits(b, ["U1"], git) as [string];
      const [ua2] = addUnits(ua, ["U2"], git) as [string];
      const units = { u1, u2, ua, ub, ua2 };
      const owners = Object.fromEntries(Object.entries(units).map(([k, p]) => [k, JSON.parse(readFileSync(join(root, ".git", "worktrees", basename(p), UNIT_OWNER_FILE), "utf8"))]));
      const seeded = (p: string) => {
        const file = (rel: string) => (existsSync(join(p, rel)) ? readFileSync(join(p, rel), "utf8") : null);
        return {
          link: lstatSync(join(p, "node_modules")).isSymbolicLink() ? readlinkSync(join(p, "node_modules")) : null,
          venv: existsSync(join(p, ".venv")),
          scratch: statSync(join(p, "tmp", "scratch")).isDirectory(),
          ...Object.fromEntries(["tmp/cache/eslint", "tmp/state/other.json", "tmp/state/verify-baseline.json", "tmp/state/engine-diff.json", "tmp/state/full-runs.jsonl", "tmp/state/unit-fork.json"].map((rel) => [rel, file(rel)])),
          fullRuns: existsSync(join(p, "tmp", "state", "full-runs")),
        };
      };
      const seeds = { u1: seeded(u1), ua: seeded(ua), ub: { ...seeded(ub), own: existsSync(join(ub, "node_modules", "only-in-run", "index.js")), mains: existsSync(join(ub, "node_modules", "pkg")) } };
      const worktrees = read(root, "worktree", "list", "--porcelain");
      // a.txt changed, uncommitted, in U1.
      writeFileSync(join(u1, "a.txt"), "uncommitted\n");
      const list = (cwd: string) => {
        const { git: run, calls } = logged(git);
        const rows = listUnits(cwd, run).map(({ id, branch, ahead, changedFiles, path }) => [id, branch, ahead, changedFiles, path]);
        return { rows, asked: calls.slice(calls.findIndex((c) => c[1] === "worktree list --porcelain")).filter((c) => c[1] !== "rev-parse --absolute-git-dir") };
      };
      const lists = { main: list(root), runA: list(a) };
      const after = { main: unitPaths(root, ["U1"], git), unitOfRunA: unitPaths(ua, ["U3"], git) };
      const remove = (cwd: string, id: string, force: boolean) => {
        const { git: run, calls } = logged(git);
        let removed: string[] | string;
        try {
          removed = removeUnits(cwd, [id], force, run);
        } catch (e) {
          if (!(e instanceof Error)) throw e;
          removed = e.message;
        }
        return { removed, ran: calls.map((c) => c[1]).filter((c) => /^(worktree|branch) /.test(c)) };
      };
      const removals = { ownWorktree: remove(u1, "U1", true), pending: remove(root, "U1", false), forced: remove(root, "U1", true), runA: remove(a, "U2", false) };
      const branches = read(root, "branch", "--list", "unit/*", "--format=%(refname:short)");
      return { fork, u1Head, before, u1Existed, firstCalls: first.calls, units, owners, seeds, worktrees, lists, after, removals, branches };
    },
  },
  /**
   * Branches off `main`: U1 with two commits, U2 with one, U3 with none, U4 one touching a generated file, U5 and U6
   * one each changing `picked/c.txt` differently, and from the run checkout `run-a` its `unit/run-a.U1` with one. Each
   * merge is logged: the refusals, U2 U3 U1 in that order, run-a's U1, and U5 then U6, whose pick conflicts.
   */
  merge: {
    repo: { files: { "a.txt": "one\n", "picked/c.txt": "c\n" } },
    setup: (s) => {
      unitBranch(s, "U1", [{ "picked/1a.txt": "1a\n" }, { "picked/1b.txt": "1b\n" }]);
      unitBranch(s, "U2", [{ "picked/2.txt": "2\n" }]);
      unitBranch(s, "U3", []);
      unitBranch(s, "U4", [{ "picked/4.txt": "4\n" }, { "src/tables.generated.ts": "x\n" }]);
      unitBranch(s, "U5", [{ "picked/c.txt": "5\n" }]);
      unitBranch(s, "U6", [{ "picked/c.txt": "6\n" }]);
      s.git("worktree", "add", "-q", "-b", "run/a", "run-a");
      unitBranch(s, "run-a.U1", [{ "picked/a1.txt": "a1\n" }], "run/a");
    },
    ignore: [
      { path: "picked", why: "the files the cherry-picks write in the recording, which replay does not" },
      { path: "run-a/picked", why: "the files run-a's cherry-pick writes in the recording, which replay does not" },
    ],
    run: ({ root, clean }) => {
      const read = (...args: string[]) => clean.git(root, ...args).out.split("\n").filter(Boolean);
      const shas = Object.fromEntries(["U1", "U2", "U4", "U5", "U6", "run-a.U1"].map((k) => [k, read("rev-list", "--reverse", `main..unit/${k}`)]));
      const merge = (cwd: string, ids: string[]) => {
        const { git, calls } = logged(clean.gitRaw);
        let result: ReturnType<typeof mergeUnits> | string;
        try {
          result = mergeUnits(cwd, ids, git);
        } catch (e) {
          if (!(e instanceof Error)) throw e;
          result = e.message;
        }
        return { result, picks: calls.map((c) => c[1]).filter((c) => c.startsWith("cherry-pick ")) };
      };
      const a = join(root, "run-a");
      const missing = merge(root, ["U9"]);
      const generated = merge(root, ["U1", "U4"]);
      const ordered = merge(root, ["U2", "U3", "U1"]);
      const runPending = pendingCommits(a, "U1", clean.gitRaw);
      const runA = merge(a, ["U1"]);
      const conflict = merge(root, ["U5", "U6"]);
      return { shas, missing, generated, ordered, runPending, runA, conflict };
    },
  },
  /**
   * A unit forked after the checkout's own commit `story`, which adds a line to `doc.md`, with one commit of its own;
   * then the checkout is rebased: `story` goes back on top of a commit that changes a line its diff shows as context, so
   * its patch no longer matches the copy the unit's branch holds. Logs the merge's picks, and the commits the branch holds
   * whose change HEAD does not, by patch alone.
   */
  rebased: {
    repo: CHECKOUT,
    setup: ({ commit }) => {
      commit({ "doc.md": "one\ntwo\nthree\n" }, "doc");
      commit({ "doc.md": "one\ntwo\nthree\nstory\n" }, "story");
    },
    ignore: [WORKTREES, { path: "picked", why: "the file the merge's cherry-pick writes in the recording, which replay does not" }],
    run: ({ root, clean }) => {
      const git = withGitDirs(root, clean.gitRaw);
      const read = (cwd: string, ...args: string[]) => must(clean.git(cwd, ...args));
      const story = read(root, "rev-parse", "HEAD");
      const [u1] = addUnits(root, ["U1"], git) as [string];
      // The worker's commit in U1.
      mkdirSync(join(u1, "picked"), { recursive: true });
      writeFileSync(join(u1, "picked", "u.txt"), "u\n");
      read(u1, "add", "picked/u.txt");
      read(u1, "commit", "-q", "-m", "unit");
      const own = read(u1, "rev-parse", "HEAD");
      // The rebase. Replay does not write doc.md as git does, so each step writes it too.
      read(root, "reset", "-q", "--hard", "HEAD~1");
      writeFileSync(join(root, "doc.md"), "ONE\ntwo\nthree\n");
      read(root, "commit", "-q", "-am", "main moves");
      read(root, "cherry-pick", story);
      writeFileSync(join(root, "doc.md"), "ONE\ntwo\nthree\nstory\n");
      const byPatch = read(root, "rev-list", "--reverse", "--right-only", "--cherry-pick", "--no-merges", "HEAD...unit/U1").split("\n");
      const { git: run, calls } = logged(git);
      const result = mergeUnits(root, ["U1"], run);
      return { story, own, byPatch, result, picks: calls.map((c) => c[1]).filter((c) => c.startsWith("cherry-pick ")) };
    },
  },
  /**
   * `unit/U1` sets `a.txt` to two, which main reaches by another patch (one, x, two), so no patch on main matches the
   * commit though main holds its file; `unit/U2` sets `a.txt` the same and `b.txt` to a file main does not hold. The
   * commits each holds that main does not, then removing U2 (refused) and U1.
   */
  held: {
    repo: { files: { "a.txt": "one\n", "b.txt": "b\n" } },
    setup: (s) => {
      unitBranch(s, "U1", [{ "a.txt": "two\n" }]);
      unitBranch(s, "U2", [{ "a.txt": "two\n", "b.txt": "b2\n" }]);
      s.commit({ "a.txt": "x\n" }, "main 1");
      s.commit({ "a.txt": "two\n" }, "main 2");
    },
    run: ({ root, clean }) => {
      const remove = (id: string) => thrown(() => removeUnits(root, [id], false, clean.gitRaw));
      return { u1: pendingCommits(root, "U1", clean.gitRaw), u2: pendingCommits(root, "U2", clean.gitRaw).length, refused: remove("U2"), removed: removeUnits(root, ["U1"], false, clean.gitRaw), branches: must(clean.git(root, "branch", "--list", "unit/*")) };
    },
  },
  /**
   * runGenerators three times, over two picks: `c1` touches `b.txt`, `c2` `src/api/api.def`. With `c1`, rows edits
   * `a.txt` and readers creates `docs/new.md` and `tmp/logs/x.log`; then with `c2`, generate:api creates
   * `src/generated/api.js` and unassigned edits `a.txt` and fails; then, `a.txt` put back, with `c1`
   * again, sets edits `src/api/api.def` and generate:api edits `src/generated/api.js`.
   * `stray.txt` is untracked throughout.
   */
  generate: {
    repo: { files: { "a.txt": "one\n", "b.txt": "b\n", "src/api/api.def": "w\n" } },
    setup: ({ commit, write }) => {
      commit({ "b.txt": "b2\n" }, "c1");
      commit({ "src/api/api.def": "w2\n" }, "c2");
      write({ "stray.txt": "stray\n" });
    },
    run: ({ root, clean }) => {
      const [c1, c2] = clean.git(root, "rev-list", "--reverse", "HEAD~2..HEAD").out.split("\n") as [string, string];
      const generators = (writes: Record<string, Record<string, string>>, fail?: string) => {
        const scripts: string[] = [];
        const run: GeneratorRunner = (checkout, command) => {
          const { script } = npmScript(command)!;
          scripts.push(script);
          for (const [file, text] of Object.entries(writes[script] ?? {})) {
            mkdirSync(dirname(join(checkout, file)), { recursive: true });
            writeFileSync(join(checkout, file), text);
          }
          return script === fail ? { status: 3, output: "boom\n" } : { status: 0, output: "" };
        };
        return { run, scripts };
      };
      const trailer = "Co-Authored-By: A <a@example.com>";
      const first = generators({ "rows": { "a.txt": "rows\n" }, "readers": { "docs/new.md": "new\n", "tmp/logs/x.log": "log\n" } });
      const firstGit = logged(clean.gitRaw);
      const firstSteps = runGenerators(root, "plan-x", trailer, [c1], PROJECT_OF_GENERATORS, first.run, firstGit.git);
      const second = generators({ "generate:api": { "src/generated/api.js": "api\n" }, "unassigned": { "a.txt": "unassigned\n" } }, "unassigned");
      const secondGit = logged(clean.gitRaw);
      const secondSteps = runGenerators(root, "docs/plans/active/plan-y.md", undefined, [c2], PROJECT_OF_GENERATORS, second.run, secondGit.git);
      // Put back what the failed generator left, so that the third run's commits hold its own writes alone.
      writeFileSync(join(root, "a.txt"), "rows\n");
      const third = generators({ "sets": { "src/api/api.def": "w3\n" }, "generate:api": { "src/generated/api.js": "api 3\n" } });
      const thirdGit = logged(clean.gitRaw);
      const thirdSteps = runGenerators(root, "plan-z", undefined, [c1], PROJECT_OF_GENERATORS, third.run, thirdGit.git);
      const adds = (calls: [string, string][]) => calls.map((c) => c[1]).filter((c) => /^(add|commit) /.test(c));
      return {
        first: { steps: firstSteps, scripts: first.scripts, ran: adds(firstGit.calls) },
        second: { steps: secondSteps, scripts: second.scripts, ran: adds(secondGit.calls) },
        third: { steps: thirdSteps, scripts: third.scripts, ran: adds(thirdGit.calls) },
      };
    },
  },
  /**
   * The CLI from main with U1 made from it: U1 commits a change to `b.txt`; then main commits 3 that change `a.txt` and
   * `b.txt`. path, list, list --overlap, remove (refused) and remove --force.
   */
  cli: {
    repo: { files: { "a.txt": "a\n", "b.txt": "b\n" } },
    setup: ({ git, commit, write }) => {
      git("worktree", "add", "-q", "-b", "unit/U1", "tmp/worktrees/U1");
      write({ "tmp/worktrees/U1/b.txt": "b by U1\n" });
      git("-C", "tmp/worktrees/U1", "commit", "-q", "-am", "U1");
      commit({ "a.txt": "a2\n" }, "main 1");
      commit({ "b.txt": "b2\n" }, "main 2");
      commit({ "a.txt": "a3\n" }, "main 3");
    },
    ignore: [WORKTREES],
    run: async ({ root, clean }) => {
      // U1's folder, which replay does not make: list asks git for its status when it exists.
      mkdirSync(join(root, "tmp", "worktrees", "U1"), { recursive: true });
      return {
        path: await cli(clean.gitRaw, root, "path", "U1", "U2"),
        list: await cli(clean.gitRaw, root, "list"),
        overlap: await cli(clean.gitRaw, root, "list", "--overlap"),
        refused: await cli(clean.gitRaw, root, "remove", "U1"),
        forced: await cli(clean.gitRaw, root, "remove", "--force", "U1"),
      };
    },
  },
  /** `add U1` through the CLI, with a baseline and an `engine-diff` record of another tree in main's `tmp/state/`. */
  cliAdd: {
    repo: CHECKOUT,
    setup: (s) => {
      untracked(s);
      s.write({ "tmp/state/engine-diff.json": JSON.stringify({ head: "b".repeat(40) }) });
    },
    ignore: [WORKTREES],
    run: ({ root, clean }) => cli(withGitDirs(root, clean.gitRaw), root, "add", "U1"),
  },
});
