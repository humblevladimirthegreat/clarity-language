import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";

import { QueueRun } from "../run-queue.ts";
import { eventOf, subjectOf } from "./backlog-commands.ts";
import { storeFor } from "./backlog-store-for.ts";
import { seedState, upgradedLife } from "./backlog-store-seed.ts";
import { type Life, parkOf, stopOf } from "./run-queue-life.ts";
import { handoffWith, type World, world, type WorldOptions } from "./run-queue-world.ts";
import { record, runToIdle } from "./run-recorder.ts";
import { does, failing, mainMoves } from "./run-recording-scene-parts.ts";
import { phase1ChangesPackages, refill } from "./run-recording-scenes-asked.ts";
import type { Act } from "./run-recording-schema.ts";
import { follow, ImpossibleEvent, isKept, type Place, placeOf, PLACES, rowOf, type StoryAct, type StoryEvent } from "./story-states.ts";
import table from "./story-states.json" with { type: "json" };

// The runner by the table of a story's places (story-states.json): its process ends at each act of a story's run in turn
// and a new runner takes the story up; each act it takes is one the row that led there lists; it takes up a story of a store of the version before the table; and an event that
// can't come where a story is stops that story alone.

/** A story to run: its world, and what happens in it. */
type Story = { ids: string[]; opts?: WorldOptions; set: (w: World) => void };

/** Two phases with every step a story can meet: phase 1 changes the packages, the gate fails after it and its fix mends it, and main moves before phase 2 and before the merge. */
const EVERY_STEP: Story = {
  ids: ["alpha"],
  set: (w) => {
    failing(w, "test", 1);
    phase1ChangesPackages(w);
    const moves = [() => w.phases.length > 0, () => w.agents.some((a) => a.role === "retro")];
    mainMoves(w, () => moves[0]?.() === true && moves.shift() !== undefined);
  },
};
/** A refill, whose end has an audit. */
const REFILL: Story = { ids: [], opts: { phases: 1 }, set: refill };

/** An event of the story the table was asked about, and where it stood: before the act at `at`. */
type Told = { at: number; place: Place; event: StoryEvent };
/** A run of a story: its acts, its events, where the kill came (none for a whole run), and the record and the log it left. */
type Run = { acts: Act[]; told: Told[]; killed: { place: Place; at: number } | null; life: Life; log: string[] };

/** Runs `story` to the runner's idle; with `kill`, the process ends at that act, counted from 0, and a new one goes on. */
async function run(story: Story, kill: number | null): Promise<Run> {
  const w = world(story.ids, story.opts);
  w.usage = [10];
  story.set(w);
  const life = (): Life => Object.values(storeFor(w.root).all().stories).find((s) => s.life.takenUp !== undefined || s.life.status === "done")!.life;
  let killed: Run["killed"] = null;
  const told: Told[] = [];
  const { lines } = await record(w, "killed", "A runner killed.", async (r) => {
    const soFar = (): number => r.lines.filter((l) => "act" in l).length;
    const apply = w.store.apply.bind(w.store);
    w.store.apply = (command, by) => {
      const subject = subjectOf(command);
      const of = subject.kind === "story" ? storeFor(w.root).story(subject.id)?.life : undefined;
      const event = of === undefined ? null : eventOf(of, command);
      if (event !== null) told.push({ at: soFar(), place: placeOf(of!), event });
      return apply(command, by);
    };
    if (kill !== null) {
      let act = 0;
      r.dieAt(() => act++ === kill);
      assert.equal(await r.launch(), "died", `no act ${kill}`);
      killed = { place: placeOf(life()), at: soFar() };
      // What a new runner does first is by the restart's row, whether or not that row moves the story.
      told.push({ ...killed, event: "restart" });
    }
    await runToIdle(r);
  });
  return { acts: lines.filter((l): l is Act => "act" in l), told, killed, life: life(), log: w.lines };
}

/** The acts of the table that `act` may be a step of; none for one that only shows or writes down where the story is. */
function tableActs(act: Act): StoryAct[] {
  const said = JSON.stringify(act);
  const first = <T>(of: Record<string, T>, key: string): T => of[key] ?? assert.fail(`no act of the table is known for ${said}`);
  switch (act.act) {
    case "worktree":
      return ["make-worktree"];
    case "install":
      return ["check-packages"];
    case "phase":
      return [act.launch["gate"] || act.launch["fix"] ? "launch-fix" : act.launch["ended"] ? "launch-rest" : "launch-owner"];
    case "agent":
      return first<StoryAct[]>({ auditor: ["run-audit"], retro: ["run-retro"], "run-merger": ["rebase", "run-verify"] }, act.role);
    case "check":
      return first<StoryAct[]>({ verify: ["run-gate", "run-verify"], test: ["run-gate"], "fold-run-state": ["fold"] }, act.script);
    case "process":
      return first<StoryAct[]>({ "token-report": ["run-retro"], "optimization-ledger": ["run-retro"], optimize: ["optimize"] }, act.command[3]!);
    case "git": {
      // The branch of a worktree that is there already is brought up to main as it is taken up.
      const own: Record<string, StoryAct[]> = { rebase: ["rebase"], "merge --no-ff": ["merge"], "merge --ff-only": ["make-worktree"], worktree: ["clean-up"], branch: ["clean-up"], fetch: ["push-main"], push: ["push-main"], mv: ["close-on-branch"], add: ["close-on-branch"], rm: ["close-on-branch"], commit: ["close-on-branch"] };
      return first(own, act.args[0] === "merge" ? act.args.slice(0, 2).join(" ") : act.args[0]!);
    }
    case "record":
    case "waiting":
    case "step":
    case "exit":
      return [];
    default:
      return assert.fail(`an act of no story's run: ${said}`);
  }
}

/** The table's acts that no recorded act shows: a line to the user, a look at main, and a pause. */
const UNSHOWN: readonly StoryAct[] = ["look-for-merge", "tell-user", "wait"];

/**
 * Checks that each act of `run` is one that every row lists since the story came to its place, or since a new runner
 * took it on there, that first row included; and adds each act it took to `taken`.
 */
function byItsRows(run: Run, taken: Set<StoryAct>): void {
  // An event that moves nothing and asks for nothing leaves what the runner was about.
  const rows = run.told.map((t) => ({ ...t, ...rowOf(t.place, t.event) })).filter((row) => row.next !== "same" || row.acts.length > 0);
  for (const [i, act] of run.acts.slice(0, untilIdle(run.acts)).entries()) {
    const may = tableActs(act);
    if (may.length === 0) continue;
    const before = rows.filter((row) => row.at <= i);
    const here = before.slice(before.findLastIndex((row) => row.event === "restart" || (row.next !== "same" && row.next !== row.place)));
    const did = may.filter((a) => here.every((row) => row.acts.includes(a)));
    assert.equal(did.length, 1, `${may.join(" or ")} is no act of each row for ${here.map((row) => `\`${row.event}\` at \`${row.place}\``).join(", ")}, ${run.killed ? `killed at ${run.killed.at}` : "in a whole run"}: ${JSON.stringify(act)}`);
    taken.add(did[0]!);
  }
}

/** What a story's run must do once, whatever is killed. */
const ONCE: Record<string, (act: Act) => boolean> = {
  "the merge into main": does("git", "--no-ff"),
  "the story's end": does("record", "done"),
  "the end of phase 1": (a) => does("record", "phase-ended")(a) && a.act === "record" && a.command["finished"] === "1",
};

/** How often a run took the acts `of` picks. */
const times = (acts: readonly Act[], of: (act: Act) => boolean): number => acts.filter(of).length;

/** The acts of a run up to its idle: what follows is the same wait for a signal in every run. */
const untilIdle = (acts: readonly Act[]): number => acts.findIndex((a) => a.act === "waiting" && a.for === "idle");

/** Checks run `killed` of a story, whose run with no kill is `whole`. */
function goesOn(whole: Run, killed: Run): void {
  const { place, at } = killed.killed!;
  const where = `killed at act ${at}, at \`${place}\``;
  const [before, after] = [killed.acts.slice(0, at), killed.acts.slice(at)];
  assert.equal(killed.life.status, "done", where);
  for (const [what, of] of Object.entries(ONCE)) assert.equal(times(killed.acts, of), times(whole.acts, of), `${what}, ${where}`);

  // No step is lost: each agent, check and phase of the whole run is in this one, but those a fresh start of the phase makes needless.
  const phases = (acts: readonly Act[], phase: string): Act[] => acts.filter(does("phase", phase));
  for (const phase of ["1", "2"]) assert.ok(!whole.acts.some(does("phase", phase)) || phases(killed.acts, phase).length > 0, `phase ${phase} ran, ${where}`);
  for (const role of ["auditor", "retro"]) assert.ok(times(killed.acts, does("agent", role)) >= times(whole.acts, does("agent", role)), `the ${role} ran, ${where}`);
  const optimized = times(killed.acts, does("process", "optimize"));
  assert.ok(optimized === 1 || (optimized === 0 && killed.log.some((l) => /'s optimize ended partway with the last runner; its tips file waits for/.test(l))), `the optimize ran or the user is told of it, ${where}`);

  // None that can't be repeated, and none that is over, is done again.
  for (const phase of ["1", "2"]) if (before.some((a) => a.act === "record" && a.command["finished"] === phase)) assert.deepEqual(phases(after, phase), [], `phase ${phase} is over, ${where}`);
  const retroOver = before.some((a) => a.act === "record" && a.command["kind"] === "spend-recorded" && (a.command["spent"] as { step?: string }).step === "retro");
  if (retroOver) assert.equal(times(after, does("agent", "retro")), 0, `the retro is over, ${where}`);

  // A phase whose owner or fix the kill cut off goes on as its rest, told so.
  if (place === "phase" || place === "fix") {
    const next = after.find((a) => a.act === "phase");
    assert.ok(next?.act === "phase" && next.launch["rest"] === true && next.launch["ended"] === true, `the next launch is the rest of a phase cut off, ${where}: ${JSON.stringify(next)}`);
  }
}

describe("a runner killed", () => {
  it("at any act of a story's run is taken up by a new one, which loses no step, repeats none that is over and does only what the table's rows list", async () => {
    const seen = new Set<Place>();
    const taken = new Set<StoryAct>();
    for (const story of [EVERY_STEP, REFILL]) {
      const whole = await run(story, null);
      byItsRows(whole, taken);
      for (let kill = 0; kill < untilIdle(whole.acts); kill++) {
        const killed = await run(story, kill);
        seen.add(killed.killed!.place);
        goesOn(whole, killed);
        byItsRows(killed, taken);
      }
    }
    assert.deepEqual([...taken].sort(), Object.keys(table.acts).filter((a) => !UNSHOWN.includes(a as StoryAct)).sort(), "every act of the table is taken in some run");
    // The places left are those no step of a runner stands at: the story waits there, and a restart leaves it.
    const rests = PLACES.filter((place) => {
      const follows = follow(place, "restart");
      return isKept(place) && !seen.has(place) && "next" in follows && follows.next === "same" && follows.acts.length === 0;
    });
    assert.deepEqual(rests, ["waiting", "in-session", "stopped", "stopped-and-parked", "stopped-and-answered", "parked"]);
    // Those at which a runner takes no act of its own before the next place: the next test starts one at each.
    assert.deepEqual(PLACES.filter((place) => isKept(place) && !seen.has(place) && !rests.includes(place)), ["cut-off", "gate-owed", "answered"]);
  });
});

const AT = "2026-12-05T08:00:00.000Z";
const RUNNING = { status: "running", takenUp: AT, phases: ["1", "2"], phase: "2", rest: true, finished: ["1"] };
const PARK = { at: AT, by: "phase", phase: "2", decisions: [{ n: 1, text: "Which?", recommendation: null, confidence: null, answer: { text: "a", accepted: false, at: AT } }], lifted: AT };
/** A story under way in a store of version 17, which had no places: its life, the place it then has, and what a runner does first with its phases. */
const UNDER_WAY: Record<string, { life: object; place: Place; first: string }> = {
  "taken up": { life: { status: "todo", takenUp: AT }, place: "taking-up", first: "phase 1" },
  planned: { life: { status: "planned", takenUp: AT, phases: ["1"], phase: "1" }, place: "ready", first: "phase 1" },
  "before a phase": { life: { ...RUNNING, rest: false }, place: "before-phase", first: "phase 2" },
  "in a phase": { life: RUNNING, place: "before-phase", first: "the rest of phase 2" },
  "in a phase cut off": { life: { ...RUNNING, spent: [{ id: "runner-1", step: "phase 2", usd: 4, interrupted: true }] }, place: "cut-off", first: "the rest of phase 2, cut off" },
  "with its gate owed": { life: { ...RUNNING, gateOwed: true }, place: "gate-owed", first: "the gate" },
  "with its park answered": { life: { ...RUNNING, park: PARK }, place: "answered", first: "the rest of phase 2" },
  "past its phases": { life: { ...RUNNING, finished: ["1", "2"] }, place: "phases-done", first: "no phase" },
  "in its merge": { life: { status: "finishing", takenUp: AT, phases: ["1"], phase: "1", finished: ["1"], end: { step: "rebase", main: "m", tip: "t", at: AT } }, place: "merge-rebase", first: "no phase" },
};

describe("a story under way in a store of the version before the places", () => {
  for (const [what, { life: old, place, first }] of Object.entries(UNDER_WAY)) {
    it(`goes on from where it was: ${what}, now at \`${place}\``, async () => {
      const w = world(["alpha"]);
      const life = upgradedLife(old, 17);
      assert.equal(placeOf(life), place);
      const { status, ...state } = life;
      seedState(w.root, "alpha", state, status);
      if (status !== "todo") {
        assert.equal(w.deps.makeWorktree("alpha").ok, true);
        const handoff = join(w.deps.worktree("alpha"), "docs/plans/active/alpha.md");
        mkdirSync(dirname(handoff), { recursive: true });
        writeFileSync(handoff, handoffWith("alpha", "1"));
      }
      const did: string[] = [];
      const { phase } = w.deps;
      w.deps.phase = (cwd, id, name, launch) => (did.push(`${launch.rest ? "the rest of " : ""}phase ${name}${launch.ended ? ", cut off" : ""}`), phase(cwd, id, name, launch));
      w.npmHook = (_cwd, script) => (script === "test" && did.push("the gate"), null);
      assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
      assert.equal(did[0] ?? "no phase", first);
      const { life: end } = w.run("alpha");
      assert.deepEqual([end.status, stopOf(end), parkOf(end)], ["done", undefined, undefined]);
    });
  }
});

describe("an event that can't come where a story is", () => {
  it("may be a wait: the runner takes its waits from the table too", async () => {
    const w = world(["alpha"]);
    const runner = new QueueRun(w.deps, { resume: false });
    await assert.rejects(runner.waitInSlot("alpha", "usage-short", "for the ceiling", "no phase"), (e) => e instanceof ImpossibleEvent && e.place === "waiting" && e.event === "usage-short");
  });

  /** Two stories in two slots, one phase each; `during` runs in alpha's phase. */
  const beside = async (during: (w: World) => void): Promise<World> => {
    const w = world(["alpha", "beta"], { phases: 1, settings: { parallel: 2 } });
    const { phase } = w.deps;
    w.deps.phase = async (cwd, id, name, launch) => {
      if (id === "alpha") during(w);
      return await phase(cwd, id, name, launch);
    };
    await new QueueRun(w.deps, { resume: false }).run();
    return w;
  };
  const send = (w: World, command: Parameters<ReturnType<typeof storeFor>["apply"]>[0]): void => assert.ok(storeFor(w.root).apply(command, "user").ok);

  it("stops its own story with the pair in the message, and the other slot goes on", async () => {
    const w = await beside((world) => send(world, { kind: "aborted", id: "alpha" }));
    const { life } = w.run("alpha");
    assert.match(stopOf(life)?.reason ?? "", /^`owner-returned` can't come at `waiting`: /);
    assert.equal(w.story("beta").status, "done", w.lines.join("\n"));
  });

  it("ends the slot with a line when the story was made done meanwhile", async () => {
    const w = await beside((world) => send(world, { kind: "marked-done", id: "alpha", reason: "built by hand" }));
    assert.equal(w.story("alpha").status, "done");
    assert.ok(w.lines.some((l) => /alpha is done, so its slot ends: `owner-returned` can't come at `done`: the story is done/.test(l)), w.lines.join("\n"));
    assert.equal(w.story("beta").status, "done");
  });
});
