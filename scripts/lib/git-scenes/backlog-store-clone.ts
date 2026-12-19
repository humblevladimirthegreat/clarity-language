/**
 * The git scenes of `backlog-store-clone.ts` (`git-scene.ts`): a clone with no database, whose story files, tracked
 * state files, snapshot ref and origin decide what `openClone` says; a database at another version than the code;
 * and one database opened from a clone's main checkout and from a worktree. The database lives in `.git/backlog/`,
 * which neither the recording's tree nor its hashes read, and each run makes it.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { backlogRules, type Command } from "../backlog-commands.ts";
import type { EpicRecord, StoryRecord } from "../backlog-record.ts";
import { SNAPSHOT_REF, type SnapshotGit } from "../backlog-snapshot.ts";
import { CloneStoreError, type CloneStoreOptions, openClone } from "../backlog-store-clone.ts";
import { createStore, type Store, STORE_VERSION, storeVersion } from "../backlog-store.ts";
import { defineScenes, type SceneContext } from "../git-scene.ts";
import { storyId } from "../plan-paths.ts";
import { snapshotGit } from "./backlog-snapshot.ts";

type BacklogStore = Store<StoryRecord, EpicRecord, Command>;

/** A command every scene that writes applies. */
export const SET: Command = { kind: "priority-set", subject: { kind: "story", id: "tidy-up" }, value: 2 };

/** A story file whose frontmatter holds a status, as before the store. */
const OLD_STORY = `---\n${JSON.stringify({ status: "todo", size: 1 }, null, 2)}\n---\n\nTidy up.\n`;

/** The database file of the clone at `root`. */
export const dbOf = (root: string): string => join(root, ".git", "backlog", "store.db");

/** What `openClone` threw: a refusal's problem, message and the class of its cause, or another error's message. */
export type Refusal = { problem: string; message: string; cause: string } | { error: string };

/** Opens the clone at `c.root` with `opts` and closes it, giving what it threw, or null when it opened. */
function refusal(c: SceneContext, git: SnapshotGit, opts: CloneStoreOptions = {}): Refusal | null {
  try {
    openClone(c.root, { git, cloud: false, ...opts }).close();
    return null;
  } catch (e) { // fallback: what the open threw is what the scene reports
    if (e instanceof CloneStoreError) return { problem: e.problem, message: e.message, cause: (e.cause as Error).constructor.name };
    return { error: (e as Error).message };
  }
}

/** Makes an empty database at `version` in the clone at `root`, and closes it. */
function makeStore(root: string, version = STORE_VERSION): void {
  createStore(dbOf(root), backlogRules, { version, stories: {}, epics: {}, events: [] }, { version }).close();
}

/** Every file beside the database, by name, with its bytes. */
function bytes(root: string): Record<string, string> {
  const folder = dirname(dbOf(root));
  return Object.fromEntries(readdirSync(folder).sort().map((name) => [name, readFileSync(join(folder, name)).toString("base64")]));
}

export const SCENES = defineScenes("backlog-store-clone", {
  /** A story file whose frontmatter has a status: in a cloud session's clone, then in any other. */
  oldStory: {
    repo: { files: { "docs/backlog/stories/tidy-up.md": OLD_STORY } },
    run: (c) => {
      const git = snapshotGit(c);
      const cloud = refusal(c, git, { cloud: true });
      const unmigrated = refusal(c, git);
      return { cloud, unmigrated, calls: git.calls, made: existsSync(dbOf(c.root)) };
    },
  },
  /** A story whose body, not its frontmatter, says "status", and a tracked state file; then an index git cannot read. */
  stateFile: {
    repo: { files: { "docs/backlog/stories/tidy-up.md": `---\n${JSON.stringify({ size: 1 })}\n---\n\nThe word "status": in the body is not a field.\n`, "docs/backlog/done/old-story.state.json": "{}\n" } },
    run: (c) => {
      const git = snapshotGit(c);
      const tracked = refusal(c, git);
      const calls = git.calls.splice(0);
      writeFileSync(join(c.root, ".git/index"), "broken\n");
      return { tracked, calls, broken: refusal(c, git) };
    },
  },
  /**
   * A clone and origin with no snapshot; then origin with one, fetched into the clone by the open; the clone's own
   * found with no fetch; a snapshot another writer puts in the clone between the open's read and its fetch, so the
   * fetch is not a fast-forward; and an origin that is gone.
   */
  snapshots: {
    repo: { files: { "a.md": "a\n" } },
    origin: true,
    run: (c) => {
      const git = snapshotGit(c);
      const read = (...args: string[]) => c.git(c.root, ...args).out;
      const none = refusal(c, git);
      const noneCalls = git.calls.splice(0);
      read("push", "origin", `HEAD:${SNAPSHOT_REF}`);
      const onOrigin = refusal(c, git);
      const onOriginCalls = git.calls.splice(0);
      const here = refusal(c, git);
      const hereCalls = git.calls.splice(0);
      read("update-ref", "-d", SNAPSHOT_REF);
      const elsewhere = read("commit-tree", "HEAD^{tree}", "-m", "another writer's snapshot");
      const racing: SnapshotGit = {
        ...git,
        run: (cwd, ...args) => {
          if (args[0] === "fetch") read("update-ref", SNAPSHOT_REF, elsewhere);
          return git.run(cwd, ...args);
        },
      };
      const raced = refusal(c, racing);
      read("update-ref", "-d", SNAPSHOT_REF);
      read("remote", "set-url", "origin", join(c.root, "gone"));
      const gone = refusal(c, git);
      return { none, noneCalls, onOrigin, onOriginCalls, here, hereCalls, raced, gone, made: existsSync(dbOf(c.root)) };
    },
  },
  /**
   * A database newer than the code, with a runner alive; one older, with a runner alive and with none; one older
   * opened for reading, from an upgraded copy, and refused when no step upgrades it or when it is newer.
   */
  versions: {
    repo: { files: { "a.md": "a\n" } },
    run: (c) => {
      const git = snapshotGit(c);
      const keeps = (open: () => Refusal | null) => {
        const before = bytes(c.root);
        const refused = open();
        return { refused, kept: JSON.stringify(bytes(c.root)) === JSON.stringify(before), version: storeVersion(dbOf(c.root)) };
      };
      makeStore(c.root, STORE_VERSION + 1);
      const newer = keeps(() => refusal(c, git, { running: () => true }));
      rmSync(dirname(dbOf(c.root)), { recursive: true });
      makeStore(c.root);
      const asked: string[] = [];
      const runner = keeps(() => refusal(c, git, { version: STORE_VERSION + 1, running: (at) => (asked.push(at), true) }));
      const older = keeps(() => refusal(c, git, { version: STORE_VERSION + 1 }));
      const before = bytes(c.root);
      let stepped = 0;
      let upgraded: number[] = [];
      const store: BacklogStore = openClone(c.root, { git, version: STORE_VERSION + 1, readOnly: true, running: () => true, steps: { [STORE_VERSION]: () => void stepped++ }, upgraded: (u) => void (upgraded = [u.from, u.to]) });
      let copy: { stepped: number; upgraded: number[]; all: unknown; refusal: string | null; kept: boolean; version: number };
      try {
        const applied = store.apply({ kind: "settings-merge-counted" }, "runner");
        copy = { stepped, upgraded, all: store.all(), refusal: applied.ok ? null : applied.refusal, kept: false, version: 0 };
      } finally {
        store.close();
      }
      copy = { ...copy, kept: JSON.stringify(bytes(c.root)) === JSON.stringify(before), version: storeVersion(dbOf(c.root)) };
      const noStep = refusal(c, git, { version: STORE_VERSION + 1, readOnly: true, running: () => true });
      rmSync(dirname(dbOf(c.root)), { recursive: true });
      makeStore(c.root, STORE_VERSION + 1);
      const newerRead = refusal(c, git, { readOnly: true });
      return { newer, runner, asked, older, copy, noStep, newerRead };
    },
  },
  /** One database, opened from the clone's main checkout with the caller's clock, and from a worktree in `wt`. */
  worktree: {
    repo: { files: { "a.md": "a\n" } },
    setup: ({ git }) => void git("worktree", "add", "-q", "-b", "side", "wt"),
    run: (c) => {
      const git = snapshotGit(c);
      mkdirSync(dirname(dbOf(c.root)), { recursive: true });
      makeStore(c.root);
      const main = openClone(c.root, { git, now: () => new Date("2026-12-07T10:00:00.000Z") });
      const side = openClone(join(c.root, "wt"), { git });
      try {
        const applied = main.apply(SET, "user");
        return { calls: git.calls, at: applied.ok ? applied.event.at : applied.refusal, priority: side.story(storyId("tidy-up"))?.priority?.value, sameEvents: JSON.stringify(side.events()) === JSON.stringify(applied.ok ? [applied.event] : []) };
      } finally {
        main.close();
        side.close();
      }
    },
  },
});
