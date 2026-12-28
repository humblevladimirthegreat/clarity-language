// The `token-report --around` view on small synthetic transcripts and logs (no real ones).
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

import { aroundTranscripts, bashEvents, guardEvents, heavyEvents, LOOKBACK_MS, type Window } from "./token-report-around.ts";
import type { Transcript } from "./token-report-parse.ts";
import type { HeavyRun } from "./token-report-story.ts";

const at = (hms: string) => `2026-12-13T${hms}.000Z`;
/** The window 17:40 to 17:50. */
const W: Window = { from: Date.parse(at("17:40:00")), to: Date.parse(at("17:50:00")) };

/** A Bash call's tool_use line. */
const use = (id: string, t: string, command: string, bg = false) =>
  JSON.stringify({ type: "assistant", timestamp: at(t), message: { id: `m-${id}`, content: [{ type: "tool_use", id, name: "Bash", input: { command, ...(bg ? { run_in_background: true } : {}) } }] } });
/** A tool_result line for call `id`; a background result names its task. */
const result = (id: string, t: string, task?: string) =>
  JSON.stringify({ type: "user", timestamp: at(t), message: { content: [{ type: "tool_result", tool_use_id: id, content: task ? `Command running in background with ID: ${task}. Output is being written to: /x` : "ok" }] } });
/** A background run's end notice for call `id`. */
const notice = (id: string, t: string) => JSON.stringify({ type: "user", timestamp: at(t), message: { content: `<task-notification><tool-use-id>${id}</tool-use-id></task-notification>` } });

const transcript = (over: Partial<Transcript>): Transcript => ({ session: "s1000000-1", sub: false, lines: [], start: at("17:00:00"), id: "", desc: "", type: "", parent: null, depth: 0, ...over });

describe("token-report --around", () => {
  it("lists each Bash call that overlaps the window once, at its start, with how it ended or that it never did", () => {
    const main = transcript({
      lines: [
        use("t1", "16:30:00", "npm test -- old"), // started before the lookback: not listed though it never ended
        use("t2", "17:30:00", "ls"),
        result("t2", "17:30:01"), // ended before the window
        use("t3", "17:35:00", "npm test", true),
        result("t3", "17:35:01", "bgtask1"), // running into the window, never ended
        use("t4", "17:41:00", "git status"),
        result("t4", "17:41:02"),
        use("t5", "17:42:00", "npm run build", true),
        result("t5", "17:42:01", "bgtask2"),
        notice("t5", "17:44:00"),
        use("t6", "17:45:00", "npm run verify -- --changed"), // the crash cut it off
        use("t7", "17:51:00", "echo after"), // after the window
      ],
    });
    // A fork's transcript starts with its parent's lines: t4 is listed once, under the main session.
    const fork = transcript({ sub: true, id: "a2000000", desc: "Retro of x", depth: 1, lines: [use("t4", "17:41:00", "git status"), result("t4", "17:41:02"), use("u1", "17:43:00", "grep -n x f")] });
    assert.deepEqual(bashEvents([fork, main], W, false), [
      { at: Date.parse(at("17:35:00")), kind: "bash", text: "s1000000 main #3  bg bgtask1 no end notice  npm test" },
      { at: Date.parse(at("17:41:00")), kind: "bash", text: "s1000000 main #4  → 17:41:02  git status" },
      { at: Date.parse(at("17:42:00")), kind: "bash", text: "s1000000 main #5  bg bgtask2 → 17:44:00  npm run build" },
      { at: Date.parse(at("17:45:00")), kind: "bash", text: "s1000000 main #6  no result  npm run verify -- --changed" },
      { at: Date.parse(at("17:43:00")), kind: "bash", text: "s1000000/a2000000 Retro of x #2  no result  grep -n x f" },
    ]);
  });

  it("lists a heavy run's start and end that fall in the window, and the start of one that spans it", () => {
    const run = (checkout: string, asked: string, waitedMs: number, ranMs: number, extra: Partial<HeavyRun> = {}): HeavyRun => ({ checkout, command: "scripts/test.mjs", asked: at(asked), waitedMs, ranMs, exit: 0, slotsHeld: 1, slots: 2, ...extra });
    const runs = [
      run("/repo", "17:20:00", 0, 60_000), // over before the window
      run("/repo/.claude/worktrees/w1", "17:38:00", 0, 30 * 60_000), // spans the window
      run("/repo", "17:41:00", 45_000, 120_000, { exit: 1, availableMb: 5120 }),
    ];
    assert.deepEqual(heavyEvents(runs, "/repo", W), [
      { at: Date.parse(at("17:38:00")), kind: "heavy", text: "started  w1  scripts/test.mjs  (slots 1/2)" },
      { at: Date.parse(at("17:41:45")), kind: "heavy", text: "started  main  scripts/test.mjs  (slots 1/2, waited 45.0 s, 5.0 GB free)" },
      { at: Date.parse(at("17:43:45")), kind: "heavy", text: "ended    main  scripts/test.mjs  exit 1 after 2m 00s" },
    ]);
  });

  it("reads the memory guard's records in the window: a stop with its reason and commands, a job's end with its peak", () => {
    const limits = { maxProcs: 250, maxMb: 19000, floorMb: 2500 };
    const ended = { event: "ended" as const, command: "npm run verify", procs: 120, heldMb: 17600, availableMb: 5800, limits };
    const records = [
      { ...ended, at: at("17:30:00"), checkout: "/repo" },
      { ...ended, at: at("17:46:00"), checkout: "/repo/.claude/worktrees/w1" },
      { ...ended, at: at("17:47:00"), checkout: "/repo", event: "stopped" as const, command: "npm test", reason: "processes" as const, why: "it has 300 processes", stopped: 300, commands: ["280 × node --test x.test.ts"] },
    ];
    assert.deepEqual(guardEvents(records, "/repo", W), [
      { at: Date.parse(at("17:46:00")), kind: "guard", text: "ended    w1  npm run verify  (at most 120 processes and 17.2 GB, 5.7 GB left on the machine)" },
      { at: Date.parse(at("17:47:00")), kind: "guard", text: "stopped  main  npm test  (300 processes): it has 300 processes\n      280 × node --test x.test.ts" },
    ]);
  });

  it("reads a session last written in the lookback before the window, and skips one written before it and one started after the window", () => {
    const dir = mkdtempSync(join(tmpdir(), "around-"));
    try {
      const write = (session: string, lines: string[], mtime: number) => {
        const file = join(dir, `${session}.jsonl`);
        writeFileSync(file, lines.join("\n") + "\n");
        utimesSync(file, mtime / 1000, mtime / 1000);
      };
      // Cut off mid-call before the window began, so its file was last written then.
      write("crashed", [use("c1", "17:20:00", "npm test")], Date.parse(at("17:20:00")));
      write("stale", [use("s1", "16:00:00", "ls")], W.from - LOOKBACK_MS - 1000);
      write("later", [use("l1", "17:55:00", "ls")], Date.parse(at("17:55:00")));
      assert.deepEqual(aroundTranscripts([dir], W).map((t) => t.session), ["crashed"]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
