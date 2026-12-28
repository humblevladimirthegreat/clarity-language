import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "node:test";

import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import { replayAsync } from "./lib/git-replay.ts";
import { INDEX_LOCK_PAUSE_MS, INDEX_LOCK_RETRIES, type GitRun } from "./lib/git-run.ts";
import { Fake, SCENES, SESSION, tipsIn, worktreeOf } from "./lib/git-scenes/optimize.ts";
import { type Deps, TIPS_DIR, findTips, optimize } from "./optimize.ts";

const lockOf = (root: string): string => join(root, "tmp", "state", "optimize.lock");

describe("optimize", () => {
  let root: string;
  let lock: string;

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), "optimize-"));
    lock = lockOf(root);
  });
  afterEach(() => rmSync(root, { recursive: true, force: true }));

  const tips = (...names: string[]): void => tipsIn(root, ...names);

  /** The clean landing, replayed once for the tests below. */
  let lands: ReturnType<typeof replayAsync<typeof SCENES.scenes, "lands">> | null = null;
  const landed = async () => (lands ??= replayAsync(SCENES, "lands"));

  it("prints nothing to apply, naming the file it looked for, and exits 0 when a name has no tips file", async () => {
    const fake = new Fake(root);
    assert.equal(await optimize("alpha", fake.deps()), 0);
    assert.deepEqual(fake.lines, [`optimize: nothing to apply (no ${TIPS_DIR}/tips-from_alpha*.md)`]);
    assert.deepEqual(fake.gitCalls, []);
    assert.equal(existsSync(lock), false);
    tips("tips-from_beta.md");
    assert.equal(await optimize("alpha", fake.deps()), 0);
    assert.equal(await optimize("alpha.md", fake.deps()), 0);
    assert.equal(fake.launches.length, 0);
  });

  it("fails with exit 2 when the file an argument names does not exist", async () => {
    tips("tips-from_alpha.md");
    const fake = new Fake(root);
    assert.equal(await optimize(`${TIPS_DIR}/tips-from_alpha-3.md`, fake.deps()), 2);
    assert.equal(await optimize("tips-from_alpha-3.md", fake.deps()), 2);
    assert.deepEqual(fake.lines, [
      `optimize: FAIL no file at ${TIPS_DIR}/tips-from_alpha-3.md`,
      `optimize: FAIL no file at ${TIPS_DIR}/tips-from_alpha-3.md`,
    ]);
    assert.deepEqual(fake.gitCalls, []);
    assert.equal(fake.launches.length, 0);
    assert.equal(existsSync(lock), false);
  });

  it("finds the tips file with the highest -N suffix, or the path given", () => {
    tips("tips-from_alpha.md", "tips-from_alpha-2.md", "tips-from_alpha-beta.md", "tips-from_alphabet-9.md");
    const latest = { file: join(root, TIPS_DIR, "tips-from_alpha-2.md"), name: "alpha" };
    assert.deepEqual(findTips(root, "alpha"), latest);
    assert.deepEqual(findTips(root, "alpha.md"), latest);
    assert.deepEqual(findTips(root, `${TIPS_DIR}/tips-from_alpha-beta.md`), { file: join(root, TIPS_DIR, "tips-from_alpha-beta.md"), name: "alpha-beta" });
    assert.deepEqual(findTips(root, `${TIPS_DIR}/tips-from_alpha-2.md`), latest);
    assert.deepEqual(findTips(root, "tips-from_alpha.md"), { file: join(root, TIPS_DIR, "tips-from_alpha.md"), name: "alpha" });
    assert.deepEqual(findTips(root, "gamma.md"), { missing: `${TIPS_DIR}/tips-from_gamma*.md`, path: false });
  });

  it("lands a clean run: applier, rebase, fast-forward merge, fold, cleanup", async () => {
    const { result, root } = await landed();
    const { code, fake } = result;
    assert.equal(code, 0);
    const wt = worktreeOf(root);
    assert.deepEqual(fake.gitCalls, [
      `root: worktree add --no-track -b opt/alpha ${wt} main`,
      "root: symbolic-ref --short HEAD",
      "wt: merge-base main HEAD",
      "root: rev-parse main",
      "wt: rebase main",
      "wt: status --porcelain=v1 -z -- scripts/lib/test-doc-reads.json",
      "root: merge --ff-only opt/alpha",
      `root: worktree remove ${wt}`,
      "root: branch -d opt/alpha",
    ]);
    assert.deepEqual(fake.npmCalls, ["wt: test-doc-reads --write --since main", "root: fold-run-state .claude/worktrees/opt-alpha"]);
    assert.deepEqual(fake.syncs, [{ cwd: wt, launched: 0 }], "the worktree's packages are brought in step before the applier starts");
    const [launch] = fake.launches;
    assert.deepEqual([launch!.role, launch!.model, launch!.effort, launch!.cwd], ["optimization-applier", "opus", "medium", wt]);
    for (const named of [`${TIPS_DIR}/tips-from_alpha-2.md`, wt, "docs/meta/optimization-ledger.md", join(wt, "tmp", "state", "queues", "opt-alpha-optimization-applier.json")]) {
      assert.ok(launch!.prompt.includes(named), `the prompt names ${named}`);
    }
    assert.equal(existsSync(lockOf(root)), false);
  });

  it("lands holding the merge lock: while a live pid holds it the landing waits with no rebase, then lands and frees it", async () => {
    const { result } = await replayAsync(SCENES, "lockHeld");
    assert.equal(result.code, 0);
    assert.equal(result.waited.at(-1), "root: symbolic-ref --short HEAD", "no rebase while the merge lock is held");
    assert.ok(result.fake.lines.includes(`optimize: merge lock held by pid ${process.ppid}; waiting`), result.fake.lines.join("\n"));
    assert.ok(result.fake.gitCalls.includes("root: merge --ff-only opt/alpha"));
    assert.equal(result.lockLeft, false);
  });

  it("starts no applier when the worktree's npm ci fails, and keeps the worktree", async () => {
    tips("tips-from_alpha-2.md");
    const fake = new Fake(root, () => ({ ok: true, out: "" }));
    fake.unsynced = "npm ci failed in the worktree";
    assert.equal(await optimize("alpha", fake.deps()), 1);
    assert.deepEqual(fake.lines, ["optimize: FAIL npm ci failed in the worktree; left branch opt/alpha, worktree .claude/worktrees/opt-alpha"]);
    assert.equal(fake.launches.length, 0);
    assert.ok(!fake.gitCalls.some((c) => c.includes("worktree remove")));
  });

  it("looks at the main checkout's hooks before a launch through the driver session alone, and launches nothing when its npm ci fails", async () => {
    tips("tips-from_alpha-2.md");
    const run = async (transport: "session" | "process", failed: string | null) => {
      const fake = new Fake(root, () => ({ ok: true, out: "" }));
      fake.hooksUnsynced = failed;
      fake.result = null; // ends the run at the applier's result
      const code = await optimize("alpha", { ...fake.deps(), transport });
      return { code, fake };
    };
    const session = await run("session", null);
    assert.deepEqual([session.fake.hookSyncs, session.fake.syncs.length, session.fake.launches.length], [[0], 1, 1]);
    assert.deepEqual((await run("process", null)).fake.hookSyncs, []);
    const failed = await run("session", "npm ci failed in main");
    assert.deepEqual([failed.code, failed.fake.lines, failed.fake.launches.length], [1, ["optimize: FAIL npm ci failed in main"], 0]);
    assert.deepEqual(failed.fake.gitCalls, [], "no worktree is made");
  });

  it("applies in place: no worktree, landing or cleanup, only the applier on the checkout's own branch, on the model the deps give", async () => {
    const { result, root } = await replayAsync(SCENES, "inPlace");
    const { code, fake } = result;
    assert.equal(code, 0);
    assert.deepEqual(fake.gitCalls, ["root: symbolic-ref --short HEAD"]);
    assert.deepEqual(fake.npmCalls, []);
    assert.deepEqual(fake.syncs, []);
    const [launch] = fake.launches;
    assert.deepEqual([launch!.cwd, launch!.model], [root, "fable"]);
    assert.ok(launch!.prompt.includes("branch run/alpha"));
    assert.ok(fake.lines.some((l) => l.includes("optimize: ") && l.includes(" applied ")));
    assert.equal(existsSync(lockOf(root)), false);
  });

  it("rebases again when main moves between the rebase and the merge, verifying since each old base", async () => {
    const { code, fake, bases } = (await replayAsync(SCENES, "mainMoves")).result;
    assert.equal(code, 0);
    const [first, second] = bases;
    assert.deepEqual(fake.npmCalls, ["wt: test-doc-reads --write --since main", `wt: verify --since ${first}`, "wt: test-doc-reads --write --since main", `wt: verify --since ${second}`, "root: fold-run-state .claude/worktrees/opt-alpha"]);
    assert.equal(fake.gitCalls.filter((c) => c === "wt: rebase main").length, 2);
    assert.ok(fake.lines.includes("optimize: main moved after the rebase (try 1 of 5)"));
    assert.match(fake.lines.at(-3)!, /^optimize: docs\/.*tips-from_alpha-2\.md applied 2/);
  });

  it("fails on a rebase conflict and keeps the branch and the worktree", async () => {
    const { result, root } = await replayAsync(SCENES, "conflict");
    const { code, fake } = result;
    assert.equal(code, 1);
    assert.deepEqual(fake.lines, ["optimize: FAIL the rebase onto main conflicts; left branch opt/alpha, worktree .claude/worktrees/opt-alpha"]);
    assert.ok(fake.gitCalls.includes("wt: rebase --abort"));
    assert.ok(!fake.gitCalls.some((c) => c.includes("merge --ff-only") || c.includes("worktree remove") || c.includes("branch -d")));
    assert.deepEqual(fake.npmCalls, []);
    assert.equal(existsSync(lockOf(root)), false);
  });

  it("fails when the verify after the rebase fails, or the merge would overwrite a dirty path", async () => {
    const failed = (await replayAsync(SCENES, "verifyFails")).result;
    assert.equal(failed.code, 1);
    assert.match(failed.fake.lines[0]!, new RegExp(`^optimize: FAIL npm run -s verify -- --since ${failed.base} failed .*; left branch opt/alpha`));
    const dirty = (await replayAsync(SCENES, "dirty")).result;
    assert.equal(dirty.code, 1);
    assert.deepEqual(dirty.fake.lines, [
      "optimize: FAIL git merge --ff-only opt/alpha refused: error: Your local changes to the following files would be overwritten by merge:\n\tpage.md\n" +
        "Please commit your changes or stash them before you merge.\nAborting; left branch opt/alpha, worktree .claude/worktrees/opt-alpha",
    ]);
  });

  it("records the changed tests' doc reads and commits the record alone before it merges", async () => {
    const { code, fake } = (await replayAsync(SCENES, "recordsReads")).result;
    assert.equal(code, 0);
    const commit = fake.gitCalls.indexOf("wt: commit -q -m optimization: npm run -s test-doc-reads -- --write --since main -- scripts/lib/test-doc-reads.json");
    assert.ok(commit > 0 && commit < fake.gitCalls.indexOf("root: merge --ff-only opt/alpha"), fake.gitCalls.join("\n"));
  });

  it("retries the merge while another process holds index.lock, and gives up on a change that stays", async () => {
    const { code, fake } = (await replayAsync(SCENES, "indexLock")).result;
    assert.equal(code, 0, fake.lines.join("\n"));
    assert.deepEqual(fake.pauses, [INDEX_LOCK_PAUSE_MS]);
    const dirty = (await replayAsync(SCENES, "dirty")).result;
    assert.equal(dirty.code, 1);
    assert.equal(dirty.fake.pauses.length, INDEX_LOCK_RETRIES);
  });

  it("waits while a live process holds the lock", async () => {
    mkdirSync(dirname(lock), { recursive: true });
    writeFileSync(lock, "4242\n");
    const fake = new Fake(root);
    fake.machine.procs[4242] = { start: 500 };
    fake.onSleep = (n) => {
      assert.equal(readFileSync(lock, "utf8"), "4242\n");
      if (n === 2) rmSync(lock);
    };
    assert.equal(await optimize("alpha", fake.deps()), 0);
    assert.equal(fake.sleeps, 2);
    assert.deepEqual(fake.lines, ["optimize: waiting for the lock, held by pid 4242", `optimize: nothing to apply (no ${TIPS_DIR}/tips-from_alpha*.md)`]);
    assert.equal(existsSync(lock), false);
  });

  it("in place takes the main checkout's lock too: a second applier waits until the first is done", async () => {
    // Two run worktrees of one main checkout, each on its run branch with the tips file, applying at once.
    const onBranch: GitRun = () => ({ ok: true, out: "run/alpha" });
    const [first, second] = ["wt-a", "wt-b"].map((wt) => new Fake(join(root, wt), onBranch)) as [Fake, Fake];
    for (const fake of [first, second]) tipsIn(fake.root, "tips-from_alpha.md");
    const order: string[] = [];
    let release = (): void => {};
    const gate = new Promise<void>((done) => (release = done));
    const inPlace = (fake: Fake, name: string, pid: number): Deps => {
      const base = fake.deps();
      return {
        ...base,
        pid,
        inPlace: true,
        main: root,
        agent: async (launch) => {
          order.push(`${name} starts`);
          await gate;
          order.push(`${name} ends`);
          return base.agent(launch);
        },
      };
    };
    second.machine = first.machine;
    // The second's first look finds the lock held, and only then lets the first's applier end.
    second.onSleep = () => release();
    const runs = [optimize("alpha", inPlace(first, "first", 777)), optimize("alpha", inPlace(second, "second", 778))];
    assert.deepEqual(await Promise.all(runs), [0, 0]);
    assert.deepEqual(order, ["first starts", "first ends", "second starts", "second ends"]);
    assert.equal(second.lines[0], "optimize: waiting for the lock, held by pid 777");
    assert.ok(second.sleeps > 0);
    assert.equal(existsSync(lock), false);
    assert.ok(![first, second].some((f) => existsSync(lockOf(f.root))), "no lock in a run worktree");
  });

  it("takes the lock from a dead process", async () => {
    mkdirSync(dirname(lock), { recursive: true });
    writeFileSync(lock, "4242\n");
    const fake = new Fake(root);
    let held = "";
    fake.onLog = () => (held = readFileSync(lock, "utf8"));
    assert.equal(await optimize("alpha", fake.deps()), 0);
    assert.equal(fake.sleeps, 0);
    assert.equal(held, "777\npid-start 700\nboot boot-1\n");
    assert.equal(existsSync(lock), false);
  });

  it("takes the lock at the first look from a zombie, from one whose pid is another process's now, from one before the machine restarted, and from one that names no pid", async () => {
    mkdirSync(dirname(lock), { recursive: true });
    const held = "4242\npid-start 500\nboot boot-1\n";
    for (const [what, text, proc, boot] of [
      ["a zombie", held, { start: 500, state: "Z" }, "boot-1"],
      ["a reused pid", held, { start: 900 }, "boot-1"],
      ["a restart", held, { start: 500 }, "boot-2"],
      ["no pid", "", { start: 500 }, "boot-1"],
    ] as const) {
      writeFileSync(lock, text);
      const fake = new Fake(root);
      fake.machine.procs[4242] = proc;
      fake.machine.now.boot = boot;
      assert.equal(await optimize("alpha", fake.deps()), 0, what);
      assert.equal(fake.sleeps, 0, what);
      assert.deepEqual(readdirSync(dirname(lock)), [], what);
    }
  });

  it("waits on a lock from another host, and on a live one whatever the date does meanwhile", async () => {
    mkdirSync(dirname(lock), { recursive: true });
    for (const [host, procs] of [["there", {}], ["here", { 4242: { start: 500 } }]] as const) {
      const text = `4242\npid-start 500\nboot boot-1\nhost ${host}\n`;
      writeFileSync(lock, text);
      const fake = new Fake(root);
      Object.assign(fake.machine.procs, procs);
      const ages = [-86_400, 86_400];
      fake.onSleep = (n) => {
        assert.equal(readFileSync(lock, "utf8"), text, `${host}, look ${n}`);
        const age = ages[n - 1];
        if (age === undefined) rmSync(lock);
        else utimesSync(lock, Date.now() / 1000 + age, Date.now() / 1000 + age);
      };
      assert.equal(await optimize("alpha", fake.deps()), 0);
      assert.equal(fake.sleeps, 3, host);
    }
  });

  it("prints the result line and one line per opportunity marked to notify", async () => {
    const { fake } = (await landed()).result;
    assert.deepEqual(fake.lines, [
      `optimize: ${TIPS_DIR}/tips-from_alpha-2.md applied 2, reverted 1, needs-user 2, session ${SESSION}`,
      "optimize: opportunity cold-build-cache 900k/run docs/backlog/ideas/cold-build-cache.md",
      "optimize: opportunity long-briefs 2.4M total docs/backlog/ideas/long-briefs.md",
    ]);
  });

  it("exits 3 when the driver session's side gave the applier's launch up, so the runner launches it again", async () => {
    const { code, fake } = (await replayAsync(SCENES, "driverGone")).result;
    assert.deepEqual([code, fake.lines], [3, ["optimize: FAIL the applier's launch was given up on the driver session's side (launch y was not taken within 10 min: no driver session claimed it)"]]);
  });

  it("fails and keeps the worktree when the applier writes no result", async () => {
    const { code, fake } = (await replayAsync(SCENES, "noResult")).result;
    assert.equal(code, 1);
    assert.match(fake.lines[0]!, /^optimize: FAIL the applier wrote no result \(exit 0, session .*; left branch opt\/alpha, worktree \.claude\/worktrees\/opt-alpha$/);
    assert.ok(!fake.gitCalls.some((c) => c.includes("rebase") || c.includes("merge")));
  });
});
