/**
 * Git scenes and their recordings ([lean tests](../../docs/meta/testing.md#lean-tests)). A module's scenes, in
 * `scripts/lib/git-scenes/<module>.ts`, each build a repo and call the module on it; `npm run record-git`
 * (`git-record.ts`) runs them on real git and writes what git answered to `scripts/lib/git-answers/<module>.json`,
 * and a test replays a scene from that file with no git (`git-replay.ts`). This file holds the types both sides
 * share, the recording's paths, and the stale-recording check, and starts no process.
 */
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

import { REPO_ROOT } from "../../src/repo-paths.ts";
import type { GitFailure, GitInputRun, GitResult, GitRun } from "./git-run.ts";
import type { TestRepoOptions } from "./test-repo.ts";

/** The runners a scene's run hands the module: as `git-run.ts` exports them, and `cleanGit`'s. */
export type SceneRunners = {
  git: GitRun;
  gitRaw: GitRun;
  gitInput: GitInputRun;
  clean: { git: GitRun; gitRaw: GitRun; gitInput: GitInputRun };
};

/** The runner a call went through, as a recording names it. */
export type RunnerName = "git" | "gitRaw" | "gitInput" | "clean.git" | "clean.gitRaw" | "clean.gitInput";

/**
 * What a scene's run gets: the runners, the repo's root (the replay's own folder under replay), and its bare `origin`
 * when the scene has one (an empty folder under replay).
 */
export type SceneContext = SceneRunners & { root: string; origin?: string };

/**
 * What a scene's setup gets, only when recording: the repo's root and its bare `origin` when it has one, git there
 * (its stdout, trimmed; a failure throws; `-C <origin>` runs it in the origin), and writing files, or writing and
 * committing them (`git add -A`, then `git commit`).
 */
export type SceneSetup = {
  root: string;
  origin?: string;
  git: (...args: string[]) => string;
  write: (files: Readonly<Record<string, string>>) => void;
  commit: (files: Readonly<Record<string, string>>, message?: string) => void;
};

/** A part of git's output that differs from run to run, replaced by `as` in the recording; `why` says what varies. */
export type Vary = { pattern: RegExp; as: string; why: string };

/** A path of a scene's tree that neither its snapshot nor a call's tree hash reads, and why: a file that differs from run to run (a SQLite store). */
export type Ignore = { path: string; why: string };

/**
 * One scene: the repo it starts from (`testRepo`'s options; `null` for a folder that is no repo), with `origin` a bare
 * remote holding its first commit that `main` tracks, as `testClone` makes (the repo then needs `files`), the setup that
 * builds the rest with real git (run only when recording, and not recorded), and the run, whose git calls are
 * recorded and replayed. The run returns what the test asserts on, or a promise of it (`replayAsync`).
 */
export type Scene<T = unknown> = {
  repo?: TestRepoOptions | null;
  origin?: boolean;
  setup?: (s: SceneSetup) => void;
  run: (c: SceneContext) => T | Promise<T>;
  vary?: readonly Vary[];
  ignore?: readonly Ignore[];
};

/** A module's scenes, by name. */
export type SceneSet<S extends Record<string, Scene<any>> = Record<string, Scene<any>>> = { module: string; scenes: S };

/** A step of a scene's run that must succeed, such as a ref a test moves: its output, or a throw that stops the recording. */
export function must(result: GitResult): string {
  if (!result.ok) throw new Error(`a scene's git step failed (${result.reason}): ${result.out}`);
  return result.out;
}

/** What `f` returns, or the message of the `Error` it throws: a scene's way to record a refusal as its result. */
export function caught<T>(f: () => T): T | string {
  try {
    return f();
  } catch (error) {
    if (!(error instanceof Error)) throw error;
    return error.message;
  }
}

/** `run`'s git, each call's arguments kept in `calls`. */
export function logged(run: GitRun): { git: GitRun; calls: string[] } {
  const calls: string[] = [];
  return { calls, git: (cwd, ...args) => (calls.push(args.join(" ")), run(cwd, ...args)) };
}

/** The message `f` throws. */
export function thrown(f: () => unknown): string {
  try {
    f();
  } catch (e) {
    if (!(e instanceof Error)) throw e;
    return e.message;
  }
  throw new Error("expected a throw");
}

/** A setup's step: leaves the committed file `path` in conflict in the index, `main` and a branch `theirs` having each changed it, with no merge under way. */
export function leaveConflict({ git, commit }: SceneSetup, path: string): void {
  git("switch", "-q", "-c", "theirs");
  commit({ [path]: "theirs\n" });
  git("switch", "-q", "main");
  commit({ [path]: "ours\n" });
  git("read-tree", "-m", "main~1", "main", "theirs");
}

/** The scenes of `module`, the base name of its scene file in `scripts/lib/git-scenes/`. */
export function defineScenes<S extends Record<string, Scene<any>>>(module: string, scenes: S): SceneSet<S> {
  return { module, scenes };
}

/** One recorded call: its runner, folder, arguments and input, with the placeholders, and git's answer. */
export type RecordedCall = {
  runner: RunnerName;
  cwd: string;
  args: string[];
  input?: string;
  ok: boolean;
  out: string;
  reason?: GitFailure;
  /** The hash of the working tree's files just before the call (`filesHash`), so an answer holds only for the files git saw. */
  tree: string;
};

/** A call as a failure or a difference names it: its runner when not plain `git`, its arguments, folder and input. */
export const callLine = (c: Pick<RecordedCall, "runner" | "cwd" | "args" | "input">): string =>
  `${c.runner === "git" ? "" : `[${c.runner}] `}git ${c.args.join(" ")} (in ${c.cwd})${c.input === undefined ? "" : ` with input ${JSON.stringify(c.input)}`}`;

/** The repo's working tree after the setup: its `.git` (a folder, a file's text, or none) and its other files' text. */
export type RecordedTree = { dotGit: "folder" | "none" | { file: string }; files: Record<string, string> };

/** One scene's recording. */
export type RecordedScene = { tree: RecordedTree; calls: RecordedCall[] };

/** A module's recording: the git that made it, the hash of its scene file, and each scene's recording. */
export type Recording = { git: string; sceneHash: string; scenes: Record<string, RecordedScene> };

/** The placeholder for the scene's repo root in a recording. */
export const ROOT_MARK = "<root>";
/** The placeholder for a scene's bare origin in a recording. */
export const ORIGIN_MARK = "<origin>";
/** The placeholder for the system's temp folder in a recording. */
export const TMP_MARK = "<tmp>";

/**
 * `text` with each place `folder` starts a path replaced by `mark`: never inside a longer name, so the temp folder
 * `/tmp` stays in `/workspaces/x/tmp/a` and the root `/tmp/r` in `/tmp/r2`; a dot may follow, as at a sentence's end.
 */
function markFolder(text: string, folder: string, mark: string): string {
  const escaped = folder.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  // Not after `>`: a folder right after a mark already placed (`<root>/tmp/…`) is a path inside it.
  return text.replace(new RegExp(`(?<![\\w.>-])${escaped}(?![\\w-])`, "g"), mark);
}

/** `text` with the scene's folders as their placeholders: the root, then the origin, then the temp folder that holds both. */
export function markFolders(text: string, root: string, origin: string | undefined, tmp: string): string {
  const marked = markFolder(text, root, ROOT_MARK);
  return markFolder(origin === undefined ? marked : markFolder(marked, origin, ORIGIN_MARK), tmp, TMP_MARK);
}

/** Where the scene files are. */
export const SCENES_DIR = join(REPO_ROOT, "scripts/lib/git-scenes");
/** Where the recordings are. */
export const ANSWERS_DIR = join(REPO_ROOT, "scripts/lib/git-answers");

/** Whether a repo-relative path is a scene file, this project's or the runner's: a `.ts` file right in its `git-scenes/`. */
export const isSceneFile = (rel: string): boolean => /^(?:scripts|runner\/src)\/lib\/git-scenes\/[^/]+\.ts$/.test(rel);
/** Whether a repo-relative path is one that a test's import of it reads through to what it imports in turn: a scene file, or an exported module of the runner's, which only names what other modules hold. */
export const isReadThrough = (rel: string): boolean => isSceneFile(rel) || rel.startsWith(".runner/node_modules/story-runner/src/exports/");
/** The command that records `module` again. */
export const recordCommand = (module: string): string => `npm run record-git -- ${module}`;

/** The files of the working tree at `root`, outside `.git` and the ignored paths, by path from the root, sorted, each text through `norm`. */
export function treeFiles(root: string, ignore: readonly Ignore[], norm: (text: string) => string): Record<string, string> {
  const ignored = (rel: string): boolean => ignore.some((i) => rel === i.path || rel.startsWith(i.path.endsWith("/") ? i.path : `${i.path}/`));
  const files: Record<string, string> = {};
  const walk = (dir: string): void => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      const rel = relative(root, path);
      if (rel === ".git" || ignored(rel)) continue;
      if (entry.isDirectory()) walk(path);
      else files[rel] = norm(readFileSync(path, "utf8"));
    }
  };
  walk(root);
  return Object.fromEntries(Object.entries(files).sort(([a], [b]) => a.localeCompare(b)));
}

/** The hash of a working tree's files, as `treeFiles` gives them: what a recorded call's `tree` holds. */
export function filesHash(files: Readonly<Record<string, string>>): string {
  const h = createHash("sha256");
  for (const [path, text] of Object.entries(files)) h.update(path).update("\0").update(text).update("\0");
  return h.digest("hex").slice(0, 16);
}

/** The hash a recording keeps of its scene file's text. */
export function sceneHash(text: string): string {
  return createHash("sha256").update(text).digest("hex").slice(0, 16);
}

/** The recording of `module` in `dir`; a missing one throws, naming the command that makes it. */
export function readRecording(module: string, dir = ANSWERS_DIR): Recording {
  const file = join(dir, `${module}.json`);
  if (!existsSync(file)) throw new Error(`no git recording of ${module} (${file}): run ${recordCommand(module)}`);
  return JSON.parse(readFileSync(file, "utf8")) as Recording;
}

/** A recording as its file holds it: two-space JSON and a final newline, as `npm run format-json` leaves it. */
export function recordingText(r: Recording): string {
  return `${JSON.stringify(r, null, 2)}\n`;
}

/**
 * Each module whose recording is stale or missing, from the files alone: a scene file with no recording, a
 * recording with no scene file, or a scene file edited since its recording. Each line names the module and the fix.
 */
export function staleRecordings(scenesDir = SCENES_DIR, answersDir = ANSWERS_DIR): string[] {
  const names = (dir: string, ext: string): string[] =>
    existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(ext)).map((f) => f.slice(0, -ext.length)) : [];
  const scenes = names(scenesDir, ".ts");
  const answers = new Set(names(answersDir, ".json"));
  const lines: string[] = [];
  for (const module of scenes) {
    if (!answers.has(module)) lines.push(`${module}: its scenes have no recording; run ${recordCommand(module)}`);
    else if (readRecording(module, answersDir).sceneHash !== sceneHash(readFileSync(join(scenesDir, `${module}.ts`), "utf8")))
      lines.push(`${module}: its scene file changed since it was recorded; run ${recordCommand(module)}`);
    answers.delete(module);
  }
  for (const module of answers) lines.push(`${module}: a recording with no scene file; delete ${join(answersDir, `${module}.json`)}`);
  return lines;
}
