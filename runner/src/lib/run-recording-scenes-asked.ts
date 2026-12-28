/**
 * The recorded scenes of what the user asks of a running runner (a cut, an abort, a pause, a setting, a reload), and of
 * what a story meets outside its phases: a refill's audit, the cloud, the driver session, a package install.
 */
import { join, relative } from "node:path";
import { writeFileSync } from "node:fs";

import type { Command } from "./backlog-commands.ts";
import { runCheckout } from "./checkouts.ts";
import { putStanding, REFILL_STORY, written } from "./git-scenes/run-queue-standing.ts";
import { storyFile } from "./plan-paths.ts";
import type { RunLimits, StandingKeys } from "./run-queue-settings.ts";
import { sendCommand } from "./run-queue-store.ts";
import { landableHandoff, limitsOf, loneOf, putStory, storyOf, TWO_ITEMS, type World, writeStoryFileOf } from "./run-queue-world.ts";
import { endAtIdle, type Recorder, runToIdle } from "./run-recorder.ts";
import { conflictOnce, DECISION, dies, does, failed, failing, isGit, mainMoves, mergerSays, movesAfterPhase1, pause, type RunScene, stops } from "./run-recording-scene-parts.ts";
import type { Act } from "./run-recording-schema.ts";

const AT = "2026-12-05T00:00:00.000Z";
const waits = (of: "slot" | "idle") => (act: Act): boolean => act.act === "waiting" && act.for === of && act.on;
const settings = (keys: Record<string, unknown>): Command => ({ kind: "settings-set", keys }) as Command;
const priority = (id: string, value: number | null): Command => ({ kind: "priority-set", subject: { kind: "story", id }, value });
const cut = (now = false): Command => ({ kind: "cut-set", id: "alpha", mark: { reason: "scope grew", rest: "story", by: "user", at: AT, ...(now ? { now: true as const } : {}) } });
const abort = (retro = false): Command => ({ kind: "abort-set", id: "alpha", mark: { reason: "wrong design", then: "requeue", by: "user", at: AT, ...(retro ? { retro: true as const } : {}) } });
const answered = (subject: { kind: "story" | "epic"; id: string }): Command => ({ kind: "decision-answered", subject, n: 1, text: "(a)", accepted: true, at: AT });
/** Seeds the run's limits before the scene starts. */
const limits = (own: Partial<RunLimits>, standing: Partial<StandingKeys> = {}) => (w: World): void => void (w.limits = limitsOf({ ceiling: 98, ...own }, standing));

/** The user acts while `id`'s `phase` runs; it then ends, or, with `now`, the runner reads its marks and ends it. */
async function during(r: Recorder, phase: string, act: () => void, { now = false, id = "alpha" } = {}): Promise<number | "died"> {
  const release = r.w.gate(id, phase);
  const run = r.launch();
  await r.reached((a) => does("phase", phase)(a) && "story" in a && a.story === id);
  return await endAtIdle(r, run, async () => {
    act();
    if (now) await r.poll("marks");
    else release();
  });
}

/** The runner waits in the story's slot; `mend` then settles what it waits for. */
async function waitsInSlot(r: Recorder, mend: () => void): Promise<number | "died"> {
  const run = r.launch();
  await r.reached(waits("slot"));
  return await endAtIdle(r, run, async () => {
    mend();
    await r.poll("slots");
  });
}

/** Git as an aborted run finds it: no tag taken, no file of the run's on main; `more` answers first. */
const abortable = (w: World, more: (args: string[]) => ReturnType<typeof failed> | null = () => null): void => {
  w.gitHook = (_cwd, args) => more(args) ?? (args[0] === "rev-parse" && args.at(-1)?.startsWith("refs/tags/") ? failed("") : args[0] === "ls-files" ? { ok: true, out: "" } : null);
};

/** Story alpha with two Done items, of which its handoff says the first can land. */
const landable = (w: World): void => {
  putStory(w.root, storyOf("alpha", { body: TWO_ITEMS }));
  w.handoffHook = (id) => landableHandoff(id);
};
/** The run branch holds a commit for the cluster that can land. */
const landableCommit = (w: World): void => {
  landable(w);
  w.gitHook = (_cwd, args) => (args[0] === "log" && args.includes("main..HEAD") ? { ok: true, out: "bbb\talpha C2: half of it\naaa\talpha C1: the first part\n" } : null);
};

/** The refill of a standing epic, whose one phase writes story opt-a and whose auditor gives it a priority. */
export const refill = (w: World): void => {
  putStanding(w.root);
  const { id } = REFILL_STORY;
  const wt = join(w.root, "wt", id);
  w.gitHook = (cwd, args) => (cwd === wt && isGit(args, "merge-base", "main", "HEAD") ? { ok: true, out: "base\n" } : args[0] === "diff" && args.includes("--diff-filter=A") ? { ok: true, out: `${relative(wt, storyFile(runCheckout(wt), "opt-a"))}\0` } : null);
  w.onPhase = (cwd) => void writeStoryFileOf(runCheckout(cwd), written("opt-a", "auto"));
  const { agent } = w.deps;
  w.deps.agent = async (launch) => {
    if (launch.role === "auditor") sendCommand(w.root, { kind: "priority-staged", id, story: "opt-a", value: 2 }, "auditor");
    return await agent(launch);
  };
};

/** Phase 1 changes the packages. */
export const phase1ChangesPackages = (w: World): void => {
  w.onPhase = (cwd, _id, phase) => {
    if (phase === "1") writeFileSync(join(cwd, "package-lock.json"), JSON.stringify({ packages: { "": { name: "x" }, "node_modules/a": { version: "1.0.0" } } }));
    return undefined;
  };
};
/** Phase 1 changes the packages, so the rebase before phase 2 finds them out of step. */
const packagesChange = (w: World): void => {
  phase1ChangesPackages(w);
  movesAfterPhase1(w);
};

/** The runner's own code changed on main. */
const codeChanged = (r: Recorder): void => void (r.w.mainChanges = ["runner/src/run-queue.ts"]);
const parks = (w: World): void => {
  w.outcomes = ["PARKED"];
  w.reportBody = DECISION;
};
const EPIC = { kind: "epic", id: "alpha-epic.md" } as const;
const TWO_SLOTS: Pick<RunScene, "ids" | "opts"> = { ids: ["alpha", "beta"], opts: { settings: { parallel: 2 } } };

/** With two slots busy, the user lowers `parallel` to 1 by `lower`, and later raises it. */
const lowered = (lower: Command, now: boolean) => async (r: Recorder): Promise<unknown> => {
  const releases = [r.w.gate("alpha", "1"), r.w.gate("beta", "1")];
  const run = r.launch();
  await r.reached((a) => a.act === "phase" && a.story === "beta");
  r.command(lower);
  if (now) await r.poll("marks");
  else {
    const held = r.reached(does("record", "phase-ended"));
    releases[1]!();
    await held;
  }
  r.command(settings({ parallel: 2 }));
  return await endAtIdle(r, run, async () => {
    const again = r.reached((a) => a.act === "phase" && a.story === "beta");
    await r.poll("slots");
    await again;
    for (const release of releases) release();
  });
};

export const ASKED_SCENES: Record<string, RunScene> = {
  refill: { shows: "A refill writes a story, its auditor gives that a priority, and the refill then lands.", ids: [], opts: { phases: 1 }, set: refill },
  "restart-audit": { ...dies("while a refill's auditor runs", does("agent", "auditor"), refill), ids: [], opts: { phases: 1 } },
  cut: {
    shows: "The user cuts a story during phase 1: phase 2 is its last, and splits the rest into a new story.",
    opts: { phases: 4 },
    set: (w) => {
      w.outcomesBy = { alpha: ["HANDOFF", "DONE"] };
      w.onPhase = (cwd, _id, phase) => {
        if (phase !== "2") return undefined;
        writeStoryFileOf(runCheckout(cwd), storyOf("alpha-rest", { epic: "alpha-epic.md", from: "alpha", priority: null }));
        return "- Split: `alpha-rest`\n";
      };
    },
    play: async (r) => {
      await during(r, "1", () => (r.command(cut()), r.command(priority("alpha", null))));
    },
  },
  "stop-cut": { shows: "The phase a cut made the last hands off all the same, which stops the story.", opts: { phases: 3 }, play: (r) => during(r, "1", () => r.command(cut())) },
  "cut-now": {
    shows: "The user cuts a story now during phase 2: the runner ends the phase, goes back to the commit of the cluster that can land, writes the rest as a story and merges.",
    set: landableCommit,
    play: (r) => during(r, "2", () => (r.command(priority("alpha", null)), r.command(cut(true))), { now: true }),
  },
  "cut-now-no-commit": {
    shows: "The user cuts a story now, but no commit names the cluster that can land: the phase runs again as the cut's last.",
    set: landable,
    play: (r) => during(r, "2", () => r.command(cut(true)), { now: true }),
  },
  "stop-cut-now": {
    shows: "The branch a cut now left fails the gate, which stops the story. The user resumes it, and an owner mends the branch.",
    set: landableCommit,
    play: async (r) => {
      await during(r, "2", () => (failing(r.w, "test", 1), r.command(priority("alpha", null)), r.command(cut(true))), { now: true });
      await runToIdle(r, { resume: true });
    },
  },
  abort: {
    shows: "The user aborts a story during phase 1: the phase ends at once, the branch is tagged and deleted, and the story is as if never started.",
    set: (w) => abortable(w),
    play: (r) => during(r, "1", () => (r.command(priority("alpha", null)), r.command(abort())), { now: true }),
  },
  "abort-retro": {
    shows: "The user aborts a story but wants its retro: that runs once phase 1 is over, and the abort follows it.",
    set: (w) => abortable(w),
    play: (r) => during(r, "1", () => (r.command(priority("alpha", null)), r.command(abort(true)))),
  },
  "stop-abort": {
    shows: "Git refuses the tag of an abort, which stops the story; the runner tries again at once, and the second stop stops the runner. The user settles it and starts the runner again to resume.",
    play: async (r) => {
      let refuse = true;
      abortable(r.w, (args) => (refuse && isGit(args, "tag") ? failed("fatal: refused") : null));
      await during(r, "1", () => (r.command(priority("alpha", null)), r.command(abort())), { now: true });
      refuse = false;
      await runToIdle(r, { resume: true });
    },
  },
  "restart-abort": {
    shows: "The runner's process dies right after an abort's tag, and a new one carries the abort out.",
    set: (w) => abortable(w),
    play: async (r) => {
      r.dieAt(does("git", "tag"));
      r.w.gate("alpha", "1");
      const run = r.launch();
      await r.reached(does("phase", "1"));
      r.command(priority("alpha", null));
      r.command(abort());
      await r.poll("marks");
      await run;
      await runToIdle(r);
    },
  },
  "pause-now-retro": {
    shows: "The user pauses a story now during its retro: the retro ends at once, and runs again from its start once the pause is off.",
    play: async (r) => {
      r.w.gate("alpha", "retro");
      const run = r.launch();
      await r.reached(does("agent", "retro"));
      const idle = r.reached(waits("idle"));
      r.command(pause(true, true));
      await r.poll("marks");
      await idle;
      await endAtIdle(r, run, async () => {
        const done = r.reached(does("process", "optimize"));
        r.command(pause(false));
        await r.poll("slots");
        await done;
      });
    },
  },
  cloud: { shows: "A story that may run in the cloud is launched there, and the runner starts nothing for it here.", ids: [], opts: { settings: { parallel: 0, cloudCap: 1 } }, set: (w) => putStory(w.root, { ...loneOf("alpha", 1), cloud: true }) },
  "driver-away": {
    shows: "No driver session is there to start phase 1's agent: the story waits in its slot until one is.",
    set: (w) => (limits({ transport: "session" })(w), void (w.driverQuiet = "no driver session is there")),
    play: (r) => waitsInSlot(r, () => (r.w.driverQuiet = null)),
  },
  "driver-gone": {
    shows: "The driver session goes while phase 1's agent runs: the phase goes on as its rest once a driver is back.",
    set: (w) => (limits({ transport: "session" })(w), void (w.driverGone = "the driver session is gone")),
    play: (r) => waitsInSlot(r, () => (r.w.driverGone = null)),
  },
  "usage-unread": {
    shows: "The usage window can't be read before phase 1: the story waits in its slot until it can.",
    set: (w) => {
      const { usage } = w.deps;
      let unread = 1;
      w.deps.usage = (cwd, label) => (unread-- > 0 ? null : usage(cwd, label));
    },
    play: (r) => waitsInSlot(r, () => {}),
  },
  "restart-waiting": {
    shows: "The runner's process dies while a story waits in its slot for the usage window, and a new one takes the story up.",
    set: (w) => void (w.usage = [99]),
    play: async (r) => {
      r.dieAt(waits("slot"));
      await r.launch();
      r.w.usage = [10];
      await runToIdle(r);
    },
  },
  "restart-merger": dies("while the run merger settles the conflict of the rebase before phase 2", does("agent", "run-merger"), (w) => (movesAfterPhase1(w, conflictOnce()), mergerSays(w, "rebased"))),
  "restart-handoff-fix": dies("while a handoff's fix session runs", ((n) => (a: Act) => does("phase", "1")(a) && ++n === 2)(0), (w) => void (w.handoffHook = (id, phase, fix) => (fix || phase !== "1" ? null : `# ${id}\n`))),
  "restart-park": {
    shows: "The runner's process dies right after it parks a story, and a new one takes the story up once the user has answered.",
    set: parks,
    play: async (r) => {
      r.dieAt(does("record", "parked"));
      await r.launch();
      r.w.reportBody = "";
      await runToIdle(r);
      r.command(answered({ kind: "story", id: "alpha" }));
      await runToIdle(r);
    },
  },
  "stop-effort": {
    shows: "The story's file sets no effort, which stops the story before phase 1. The user sets one and starts the runner again to resume.",
    set: (w) => putStory(w.root, storyOf("alpha", { effort: undefined })),
    play: async (r) => {
      await runToIdle(r);
      r.files(() => writeStoryFileOf(r.w.root, storyOf("alpha")));
      await runToIdle(r, { resume: true });
    },
  },
  install: { shows: "Phase 1 changes the packages: the runner installs them in the run worktree after the rebase before phase 2.", set: packagesChange },
  "restart-install": dies("while the packages are installed after the rebase before phase 2", (a) => a.act === "install", packagesChange),
  "stop-install": stops("The install of the packages after the rebase before phase 2 fails, which stops the story.", (w) => (packagesChange(w), (w.setupHook = () => false), () => void (w.setupHook = null))),
  "stop-phase-fails": stops("Phase 1's owner ends with an error and no report, which stops the story.", (w) => {
    const { phase } = w.deps;
    let fails = true;
    w.deps.phase = async (...args) => (fails ? ((fails = false), { ok: false, exit: 1, session: "p-0", report: null, line: "conduct: FAIL" }) : await phase(...args));
    return () => {};
  }),
  "stop-dirty": stops("Phase 1 leaves a change it did not commit, which stops the story.", (w) => {
    let dirty = true;
    w.gitHook = (cwd, args) => (dirty && args[0] === "status" && cwd !== w.root && w.phases.length ? { ok: true, out: " M src/a.txt\0" } : null);
    return () => void (dirty = false);
  }),
  "stop-main-dirty": stops("The main checkout holds a change to a file the branch changes too, which stops the story before its merge.", (w) => {
    let dirty = true;
    w.gitHook = (cwd, args) => (dirty && cwd === w.root && args[0] === "status" ? { ok: true, out: " M src/a.txt\0" } : dirty && args[0] === "diff" && args.includes("main...run/alpha") ? { ok: true, out: "src/a.txt\0" } : null);
    return () => void (dirty = false);
  }),
  "stop-merger-result": stops("The run merger's result file holds no outcome the runner knows, which stops the story.", (w) => (movesAfterPhase1(w, conflictOnce()), mergerSays(w, "unsure"), () => {})),
  "stop-park-shape": stops("Phase 1 parks the story on a decision that lacks its class, which stops it.", (w) => {
    parks(w);
    w.reportBody = DECISION.replace(/ {3}\*\*Class.*\n/, "");
    return () => void (w.reportBody = "");
  }),
  "stop-twice": { ...stops("Two stories stop one after the other with no merge between, which stops the runner.", (w) => ((w.outcomes = ["NOTHING", "NOTHING"]), () => {})), ids: ["alpha", "beta", "gamma"], opts: { phases: 1 } },
  "park-blocked": { shows: "Phase 1 parks the story with a line on what blocks it and no decision written out, which becomes the one decision.", set: (w) => (parks(w), void (w.reportBody = "- Blocked: the copy needs a choice\n")) },
  "park-halt": {
    shows: "With `haltOnPark` on, a park starts no new story, and the runner ends. The next launch goes on with the other story.",
    ids: ["alpha", "beta"],
    opts: { settings: { haltOnPark: true } },
    set: parks,
    play: async (r) => {
      await runToIdle(r);
      r.w.reportBody = "";
      await runToIdle(r);
    },
  },
  "park-rebase-refused": {
    shows: "Git refuses the rebase of a parked story the user has answered, which stops it. The user settles that too and starts the runner again to resume.",
    set: parks,
    play: async (r) => {
      await runToIdle(r);
      r.w.reportBody = "";
      let refuse = true;
      let moved = false;
      mainMoves(r.w, () => !moved && (moved = true), () => (refuse ? failed("error: cannot rebase") : null));
      r.command(answered({ kind: "story", id: "alpha" }));
      await runToIdle(r);
      refuse = false;
      await runToIdle(r, { resume: true });
    },
  },
  "park-epic": {
    shows: "An epic is parked on a decision, so none of its stories starts until the user answers it.",
    set: (w) => void sendCommand(w.root, { kind: "parked", subject: EPIC, park: { at: AT, by: "planner", decisions: [{ n: 1, text: "Split the epic?", recommendation: null, confidence: null }] } }, "user"),
    play: async (r) => {
      const run = r.launch();
      await r.reached(waits("idle"));
      await endAtIdle(r, run, async () => {
        const done = r.reached(does("process", "optimize"));
        r.command(answered(EPIC));
        await r.poll("slots");
        await done;
      });
    },
  },
  "limit-stories": { shows: "The user allows one more story: the runner counts it off at its merge and ends.", ids: ["alpha", "beta"], opts: { phases: 1 }, set: limits({ stories: 1 }) },
  "limit-stop-at": {
    shows: "The time the user set for the runner to stop passes during phase 1: the story runs on to its merge, no other starts, and the runner ends.",
    ids: ["alpha", "beta"],
    set: limits({ stopAt: "2027-01-01T00:00:00.000Z" }),
    play: (r) => during(r, "1", () => r.time("2027-01-01T00:00:01.000Z")),
  },
  "limit-stop-after": { shows: "The user marks a story to stop after: no other starts once it is done, and the runner ends.", ids: ["alpha", "beta"], play: (r) => during(r, "1", () => r.command({ kind: "settings-mark", key: "stopAfter", id: "alpha", on: true })) },
  "stop-now-stories": {
    shows: "The user sets the stories left to 0 during phase 1: the runner ends before phase 2, and the next launch goes on there.",
    play: async (r) => {
      await during(r, "1", () => r.command(settings({ stories: 0 })));
      r.command(settings({ stories: null }));
      await runToIdle(r);
    },
  },
  "force-next": { shows: "The user names the story to run next, which goes before one of a higher priority.", ids: ["alpha", "beta"], opts: { phases: 1 }, set: limits({ forceNext: "beta" }) },
  "focus-epic": { shows: "The user names an epic to go first, whose story goes before one of a higher priority.", ids: ["alpha", "beta"], opts: { phases: 1 }, set: limits({}, { focusEpic: "beta-epic.md" }) },
  "parallel-lowered": { shows: "The user lowers the slots from two to one: a story gives its slot up before its next phase, and goes on once there are two again.", ...TWO_SLOTS, play: lowered(settings({ parallel: 1 }), false) },
  "parallel-lowered-now": { shows: "The user lowers the slots from two to one now: the phase begun last ends at once, and goes on as its rest once there are two again.", ...TWO_SLOTS, play: lowered({ kind: "settings-parallel", parallel: 1, now: true }, true) },
  "reload-idle": {
    shows: "The user asks for a reload while the runner idles, and it ends at once with the code that has it started again.",
    ids: [],
    play: async (r) => {
      const run = r.launch();
      await r.reached(waits("idle"));
      r.command({ kind: "settings-reload", on: true, reason: "manual" });
      await r.poll("slots");
      await run;
    },
  },
  "reload-auto": {
    shows: "With `autoReload` on, the runner's own code changes on main during phase 1: the runner ends before phase 2 with the code that has it started again.",
    opts: { settings: { autoReload: true } },
    play: async (r) => {
      await during(r, "1", () => codeChanged(r));
      r.w.mainChanges = [];
      await runToIdle(r);
    },
  },
  "reload-store": {
    shows: "Main holds a newer version of the store than the runner knows, so the idling runner ends with the code that has it started again.",
    ids: [],
    play: async (r) => {
      const run = r.launch();
      await r.reached(waits("idle"));
      r.w.gitHook = (_cwd, args) => (args[0] === "show" && args[1]?.startsWith("HEAD:") ? { ok: true, out: '{ "version": 9999 }\n' } : null);
      await r.poll("slots");
      await run;
    },
  },
};
