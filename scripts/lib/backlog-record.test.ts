import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { type Cloud, type SessionBuild, LANDING_STEPS, newEpicRecord, newStoryRecord, parseEpic, parseStory, type Priority } from "./backlog-record.ts";
import type { Life } from "./run-queue-life.ts";
import { phaseName } from "./plan-paths.ts";
import { phaseStep } from "./backlog-schemas.ts";

const AT = "2026-12-07T10:00:00.000Z";
const priority: Priority = { value: 2, by: "user", at: AT };
const record = (life: unknown, more: Record<string, unknown> = {}): Record<string, unknown> => ({ life, priority: null, skipRetro: false, created: AT, staged: {}, ...more });
const refusal = (parse: () => unknown): string => {
  try {
    parse();
  } catch (e) {
    return (e as Error).message;
  }
  return "";
};

describe("a story's record", () => {
  it("parses a record of each status, one whose spent entries carry ids, and a fresh one with no priority", () => {
    const spent = [
      { id: "runner-1", step: "planning", points: 2, usd: 1.5 },
      { id: "runner-2", step: phaseStep(phaseName("1")), points: null, shared: true, model: "opus" },
      { id: "runner-3", step: "retro", points: 0, usd: 0, skipped: "skipRetro", exit: 0 },
    ];
    const lives: Life[] = [
      { status: "todo" },
      { status: "planned", phases: [phaseName("1"), phaseName("2")], phase: phaseName("1"), rest: false, small: true },
      { status: "running", phases: [phaseName("1"), phaseName("2")], phase: phaseName("2"), rest: true, finished: [phaseName("1")], costs: [{ phase: phaseName("1"), units: 2, delta: 1.5, model: "opus" }] },
      { status: "finishing", phases: [phaseName("1")], phase: phaseName("1"), finished: [phaseName("1")], spent: [{ step: phaseStep(phaseName("1")), points: 1.2, usd: 3 }] },
      { status: "done", phases: [phaseName("1")], finished: [phaseName("1")], sessions: ["s1"], takenUp: AT, spent } as Life,
    ];
    const negative = { ...priority, value: -1.5 };
    for (const life of lives) assert.deepEqual(parseStory("s", record(life, { priority: negative, skipRetro: true })), { life, priority: negative, skipRetro: true, created: AT, staged: {} });
    const fresh = newStoryRecord(AT);
    assert.deepEqual(fresh, { life: { status: "todo" }, priority: null, skipRetro: false, created: AT, staged: {} });
    assert.deepEqual(parseStory("s", { ...fresh, created: null, staged: undefined }), { ...fresh, created: null });
  });

  it("fills the defaults of a running life", () => {
    assert.deepEqual(parseStory("s", record({ status: "running", phases: ["1"], phase: "1" })).life, { status: "running", phases: ["1"], phase: "1", rest: false, finished: [] });
  });

  it("reads an older runner's `P2` as phase `2`", () => {
    const parsed = parseStory("s", record({ status: "running", phases: ["P1", "P2"], phase: "P2", finished: ["P1"], spent: [{ id: "runner-1", step: "planning" }] }));
    assert.deepEqual([parsed.life.status === "running" && parsed.life.phases, "phase" in parsed.life && parsed.life.phase], [["1", "2"], "2"]);
  });

  it("refuses what the schema does not take, naming the record and each issue's path", () => {
    const session = { session: "sess-c", url: "https://claude.ai/code/sess-c", fired: AT };
    const fresh: SessionBuild = { sessions: ["sess-1"], claimed: AT, reading: null, worktree: ".claude/worktrees/s" };
    const running = { status: "running", phases: ["1"], phase: "1", rest: true, finished: [] };
    const todo = { status: "todo" };
    const cases: [Record<string, unknown>, RegExp][] = [
      [record({ status: "planned", phase: "1" }), /^story s: life\.phases: /],
      [record({ status: "todo", spent: [{ id: "runner-1", step: "phse 1" }] }), /^story s: life\.spent\.0\.step: /],
      [record({ status: "todo", spent: [{ id: 1, step: "plan", points: 2 }] }), /^story s: life\.spent\.0\.id: /],
      [{ life: todo, priority: { value: "2", by: "user", at: AT }, skipRetro: "no", created: AT }, /^story s: priority\.value: [^;]+; skipRetro: /],
      [record(todo, { priority: { value: 2, by: "planner", at: AT } }), /^story s: priority\.by: /],
      [record(todo, { staged: { other: { value: 2, by: "planner", at: AT } } }), /^story s: staged\.other\.by: /],
      [record(todo, { status: "todo" }), /^story s: \(root\): Unrecognized key: "status"/],
      [record({ status: "todo", phase: "1" }), /^story s: life: Unrecognized key: "phase"/],
      [record(todo, { priority: { value: 1e21, by: "user", at: AT } }), /^story s: priority\.value: priority must be a plain decimal number/],
      [record(todo, { cloud: { ...session, watcher: 12 } }), /^story s: cloud: Unrecognized key: "watcher"/],
      [record(todo, { cloud: { url: null, fired: null } }), /^story s: cloud\.session: /],
      [record(todo, { cloud: { ...session, landing: "rebased" } }), /^story s: cloud\.landing: /],
      [record(todo, { cloud: { ...session, held: { by: "a", why: "footprint", since: AT, ceiling: null } } }), /^story s: cloud\.held\.by: /],
      [record(todo, { cloud: null }), /^story s: cloud: /],
      [record(running, { sessionBuild: { ...fresh, sessions: [] } }), /^story s: sessionBuild\.sessions: /],
      [record(running, { sessionBuild: { ...fresh, forced: { by: ["a"], why: " " } } }), /^story s: sessionBuild\.forced\.why: /],
      [record(running, { sessionBuild: { ...fresh, held: true } }), /^story s: sessionBuild: Unrecognized key: "held"/],
    ];
    for (const [value, expected] of cases) assert.match(refusal(() => parseStory("s", value)), expected);
  });

  it("refuses a hold for the story itself, a priority it stages for itself or on a done story, and a cloud record a session build claims", () => {
    const held = { by: "s", paths: ["a.ts"], why: "footprint", at: "2026-12-07" };
    const sessionBuild: SessionBuild = { sessions: ["sess-1"], claimed: AT, reading: null, worktree: ".claude/worktrees/s" };
    const cloud: Cloud = { session: "sess-c", url: "https://claude.ai/code/sess-c", fired: AT };
    assert.deepEqual(
      [
        record({ status: "todo", held }),
        record({ status: "todo" }, { staged: { s: priority } }),
        record({ status: "done" }, { staged: { other: priority } }),
        record({ status: "todo" }, { cloud, sessionBuild }),
      ].map((value) => refusal(() => parseStory("s", value))),
      [
        "story s: life.held.by: s is held for itself",
        "story s: staged.s: s stages its own priority",
        "story s: staged: a done story stages no priority, and this one stages other",
        "story s: sessionBuild: a story in the cloud is not claimed by a session build too",
      ],
    );
    assert.deepEqual(parseStory("t", record({ status: "todo", held }, { staged: { s: priority } })).staged, { s: priority }, "the same record under another id is fine");
  });

  it("parses a record's `cloud` and `sessionBuild` parts, and gives a record with neither no key for them", () => {
    const held = { by: ["a", "b"], why: "footprint", since: AT, ceiling: null };
    const session = { session: "sess-c", url: "https://claude.ai/code/sess-c", fired: AT };
    const clouds: Cloud[] = [
      { session: null, url: null, fired: null },
      { session: null, url: null, fired: null, held: { ...held, ceiling: 40 }, tip: "abc123", copied: AT },
      { ...session, tip: "abc123", copied: AT, stop: "verify failed" },
      ...LANDING_STEPS.map((landing) => ({ ...session, tip: "abc123", copied: AT, landing })),
    ];
    const running = { status: "running", phases: ["1"], phase: "1", rest: false, finished: [] };
    for (const cloud of clouds) assert.deepEqual(parseStory("s", record(running, { cloud })).cloud, cloud);
    const fresh: SessionBuild = { sessions: ["sess-1"], claimed: AT, reading: { used: 0.4, resets_at: AT }, worktree: ".claude/worktrees/s" };
    const claims: SessionBuild[] = [
      { ...fresh, forced: { by: ["a", "b"], why: "a is idle" } },
      { ...fresh, sessions: ["sess-1", "sess-2"], stopped: AT, stop: "the merge failed", landing: "merged", landingBegun: { step: "pushed", main: "m1", tip: "t1", at: AT } },
    ];
    for (const sessionBuild of claims) assert.deepEqual(parseStory("s", record(running, { sessionBuild })).sessionBuild, sessionBuild);
    const bare = parseStory("s", record({ status: "todo" }));
    assert.deepEqual([Object.hasOwn(bare, "cloud"), Object.hasOwn(bare, "sessionBuild")], [false, false]);
  });
});

describe("an epic's record", () => {
  it("parses with a priority and with none", () => {
    assert.deepEqual(parseEpic("e.md", { priority, created: AT }), { priority, created: AT });
    assert.deepEqual(parseEpic("e.md", newEpicRecord(AT)), { priority: null, created: AT });
  });

  it("refuses an unknown `by` and an unknown key, naming the epic's file", () => {
    assert.match(refusal(() => parseEpic("e.md", { priority: { value: 1, by: "nobody", at: AT }, created: AT })), /^epic e\.md: priority\.by: /);
    assert.match(refusal(() => parseEpic("e.md", { priority: null, created: AT, status: "ready" })), /^epic e\.md: \(root\): Unrecognized key: "status"/);
  });
});
