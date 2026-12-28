/**
 * What the recorded scenes (`run-recording-scenes.ts`, `run-recording-scenes-asked.ts`) are built from: the shape of a
 * scene, picking an act, main moving under a run branch, a failing check, a restart and a stop the user settles.
 */
import type { GitResult } from "./git-run.ts";
import type { WorldOptions, World } from "./run-queue-world.ts";
import { type Recorder, runToIdle } from "./run-recorder.ts";
import type { Act } from "./run-recording-schema.ts";

/** A scene: what it shows, its stories, and what happens. With no `play` the runner runs until it idles. */
export type RunScene = { shows: string; ids?: string[]; opts?: WorldOptions; set?: (w: World) => void; play?: (r: Recorder) => Promise<unknown> };

/** Whether `act` begins or does what `kind` and the words of `like` say: a check's script, an agent's role, a git command's first words, a record's kind and step, a phase. */
export const does = (kind: Act["act"], ...like: string[]) => (act: Act): boolean => {
  if (act.act !== kind) return false;
  const words = act.act === "check" ? [act.script, ...act.args] : act.act === "agent" ? [act.role] : act.act === "git" ? act.args : act.act === "record" ? [String(act.command["kind"]), String(act.command["step"])] : act.act === "phase" ? [act.phase] : act.act === "process" ? act.command : [];
  return like.every((word) => words.includes(word));
};

/** The answer of a git command that fails. */
export const failed = (out: string, reason: "conflict" | "other" = "other"): GitResult => ({ ok: false, out, reason });

export const isGit = (args: readonly string[], ...words: string[]): boolean => words.every((word, i) => args[i] === word);

/** Has main move past run branch alpha each time `when` says so, until the next rebase. `path` is what it changed. */
export function mainMoves(w: World, when: () => boolean, rebase: () => GitResult | null = () => null, path = "src/a.txt"): void {
  let behind = false;
  w.gitHook = (_cwd, args) => {
    if (isGit(args, "merge-base", "--is-ancestor", "main", "run/alpha")) return (behind ||= when()) ? failed("") : null;
    if (isGit(args, "merge-base", "main", "HEAD")) return { ok: true, out: "base\n" };
    if (isGit(args, "diff", "--name-only", "-z", "base", "main")) return { ok: true, out: `${path}\0` };
    if (!isGit(args, "rebase", "main")) return null;
    const answer = rebase();
    if (answer?.ok !== false) behind = false;
    return answer;
  };
}

/** Main moves once phase 1 has run, so the rebase before phase 2 has work. */
export const movesAfterPhase1 = (w: World, rebase?: () => GitResult | null): void => {
  let moved = false;
  mainMoves(w, () => w.phases.length === 1 && !moved && (moved = true), rebase);
};

/** Main moves while the retro runs, so the merge's rebase has work and its verify runs. */
export const movesBeforeMerge = (w: World, rebase?: () => GitResult | null): void => {
  let moved = false;
  mainMoves(w, () => w.agents.some((a) => a.role === "retro") && !moved && (moved = true), rebase);
};

/** The run merger ends with `outcome`, written in its result file; `unsure` is none the runner knows. */
export function mergerSays(w: World, outcome: "rebased" | "fixed" | "stopped" | "unsure"): void {
  const { agent } = w.deps;
  w.deps.agent = async (launch) => ({ ...(await agent(launch)), ...(launch.role === "run-merger" ? { result: { outcome } } : {}) });
}

/** A rebase that meets a conflict, once. */
export const conflictOnce = (): (() => GitResult | null) => {
  let met = false;
  return () => (met ? null : ((met = true), failed("CONFLICT (content): Merge conflict in src/a.txt", "conflict")));
};

/** The runner dies at the first act `at` picks, and a fresh one runs on to its idle. */
export const dies = (where: string, at: (act: Act) => boolean, set?: (w: World) => void): RunScene => ({
  shows: `The runner's process dies ${where}, and a new one takes the story up.`,
  ...(set ? { set } : {}),
  play: async (r) => {
    r.dieAt(at);
    if ((await r.launch()) !== "died") throw new Error(`the runner never came to its death ${where}`);
    await runToIdle(r);
  },
});

/** A story stop, which the user clears; the runner then goes on. */
export const stops = (shows: string, set: (w: World) => () => void): RunScene => {
  let mend: () => void = () => {};
  return {
    shows: `${shows} The user settles it and starts the runner again to resume.`,
    set: (w) => void (mend = set(w)),
    play: async (r) => {
      await runToIdle(r);
      mend();
      await runToIdle(r, { resume: true });
    },
  };
};

/** One open decision of a parked phase's report. */
export const DECISION = "\n## Open decisions\n\n1. **Which spelling.**\n   - (a) one\n   - (b) two\n\n   **Class:** blocking, Language goals.\n   **Recommendation (high):** (a).\n";

export const failing = (w: World, script: string, times: number, exit = 1): void => {
  let left = times;
  w.npmHook = (_cwd, ran) => (ran === script && left > 0 ? (left--, exit) : null);
};

export const pause = (on: boolean, now = false) => ({ kind: "pause-set", id: "alpha", on, ...(on && now ? { now: true as const } : {}) }) as const;

/** Has the merge's full verify, the one with no arguments, exit `exit` for its first `times` runs. */
export function failVerifyAlone(w: World, times: number, exit = 1): void {
  let left = times;
  w.npmHook = (_cwd, script, args) => (script === "verify" && args.length === 0 && left > 0 ? (left--, exit) : null);
}
