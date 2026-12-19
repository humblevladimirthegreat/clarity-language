import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { type Stage, type StageInput, nextEndStep, storyStage } from "./story-stage.ts";

/** A local story with a slot, under way, while the runner runs; `over` changes what a case needs. */
function input(over: Partial<StageInput>): StageInput {
  return { status: "running", step: null, phase: null, rest: false, stop: null, held: null, idle: false, running: true, cloud: false, ...over };
}

describe("storyStage", () => {
  const cases: [string, Partial<StageInput>, Stage][] = [
    ["a todo story being taken up", { status: "todo" }, { word: "taking up", tone: "ok", title: "status: todo" }],
    [
      "a planned story held for another",
      { status: "planned", held: { by: "s-other", paths: ["a.ts", "b.ts"] } },
      { word: "held", tone: "warn", title: "status: planned; held for s-other: a.ts, b.ts" },
    ],
    ["a running story at its phase, with no size", { status: "running", phase: "P2" }, { word: "P2", tone: "ok", title: "status: running" }],
    ["a running story at its first phase", { status: "running", phase: "1", size: 3 }, { word: "P1 of ~3", tone: "ok", title: "status: running" }],
    ["a running story within its size", { status: "running", phase: "2", size: 3 }, { word: "P2 of ~3", tone: "ok", title: "status: running" }],
    ["a running story at its size", { status: "running", phase: "3", size: 3, cap: 6 }, { word: "P3 of ~3", tone: "ok", title: "status: running" }],
    ["a running story past its size", { status: "running", phase: "4", size: 3, cap: 6 }, { word: "P4, sized 3", tone: "warn", title: "status: running" }],
    ["a running story at the phase cap", { status: "running", phase: "6", size: 3, cap: 6 }, { word: "P6, cap 6", tone: "warn", title: "status: running" }],
    ["a running story within its size at the phase cap", { status: "running", phase: "2", size: 4, cap: 2 }, { word: "P2, cap 2", tone: "warn", title: "status: running" }],
    ["a running story rebasing before its phase", { status: "running", phase: "2", size: 3, step: "rebase" }, { word: "rebasing", tone: "ok", title: "status: running" }],
    ["a running story at its gate", { status: "running", phase: "2", size: 3, step: "gate" }, { word: "P2 gate", tone: "ok", title: "status: running" }],
    ["a running story at its fix", { status: "running", phase: "2", size: 3, step: "fix" }, { word: "P2 fix", tone: "warn", title: "status: running" }],
    ["a finishing story with an in-phase step left", { status: "finishing", step: "gate" }, { word: "merging", tone: "ok", title: "status: finishing" }],
    ["a running story with no phase yet", { status: "running", phase: null }, { word: "taking up", tone: "ok", title: "status: running" }],
    ["a running story at a phase stored as a bare number", { status: "running", phase: "2" }, { word: "P2", tone: "ok", title: "status: running" }],
    [
      "an idle running story at a phase stored as a bare number",
      { status: "running", phase: "2", idle: true },
      { word: "awaiting slot at P2", tone: "queued", title: "status: running" },
    ],
    ["an idle planned story before its first phase", { status: "planned", idle: true }, { word: "awaiting slot at P1", tone: "queued", title: "status: planned" }],
    ["a paused story held off its slot", { status: "running", phase: "2", idle: true, paused: true }, { word: "paused at P2", tone: "warn", title: "status: running" }],
    ["a paused story whose slot runs it to the next step boundary", { status: "running", phase: "2", size: 3, paused: true }, { word: "P2, pausing", tone: "warn", title: "status: running" }],
    ["a story paused now, held off its slot", { status: "finishing", step: "retro", idle: true, paused: true, pauseNow: true }, { word: "paused in retro (now)", tone: "warn", title: "status: finishing" }],
    ["a story paused now whose slot still runs it", { status: "running", phase: "2", size: 3, paused: true, pauseNow: true }, { word: "P2, pausing now", tone: "warn", title: "status: running" }],
    ["an idle running story whose phase a lowering ended", { status: "running", phase: "2", idle: true, endedNow: true }, { word: "idle in P2 (now)", tone: "queued", title: "status: running" }],
    ["an idle finishing story keeps its idle stage", { status: "finishing", step: "retro", idle: true, endedNow: true }, { word: "awaiting slot at retro", tone: "queued", title: "status: finishing" }],
    ["a paused story that is stopped", { status: "running", phase: "2", paused: true, stop: { reason: "r" } }, { word: "stopped at P2", tone: "bad", title: "status: running" }],
    ["a running story resting after its phase", { status: "running", phase: "P2", rest: true }, { word: "P2 (rest)", tone: "ok", title: "status: running" }],
    ["a sized story resting after its phase", { status: "running", phase: "2", size: 3, rest: true }, { word: "P2 of ~3 (rest)", tone: "ok", title: "status: running" }],
    ["a finishing story at its audit", { status: "finishing", step: "audit" }, { word: "auditing", tone: "ok", title: "status: finishing" }],
    ["a finishing story at its retro", { status: "finishing", step: "retro" }, { word: "retro", tone: "ok", title: "status: finishing" }],
    ["a finishing story at its optimize", { status: "finishing", step: "optimize" }, { word: "optimizing", tone: "ok", title: "status: finishing" }],
    ["a finishing story at its merge", { status: "finishing", step: "merge" }, { word: "merging", tone: "ok", title: "status: finishing" }],
    ["a running story stopped", { status: "running", phase: "P2", stop: { reason: "phase P2 failed" } }, { word: "stopped at P2", tone: "bad", title: "status: running" }],
    ["a sized story stopped at its first phase", { status: "running", phase: "1", size: 3, stop: { reason: "phase 1 failed" } }, { word: "stopped at P1", tone: "bad", title: "status: running" }],
    [
      "a finishing story stopped",
      { status: "finishing", step: "retro", stop: { reason: "phase P2 failed" } },
      { word: "stopped at retro", tone: "bad", title: "status: finishing" },
    ],
    [
      "a resting story parked",
      { status: "running", phase: "P2", rest: true, park: { decisions: [{}] } },
      { word: "awaiting decisions at P2", tone: "park", title: "status: running" },
    ],
    [
      "a story whose park is lifted",
      { status: "running", phase: "P2", park: { decisions: [{}], lifted: "2026-01-01T00:00:00Z" } },
      { word: "park lifted at P2", tone: "next", title: "status: running" },
    ],
    [
      "a lifted park beside a stop",
      { status: "running", phase: "P2", park: { decisions: [{}], lifted: "2026-01-01T00:00:00Z" }, stop: { reason: "phase P2 failed" } },
      { word: "stopped at P2", tone: "bad", title: "status: running" },
    ],
    [
      "a story both parked and stopped",
      { status: "running", phase: "P2", park: { decisions: [{}] }, stop: { reason: "phase P2 failed" } },
      { word: "stopped, awaiting decisions at P2", tone: "bad", title: "status: running" },
    ],
    [
      "a parked story held for another",
      { status: "planned", park: { decisions: [{}] }, held: { by: "s-other", paths: ["a.ts"] } },
      { word: "awaiting decisions at taking up", tone: "park", title: "status: planned; held for s-other: a.ts" },
    ],
    [
      "an idle story while the runner runs",
      { status: "finishing", step: "retro", idle: true },
      { word: "awaiting slot at retro", tone: "queued", title: "status: finishing" },
    ],
    [
      "an idle story while no runner runs",
      { status: "finishing", step: "retro", idle: true, running: false },
      { word: "awaiting launch at retro", tone: "queued", title: "status: finishing" },
    ],
    ["an unreadable story file", { status: null }, { word: "unreadable", tone: "warn", title: "status: unreadable" }],
    [
      "a cloud story at finishing with its retro unrecorded",
      { status: "finishing", step: nextEndStep(false, [], false), phase: "P3", cloud: true },
      { word: "retro", tone: "ok", title: "status: finishing" },
    ],
    ["a cloud story not read yet", { status: null, cloud: true }, { word: "starting", tone: null, title: "status: not read yet" }],
  ];
  it("gives each case its stage", () => {
    assert.deepEqual(
      cases.map(([name, over]) => [name, storyStage(input(over))]),
      cases.map(([name, , stage]) => [name, stage]),
    );
  });
});

describe("nextEndStep", () => {
  it("gives the first end step not yet spent", () => {
    const cases: [string, Parameters<typeof nextEndStep>, string][] = [
      ["a refill starts at its audit", [true, [], false], "audit"],
      ["goes on after the recorded steps", [true, [{ step: "audit" }], false], "retro"],
      ["skipRetro skips the retro and the optimize", [false, [], true], "merge"],
      ["every step spent", [true, [{ step: "audit" }, { step: "retro" }, { step: "optimize" }], false], "merge"],
      ["a skipped retro spends the optimize too", [false, [{ step: "retro", skipped: "small: $3.10, no incident" }], false], "merge"],
      ["a retro that ran leaves the optimize", [false, [{ step: "retro" }], false], "optimize"],
    ];
    assert.deepEqual(
      cases.map(([name, args]) => [name, nextEndStep(...args)]),
      cases.map(([name, , step]) => [name, step]),
    );
  });
});
