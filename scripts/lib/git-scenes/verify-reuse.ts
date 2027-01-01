/**
 * The git scenes of `verify-reuse.ts` (`git-scene.ts`): full runs filed in the clone's shared store under their
 * commit's inputs key, and the record a reuse takes, on three commits of a real repo.
 */
import { existsSync, mkdirSync, readdirSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { defineScenes, type SceneContext } from "../git-scene.ts";
import type { GitRun } from "../git-run.ts";
import { PLANS_ACTIVE_DIR, STORIES_DIR } from "../../../.runner/node_modules/story-runner/src/exports/backlog-paths.ts";
import { readSharedRecord, treeInputsKey, VERIFY_STORE } from "../shared-store.ts";
import { changedBetween, LAST_FULL_REL, ownCandidate, pickRecord, recordFullRun, REUSABLE_ROOTS, sharedCandidate, type LastFull } from "../verify-reuse.ts";

/** `run`'s git, each call's arguments kept in `calls`. */
function logged(run: GitRun): { git: GitRun; calls: string[] } {
  const calls: string[] = [];
  return { calls, git: (cwd, ...args) => (calls.push(args.join(" ")), run(cwd, ...args)) };
}

/** The checkout's record of its last full run, and the records filed in the main checkout's shared store. */
function stores(root: string) {
  const store = join(root, ".git", VERIFY_STORE.name);
  return {
    store,
    own: () => existsSync(join(root, LAST_FULL_REL)),
    filed: () => (existsSync(store) ? readdirSync(store).filter((name) => name.endsWith(".json")).sort() : []),
    clear: () => {
      rmSync(store, { recursive: true, force: true });
      rmSync(join(root, LAST_FULL_REL), { force: true });
    },
  };
}

/** A full run of commit `head` with no dirty path, keys `keys`, that did not crash. */
const full = (head: string, keys: string[] = []) => ({ head, dirty: [], keys, crashed: false });

/** The tree the store's records were filed for; its record of the last full run holds the time it was saved. */
const IGNORE = [{ path: "tmp", why: "verify-last-full.json holds the time the run saved it" }];

/** The run of scene `store`: each case clears the store and the checkout's record first. */
function storeCases({ root, clean }: SceneContext) {
  const { git, calls } = logged(clean.gitRaw);
  const s = stores(root);
  const rev = (name: string) => clean.git(root, "rev-parse", name).out;
  const [h1, h2, h3] = [rev("main~2"), rev("main~1"), rev("main")];
  const take = () => calls.splice(0);

  // Files a full run of h1, naming another checkout.
  recordFullRun(root, full(h1, ["tsc | x"]), "/work/other", git);
  const filesCalls = take();
  const key = treeInputsKey(root, h1, REUSABLE_ROOTS, git)!;
  const shared = readSharedRecord<LastFull>(root, VERIFY_STORE, key, git)!;
  const files = { calls: filesCalls, own: s.own(), key, filed: s.filed(), shared: { head: shared.head, keys: shared.keys, checkout: shared.checkout } };

  // A crash, then a tracked change outside REUSABLE_ROOTS: no git, and the checkout's record removed.
  take();
  recordFullRun(root, { ...full(h1), crashed: true }, root, git);
  const afterCrash = s.own();
  recordFullRun(root, { ...full(h1), dirty: [`${PLANS_ACTIVE_DIR}/p.md`, "src/a.ts"] }, root, git);
  const fileNothing = { calls: take(), afterCrash, afterDirty: s.own() };

  // 20 older records in the store, then one more filed.
  s.clear();
  mkdirSync(s.store, { recursive: true });
  for (let i = 0; i < 20; i++) {
    writeFileSync(join(s.store, `old${i}.json`), "{}\n");
    utimesSync(join(s.store, `old${i}.json`), 1000 + i, 1000 + i);
  }
  recordFullRun(root, full(h1), root, git);
  const keeps = s.filed();

  // A record of h1, the checkout's own removed, asked for at h3, which differs from h1 in src/.
  s.clear();
  recordFullRun(root, full(h1), root, git);
  rmSync(join(root, LAST_FULL_REL));
  take();
  const noRecord = { pick: pickRecord(ownCandidate(root, h3, git), () => sharedCandidate(root, h3, git), []), calls: take() };

  // The checkout's own record of h1, judged at h1 with a dirty src/ path, then with none (a --snapshot).
  s.clear();
  recordFullRun(root, full(h1), root, git);
  const dirtyPick = pickRecord(ownCandidate(root, h1, git), () => sharedCandidate(root, h1, git), ["src/a.ts"]);
  const snapshotPick = pickRecord(ownCandidate(root, h1, git), () => sharedCandidate(root, h1, git), []);

  // A commit that does not exist, h2 to h3, and h2 to a revision that does not exist.
  take();
  const gone = changedBetween(root, "gone", h3, git);
  const paths = changedBetween(root, h2, h3, git);
  const between = { gone, paths, calls: take(), failed: thrown(() => changedBetween(root, h2, "nosuch", git)) };

  // The wiring: a record of h1 filed, the checkout's own removed, and HEAD h2 changes only the backlog and plans.
  s.clear();
  recordFullRun(root, full(h1, ["tsc | x"]), root, clean.gitRaw);
  rmSync(join(root, LAST_FULL_REL));
  const reuse = { pick: pickRecord(ownCandidate(root, h2, clean.gitRaw), () => sharedCandidate(root, h2, clean.gitRaw), []), storeInGit: existsSync(s.store) };
  return { h1, h2, h3, files, fileNothing, keeps, noRecord, dirtyPick, snapshotPick, between, reuse };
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

export const SCENES = defineScenes("verify-reuse", {
  /**
   * Three commits on `main`: `main~2` holds `src/a.ts` and a story, `main~1` changes the story and adds a plan, and
   * `main` changes `src/a.ts` and adds `a b.md`.
   */
  store: {
    repo: { files: { "src/a.ts": "a\n", [`${STORIES_DIR}/s.md`]: "s\n" } },
    setup: ({ commit }) => {
      commit({ [`${STORIES_DIR}/s.md`]: "changed\n", [`${PLANS_ACTIVE_DIR}/p.md`]: "p\n" }, "backlog");
      commit({ "src/a.ts": "a changed\n", "a b.md": "spaced\n" }, "code");
    },
    ignore: IGNORE,
    run: storeCases,
  },
  /** The commit after a full run moves a code file into the plans: the checkout's own record, judged at that commit. */
  movedOut: {
    repo: { files: { "src/a.ts": "a\n", [`${PLANS_ACTIVE_DIR}/p.md`]: "p\n" } },
    setup: ({ git }) => {
      git("mv", "src/a.ts", `${PLANS_ACTIVE_DIR}/a.ts`);
      git("commit", "-m", "move");
    },
    ignore: IGNORE,
    run: ({ root, clean }) => {
      const [ran, head] = ["main~1", "main"].map((name) => clean.git(root, "rev-parse", name).out) as [string, string];
      recordFullRun(root, full(ran), root, clean.gitRaw);
      return { ran, pick: pickRecord(ownCandidate(root, head, clean.gitRaw), () => undefined, []) };
    },
  },
  /** A folder that is no repo: a full run there files nothing. */
  noRepo: {
    repo: null,
    ignore: IGNORE,
    run: ({ root, clean }) => {
      const { git, calls } = logged(clean.gitRaw);
      recordFullRun(root, full("HEAD"), root, git);
      return { calls, own: stores(root).own(), filed: stores(root).filed() };
    },
  },
});
