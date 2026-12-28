// Two processes write one store at once: the store's one test on real processes. It makes a store in a temp folder
// and starts two children (backlog-store-child.ts) that open it and wait; both are let go together, so the order of
// their commands is SQLite's to settle. No assertion rests on which child wins, and none on a set time or a poll: a
// child is waited on by the events of its output and its exit. The rules the race relies on are tested in process:
// each refusal in backlog-commands.test.ts, two connections on one store in backlog-store.test.ts.
import assert from "node:assert/strict";
import { type ChildProcess, spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, describe, it } from "node:test";

import { checkoutRoot } from "./checkout-root.ts";
import { backlogRules, type Command } from "./backlog-commands.ts";
import type { EpicRecord, StoryRecord } from "./backlog-record.ts";
import { createStore, openStore, STORE_VERSION, type Store } from "./backlog-store.ts";
import { storyId } from "./plan-paths.ts";

const ROOT = checkoutRoot();
const CHILD = join(import.meta.dirname, "backlog-store-child.ts");

type Line = { ok: true; seq: number } | { ok: false; refusal: string };

interface Writer {
  child: ChildProcess;
  /** What the child has printed so far, stdout and stderr. */
  out: () => string;
  finished: () => boolean;
  /** Resolves once the child has printed `ready`, or has ended without it. */
  ready: Promise<void>;
  /** Lets the child apply its commands: the line it waits for, then the end of its stdin. */
  go: () => void;
  done: Promise<number | null>;
}

/** Every child a test started, so a failed test leaves none running. */
const started: Writer[] = [];

// Spawned on purpose, two children in the file's one test: the subject is two processes racing to write one SQLite
// store, which one process with two connections would not show. A child is piped, not detached, and runs
// backlog-store-child.ts, which starts nothing.
/** Starts a child that opens the store at `file` and, once let go, applies `commands` as `by`. */
function writer(file: string, by: string, commands: Command[]): Writer {
  const child = spawn(process.execPath, ["--import", "tsx", CHILD, file, by, JSON.stringify(commands)], { cwd: ROOT, stdio: ["pipe", "pipe", "pipe"] });
  let out = "";
  let finished = false;
  let isReady = () => {};
  const ready = new Promise<void>((resolve) => (isReady = resolve));
  const seen = (d: Buffer) => {
    out += d;
    if (out.includes("ready\n")) isReady();
  };
  child.stdout?.on("data", seen);
  child.stderr?.on("data", seen);
  child.stdin?.on("error", () => {}); // a killed child's pipe
  const done = new Promise<number | null>((resolve) =>
    child.on("close", (code) => {
      finished = true;
      isReady();
      resolve(code);
    }),
  );
  const made: Writer = { child, out: () => out, finished: () => finished, ready, go: () => child.stdin?.end("go\n"), done };
  started.push(made);
  return made;
}

/**
 * Runs two children on the store at `file`, one per command list, and returns each one's result lines. Both have
 * the store open before either is let go.
 */
async function race(file: string, sides: readonly [{ by: string; commands: Command[] }, { by: string; commands: Command[] }]): Promise<[Line[], Line[]]> {
  const writers = sides.map((side) => writer(file, side.by, side.commands));
  for (const w of writers) await w.ready;
  for (const w of writers) w.go();
  const lines: Line[][] = [];
  for (const [i, w] of writers.entries()) {
    assert.equal(await w.done, 0, `child ${i + 1} failed: ${w.out()}`);
    const printed = w.out().trim().split("\n");
    assert.equal(printed[0], "ready", w.out());
    lines.push(printed.slice(1).map((line) => JSON.parse(line) as Line));
    assert.equal(lines[i]!.length, sides[i]!.commands.length, `child ${i + 1} printed one line per command: ${w.out()}`);
  }
  return [lines[0]!, lines[1]!];
}

const refused = (lines: Line[]): string[] => lines.flatMap((line) => (line.ok ? [] : [line.refusal]));
/** Whom the story is held for, when it is. A done story is held for none. */
const heldFor = (record: StoryRecord | null): string | undefined => (record && record.life.status !== "done" ? record.life.held?.by : undefined);
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);

describe("two processes on one store", () => {
  after(() => {
    for (const w of started) if (!w.finished()) w.child.kill("SIGKILL");
  });

  // One race carries three checks, each on stories of its own, so none meets another: forty priorities, twenty a
  // child; ten pairs of holds that would make a loop (the left child holds a-i for b-i while the right one holds b-i
  // for a-i); and ten pairs of stories taking the same takenUp. The timeout only fails a child that never ends.
  it("land every command that may land with no gap in seq, and refuse exactly one of two holds that would make a loop and one of two stories taking the same takenUp", { timeout: 60_000 }, async (t) => {
    const dir = mkdtempSync(join(tmpdir(), "backlog-store-procs-"));
    t.after(() => rmSync(dir, { recursive: true, force: true }));
    const file = join(dir, "store.db");
    createStore(file, backlogRules, { version: STORE_VERSION, stories: {}, epics: {}, events: [] }).close();

    const priorities = (prefix: string): Command[] => range(20).map((i) => ({ kind: "priority-set", subject: { kind: "story", id: `${prefix}-${i}` }, value: i + 1 }));
    const hold = (id: string, other: string): Command => ({ kind: "held", id, for: other, paths: ["x.ts"], why: "overlaps" });
    const stamp = (i: number): string => `2026-05-06T07:08:${String(i).padStart(2, "0")}.000Z`;
    const take = (prefix: string): Command[] => range(10).map((i) => ({ kind: "taken-up", id: `${prefix}-${i}`, at: stamp(i) }));
    const [left, right] = await race(file, [
      { by: "ui", commands: [...priorities("left"), ...range(10).map((i) => hold(`a-${i}`, `b-${i}`)), ...take("c")] },
      { by: "agent", commands: [...priorities("right"), ...range(10).map((i) => hold(`b-${i}`, `a-${i}`)), ...take("d")] },
    ]);
    const part = (lines: Line[]) => ({ priorities: lines.slice(0, 20), holds: lines.slice(20, 30), takes: lines.slice(30) });
    const [l, r] = [part(left), part(right)];

    assert.deepEqual(refused([...l.priorities, ...r.priorities]), []);
    const told = [...left, ...right].flatMap((line) => (line.ok ? [line.seq] : [])).sort((a, b) => a - b);
    assert.deepEqual(told, range(60).map((i) => i + 1), "the children were told sixty seq values, each once: forty priorities, ten holds, ten takenUps");

    const store: Store<StoryRecord, EpicRecord, Command> = openStore(file, backlogRules);
    try {
      const events = store.events();
      assert.deepEqual(events.map((e) => e.seq), range(60).map((i) => i + 1), "a refused command adds no event");
      for (const [prefix, by] of [["left", "ui"], ["right", "agent"]] as const) {
        const own = events.filter((e) => e.by === by && e.command.kind === "priority-set");
        // Each child's commands are in the log in the order it sent them, whatever the other did between.
        assert.deepEqual(own.map((e) => e.command), priorities(prefix));
        for (const i of range(20)) {
          const priority = store.story(storyId(`${prefix}-${i}`))?.priority;
          assert.deepEqual([priority?.value, priority?.by], [i + 1, by], `${prefix}-${i}`);
        }
      }
      for (const i of range(10)) {
        const holds = [l.holds[i]!, r.holds[i]!];
        assert.equal(holds.filter((line) => line.ok).length, 1, `pair ${i}: ${JSON.stringify(holds)}`);
        assert.match(refused(holds)[0]!, /^story [ab]-\d: held refused: a loop of holds: /);
        // The store holds the one hold that landed, so no loop: the refused story has no hold, or no record at all.
        assert.equal(heldFor(store.story(storyId(`a-${i}`))), l.holds[i]!.ok ? `b-${i}` : undefined, `pair ${i}`);
        assert.equal(heldFor(store.story(storyId(`b-${i}`))), r.holds[i]!.ok ? `a-${i}` : undefined, `pair ${i}`);

        const takes = [l.takes[i]!, r.takes[i]!];
        assert.equal(takes.filter((line) => line.ok).length, 1, `stamp ${i}: ${JSON.stringify(takes)}`);
        const who = l.takes[i]!.ok ? `c-${i}, d-${i}` : `d-${i}, c-${i}`;
        assert.equal(refused(takes)[0], `story ${l.takes[i]!.ok ? "d" : "c"}-${i}: taken-up refused: takenUp ${stamp(i)} is shared by ${who}`);
        assert.equal(store.story(storyId(`c-${i}`))?.life.takenUp, l.takes[i]!.ok ? stamp(i) : undefined, `stamp ${i}`);
        assert.equal(store.story(storyId(`d-${i}`))?.life.takenUp, r.takes[i]!.ok ? stamp(i) : undefined, `stamp ${i}`);
      }
      const taken = Object.values(store.all().stories).flatMap((record) => (record.life.takenUp === undefined ? [] : [record.life.takenUp]));
      assert.deepEqual(taken.sort(), range(10).map(stamp), "each stamp is held by one story");
    } finally {
      store.close();
    }
  });
});
