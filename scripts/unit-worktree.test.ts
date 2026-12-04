// Runs unit-worktree against a throwaway repository made with `git init` in the OS temp
// directory, never against this repo's own worktrees.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readlinkSync,
  realpathSync,
  rmSync,
  statSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, isAbsolute, join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import { unitOwner } from "./lib/heavy-lock.mjs";
import {
  POST_MERGE_GENERATORS,
  UnitWorktreeError,
  addUnits,
  baselineWarning,
  engineDiffWarning,
  generatorCommand,
  listUnits,
  mergeUnits,
  parseArgs,
  pendingCommits,
  removeUnits,
  runGenerators,
  unitPaths,
  worktreePath,
  type GeneratorRunner,
} from "./unit-worktree.ts";

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), "unit-worktree.ts");
const TSX = join(dirname(fileURLToPath(import.meta.url)), "..", "node_modules", ".bin", "tsx");

let repo = "";

function git(cwd: string, ...args: string[]): string {
  const run = spawnSync("git", args, { cwd, encoding: "utf8" });
  assert.equal(run.status, 0, `git ${args.join(" ")}: ${run.stderr}`);
  return run.stdout.trim();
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

// Registered inside each describe that needs the repo, never at the top level: `npm test` runs a shard's
// files in one process (--test-isolation=none), where a top-level hook runs around every test of every file.
function makeRepo(): void {
  repo = realpathSync(mkdtempSync(join(tmpdir(), "unit-worktree-")));
  git(repo, "init", "--quiet", "-b", "main");
  git(repo, "config", "user.name", "test");
  git(repo, "config", "user.email", "test@example.com");
  git(repo, "config", "commit.gpgsign", "false");
  commit(repo, ".gitignore", "node_modules\n.venv\ntmp/\n");
  commit(repo, "a.txt", "one\n");
  mkdirSync(join(repo, "node_modules", "pkg"), { recursive: true });
  write(join(repo, "tmp", "cache", "eslint"), "cache");
  write(join(repo, "tmp", "state", "verify-baseline.json"), "{}");
  write(join(repo, "tmp", "state", "full-runs.jsonl"), "");
  write(join(repo, "tmp", "state", "full-runs", "x.json"), "{}");
}

function dropRepo(): void {
  rmSync(repo, { recursive: true, force: true });
}

describe("unit-worktree add", () => {
  beforeEach(makeRepo);
  afterEach(dropRepo);

  it("makes a worktree on unit/<ID> with linked packages and copied cache and state", () => {
    const [path] = add(repo, "U1");
    assert.equal(path, join(repo, "tmp", "worktrees", "U1"));
    assert.ok(isAbsolute(path));
    assert.equal(git(path, "rev-parse", "--abbrev-ref", "HEAD"), "unit/U1");
    assert.equal(git(path, "rev-parse", "HEAD"), git(repo, "rev-parse", "HEAD"));
    assert.ok(lstatSync(join(path, "node_modules")).isSymbolicLink());
    assert.ok(existsSync(join(path, "node_modules", "pkg")));
    assert.ok(!existsSync(join(path, ".venv")), "no .venv in the main checkout, so none linked");
    assert.equal(readFileSync(join(path, "tmp", "cache", "eslint"), "utf8"), "cache");
    assert.ok(existsSync(join(path, "tmp", "state", "verify-baseline.json")));
    assert.ok(!existsSync(join(path, "tmp", "state", "full-runs.jsonl")), "only .json files");
    assert.ok(!existsSync(join(path, "tmp", "state", "full-runs")), "only top-level files");
    assert.ok(statSync(join(path, "tmp", "scratch")).isDirectory(), "an empty tmp/scratch/ for probes");
  });

  it("seeds from the checkout it runs in, linking the real package directories", () => {
    const run = join(repo, "run");
    git(repo, "worktree", "add", "--quiet", "-b", "run/x", run);
    symlinkSync(join(repo, "node_modules"), join(run, "node_modules"), "dir");
    write(join(run, "tmp", "state", "verify-baseline.json"), '{"run":true}');
    write(join(run, "tmp", "cache", "eslint"), "run cache");
    const [path] = add(run, "U1");
    assert.equal(path, join(repo, "tmp", "worktrees", "run.U1"), "under the main checkout, keyed by the run's folder");
    assert.equal(readFileSync(join(path, "tmp", "state", "verify-baseline.json"), "utf8"), '{"run":true}');
    assert.equal(readFileSync(join(path, "tmp", "cache", "eslint"), "utf8"), "run cache");
    assert.equal(readlinkSync(join(path, "node_modules")), join(repo, "node_modules"));
  });

  it("links .venv when the main checkout has one", () => {
    mkdirSync(join(repo, ".venv"));
    const [path] = add(repo, "U1");
    assert.ok(lstatSync(join(path, ".venv")).isSymbolicLink());
  });

  it("refuses uncommitted changes to tracked files, but not untracked files", () => {
    write(join(repo, "new.txt"), "untracked");
    write(join(repo, "a.txt"), "changed\n");
    assert.throws(() => addUnits(repo, ["U1"]), /uncommitted changes[\s\S]*a\.txt/);
    assert.ok(!existsSync(worktreePath(repo, "U1")));
    git(repo, "checkout", "a.txt");
    addUnits(repo, ["U1"]);
  });

  it("refuses an existing branch or a bad ID before making any worktree", () => {
    git(repo, "branch", "unit/U2");
    assert.throws(() => addUnits(repo, ["U1", "U2"]), /unit\/U2 already exists/);
    assert.ok(!existsSync(worktreePath(repo, "U1")));
    assert.throws(() => addUnits(repo, ["../x"]), UnitWorktreeError);
  });

  it("from inside a worktree, puts the new one under the main checkout, from that worktree's HEAD", () => {
    const [u1] = add(repo, "U1");
    commit(u1, "b.txt", "b\n");
    const [u2] = add(u1, "U2");
    assert.equal(u2, join(repo, "tmp", "worktrees", "U2"));
    assert.equal(git(u2, "rev-parse", "HEAD"), git(u1, "rev-parse", "HEAD"));
  });

  it("keys each run checkout's units by its folder, so two runs and the main checkout can all have a U1", () => {
    const a = join(repo, "run-a");
    const b = join(repo, "run-b");
    git(repo, "worktree", "add", "--quiet", "-b", "run/a", a);
    git(repo, "worktree", "add", "--quiet", "-b", "run/b", b);
    const [ua] = add(a, "U1");
    const [ub] = add(b, "U1");
    const [um] = add(repo, "U1");
    assert.deepEqual([ua, ub, um], ["run-a.U1", "run-b.U1", "U1"].map((key) => join(repo, "tmp", "worktrees", key)));
    assert.equal(git(ua, "rev-parse", "--abbrev-ref", "HEAD"), "unit/run-a.U1");
    const [ua2] = add(ua, "U2");
    assert.equal(ua2, join(repo, "tmp", "worktrees", "run-a.U2"), "a unit made from a run's unit keeps the run's key");
  });

  it("records the checkout a unit belongs to and the heavy lock it shares", () => {
    const run = join(repo, "run");
    git(repo, "worktree", "add", "--quiet", "-b", "run/x", run);
    const [u1] = add(run, "U1");
    const [u2] = add(u1, "U2");
    const record = { owner: run, lock: join(repo, ".git", "worktrees", "run", "heavy.lock") };
    assert.deepEqual(unitOwner(u1), record);
    assert.deepEqual(unitOwner(u2), record);
    assert.deepEqual(unitOwner(add(repo, "U3")[0]), { owner: repo, lock: join(repo, ".git", "heavy.lock") });
  });

  it("writes the commit each worktree forked from to tmp/state/unit-fork.json, over the copied one", () => {
    const [u1] = add(repo, "U1");
    const fork = git(repo, "rev-parse", "HEAD");
    assert.equal(readFileSync(join(u1, "tmp", "state", "unit-fork.json"), "utf8"), `{"head":"${fork}"}\n`);
    commit(u1, "b.txt", "b\n");
    const [u2] = add(u1, "U2");
    assert.deepEqual(JSON.parse(readFileSync(join(u2, "tmp", "state", "unit-fork.json"), "utf8")), { head: git(u1, "rev-parse", "HEAD") });
  });
});

describe("unit-worktree merge", () => {
  beforeEach(makeRepo);
  afterEach(dropRepo);

  it("cherry-picks pending commits in the order given, and none twice", () => {
    const [u1, u2] = add(repo, "U1", "U2");
    commit(u1, "b.txt", "b\n");
    commit(u1, "c.txt", "c\n");
    commit(u2, "d.txt", "d\n");
    const result = mergeUnits(repo, ["U2", "U1"]);
    assert.deepEqual(result, { ok: true, picked: [{ id: "U2", commits: 1 }, { id: "U1", commits: 2 }] });
    assert.deepEqual(git(repo, "log", "--format=%s", "-3").split("\n"), ["edit c.txt", "edit b.txt", "edit d.txt"]);
    assert.deepEqual(mergeUnits(repo, ["U1", "U2"]), { ok: true, picked: [{ id: "U1", commits: 0 }, { id: "U2", commits: 0 }] });
  });

  it("stops at the first conflict, names the files, and leaves the cherry-pick in progress", () => {
    const [u1, u2] = add(repo, "U1", "U2");
    commit(u1, "a.txt", "from U1\n");
    commit(u2, "a.txt", "from U2\n");
    const result = mergeUnits(repo, ["U1", "U2"]);
    assert.equal(result.ok, false);
    assert.ok(!result.ok);
    assert.equal(result.id, "U2");
    assert.deepEqual(result.picked, [{ id: "U1", commits: 1 }]);
    assert.deepEqual(result.files, [join(repo, "a.txt")]);
    assert.ok(existsSync(join(repo, ".git", "CHERRY_PICK_HEAD")));
  });

  it("refuses a missing branch", () => {
    assert.throws(() => mergeUnits(repo, ["U9"]), /no branch unit\/U9/);
  });

  it("refuses, before picking any, a pending commit that touches a generated file, naming the commit and file", () => {
    const [u1, u2] = add(repo, "U1", "U2");
    commit(u1, "b.txt", "b\n");
    commit(u2, "src/tables.generated.ts", "export const T = [];\n");
    const sha = git(u2, "rev-parse", "HEAD").slice(0, 12);
    const head = git(repo, "rev-parse", "HEAD");
    assert.throws(
      () => mergeUnits(repo, ["U1", "U2"]),
      (error: Error) => error instanceof UnitWorktreeError && error.message.includes(`unit/U2 ${sha} src/tables.generated.ts`),
    );
    assert.equal(git(repo, "rev-parse", "HEAD"), head);
  });
});

describe("unit-worktree merge --generate", () => {
  beforeEach(makeRepo);
  afterEach(dropRepo);

  /** A runner that records the scripts it ran and lets `writes` change the checkout per script. */
  function fakeRunner(writes: Record<string, (checkout: string) => void>, fail?: string): { run: GeneratorRunner; ran: string[] } {
    const ran: string[] = [];
    const run: GeneratorRunner = (checkout, generator) => {
      ran.push(generator.script);
      writes[generator.script]?.(checkout);
      return generator.script === fail ? { status: 3, output: "boom\n" } : { status: 0, output: "" };
    };
    return { run, ran };
  }

  const message = (rev: string) => git(repo, "log", "-1", "--format=%B", rev);

  it("commits only a generator that wrote, each alone with the plan, its command and the trailer; skips generate:word", () => {
    const [u1] = add(repo, "U1");
    commit(u1, "b.txt", "b\n");
    const before = git(repo, "rev-parse", "HEAD");
    mergeUnits(repo, ["U1"]);
    const picked = git(repo, "rev-list", `${before}..HEAD`).split("\n");
    write(join(repo, "stray.txt"), "was here before\n");
    const { run, ran } = fakeRunner({
      "grammar-rows": (checkout) => write(join(checkout, "a.txt"), "rendered\n"),
      "page-readers": (checkout) => {
        write(join(checkout, "docs", "new.md"), "new\n");
        write(join(checkout, "tmp", "logs", "x.log"), "log\n");
      },
    });
    const steps = runGenerators(repo, "plan-x", "Co-Authored-By: A <a@example.com>", picked, run);
    assert.deepEqual(ran, ["grammar-rows", "unassigned-rows", "page-readers", "cheat-sheet-blocks", "realizer-tables"]);
    assert.deepEqual(
      steps.map((step) => [step.script, step.result]),
      [
        ["generate:word", "skipped"],
        ["grammar-rows", "committed"],
        ["unassigned-rows", "nothing"],
        ["page-readers", "committed"],
        ["cheat-sheet-blocks", "nothing"],
        ["realizer-tables", "nothing"],
      ],
    );
    assert.equal(message("HEAD"), "plan-x: npm run page-readers -- --write [skip-cd]\n\nCo-Authored-By: A <a@example.com>");
    assert.equal(message("HEAD~1"), "plan-x: npm run grammar-rows -- --render --write [skip-cd]\n\nCo-Authored-By: A <a@example.com>");
    assert.equal(git(repo, "rev-parse", "HEAD~2"), picked[0]);
    assert.equal(git(repo, "show", "--name-only", "--format=", "HEAD"), "docs/new.md");
    assert.equal(git(repo, "show", "--name-only", "--format=", "HEAD~1"), "a.txt");
    assert.equal(git(repo, "status", "--porcelain"), "?? stray.txt", "an untracked file from before stays out");
  });

  it("runs generate:word when a picked commit touches word.peggy, and stops at a failing generator, leaving its writes", () => {
    const [u1] = add(repo, "U1");
    commit(u1, "src/parse/word.peggy", "start = 'x'\n");
    const before = git(repo, "rev-parse", "HEAD");
    mergeUnits(repo, ["U1"]);
    const picked = git(repo, "rev-list", `${before}..HEAD`).split("\n");
    const { run, ran } = fakeRunner(
      {
        "generate:word": (checkout) => write(join(checkout, "src", "generated", "word-parser.js"), "parser\n"),
        "unassigned-rows": (checkout) => write(join(checkout, "a.txt"), "half\n"),
      },
      "unassigned-rows",
    );
    const steps = runGenerators(repo, "plan-y", undefined, picked, run);
    assert.deepEqual(ran, ["generate:word", "grammar-rows", "unassigned-rows"]);
    assert.deepEqual(steps.at(-1), { script: "unassigned-rows", result: "failed", status: 3, output: "boom\n" });
    assert.equal(message("HEAD"), "plan-y: npm run generate:word [skip-cd]");
    assert.equal(git(repo, "show", "--name-only", "--format=", "HEAD"), "src/generated/word-parser.js");
    assert.equal(git(repo, "status", "--porcelain"), "M a.txt");
  });

  it("names each generator's command as run", () => {
    assert.deepEqual(POST_MERGE_GENERATORS.map(generatorCommand), [
      "npm run generate:word",
      "npm run grammar-rows -- --render --write",
      "npm run unassigned-rows -- --write",
      "npm run page-readers -- --write",
      "npm run cheat-sheet-blocks -- --write",
      "npm run realizer-tables -- --write",
    ]);
  });
});

describe("unit-worktree parseArgs", () => {
  it("takes --generate and --trailer values out of the IDs", () => {
    assert.deepEqual(parseArgs("merge", ["U1", "--generate", "plan", "U2", "--trailer", "T: x"]), {
      ids: ["U1", "U2"],
      force: false,
      generate: "plan",
      trailer: "T: x",
    });
    assert.deepEqual(parseArgs("remove", ["--force", "U1"]), { ids: ["U1"], force: true });
  });
  it("is a usage error for a flag with no value, or one off merge", () => {
    assert.equal(parseArgs("merge", ["U1", "--generate"]), "--generate needs a value");
    assert.equal(parseArgs("merge", ["U1", "--generate", "--trailer", "x"]), "--generate needs a value");
    assert.equal(parseArgs("merge", ["U1", "--trailer", "x"]), "--trailer goes with --generate <plan>");
    assert.equal(parseArgs("add", ["U1", "--generate", "p"]), "--generate and --trailer go with merge");
  });
});

describe("unit-worktree remove", () => {
  beforeEach(makeRepo);
  afterEach(dropRepo);

  it("refuses a branch with unmerged commits unless forced; removes the worktree and branch", () => {
    const [u1] = add(repo, "U1");
    commit(u1, "b.txt", "b\n");
    assert.throws(() => removeUnits(repo, ["U1"]), /1 commit\(s\) not on the current branch/);
    assert.ok(existsSync(u1));
    assert.deepEqual(removeUnits(repo, ["U1"], true), [u1]);
    assert.ok(!existsSync(u1));
    assert.equal(git(repo, "branch", "--list", "unit/U1"), "");
    assert.ok(existsSync(join(repo, "node_modules", "pkg")), "the linked node_modules survives");
  });

  it("removes without --force once the commits are merged", () => {
    const [u1] = add(repo, "U1");
    commit(u1, "b.txt", "b\n");
    mergeUnits(repo, ["U1"]);
    assert.deepEqual(pendingCommits(repo, "U1"), []);
    removeUnits(repo, ["U1"]);
    assert.ok(!existsSync(u1));
  });

  it("refuses to remove the worktree it runs from", () => {
    const [u1] = add(repo, "U1");
    assert.throws(() => removeUnits(u1, ["U1"], true), /another checkout/);
  });
});

describe("unit-worktree list", () => {
  beforeEach(makeRepo);
  afterEach(dropRepo);

  it("shows each unit's branch, commits ahead, and changed files", () => {
    const [u1] = add(repo, "U1", "U2");
    commit(u1, "b.txt", "b\n");
    write(join(u1, "a.txt"), "uncommitted\n");
    assert.deepEqual(
      listUnits(repo).map(({ id, branch, ahead, changedFiles, path }) => [id, branch, ahead, changedFiles, path]),
      [
        ["U1", "unit/U1", 1, 2, u1],
        ["U2", "unit/U2", 0, 0, worktreePath(repo, "U2")],
      ],
    );
  });

  it("lists only this checkout's run, by plain ID; merge and remove take the plain ID too", () => {
    const run = join(repo, "run");
    git(repo, "worktree", "add", "--quiet", "-b", "run/x", run);
    const [ur] = add(run, "U1");
    add(repo, "U9");
    commit(ur, "b.txt", "b\n");
    assert.deepEqual(
      listUnits(run).map(({ id, branch, ahead }) => [id, branch, ahead]),
      [["U1", "unit/run.U1", 1]],
    );
    assert.deepEqual(
      listUnits(repo).map(({ id }) => id),
      ["U9"],
    );
    assert.deepEqual(mergeUnits(run, ["U1"]), { ok: true, picked: [{ id: "U1", commits: 1 }] });
    assert.deepEqual(pendingCommits(run, "U1"), []);
    assert.deepEqual(removeUnits(run, ["U1"]), [ur]);
    assert.equal(git(repo, "branch", "--list", "unit/run.U1"), "");
  });
});

describe("unit-worktree path", () => {
  beforeEach(makeRepo);
  afterEach(dropRepo);

  it("in the main checkout, gives the path add will make, before add, and the same path after", () => {
    const [p1, p2] = unitPaths(repo, ["U1", "U2"]);
    assert.deepEqual([p1, p2], ["U1", "U2"].map((id) => join(repo, "tmp", "worktrees", id)));
    assert.ok(!existsSync(p1!), "no worktree needed");
    assert.deepEqual(add(repo, "U1"), [p1]);
    assert.deepEqual(unitPaths(repo, ["U1"]), [p1]);
    assert.throws(() => unitPaths(repo, ["../x"]), UnitWorktreeError);
  });

  it("in a run checkout and its units, gives the main checkout's path keyed by the run", () => {
    const run = join(repo, "run");
    git(repo, "worktree", "add", "--quiet", "-b", "run/x", run);
    const [expected] = unitPaths(run, ["U1"]);
    assert.equal(expected, join(repo, "tmp", "worktrees", "run.U1"));
    const [u1] = add(run, "U1");
    assert.equal(u1, expected);
    assert.deepEqual(unitPaths(u1, ["U2"]), [join(repo, "tmp", "worktrees", "run.U2")]);
  });
});

describe("unit-worktree CLI", () => {
  beforeEach(makeRepo);
  afterEach(dropRepo);

  it("prints absolute paths and exits non-zero on a refusal", () => {
    const run = (...args: string[]) => spawnSync(TSX, [SCRIPT, ...args], { cwd: repo, encoding: "utf8" });
    const path = run("path", "U1", "U2");
    assert.equal(path.status, 0, path.stderr);
    assert.equal(path.stdout, ["U1", "U2"].map((id) => join(repo, "tmp", "worktrees", id) + "\n").join(""));
    const add = run("add", "U1");
    assert.equal(add.status, 0, add.stderr);
    assert.equal(add.stdout.trim(), join(repo, "tmp", "worktrees", "U1"));
    assert.match(add.stderr, /^warning: baseline has no head: run verify -- --baseline --reuse first$/m);
    const list = run("list");
    assert.match(list.stdout, /^U1\tunit\/U1\t0 ahead\t0 files\t\//m);
    commit(join(repo, "tmp", "worktrees", "U1"), "b.txt", "b\n");
    const refused = run("remove", "U1");
    assert.equal(refused.status, 1);
    assert.match(refused.stderr, /not on the current branch/);
    assert.equal(run("remove", "--force", "U1").status, 0);
    assert.equal(run("bogus").status, 2);
    const noPlan = run("merge", "U1", "--generate");
    assert.equal(noPlan.status, 2);
    assert.match(noPlan.stderr, /--generate needs a value/);
  });

  it("warns at add when the engine-diff record is from another tree, and goes on", () => {
    const run = (...args: string[]) => spawnSync(TSX, [SCRIPT, ...args], { cwd: repo, encoding: "utf8" });
    write(join(repo, "tmp", "state", "engine-diff.json"), JSON.stringify({ head: "b".repeat(40) }));
    const add = run("add", "U1");
    assert.equal(add.status, 0, add.stderr);
    assert.match(add.stderr, new RegExp(`^unit-worktree: the engine-diff record ran on ${"b".repeat(12)}, not HEAD `, "m"));
  });
});

describe("engineDiffWarning", () => {
  const head = "a".repeat(40);
  const tail = `not HEAD ${"a".repeat(12)}; workers would diff against it. Run npm run engine-diff -- --save --reuse before add.`;
  it("is quiet with no record, or a record from HEAD", () => {
    assert.equal(engineDiffWarning(null, head), null);
    assert.equal(engineDiffWarning(JSON.stringify({ head }), head), null);
  });
  it("names the record's commit when it is another one", () => {
    assert.equal(engineDiffWarning(JSON.stringify({ head: "b".repeat(40) }), head), `unit-worktree: the engine-diff record ran on ${"b".repeat(12)}, ${tail}`);
  });
  it("says an unrecorded tree for a record with no head or unparsable JSON", () => {
    const none = `unit-worktree: the engine-diff record ran on an unrecorded tree, ${tail}`;
    assert.equal(engineDiffWarning(JSON.stringify({ rows: [] }), head), none);
    assert.equal(engineDiffWarning("{not json", head), none);
    assert.equal(engineDiffWarning("null", head), none);
  });
});

describe("baselineWarning", () => {
  const head = "a".repeat(40);
  it("is quiet when the baseline was saved at HEAD", () => {
    assert.equal(baselineWarning(JSON.stringify({ head, keys: [] }), head), null);
  });
  it("names both commits when the baseline is from another one", () => {
    assert.equal(baselineWarning(JSON.stringify({ head: "b".repeat(40) }), head), `baseline from ${"b".repeat(12)}, HEAD is ${"a".repeat(12)}`);
  });
  it("says there is no head for a missing file, a missing field, or unparsable JSON", () => {
    const none = "baseline has no head: run verify -- --baseline --reuse first";
    assert.equal(baselineWarning(null, head), none);
    assert.equal(baselineWarning(JSON.stringify({ saved: "x", keys: [] }), head), none);
    assert.equal(baselineWarning("{not json", head), none);
    assert.equal(baselineWarning("null", head), none);
  });
});
