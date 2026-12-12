// Two processes write one store at once. Each test makes a store in a temp folder and starts two children
// (backlog-store-child.ts) that open it and wait; both are let go together, so the order of their commands is
// SQLite's to settle. No assertion rests on which child wins, and none on a set time: a child is waited on by its lines.
import assert from "node:assert/strict";
import { type ChildProcess, spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, afterEach, beforeEach, describe, it } from "node:test";

import { backlogRules, type Command } from "./backlog-commands.ts";
import type { EpicRecord, StoryRecord } from "./backlog-record.ts";
import { createStore, openStore, STORE_VERSION, type Store } from "./backlog-store.ts";
import { storyId } from "./plan-paths.ts";

const ROOT = join(import.meta.dirname, "..", "..");
const CHILD = join(import.meta.dirname, "backlog-store-child.ts");

type Line = { ok: true; seq: number } | { ok: false; refusal: string };

interface Writer {
  child: ChildProcess;
  /** What the child has printed so far, stdout and stderr. */
  out: () => string;
  finished: () => boolean;
  /** Lets the child apply its commands: the line it waits for, then the end of its stdin. */
  go: () => void;
  done: Promise<number | null>;
}

/** Every child a test started, so a failed test leaves none running. */
const started: Writer[] = [];

// Spawned on purpose, two a test: the subject is two processes racing to write one SQLite store, which one process
// with two connections would not show.
/** Starts a child that opens the store at `file` and, once let go, applies `commands` as `by`. */
function writer(file: string, by: string, commands: Command[]): Writer {
  const child = spawn(process.execPath, ["--import", "tsx", CHILD, file, by, JSON.stringify(commands)], { cwd: ROOT, stdio: ["pipe", "pipe", "pipe"] });
  let out = "";
  let finished = false;
  child.stdout?.on("data", (d) => (out += d));
  child.stderr?.on("data", (d) => (out += d));
  child.stdin?.on("error", () => {}); // a killed child's pipe
  const done = new Promise<number | null>((resolve) =>
    child.on("close", (code) => {
      finished = true;
      resolve(code);
    }),
  );
  const made: Writer = { child, out: () => out, finished: () => finished, go: () => child.stdin?.end("go\n"), done };
  started.push(made);
  return made;
}

async function until(test: () => boolean, what: () => string, ms = 30_000): Promise<void> {
  const end = Date.now() + ms;
  while (!test()) {
    if (Date.now() > end) throw new Error(`timed out waiting for ${what()}`);
    await new Promise((r) => setTimeout(r, 10));
  }
}

/**
 * Runs two children on the store at `file`, one per command list, and returns each one's result lines. Both have
 * the store open before either is let go.
 */
async function race(file: string, sides: readonly [{ by: string; commands: Command[] }, { by: string; commands: Command[] }]): Promise<[Line[], Line[]]> {
  const writers = sides.map((side) => writer(file, side.by, side.commands));
  for (const w of writers) {
    await until(
      () => w.out().includes("ready\n") || w.finished(),
      () => `a child to open the store; it printed: ${w.out()}`,
    );
  }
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
  let dir = "";
  let file = "";
  const reopen = (): Store<StoryRecord, EpicRecord, Command> => openStore(file, backlogRules);

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "backlog-store-procs-"));
    file = join(dir, "store.db");
    createStore(file, backlogRules, { version: STORE_VERSION, stories: {}, epics: {}, events: [] }).close();
  });
  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
  });
  after(() => {
    for (const w of started) if (!w.finished()) w.child.kill("SIGKILL");
  });

  it("land all forty commands, twenty each on stories of their own, as forty events with no gap in seq", async () => {
    const commands = (prefix: string): Command[] => range(20).map((i) => ({ kind: "priority-set", subject: { kind: "story", id: `${prefix}-${i}` }, value: i + 1 }));
    const [ui, agent] = await race(file, [
      { by: "ui", commands: commands("left") },
      { by: "agent", commands: commands("right") },
    ]);
    assert.deepEqual(refused([...ui, ...agent]), []);
    const told = [...ui, ...agent].map((line) => (line.ok ? line.seq : 0)).sort((a, b) => a - b);
    assert.deepEqual(told, range(40).map((i) => i + 1), "the children were told forty seq values, each once");

    const store = reopen();
    try {
      const events = store.events();
      assert.deepEqual(events.map((e) => e.seq), range(40).map((i) => i + 1));
      for (const [prefix, by] of [["left", "ui"], ["right", "agent"]] as const) {
        const own = events.filter((e) => e.by === by);
        // Each child's commands are in the log in the order it sent them, whatever the other did between.
        assert.deepEqual(own.map((e) => e.command), commands(prefix));
        for (const i of range(20)) {
          const priority = store.story(storyId(`${prefix}-${i}`))?.priority;
          assert.equal(priority?.value, i + 1, `${prefix}-${i}`);
          assert.equal(priority?.by, by, `${prefix}-${i}`);
        }
      }
      assert.equal(Object.keys(store.all().stories).length, 40);
    } finally {
      store.close();
    }
  });

  it("refuse exactly one of two holds that would make a loop, whichever lands second", async () => {
    // Ten pairs: the left child holds a-i for b-i while the right one holds b-i for a-i.
    const hold = (id: string, other: string): Command => ({ kind: "held", id, for: other, paths: ["x.ts"], why: "overlaps" });
    const [left, right] = await race(file, [
      { by: "runner", commands: range(10).map((i) => hold(`a-${i}`, `b-${i}`)) },
      { by: "runner", commands: range(10).map((i) => hold(`b-${i}`, `a-${i}`)) },
    ]);
    const store = reopen();
    try {
      for (const i of range(10)) {
        const pair = [left[i]!, right[i]!];
        assert.equal(pair.filter((line) => line.ok).length, 1, `pair ${i}: ${JSON.stringify(pair)}`);
        assert.match(refused(pair)[0]!, /^story [ab]-\d: held refused: a loop of holds: /);
        // The store holds the one hold that landed, so no loop: the refused story has no hold, or no record at all.
        const [a, b] = [store.story(storyId(`a-${i}`)), store.story(storyId(`b-${i}`))];
        assert.equal(heldFor(a), left[i]!.ok ? `b-${i}` : undefined, `pair ${i}`);
        assert.equal(heldFor(b), right[i]!.ok ? `a-${i}` : undefined, `pair ${i}`);
      }
      assert.deepEqual(store.events().map((e) => e.seq), range(10).map((i) => i + 1), "a refused command adds no event");
    } finally {
      store.close();
    }
  });

  it("refuse exactly one of two stories taking the same takenUp", async () => {
    const stamp = (i: number): string => `2026-05-06T07:08:${String(i).padStart(2, "0")}.000Z`;
    const take = (prefix: string): Command[] => range(10).map((i) => ({ kind: "taken-up", id: `${prefix}-${i}`, at: stamp(i) }));
    const [left, right] = await race(file, [
      { by: "runner", commands: take("a") },
      { by: "runner", commands: take("b") },
    ]);
    const store = reopen();
    try {
      for (const i of range(10)) {
        const pair = [left[i]!, right[i]!];
        assert.equal(pair.filter((line) => line.ok).length, 1, `stamp ${i}: ${JSON.stringify(pair)}`);
        const who = left[i]!.ok ? `a-${i}, b-${i}` : `b-${i}, a-${i}`;
        assert.equal(refused(pair)[0], `story ${left[i]!.ok ? "b" : "a"}-${i}: taken-up refused: takenUp ${stamp(i)} is shared by ${who}`);
        assert.equal(store.story(storyId(`a-${i}`))?.life.takenUp, left[i]!.ok ? stamp(i) : undefined, `stamp ${i}`);
        assert.equal(store.story(storyId(`b-${i}`))?.life.takenUp, right[i]!.ok ? stamp(i) : undefined, `stamp ${i}`);
      }
      const taken = Object.values(store.all().stories).flatMap((record) => (record.life.takenUp === undefined ? [] : [record.life.takenUp]));
      assert.deepEqual(taken.sort(), range(10).map(stamp), "each stamp is held by one story");
      assert.equal(store.events().length, 10);
    } finally {
      store.close();
    }
  });
});
