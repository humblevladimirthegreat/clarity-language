/**
 * Replays a recorded git scene in a test, with no git ([lean tests](../../../docs/meta/testing.md#lean-tests)): writes
 * the scene's working tree to a new temp folder, and runs the scene's run on runners that answer each call with the
 * next recorded one. A call must match it exactly (runner, folder, arguments, input); one that differs, one past the
 * end, or a recorded call never made fails the test, naming the command that records the module again. Calls are
 * matched as the recorder kept them: with the placeholders, then the scene's vary rules.
 */
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { isDeepStrictEqual } from "node:util";

import type { GitInputRun, GitResult, GitRun } from "./git-run.ts";
import { callLine, filesHash, markFolders, ORIGIN_MARK, type Recording, readRecording, recordCommand, ROOT_MARK, type RunnerName, type Scene, type SceneContext, type SceneSet, TMP_MARK, treeFiles } from "./git-scene.ts";

/** Every folder a replay made, removed when the process exits. */
const made: string[] = [];

function replayDir(prefix = "git-replay-"): string {
  if (made.length === 0) process.once("exit", () => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })));
  const dir = realpathSync(mkdtempSync(join(tmpdir(), prefix)));
  made.push(dir);
  return dir;
}

/** What a scene's run returned, the folder it ran in, and its origin's folder when it has one. */
export type Replayed<T> = { result: T; root: string; origin?: string };

/** A scene's run, ready to start: what to pass it, and what to do with its result or its error. */
type Begun = { context: SceneContext; done: <T>(result: T) => Replayed<T>; failed: (e: unknown) => unknown };

function begin(set: SceneSet, name: string, recording: Recording): Begun {
  const fix = `if the module's git commands or the files it writes changed, run ${recordCommand(set.module)}`;
  const recorded = recording.scenes[name];
  if (!recorded) throw new Error(`no recording of scene "${name}" of ${set.module}: run ${recordCommand(set.module)}`);
  const scene = set.scenes[name]!;
  const root = replayDir();
  const origin = scene.origin ? replayDir("git-replay-origin-") : undefined;
  const tmp = realpathSync(tmpdir());
  const unmark = (text: string): string => {
    const t = text.replaceAll(ROOT_MARK, root);
    return (origin === undefined ? t : t.replaceAll(ORIGIN_MARK, origin)).replaceAll(TMP_MARK, tmp);
  };
  for (const [path, text] of Object.entries(recorded.tree.files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), unmark(text));
  }
  if (recorded.tree.dotGit === "folder") mkdirSync(join(root, ".git"));
  else if (recorded.tree.dotGit !== "none") writeFileSync(join(root, ".git"), unmark(recorded.tree.dotGit.file));

  /** Text as the recorder kept it: the placeholders, then the scene's vary rules. */
  const norm = (text: string): string => (scene.vary ?? []).reduce((t, v) => t.replace(v.pattern, v.as), markFolders(text, root, origin, tmp));
  let next = 0;
  /** The first mismatch, thrown again after the run, since a module that catches git's errors may swallow it. */
  let mismatch: Error | undefined;
  const fail = (message: string): never => {
    mismatch ??= new Error(message);
    throw mismatch;
  };
  const answer = (runner: RunnerName, cwd: string, args: string[], input: string | undefined): GitResult => {
    const call = { runner, cwd: norm(cwd), args: args.map(norm), ...(input === undefined ? {} : { input: norm(input) }) };
    const want = recorded.calls[next];
    const at = `git replay of ${set.module}, scene "${name}", call ${next + 1}`;
    if (!want) return fail(`${at}: ${callLine(call)}, past the end of the recording (${recorded.calls.length} calls); ${fix}`);
    const { ok: _ok, out: _out, reason: _reason, ...wanted } = want;
    const { tree, ...asked } = wanted;
    if (!isDeepStrictEqual(call, asked)) return fail(`${at}: ${callLine(call)}, where the recording has ${callLine(want)}; ${fix}`);
    if (filesHash(treeFiles(root, scene.ignore ?? [], norm)) !== tree) return fail(`${at}: ${callLine(call)}: the files on disk differ from those git answered it on; ${fix}`);
    next++;
    return want.ok ? { ok: true, out: unmark(want.out) } : { ok: false, out: unmark(want.out), reason: want.reason ?? "other" };
  };
  const run = (runner: RunnerName): GitRun => (cwd, ...args) => answer(runner, cwd, args, undefined);
  const runInput = (runner: RunnerName): GitInputRun => (cwd, input, ...args) => answer(runner, cwd, args, input);
  return {
    context: {
      root,
      ...(origin === undefined ? {} : { origin }),
      git: run("git"),
      gitRaw: run("gitRaw"),
      gitInput: runInput("gitInput"),
      clean: { git: run("clean.git"), gitRaw: run("clean.gitRaw"), gitInput: runInput("clean.gitInput") },
    },
    failed: (e) => mismatch ?? e,
    done: (result) => {
      if (mismatch) throw mismatch;
      if (next < recorded.calls.length)
        throw new Error(`git replay of ${set.module}, scene "${name}": ${recorded.calls.length - next} recorded calls never made, the first ${callLine(recorded.calls[next]!)}; ${fix}`);
      return { result, root, ...(origin === undefined ? {} : { origin }) };
    },
  };
}

const isThenable = (value: unknown): value is PromiseLike<unknown> => typeof (value as { then?: unknown } | null)?.then === "function";

/**
 * Runs scene `name` of `set` on its recording (by default the module's file in `runner/src/lib/git-answers/`), and gives
 * what its run returned and the folder it ran in, which holds the working tree the recording kept. A scene whose run
 * returns a promise is replayed with {@link replayAsync}.
 */
export function replay<S extends Record<string, Scene<any>>, K extends keyof S & string>(
  set: SceneSet<S>,
  name: K,
  recording: Recording = readRecording(set.module),
): Replayed<ReturnType<S[K]["run"]>> {
  const begun = begin(set, name, recording);
  let result: ReturnType<S[K]["run"]>;
  try {
    result = set.scenes[name]!.run(begun.context) as ReturnType<S[K]["run"]>;
  } catch (e) { // fallback: the run's own error, unless it came of a mismatch the module turned into another
    throw begun.failed(e);
  }
  if (isThenable(result)) throw new Error(`scene "${name}" of ${set.module} returns a promise: replay it with replayAsync`);
  return begun.done(result);
}

/** {@link replay} for a scene whose run returns a promise: the calls are answered and checked once it settles. */
export async function replayAsync<S extends Record<string, Scene<any>>, K extends keyof S & string>(
  set: SceneSet<S>,
  name: K,
  recording: Recording = readRecording(set.module),
): Promise<Replayed<Awaited<ReturnType<S[K]["run"]>>>> {
  const begun = begin(set, name, recording);
  let result: Awaited<ReturnType<S[K]["run"]>>;
  try {
    result = await set.scenes[name]!.run(begun.context);
  } catch (e) { // fallback: the run's own error, unless it came of a mismatch the module turned into another
    throw begun.failed(e);
  }
  return begun.done(result);
}
