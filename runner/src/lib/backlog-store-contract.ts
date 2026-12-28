import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "node:test";

import { type Command, EPIC_PRIORITY_WRITERS } from "./backlog-commands.ts";
import { type EpicRecord, type StoryRecord, type Who, WHOS } from "./backlog-record.ts";
import type { Store, StoreEvent, Subject } from "./backlog-store.ts";
import type { Life } from "./run-queue-life.ts";
import { phaseName, epicFile, storyId } from "./plan-paths.ts";
import { phaseStep } from "./backlog-schemas.ts";

// What any store of the backlog must do, as cases that go through real commands and the `Store` interface only.
// A test file calls `storeContract` once for each implementation it has.

/** A store of the backlog's records, changed by the backlog's commands. */
export type BacklogStore = Store<StoryRecord, EpicRecord, Command>;

/** Makes a fresh, empty store over `backlogRules` that takes its time from `now`. The contract closes it. */
export type MakeBacklogStore = (now: () => Date) => BacklogStore;

/** The first time the contract's clock gives; each later call gives a minute more. */
const START = Date.parse("2026-12-07T10:00:00.000Z");
const MINUTE = 60_000;

const story = (id: string): Extract<Subject, { kind: "story" }> => ({ kind: "story", id: storyId(id) });
const epic = (file: string): Extract<Subject, { kind: "epic" }> => ({ kind: "epic", id: epicFile(file) });

/** A record that holds `life` and nothing else, made at `created`. */
const record = (life: Life, created: string, more: Partial<StoryRecord> = {}): StoryRecord => ({ life, priority: null, skipRetro: false, created, staged: {}, ...more });

/** Registers the contract's cases for the implementation `name`, each on a fresh store from `make`. */
export function storeContract(name: string, make: MakeBacklogStore): void {
  describe(`the backlog store's contract, ${name}`, () => {
    let store: BacklogStore;
    /** Every time the clock gave the store, in order. */
    let given: string[];

    beforeEach(() => {
      given = [];
      store = make(() => {
        const now = new Date(START + MINUTE * given.length);
        given.push(now.toISOString());
        return now;
      });
    });

    afterEach(() => store.close());

    /** Applies `command`, which must land as one more event, the last one, at a time the clock gave. */
    function land(command: Command, by: Who = "runner"): StoreEvent<Command> {
      const before = store.events();
      const result = store.apply(command, by);
      if (!result.ok) throw new Error(result.refusal);
      const { event } = result;
      assert.deepEqual({ by: event.by, command: event.command }, { by, command });
      assert.ok(given.includes(event.at), `the event's time ${event.at} is none the clock gave`);
      assert.ok(event.seq > (before.at(-1)?.seq ?? 0), `seq ${event.seq} does not follow ${before.at(-1)?.seq}`);
      assert.deepEqual(store.events(), [...before, event], `${command.kind} added one event, the last`);
      return event;
    }

    /** Why `command` is refused. The records and the events must be left as they were. */
    function refusal(command: Command, by: string = "runner"): string {
      const records = store.all();
      const events = store.events();
      const result = store.apply(command, by);
      assert.equal(result.ok, false, `${command.kind} was applied`);
      assert.deepEqual(store.all(), records, "a refusal leaves the records as they were");
      assert.deepEqual(store.events(), events, "a refusal adds no event");
      return result.ok ? "" : result.refusal;
    }

    it("walks a story from no record to done, one event per command, three for a phase", () => {
      const at = "2026-12-10T12:00:00.000Z";
      const spent1 = { step: phaseStep(phaseName("1")), points: 1.5, before: { used: 10, resets_at: at }, after: { used: 11.5, resets_at: at }, usd: 2, model: "opus", exit: 0 };
      // An entry as the runner wrote it before it kept readings: points alone, null when unmeasured.
      const spent2 = { step: phaseStep(phaseName("2")), points: null, usd: 1, model: "opus" };
      const cost1 = { phase: phaseName("1"), units: 3, delta: 1.5, usd: 2, model: "opus" };
      const sent: Command[] = [];
      let created = "";
      /** Sends `command` and checks the one record the store then holds. */
      const step = (command: Command, life: Life): void => {
        const event = land(command);
        sent.push(command);
        created ||= event.at;
        assert.deepEqual(event.subject, story("s"));
        assert.deepEqual(store.all(), { stories: { s: record(life, created) }, epics: {}, settings: {} }, `after ${command.kind}`);
        assert.deepEqual(store.story(storyId("s")), record(life, created));
      };

      assert.deepEqual(store.all(), { stories: {}, epics: {}, settings: {} });
      assert.deepEqual(store.events(), []);
      step({ kind: "planned", id: "s", phases: [phaseName("1"), phaseName("2")], small: false }, { status: "planned", phases: [phaseName("1"), phaseName("2")], phase: phaseName("1"), rest: false });
      step({ kind: "run-started", id: "s" }, { status: "running", phases: [phaseName("1"), phaseName("2")], phase: phaseName("1"), rest: false, finished: [] });

      const beforePhase = store.events().length;
      step({ kind: "moved", id: "s", event: "phase-launched" }, { status: "running", place: "phase", phases: [phaseName("1"), phaseName("2")], phase: phaseName("1"), rest: false, finished: [] });
      step({ kind: "phase-started", id: "s", session: "sess-1" }, { status: "running", place: "phase-over", phases: [phaseName("1"), phaseName("2")], phase: phaseName("1"), rest: true, finished: [], sessions: ["sess-1"] });
      // The record gives each entry an id by its writer and its place among that writer's; the command sent has none.
      const afterOne = { phases: [phaseName("1"), phaseName("2")], finished: [phaseName("1")], sessions: ["sess-1"], spent: [{ ...spent1, id: "runner-1" }], costs: [cost1] };
      step({ kind: "phase-ended", id: "s", spent: spent1, cost: cost1, finished: phaseName("1"), next: phaseName("2") }, { status: "running", ...afterOne, phase: phaseName("2"), rest: false });
      assert.deepEqual(store.events().slice(beforePhase).map((e) => e.command.kind), ["moved", "phase-started", "phase-ended"], "one phase is exactly three events");

      step({ kind: "moved", id: "s", event: "phase-launched" }, { status: "running", place: "phase", ...afterOne, phase: phaseName("2"), rest: false });
      step({ kind: "phase-started", id: "s" }, { status: "running", place: "phase-over", ...afterOne, phase: phaseName("2"), rest: true });
      const history = { ...afterOne, finished: [phaseName("1"), phaseName("2")], spent: [{ ...spent1, id: "runner-1" }, { ...spent2, id: "runner-2" }] };
      step({ kind: "phase-ended", id: "s", spent: spent2, finished: phaseName("2"), next: phaseName("2") }, { status: "running", ...history, phase: phaseName("2"), rest: false });
      step({ kind: "finishing", id: "s" }, { status: "finishing", ...history, phase: phaseName("2"), rest: false });
      step({ kind: "merge-waited", id: "s", ms: 800 }, { status: "finishing", ...history, phase: phaseName("2"), rest: false, mergeWaitMs: 800 });
      const cleanup = { step: "cleanup" as const, main: "m", tip: "t", at };
      step({ kind: "step-begun", id: "s", ...cleanup }, { status: "finishing", ...history, phase: phaseName("2"), rest: false, end: cleanup, mergeWaitMs: 800 });
      const changes = { files_changed: 3, lines_added: 12, lines_removed: 4, lines_modified: 4, commits: 2, lines: { code: { added: 9, removed: 4, moved: 2 }, test: { added: 3, removed: 0, moved: 0 } } };
      step({ kind: "done", id: "s", changes }, { status: "done", ...history, changes, mergeWaitMs: 800 });

      assert.equal(sent.length, 12);
      assert.deepEqual(store.events().map((e) => e.command), sent, "the log is the commands sent, in order");
      assert.equal(created, given[0], "`created` stays the first write's time");
    });

    it("leaves the records and the events as they were when a command is refused", () => {
      land({ kind: "planned", id: "s", phases: [phaseName("1")], small: true });
      land({ kind: "priority-set", subject: story("s"), value: 2 }, "user");
      land({ kind: "priority-set", subject: epic("big.md"), value: 1.5 }, "ui");
      assert.equal(store.events().length, 3);

      assert.equal(refusal({ kind: "done", id: "s" }), "story s: done refused: `merged` can't come at `ready`: the story's phases are not over");
      assert.equal(refusal({ kind: "phase-started", id: "s" }), "story s: phase-started refused: `owner-returned` can't come at `ready`: the story's run has not started");
      assert.equal(refusal({ kind: "run-started", id: "t" }), "story t: run-started refused: `run-started` can't come at `waiting`: the story has no phase yet");
      assert.equal(store.story(storyId("t")), null, "a refused command makes no record");
      assert.match(refusal({ kind: "run-started", id: "s" }, "planner"), /^story s: run-started refused: by "planner" is not one of /);
      assert.equal(store.events().length, 3);

      // The store still takes the command the status allows.
      land({ kind: "run-started", id: "s" });
      assert.equal(store.story(storyId("s"))?.life.status, "running");
    });

    it("refuses a command that would close a loop of holds", () => {
      for (const id of ["a", "b", "c"]) land({ kind: "planned", id, phases: [phaseName("1")], small: false });
      land({ kind: "held", id: "a", for: "b", paths: ["x.ts"], why: "footprint" });
      land({ kind: "held", id: "b", for: "c", paths: ["x.ts"], why: "footprint" });
      assert.equal(refusal({ kind: "held", id: "c", for: "a", paths: ["y.ts"], why: "overlaps" }), "story c: held refused: a loop of holds: a waits for b waits for c waits for a");
      const planned: Life = { status: "planned", phases: [phaseName("1")], phase: phaseName("1"), rest: false };
      assert.deepEqual(store.story(storyId("c"))?.life, planned);

      // The same hold for a story outside the chain closes no loop.
      const held = land({ kind: "held", id: "c", for: "d", paths: ["y.ts"], why: "overlaps" });
      assert.deepEqual(store.story(storyId("c"))?.life, { ...planned, held: { by: "d", paths: ["y.ts"], why: "overlaps", at: held.at.slice(0, 10) } });
    });

    it("refuses a command that would give two open stories one `takenUp`", () => {
      const stamp = "2026-12-01T08:00:00.000Z";
      const other = "2026-12-01T08:00:01.000Z";
      land({ kind: "planned", id: "a", phases: [phaseName("1")], small: false });
      land({ kind: "taken-up", id: "a", at: stamp });
      assert.equal(refusal({ kind: "taken-up", id: "b", at: stamp }), `story b: taken-up refused: takenUp ${stamp} is shared by a, b`);
      assert.equal(store.story(storyId("b")), null);

      land({ kind: "taken-up", id: "b", at: other });
      assert.equal(store.story(storyId("a"))?.life.takenUp, stamp);
      assert.equal(store.story(storyId("b"))?.life.takenUp, other);
    });

    it("reads a priority back with its writer, for each of the eight on a story, and for the user and the UI on an epic", () => {
      assert.equal(WHOS.length, 8);
      for (const [i, by] of WHOS.entries()) {
        const onStory = land({ kind: "priority-set", subject: story("s"), value: i + 1 }, by);
        assert.deepEqual(store.story(storyId("s"))?.priority, { value: i + 1, by, at: onStory.at });
        assert.deepEqual(store.all().stories[storyId("s")]?.priority, store.story(storyId("s"))?.priority);
        assert.deepEqual([onStory.by, onStory.subject], [by, story("s")]);
      }
      for (const [i, by] of EPIC_PRIORITY_WRITERS.entries()) {
        const onEpic = land({ kind: "priority-set", subject: epic("big.md"), value: i + 0.5 }, by);
        assert.deepEqual(store.epic(epicFile("big.md"))?.priority, { value: i + 0.5, by, at: onEpic.at });
        assert.deepEqual(store.all().epics[epicFile("big.md")]?.priority, store.epic(epicFile("big.md"))?.priority);
        assert.deepEqual([onEpic.by, onEpic.subject], [by, epic("big.md")]);
      }
      assert.match(refusal({ kind: "priority-set", subject: epic("big.md"), value: 9 }, "agent"), /^epic big\.md: priority-set refused: agent may not set an epic's priority/);
      assert.deepEqual(store.events(story("s")).map((e) => e.by), [...WHOS], "each event names its writer");
      assert.deepEqual(store.events(epic("big.md")).map((e) => e.by), [...EPIC_PRIORITY_WRITERS]);

      const cleared = land({ kind: "priority-set", subject: story("s"), value: null }, "user");
      assert.equal(store.story(storyId("s"))?.priority, null);
      assert.equal(cleared.by, "user");
    });

    it("makes a record at the first write to a story or an epic that has none", () => {
      assert.equal(store.story(storyId("new")), null);
      assert.equal(store.epic(epicFile("new.md")), null);

      const first = land({ kind: "skip-retro-set", id: "new", on: true }, "ui");
      assert.deepEqual(store.story(storyId("new")), record({ status: "todo" }, first.at, { skipRetro: true }));
      const second = land({ kind: "stopped", id: "new", reason: "a decision is open" }, "watcher");
      assert.notEqual(second.at, first.at);
      assert.deepEqual(store.story(storyId("new")), record({ status: "todo", stops: 1, stop: { reason: "a decision is open", at: second.at } }, first.at, { skipRetro: true }), "`created` stays the first write's time");

      const onEpic = land({ kind: "priority-set", subject: epic("new.md"), value: 3 }, "user");
      assert.deepEqual(store.epic(epicFile("new.md")), { priority: { value: 3, by: "user", at: onEpic.at }, created: onEpic.at });
      assert.deepEqual(Object.keys(store.all().stories), ["new"]);
      assert.deepEqual(Object.keys(store.all().epics), ["new.md"]);
    });

    it("lists one story's or one epic's commands in order with `events(of)`", () => {
      const a: Command[] = [
        { kind: "planned", id: "a", phases: [phaseName("1")], small: false },
        { kind: "run-started", id: "a" },
        { kind: "hold-lifted", id: "a" },
      ];
      const b: Command[] = [
        { kind: "priority-set", subject: story("b"), value: 4 },
        { kind: "skip-retro-set", id: "b", on: true },
      ];
      const big: Command[] = [
        { kind: "priority-set", subject: epic("big.md"), value: 1 },
        { kind: "priority-set", subject: epic("big.md"), value: null },
      ];
      const order = [a[0]!, b[0]!, big[0]!, a[1]!, big[1]!, b[1]!, a[2]!];
      const landed = order.map((command) => land(command, "user"));

      assert.deepEqual(store.events(), landed);
      assert.deepEqual(store.events(story("a")).map((e) => e.command), a);
      assert.deepEqual(store.events(story("b")).map((e) => e.command), b);
      assert.deepEqual(store.events(epic("big.md")).map((e) => e.command), big);
      for (const of of [story("a"), story("b"), epic("big.md")]) {
        assert.deepEqual(store.events(of), landed.filter((e) => e.subject.kind === of.kind && e.subject.id === of.id));
      }
      assert.deepEqual(store.events(story("none")), []);
      assert.deepEqual(store.events(epic("a")), [], "an epic and a story of one name are two subjects");
    });
  });
}
