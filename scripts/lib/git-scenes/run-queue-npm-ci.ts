/**
 * The git scenes of the runner's `npm ci` after a rebase (`run-queue-npm-ci.test.ts`, story runner-dependency-sync)
 * (`git-scene.ts`): a world on a clone whose run worktree's `node_modules` links to a folder npm installed the
 * worktree's lockfile into. Story alpha merged at `finishing`, main having changed the lockfile, so the rebase brings
 * it in; and story alpha run in two phases while main moves with no lockfile change.
 */
import { lstatSync, mkdirSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { QueueRun } from "../../run-queue.ts";
import { STORE_VERSION } from "../backlog-store.ts";
import { seedState } from "../backlog-store-seed.ts";
import { provideStore } from "../backlog-store-for.ts";
import { mainCheckout } from "../checkouts.ts";
import { defineScenes, type Ignore, must, type SceneContext, type SceneSetup } from "../git-scene.ts";
import { merge } from "../run-queue-phases.ts";
import { STORE_VERSION_FILE } from "../run-queue-reload.ts";
import { world, type World, writeWorldFiles } from "../run-queue-world.ts";

export type Packages = Record<string, { version: string }>;

export const BEFORE: Packages = { "node_modules/a": { version: "1.0.0" } };
export const AFTER: Packages = { ...BEFORE, "node_modules/b": { version: "2.0.0" } };

/** A package-lock.json's text with `packages`, under the root entry. */
const lockText = (packages: Packages): string => JSON.stringify({ packages: { "": { name: "x" }, ...packages } });

/** Writes `checkout`'s package-lock.json with `packages`, under the root entry. */
export function writeLock(checkout: string, packages: Packages): void {
  writeFileSync(join(checkout, "package-lock.json"), lockText(packages));
}

/** Gives the worktree `wt` the lockfile `BEFORE` and a node_modules linked to a directory npm installed `BEFORE` into. */
export function linkModules(w: World, wt: string): string {
  const shared = join(w.root, "shared-modules");
  mkdirSync(shared, { recursive: true });
  writeFileSync(join(shared, ".package-lock.json"), JSON.stringify({ packages: BEFORE }));
  writeLock(wt, BEFORE);
  const link = join(wt, "node_modules");
  symlinkSync(shared, link);
  return link;
}

export const isLink = (path: string): boolean => lstatSync(path, { throwIfNoEntry: false })?.isSymbolicLink() === true;

/**
 * Main's files: what git ignores (the world's run worktrees, the runner's `tmp/`, node_modules and the folder it
 * links to), the lockfile `BEFORE`, and the store version file at this code's version, which each merge reads.
 */
const BASE = { files: { ".gitignore": "wt/\ntmp/\nnode_modules\nshared-modules/\n", "package-lock.json": lockText(BEFORE), [STORE_VERSION_FILE]: `{ "version": ${STORE_VERSION} }\n` } };

/** The runner's merge lock and logs, under `tmp/`. */
const TMP: Ignore = { path: "tmp", why: "the runner's merge lock holds its pid" };

/** The world's files for story alpha on main, pushed. */
function alphaOnMain(s: SceneSetup): void {
  writeWorldFiles(mainCheckout(s.root), ["alpha"]);
  s.git("add", "--all");
  s.git("commit", "-q", "-m", "story alpha");
  s.git("push", "-q", "origin", "main");
}

/** A world on the scene's repo holding story alpha. */
const alphaWorld = (c: SceneContext): World => world(["alpha"], { repo: { root: c.root, git: c.git, gitRaw: c.gitRaw } });

/**
 * Story alpha at `finishing`, its retro and optimize recorded, merged (`merge`): its run worktree `wt/alpha` on
 * `run/alpha`, one commit of its own, holds the lockfile `BEFORE` with node_modules linked, and main has since changed
 * the lockfile to `AFTER` and added `src/x.ts`, so the rebase brings them in and the verify runs. `ci` answers the
 * `npm ci`. Gives the world, its worktree, the `npm ci` and npm script calls in order, whether node_modules was a link
 * at the verify, and the merge's error.
 */
async function finishing(c: SceneContext, ci: boolean): Promise<{ w: World; wt: string; order: string[]; linkAtVerify: boolean | null; error: Error | null }> {
  const w = alphaWorld(c);
  const wt = w.deps.worktree("alpha");
  // The worktree is the setup's, not `makeWorktree`'s: it gets the world's store, as every checkout of a clone has.
  provideStore(wt, w.store);
  seedState(w.root, "alpha", { spent: [{ step: "retro", points: 1 }, { step: "optimize", points: 0.5 }] }, "finishing");
  const link = linkModules(w, wt);
  const { git } = w.deps;
  // A replay rebases nothing: the worktree's files go as git's rebase left them.
  w.deps.git = (cwd, ...args) => {
    const r = git(cwd, ...args);
    if (cwd === wt && args.join(" ") === "rebase main" && r.ok) {
      writeLock(wt, AFTER);
      mkdirSync(join(wt, "src"), { recursive: true });
      writeFileSync(join(wt, "src/x.ts"), "x\n");
    }
    return r;
  };
  const order: string[] = [];
  let linkAtVerify: boolean | null = null;
  w.npmCiHook = (checkout) => (order.push(`ci ${checkout}`), ci ? null : false);
  w.npmHook = (_cwd, script) => {
    order.push(script);
    if (script === "verify") linkAtVerify = isLink(link);
    return null;
  };
  try {
    await merge(new QueueRun(w.deps, { resume: false }), "alpha");
    return { w, wt, order, linkAtVerify, error: null };
  } catch (e) { // fallback: the merge's stop is what the scene reports
    return { w, wt, order, linkAtVerify, error: e as Error };
  }
}

/** Run branch `run/alpha` in `wt/alpha` with a commit of its own; main then changes the lockfile and adds `src/x.ts`. */
function branchBehind(s: SceneSetup): void {
  alphaOnMain(s);
  s.git("worktree", "add", "-q", "--no-track", "-b", "run/alpha", "wt/alpha", "main");
  s.git("-C", "wt/alpha", "commit", "-q", "--allow-empty", "-m", "alpha's work");
  s.commit({ "package-lock.json": lockText(AFTER), "src/x.ts": "x\n" }, "main moves the lockfile");
}

/** The link to a folder, which the tree snapshot cannot read as a file. */
const LINK: Ignore = { path: "wt/alpha/node_modules", why: "a link to a folder, which the tree snapshot reads as no file" };

export const SCENES = defineScenes("run-queue-npm-ci", {
  /** `finishing`, with `npm ci` passing. */
  synced: { repo: BASE, origin: true, ignore: [TMP, LINK], setup: branchBehind, run: (c) => finishing(c, true) },
  /** `finishing`, with `npm ci` failing. */
  ciFails: { repo: BASE, origin: true, ignore: [TMP, LINK], setup: branchBehind, run: (c) => finishing(c, false) },
  /**
   * Story alpha run in two phases (`QueueRun.run`), node_modules linked once its worktree is made; main moves with an
   * empty commit while phase 1 runs, so the rebase before phase 2 brings no lockfile change. Gives the world, the
   * run's code, and whether node_modules was still a link at phase 2.
   */
  between: {
    repo: BASE,
    origin: true,
    ignore: [TMP, { path: "wt", why: "the run worktree git checks out, which a replay holds only as the world makes it" }],
    setup: alphaOnMain,
    run: async (c) => {
      const w = alphaWorld(c);
      const wt = w.deps.worktree("alpha");
      let link = "";
      const { makeWorktree } = w.deps;
      w.deps.makeWorktree = (id) => {
        const made = makeWorktree(id);
        if (!link) link = linkModules(w, wt);
        return made;
      };
      let linkAtPhase2: boolean | null = null;
      w.afterPhase = (n) => {
        if (n === 1) must(c.git(c.root, "commit", "-q", "--allow-empty", "-m", "main moves"));
      };
      const { phase } = w.deps;
      w.deps.phase = async (cwd, id, name, launch) => {
        if (name === "2") linkAtPhase2 = isLink(link);
        return phase(cwd, id, name, launch);
      };
      w.usage = [10];
      const code = await new QueueRun(w.deps, { resume: false }).run();
      return { w, code, linkAtPhase2 };
    },
  },
});
