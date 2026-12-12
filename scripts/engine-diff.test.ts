import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import { type ChildProcess, spawn, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { loadDefaultTables } from "../src/parse/index.js";
import { project } from "../src/realize/meaning.js";
import { readTurn } from "../src/round-trip/corpus.js";
import { commitsSince, gitTreeState, runEngines, substituteLetter } from "./engine-diff.js";
import { gitCalls, gitFail, mockGit } from "./lib/git-mock.ts";
import { git as gitRun } from "./lib/git-run.ts";
import {
  compact,
  dealShares,
  diffRecords,
  differenceClass,
  fromSaved,
  inputsKey,
  mergeShares,
  parseJobs,
  parseOnly,
  parseValue,
  planOnly,
  realizeValue,
  recordProvenance,
  reusable,
  sentenceKey,
  substitutions,
  summarize,
  textValue,
  toSaved,
  unitRecordPath,
  type EngineRecords,
} from "./lib/engine-diff-record.js";
import { harnessRunLine, recordUnitOwner } from "./lib/heavy-lock.mjs";

const records = (kind: "parse" | "read", entries: Record<string, string>): EngineRecords => ({ [kind]: new Map(Object.entries(entries)) });

describe("engine-diff records", () => {
  it("keeps short values and hashes long ones", () => {
    assert.equal(compact("z-dog"), "z-dog");
    const long = "x".repeat(41);
    assert.match(compact(long), /^#[0-9a-f]{12}$/);
    assert.equal(compact(long), compact(long));
    assert.equal(parseValue({ gloss: "z-dog" }), "accept z-dog");
    assert.equal(parseValue({ rejection: "sentenceEndMark" }), "reject sentenceEndMark");
    assert.equal(textValue({ error: "boom" }), "error boom");
    assert.equal(realizeValue({ ageben: "zazon velam.", gloss: "z-Azon | v-run" }), "realized zazon velam. = z-Azon | v-run");
    assert.match(realizeValue({ ageben: "zazon velam.", gloss: long }), /^realized zazon velam\. = #[0-9a-f]{12}$/);
    assert.equal(realizeValue({ gap: { kind: "noRule", key: "frame:ask" } }), "gap noRule frame:ask");
    assert.equal(realizeValue({ error: "boom" }), "error boom");
  });

  it("classes each difference by kind", () => {
    assert.equal(differenceClass("parse", "accept a", "reject b"), "parse: accept to reject");
    assert.equal(differenceClass("sub", "reject a", "reject b"), "sub: rejection changed");
    assert.equal(differenceClass("parse", "accept a", "accept b"), "parse: gloss changed");
    assert.equal(differenceClass("read", "a", "error b"), "read: output to error");
    assert.equal(differenceClass("solve", "a", "b"), "solve: output changed");
    assert.equal(differenceClass("read", undefined, "b"), "read: added");
    assert.equal(differenceClass("read", "a", undefined), "read: removed");
    assert.equal(differenceClass("realize", "realized a. = x", "gap noRule k"), "realize: realized to gap");
    assert.equal(differenceClass("realize", "gap noRule k", "gap noSpell k"), "realize: gap changed");
    assert.equal(differenceClass("realize", "realized a. = x", "realized b. = x"), "realize: spelling changed");
    assert.equal(differenceClass("realize", "realized a. = x", "realized a. = y"), "realize: gloss changed");
    assert.equal(differenceClass("realize", "realized a. = x", "realized b. = y"), "realize: spelling and gloss changed");
  });

  it("finds no difference between equal runs, and each one between different runs", () => {
    const a = records("parse", { k1: "accept a", k2: "reject x" });
    assert.deepEqual(diffRecords(a, records("parse", { k2: "reject x", k1: "accept a" })), []);
    const b = records("parse", { k1: "reject y", k3: "accept c" });
    const found = diffRecords(a, b, new Map([["k1", "one"]]));
    assert.deepEqual(
      found.map((d) => [d.cls, d.text ?? d.key]),
      [
        ["parse: accept to reject", "one"],
        ["parse: removed", "k2"],
        ["parse: added", "k3"],
      ],
    );
    // Kinds the new run did not make are not compared.
    assert.deepEqual(diffRecords({ ...a, ...records("read", { k1: "r" }) }, a), []);
    const lines = summarize(found, 1);
    assert.equal(lines[0], "3 differences");
    assert.equal(lines.length, 1 + 3 * 2);
  });

  it("round-trips a saved run and keeps the kinds an --only save did not make", () => {
    const first = toSaved({ ...records("parse", { b: "1", a: "2" }), ...records("read", { a: "r" }) });
    const second = toSaved(records("parse", { a: "3" }), first);
    assert.deepEqual(second.kinds, { parse: { a: "3" }, read: { a: "r" } });
    assert.deepEqual(fromSaved(first).parse, new Map([["a", "2"], ["b", "1"]]));
  });

  it("reads --only and refuses an unknown kind", () => {
    assert.deepEqual(parseOnly(undefined), ["parse", "sub", "read", "solve", "realize"]);
    assert.deepEqual(parseOnly("parse,solve"), ["parse", "solve"]);
    assert.throws(() => parseOnly("parse,gloss"), /unknown kind "gloss"/);
  });

  it("deals items round robin and merges the shares back into serial order", () => {
    const items = ["a", "b", "c", "d", "e", "f", "g"];
    assert.deepEqual(dealShares(items, 3), [["a", "d", "g"], ["b", "e"], ["c", "f"]]);
    for (const n of [1, 2, 3, 6, 10]) assert.deepEqual(mergeShares(dealShares(items, n)), items);
    assert.deepEqual(mergeShares(dealShares([], 4)), []);
  });

  it("reads --jobs and refuses anything but a positive whole number", () => {
    assert.equal(parseJobs(undefined, 6), 6);
    assert.equal(parseJobs("1", 6), 1);
    assert.throws(() => parseJobs("0", 6), /positive whole number/);
    assert.throws(() => parseJobs("two", 6), /positive whole number/);
  });

  it("reuses a record only when it ran clean on HEAD, the tree is clean now, and it holds the kinds", () => {
    const kinds = { parse: { a: "1" }, sub: {}, read: {}, solve: {} };
    const record = { version: 1 as const, head: "abc", clean: true, kinds };
    const here = { head: "abc", clean: true };
    assert.equal(reusable(record, here, ["parse", "sub", "read", "solve"]), true);
    assert.equal(reusable(record, { head: "def", clean: true }, ["parse"]), false);
    assert.equal(reusable(record, { head: "abc", clean: false }, ["parse"]), false);
    assert.equal(reusable({ ...record, clean: false }, here, ["parse"]), false);
    assert.equal(reusable({ version: 1, kinds }, here, ["parse"]), false);
    assert.equal(reusable({ ...record, kinds: { parse: {} } }, here, ["parse", "sub"]), false);
    assert.equal(reusable(undefined, here, ["parse"]), false);
  });

  it("reuses a clean record from another commit only when its engine-inputs key matches", () => {
    const kinds = { parse: { a: "1" }, sub: {}, read: {}, solve: {} };
    const record = { version: 1 as const, head: "abc", clean: true, inputs: "k1", kinds };
    assert.equal(reusable(record, { head: "def", clean: true, inputs: "k1" }, ["parse"]), true);
    assert.equal(reusable(record, { head: "def", clean: true, inputs: "k2" }, ["parse"]), false);
    assert.equal(reusable(record, { head: "def", clean: true }, ["parse"]), false);
    assert.equal(reusable(record, { head: "def", clean: false, inputs: "k1" }, ["parse"]), false);
    assert.equal(reusable({ ...record, inputs: undefined }, { head: "def", clean: true, inputs: "k1" }, ["parse"]), false);
    assert.equal(reusable({ version: 1, kinds, inputs: "k1" }, { head: "def", clean: true, inputs: "k1" }, ["parse"]), false);
    assert.equal(planOnly([]), true);
    assert.equal(planOnly(["tmp/scratch/a.mjs", "docs/backlog/b.md"]), true);
    assert.equal(planOnly(["docs/plansx/a.md"]), false);
    assert.equal(planOnly(["TODO.md", ".claude/agents/worker.md", "docs/meta/solver.md"]), true);
    assert.equal(planOnly(["TODO.md.bak"]), false);
    assert.equal(planOnly(["docs/grammar/clause.md"]), false);
  });

  it("names the tree in a saved record only when every kind it holds ran on it", () => {
    const tree = { head: "abc", clean: true };
    const whole = toSaved(records("parse", { a: "1" }), undefined, tree);
    assert.deepEqual([whole.head, whole.clean], ["abc", true]);
    const old = toSaved({ ...records("parse", { a: "1" }), ...records("read", { a: "r" }) });
    assert.equal(toSaved(records("parse", { a: "2" }), old, tree).head, undefined);
    const same = toSaved({ ...records("parse", { a: "1" }), ...records("read", { a: "r" }) }, undefined, tree);
    assert.equal(toSaved(records("parse", { a: "2" }), same, tree).head, "abc");
    assert.equal(toSaved(records("parse", { a: "2" }), same, { head: "abc", clean: false }).head, undefined);
    const keyed = toSaved(records("parse", { a: "1" }), undefined, { head: "abc", clean: true, inputs: "k1" });
    assert.equal(keyed.inputs, "k1");
    assert.equal(toSaved(records("parse", { a: "2" }), { ...keyed, kinds: { ...keyed.kinds, read: {} } }, { head: "def", clean: true, inputs: "k1" }).head, "def");
  });

  it("keys a tree by its entries outside the plan-only folders", () => {
    const tree = (backlog: string, src: string, todo = "o1") => (dir: string): string[] | null =>
      ({
        "": ["040000 tree d1\tdocs", `040000 tree ${src}\tsrc`, "040000 tree t1\ttmp", `100644 blob ${todo}\tTODO.md`],
        "docs/": [`040000 tree ${backlog}\tbacklog`, "040000 tree g1\tgrammar", "040000 tree p1\tplans"],
      })[dir] ?? null;
    const key = inputsKey(tree("b1", "s1"));
    assert.match(key ?? "", /^[0-9a-f]{40}$/);
    assert.equal(inputsKey(tree("b2", "s1")), key, "a backlog change keeps the key");
    assert.equal(inputsKey(tree("b1", "s1", "o2")), key, "a TODO.md change keeps the key");
    assert.notEqual(inputsKey(tree("b1", "s2")), key, "a src change moves it");
    assert.equal(inputsKey(() => null), null);
  });

  it("refuses a stale record inside a unit worktree, and names the record's provenance outside", () => {
    const fork = "1234567890abcdef";
    const stale = recordProvenance({ recordHead: "abcdef1234567890", base: fork, inWorktree: true });
    assert.ok("refuse" in stale);
    assert.equal(
      stale.refuse,
      "engine-diff: the record ran on abcdef12, but this worktree forked from 12345678; it is a stale copy.\n" +
        "Run npm run engine-diff -- --save before your edit (or ask the orchestrator to save on the fork commit).",
    );
    const none = recordProvenance({ recordHead: undefined, base: fork, inWorktree: true });
    assert.ok("refuse" in none && none.refuse.startsWith("engine-diff: the record ran on an unrecorded tree, but this worktree forked from 12345678;"));
    const parent = recordProvenance({ recordHead: "abcdef1234567890", base: fork, inWorktree: true, file: "/run/tmp/state/engine-diff.json" });
    assert.ok("refuse" in parent && parent.refuse.startsWith("engine-diff: the parent checkout's record /run/tmp/state/engine-diff.json ran on abcdef12, but this worktree forked from 12345678;"));
    assert.deepEqual(recordProvenance({ recordHead: fork, base: fork, inWorktree: true }), { line: null });
    const outside = (recordHead: string | undefined, since?: { behind: number; touching: number } | null) =>
      recordProvenance({ recordHead, base: fork, inWorktree: false, since });
    assert.deepEqual(outside("abcdef1234567890", { behind: 5, touching: 2 }), {
      line: "engine-diff: record from abcdef12, 5 commits behind HEAD, 2 touching the grammar pages, src or data",
    });
    assert.deepEqual(outside(fork), { line: "engine-diff: record from 12345678, on HEAD" });
    assert.deepEqual(outside("abcdef1234567890", null), { line: "engine-diff: record from abcdef12, not an ancestor of HEAD" });
    assert.deepEqual(outside(undefined), { line: "engine-diff: record names no commit" });
  });

  it("substitutes each group form at each open position, once per sentence", () => {
    const groups = new Map([["v", ["vela", "vemo"]], ["-", ["al", "el"]]]);
    assert.deepEqual(substitutions(["za", "vela", "el"], [{ at: 1, group: "v" }, { at: 2, group: "-" }], groups), ["za vemo el", "za vela al"]);
  });

  it("throws naming a table form that does not parse, and passes other errors through", () => {
    assert.throws(() => substituteLetter("qqq"), /the table form qqq does not parse/);
    const bug = (): never => {
      throw new TypeError("stub bug");
    };
    assert.throws(() => substituteLetter("vela", bug), (error: unknown) => error instanceof TypeError && error.message === "stub bug");
  });
});

describe("engine-diff git reads", () => {
  it("reads HEAD and counts a tree clean when its tracked changes are all plan-only, renames by both paths", () => {
    const planOnly = mockGit({ "rev-parse HEAD": "abc\n", status: " M docs/backlog/a.md\nR  docs/plans/b.md -> tmp/c.md\n" });
    assert.deepEqual(gitTreeState(planOnly), { head: "abc", clean: true });
    assert.deepEqual(gitCalls(planOnly), ["rev-parse HEAD", "status --porcelain --untracked-files=no"]);
    const renamedOut = mockGit({ "rev-parse HEAD": "abc\n", status: "R  docs/plans/b.md -> src/c.ts\n" });
    assert.deepEqual(gitTreeState(renamedOut), { head: "abc", clean: false });
    const noRepo = mockGit({ "rev-parse": gitFail("not a git repository"), status: gitFail("not a git repository") });
    assert.deepEqual(gitTreeState(noRepo), { head: "", clean: false });
  });

  it("counts the commits since the record, all and those on the engine's inputs; null when it is no ancestor", () => {
    const ahead = mockGit({ "merge-base": "", "rev-list --count rec..HEAD": "5", "rev-list --count rec..HEAD --": "2" });
    assert.deepEqual(commitsSince("rec", ahead), { behind: 5, touching: 2 });
    assert.deepEqual(gitCalls(ahead), ["merge-base --is-ancestor rec HEAD", "rev-list --count rec..HEAD", "rev-list --count rec..HEAD -- docs/grammar src data"]);
    const apart = mockGit({ "merge-base": gitFail("") });
    assert.equal(commitsSince("rec", apart), null);
    assert.deepEqual(gitCalls(apart), ["merge-base --is-ancestor rec HEAD"]);
  });
});

const HERE = dirname(fileURLToPath(import.meta.url));
const HAS_FLOCK = !spawnSync("flock", ["--version"], { stdio: "ignore" }).error;

/** A child's output so far, stdout and stderr, and its exit, waited on by event, never by a set time. */
interface Watched {
  child: ChildProcess;
  out: () => string;
  exited: () => boolean;
  /** Resolves once the output matches `pattern`; rejects when the child exits first. */
  printed: (pattern: RegExp) => Promise<void>;
  done: Promise<{ code: number | null; out: string }>;
}

function watch(child: ChildProcess): Watched {
  let out = "";
  let exited = false;
  const listeners = new Set<() => void>();
  const seen = (d: Buffer) => {
    out += d;
    for (const listener of listeners) listener();
  };
  child.stdout?.on("data", seen);
  child.stderr?.on("data", seen);
  child.stdin?.on("error", () => {});
  const done = new Promise<{ code: number | null; out: string }>((resolve) =>
    child.on("close", (code) => {
      exited = true;
      for (const listener of listeners) listener();
      resolve({ code, out });
    }),
  );
  const printed = (pattern: RegExp) =>
    new Promise<void>((resolve, reject) => {
      const check = () => {
        if (pattern.test(out)) resolve();
        else if (exited) reject(new Error(`exited before printing ${pattern}: ${out}`));
        else return;
        listeners.delete(check);
      };
      listeners.add(check);
      check();
    });
  return { child, out: () => out, exited: () => exited, printed, done };
}

// The suites below wait on child processes (a sharded run's children, spawned scripts and probes), so they run
// side by side: no two share a file or a lock, and each one's tests run in order (`concurrency: false`, which a
// suite would otherwise take from this one).
describe("engine-diff runs and scripts", { concurrency: true }, () => {
  describe("engine-diff run", { concurrency: false }, () => {
    it("records accept with the gloss, reject with the rejection id, and the reading", async () => {
      const ok = "zazozon vehohel el bledohel.";
      const bad = "zazozon vehohel el bledohel?";
      const run = await runEngines(["parse", "read"], [ok, bad]);
      assert.equal(run.records.parse!.get(sentenceKey(ok)), "accept z-Azozon | v-sit | [at | bl-table]");
      assert.equal(run.records.parse!.get(sentenceKey(bad)), "reject sentenceEndMark");
      assert.match(run.records.read!.get(sentenceKey(ok))!, /^#[0-9a-f]{12}$/);
      assert.match(run.records.read!.get(sentenceKey(bad))!, /^error /);
      assert.equal(run.texts.get(sentenceKey(ok)), ok);
    });

    it("records a round-trip text's realized spelling and gloss", async () => {
      const text = "zazozon vehohel el bledohel.";
      const tables = loadDefaultTables();
      const meanings = project(readTurn(text, tables), tables);
      // Both at once: the two child processes of the run with 2 jobs build their engines while this one realizes.
      const runs = await Promise.all([2, 1].map((jobs) => runEngines(["realize"], [], jobs, () => [{ ageben: text, meanings }])));
      for (const run of runs) {
        assert.deepEqual([...run.records.realize!.keys()], [sentenceKey(text)]);
        assert.match(run.records.realize!.get(sentenceKey(text))!, /^realized \S.* = \S/);
        assert.equal(run.texts.get(sentenceKey(text)), text);
      }
    });
  });

  describe("engine-diff --wait", { concurrency: false, skip: HAS_FLOCK ? false : "no flock on this system" }, () => {
    let dir = "";
    const runFile = () => join(dir, "engine-diff-run.json");
    const lock = () => join(dir, "engine-diff.lock");
    const env = () => ({ ...process.env, HARNESS_LOCK_HELD: "", HARNESS_LOCK_DIR: dir, ENGINE_DIFF_RUN_PATH: runFile() });
    const waitRun = () => watch(spawn(process.execPath, ["--import", "tsx", join(HERE, "engine-diff.ts"), "--wait"], { cwd: dirname(HERE), env: env(), stdio: ["ignore", "pipe", "pipe"] }));
    const ended = { args: ["--diff"], started: "2026-01-01T10:00:00.000Z", ended: "2026-01-01T10:01:00.000Z", code: 1, last: "engine-diff: 3 differences" };

    before(() => {
      dir = mkdtempSync(join(tmpdir(), "engine-diff-wait-"));
    });
    after(() => rmSync(dir, { recursive: true, force: true }));

    // The line --wait prints once the lock is free, from the run file it reads (the spawn below shows the wiring:
    // the lock, the run file's path, exit 0), called in process; `harnessRunLine`'s own tests cover no run recorded.
    it("prints the recorded run's exit line when no run holds the lock", () => {
      writeFileSync(runFile(), JSON.stringify(ended));
      assert.equal(harnessRunLine("engine-diff", runFile()), "engine-diff exit 1 (--diff, ended 2026-01-01T10:01:00.000Z): engine-diff: 3 differences");
      rmSync(runFile());
    });

    it("says when the recorded run started and recorded no exit", () => {
      writeFileSync(runFile(), JSON.stringify({ args: ["--save"], started: ended.started }));
      assert.equal(harnessRunLine("engine-diff", runFile()), "engine-diff: the last run (--save) started at 2026-01-01T10:00:00.000Z and recorded no exit");
      rmSync(runFile());
    });

    // The script's one spawn: --wait re-runs it under flock, which a real process holding the lock must block.
    // The timeout only fails a run that never prints the line it waits for; no step waits on a set time.
    it("blocks while a run holds the lock, and prints its exit line once it ends", { timeout: 120_000 }, async () => {
      const holder = watch(spawn("flock", [lock(), "sh", "-c", "echo held; cat >/dev/null"], { stdio: ["pipe", "pipe", "pipe"] }));
      try {
        await holder.printed(/^held$/m);
        const waiting = waitRun();
        await waiting.printed(/^waiting for a running engine-diff on this lock to finish \(.*engine-diff\.lock\)$/m);
        assert.equal(waiting.exited(), false, "--wait returned while a run held the lock");
        writeFileSync(runFile(), JSON.stringify(ended));
        holder.child.stdin?.end();
        const { code, out } = await waiting.done;
        assert.equal(code, 0);
        assert.match(out, /^engine-diff exit 1 \(--diff, ended 2026-01-01T10:01:00\.000Z\): engine-diff: 3 differences$/m);
      } finally {
        holder.child.stdin?.end();
        await holder.done;
        rmSync(runFile(), { force: true });
      }
    });
  });

  // A throwaway repository with a run checkout and a unit made from it, as `unit-worktree add` makes one.
  describe("engine-diff record in a unit worktree", { concurrency: false }, () => {
    let repo = "";
    let run = "";
    let unit = "";
    let fork = "";
    const git = (cwd: string, ...args: string[]): string => {
      const out = gitRun(cwd, ...args);
      assert.ok(out.ok, `git ${args.join(" ")}: ${out.out}`);
      return out.out;
    };
    const recordIn = (root: string) => join(root, "tmp", "state", "engine-diff.json");
    const writeRecordIn = (root: string, head: string) => {
      mkdirSync(dirname(recordIn(root)), { recursive: true });
      writeFileSync(recordIn(root), JSON.stringify({ version: 1, head, clean: true, kinds: { parse: {} } }) + "\n");
    };

    before(() => {
      repo = realpathSync(mkdtempSync(join(tmpdir(), "engine-diff-unit-")));
      git(repo, "init", "--quiet", "-b", "main");
      git(repo, "-c", "user.name=test", "-c", "user.email=test@example.com", "-c", "commit.gpgsign=false", "commit", "--quiet", "--allow-empty", "-m", "init");
      fork = git(repo, "rev-parse", "HEAD");
      run = join(repo, "run-a");
      unit = join(repo, "tmp", "worktrees", "run-a.U1");
      git(repo, "worktree", "add", "--quiet", "-b", "run/a", run);
      git(run, "worktree", "add", "--quiet", "-b", "unit/run-a.U1", unit);
      recordUnitOwner(unit, run);
    });
    after(() => rmSync(repo, { recursive: true, force: true }));

    it("reads the parent's record while the unit has none, the unit's own once it has one, and the own one outside a unit", () => {
      assert.equal(unitRecordPath(unit), recordIn(run), "no record anywhere: the parent's, which a running save will write");
      writeRecordIn(run, fork);
      assert.equal(unitRecordPath(unit), recordIn(run));
      writeRecordIn(unit, fork);
      assert.equal(unitRecordPath(unit), recordIn(unit), "the unit's own record wins");
      assert.equal(unitRecordPath(run), recordIn(run));
      assert.equal(unitRecordPath(repo), recordIn(repo), "outside a unit, the own path even when it is missing");
      rmSync(recordIn(unit));
      rmSync(recordIn(run));
    });

    // The script's root is its own checkout, so the test runs main's record sequence (`unitRecord`, then the
    // heavy lock, then the read) in a probe on the temp unit. The timeout only fails a probe that never prints.
    it("waits for a save holding the parent's lock, then reads the record it wrote", { skip: HAS_FLOCK ? false : "no flock on this system", timeout: 120_000 }, async () => {
      const locks = join(repo, "locks");
      mkdirSync(locks, { recursive: true });
      const lock = join(locks, "heavy.lock");
      const env = { ...process.env, HEAVY_LOCK_PATH: lock, HEAVY_SLOTS_DIR: join(locks, "slots"), HEAVY_LOCK_HELD: "", HEAVY_CHECKOUT_HELD: "" };
      // .mjs: the temp folder has no package.json to make a .js file an ES module, and the probe awaits at the top.
      // Plain JavaScript, so tsx only loads the .ts files it imports, which its cache holds: a new TypeScript file
      // costs an esbuild start of seconds.
      const probe = join(repo, "probe.mjs");
      const url = (path: string) => pathToFileURL(path).href;
      writeFileSync(
        probe,
        [
          `import { existsSync, readFileSync } from "node:fs";`,
          `import { unitRecord } from ${JSON.stringify(url(join(HERE, "lib", "engine-diff-record.ts")))};`,
          `import { holdHeavyLock } from ${JSON.stringify(url(join(HERE, "lib", "heavy-lock.mjs")))};`,
          `const root = process.argv[2];`,
          `const read = (path) => {`,
          `  if (!existsSync(path)) {`,
          "    console.error(`engine-diff: no saved run at ${path}; run --save first`);",
          `    process.exit(2);`,
          `  }`,
          "  console.log(`record ${path}: head ${JSON.parse(readFileSync(path, \"utf8\")).head}`);",
          `};`,
          `const { path, parent } = unitRecord(root);`,
          `if (!parent) read(path);`,
          `await holdHeavyLock(root);`,
          `if (parent) read(path);`,
          ``,
        ].join("\n"),
      );
      const holder = watch(spawn("flock", [lock, "sh", "-c", "echo held; cat >/dev/null"], { stdio: ["pipe", "pipe", "pipe"] }));
      try {
        await holder.printed(/^held$/m);
        const waiting = watch(spawn(process.execPath, ["--import", "tsx", probe, unit], { cwd: dirname(HERE), env, stdio: ["ignore", "pipe", "pipe"] }));
        await waiting.printed(/^waiting for a build or checks on this lock to finish \(.*heavy\.lock\)$/m);
        assert.equal(waiting.exited(), false, "the unit stopped while the parent's save held the lock");
        assert.doesNotMatch(waiting.out(), /no saved run/);
        writeRecordIn(run, fork);
        holder.child.stdin?.end();
        const { code, out } = await waiting.done;
        assert.equal(code, 0, out);
        assert.match(out, new RegExp(`^record ${recordIn(run).replace(/[.]/g, "\\.")}: head ${fork}$`, "m"));
      } finally {
        holder.child.stdin?.end();
        await holder.done;
        rmSync(recordIn(run), { force: true });
      }
    });

    // `--save --reuse` waits before it reads: main's reuse sequence (`unitRecord`, `waitForParentLock` on the
    // checkout's heavy lock, then the read and `reusable`) in a probe on the temp unit, as above.
    it("in --save --reuse, waits for a save holding the parent's lock, then reuses the record it wrote", { skip: HAS_FLOCK ? false : "no flock on this system", timeout: 120_000 }, async () => {
      const locks = join(repo, "locks");
      mkdirSync(locks, { recursive: true });
      const lock = join(locks, "heavy.lock");
      const env = { ...process.env, HEAVY_LOCK_PATH: lock, HEAVY_SLOTS_DIR: join(locks, "slots"), HEAVY_LOCK_HELD: "", HEAVY_CHECKOUT_HELD: "" };
      const probe = join(repo, "probe-reuse.mjs");
      const url = (path: string) => pathToFileURL(path).href;
      writeFileSync(
        probe,
        [
          `import { existsSync, readFileSync } from "node:fs";`,
          `import { reusable, unitRecord } from ${JSON.stringify(url(join(HERE, "lib", "engine-diff-record.ts")))};`,
          `import { heavyLockPath } from ${JSON.stringify(url(join(HERE, "lib", "heavy-lock.mjs")))};`,
          `import { waitForParentLock } from ${JSON.stringify(url(join(HERE, "engine-diff.ts")))};`,
          `const [root, head] = process.argv.slice(2);`,
          `const record = unitRecord(root);`,
          `if (record.parent) waitForParentLock(heavyLockPath(root));`,
          `const saved = existsSync(record.path) ? JSON.parse(readFileSync(record.path, "utf8")) : undefined;`,
          `if (!reusable(saved, { head, clean: true }, ["parse"])) {`,
          "  console.error(`engine-diff: no reusable record at ${record.path}`);",
          `  process.exit(1);`,
          `}`,
          "console.log(`engine-diff: record reused from ${record.path} (${saved.head})`);",
          ``,
        ].join("\n"),
      );
      const holder = watch(spawn("flock", [lock, "sh", "-c", "echo held; cat >/dev/null"], { stdio: ["pipe", "pipe", "pipe"] }));
      try {
        await holder.printed(/^held$/m);
        const waiting = watch(spawn(process.execPath, ["--import", "tsx", probe, unit, fork], { cwd: dirname(HERE), env, stdio: ["ignore", "pipe", "pipe"] }));
        await waiting.printed(/^waiting for a build or checks in the parent checkout to finish \(.*heavy\.lock\)$/m);
        assert.equal(waiting.exited(), false, "the reuse went on while the parent's save held the lock");
        writeRecordIn(run, fork);
        holder.child.stdin?.end();
        const { code, out } = await waiting.done;
        assert.equal(code, 0, out);
        assert.match(out, new RegExp(`^engine-diff: record reused from ${recordIn(run).replace(/[.]/g, "\\.")} \\(${fork}\\)$`, "m"));
      } finally {
        holder.child.stdin?.end();
        await holder.done;
        rmSync(recordIn(run), { force: true });
      }
    });
  });
});
