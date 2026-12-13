/**
 * The git scenes of `backlog-legacy.ts` (`git-scene.ts`): `readLegacy` on the legacy fixture's repository
 * (`backlog-legacy-fixture.ts`); on one story and one epic whose priorities dated commits set, with run branches on the
 * remote; on files no commit holds; in a repository with no commit; in a folder in no repository, twins included; and
 * on a repository each of whose reads git refuses in turn. `legacyRepo` is the setup that copies the fixture's
 * repository into a scene's root, here and in `backlog-migrate`'s scenes.
 */
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { storyText } from "../backlog.ts";
import { type Legacy, readLegacy } from "../backlog-legacy.ts";
import { legacyFixture, type LegacyFixtureOptions } from "../backlog-legacy-fixture.ts";
import { mainCheckout } from "../checkouts.ts";
import { defineScenes, type SceneSetup } from "../git-scene.ts";
import type { GitRun } from "../git-run.ts";
import { DONE_STORIES_DIR, EPICS_READY_DIR, EPICS_REFINING_DIR, STORIES_DIR, storyId } from "../plan-paths.ts";

/**
 * A scene's setup that makes its root the legacy fixture's repository built with `opts`: its files, its dated history,
 * its remote branches and its cloud record. The fixture builds it with its own git, only when recording.
 */
export function legacyRepo(opts: LegacyFixtureOptions = {}): (s: SceneSetup) => void {
  return ({ root }) => {
    const fixture = legacyFixture(opts);
    try {
      rmSync(join(root, ".git"), { recursive: true, force: true });
      cpSync(fixture.root, root, { recursive: true });
    } finally {
      rmSync(fixture.root, { recursive: true, force: true });
    }
  };
}

/** `run`, keeping each call's arguments, joined, in `calls`. */
export function logged(run: GitRun): GitRun & { calls: string[] } {
  const calls: string[] = [];
  return Object.assign((cwd: string, ...args: string[]) => (calls.push(args.join(" ")), run(cwd, ...args)), { calls });
}

/** A story file of id `id` with `priority`, in the shape the files had before the store. */
export const storyFile = (id: string, status: "todo" | "done", priority: number | null): string => storyText({ status, epic: null, priority, after: [], related: [], size: 1, defer_until: null, id: storyId(id), body: "A story.\n" });
/** Epic `paced.md` with `priority`. */
export const epicFile = (priority: number): string => `# paced.md\n\n**Priority:** ${priority}\n**Depends on:** nothing\n\n## Summary\n\nWhat the epic is for.\n`;

/** The lone story and the epic `paced.md` the small scenes read, by path. */
export const STORY = `${STORIES_DIR}/lone.md`;
const LONE = { [STORY]: storyFile("lone", "todo", 3), [`${EPICS_READY_DIR}/paced.md`]: epicFile(2) };

/** What a read gives of the story's and the epic's priority and first commit, and the rest of what is read beside them. */
export const read = (legacy: Legacy) => ({
  stories: legacy.stories.map((s) => [s.id, s.priority, s.created]),
  epics: legacy.epics.map((e) => [e.file, e.priority, e.created]),
  undated: legacy.undated,
  blocking: legacy.blocking,
  problems: legacy.problems,
});

/** Writes `files` under `root`, making their folders. */
function put(root: string, files: Readonly<Record<string, string>>): void {
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(root, path, ".."), { recursive: true });
    writeFileSync(join(root, path), text);
  }
}

/** What `read` threw, or null. */
function thrown(read: () => unknown): string | null {
  try {
    read();
    return null;
  } catch (e) { // fallback: the error is what the scene reports
    return String(e);
  }
}

export const SCENES = defineScenes("backlog-legacy", {
  /** The fixture's repository, read; the git commands asked and the checkout's status after. */
  fixture: {
    repo: {},
    setup: legacyRepo(),
    run: (c) => {
      const git = logged(c.git);
      const legacy = readLegacy(mainCheckout(c.root), git);
      return { legacy, calls: git.calls, status: c.git(c.root, "status", "--porcelain").out };
    },
  },
  /**
   * The story, committed with no priority on Dec 31, given priority 3 by the runner's UI on Jan 1; the epic added in
   * `refining/` by the user on Jan 1, moved to `ready/` with a new priority by an agent on Jan 2; and the remote's
   * `main` and run branches `a` and `b`. Each commit's committer time is its author time.
   */
  history: {
    repo: {},
    setup: ({ git, write }) => {
      const commit = (at: string, message: string): void => void (git("add", "-A"), git("commit", "-q", "--date", at, "-m", message));
      write({ [STORY]: storyFile("lone", "todo", null) });
      commit("2025-12-31T10:00:00Z", "backlog: a story");
      write({ [`${EPICS_REFINING_DIR}/paced.md`]: epicFile(5) });
      commit("2026-01-01T10:00:00Z", "backlog: an epic");
      write({ [STORY]: storyFile("lone", "todo", 3) });
      commit("2026-01-01T10:00:00Z", "lone.md: priority 3 (runner UI)");
      git("rm", "-q", `${EPICS_REFINING_DIR}/paced.md`);
      write({ [`${EPICS_READY_DIR}/paced.md`]: epicFile(2) });
      commit("2026-01-02T10:00:00Z", "refine the backlog\n\nCo-Authored-By: Claude <noreply@anthropic.com>");
      // The recording's git dates every commit alike: each commit is made again with its author time.
      git("rebase", "-q", "--committer-date-is-author-date", "--root");
      for (const branch of ["main", "run/b", "run/a"]) git("update-ref", `refs/remotes/origin/${branch}`, "HEAD");
      git("symbolic-ref", "refs/remotes/origin/HEAD", "refs/remotes/origin/main");
    },
    run: (c) => {
      const git = logged(c.git);
      return { read: read(readLegacy(mainCheckout(c.root), git)), calls: git.calls };
    },
  },
  /** The story and the epic in a repository whose one commit holds neither. */
  untracked: {
    repo: { files: { "a.md": "a\n" } },
    run: (c) => {
      put(c.root, LONE);
      return read(readLegacy(mainCheckout(c.root), c.git));
    },
  },
  /** The story and the epic in a repository with no commit, which has fetched the remote's run branch `x`. */
  noCommit: {
    repo: {},
    setup: ({ git }) => void git("update-ref", "refs/remotes/origin/run/x", git("commit-tree", git("write-tree"), "-m", "fetched")),
    run: (c) => {
      put(c.root, LONE);
      const git = logged(c.git);
      return { read: read(readLegacy(mainCheckout(c.root), git)), calls: git.calls };
    },
  },
  /**
   * A folder in no repository (with an empty `.git` folder, which `mainCheckout` takes): the story and the epic; then
   * a story in both story folders and the epic in both epic folders.
   */
  noRepo: {
    repo: null,
    run: (c) => {
      mkdirSync(join(c.root, ".git"));
      put(c.root, LONE);
      const git = logged(c.git);
      const lone = read(readLegacy(mainCheckout(c.root), git));
      rmSync(join(c.root, "docs"), { recursive: true });
      put(c.root, {
        [`${STORIES_DIR}/both.md`]: storyFile("both", "todo", 3),
        [`${DONE_STORIES_DIR}/both.md`]: storyFile("both", "done", 8),
        [`${STORIES_DIR}/single.md`]: storyFile("single", "todo", null),
        [`${EPICS_READY_DIR}/paced.md`]: epicFile(2),
        [`${EPICS_REFINING_DIR}/paced.md`]: epicFile(7),
      });
      return { lone, calls: git.calls, twins: readLegacy(mainCheckout(c.root), c.git) };
    },
  },
  /**
   * The story and the epic committed, each read refused in turn: `rev-parse --verify HEAD` on a `packed-refs` git
   * cannot parse, `branch -r` on a sort key git does not know, and `log` on a `HEAD` whose commit is gone.
   */
  fails: {
    repo: { files: LONE },
    run: (c) => {
      const root = mainCheckout(c.root);
      writeFileSync(join(root, ".git", "packed-refs"), "# pack-refs with: peeled fully-peeled sorted \nnot a line\n");
      const head = thrown(() => readLegacy(root, c.git));
      rmSync(join(root, ".git", "packed-refs"));
      c.git(root, "config", "branch.sort", "nonsense");
      const branches = thrown(() => readLegacy(root, c.git));
      c.git(root, "config", "--unset", "branch.sort");
      const id = c.git(root, "rev-parse", "HEAD").out;
      // force: under replay there is no object store, and git's recorded answer says the commit is gone.
      rmSync(join(root, ".git", "objects", id.slice(0, 2), id.slice(2)), { force: true });
      return { head, branches, log: thrown(() => readLegacy(root, c.git)) };
    },
  },
});
