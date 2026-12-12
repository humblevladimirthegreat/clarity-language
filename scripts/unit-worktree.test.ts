// Runs unit-worktree against a mocked git (git-mock.ts) for what it asks git and what it makes of the answers, and
// against one throwaway repository in the OS temp directory, never this repo's own worktrees, for its wiring: the
// worktrees `add` makes from main, a unit and run checkouts, their seeding and unit records, and what `list` and
// `path` read back from them. The CLI tests call main() in-process with the mock, but for the two that run the
// script itself through tsx against a copy of the saved repository (useRepo).
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { cpSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readlinkSync, realpathSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, isAbsolute, join } from "node:path";
import { after, before, describe, it, mock } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { format } from "node:util";

import { CliRefusal } from "../src/define-cli.mjs";
import { gitCalls, gitFail, mockGit, type GitAnswer, type GitMock } from "./lib/git-mock.ts";
import { git as runGit } from "./lib/git-run.ts";
import { unitOwner } from "./lib/heavy-lock.mjs";
import {
  POST_MERGE_GENERATORS,
  UnitWorktreeError,
  addUnits,
  cli as unitCli,
  generatorCommand,
  listUnits,
  main,
  mergeUnits,
  pendingCommits,
  removeUnits,
  runGenerators,
  unitPaths,
  worktreePath,
  type GeneratorRunner,
} from "./unit-worktree.ts";

// test-process: own

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), "unit-worktree.ts");
/** tsx's loader, so a script run is one node process rather than the tsx CLI's two. */
const TSX_LOADER = import.meta.resolve("tsx");
const HAS_FLOCK = !spawnSync("flock", ["--version"], { stdio: "ignore" }).error;
const HEAVY_LOCK_MODULE = pathToFileURL(join(dirname(fileURLToPath(import.meta.url)), "lib", "heavy-lock.mjs")).href;
// Takes the heavy lock exclusive (the checkout lock, then a slot), prints `held`, and keeps it until its stdin closes.
const HOLDER = `import { holdHeavyLock } from ${JSON.stringify(HEAVY_LOCK_MODULE)};
await holdHeavyLock(process.cwd());
console.log("held");
await new Promise((r) => process.stdin.on("end", r).resume());
`;

/** Runs git in `cwd` for a test's setup or check, asserting it succeeds; its trimmed stdout. */
function git(cwd: string, ...args: string[]): string {
  const run = runGit(cwd, ...args);
  assert.ok(run.ok, `git ${args.join(" ")}: ${run.out}`);
  return run.out;
}

/** {@link addUnits}, typed as one path per ID so a destructured path is a string. */
function add<const T extends string[]>(cwd: string, ...ids: T): { [K in keyof T]: string } {
  const paths = addUnits(cwd, ids);
  assert.equal(paths.length, ids.length);
  return paths as { [K in keyof T]: string };
}

function write(path: string, text: string): void {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text);
}

function commit(cwd: string, file: string, text: string, message = `edit ${file}`): void {
  write(join(cwd, file), text);
  git(cwd, "add", file);
  git(cwd, "commit", "--quiet", "-m", message);
}

// The real repository.

let repo = "";
/** The folder holding `repo` and its saved copy (useRepo), made on first use. */
let home = "";

function makeFixture(dir: string): void {
  mkdirSync(dir);
  git(dir, "init", "--quiet", "-b", "main");
  git(dir, "config", "user.name", "test");
  git(dir, "config", "user.email", "test@example.com");
  git(dir, "config", "commit.gpgsign", "false");
  // No `git maintenance run --auto` after a commit: its lock file in `.git/objects` can outlive the command, so a
  // copy or a removal (useRepo) that runs at once fails with ENOENT. Copies keep the setting.
  git(dir, "config", "maintenance.auto", "false");
  commit(dir, ".gitignore", "node_modules\n.venv\ntmp/\n");
  commit(dir, "a.txt", "one\n");
  mkdirSync(join(dir, "node_modules", "pkg"), { recursive: true });
  write(join(dir, "tmp", "cache", "eslint"), "cache");
  write(join(dir, "tmp", "state", "verify-baseline.json"), "{}");
  write(join(dir, "tmp", "state", "other.json"), "{}");
  write(join(dir, "tmp", "state", "full-runs.jsonl"), "");
  write(join(dir, "tmp", "state", "full-runs", "x.json"), "{}");
}

after(() => {
  if (home) rmSync(home, { recursive: true, force: true });
});

/**
 * Puts a fresh repository with no worktrees at `repo`: made by git calls once, saved, and copied back for each later
 * use. `repo` is always the same path, so a copy's paths stay right.
 */
function useRepo(): void {
  home ||= realpathSync(mkdtempSync(join(tmpdir(), "unit-worktree-")));
  repo = join(home, "repo");
  rmSync(repo, { recursive: true, force: true });
  const saved = join(home, "saved");
  if (existsSync(saved)) return cpSync(saved, repo, { recursive: true });
  makeFixture(repo);
  cpSync(repo, saved, { recursive: true });
}

// The mocked git.

/** A checkout no test makes: the mocked git answers for it, and heavy-lock finds no unit record there. */
const MAIN = join(tmpdir(), "unit-worktree-mocked-main");
/** A run checkout of MAIN, whose units are keyed `run.<ID>`. */
const RUN = join(MAIN, "run");
/** The answers that find the checkout `top` and MAIN as the main checkout. */
const located = (top = MAIN): Record<string, GitAnswer> => ({
  "rev-parse --show-toplevel": `${top}\n`,
  "rev-parse --path-format=absolute --git-common-dir": `${MAIN}/.git\n`,
});
const CLEAN = "status --porcelain --untracked-files=no";
const pending = (branch: string): string => `rev-list --reverse --right-only --cherry-pick --no-merges HEAD...${branch}`;
const verify = (branch: string): string => `rev-parse --verify --quiet refs/heads/${branch}`;
/** The commands of `run` that start with one of `verbs`. */
const ran = (run: GitMock, ...verbs: string[]): string[] => gitCalls(run).filter((c) => verbs.some((v) => c === v || c.startsWith(`${v} `)));


describe("unit-worktree add, refusals", () => {
  it("refuses uncommitted changes to tracked files, naming each line as git gives it", () => {
    const run = mockGit({ ...located(), [CLEAN]: " M a.txt\n" });
    assert.throws(() => addUnits(MAIN, ["U1"], run), (error: Error) => error instanceof UnitWorktreeError && error.message.endsWith("Commit or stash first:\n M a.txt"));
    assert.equal(gitCalls(run).at(-1), CLEAN);
  });

  it("refuses an existing branch or a bad ID before making any worktree", () => {
    const run = mockGit({ ...located(), [CLEAN]: "", [verify("unit/U1")]: gitFail(""), [verify("unit/U2")]: "abc\n" });
    assert.throws(() => addUnits(MAIN, ["U1", "U2"], run), /branch unit\/U2 already exists/);
    assert.equal(gitCalls(run).at(-1), verify("unit/U2"));
    assert.throws(() => addUnits(MAIN, ["../x"], mockGit()), UnitWorktreeError);
  });
});

describe("unit-worktree merge", () => {
  /** A checkout with every unit branch, nothing uncommitted, each commit touching `<sha>.txt`, and every pick clean. */
  const mergeGit = (answers: Record<string, GitAnswer>): GitMock =>
    mockGit({ ...located(), "rev-parse --verify --quiet": "abc\n", [CLEAN]: "", "diff-tree": (args) => `${args.at(-1)}.txt\n`, "cherry-pick": "", ...answers });

  it("cherry-picks each unit's pending commits in the order given", () => {
    const run = mergeGit({ [pending("unit/U1")]: "c1\nc2\n", [pending("unit/U2")]: "d1\n", [pending("unit/U3")]: "" });
    assert.deepEqual(mergeUnits(MAIN, ["U2", "U3", "U1"], run), {
      ok: true,
      picked: [
        { id: "U2", commits: 1 },
        { id: "U3", commits: 0 },
        { id: "U1", commits: 2 },
      ],
    });
    assert.deepEqual(ran(run, "cherry-pick"), ["cherry-pick --allow-empty d1", "cherry-pick --allow-empty c1 c2"]);
  });

  it("stops at the first pick that fails, naming the unmerged files and git's message", () => {
    const message = "error: could not apply d1... edit a.txt";
    const run = mergeGit({
      [pending("unit/U1")]: "c1\n",
      [pending("unit/U2")]: "d1\n",
      "cherry-pick --allow-empty d1": gitFail(message, "conflict"),
      "diff --name-only --diff-filter=U": "a.txt\n",
    });
    assert.deepEqual(mergeUnits(MAIN, ["U1", "U2"], run), { ok: false, picked: [{ id: "U1", commits: 1 }], id: "U2", files: [join(MAIN, "a.txt")], message });
  });

  it("refuses, before picking any, a missing branch or a pending commit that touches a generated file", () => {
    assert.throws(() => mergeUnits(MAIN, ["U9"], mergeGit({ [verify("unit/U9")]: gitFail("") })), /no branch unit\/U9/);
    const run = mergeGit({
      [pending("unit/U1")]: "c1\n",
      [pending("unit/U2")]: "d1\n",
      "diff-tree --no-commit-id --name-only --no-renames -r --root d1": "src/tables.generated.ts\n",
    });
    assert.throws(() => mergeUnits(MAIN, ["U1", "U2"], run), (error: Error) => error instanceof UnitWorktreeError && error.message.endsWith("\nunit/U2 d1 src/tables.generated.ts"));
    assert.deepEqual(ran(run, "cherry-pick"), []);
  });

  it("from a run checkout, takes the plain ID and keys its branch by the run's folder", () => {
    const run = mergeGit({ ...located(RUN), [pending("unit/run.U1")]: "c1\n" });
    assert.deepEqual(mergeUnits(RUN, ["U1"], run), { ok: true, picked: [{ id: "U1", commits: 1 }] });
    assert.deepEqual(pendingCommits(RUN, "U1", run), ["c1"]);
  });
});

describe("unit-worktree merge --generate", () => {
  /**
   * A generator runner and a mocked git for runGenerators: `writes` gives the tracked files each script changes and
   * the untracked ones it creates, `fail` a script that exits 3, `touched` the files the picked commits touch. Before
   * any script runs, `stray.txt` is untracked.
   */
  function generatorRig(touched: string[], writes: Record<string, { changed?: string[]; created?: string[] }>, fail?: string) {
    const scripts: string[] = [];
    let justRan = false;
    const wrote = () => writes[scripts.at(-1)!] ?? {};
    const run: GeneratorRunner = (_checkout, generator) => {
      scripts.push(generator.script);
      justRan = true;
      return generator.script === fail ? { status: 3, output: "boom\n" } : { status: 0, output: "" };
    };
    const lines = (files: readonly string[] = []) => files.map((file) => `${file}\n`).join("");
    const git = mockGit({
      "diff-tree": lines(touched),
      // Asked once before a script runs and once after.
      "ls-files --others --exclude-standard": () => {
        const created = justRan ? wrote().created : [];
        justRan = false;
        return lines(["stray.txt", ...(created ?? [])]);
      },
      "diff --name-only --no-renames": () => lines(wrote().changed),
      add: "",
      "diff --cached --quiet": () => (writes[scripts.at(-1)!] ? gitFail("") : ""),
      commit: "",
      "rev-parse --short HEAD": () => `${scripts.at(-1)}-sha\n`,
    });
    return { run, scripts, git };
  }

  it("commits only a generator that wrote, each alone with the plan, its command and the trailer; skips generate:word and english-helper-wordnet", () => {
    const { run, scripts, git } = generatorRig(["b.txt"], {
      "grammar-rows": { changed: ["a.txt"] },
      "page-readers": { created: ["docs/new.md", "tmp/logs/x.log"] },
    });
    const trailer = "Co-Authored-By: A <a@example.com>";
    assert.deepEqual(runGenerators(MAIN, "plan-x", trailer, ["c1"], run, git), [
      { script: "generate:word", result: "skipped" },
      { script: "grammar-sets", result: "nothing" },
      { script: "grammar-rows", result: "committed", sha: "grammar-rows-sha" },
      { script: "unassigned-rows", result: "nothing" },
      { script: "page-readers", result: "committed", sha: "page-readers-sha" },
      { script: "cheat-sheet-blocks", result: "nothing" },
      { script: "realizer-tables", result: "nothing" },
      { script: "english-helper-wordnet", result: "skipped" },
    ]);
    assert.deepEqual(scripts, ["grammar-sets", "grammar-rows", "unassigned-rows", "page-readers", "cheat-sheet-blocks", "realizer-tables"]);
    assert.deepEqual(ran(git, "add", "commit"), [
      "add -u -- a.txt",
      `commit --quiet -m plan-x: npm run grammar-rows -- --render --write\n\n${trailer}`,
      "add -- docs/new.md",
      `commit --quiet -m plan-x: npm run page-readers -- --write\n\n${trailer}`,
    ]);
  });

  it("runs generate:word when a picked commit touches word.peggy, names the commit by the plan's file name, and stops at a failing generator, leaving its writes", () => {
    const { run, scripts, git } = generatorRig(
      ["src/parse/word.peggy"],
      { "generate:word": { created: ["src/generated/word-parser.js"] }, "unassigned-rows": { changed: ["a.txt"] } },
      "unassigned-rows",
    );
    assert.deepEqual(runGenerators(MAIN, "docs/plans/active/plan-y.md", undefined, ["c1"], run, git), [
      { script: "generate:word", result: "committed", sha: "generate:word-sha" },
      { script: "grammar-sets", result: "nothing" },
      { script: "grammar-rows", result: "nothing" },
      { script: "unassigned-rows", result: "failed", status: 3, output: "boom\n" },
    ]);
    assert.deepEqual(scripts, ["generate:word", "grammar-sets", "grammar-rows", "unassigned-rows"]);
    assert.deepEqual(ran(git, "add", "commit"), ["add -- src/generated/word-parser.js", "commit --quiet -m plan-y.md: npm run generate:word"]);
  });

  it("names each generator's command as run", () => {
    assert.deepEqual(POST_MERGE_GENERATORS.map(generatorCommand), [
      "npm run generate:word",
      "npm run grammar-sets -- --write",
      "npm run grammar-rows -- --render --write",
      "npm run unassigned-rows -- --write",
      "npm run page-readers -- --write",
      "npm run cheat-sheet-blocks -- --write",
      "npm run realizer-tables -- --write",
      "npm run english-helper-wordnet",
    ]);
  });
});

describe("unit-worktree remove", () => {
  const U1 = worktreePath(MAIN, "U1");
  /** MAIN with a registered U1 whose branch has `commits` pending. */
  const removeGit = (commits: string): GitMock =>
    mockGit({
      ...located(),
      "rev-parse --verify --quiet": "abc\n",
      [pending("unit/U1")]: commits,
      "worktree list --porcelain": `worktree ${MAIN}\nHEAD abc\nbranch refs/heads/main\n\nworktree ${U1}\nHEAD abc\nbranch refs/heads/unit/U1\n\n`,
      worktree: "",
      branch: "",
    });

  it("refuses a branch with pending commits unless forced; removes the registered worktree, prunes, and deletes the branch", () => {
    const refused = removeGit("c1\n");
    assert.throws(() => removeUnits(MAIN, ["U1"], false, refused), /unit\/U1 has 1 commit\(s\) not on the current branch/);
    assert.deepEqual(ran(refused, "worktree", "branch"), []);
    for (const [force, run] of [
      [true, removeGit("c1\n")],
      [false, removeGit("")],
    ] as const) {
      assert.deepEqual(removeUnits(MAIN, ["U1"], force, run), [U1]);
      assert.deepEqual(ran(run, "worktree", "branch"), ["worktree list --porcelain", `worktree remove --force ${U1}`, "worktree prune", "branch -D unit/U1"]);
    }
  });
});

describe("unit-worktree CLI, in-process", () => {
  /**
   * main() in MAIN with `run` for git, and what it prints. Only for commands that take no lock: `merge` takes the
   * recall lock. main() reaches no await before it returns for these, so the console is mocked only while it runs. A
   * help or a refusal ends the run through the io's exit, which throws here.
   */
  async function cli(run: GitMock, ...argv: string[]): Promise<{ status: number; stdout: string; stderr: string }> {
    const stdout: string[] = [];
    const stderr: string[] = [];
    const log = mock.method(console, "log", (...args: unknown[]) => stdout.push(`${format(...args)}\n`));
    const error = mock.method(console, "error", (...args: unknown[]) => stderr.push(`${format(...args)}\n`));
    const ended = { code: -1 };
    const io = {
      out: (text: string) => stdout.push(text),
      err: (text: string) => stderr.push(text),
      exit: (code: number): never => {
        ended.code = code;
        throw ended;
      },
    };
    let status: Promise<number>;
    try {
      status = main(argv, MAIN, io, run).catch((thrown: unknown) => {
        if (thrown !== ended) throw thrown;
        return ended.code;
      });
    } finally {
      log.mock.restore();
      error.mock.restore();
    }
    return { status: await status, stdout: stdout.join(""), stderr: stderr.join("") };
  }

  it("prints absolute paths, list rows and removed paths, and exits non-zero on a refusal", async () => {
    const [u1, u2] = [worktreePath(MAIN, "U1"), worktreePath(MAIN, "U2")];
    assert.deepEqual(await cli(mockGit(located()), "path", "U1", "U2"), { status: 0, stdout: `${u1}\n${u2}\n`, stderr: "" });
    const units = {
      ...located(),
      "worktree list --porcelain": `worktree ${MAIN}\nbranch refs/heads/main\n\nworktree ${u1}\nbranch refs/heads/unit/U1\n\n`,
      "diff --name-only HEAD...unit/U1": "b.txt\n",
      [pending("unit/U1")]: "c1\n",
      "rev-parse --verify --quiet": "abc\n",
      worktree: "",
      branch: "",
    };
    assert.deepEqual(await cli(mockGit(units), "list"), { status: 0, stdout: `U1\tunit/U1\t1 ahead\t1 files\t${u1}\n`, stderr: "" });
    const refused = await cli(mockGit(units), "remove", "U1");
    assert.equal(refused.status, 1);
    assert.match(refused.stderr, /not on the current branch/);
    assert.deepEqual(await cli(mockGit(units), "remove", "--force", "U1"), { status: 0, stdout: `removed ${u1}\n`, stderr: "" });
    const trailerAlone = await cli(mockGit(), "merge", "U1", "--trailer", "T: x");
    assert.equal(trailerAlone.status, 2);
    assert.match(trailerAlone.stderr, /--trailer goes with --generate/);
  });
});

describe("unit-worktree add and path, from main, a unit and run checkouts", () => {
  // The tests only read one repository, made once: U1 from main, a commit on it, and U2 from U1; run checkouts
  // run-a (its packages a link to the main checkout's, state and cache of its own) and run-b (packages of its own),
  // a U1 from each, and U2 from run-a's U1; then a.txt changed, uncommitted, in U1. What a test needs from before an
  // add, the hook keeps.
  let fork = "";
  let u1Head = "";
  /** unitPaths before any add: U1 and U2 from main, and whether U1's existed; U1 from run-a. */
  const pathsBefore = { main: [] as string[], u1Existed: true, runA: [] as string[] };
  const u = { u1: "", u2: "", a: "", ua: "", ub: "", ua2: "" };
  before(() => {
    useRepo();
    fork = git(repo, "rev-parse", "HEAD");
    pathsBefore.main = unitPaths(repo, ["U1", "U2"]);
    pathsBefore.u1Existed = existsSync(pathsBefore.main[0]!);
    [u.u1] = add(repo, "U1");
    u1Head = git(u.u1, "rev-parse", "HEAD");
    commit(u.u1, "b.txt", "b\n");
    [u.u2] = add(u.u1, "U2");
    u.a = join(repo, "run-a");
    const b = join(repo, "run-b");
    git(repo, "worktree", "add", "--quiet", "-b", "run/a", u.a);
    git(repo, "worktree", "add", "--quiet", "-b", "run/b", b);
    symlinkSync(join(repo, "node_modules"), join(u.a, "node_modules"), "dir");
    write(join(u.a, "tmp", "state", "verify-baseline.json"), '{"run":true}');
    write(join(u.a, "tmp", "state", "engine-diff.json"), '{"run":true}');
    write(join(u.a, "tmp", "state", "other.json"), '{"run":true}');
    write(join(u.a, "tmp", "cache", "eslint"), "run cache");
    // run-b has packages of its own (what the runner's `npm ci` leaves), not a link to the main checkout's.
    write(join(b, "node_modules", "only-in-run", "index.js"), "run");
    pathsBefore.runA = unitPaths(u.a, ["U1"]);
    [u.ua] = add(u.a, "U1");
    [u.ub] = add(b, "U1");
    [u.ua2] = add(u.ua, "U2");
    write(join(u.u1, "a.txt"), "uncommitted\n");
  });

  it("makes a worktree on unit/<ID> with linked packages and copied cache and state", () => {
    const path = u.u1;
    assert.equal(path, join(repo, "tmp", "worktrees", "U1"));
    assert.ok(isAbsolute(path));
    assert.equal(git(path, "rev-parse", "--abbrev-ref", "HEAD"), "unit/U1");
    assert.equal(u1Head, fork, "U1's HEAD as add made it");
    assert.ok(lstatSync(join(path, "node_modules")).isSymbolicLink());
    assert.ok(existsSync(join(path, "node_modules", "pkg")));
    assert.ok(!existsSync(join(path, ".venv")), "no .venv in the main checkout, so none linked");
    assert.equal(readFileSync(join(path, "tmp", "cache", "eslint"), "utf8"), "cache");
    assert.ok(!existsSync(join(path, "tmp", "state", "verify-baseline.json")), "a unit reads the baseline from its parent");
    assert.ok(existsSync(join(path, "tmp", "state", "other.json")));
    assert.ok(!existsSync(join(path, "tmp", "state", "full-runs.jsonl")), "only .json files");
    assert.ok(!existsSync(join(path, "tmp", "state", "full-runs")), "only top-level files");
    assert.ok(statSync(join(path, "tmp", "scratch")).isDirectory(), "an empty tmp/scratch/ for probes");
  });

  it("seeds from the checkout it runs in, linking the real package directories", () => {
    const path = u.ua;
    assert.equal(path, join(repo, "tmp", "worktrees", "run-a.U1"), "under the main checkout, keyed by the run's folder");
    assert.equal(readFileSync(join(path, "tmp", "state", "other.json"), "utf8"), '{"run":true}');
    assert.ok(!existsSync(join(path, "tmp", "state", "verify-baseline.json")), "a unit reads the baseline from its parent");
    assert.ok(!existsSync(join(path, "tmp", "state", "engine-diff.json")), "and the engine-diff record");
    assert.equal(readFileSync(join(path, "tmp", "cache", "eslint"), "utf8"), "run cache");
    assert.equal(readlinkSync(join(path, "node_modules")), join(repo, "node_modules"));
  });

  it("links a run checkout's own node_modules directory, not the main checkout's", () => {
    const path = u.ub;
    assert.equal(readlinkSync(join(path, "node_modules")), realpathSync(join(repo, "run-b", "node_modules")));
    assert.ok(existsSync(join(path, "node_modules", "only-in-run", "index.js")), "the run's own package shows");
    assert.ok(!existsSync(join(path, "node_modules", "pkg")), "the main checkout's package does not");
  });

  it("from inside a worktree, puts the new one under the main checkout, from that worktree's HEAD", () => {
    assert.equal(u.u2, join(repo, "tmp", "worktrees", "U2"));
    assert.equal(git(u.u2, "rev-parse", "HEAD"), git(u.u1, "rev-parse", "HEAD"));
  });

  it("keys each run checkout's units by its folder, so two runs and the main checkout can all have a U1", () => {
    assert.deepEqual([u.ua, u.ub, u.u1], ["run-a.U1", "run-b.U1", "U1"].map((key) => join(repo, "tmp", "worktrees", key)));
    assert.equal(git(u.ua, "rev-parse", "--abbrev-ref", "HEAD"), "unit/run-a.U1");
    assert.equal(u.ua2, join(repo, "tmp", "worktrees", "run-a.U2"), "a unit made from a run's unit keeps the run's key");
  });

  it("records the checkout a unit belongs to and the heavy lock it shares", () => {
    const record = { owner: u.a, lock: join(repo, ".git", "worktrees", "run-a", "heavy.lock") };
    assert.deepEqual(unitOwner(u.ua), record);
    assert.deepEqual(unitOwner(u.ua2), record, "a unit made from a run's unit belongs to the run");
    assert.deepEqual(unitOwner(u.u1), { owner: repo, lock: join(repo, ".git", "heavy.lock") });
  });

  it("writes the commit each worktree forked from to tmp/state/unit-fork.json, over the copied one", () => {
    assert.equal(readFileSync(join(u.u1, "tmp", "state", "unit-fork.json"), "utf8"), `{"head":"${fork}"}\n`);
    assert.deepEqual(JSON.parse(readFileSync(join(u.u2, "tmp", "state", "unit-fork.json"), "utf8")), { head: git(u.u1, "rev-parse", "HEAD") });
  });

  it("in the main checkout, gives the path add will make, before add, and the same path after", () => {
    const [p1, p2] = pathsBefore.main;
    assert.deepEqual([p1, p2], ["U1", "U2"].map((id) => join(repo, "tmp", "worktrees", id)));
    assert.ok(!pathsBefore.u1Existed, "no worktree needed");
    assert.equal(u.u1, p1);
    assert.deepEqual(unitPaths(repo, ["U1"]), [p1]);
    assert.throws(() => unitPaths(repo, ["../x"]), UnitWorktreeError);
  });

  it("in a run checkout and its units, gives the main checkout's path keyed by the run", () => {
    const [expected] = pathsBefore.runA;
    assert.equal(expected, join(repo, "tmp", "worktrees", "run-a.U1"));
    assert.equal(u.ua, expected);
    assert.deepEqual(unitPaths(u.ua, ["U3"]), [join(repo, "tmp", "worktrees", "run-a.U3")]);
  });

  it("lists each unit of the checkout's own run by plain ID, with its commits ahead and files changed, committed or not", () => {
    const rows = (cwd: string) => listUnits(cwd).map(({ id, branch, ahead, changedFiles, path }) => [id, branch, ahead, changedFiles, path]);
    assert.deepEqual(rows(repo), [
      ["U1", "unit/U1", 1, 2, u.u1],
      ["U2", "unit/U2", 1, 1, u.u2],
    ]);
    assert.deepEqual(rows(u.a), [
      ["U1", "unit/run-a.U1", 0, 0, u.ua],
      ["U2", "unit/run-a.U2", 0, 0, u.ua2],
    ]);
  });

  it("refuses to remove the worktree it runs from", () => {
    assert.throws(() => removeUnits(u.u1, ["U1"], true), /another checkout/);
  });
});

describe("unit-worktree arguments", () => {
  const read = (...argv: string[]) => unitCli.read(argv);
  it("takes --generate and --trailer values out of the IDs, and --force anywhere", () => {
    const merge = read("merge", "U1", "--generate", "plan", "U2", "--trailer", "T: x");
    assert.equal(merge.command, "merge");
    assert.deepEqual(merge.args, { ID: ["U1", "U2"] });
    assert.deepEqual(merge.flags, { generate: "plan", trailer: "T: x" });
    const remove = read("remove", "U1", "--force");
    assert.deepEqual([remove.command, remove.args, remove.flags], ["remove", { ID: ["U1"] }, { force: true }]);
    assert.deepEqual(read("list").command, "list");
  });
  it("refuses an empty plan and a bad ID", () => {
    for (const argv of [
      ["merge", "U1", "--generate", " "],
      ["path", "../x"],
    ]) {
      assert.throws(() => read(...argv), CliRefusal, argv.join(" "));
    }
  });
});

describe("unit-worktree CLI, as a script", () => {
  /** Runs the script itself, as `npm run unit-worktree` does. */
  const script = (...args: string[]) => spawnSync(process.execPath, ["--import", TSX_LOADER, SCRIPT, ...args], { cwd: repo, encoding: "utf8" });

  it("runs as a script: add prints the absolute path and no warning, even with a baseline and an engine-diff record from another tree", () => {
    useRepo();
    write(join(repo, "tmp", "state", "engine-diff.json"), JSON.stringify({ head: "b".repeat(40) }));
    const add = script("add", "U1");
    assert.equal(add.status, 0, add.stderr);
    assert.equal(add.stdout, join(repo, "tmp", "worktrees", "U1") + "\n");
    assert.equal(add.stderr, "");
    commit(join(repo, "tmp", "worktrees", "U1"), "b.txt", "b\n");
  });

  // A second spawn: the lock is held by a real process, and add must not wait on it.
  it("runs as a script: add makes the worktree at once while a heavy run holds the checkout lock", { skip: HAS_FLOCK ? false : "no flock on this system" }, async () => {
    useRepo();
    const locks = realpathSync(mkdtempSync(join(tmpdir(), "unit-worktree-lock-")));
    // The temp lock and slots, so the test never contends with a real build; the HELD variables are
    // cleared, since a check that runs this test holds the real lock and sets them.
    const env = {
      ...process.env,
      HEAVY_LOCK_HELD: "",
      HEAVY_CHECKOUT_HELD: "",
      HEAVY_LOCK_PATH: join(locks, "heavy.lock"),
      HEAVY_SLOTS: "",
      HEAVY_SLOTS_DIR: join(locks, "slots"),
      HEAVY_RUN_LOG: "",
    };
    writeFileSync(join(locks, "holder.mjs"), HOLDER);
    const holder = spawn(process.execPath, [join(locks, "holder.mjs")], { cwd: repo, env, stdio: ["pipe", "pipe", "pipe"] });
    holder.stdin.on("error", () => {}); // a killed holder's pipe
    let out = "";
    holder.stdout.on("data", (d) => (out += d));
    holder.stderr.on("data", (d) => (out += d));
    const closed = new Promise<void>((done) => holder.on("close", () => done()));
    try {
      const end = Date.now() + 20_000;
      while (!/^held$/m.test(out)) {
        assert.ok(Date.now() < end && holder.exitCode === null, `the holder never took the lock: ${out}`);
        await new Promise((r) => setTimeout(r, 25));
      }
      // Time-bound, so an add that waits for the lock fails here instead of hanging the test.
      const add = spawnSync(process.execPath, ["--import", TSX_LOADER, SCRIPT, "add", "U1"], { cwd: repo, env, encoding: "utf8", timeout: 20_000 });
      assert.equal(add.status, 0, `add did not return (signal ${add.signal}): ${add.stderr}`);
      assert.equal(add.stdout, join(repo, "tmp", "worktrees", "U1") + "\n");
      assert.equal(add.stderr, "");
      assert.equal(git(join(repo, "tmp", "worktrees", "U1"), "rev-parse", "--abbrev-ref", "HEAD"), "unit/U1");
      assert.equal(holder.exitCode, null, "the holder still holds the lock");
    } finally {
      holder.stdin.end();
      if (holder.exitCode === null) setTimeout(() => holder.kill("SIGTERM"), 5_000).unref();
      await closed;
      rmSync(locks, { recursive: true, force: true });
    }
  });
});
