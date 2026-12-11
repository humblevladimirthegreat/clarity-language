import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { CliRefusal, helpText } from "../../src/define-cli.mjs";
import { parseArgs, QUEUE_SPEC } from "./run-queue-args.ts";

describe("run-queue args", () => {
  it("--parallel takes 1 to 5 and nothing else", () => {
    for (const n of [1, 2, 3, 4, 5]) assert.equal(parseArgs(["--parallel", String(n)]).parallel, n);
    assert.equal("parallel" in parseArgs([]), false, "no flag, no key");
    for (const word of ["0", "6", "two"]) assert.throws(() => parseArgs(["--parallel", word]), { name: "Error", message: `--parallel wants 1, 2, 3, 4 or 5, not "${word}"` });
    assert.throws(() => parseArgs(["--parallel"]), { message: "--parallel needs a value (N)" });
  });

  it("each number or time flag refuses a value it cannot read, naming what it wanted", () => {
    const refusals: [string[], RegExp][] = [
      [["--ceiling", "0"], /^--ceiling wants a percentage of the 7-day window, above 0 and at most 100, not "0"$/],
      [["--ceiling", "101"], /^--ceiling wants a percentage/],
      [["--stories", "0"], /^--stories wants a whole number of stories, at least 1, not "0"$/],
      [["--stories", "1.5"], /^--stories wants a whole number/],
      [["--owner", "fable"], /^--owner wants MODEL\/EFFORT, such as opus\/high, not "fable"$/],
      [["--checker", "opus/high/x"], /^--checker wants MODEL\/EFFORT/],
      [["--stop-at", "25:00"], /^--stop-at wants a local time of day, HH:MM \(24-hour\), not "25:00"$/],
    ];
    for (const [argv, message] of refusals) assert.throws(() => parseArgs(argv), (e: unknown) => e instanceof CliRefusal && message.test(e.message), argv.join(" "));
    assert.deepEqual(parseArgs(["--ceiling", "80", "--stories", "3"]), { mode: "run", resume: false, ceiling: 80, stories: 3 });
  });

  it("--fable-override and --no-fable-override set fableOverride, the later one winning", () => {
    assert.equal(parseArgs(["--fable-override"]).fableOverride, true);
    assert.equal(parseArgs(["--no-fable-override"]).fableOverride, false);
    assert.equal("fableOverride" in parseArgs([]), false, "no flag, no key");
    assert.equal(parseArgs(["--fable-override", "--no-fable-override"]).fableOverride, false);
    assert.equal(parseArgs(["--no-fable-override", "--fable-override"]).fableOverride, true);
  });

  it("--stop-at takes HH:MM and refuses anything else", () => {
    assert.deepEqual(parseArgs(["--stop-at", "07:30"]), { mode: "run", resume: false, stopAt: "07:30" });
    assert.throws(() => parseArgs(["--stop-at", "7h"]), /^Error: --stop-at wants a local time of day, HH:MM \(24-hour\), not "7h"$/);
    assert.throws(() => parseArgs(["--stop-at"]), { message: "--stop-at needs a value (HH:MM)" });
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

  it("of --stop, --status and --reload the last one given sets the mode", () => {
    assert.deepEqual(parseArgs(["--stop", "now", "--status"]), { mode: "status", resume: false, when: "now" });
    assert.deepEqual(parseArgs(["--status", "--reload"]), { mode: "reload", resume: false });
  });

  it("the help names every flag and keeps the run keys' and --parallel's rules", () => {
    const help = helpText(QUEUE_SPEC, "npm run run-queue --");
    for (const flag of Object.keys(QUEUE_SPEC.flags)) assert.ok(help.includes(`--${flag}`), flag);
    assert.match(help, /keeps `stopAt` and `stopAfter`/);
    assert.match(help, /1 \(the default\) to 5/);
    for (const part of ["opportunities:", "settings:", "limits:", "not running", "load at HH:MM", "**Here** block"]) assert.ok(help.includes(part), part);
  });
});
