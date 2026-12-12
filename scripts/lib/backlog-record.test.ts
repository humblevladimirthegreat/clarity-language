import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { type Cloud, type SessionBuild, LANDING_STEPS, newEpicRecord, newStoryRecord, parseEpic, parseStory, type Priority, type StoryRecord, WHOS } from "./backlog-record.ts";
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
  const lives: Life[] = [
    { status: "todo" },
    { status: "planned", phases: [phaseName("1"), phaseName("2")], phase: phaseName("1"), rest: false, small: true },
    { status: "running", phases: [phaseName("1"), phaseName("2")], phase: phaseName("2"), rest: true, finished: [phaseName("1")], costs: [{ phase: phaseName("1"), units: 2, delta: 1.5, model: "opus" }] },
    { status: "finishing", phases: [phaseName("1")], phase: phaseName("1"), finished: [phaseName("1")], spent: [{ step: phaseStep(phaseName("1")), points: 1.2, usd: 3 }] },
    { status: "done", phases: [phaseName("1")], finished: [phaseName("1")], sessions: ["s1"], takenUp: AT },
  ];

  for (const life of lives) {
    it(`parses a ${life.status} record`, () => {
      const parsed = parseStory("s", record(life, { priority, skipRetro: true }));
      assert.deepEqual(parsed, { life, priority, skipRetro: true, created: AT, staged: {} });
    });
  }

  it("parses a record with no priority and no creation time, and reads a missing `staged` as none", () => {
    const parsed = parseStory("s", { life: { status: "todo" }, priority: null, skipRetro: false, created: null });
    assert.deepEqual(parsed, { life: { status: "todo" }, priority: null, skipRetro: false, created: null, staged: {} });
  });

  it("fills the defaults of a running life", () => {
    const parsed = parseStory("s", record({ status: "running", phases: ["1"], phase: "1" }));
    assert.deepEqual(parsed.life, { status: "running", phases: ["1"], phase: "1", rest: false, finished: [] });
  });

  it("refuses a planned life with no phases, naming the record", () => {
    const message = refusal(() => parseStory("the-story", record({ status: "planned", phase: "1" })));
    assert.match(message, /^story the-story: life\.phases: /);
  });

  it("refuses a spent entry whose step no runner writes, and reads an older runner's `P2` as phase `2`", () => {
    const message = refusal(() => parseStory("s", record({ status: "todo", spent: [{ id: "runner-1", step: "phse 1" }] })));
    assert.match(message, /^story s: life\.spent\.0\.step: /);
    const parsed = parseStory("s", record({ status: "running", phases: ["P1", "P2"], phase: "P2", finished: ["P1"], spent: [{ id: "runner-1", step: "planning" }] }));
    assert.deepEqual([parsed.life.status === "running" && parsed.life.phases, "phase" in parsed.life && parsed.life.phase], [["1", "2"], "2"]);
  });

  it("lists every issue as `path: message`", () => {
    const message = refusal(() => parseStory("s", { life: { status: "todo" }, priority: { value: "2", by: "user", at: AT }, skipRetro: "no", created: AT }));
    assert.match(message, /^story s: priority\.value: [^;]+; skipRetro: /);
  });

  it("refuses an unknown `by`", () => {
    const message = refusal(() => parseStory("s", record({ status: "todo" }, { priority: { value: 2, by: "planner", at: AT } })));
    assert.match(message, /^story s: priority\.by: /);
    assert.match(refusal(() => parseStory("s", record({ status: "todo" }, { staged: { other: { value: 2, by: "planner", at: AT } } }))), /^story s: staged\.other\.by: /);
  });

  it("takes each known `by`", () => {
    for (const by of WHOS) assert.equal(parseStory("s", record({ status: "todo" }, { priority: { value: 1, by, at: AT } })).priority?.by, by);
  });

  it("refuses an unknown key, on the record and in its life", () => {
    assert.match(refusal(() => parseStory("s", record({ status: "todo" }, { status: "todo" }))), /^story s: \(root\): Unrecognized key: "status"/);
    assert.match(refusal(() => parseStory("s", record({ status: "todo", phase: "1" }))), /^story s: life: Unrecognized key: "phase"/);
  });

  it("refuses a priority no file could write", () => {
    assert.match(refusal(() => parseStory("s", record({ status: "todo" }, { priority: { value: 1e21, by: "user", at: AT } }))), /^story s: priority\.value: priority must be a plain decimal number/);
    assert.equal(parseStory("s", record({ status: "todo" }, { priority: { value: -1.5, by: "user", at: AT } })).priority?.value, -1.5);
  });

  it("refuses a hold for the story itself and a priority it stages for itself", () => {
    const held = { by: "s", paths: ["a.ts"], why: "footprint", at: "2026-12-07" };
    assert.equal(refusal(() => parseStory("s", record({ status: "todo", held }))), "story s: life.held.by: s is held for itself");
    assert.equal(refusal(() => parseStory("s", record({ status: "todo" }, { staged: { s: priority } }))), "story s: staged.s: s stages its own priority");
    assert.deepEqual(parseStory("t", record({ status: "todo", held }, { staged: { s: priority } })).staged, { s: priority }, "the same record under another id is fine");
  });

  it("refuses a staged priority on a done story", () => {
    assert.equal(refusal(() => parseStory("s", record({ status: "done" }, { staged: { other: priority } }))), "story s: staged: a done story stages no priority, and this one stages other");
  });

  it("parses a record's `cloud` part: a held launch, a session running, a landing under way", () => {
    const held = { by: ["a", "b"], why: "footprint", since: AT, ceiling: null };
    const session = { session: "sess-c", url: "https://claude.ai/code/sess-c", fired: AT };
    const clouds: Cloud[] = [
      { session: null, url: null, fired: null },
      { session: null, url: null, fired: null, held },
      { session: null, url: null, fired: null, held: { ...held, ceiling: 40 }, tip: "abc123", copied: AT },
      { ...session, tip: "abc123", copied: AT, stop: "verify failed" },
      ...LANDING_STEPS.map((landing) => ({ ...session, tip: "abc123", copied: AT, landing })),
    ];
    for (const cloud of clouds) assert.deepEqual(parseStory("s", record({ status: "running", phases: ["1"], phase: "1", rest: false, finished: [] }, { cloud })).cloud, cloud);
    assert.equal(Object.hasOwn(parseStory("s", record({ status: "todo" })), "cloud"), false, "a story not in the cloud has no `cloud` key");
  });

  it("parses a record's `sessionBuild` part: a fresh claim, a forced one, a stopped one with a failed landing", () => {
    const fresh: SessionBuild = { sessions: ["sess-1"], claimed: AT, reading: { used: 0.4, resets_at: AT }, worktree: ".claude/worktrees/s" };
    const claims: SessionBuild[] = [
      fresh,
      { ...fresh, reading: null, forced: { by: ["a", "b"], why: "a is idle" } },
      { ...fresh, sessions: ["sess-1", "sess-2"], stopped: AT, stop: "the merge failed", landing: "merged", landingBegun: { step: "pushed", main: "m1", tip: "t1", at: AT } },
    ];
    const running = { status: "running", phases: ["1"], phase: "1", rest: true, finished: [] };
    for (const sessionBuild of claims) assert.deepEqual(parseStory("s", record(running, { sessionBuild })).sessionBuild, sessionBuild);
    assert.equal(Object.hasOwn(parseStory("s", record({ status: "todo" })), "sessionBuild"), false, "a story not claimed has no `sessionBuild` key");
    assert.match(refusal(() => parseStory("s", record(running, { sessionBuild: { ...fresh, sessions: [] } }))), /^story s: sessionBuild\.sessions: /);
    assert.match(refusal(() => parseStory("s", record(running, { sessionBuild: { ...fresh, forced: { by: ["a"], why: " " } } }))), /^story s: sessionBuild\.forced\.why: /);
    assert.match(refusal(() => parseStory("s", record(running, { sessionBuild: { ...fresh, held: true } }))), /^story s: sessionBuild: Unrecognized key: "held"/);
  });

  it("refuses a record both in the cloud and claimed by a session build", () => {
    const sessionBuild: SessionBuild = { sessions: ["sess-1"], claimed: AT, reading: null, worktree: ".claude/worktrees/s" };
    const cloud: Cloud = { session: "sess-c", url: "https://claude.ai/code/sess-c", fired: AT };
    assert.equal(refusal(() => parseStory("s", record({ status: "todo" }, { cloud, sessionBuild }))), "story s: sessionBuild: a story in the cloud is not claimed by a session build too");
  });

  it("refuses a `cloud` part with an unknown key, a missing session, a landing step that is none", () => {
    const session = { session: "sess-c", url: "https://claude.ai/code/sess-c", fired: AT };
    assert.match(refusal(() => parseStory("s", record({ status: "todo" }, { cloud: { ...session, watcher: 12 } }))), /^story s: cloud: Unrecognized key: "watcher"/);
    assert.match(refusal(() => parseStory("s", record({ status: "todo" }, { cloud: { ...session, seen: { tip: "abc123" } } }))), /^story s: cloud: Unrecognized key: "seen"/);
    assert.match(refusal(() => parseStory("s", record({ status: "todo" }, { cloud: { url: null, fired: null } }))), /^story s: cloud\.session: /);
    assert.match(refusal(() => parseStory("s", record({ status: "todo" }, { cloud: { ...session, landing: "rebased" } }))), /^story s: cloud\.landing: /);
    assert.match(refusal(() => parseStory("s", record({ status: "todo" }, { cloud: { ...session, held: { by: "a", why: "footprint", since: AT, ceiling: null } } }))), /^story s: cloud\.held\.by: /);
    assert.match(refusal(() => parseStory("s", record({ status: "todo" }, { cloud: null }))), /^story s: cloud: /);
  });

  it("parses a record whose spent entries carry ids and whose life has no cloud log, as an upgraded store holds it", () => {
    const spent = [
      { id: "runner-1", step: "planning", points: 2, usd: 1.5 },
      { id: "runner-2", step: phaseStep(phaseName("1")), points: null, shared: true, model: "opus" },
      { id: "runner-3", step: "retro", points: 0, usd: 0, skipped: "skipRetro", exit: 0 },
    ];
    const life = { status: "done", phases: ["1"], finished: ["1"], sessions: ["s1"], takenUp: AT, spent };
    const parsed = parseStory("s", record(life, { priority }));
    assert.deepEqual(parsed, { life, priority, skipRetro: false, created: AT, staged: {} });
    assert.equal(Object.hasOwn(parsed.life, "cloudLog"), false);
    assert.match(refusal(() => parseStory("s", record({ status: "todo", spent: [{ id: 1, step: "plan", points: 2 }] }))), /^story s: life\.spent\.0\.id: /);
  });

  it("reads a story with no record as todo, with no priority, created at its first write", () => {
    const fresh: StoryRecord = newStoryRecord(AT);
    assert.deepEqual(fresh, { life: { status: "todo" }, priority: null, skipRetro: false, created: AT, staged: {} });
    assert.deepEqual(parseStory("s", fresh), fresh);
  });
});

describe("an epic's record", () => {
  it("parses with a priority and with none", () => {
    assert.deepEqual(parseEpic("e.md", { priority, created: AT }), { priority, created: AT });
    assert.deepEqual(parseEpic("e.md", { priority: null, created: null }), { priority: null, created: null });
    assert.deepEqual(parseEpic("e.md", newEpicRecord(AT)), { priority: null, created: AT });
  });

  it("refuses an unknown `by` and an unknown key, naming the epic's file", () => {
    assert.match(refusal(() => parseEpic("e.md", { priority: { value: 1, by: "nobody", at: AT }, created: AT })), /^epic e\.md: priority\.by: /);
    assert.match(refusal(() => parseEpic("e.md", { priority: null, created: AT, status: "ready" })), /^epic e\.md: \(root\): Unrecognized key: "status"/);
  });
});
