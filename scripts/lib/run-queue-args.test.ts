import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { CliRefusal } from "../../src/define-cli.mjs";
import { parseArgs } from "./run-queue-args.ts";
import { MAX_CLOUD_CAP } from "./run-queue-settings.ts";

describe("run-queue args", () => {
  it("--parallel takes 0 to 5 and nothing else; no flag, no key", () => {
    assert.deepEqual(parseArgs([]), { mode: "run", resume: false });
    for (const n of [0, 1, 2, 3, 4, 5]) assert.equal(parseArgs(["--parallel", String(n)]).parallel, n);
    for (const word of ["6", "1.5", "two"]) assert.throws(() => parseArgs(["--parallel", word]), { name: "Error", message: `--parallel wants 0, 1, 2, 3, 4 or 5, not "${word}"` });
  });

  it("--model-override and --no-model-override repeat, read in command-line order into modelOverrides", () => {
    assert.deepEqual(parseArgs(["--model-override", "opus=fable"]).modelOverrides, [{ from: "opus", to: "fable" }]);
    assert.deepEqual(parseArgs(["--no-model-override", "opus"]).modelOverrides, [{ from: "opus", to: null }]);
    assert.deepEqual(parseArgs(["--model-override", "opus=fable", "--no-model-override", "opus", "--model-override=sonnet=haiku"]).modelOverrides, [
      { from: "opus", to: "fable" },
      { from: "opus", to: null },
      { from: "sonnet", to: "haiku" },
    ]);
    assert.equal(parseArgs(["--parallel", "2"]).modelOverrides, undefined);
  });

  it("--model-override refuses what parseModelOverride refuses, and --no-model-override a word that is no alias", () => {
    for (const word of ["opus", "deep=fable", "opus=opus", "opus=nope"]) {
      assert.throws(() => parseArgs(["--model-override", word]), (e: Error) => e instanceof CliRefusal && e.message.startsWith("--model-override: a model override "));
    }
    assert.throws(() => parseArgs(["--model-override", "deep=fable"]), /"deep" is none/);
    assert.throws(() => parseArgs(["--model-override", "opus=opus"]), /not opus to itself/);
    for (const word of ["deep", "nope"]) {
      assert.throws(() => parseArgs(["--no-model-override", word]), { name: "Error", message: new RegExp(`^--no-model-override: a model override maps an alias, and "${word}" is none; the aliases are `) });
    }
  });

  it("--transport takes process or session", () => {
    assert.equal(parseArgs(["--transport", "session"]).transport, "session");
    assert.equal(parseArgs(["--transport", "process"]).transport, "process");
    assert.throws(() => parseArgs(["--transport", "pipe"]), { name: "Error" });
  });

  it("each number or time flag refuses a value it cannot read, naming what it wanted", () => {
    const refusals: [string[], RegExp][] = [
      [["--ceiling", "0"], /^--ceiling wants a percentage of the 7-day window, above 0 and at most 100, not "0"$/],
      [["--ceiling", "101"], /^--ceiling wants a percentage/],
      [["--stories", "0"], /^--stories wants a whole number of stories, at least 1, not "0"$/],
      [["--stories", "1.5"], /^--stories wants a whole number/],
      [["--stop-at", "25:00"], /^--stop-at wants a local time of day, HH:MM \(24-hour\), not "25:00"$/],
      [["--stop-at", "7h"], /^--stop-at wants a local time of day, HH:MM \(24-hour\), not "7h"$/],
    ];
    for (const [argv, message] of refusals) assert.throws(() => parseArgs(argv), (e: unknown) => e instanceof CliRefusal && message.test(e.message), argv.join(" "));
    assert.deepEqual(parseArgs(["--ceiling", "80", "--stories", "3", "--stop-at", "07:30"]), { mode: "run", resume: false, ceiling: 80, stories: 3, stopAt: "07:30" });
  });

  it("--stop takes its when and, after after-story, a story id, right after it", () => {
    assert.deepEqual(parseArgs(["--stop", "after-story", "x"]), { mode: "stop", resume: false, when: "after-story", stopAfter: "x" });
    assert.deepEqual(parseArgs(["--stop", "after-story"]), { mode: "stop", resume: false, when: "after-story" });
    assert.deepEqual(parseArgs(["--stop", "after-story", "--resume"]), { mode: "stop", resume: true, when: "after-story" }, "a flag is no id");
    assert.deepEqual(parseArgs(["--resume", "--stop", "clear"]), { mode: "stop", resume: true, when: "clear" });
    assert.throws(() => parseArgs(["--stop", "later"]), /^Error: <when> wants one of now, after-story, clear, not "later"$/);
    assert.throws(() => parseArgs(["--stop", "now", "x"]), /a story to stop after goes with --stop after-story only/);
    assert.throws(() => parseArgs(["now"]), /the runner takes no queue name/);
    assert.throws(() => parseArgs(["now", "--stop"]), /--stop's words come right after it/);
  });

  it("--now with --parallel N is the parallel mode, and refused without it", () => {
    assert.deepEqual(parseArgs(["--parallel", "0", "--now"]), { mode: "parallel", resume: false, parallel: 0 });
    assert.deepEqual(parseArgs(["--now", "--parallel", "2"]), { mode: "parallel", resume: false, parallel: 2 });
    assert.throws(() => parseArgs(["--now"]), (e: unknown) => e instanceof CliRefusal && /^--now goes with --parallel N/.test(e.message));
    assert.deepEqual(parseArgs(["--parallel", "1", "--now", "--status"]), { mode: "status", resume: false, parallel: 1 }, "a later mode flag wins");
  });

  it("--cloud-cap N is the cloud-cap mode, 0 to MAX_CLOUD_CAP and nothing else", () => {
    for (const n of [0, 1, MAX_CLOUD_CAP]) assert.deepEqual(parseArgs(["--cloud-cap", String(n)]), { mode: "cloud-cap", resume: false, cloudCap: n });
    for (const word of [String(MAX_CLOUD_CAP + 1), "1.5", "two"]) assert.throws(() => parseArgs(["--cloud-cap", word]), (e: unknown) => e instanceof CliRefusal && e.message === `--cloud-cap wants a whole number from 0 to ${MAX_CLOUD_CAP}, not "${word}"`, word);
    assert.deepEqual(parseArgs(["--cloud-cap", "2", "--status"]), { mode: "status", resume: false, cloudCap: 2 }, "a later mode flag wins");
  });

  it("of --stop, --status and --reload the last one given sets the mode", () => {
    assert.deepEqual(parseArgs(["--stop", "now", "--status"]), { mode: "status", resume: false, when: "now" });
    assert.deepEqual(parseArgs(["--status", "--reload"]), { mode: "reload", resume: false });
  });

  it("--at-reload takes a command with its reason and story, --at-reload-remove a number, and neither any other flag", () => {
    assert.deepEqual(parseArgs(["--at-reload", "echo hi", "--reason", "why"]), { mode: "at-reload", resume: false, atReload: { command: "echo hi", reason: "why", after: null } });
    assert.equal(parseArgs(["--at-reload", "x", "--reason", "why", "--after", "foo"]).atReload?.after, "foo");
    assert.deepEqual(parseArgs(["--at-reload-remove", "3"]), { mode: "at-reload-remove", resume: false, atReloadRemove: 3 });
    const refusals: [string[], RegExp][] = [
      [["--at-reload", "x"], /^--at-reload needs --reason/],
      [["--at-reload", "x", "--reason", "y", "--status"], /^--at-reload goes with --reason and --after only$/],
      [["--at-reload-remove", "3", "--stop"], /^--at-reload-remove goes with no other flag$/],
      [["--at-reload-remove", "0"], /^--at-reload-remove wants the number of a waiting command/],
      [["--after", "foo"], /^--reason and --after go with --at-reload$/],
    ];
    for (const [argv, message] of refusals) assert.throws(() => parseArgs(argv), { message }, argv.join(" "));
  });
});
