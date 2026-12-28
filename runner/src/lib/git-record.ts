/**
 * Records a module's git scenes on real git (`git-scene.ts`): builds each scene's repo, runs its setup, snapshots the
 * working tree, and runs its run on runners that keep each call and git's answer, with the repo's path and the temp
 * folder replaced by placeholders. `compareRecordings` says how a fresh recording differs from the file's, for
 * `npm run record-git -- --check`. Only `npm run record-git` and its own test run this: a test replays instead.
 */
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { inspect, isDeepStrictEqual } from "node:util";

import { type GitEnv, type GitInputRun, type GitResult, type GitRun, GIT_LOCATION_VARS, gitWithEnv } from "./git-run.ts";
import {
  ANSWERS_DIR,
  callLine,
  markFolders,
  filesHash,
  type Ignore,
  type RecordedCall,
  type RecordedScene,
  type RecordedTree,
  type Recording,
  type RunnerName,
  type Scene,
  type SceneRunners,
  type SceneSet,
  readRecording,
  recordingText,
  SCENES_DIR,
  sceneHash,
  treeFiles,
  type Vary,
} from "./git-scene.ts";
import { testClone, testRepo, writeFiles } from "./test-repo.ts";

/** The dates of every commit a recording makes, so its commit and tree ids are the same on every run. */
export const RECORD_DATES: GitEnv = { GIT_AUTHOR_DATE: "2026-01-01T00:00:00Z", GIT_COMMITTER_DATE: "2026-01-01T00:00:00Z" };

/** The git version that records, as `git --version` prints it. */
export function gitVersion(): string {
  const r = gitWithEnv({}).git(tmpdir(), "--version");
  if (!r.ok) throw new Error(`git --version failed: ${r.out}`);
  return r.out;
}

/** `text` with the root, the origin and the temp folder as placeholders. */
function marker(root: string, origin: string | undefined): (text: string) => string {
  const tmp = realpathSync(tmpdir());
  return (text) => markFolders(text, root, origin, tmp);
}

/** `text` with the root, the origin and the temp folder as placeholders, then each rule of `vary` applied. */
function normaliser(root: string, origin: string | undefined, vary: readonly Vary[]): (text: string) => string {
  const mark = marker(root, origin);
  return (text) => vary.reduce((t, v) => t.replace(v.pattern, v.as), mark(text));
}

/** Throws when a rule of `vary` turns all of a non-empty output into its placeholder: a rule may hide a part, never the whole. */
function refuseWholeOutput(vary: readonly Vary[], out: string, args: string[]): void {
  for (const v of vary) {
    if (out.trim() !== "" && out.replace(v.pattern, v.as).trim() === v.as.trim())
      throw new Error(`the vary rule ${v.pattern} (${v.why}) hides the whole output of git ${args.join(" ")}: a rule may replace a part of it only`);
  }
}

/** The working tree at `root`: its `.git`, and every other file's text by its path from the root. */
function snapshot(root: string, ignore: readonly Ignore[], norm: (text: string) => string): RecordedTree {
  let dotGit: RecordedTree["dotGit"] = "none";
  try {
    dotGit = lstatSync(join(root, ".git")).isDirectory() ? "folder" : { file: norm(readFileSync(join(root, ".git"), "utf8")) };
  } catch (e) { // fallback: no `.git` is the "none" the recording says
    if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
  }
  return { dotGit, files: treeFiles(root, ignore, norm) };
}

/** Runs one scene on real git and gives its recording, once its run has settled. */
export async function recordScene(scene: Scene): Promise<RecordedScene> {
  const vary = scene.vary ?? [];
  if (scene.origin && (scene.repo === null || !scene.repo?.files)) throw new Error("a scene with an origin needs repo files, as testClone does");
  const repo = { ...scene.repo, env: { ...scene.repo?.env, ...RECORD_DATES } };
  const clone = scene.origin ? testClone({ ...repo, files: repo.files! }) : undefined;
  const root = scene.repo === null ? realpathSync(mkdtempSync(join(tmpdir(), "git-scene-"))) : (clone?.root ?? testRepo(repo));
  const origin = clone?.origin;
  try {
    const setupGit = gitWithEnv(RECORD_DATES).git;
    const must = (...args: string[]): string => {
      const r = setupGit(root, ...args);
      if (!r.ok) throw new Error(`scene setup: git ${args.join(" ")} failed (${r.reason}): ${r.out}`);
      return r.out;
    };
    scene.setup?.({
      root,
      ...(origin === undefined ? {} : { origin }),
      git: must,
      write: (files) => writeFiles(root, files),
      commit: (files, message = "edit") => {
        writeFiles(root, files);
        must("add", "-A");
        must("commit", "-q", "--allow-empty", "-m", message);
      },
    });
    const norm = normaliser(root, origin, vary);
    const ignore = scene.ignore ?? [];
    const tree = snapshot(root, ignore, norm);
    const filesNow = (): string => filesHash(treeFiles(root, ignore, norm));
    const calls: RecordedCall[] = [];
    const keep = (runner: RunnerName, cwd: string, args: string[], input: string | undefined, files: string, r: GitResult): GitResult => {
      refuseWholeOutput(vary, marker(root, origin)(r.out), args);
      calls.push({
        runner,
        cwd: norm(cwd),
        args: args.map(norm),
        ...(input === undefined ? {} : { input: norm(input) }),
        ok: r.ok,
        out: norm(r.out),
        ...(r.ok ? {} : { reason: r.reason }),
        tree: files,
      });
      return r;
    };
    // The tree is hashed before git runs: the answer is git's to the files as they were then.
    const wrap = (name: RunnerName, run: GitRun): GitRun => (cwd, ...args) => {
      const files = filesNow();
      return keep(name, cwd, args, undefined, files, run(cwd, ...args));
    };
    const wrapInput = (name: RunnerName, run: GitInputRun): GitInputRun => (cwd, input, ...args) => {
      const files = filesNow();
      return keep(name, cwd, args, input, files, run(cwd, input, ...args));
    };
    const plain = gitWithEnv(RECORD_DATES);
    const clean = gitWithEnv({ ...RECORD_DATES, ...Object.fromEntries(GIT_LOCATION_VARS.map((v) => [v, undefined])) });
    const runners: SceneRunners = {
      git: wrap("git", plain.git),
      gitRaw: wrap("gitRaw", plain.gitRaw),
      gitInput: wrapInput("gitInput", plain.gitInput),
      clean: { git: wrap("clean.git", clean.git), gitRaw: wrap("clean.gitRaw", clean.gitRaw), gitInput: wrapInput("clean.gitInput", clean.gitInput) },
    };
    await scene.run({ ...runners, root, ...(origin === undefined ? {} : { origin }) });
    return { tree, calls };
  } finally {
    rmSync(root, { recursive: true, force: true });
    if (origin !== undefined) rmSync(origin, { recursive: true, force: true });
  }
}

/** Records every scene of `set`; `sceneText` is its scene file's text, whose hash the recording keeps. */
export async function recordScenes(set: SceneSet, sceneText: string, version = gitVersion()): Promise<Recording> {
  const scenes: Record<string, RecordedScene> = {};
  for (const [name, scene] of Object.entries(set.scenes)) {
    try {
      scenes[name] = await recordScene(scene);
    } catch (e) { // fallback: rethrown with the scene's name, so the user knows which scene to fix
      throw new Error(`recording scene "${name}" of ${set.module}: ${(e as Error).message}`, { cause: e });
    }
  }
  return { git: version, sceneHash: sceneHash(sceneText), scenes };
}

/** A call's answer as a line. */
const answerLine = (c: RecordedCall): string => `${c.ok ? "ok" : `failed (${c.reason})`}: ${JSON.stringify(c.out)}`;

/**
 * How `fresh` differs from `recorded`, one line a difference: the git version, the scene file's hash, a scene added or gone, its working
 * tree, and its first call that differs (in what was run, or in git's answer), with both sides.
 */
export function compareRecordings(module: string, recorded: Recording, fresh: Recording): string[] {
  const lines: string[] = [];
  if (recorded.git !== fresh.git) lines.push(`${module}: recorded with ${recorded.git}, and this is ${fresh.git}`);
  if (recorded.sceneHash !== fresh.sceneHash) lines.push(`${module}: its scene file changed since it was recorded`);
  for (const name of Object.keys(recorded.scenes)) if (!(name in fresh.scenes)) lines.push(`${module}, scene "${name}": recorded, and no longer a scene`);
  for (const [name, now] of Object.entries(fresh.scenes)) {
    const was = recorded.scenes[name];
    if (!was) {
      lines.push(`${module}, scene "${name}": not recorded`);
      continue;
    }
    if (!isDeepStrictEqual(was.tree, now.tree)) lines.push(`${module}, scene "${name}": the working tree after the setup differs`);
    const n = Math.max(was.calls.length, now.calls.length);
    for (let i = 0; i < n; i++) {
      const a = was.calls[i];
      const b = now.calls[i];
      if (isDeepStrictEqual(a, b)) continue;
      const at = `${module}, scene "${name}", call ${i + 1}`;
      if (!a) lines.push(`${at}: ${callLine(b!)}, past the end of the recording`);
      else if (!b) lines.push(`${at}: ${callLine(a)} is recorded, and no longer run`);
      else if (callLine(a) !== callLine(b)) lines.push(`${at}: recorded ${callLine(a)}, now ${callLine(b)}`);
      else if (a.tree !== b.tree) lines.push(`${at}: ${callLine(a)}: the files on disk before it differ`);
      else lines.push(`${at}: ${callLine(a)}\n  recorded ${answerLine(a)}\n  now      ${answerLine(b)}`);
      break;
    }
  }
  return lines;
}

/** The modules that have a scene file, by name. */
export function sceneModules(dir = SCENES_DIR): string[] {
  return readdirSync(dir).filter((f) => f.endsWith(".ts")).map((f) => f.slice(0, -3)).sort();
}

/**
 * Runs `body` with what it writes to `console`, `process.stdout` and `process.stderr` held back, so a scene's own output
 * (a lock wait, a snapshot line) stays out of the report; when `body` throws, the held text goes to stderr before the error.
 */
export async function holdingOutput<T>(body: () => Promise<T>): Promise<T> {
  const held: string[] = [];
  const keep = (...args: unknown[]): void => {
    held.push(`${args.map((a) => (typeof a === "string" ? a : inspect(a))).join(" ")}\n`);
  };
  const methods = ["log", "info", "warn", "error", "debug"] as const;
  const saved = methods.map((m) => console[m]);
  const writes = [process.stdout.write, process.stderr.write] as const;
  const hold = ((chunk: string | Uint8Array): boolean => {
    held.push(typeof chunk === "string" ? chunk : Buffer.from(chunk).toString("utf8"));
    return true;
  }) as typeof process.stdout.write;
  for (const m of methods) console[m] = keep;
  process.stdout.write = hold;
  process.stderr.write = hold;
  try {
    return await body();
  } catch (e) { // fallback: rethrown after the held output, which says what the scene did before it failed
    restore();
    process.stderr.write(held.join(""));
    throw e;
  } finally {
    restore();
  }
  function restore(): void {
    methods.forEach((m, i) => (console[m] = saved[i]!));
    [process.stdout.write, process.stderr.write] = writes;
  }
}

/** The last line of a check: the modules that differ, or that every one matches. */
export function checkSummary(differ: readonly string[]): string {
  if (!differ.length) return "every module matches its recording";
  return `${differ.length} ${differ.length === 1 ? "module differs" : "modules differ"}: ${differ.join(", ")}`;
}

/**
 * Records each module's scenes and writes its recording; with `check`, writes nothing and gives each difference from
 * the recorded file instead (`compareRecordings`), then a last line naming the modules that differ (`checkSummary`).
 * `failed` is true when a check found one. What the scenes print is held back (`holdingOutput`).
 */
export async function recordModules(modules: readonly string[], check: boolean, dirs = { scenes: SCENES_DIR, answers: ANSWERS_DIR }): Promise<{ lines: string[]; failed: boolean }> {
  const version = gitVersion();
  const lines: string[] = [];
  const differ: string[] = [];
  for (const module of modules) {
    const file = join(dirs.scenes, `${module}.ts`);
    if (!existsSync(file)) throw new Error(`no scene file for ${module}: ${file}`);
    const set = ((await import(pathToFileURL(file).href)) as { SCENES?: SceneSet }).SCENES;
    if (!set || set.module !== module) throw new Error(`${file} exports no SCENES for module ${module}`);
    const fresh = await holdingOutput(() => recordScenes(set, readFileSync(file, "utf8"), version));
    const target = join(dirs.answers, `${module}.json`);
    if (check) {
      const diffs = existsSync(target) ? compareRecordings(module, readRecording(module, dirs.answers), fresh) : [`${module}: not recorded`];
      lines.push(...(diffs.length ? diffs : [`${module}: matches its recording`]));
      if (diffs.length) differ.push(module);
    } else {
      mkdirSync(dirs.answers, { recursive: true });
      writeFileSync(target, recordingText(fresh));
      lines.push(`${module}: recorded ${Object.keys(fresh.scenes).length} scenes, ${Object.values(fresh.scenes).reduce((n, s) => n + s.calls.length, 0)} calls`);
    }
  }
  if (check) lines.push(checkSummary(differ));
  return { lines, failed: differ.length > 0 };
}
