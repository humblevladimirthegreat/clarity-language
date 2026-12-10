// The launch's argument parsing, the cloud launch's refusal and the help of `npm run run-story`. The launch's own
// tests are in `lib/run-story-launch-flow.test.ts`, the watcher's in `lib/run-story-watch.test.ts` and the landing's
// in `lib/run-story-land.test.ts`.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { headerHelp } from "./lib/run-queue-args.ts";
import { parseStoryArgs } from "./lib/run-story-launch.ts";
import { launchRefusal } from "./run-story.ts";

describe("run-story launch", () => {
  it("parses each mode, and refuses --ceiling 100 and anything else", () => {
    assert.deepEqual(parseStoryArgs(["a", "--cloud", "--again", "--ceiling", "99"]), { mode: "launch", id: "a", again: true, ceiling: 99 });
    assert.deepEqual(parseStoryArgs(["--in-cloud", "a", "--ceiling", "1"]), { mode: "in-cloud", id: "a", ceiling: 1 });
    assert.deepEqual(parseStoryArgs(["--watch", "a"]), { mode: "watch", id: "a" });
    assert.deepEqual(parseStoryArgs(["a", "--land"]), { mode: "land", id: "a" });
    assert.deepEqual(parseStoryArgs(["a", "--cancel"]), { mode: "cancel", id: "a" });
    assert.deepEqual(parseStoryArgs(["--status"]), { mode: "status", id: null });
    assert.deepEqual(parseStoryArgs(["--status", "a"]), { mode: "status", id: "a" });
    for (const bad of [
      ["a", "--cloud", "--ceiling", "100"],
      ["a", "--cloud", "--ceiling", "0"],
      ["a", "--cloud", "--ceiling", "4.5"],
      ["a"],
      ["--cloud"],
      ["a", "b", "--cloud"],
      ["a", "--watch", "--again"],
      ["a", "--land", "--ceiling", "5"],
      ["a", "--cloud", "--land"],
      ["--cancel"],
      ["a", "--cancel", "--again"],
      ["a", "--cancel", "--ceiling", "5"],
      ["A", "--cloud"],
      ["a", "--cloud", "--force"],
    ]) {
      assert.throws(() => parseStoryArgs(bad), /Usage: npm run run-story/, bad.join(" "));
    }
  });
});

describe("run-story --cloud", () => {
  it("refuses with one line naming the story that brings cloud runs back, exit 2, whatever the story", () => {
    assert.equal(launchRefusal("a"), "run-story: a not launched: cloud runs are off until the story backlog-store-cloud lands; a story marked cloud runs locally meanwhile");
    const script = fileURLToPath(new URL("./run-story.ts", import.meta.url));
    const ran = spawnSync(process.execPath, ["--import", "tsx", script, "no-such-story", "--cloud", "--again", "--ceiling", "30"], { cwd: dirname(dirname(script)), encoding: "utf8" });
    assert.deepEqual([ran.status, ran.stdout], [2, `${launchRefusal("no-such-story")}\n`], ran.stderr);
  });
});

describe("run-story --help", () => {
  it("prints the header's run block, which names every mode and flag", () => {
    const help = headerHelp(readFileSync(new URL("./run-story.ts", import.meta.url), "utf8"));
    assert.match(help, /^Run: npm run run-story/);
    for (const flag of ["--cloud", "--ceiling N", "--cancel", "--in-cloud", "--watch", "--land", "--again", "--status", "--help"]) assert.ok(help.includes(flag), flag);
    assert.match(help, /without it, the\s+runner's default ceiling/);
  });
});
