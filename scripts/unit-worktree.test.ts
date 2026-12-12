// Runs unit-worktree against a mocked git (git-mock.ts) for what it asks git and what it makes of the answers, and in
// two tests against a throwaway repository in the OS temp directory, never this repo's own worktrees, for its wiring:
// one makes, lists and removes real worktrees in process, and one runs the script itself through tsx, under a held
// lock, against a copy of the saved repository (useRepo). Every other test, the CLI's through main() too, starts no process.
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { cpSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readlinkSync, realpathSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, isAbsolute, join } from "node:path";
import { after, before, describe, it, mock } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { format } from "node:util";

import { CliRefusal } from "../src/define-cli.mjs";
import { gitCalls, gitFail, mockGit, type GitAnswer, type GitMock } from "./lib/git-mock.ts";
import { git as runGit } from "./lib/git-run.ts";
import { UNIT_OWNER_FILE, unitOwner } from "./lib/heavy-lock.mjs";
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

/** {@link addUnits} of one unit through `run` (the real git when left out): its path. */
function add(cwd: string, id: string, run?: GitMock): string {
  const paths = addUnits(cwd, [id], run);
  assert.equal(paths.length, 1);
  return paths[0]!;
}

function write(path: string, text: string): void {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text);
}

// No `git maintenance run --auto` after a commit: its lock file in `.git/objects` can outlive the command, so a
// copy or a removal (useRepo) that runs at once fails with ENOENT.
const COMMIT = ["-c", "user.name=test", "-c", "user.email=test@example.com", "-c", "commit.gpgsign=false", "-c", "maintenance.auto=false", "commit", "--quiet"];

/** Writes each file of `files` (path to text) in `cwd` and commits them. */
function commit(cwd: string, files: Record<string, string>): void {
  for (const [file, text] of Object.entries(files)) write(join(cwd, file), text);
  git(cwd, "add", ...Object.keys(files));
  git(cwd, ...COMMIT, "-m", `edit ${Object.keys(files).join(" ")}`);
}

// The real repository.

let repo = "";
/** The folder holding `repo` and its saved copy (useRepo), made on first use. */
let home = "";

function makeFixture(dir: string): void {
  mkdirSync(dir);
  git(dir, "init", "--quiet", "-b", "main");
  commit(dir, { ".gitignore": "node_modules\n.venv\ntmp/\n", "a.txt": "one\n" });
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

describe("unit-worktree add, path and list, from main, a unit and run checkouts", () => {
  // A clone no git made: each checkout a real folder with a real git directory (a unit's holds its owner record),
  // and a mocked git answering for them as git did for the same clone (the answers are a real run's). Its
  // `worktree add` leaves the two folders git leaves, for add to seed and record in. The tests only read the clone,
  // made once: U1 from main, a commit on it, and U2 from U1; run checkouts run-a (its packages a link to the main
  // checkout's, state and cache of its own) and run-b (packages of its own), a U1 from each, and U2 from run-a's U1.
  const fork = "33962610b47548f5d9cccd63ad23798442489e98";
  const u1Head = "bb5f07ec43992d864bed771fbc1cd5574c3f3a9f";
  let base = "";
  let main = "";
  const gitDirs: Record<string, string> = {};
  const heads: Record<string, string> = {};
  /** The folder of the checkout `path` at `head` and its git directory. */
  const checkout = (path: string, head: string): void => {
    gitDirs[path] = path === main ? join(main, ".git") : join(main, ".git", "worktrees", basename(path));
    for (const dir of [path, gitDirs[path]]) mkdirSync(dir, { recursive: true });
    heads[path] = head;
  };
  const clone = (answers: Record<string, GitAnswer> = {}): GitMock =>
    mockGit({
      "rev-parse --show-toplevel": (_args, cwd) => `${cwd}\n`,
      "rev-parse --path-format=absolute --git-common-dir": () => `${main}/.git\n`,
      "rev-parse --absolute-git-dir": (_args, cwd) => (gitDirs[cwd] ? `${gitDirs[cwd]}\n` : gitFail("fatal: not a git repository (or any of the parent directories): .git")),
      "rev-parse --verify --quiet": gitFail(""),
      "rev-parse HEAD": (_args, cwd) => `${heads[cwd]}\n`,
      [CLEAN]: "",
      "worktree add": (args) => {
        checkout(args[5]!, args[6]!);
        return "";
      },
      ...answers,
    });
  /** Each `worktree add` of `run`: the checkout it ran in, then the branch, the path and the commit it named. */
  const added = (run: GitMock): (string | undefined)[][] =>
    run.mock.calls.map((call) => call.arguments).filter((args) => args[1] === "worktree" && args[2] === "add").map((args) => [args[0], args[5], args[6], args[7]]);

  let git = clone();
  /** unitPaths before any add: U1 and U2 from main, and whether U1's existed; U1 from run-a. */
  const pathsBefore = { main: [] as string[], u1Existed: true, runA: [] as string[] };
  const u = { u1: "", u2: "", a: "", b: "", ua: "", ub: "", ua2: "" };
  before(() => {
    base = realpathSync(mkdtempSync(join(tmpdir(), "unit-worktree-mocked-")));
    main = join(base, "repo");
    git = clone();
    checkout(main, fork);
    mkdirSync(join(main, "node_modules", "pkg"), { recursive: true });
    write(join(main, "tmp", "cache", "eslint"), "cache");
    write(join(main, "tmp", "state", "other.json"), "{}");
    pathsBefore.main = unitPaths(main, ["U1", "U2"], git);
    pathsBefore.u1Existed = existsSync(pathsBefore.main[0]!);
    u.u1 = add(main, "U1", git);
    // The worker's commit in U1.
    heads[u.u1] = u1Head;
    u.u2 = add(u.u1, "U2", git);
    u.a = join(main, "run-a");
    u.b = join(main, "run-b");
    checkout(u.a, fork);
    checkout(u.b, fork);
    symlinkSync(join(main, "node_modules"), join(u.a, "node_modules"), "dir");
    write(join(u.a, "tmp", "state", "verify-baseline.json"), '{"run":true}');
    write(join(u.a, "tmp", "state", "engine-diff.json"), '{"run":true}');
    write(join(u.a, "tmp", "state", "other.json"), '{"run":true}');
    write(join(u.a, "tmp", "cache", "eslint"), "run cache");
    // run-b has packages of its own (what the runner's `npm ci` leaves), not a link to the main checkout's.
    write(join(u.b, "node_modules", "only-in-run", "index.js"), "run");
    pathsBefore.runA = unitPaths(u.a, ["U1"], git);
    u.ua = add(u.a, "U1", git);
    u.ub = add(u.b, "U1", git);
    u.ua2 = add(u.ua, "U2", git);
  });
  after(() => rmSync(base, { recursive: true, force: true }));

  it("asks git for the checkout, its tracked changes, the branch and HEAD, then adds the worktree on unit/<ID> at that commit", () => {
    const run = clone();
    const path = join(main, "tmp", "worktrees", "U7");
    assert.equal(add(main, "U7", run), path);
    assert.ok(isAbsolute(path));
    assert.deepEqual(
      run.mock.calls.map((call) => [call.arguments[0], call.arguments.slice(1).join(" ")]),
      [
        [main, "rev-parse --show-toplevel"],
        [main, "rev-parse --path-format=absolute --git-common-dir"],
        [main, CLEAN],
        [main, "rev-parse --show-toplevel"],
        [main, "rev-parse --absolute-git-dir"],
        [main, "rev-parse --path-format=absolute --git-common-dir"],
        [main, verify("unit/U7")],
        [main, "rev-parse HEAD"],
        [main, `worktree add --quiet -b unit/U7 ${path} ${fork}`],
        // The owner record: the new worktree's git directory, then the checkout's own record (none) and its lock.
        [path, "rev-parse --absolute-git-dir"],
        [main, "rev-parse --absolute-git-dir"],
        [main, "rev-parse --absolute-git-dir"],
        [main, "rev-parse --absolute-git-dir"],
      ],
    );
    rmSync(path, { recursive: true });
    rmSync(gitDirs[path]!, { recursive: true });
  });

  it("seeds from the checkout it runs in, linking the real package directories", () => {
    const path = u.ua;
    assert.equal(path, join(main, "tmp", "worktrees", "run-a.U1"), "under the main checkout, keyed by the run's folder");
    assert.equal(readFileSync(join(path, "tmp", "state", "other.json"), "utf8"), '{"run":true}');
    assert.ok(!existsSync(join(path, "tmp", "state", "verify-baseline.json")), "a unit reads the baseline from its parent");
    assert.ok(!existsSync(join(path, "tmp", "state", "engine-diff.json")), "and the engine-diff record");
    assert.equal(readFileSync(join(path, "tmp", "cache", "eslint"), "utf8"), "run cache");
    assert.equal(readlinkSync(join(path, "node_modules")), join(main, "node_modules"));
  });

  it("links a run checkout's own node_modules directory, not the main checkout's", () => {
    const path = u.ub;
    assert.equal(readlinkSync(join(path, "node_modules")), realpathSync(join(main, "run-b", "node_modules")));
    assert.ok(existsSync(join(path, "node_modules", "only-in-run", "index.js")), "the run's own package shows");
    assert.ok(!existsSync(join(path, "node_modules", "pkg")), "the main checkout's package does not");
  });

  it("from inside a worktree, puts the new one under the main checkout, from that worktree's HEAD", () => {
    assert.equal(u.u2, join(main, "tmp", "worktrees", "U2"));
    assert.deepEqual(added(git)[1], [u.u1, "unit/U2", u.u2, u1Head]);
  });

  it("keys each run checkout's units by its folder, so two runs and the main checkout can all have a U1", () => {
    assert.deepEqual([u.ua, u.ub, u.u1], ["run-a.U1", "run-b.U1", "U1"].map((key) => join(main, "tmp", "worktrees", key)));
    assert.equal(u.ua2, join(main, "tmp", "worktrees", "run-a.U2"), "a unit made from a run's unit keeps the run's key");
    assert.deepEqual(added(git), [
      [main, "unit/U1", u.u1, fork],
      [u.u1, "unit/U2", u.u2, u1Head],
      [u.a, "unit/run-a.U1", u.ua, fork],
      [u.b, "unit/run-b.U1", u.ub, fork],
      [u.ua, "unit/run-a.U2", u.ua2, fork],
    ]);
  });

  it("records the checkout a unit belongs to and the heavy lock it shares", () => {
    const owner = (unit: string): unknown => JSON.parse(readFileSync(join(gitDirs[unit]!, UNIT_OWNER_FILE), "utf8"));
    const record = { owner: u.a, lock: join(main, ".git", "worktrees", "run-a", "heavy.lock") };
    assert.deepEqual(owner(u.ua), record);
    assert.deepEqual(owner(u.ua2), record, "a unit made from a run's unit belongs to the run");
    assert.deepEqual(owner(u.u1), { owner: main, lock: join(main, ".git", "heavy.lock") });
    assert.deepEqual(owner(u.u2), { owner: main, lock: join(main, ".git", "heavy.lock") }, "and one made from a unit of main to main");
  });

  it("writes the commit each worktree forked from to tmp/state/unit-fork.json, over the copied one", () => {
    assert.equal(readFileSync(join(u.u1, "tmp", "state", "unit-fork.json"), "utf8"), `{"head":"${fork}"}\n`);
    assert.deepEqual(JSON.parse(readFileSync(join(u.u2, "tmp", "state", "unit-fork.json"), "utf8")), { head: u1Head });
  });

  it("in the main checkout, gives the path add will make, before add, and the same path after", () => {
    const [p1, p2] = pathsBefore.main;
    assert.deepEqual([p1, p2], ["U1", "U2"].map((id) => join(main, "tmp", "worktrees", id)));
    assert.ok(!pathsBefore.u1Existed, "no worktree needed");
    assert.equal(u.u1, p1);
    assert.deepEqual(unitPaths(main, ["U1"], clone()), [p1]);
    assert.throws(() => unitPaths(main, ["../x"], clone()), UnitWorktreeError);
  });

  it("in a run checkout and its units, gives the main checkout's path keyed by the run", () => {
    const [expected] = pathsBefore.runA;
    assert.equal(expected, join(main, "tmp", "worktrees", "run-a.U1"));
    assert.equal(u.ua, expected);
    assert.deepEqual(unitPaths(u.ua, ["U3"], clone()), [join(main, "tmp", "worktrees", "run-a.U3")]);
  });

  it("lists each unit of the checkout's own run by plain ID, with its commits ahead and files changed, committed or not", () => {
    const entry = (path: string, head: string, branch: string): string => `worktree ${path}\nHEAD ${head}\nbranch refs/heads/${branch}\n\n`;
    const listed = (): GitMock =>
      clone({
        "worktree list --porcelain":
          entry(main, fork, "main") +
          entry(u.a, fork, "run/a") +
          entry(u.b, fork, "run/b") +
          entry(u.u1, u1Head, "unit/U1") +
          entry(u.u2, u1Head, "unit/U2") +
          entry(u.ua, fork, "unit/run-a.U1") +
          entry(u.ua2, fork, "unit/run-a.U2") +
          entry(u.ub, fork, "unit/run-b.U1"),
        // U1 and U2 hold the commit of b.txt; a.txt is changed, uncommitted, in U1.
        "diff --name-only": (args) => (/unit\/U[12]$/.test(args[2]!) ? "b.txt\n" : ""),
        "status --porcelain": (_args, cwd) => (cwd === u.u1 ? " M a.txt\n" : ""),
        "rev-list": (args) => (/unit\/U[12]$/.test(args.at(-1)!) ? `${u1Head}\n` : ""),
      });
    const rows = (cwd: string, run: GitMock) => listUnits(cwd, run).map(({ id, branch, ahead, changedFiles, path }) => [id, branch, ahead, changedFiles, path]);
    /** What `run` asked of each unit: each command from the list on, but for the owner records' git directories. */
    const asked = (run: GitMock): string[][] => {
      const calls = run.mock.calls.map((call) => [call.arguments[0], call.arguments.slice(1).join(" ")]);
      return calls.slice(calls.findIndex((call) => call[1] === "worktree list --porcelain")).filter((call) => call[1] !== "rev-parse --absolute-git-dir");
    };
    const fromMain = listed();
    assert.deepEqual(rows(main, fromMain), [
      ["U1", "unit/U1", 1, 2, u.u1],
      ["U2", "unit/U2", 1, 1, u.u2],
    ]);
    assert.deepEqual(asked(fromMain), [
      [main, "worktree list --porcelain"],
      [main, "diff --name-only HEAD...unit/U1"],
      [u.u1, "status --porcelain"],
      [main, pending("unit/U1")],
      [main, "diff --name-only HEAD...unit/U2"],
      [u.u2, "status --porcelain"],
      [main, pending("unit/U2")],
    ]);
    const fromRun = listed();
    assert.deepEqual(rows(u.a, fromRun), [
      ["U1", "unit/run-a.U1", 0, 0, u.ua],
      ["U2", "unit/run-a.U2", 0, 0, u.ua2],
    ]);
    assert.deepEqual(asked(fromRun), [
      [main, "worktree list --porcelain"],
      [u.a, "diff --name-only HEAD...unit/run-a.U1"],
      [u.ua, "status --porcelain"],
      [u.a, pending("unit/run-a.U1")],
      [u.a, "diff --name-only HEAD...unit/run-a.U2"],
      [u.ua2, "status --porcelain"],
      [u.a, pending("unit/run-a.U2")],
    ]);
  });

  it("refuses to remove the worktree it runs from", () => {
    const run = clone();
    assert.throws(() => removeUnits(u.u1, ["U1"], true, run), /another checkout/);
    assert.deepEqual(ran(run, "worktree", "branch"), []);
  });
});

describe("unit-worktree in a real repository", () => {
  // The file's one in-process test on real git: what `git worktree add`, `list` and `remove` leave and print, the
  // owner record read back through git, and the seeding of a real new worktree.
  it("makes worktrees from main and from a run checkout, lists main's with its commits and changes, and removes it with its branch", () => {
    useRepo();
    const fork = git(repo, "rev-parse", "HEAD");
    const u1 = add(repo, "U1");
    assert.equal(u1, join(repo, "tmp", "worktrees", "U1"));
    assert.ok(lstatSync(join(u1, "node_modules")).isSymbolicLink());
    assert.ok(existsSync(join(u1, "node_modules", "pkg")));
    assert.ok(!existsSync(join(u1, ".venv")), "no .venv in the main checkout, so none linked");
    assert.equal(readFileSync(join(u1, "tmp", "cache", "eslint"), "utf8"), "cache");
    assert.ok(!existsSync(join(u1, "tmp", "state", "verify-baseline.json")), "a unit reads the baseline from its parent");
    assert.ok(existsSync(join(u1, "tmp", "state", "other.json")));
    assert.ok(!existsSync(join(u1, "tmp", "state", "full-runs.jsonl")), "only .json files");
    assert.ok(!existsSync(join(u1, "tmp", "state", "full-runs")), "only top-level files");
    assert.ok(statSync(join(u1, "tmp", "scratch")).isDirectory(), "an empty tmp/scratch/ for probes");
    assert.equal(readFileSync(join(u1, "tmp", "state", "unit-fork.json"), "utf8"), `{"head":"${fork}"}\n`);
    assert.deepEqual(unitOwner(u1), { owner: repo, lock: join(repo, ".git", "heavy.lock") });

    // A run checkout and its unit: keyed by the run's folder, sharing the run's lock, and no unit of main's.
    const a = join(repo, "run-a");
    git(repo, "worktree", "add", "--quiet", "-b", "run/a", a);
    const ua = add(a, "U1");
    assert.equal(ua, join(repo, "tmp", "worktrees", "run-a.U1"));
    assert.deepEqual(unitOwner(ua), { owner: a, lock: join(repo, ".git", "worktrees", "run-a", "heavy.lock") });
    // Each worktree on its branch, at the commit add forked it from.
    const entry = (path: string, branch: string): string => `worktree ${path}\nHEAD ${fork}\nbranch refs/heads/${branch}`;
    assert.equal(git(repo, "worktree", "list", "--porcelain"), [entry(repo, "main"), entry(a, "run/a"), entry(u1, "unit/U1"), entry(ua, "unit/run-a.U1")].join("\n\n"));

    // A commit in U1, and a.txt changed there, uncommitted.
    commit(u1, { "b.txt": "b\n" });
    write(join(u1, "a.txt"), "uncommitted\n");
    assert.deepEqual(listUnits(repo), [{ id: "U1", path: u1, branch: "unit/U1", ahead: 1, changedFiles: 2 }]);

    assert.deepEqual(removeUnits(repo, ["U1"], true), [u1]);
    assert.deepEqual([existsSync(u1), existsSync(ua)], [false, true]);
    assert.equal(git(repo, "branch", "--list", "unit/*", "--format=%(refname:short)"), "unit/run-a.U1");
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
  // The lock is held by a real process, and add must not wait on it.
  it("runs as a script: add makes the worktree at once while a heavy run holds the checkout lock, printing the absolute path and no warning, even with a baseline and an engine-diff record from another tree", async (t) => {
    if (spawnSync("flock", ["--version"], { stdio: "ignore" }).error) return t.skip("no flock on this system");
    useRepo();
    write(join(repo, "tmp", "state", "engine-diff.json"), JSON.stringify({ head: "b".repeat(40) }));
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
