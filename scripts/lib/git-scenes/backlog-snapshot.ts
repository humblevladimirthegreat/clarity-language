/**
 * The git scenes of `backlog-snapshot.ts` (`git-scene.ts`): snapshots committed to the ref and read back, each
 * command of a commit failing on a ref or an object store real git refuses, and the ref pushed to and fetched from a
 * bare origin. The dumps live here, so the scene's hash covers them; the test imports them from here.
 * `snapshotGit` is the `SnapshotGit` a scene hands a snapshot module, here and in the other backlog store scenes.
 */
import { copyFileSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { commitSnapshot, dumpToFiles, fetchSnapshot, hasSnapshot, pushSnapshot, readSnapshot, readSnapshotEvents, SNAPSHOT_REF, type SnapshotDump, type SnapshotGit } from "../backlog-snapshot.ts";
import { defineScenes, must, type SceneContext } from "../git-scene.ts";

/** A dump with its keys out of order, text outside ASCII, and events in two months. */
export const DUMP: SnapshotDump = {
  version: 3,
  stories: {
    "b-story": { state: "ready", priority: { value: 2, by: "user", at: "2026-11-30T10:00:00.000Z" }, id: "b-story" },
    "a-story": { z: 1, a: [{ y: true, b: null }, []], note: "naïve — two\nlines", empty: {} },
  },
  epics: { "some-epic.md": { priority: null, created: "2026-10-30" } },
  events: [
    { seq: 1, at: "2026-11-30T23:59:59.000Z", by: "user", subject: { kind: "story", id: "a-story" }, command: { type: "add", id: "a-story" } },
    { seq: 2, at: "2026-12-01T00:00:00.000Z", by: "runner", subject: { kind: "epic", id: "some-epic.md" }, command: { type: "prioritize", value: 1 } },
    { seq: 3, at: "2026-12-09T08:30:00.000Z", by: "ui", subject: { kind: "story", id: "b-story" }, command: { type: "prioritize", value: 2 } },
  ],
};

/** `DUMP` after one more event, whose time falls in the earlier month, and a change to one story. */
export const LATER: SnapshotDump = {
  ...DUMP,
  stories: { ...DUMP.stories, "b-story": { id: "b-story", state: "done" } },
  events: [...DUMP.events, { seq: 4, at: "2026-11-30T23:59:59.500Z", by: "runner", subject: { kind: "story", id: "b-story" }, command: { type: "finish" } }],
};

/** Files no dump makes: CRLF text and a path outside ASCII, which the snapshot keeps byte for byte. */
export const ODD_FILES: ReadonlyMap<string, string> = new Map([["version.json", "{}\n"], ["stories/s.json", "naïve\r\n"], ["notes/é.json", "\"é\"\n"]]);

/** Where `snapshotGit` copies the files `hash-object --stdin-paths` is given, in the scene's root. */
export const BLOBS_DIR = ".snapshot-blobs";

/**
 * The `SnapshotGit` of a scene: the context's `gitRaw` and `gitInput`, keeping each call's arguments in `calls`.
 * `commitSnapshot` hands `hash-object --stdin-paths` files in a folder `mkdtemp` names at random outside the repo,
 * which neither the recording's placeholders nor its tree hash reach: each such call gets the same files copied to
 * `BLOBS_DIR` in the root instead, so the call is the same on every run and the tree hash holds the files' text. The
 * paths the module gave are kept in `scratch`, and the copies are removed after the call.
 */
export function snapshotGit(c: SceneContext): SnapshotGit & { calls: string[][]; scratch: string[] } {
  const calls: string[][] = [];
  const scratch: string[] = [];
  return {
    calls,
    scratch,
    run: (cwd, ...args) => {
      calls.push(args);
      return c.gitRaw(cwd, ...args);
    },
    input: (cwd, input, ...args) => {
      calls.push(args);
      if (!args.includes("--stdin-paths")) return c.gitInput(cwd, input, ...args);
      const paths = input.split("\n").filter(Boolean);
      scratch.push(...paths);
      const copies = paths.map((path, i) => join(c.root, BLOBS_DIR, String(i)));
      mkdirSync(join(c.root, BLOBS_DIR), { recursive: true });
      paths.forEach((path, i) => copyFileSync(path, copies[i]!));
      try {
        return c.gitInput(cwd, copies.map((p) => `${p}\n`).join(""), ...args);
      } finally {
        rmSync(join(c.root, BLOBS_DIR), { recursive: true, force: true });
      }
    },
  };
}

/** Whether every scratch path the module gave is outside `root` and gone. */
const scratchGone = (root: string, scratch: string[]): boolean => scratch.length > 0 && scratch.every((p) => !p.startsWith(root) && !existsSync(dirname(p)));

export const SCENES = defineScenes("backlog-snapshot", {
  /**
   * A repo with no snapshot, then `ODD_FILES` committed with no parent, the same files again (no commit), and
   * `LATER`'s files on top, each read back; the checkout's status after.
   */
  commits: {
    repo: { files: { "a.md": "a\n" } },
    run: (c) => {
      const git = snapshotGit(c);
      const none = [readSnapshot(c.root, git), readSnapshotEvents(c.root, git), hasSnapshot(c.root, git)];
      git.calls.length = 0;
      const first = commitSnapshot(c.root, ODD_FILES, "backlog snapshot 1", git);
      const firstCalls = git.calls.splice(0);
      const odd = readSnapshot(c.root, git);
      git.calls.length = 0;
      const same = commitSnapshot(c.root, ODD_FILES, "again", git);
      const sameCalls = git.calls.splice(0);
      const later = commitSnapshot(c.root, dumpToFiles(LATER), "backlog snapshot 2", git);
      const laterCalls = git.calls.splice(0);
      const read = (...args: string[]) => c.git(c.root, ...args).out;
      return {
        none,
        first,
        firstCalls,
        odd,
        same,
        sameCalls,
        later,
        laterCalls,
        files: readSnapshot(c.root, git),
        events: readSnapshotEvents(c.root, git),
        eventTree: git.calls.filter((a) => a[0] === "ls-tree").at(-1),
        has: hasSnapshot(c.root, git),
        head: read("rev-parse", SNAPSHOT_REF),
        parent: read("rev-parse", `${SNAPSHOT_REF}^`),
        status: read("status", "--porcelain=v1", "--untracked-files=all"),
        scratchGone: scratchGone(c.root, git.scratch),
      };
    },
  },
  /**
   * A commit on a ref that names a blob (its tree cannot be read), a tree (no commit can have it as parent), and a
   * ref another writer holds locked, the ref read after each; then a snapshot whose blob is gone from the object store.
   */
  fails: {
    repo: { files: { "a.md": "a\n" } },
    run: (c) => {
      const git = snapshotGit(c);
      const read = (...args: string[]) => c.git(c.root, ...args).out;
      const attempt = (target: string | null) => {
        if (target !== null) read("update-ref", SNAPSHOT_REF, target);
        const result = commitSnapshot(c.root, ODD_FILES, "never", git);
        return { result, ref: read("for-each-ref", "--format=%(objectname)", SNAPSHOT_REF) };
      };
      const blob = read("rev-parse", "HEAD:a.md");
      const tree = read("rev-parse", "HEAD^{tree}");
      const onBlob = attempt(blob);
      const onTree = attempt(tree);
      read("update-ref", "-d", SNAPSHOT_REF);
      mkdirSync(join(c.root, ".git/refs/backlog"), { recursive: true });
      writeFileSync(join(c.root, ".git/refs/backlog/state.lock"), "");
      const locked = attempt(null);
      rmSync(join(c.root, ".git/refs/backlog/state.lock"));
      const made = commitSnapshot(c.root, ODD_FILES, "backlog snapshot", git);
      const id = read("rev-parse", `${SNAPSHOT_REF}:version.json`);
      // force: under replay there is no object store, and git's recorded answer says the blob is missing.
      rmSync(join(c.root, ".git/objects", id.slice(0, 2), id.slice(2)), { force: true });
      let missing = "";
      try {
        readSnapshot(c.root, git);
      } catch (e) { // fallback: the error is what the scene reports
        missing = (e as Error).message;
      }
      return { blob, tree, onBlob, onTree, locked, made, missing, scratchGone: scratchGone(c.root, git.scratch) };
    },
  },
  /** A folder that is no repo: every read and the commit fail on the ref's read. */
  noRepo: {
    repo: null,
    run: (c) => {
      const git = snapshotGit(c);
      const thrown = (read: () => unknown): string => {
        try {
          read();
          return "";
        } catch (e) { // fallback: the error is what the scene reports
          return (e as Error).message;
        }
      };
      return { commit: commitSnapshot(c.root, ODD_FILES, "never", git), read: thrown(() => readSnapshot(c.root, git)), has: thrown(() => hasSnapshot(c.root, git)), calls: git.calls };
    },
  },
  /**
   * The ref fetched before origin has one, pushed, fetched again; then a snapshot this clone builds on nothing while
   * origin holds the first, so neither the push nor the fetch is a fast-forward; then an origin that is gone.
   */
  remote: {
    repo: { files: { "a.md": "a\n" } },
    origin: true,
    run: (c) => {
      const git = snapshotGit(c);
      const both = () => ({ push: pushSnapshot(c.root, git), fetch: fetchSnapshot(c.root, git) });
      const before = fetchSnapshot(c.root, git);
      commitSnapshot(c.root, dumpToFiles(DUMP), "backlog snapshot 1", git);
      const pushed = both();
      const originRef = c.git(c.origin!, "rev-parse", SNAPSHOT_REF).out;
      must(c.git(c.root, "update-ref", "-d", SNAPSHOT_REF));
      commitSnapshot(c.root, dumpToFiles(LATER), "elsewhere", git);
      const diverged = both();
      must(c.git(c.root, "remote", "set-url", "origin", join(c.root, "gone")));
      const gone = both();
      return { before, pushed, originRef, head: c.git(c.root, "rev-parse", SNAPSHOT_REF).out, diverged, gone, calls: git.calls.filter((a) => a[0] === "push" || a[0] === "fetch").slice(0, 2) };
    },
  },
});
