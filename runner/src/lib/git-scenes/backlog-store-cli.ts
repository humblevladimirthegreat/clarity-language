/**
 * The git scenes of the backlog command line (`runner/src/backlog.ts`'s `run`) over a clone's own store file, with no
 * store provided (`git-scene.ts`): a clone with no database, a migrate dry run, a database rebuilt from its backup, a
 * story in the cloud, and a database newer than the code. Each repo holds the backlog's files in one commit on `main`;
 * the database is in its git folder, which neither the recording's tree nor its hashes read, and each run makes it.
 * Named for its test, `backlog-store-cli.test.ts`. The backlog fixture lives here, so the scene's hash covers it.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, sep } from "node:path";

import { type Outcome, run } from "../../backlog.ts";
import { type Story, type StoryState, storyText } from "../backlog.ts";
import { backlogRules } from "../backlog-commands.ts";
import { type StoryFile, storyFileSchema, storyFileText } from "../backlog-files.ts";
import { openClone } from "../backlog-store-clone.ts";
import { createStore, openStore, type StoreDump, storePath } from "../backlog-store.ts";
import { forgetStore, provideStore, storeFor } from "../backlog-store-for.ts";
import { SEED_VERSION, seedCloud, seedRoot } from "../backlog-store-seed.ts";
import { type MainCheckout, mainCheckout } from "../checkouts.ts";
import { defineScenes, type SceneContext } from "../git-scene.ts";
import type { GitInputRun, GitRun } from "../git-run.ts";
import { AGENT_DECISIONS_LEDGER, EPICS_DIR, STORIES_DIR, storyDir, storyId } from "../plan-paths.ts";
import { AGENT_DECISIONS_HEADER } from "../agent-decisions.ts";
import { snapshotGit } from "./backlog-snapshot.ts";

const DEFAULT_ENV = "BACKLOG_STORE_DEFAULT";

type StorySpec = Partial<Omit<Story, "id" | "body">>;

/** A story in epic `e.md` unless `epic: null`; ready by default (todo, priority 1). */
export function story(id: string, spec: StorySpec = {}): Story {
  return { status: "todo", epic: "e.md", priority: 1, after: [], related: [], size: 1, defer_until: null, ...spec, id: storyId(id), body: "The part.\n\n## Definition of Done\n\n- The part is done.\n" };
}

/** What of `s` its file holds: every field but the record's. */
function fileOf(s: Story): StoryFile {
  const { status, priority: _priority, skipRetro: _skipRetro, created: _created, id, body, ...front } = s;
  const set = Object.fromEntries(Object.entries(front).filter(([, value]) => value !== undefined));
  return { ...storyFileSchema.parse(set), id, body, done: status === "done" };
}

const EPICS: Record<string, number | null> = { "e.md": 1, "f.md": 2 };

/** The backlog's files by path: epics `e.md` and `f.md`, READY, and each story's file in the folder for its status, holding no state. */
function backlogTexts(stories: Story[]): Record<string, string> {
  const texts: Record<string, string> = {};
  for (const name of Object.keys(EPICS)) texts[join(EPICS_DIR, name)] = `# ${name}\n\n**Status:** READY\n\n## Problem\n`;
  for (const s of stories) texts[join(storyDir(s.status === "done"), `${s.id}.md`)] = storyFileText(fileOf(s));
  return texts;
}

/** A backlog with a pick, a story that waits on it, one under way, one done and one nobody has sized or ranked. */
export const RESTORED = [
  story("a"),
  story("b", { priority: 2, after: ["a"] }),
  story("c", { epic: "f.md", status: "running" }),
  story("d", { status: "done" }),
  story("u", { epic: null, priority: null, size: null }),
];

/** Two stories of one epic. */
const TWO = [story("a"), story("b", { priority: 2 })];

/** The clock of the store a scene writes through, so its events and the snapshot's commits are the same on every run. */
const AT = (): Date => new Date("2026-12-07T10:00:00.000Z");

/** What a scene's run works with: the command line in its clone, the git it runs, and the clone's database. */
type Clone = {
  root: MainCheckout;
  /** The scene's git, with its `input` for the snapshot's commands, keeping each command it ran once in `ran`. */
  via: GitRun & { input: GitInputRun };
  ran: string[];
  cli: (...argv: string[]) => Outcome;
  database: () => string;
  /** The files beside the database, none where its folder was never made. */
  storeFiles: () => string[];
  /** Every file of the backlog with its text, by its path. */
  backlogFiles: () => Record<string, string>;
  /** Makes the database at `version`, with a record for each of `stories` and each epic's priority, the stories of `cloud` in the cloud; returns what it holds. */
  makeStore: (stories: Story[], states?: Record<string, StoryState>, version?: number, cloud?: string[]) => StoreDump;
};

/**
 * Runs `body` in the scene's clone, with the clone's own store allowed whatever the environment says (both put back
 * after), and the folders of both story kinds made.
 */
function inClone<T>(c: SceneContext, body: (k: Clone) => T): T {
  const root = mainCheckout(c.root);
  const setting = process.env[DEFAULT_ENV];
  delete process.env[DEFAULT_ENV];
  for (const done of [false, true]) mkdirSync(join(root, storyDir(done)), { recursive: true });
  const ran: string[] = [];
  const via = Object.assign((cwd: string, ...args: string[]) => {
    const line = args.join(" ");
    if (!ran.includes(line)) ran.push(line);
    return c.git(cwd, ...args);
  }, { input: snapshotGit(c).input });
  let file: string | undefined;
  const database = (): string => {
    file ??= storePath(root, via);
    if (!file.startsWith(join(root, ".git") + sep)) throw new Error(`${file} is not in the clone's git folder`);
    return file;
  };
  try {
    return body({
      root,
      via,
      ran,
      cli: (...argv) => run(argv, root, {}, via),
      database,
      storeFiles: () => (existsSync(dirname(database())) ? readdirSync(dirname(database())).sort() : []),
      backlogFiles: () =>
        Object.fromEntries(readdirSync(join(root, "docs", "backlog"), { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => [join(e.parentPath, e.name), readFileSync(join(e.parentPath, e.name), "utf8")])),
      makeStore: (stories, states = {}, version = SEED_VERSION, cloud = []) => {
        const seeded = seedRoot(root, stories, states, EPICS);
        for (const id of cloud) seedCloud(root, id);
        const dump = { ...seeded.dump(), version };
        seeded.close();
        forgetStore(root);
        createStore(database(), backlogRules, dump, { version }).close();
        return dump;
      },
    });
  } finally {
    forgetStore(root);
    if (setting === undefined) delete process.env[DEFAULT_ENV];
    else process.env[DEFAULT_ENV] = setting;
  }
}

/** What the database at `file` holds, read through a connection of its own. */
function held(file: string, version = SEED_VERSION): StoreDump {
  const store = openStore(file, backlogRules, { version });
  try {
    return store.dump();
  } finally {
    store.close();
  }
}

export const SCENES = defineScenes("backlog-store-cli", {
  /** No database, and a story file with its status in its frontmatter, as a clone never migrated holds it: `next`, twice. */
  unmigrated: {
    repo: { files: { ...backlogTexts([story("a")]), [join(STORIES_DIR, "b.md")]: storyText(story("b", { priority: 2 })) } },
    run: (c) => inClone(c, (k) => ({ next: k.cli("next"), explain: k.cli("next", "--explain"), database: k.database(), files: k.storeFiles(), ran: k.ran })),
  },
  /** No database, a story file with no frontmatter, and no branch on origin: the migrate dry run. */
  migrate: {
    repo: { files: backlogTexts([story("a")]) },
    run: (c) =>
      inClone(c, (k) => {
        writeFileSync(join(k.root, STORIES_DIR, "bad.md"), "no frontmatter here\n");
        return { migrate: k.cli("migrate"), files: k.storeFiles() };
      }),
  },
  /**
   * A database of `RESTORED` with two writes through the command line, backed up to origin, deleted, and restored:
   * what `next --explain`, `refine` and `state-log` print before and after. The agent decisions ledger, with no line,
   * is there for `refine`.
   */
  restore: {
    repo: { files: { ...backlogTexts(RESTORED), [AGENT_DECISIONS_LEDGER]: `${AGENT_DECISIONS_HEADER.join("\n")}\n` }, message: "fixture" },
    origin: true,
    run: (c) =>
      inClone(c, (k) => {
        k.makeStore(RESTORED, { c: { phases: ["P1", "P2"], phase: "P2", rest: true, finished: ["P1"] } });
        // The command line writes through this store, whose clock is the scene's: its events go into the snapshot.
        const store = openClone(k.root, { git: { run: k.via, input: k.via.input }, now: AT, version: SEED_VERSION });
        provideStore(k.root, store);
        const views = () => ({ next: k.cli("next", "--explain"), refine: k.cli("refine"), log: k.cli("state-log") });
        const writes = [k.cli("priority", "u", "3").code, k.cli("skip-retro", "b", "on").code];
        const before = views();
        const backup = k.cli("backup");
        store.close();
        forgetStore(k.root);
        for (const suffix of ["", "-wal", "-shm"]) rmSync(k.database() + suffix, { force: true });
        const lost = k.cli("next", "--explain").code;
        const restored = k.cli("restore");
        return { writes, before, backup, lost, restored, files: k.storeFiles(), after: views() };
      }),
  },
  /** A database where story `a` is in the cloud: `turn-down`, then `priority` and `skip-retro`, then `next`. */
  cloud: {
    repo: { files: backlogTexts(TWO) },
    run: (c) =>
      inClone(c, (k) => {
        const files = k.backlogFiles();
        const dump = k.makeStore(TWO, {}, SEED_VERSION, ["a"]);
        // This process's store for the folder, found with the scene's git as `next` finds it: `turn-down` would find it with the real git.
        storeFor(k.root, { git: k.via });
        const turnDown = k.cli("turn-down", "a", "not worth it");
        const afterTurnDown = held(k.database());
        const filesKept = JSON.stringify(k.backlogFiles()) === JSON.stringify(files);
        const priority = k.cli("priority", "a", "3").code;
        const ranked = held(k.database());
        const skipRetro = k.cli("skip-retro", "a", "on").code;
        const skipped = held(k.database());
        return { dump, turnDown, afterTurnDown, filesKept, priority, ranked, skipRetro, skipped, next: k.cli("next").lines, ran: k.ran };
      }),
  },
  /** A database a version newer than the code: every command, then what is left. */
  newer: {
    repo: { files: backlogTexts(TWO) },
    run: (c) =>
      inClone(c, (k) => {
        const files = k.backlogFiles();
        const newer = SEED_VERSION + 1;
        const dump = k.makeStore(TWO, {}, newer);
        const bytes = readFileSync(k.database()).toString("base64");
        const commands = [["next"], ["next", "--explain"], ["ready"], ["show", "a"], ["refine"], ["state-log"], ["priority", "a", "3"], ["skip-retro", "a", "on"], ["new", "n", "--effort", "high", "--no-cloud", "--part", "The whole spec."], ["backup"]];
        const outcomes = commands.map((argv) => [argv.join(" "), k.cli(...argv)] as const);
        return {
          newer,
          outcomes,
          bytesKept: readFileSync(k.database()).toString("base64") === bytes,
          storeFiles: k.storeFiles(),
          filesKept: JSON.stringify(k.backlogFiles()) === JSON.stringify(files),
          ran: k.ran,
          heldKept: JSON.stringify(held(k.database(), newer)) === JSON.stringify(dump),
        };
      }),
  },
});
