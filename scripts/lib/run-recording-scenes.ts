/**
 * The scenes `npm run record-runs` records from the test world (docs/meta/run-recordings.md#scenes), by name, which is
 * the recording's file name.
 */
import { world, type World, type WorldOptions } from "./run-queue-world.ts";
import { type Recorder, record, runToIdle } from "./run-recorder.ts";
import type { GitResult } from "./git-run.ts";
import type { Act, RunRecording } from "./run-recording-schema.ts";

/** A scene: what it shows, its stories, and what happens. With no `play` the runner runs until it idles. */
export type RunScene = { shows: string; ids?: string[]; opts?: WorldOptions; set?: (w: World) => void; play?: (r: Recorder) => Promise<unknown> };

/** Whether `act` begins or does what `kind` and the words of `like` say: a check's script, an agent's role, a git command's first words, a record's kind and step, a phase. */
const does = (kind: Act["act"], ...like: string[]) => (act: Act): boolean => {
  if (act.act !== kind) return false;
  const words = act.act === "check" ? [act.script, ...act.args] : act.act === "agent" ? [act.role] : act.act === "git" ? act.args : act.act === "record" ? [String(act.command["kind"]), String(act.command["step"])] : act.act === "phase" ? [act.phase] : act.act === "process" ? act.command : [];
  return like.every((word) => words.includes(word));
};

/** The answer of a git command that fails. */
const failed = (out: string, reason: "conflict" | "other" = "other"): GitResult => ({ ok: false, out, reason });
const isGit = (args: readonly string[], ...words: string[]): boolean => words.every((word, i) => args[i] === word);

/** Has main move past run branch alpha each time `when` says so, until the next rebase. `path` is what it changed. */
function mainMoves(w: World, when: () => boolean, rebase: () => GitResult | null = () => null, path = "src/a.txt"): void {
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
const movesAfterPhase1 = (w: World, rebase?: () => GitResult | null): void => {
  let moved = false;
  mainMoves(w, () => w.phases.length === 1 && !moved && (moved = true), rebase);
};
/** Main moves while the retro runs, so the merge's rebase has work and its verify runs. */
const movesBeforeMerge = (w: World, rebase?: () => GitResult | null): void => {
  let moved = false;
  mainMoves(w, () => w.agents.some((a) => a.role === "retro") && !moved && (moved = true), rebase);
};

/** The run merger ends with `outcome`, written in its result file. */
function mergerSays(w: World, outcome: "rebased" | "fixed" | "stopped"): void {
  const { agent } = w.deps;
  w.deps.agent = async (launch) => ({ ...(await agent(launch)), ...(launch.role === "run-merger" ? { result: { outcome } } : {}) });
}
/** A rebase that meets a conflict, once. */
const conflictOnce = (): (() => GitResult | null) => {
  let met = false;
  return () => (met ? null : ((met = true), failed("CONFLICT (content): Merge conflict in src/a.txt", "conflict")));
};

/** The runner dies at the first act `at` picks, and a fresh one runs on to its idle. */
const dies = (where: string, at: (act: Act) => boolean, set?: (w: World) => void): RunScene => ({
  shows: `The runner's process dies ${where}, and a new one takes the story up.`,
  ...(set ? { set } : {}),
  play: async (r) => {
    r.dieAt(at);
    if ((await r.launch()) !== "died") throw new Error(`the runner never came to its death ${where}`);
    await runToIdle(r);
  },
});

/** A story stop, which the user clears; the runner then goes on. */
const stops = (shows: string, set: (w: World) => () => void): RunScene => {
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
const DECISION = "\n## Open decisions\n\n1. **Which spelling.**\n   - (a) one\n   - (b) two\n\n   **Class:** blocking, Language goals.\n   **Recommendation (high):** (a).\n";
const failing = (w: World, script: string, times: number, exit = 1): void => {
  let left = times;
  w.npmHook = (_cwd, ran) => (ran === script && left > 0 ? (left--, exit) : null);
};
const pause = (on: boolean, now = false) => ({ kind: "pause-set", id: "alpha", on, ...(on && now ? { now: true as const } : {}) }) as const;

export const RUN_SCENES: Record<string, RunScene> = {
  "two-phases": { shows: "A story runs two phases, its retro, its merge and its optimize, and the runner then idles until a signal stops it." },
  "two-stories": { shows: "Two stories run one after the other, in the order of their epics' priorities.", ids: ["alpha", "beta"], opts: { phases: 1 } },
  "two-slots": { shows: "With two slots, two stories' phases run at once, and their merges one after the other.", ids: ["alpha", "beta"], opts: { settings: { parallel: 2 } } },
  "gate-fixed": { shows: "The full tests fail after a handoff, one fix session mends them, and the story goes on.", set: (w) => failing(w, "test", 1) },
  "handoff-fixed": { shows: "A handoff lacks its sections, one fix session writes them, and the story goes on.", set: (w) => void (w.handoffHook = (id, phase, fix) => (fix || phase !== "1" ? null : `# ${id}\n`)) },
  "rebase-between-phases": { shows: "Main moves during phase 1, and the branch is rebased before phase 2.", set: movesAfterPhase1 },
  "merge-verify": { shows: "Main moves before the merge with a change the build reads: the branch is rebased and verified in full.", set: movesBeforeMerge },
  "merge-verify-fixed": { shows: "The verify after the merge's rebase fails, the run merger mends it, and the second verify passes.", set: (w) => (movesBeforeMerge(w), failVerifyAlone(w, 1), mergerSays(w, "fixed")) },
  "rebase-conflict": { shows: "The rebase before phase 2 meets a conflict, which the run merger settles.", set: (w) => (movesAfterPhase1(w, conflictOnce()), mergerSays(w, "rebased")) },
  "retro-fails": { shows: "The retro fails: the story merges all the same, and no optimize runs.", set: (w) => void (w.retroExit = 1) },
  ceiling: {
    shows: "The usage window is at the ceiling, so the story waits in its slot until it has room.",
    set: (w) => void (w.usage = [99]),
    play: async (r) => {
      const run = r.launch();
      await r.reached((a) => a.act === "waiting" && a.for === "slot");
      await r.poll("slots");
      r.w.usage = [10];
      const idle = r.reached((a) => a.act === "waiting" && a.for === "idle");
      await r.poll("slots");
      await idle;
      r.signal();
      await r.poll("slots");
      await run;
    },
  },
  "signal-in-phase": {
    shows: "A signal comes during phase 1: the phase ends, no other starts, and the next launch goes on at phase 2.",
    play: async (r) => {
      const release = r.w.gate("alpha", "1");
      const run = r.launch();
      await r.reached(does("phase", "1"));
      r.signal();
      release();
      await run;
      await runToIdle(r);
    },
  },
  reload: {
    shows: "The user asks for a reload during phase 1: the runner ends before phase 2 with the code that has it started again.",
    play: async (r) => {
      const release = r.w.gate("alpha", "1");
      const run = r.launch();
      await r.reached(does("phase", "1"));
      r.command({ kind: "settings-reload", on: true, reason: "manual" });
      release();
      await run;
      r.command({ kind: "settings-reload", on: false });
      await runToIdle(r);
    },
  },
  pause: {
    shows: "The user pauses a story during phase 1: it gives its slot up before phase 2, and goes on once the pause is off.",
    play: async (r) => {
      const release = r.w.gate("alpha", "1");
      const run = r.launch();
      await r.reached(does("phase", "1"));
      r.command(pause(true));
      const idle = r.reached((a) => a.act === "waiting" && a.for === "idle");
      release();
      await idle;
      r.command(pause(false));
      const done = r.reached(does("process", "optimize"));
      await r.poll("slots");
      await done;
      r.signal();
      await r.poll("slots");
      await run;
    },
  },
  "pause-now": {
    shows: "The user pauses a story now: phase 1 ends at once with its work kept, and goes on as its rest once the pause is off.",
    play: async (r) => {
      r.w.gate("alpha", "1");
      const run = r.launch();
      await r.reached(does("phase", "1"));
      r.command(pause(true, true));
      const idle = r.reached((a) => a.act === "waiting" && a.for === "idle");
      await r.poll("marks");
      await idle;
      r.command(pause(false));
      const done = r.reached(does("process", "optimize"));
      await r.poll("slots");
      await done;
      r.signal();
      await r.poll("slots");
      await run;
    },
  },
  park: {
    shows: "Phase 1 parks the story on a decision; the user answers it, and the phase goes on as its rest.",
    set: (w) => {
      w.outcomes = ["PARKED"];
      w.reportBody = DECISION;
    },
    play: async (r) => {
      await runToIdle(r);
      r.w.reportBody = "";
      r.command({ kind: "decision-answered", subject: { kind: "story", id: "alpha" }, n: 1, text: "(a)", accepted: true, at: "2026-12-05T00:00:00.000Z" });
      await runToIdle(r);
    },
  },
  "park-at-cap": { shows: "The last phase the cap allows hands off all the same, so the story parks on splitting it.", opts: { phases: 3, settings: { phaseCap: 2 } } },
  "stop-phase-exit": stops("Phase 1's report has no outcome, which stops the story.", (w) => ((w.outcomes = ["NOTHING"]), () => {})),
  "stop-gate": stops("The gate fails again after its one fix, which stops the story.", (w) => (failing(w, "test", 2), () => {})),
  "stop-handoff": stops("A handoff still fails its check after its one fix, which stops the story.", (w) => ((w.handoffHook = (id, phase) => (phase === "1" ? `# ${id}\n` : null)), () => void (w.handoffHook = null))),
  "stop-rebase": stops("Git refuses the rebase before phase 2 for no conflict, which stops the story.", (w) => {
    let refuse = true;
    movesAfterPhase1(w, () => (refuse ? failed("error: cannot rebase") : null));
    return () => void (refuse = false);
  }),
  "stop-conflict": stops("The run merger can't settle the conflict of the rebase before phase 2, which stops the story.", (w) => (movesAfterPhase1(w, conflictOnce()), mergerSays(w, "stopped"), () => {})),
  "stop-verify": stops("The verify after the merge's rebase still fails after the run merger's fix, which stops the story.", (w) => (movesBeforeMerge(w), failVerifyAlone(w, 2), mergerSays(w, "fixed"), () => {})),
  "stop-memory": stops("The verify after the merge's rebase gives up twice waiting for memory, which stops the story.", (w) => (movesBeforeMerge(w), failVerifyAlone(w, 2, 69), () => {})),
  "stop-merge": stops("Git refuses the merge into main, which stops the runner.", (w) => {
    let refuse = true;
    w.gitHook = (_cwd, args) => (refuse && isGit(args, "merge", "--no-ff") ? failed("fatal: refused") : null);
    return () => void (refuse = false);
  }),
  "stop-fold": stops("Folding the run's files away fails, which stops the runner with the worktree kept.", (w) => (failing(w, "fold-run-state", 1), () => {})),
  "stop-cleanup": stops("Git refuses to remove the run worktree, which stops the runner.", (w) => {
    let refuse = true;
    w.gitHook = (_cwd, args) => (refuse && isGit(args, "worktree", "remove") ? failed("fatal: refused") : null);
    return () => void (refuse = false);
  }),
  "restart-take-up": dies("as it makes the run worktree", does("worktree")),
  "restart-rebase": dies("right after the rebase before phase 2", does("git", "rebase"), movesAfterPhase1),
  "restart-phase": dies("while phase 1's owner runs", does("phase", "1")),
  "restart-phase-2": dies("while phase 2's owner runs", does("phase", "2")),
  "restart-gate-verify": dies("in the gate's verify", does("check", "verify")),
  "restart-gate-test": dies("in the gate's tests", does("check", "test")),
  "restart-gate-fix": dies("while the gate's fix session runs", ((n) => (a: Act) => does("phase", "1")(a) && ++n === 2)(0), (w) => failing(w, "test", 1)),
  "restart-retro": dies("while the retro runs", does("agent", "retro")),
  "restart-last-commit": dies("right after the last commit on the run branch", does("git", "-m")),
  "restart-merge-rebase": dies("right after the merge's rebase", does("git", "rebase"), movesBeforeMerge),
  "restart-merge-verify": dies("in the verify after the merge's rebase", ((n) => (a: Act) => does("check", "verify")(a) && ++n === 2)(0), movesBeforeMerge),
  "restart-merge": dies("right after the merge into main", does("git", "--no-ff")),
  "restart-fold": dies("while it folds the run's files away", does("check", "fold-run-state")),
  "restart-worktree-removed": dies("right after it removes the run worktree", does("git", "worktree")),
  "restart-branch-deleted": dies("right after it deletes the run branch", does("git", "branch")),
  "restart-optimize": dies("while the optimize runs", does("process", "optimize")),
};

/** Has the merge's full verify, the one with no arguments, exit `exit` for its first `times` runs. */
function failVerifyAlone(w: World, times: number, exit = 1): void {
  let left = times;
  w.npmHook = (_cwd, script, args) => (script === "verify" && args.length === 0 && left > 0 ? (left--, exit) : null);
}

/** Records scene `name`. */
export async function recordScene(name: string): Promise<RunRecording> {
  const scene = RUN_SCENES[name];
  if (!scene) throw new Error(`no scene "${name}" in scripts/lib/run-recording-scenes.ts`);
  const w = world(scene.ids ?? ["alpha"], scene.opts);
  w.usage = [10];
  scene.set?.(w);
  return await record(w, name, scene.shows, async (r) => void (await (scene.play ?? runToIdle)(r)));
}
