// The runner keeps each checkout it builds in matched to its own package-lock.json (story runner-dependency-sync):
// a run worktree after each rebase onto main, and the main checkout at launch. Driven on the fake world, whose
// `npmCiHook` stands in for `npm ci`.
import assert from "node:assert/strict";
import { existsSync, lstatSync, mkdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import { QueueRun } from "../run-queue.ts";
import { launchSync, npmCiLog } from "./node-modules-sync.ts";
import { merge } from "./run-queue-phases.ts";
import { world, type World, putStory } from "./run-queue-world.ts";
import { seedState } from "./backlog-store-seed.ts";

type Packages = Record<string, { version: string }>;

const BEFORE: Packages = { "node_modules/a": { version: "1.0.0" } };
const AFTER: Packages = { ...BEFORE, "node_modules/b": { version: "2.0.0" } };

/** Writes `checkout`'s package-lock.json with `packages`, under the root entry. */
function writeLock(checkout: string, packages: Packages): void {
  writeFileSync(join(checkout, "package-lock.json"), JSON.stringify({ packages: { "": { name: "x" }, ...packages } }));
}

/** Gives the worktree `wt` the lockfile `BEFORE` and a node_modules linked to a directory npm installed `BEFORE` into. */
function linkModules(w: World, wt: string): string {
  const shared = join(w.root, "shared-modules");
  mkdirSync(shared, { recursive: true });
  writeFileSync(join(shared, ".package-lock.json"), JSON.stringify({ packages: BEFORE }));
  writeLock(wt, BEFORE);
  const link = join(wt, "node_modules");
  symlinkSync(shared, link);
  return link;
}

const isLink = (path: string) => lstatSync(path, { throwIfNoEntry: false })?.isSymbolicLink() === true;

describe("run-queue: npm ci after the merge rebase", () => {
  /**
   * A world whose story alpha is at `finishing`, its retro and optimize recorded, with main ahead of `run/alpha`: the
   * rebase brings in a lockfile change and a `src/` file, so the verify runs. `order` records the `npm ci` and npm
   * script calls as they come.
   */
  function finishing(): { w: World; wt: string; link: string; order: string[]; run: () => Promise<void> } {
    const w = world(["alpha"]);
    const wt = w.deps.worktree("alpha");
    seedState(w.root, "alpha", { spent: [{ step: "retro", points: 1 }, { step: "optimize", points: 0.5 }] }, "finishing");
    // The run worktree holds main's backlog, so the merge finds the story's file to move.
    assert.ok(w.deps.makeWorktree("alpha").ok);
    const link = linkModules(w, wt);
    let inMain = false;
    let based = false;
    w.gitHook = (cwd, args) => {
      const line = args.join(" ");
      if (line === "merge-base --is-ancestor main run/alpha") return based ? { ok: true, out: "" } : { ok: false, out: "", reason: "other" };
      if (line === "merge-base --is-ancestor run/alpha main") return inMain ? { ok: true, out: "" } : { ok: false, out: "", reason: "other" };
      if (cwd === w.root && args[0] === "diff" && args[1] === "--name-only" && args.at(-1) === "main") return { ok: true, out: "package-lock.json\0src/x.ts\0" };
      if (cwd === w.root && args[0] === "merge" && args.at(-1) === "run/alpha") [inMain, based] = [true, false];
      if (cwd === wt && line === "rebase main") {
        based = true;
        writeLock(wt, AFTER);
      }
      if (cwd === w.root && line === `worktree remove ${wt}`) rmSync(wt, { recursive: true });
      return null;
    };
    const order: string[] = [];
    w.npmCiHook = (checkout) => (order.push(`ci ${checkout}`), null);
    w.npmHook = (_cwd, script) => (order.push(script), null);
    return { w, wt, link, order, run: () => merge(new QueueRun(w.deps, { resume: false }), "alpha") };
  }

  it("replaces the link and runs npm ci in the worktree before the verify, and the merge goes on", async () => {
    const { w, wt, link, order, run } = finishing();
    await run();
    assert.deepEqual(w.npmCis, [{ checkout: wt, log: npmCiLog(w.root, "alpha") }]);
    assert.equal(order.indexOf(`ci ${wt}`), 0, "npm ci comes first");
    assert.ok(order.indexOf("verify") > 0, "the verify follows it");
    assert.ok(!isLink(link), "the link to the main checkout's node_modules is gone");
    assert.ok(w.lines.includes(`run-queue: alpha node_modules out of step with package-lock.json (b); running npm ci in ${wt}`));
    assert.equal(w.story("alpha").status, "done");
  });

  it("stops the story when npm ci fails, and never verifies", async () => {
    const { w, wt, order, run } = finishing();
    w.npmCiHook = () => false;
    await assert.rejects(run(), (e: Error) => e.message.includes(`npm ci failed in ${wt} (package.json and package-lock.json may disagree); see ${npmCiLog(w.root, "alpha")}`));
    assert.ok(!order.includes("verify"));
    assert.equal(w.story("alpha").status, "finishing");
  });
});

describe("run-queue: the rebase between phases", () => {
  it("runs no npm ci and keeps the link when the lockfile did not change", async () => {
    const w = world(["alpha"]);
    const wt = w.deps.worktree("alpha");
    let link = "";
    const { makeWorktree } = w.deps;
    w.deps.makeWorktree = (id) => {
      const made = makeWorktree(id);
      if (!link) link = linkModules(w, wt);
      return made;
    };
    // main moves while P1 runs; the rebase before P2 catches the branch up.
    let moved = false;
    let rebases = 0;
    w.afterPhase = (n) => {
      if (n === 1) moved = true;
    };
    w.gitHook = (_cwd, args) => {
      if (args[0] === "rebase" && w.phases.length === 1) {
        rebases++;
        moved = false;
      }
      return args[0] === "merge-base" && args[1] === "--is-ancestor" && moved ? { ok: false, out: "", reason: "other" } : null;
    };
    w.usage = [10];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.equal(rebases, 1);
    assert.deepEqual(w.npmCis, []);
    assert.ok(isLink(link), "the link stays");
    assert.ok(!w.lines.some((l) => l.includes("out of step")));
  });
});

describe("run-queue: the main checkout at launch", () => {
  it("runs npm ci in a stale main checkout, logged with no id", async () => {
    const w = world(["alpha"]);
    writeLock(w.root, BEFORE);
    assert.equal(await launchSync({ log: w.deps.log, npmCi: w.deps.npmCi }, w.root), null);
    assert.deepEqual(w.npmCis, [{ checkout: w.root, log: npmCiLog(w.root, null) }]);
    assert.ok(w.lines[0]!.startsWith(`run-queue: node_modules out of step with package-lock.json (node_modules/.package-lock.json); running npm ci in ${w.root}`));
    assert.ok(!existsSync(join(w.root, "node_modules")));
  });

  it("refuses the launch when npm ci fails", async () => {
    const w = world(["alpha"]);
    writeLock(w.root, BEFORE);
    w.npmCiHook = () => false;
    const refused = await launchSync({ log: w.deps.log, npmCi: w.deps.npmCi }, w.root);
    assert.equal(refused, `npm ci failed in ${w.root} (package.json and package-lock.json may disagree); see ${npmCiLog(w.root, null)}`);
  });
});
