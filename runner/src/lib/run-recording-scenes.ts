/**
 * The scenes `npm run record-runs` records from the test world (runner/docs/run-recordings.md#scenes), by name, which is
 * the recording's file name.
 */
import { ASKED_SCENES } from "./run-recording-scenes-asked.ts";
import { world } from "./run-queue-world.ts";
import { record, runToIdle } from "./run-recorder.ts";
import type { Act, RunRecording } from "./run-recording-schema.ts";
import { type RunScene, failing, movesAfterPhase1, movesBeforeMerge, failVerifyAlone, mergerSays, conflictOnce, does, pause, DECISION, stops, failed, isGit, dies } from "./run-recording-scene-parts.ts";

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
  ...ASKED_SCENES,
};

/** Records scene `name`. */
export async function recordScene(name: string): Promise<RunRecording> {
  const scene = RUN_SCENES[name];
  if (!scene) throw new Error(`no scene "${name}" in runner/src/lib/run-recording-scenes.ts`);
  const w = world(scene.ids ?? ["alpha"], scene.opts);
  w.usage = [10];
  scene.set?.(w);
  return await record(w, name, scene.shows, async (r) => void (await (scene.play ?? runToIdle)(r)));
}
