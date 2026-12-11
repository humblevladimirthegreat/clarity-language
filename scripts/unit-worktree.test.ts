// Runs unit-worktree against a throwaway repository in the OS temp directory, never against this
// repo's own worktrees: each test gets a fresh copy of one fixture made with `git init` (makeRepo).
// The CLI tests call main() in-process, except the ones that run the script itself through tsx.
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import {
  cpSync,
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
import { after, afterEach, beforeEach, describe, it, mock } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { format } from "node:util";

import { CliRefusal } from "../src/define-cli.mjs";
import { unitOwner } from "./lib/heavy-lock.mjs";
import { configureDrivers, TEST_ATTRIBUTES } from "./merge-drivers/test-repo.ts";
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

let fixture = "";

/** The repository each test starts from, made once on first use; makeRepo copies it, which costs far less than its git calls. */
function makeFixture(): string {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "unit-worktree-fixture-")));
  git(dir, "init", "--quiet", "-b", "main");
  git(dir, "config", "user.name", "test");
  git(dir, "config", "user.email", "test@example.com");
  git(dir, "config", "commit.gpgsign", "false");
  // No `git maintenance run --auto` after a commit or merge: its lock file in `.git/objects` can outlive the
  // command, so a copy (makeRepo) or a removal (dropRepo) that runs at once fails with ENOENT. Copies keep the setting.
  git(dir, "config", "maintenance.auto", "false");
  commit(dir, ".gitignore", "node_modules\n.venv\ntmp/\n");
  commit(dir, "a.txt", "one\n");
  mkdirSync(join(dir, "node_modules", "pkg"), { recursive: true });
  write(join(dir, "tmp", "cache", "eslint"), "cache");
  write(join(dir, "tmp", "state", "verify-baseline.json"), "{}");
  write(join(dir, "tmp", "state", "other.json"), "{}");
  write(join(dir, "tmp", "state", "full-runs.jsonl"), "");
  write(join(dir, "tmp", "state", "full-runs", "x.json"), "{}");
  return dir;
}

after(() => {
  if (fixture) rmSync(fixture, { recursive: true, force: true });
});

// Registered inside each describe that needs the repo, never at the top level: `npm test` runs a shard's
// files in one process (--test-isolation=none), where a top-level hook runs around every test of every file.
// The copy is a repository of its own: the fixture has no worktrees, so its `.git` holds no absolute path.
function makeRepo(): void {
  fixture ||= makeFixture();
  repo = realpathSync(mkdtempSync(join(tmpdir(), "unit-worktree-")));
  cpSync(fixture, repo, { recursive: true });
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
    assert.ok(!existsSync(join(path, "tmp", "state", "verify-baseline.json")), "a unit reads the baseline from its parent");
    assert.ok(existsSync(join(path, "tmp", "state", "other.json")));
    assert.ok(!existsSync(join(path, "tmp", "state", "full-runs.jsonl")), "only .json files");
    assert.ok(!existsSync(join(path, "tmp", "state", "full-runs")), "only top-level files");
    assert.ok(statSync(join(path, "tmp", "scratch")).isDirectory(), "an empty tmp/scratch/ for probes");
  });

  it("seeds from the checkout it runs in, linking the real package directories", () => {
    const run = join(repo, "run");
    git(repo, "worktree", "add", "--quiet", "-b", "run/x", run);
    symlinkSync(join(repo, "node_modules"), join(run, "node_modules"), "dir");
    write(join(run, "tmp", "state", "verify-baseline.json"), '{"run":true}');
    write(join(run, "tmp", "state", "engine-diff.json"), '{"run":true}');
    write(join(run, "tmp", "state", "other.json"), '{"run":true}');
    write(join(run, "tmp", "cache", "eslint"), "run cache");
    const [path] = add(run, "U1");
    assert.equal(path, join(repo, "tmp", "worktrees", "run.U1"), "under the main checkout, keyed by the run's folder");
    assert.equal(readFileSync(join(path, "tmp", "state", "other.json"), "utf8"), '{"run":true}');
    assert.ok(!existsSync(join(path, "tmp", "state", "verify-baseline.json")), "a unit reads the baseline from its parent");
    assert.ok(!existsSync(join(path, "tmp", "state", "engine-diff.json")), "and the engine-diff record");
    assert.equal(readFileSync(join(path, "tmp", "cache", "eslint"), "utf8"), "run cache");
    assert.equal(readlinkSync(join(path, "node_modules")), join(repo, "node_modules"));
  });

  it("links a run checkout's own node_modules directory, not the main checkout's", () => {
    const run = join(repo, "run");
    git(repo, "worktree", "add", "--quiet", "-b", "run/x", run);
    // The run checkout has packages of its own (what the runner's `npm ci` leaves), not a link to the main checkout's.
    write(join(run, "node_modules", "only-in-run", "index.js"), "run");
    const [path] = add(run, "U1");
    assert.equal(readlinkSync(join(path, "node_modules")), realpathSync(join(run, "node_modules")));
    assert.ok(existsSync(join(path, "node_modules", "only-in-run", "index.js")), "the run's own package shows");
    assert.ok(!existsSync(join(path, "node_modules", "pkg")), "the main checkout's package does not");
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

  it("merges clean two units that each add a sidebar item to one unit and a lexicon row, through the merge drivers", () => {
    const header = "emoji,concrete,root,kind,shape,size,onset,abstract,mnemonic,english_by_pos,english_aliases,core";
    const lexicon = (...roots: string[]) => [header, ...roots.map((r) => `😀,${r},${r},mind,holds,,g,,,,,`)].join("\n") + "\n";
    const sidebar = (...links: string[]) =>
      `${JSON.stringify({ orientation: [], beginnerUnits: [{ text: "First", items: links.map((l) => ({ text: l, link: `/${l}` })) }], intermediateUnits: [], advancedUnits: [], claritishLessons: [], recipePages: [] }, null, 2)}\n`;
    const [csv, json] = ["data/lexicon-published.csv", "docs/grammar/.vitepress/lib/reading-order.json"];
    configureDrivers(repo);
    commit(repo, ".gitattributes", TEST_ATTRIBUTES);
    commit(repo, csv, lexicon("agebe", "ugoma"));
    commit(repo, json, sidebar("phonology", "words"));
    const [u1, u2] = add(repo, "U1", "U2");
    commit(u1, csv, lexicon("agebe", "ugoma", "dede"));
    commit(u1, json, sidebar("phonology", "words", "u1page"));
    commit(u2, csv, lexicon("agebe", "ugoma", "fafe"));
    commit(u2, json, sidebar("phonology", "words", "u2page"));
    assert.deepEqual(mergeUnits(repo, ["U1", "U2"]), { ok: true, picked: [{ id: "U1", commits: 2 }, { id: "U2", commits: 2 }] });
    assert.equal(readFileSync(join(repo, csv), "utf8"), lexicon("agebe", "ugoma", "dede", "fafe"));
    assert.equal(readFileSync(join(repo, json), "utf8"), sidebar("phonology", "words", "u1page", "u2page"));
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

  it("commits only a generator that wrote, each alone with the plan, its command and the trailer; skips generate:word and english-helper-wordnet", () => {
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
    assert.deepEqual(ran, ["grammar-sets", "grammar-rows", "unassigned-rows", "page-readers", "cheat-sheet-blocks", "realizer-tables"]);
    assert.deepEqual(
      steps.map((step) => [step.script, step.result]),
      [
        ["generate:word", "skipped"],
        ["grammar-sets", "nothing"],
        ["grammar-rows", "committed"],
        ["unassigned-rows", "nothing"],
        ["page-readers", "committed"],
        ["cheat-sheet-blocks", "nothing"],
        ["realizer-tables", "nothing"],
        ["english-helper-wordnet", "skipped"],
      ],
    );
    assert.equal(message("HEAD"), "plan-x: npm run page-readers -- --write\n\nCo-Authored-By: A <a@example.com>");
    assert.equal(message("HEAD~1"), "plan-x: npm run grammar-rows -- --render --write\n\nCo-Authored-By: A <a@example.com>");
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
    assert.deepEqual(ran, ["generate:word", "grammar-sets", "grammar-rows", "unassigned-rows"]);
    assert.deepEqual(steps.at(-1), { script: "unassigned-rows", result: "failed", status: 3, output: "boom\n" });
    assert.equal(message("HEAD"), "plan-y: npm run generate:word");
    assert.equal(git(repo, "show", "--name-only", "--format=", "HEAD"), "src/generated/word-parser.js");
    assert.equal(git(repo, "status", "--porcelain"), "M a.txt");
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

  it("runs english-helper-wordnet when a picked commit touches a lexicon file it reads", () => {
    const [u1] = add(repo, "U1");
    commit(u1, "data/lexicon-overlays.csv", "root,gloss\n");
    const before = git(repo, "rev-parse", "HEAD");
    mergeUnits(repo, ["U1"]);
    const picked = git(repo, "rev-list", `${before}..HEAD`).split("\n");
    const { run, ran } = fakeRunner({
      "english-helper-wordnet": (checkout) => write(join(checkout, "src", "generated", "english-wordnet.json"), "{}\n"),
    });
    const steps = runGenerators(repo, "plan-z", undefined, picked, run);
    assert.equal(ran.at(-1), "english-helper-wordnet");
    assert.deepEqual(steps.at(-1), { script: "english-helper-wordnet", result: "committed", sha: git(repo, "rev-parse", "--short", "HEAD") });
    assert.equal(git(repo, "show", "--name-only", "--format=", "HEAD"), "src/generated/english-wordnet.json");
  });

  it("names the commit by the plan's file name", () => {
    const [u1] = add(repo, "U1");
    commit(u1, "b.txt", "b\n");
    const before = git(repo, "rev-parse", "HEAD");
    mergeUnits(repo, ["U1"]);
    const picked = git(repo, "rev-list", `${before}..HEAD`).split("\n");
    const { run } = fakeRunner({
      "page-readers": (checkout) => {
        write(join(checkout, "a.txt"), "read by\n");
      },
    });
    runGenerators(repo, "docs/plans/active/x.md", undefined, picked, run);
    assert.equal(message("HEAD"), "x.md: npm run page-readers -- --write");
    assert.equal(git(repo, "show", "--name-only", "--format=", "HEAD"), "a.txt");
    assert.equal(git(repo, "status", "--porcelain"), "");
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
  it("refuses a flag with no value, one off merge, a bad or missing ID, and no command", () => {
    for (const argv of [
      ["merge", "U1", "--generate"],
      ["merge", "U1", "--generate", "--trailer", "x"],
      ["merge", "U1", "--generate", " "],
      ["add", "U1", "--generate", "p"],
      ["remove", "--trailer", "x", "U1"],
      ["path", "../x"],
      ["add"],
      ["list", "U1"],
      ["bogus"],
      [],
    ]) {
      assert.throws(() => read(...argv), CliRefusal, argv.join(" "));
    }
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

  /** Runs the script itself, as `npm run unit-worktree` does. */
  const script = (...args: string[]) => spawnSync(process.execPath, ["--import", TSX_LOADER, SCRIPT, ...args], { cwd: repo, encoding: "utf8" });

  /**
   * main() in-process, with what it prints. Only for commands that take no lock: `add` re-runs the
   * process under flock. main() reaches no await before it returns for these, so the console is
   * mocked only while it runs. A help or a refusal ends the run through the io's exit, which throws here.
   */
  async function cli(...argv: string[]): Promise<{ status: number; stdout: string; stderr: string }> {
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
      status = main(argv, repo, io).catch((thrown: unknown) => {
        if (thrown !== ended) throw thrown;
        return ended.code;
      });
    } finally {
      log.mock.restore();
      error.mock.restore();
    }
    return { status: await status, stdout: stdout.join(""), stderr: stderr.join("") };
  }

  it("runs as a script: add prints the absolute path and no warning, even with a baseline and an engine-diff record from another tree; a refusal exits 1", () => {
    write(join(repo, "tmp", "state", "engine-diff.json"), JSON.stringify({ head: "b".repeat(40) }));
    const add = script("add", "U1");
    assert.equal(add.status, 0, add.stderr);
    assert.equal(add.stdout, join(repo, "tmp", "worktrees", "U1") + "\n");
    assert.equal(add.stderr, "");
    commit(join(repo, "tmp", "worktrees", "U1"), "b.txt", "b\n");
    const refused = script("remove", "U1");
    assert.equal(refused.status, 1);
    assert.match(refused.stderr, /not on the current branch/);
  });

  it("runs as a script: add makes the worktree at once while a heavy run holds the checkout lock", { skip: HAS_FLOCK ? false : "no flock on this system" }, async () => {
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

  it("prints absolute paths and list rows, and exits non-zero on a refusal or a usage error", async () => {
    const path = await cli("path", "U1", "U2");
    assert.equal(path.status, 0, path.stderr);
    assert.equal(path.stdout, ["U1", "U2"].map((id) => join(repo, "tmp", "worktrees", id) + "\n").join(""));
    const [u1] = add(repo, "U1");
    const list = await cli("list");
    assert.match(list.stdout, /^U1\tunit\/U1\t0 ahead\t0 files\t\//m);
    commit(u1, "b.txt", "b\n");
    const refused = await cli("remove", "U1");
    assert.equal(refused.status, 1);
    assert.match(refused.stderr, /not on the current branch/);
    const removed = await cli("remove", "--force", "U1");
    assert.equal(removed.status, 0, removed.stderr);
    assert.equal(removed.stdout, `removed ${u1}\n`);
    assert.equal((await cli("bogus")).status, 2);
    const noPlan = await cli("merge", "U1", "--generate");
    assert.equal(noPlan.status, 2);
    assert.match(noPlan.stderr, /--generate needs a value/);
    const trailerAlone = await cli("merge", "U1", "--trailer", "T: x");
    assert.equal(trailerAlone.status, 2);
    assert.match(trailerAlone.stderr, /--trailer goes with --generate/);
  });

  it("prints the help to stdout and exits 0 for --help or -h, listing the commands, and each command's own", async () => {
    const help = await cli("--help");
    assert.equal(help.status, 0, help.stderr);
    assert.equal(help.stderr, "");
    assert.ok(help.stdout.includes("--help"));
    for (const word of ["add", "merge", "remove", "list", "path"]) assert.match(help.stdout, new RegExp(`^  ${word}\\b`, "m"), word);
    const merge = await cli("merge", "U1", "-h");
    assert.equal(merge.status, 0, merge.stderr);
    for (const word of ["--generate", "--trailer", "<ID>"]) assert.ok(merge.stdout.includes(word), word);
  });
});
