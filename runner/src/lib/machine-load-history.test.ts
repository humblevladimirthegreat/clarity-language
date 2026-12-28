// Tests the heavy-command classifier and the history share on a fixture full-runs.jsonl and synthetic transcripts in a temp config folder.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, describe, it } from "node:test";

import { heavyHistory, isHeavyCommand } from "./machine-load-history.ts";

describe("isHeavyCommand", () => {
  it("finds a full verify, a build and a bare npm test, not a scoped or cached check, a test file or another script", () => {
    const heavy = [
      "npm run verify",
      "npm run -s verify",
      "npm -s run verify",
      "npm run verify -- --allow-generate",
      "npm run verify -- --baseline",
      "npm run build",
      "npm run -s build 2>&1 | tail -30",
      "npm test",
      "npm test 2>&1 | tail -5",
      "npm test -- --test-name-pattern=foo",
      "cd /x && npm run verify",
      "git status; npm run build",
      "HEAVY_LOCK_HELD=1 npm run build",
    ];
    const light = [
      "npm run verify -- --changed",
      "npm run -s verify -- --changed --allow-generate",
      "npm run verify -- --since main",
      "npm run verify -- --since=main",
      "npm run verify -- --last",
      "npm run verify -- --baseline --reuse",
      "npm test -- runner/src/lib/machine-load-history.test.ts",
      "npm test -- src/a.test.ts --test-name-pattern=x",
      "npm run round-trip",
      "npm run verify-foo",
      "npm run build-cache",
      'echo "npm run build"',
      "git log",
      "cd /x && npm test -- scripts/a.test.ts",
    ];
    assert.deepEqual(
      [...heavy, ...light].filter((c) => isHeavyCommand(c)),
      heavy,
    );
  });
});

/** A Bash call: id, command, call and result times (minutes past 10:00), and whether it ran in the background. */
type Call = { id: string; command: string; at: number; done: number; background?: boolean };

const stamp = (min: number) => new Date(Date.UTC(2026, 0, 1, 10, min)).toISOString();

/** A transcript of the calls given, each tool_use written twice (as Claude Code repeats them) before its result. */
function transcript(calls: Call[]): string {
  const out: object[] = [];
  for (const c of calls) {
    const use = { type: "tool_use", id: c.id, name: "Bash", input: { command: c.command, ...(c.background ? { run_in_background: true } : {}) } };
    out.push({ type: "assistant", timestamp: stamp(c.at), message: { id: `m_${c.id}`, content: [use] } });
    out.push({ type: "assistant", timestamp: stamp(c.at), message: { id: `m_${c.id}`, content: [use] } });
    out.push({ type: "user", timestamp: stamp(c.done), message: { content: [{ type: "tool_result", tool_use_id: c.id, content: "ok" }] } });
  }
  return out.map((o) => JSON.stringify(o)).join("\n") + "\n";
}

describe("heavyHistory", () => {
  let dir: string;
  let config: string;
  let runs: string;
  before(() => {
    dir = mkdtempSync(join(tmpdir(), "machine-load-history-"));
    config = join(dir, "config");
    mkdirSync(join(config, "projects", "-repo"), { recursive: true });
    mkdirSync(join(config, "projects", "-repo-wt"), { recursive: true });
    // Phase s1 P1: 10:00-11:00, a 10-minute build, a scoped check, a background build.
    writeFileSync(
      join(config, "projects", "-repo", "s1.jsonl"),
      transcript([
        { id: "a", command: "npm run build", at: 5, done: 15 },
        { id: "b", command: "npm run verify -- --changed", at: 20, done: 30 },
        { id: "c", command: "npm run verify", at: 31, done: 32, background: true },
      ]),
    );
    // Phase s2 P2: 11:00-12:00, a 5-minute and a 15-minute full verify.
    writeFileSync(
      join(config, "projects", "-repo-wt", "s2.jsonl"),
      transcript([
        { id: "d", command: "cd /x && npm run -s verify 2>&1 | tail -3", at: 65, done: 70 },
        { id: "e", command: "npm test", at: 80, done: 95 },
      ]),
    );
    // A planner's transcript, which must not be read.
    writeFileSync(join(config, "projects", "-repo", "p1.jsonl"), transcript([{ id: "f", command: "npm run build", at: 0, done: 60 }]));
    runs = join(dir, "full-runs.jsonl");
    const entries = [
      { proposal: "story.md", role: "planner", session: "p1", start: stamp(0), end: stamp(60), exit: 0 },
      { proposal: "story.md", phase: "P1", session: "s1", start: stamp(0), end: stamp(60), exit: 0 },
      { proposal: "story.md", phase: "P2", session: "s2", start: stamp(60), end: stamp(120), exit: 0 },
      { proposal: "other.md", phase: "P1", session: "gone", start: stamp(120), end: stamp(130), exit: 0 },
      { proposal: "other.md", phase: "P2", session: "s1", start: stamp(130) },
    ];
    writeFileSync(runs, entries.map((e) => JSON.stringify(e)).join("\n") + "\n");
  });
  after(() => rmSync(dir, { recursive: true, force: true }));

  const summary = (phases: number, missing: number) => [
    `phases read: ${phases}; transcripts missing: ${missing}`,
    "heavy builds: 3, 30.0 min; mean 10.0 min per build",
    "background heavy calls left out: 1; heavy calls with no result: 0",
    "heavy share of phase wall time: 25.0% (30.0 of 120.0 min)",
  ];
  const listing = [
    "Per phase:",
    "  2026-01-01T10:00:00.000Z  story P1  builds 1  heavy 10.0 min  wall 60.0 min  share 16.7%",
    "  2026-01-01T11:00:00.000Z  story P2  builds 2  heavy 20.0 min  wall 60.0 min  share 33.3%",
    "Per story:",
    "  story (2 phases)  builds 3  heavy 30.0 min  wall 120.0 min  share 25.0%",
  ];

  it("gives the heavy share of schema 1 and 2 phase lines, skipping role entries and unended ones, from a date, and of a missing file", () => {
    const runs2 = join(dir, "full-runs-2.jsonl");
    const entries = [
      { schema: 2, role: "phase", story: "story", proposal: "story.md", phase: "P1", session: "s1", start: stamp(0), end: stamp(60), exit: 0 },
      // A numbered phase is labelled P<n>.
      { proposal: "story.md", phase: 2, session: "s2", start: stamp(60), end: stamp(120), exit: 0 },
      { schema: 2, role: "planner", story: "story", proposal: "story.md", session: "p1", start: stamp(0), end: stamp(60), exit: 0 },
    ];
    writeFileSync(runs2, entries.map((e) => JSON.stringify(e)).join("\n") + "\n");
    const cases: [string, string | undefined, { lines: string[]; listing: string[] }][] = [
      // The background build counts apart; the run log's unended line and its gone session's are left out.
      [runs, undefined, { lines: summary(2, 1), listing }],
      [runs2, undefined, { lines: summary(2, 0), listing }],
      [
        runs,
        stamp(60),
        {
          lines: [
            "phases read: 1; transcripts missing: 1",
            "heavy builds: 2, 20.0 min; mean 10.0 min per build",
            "background heavy calls left out: 0; heavy calls with no result: 0",
            "heavy share of phase wall time: 33.3% (20.0 of 60.0 min)",
          ],
          listing: [
            "Per phase:",
            "  2026-01-01T11:00:00.000Z  story P2  builds 2  heavy 20.0 min  wall 60.0 min  share 33.3%",
            "Per story:",
            "  story (1 phases)  builds 2  heavy 20.0 min  wall 60.0 min  share 33.3%",
          ],
        },
      ],
      [
        join(dir, "none.jsonl"),
        undefined,
        {
          lines: [
            "phases read: 0; transcripts missing: 0",
            "heavy builds: 0, 0.0 min; mean n/a min per build",
            "background heavy calls left out: 0; heavy calls with no result: 0",
            "heavy share of phase wall time: n/a (0.0 of 0.0 min)",
          ],
          listing: ["Per phase:", "Per story:"],
        },
      ],
    ];
    assert.deepEqual(
      cases.map(([fullRunsFile, since]) => heavyHistory({ fullRunsFile, configDirs: [config], since })),
      cases.map(([, , expected]) => expected),
    );
  });
});
