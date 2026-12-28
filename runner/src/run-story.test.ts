// The command line's parsing and the cloud launch over its real deps of `npm run run-story`. The launch's
// own tests are in `lib/run-story-launch-flow.test.ts`, the watcher's in `lib/run-story-watch.test.ts` and the
// landing's in `lib/run-story-land.test.ts`.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { forgetStore } from "./lib/backlog-store-for.ts";
import { replayAsync } from "./lib/git-replay.ts";
import { SCENES } from "./lib/git-scenes/cli-run-story.ts";
import { CliRefusal } from "./lib/define-cli.mjs";
import { ROUTINE } from "./lib/run-story-watch-fakes.ts";
import { storyArgs } from "./run-story.ts";
import { runnerFile } from "./lib/tsx-child.ts";

describe("run-story launch", () => {
  it("parses each mode, and refuses --ceiling 100 and anything else, with the reason in one line", () => {
    assert.deepEqual(storyArgs(["a", "--cloud", "--again", "--ceiling", "99"]), { mode: "launch", id: "a", again: true, ceiling: 99 });
    assert.deepEqual(storyArgs(["--in-cloud", "a", "--ceiling", "1"]), { mode: "in-cloud", id: "a", ceiling: 1 });
    assert.deepEqual(storyArgs(["--watch", "a"]), { mode: "watch", id: "a" });
    assert.deepEqual(storyArgs(["a", "--land"]), { mode: "land", id: "a", push: true });
    assert.deepEqual(storyArgs(["a", "--land", "--no-push"]), { mode: "land", id: "a", push: false });
    assert.deepEqual(storyArgs(["a", "--cancel"]), { mode: "cancel", id: "a" });
    assert.deepEqual(storyArgs(["--status"]), { mode: "status", id: null });
    assert.deepEqual(storyArgs(["--status", "a"]), { mode: "status", id: "a" });
    const claim = { mode: "session", id: "a", force: null, paths: [] };
    assert.deepEqual(storyArgs(["a", "--session"]), { ...claim, action: "claim" });
    assert.deepEqual(storyArgs(["a", "--session", "--force", "the user says b is idle"]), { ...claim, action: "claim", force: "the user says b is idle" });
    assert.deepEqual(storyArgs(["a", "--session", "--again"]), { ...claim, action: "again" });
    assert.deepEqual(storyArgs(["a", "--session", "--stop"]), { ...claim, action: "stop" });
    assert.deepEqual(storyArgs(["a", "--session", "--release"]), { ...claim, action: "release" });
    assert.deepEqual(storyArgs(["a", "--session", "--footprint", "scripts/x.ts", "docs/meta/y.md"]), { ...claim, action: "footprint", paths: ["scripts/x.ts", "docs/meta/y.md"] });
    for (const bad of [
      ["a", "--session", "--force"],
      ["a", "--session", "--force", " "],
      ["a", "--session", "--footprint"],
      ["a", "--session", "--stop", "--release"],
      ["a", "--session", "--stop", "--force", "why"],
      ["a", "--session", "--again", "--release"],
      ["a", "--cloud", "--stop"],
      ["a", "--session", "--cloud"],
      ["a", "--cloud", "--ceiling", "100"],
      ["a", "--cloud", "--ceiling", "0"],
      ["a", "--cloud", "--ceiling", "4.5"],
      ["a"],
      ["--cloud"],
      ["a", "b", "--cloud"],
      ["a", "--watch", "--again"],
      ["a", "--land", "--ceiling", "5"],
      ["a", "--cloud", "--no-push"],
      ["a", "--cloud", "--land"],
      ["--cancel"],
      ["a", "--cancel", "--again"],
      ["a", "--cancel", "--ceiling", "5"],
      ["A", "--cloud"],
      ["a", "--cloud", "--force"],
    ]) {
      assert.throws(() => storyArgs(bad), CliRefusal, bad.join(" "));
    }
    assert.throws(() => storyArgs(["a", "--cloud", "--ceiling", "100"]), { message: '--ceiling wants an integer from 1 to 99, not "100"' });
    assert.throws(() => storyArgs(["A", "--cloud"]), { message: '<id> wants a story id (lowercase letters, digits and hyphens), not "A"' });
    assert.throws(() => storyArgs(["a", "--session", "--stop", "--release"]), { message: "one of --footprint, --stop and --release, not --release as well" });
    assert.throws(() => storyArgs(["a", "--cloud", "--cloud"]), { message: "--cloud given twice" });
    assert.throws(() => storyArgs(["a", "--here"]), { message: "unknown flag --here" }, "the old claim flag has no alias");
    assert.throws(() => storyArgs(["--cloud"]), { message: "a story id is needed" });
  });
});

describe("run-story --cloud", () => {
  // The CLI's real deps (`launchDeps`) on replayed git, with a fake routine and spawn: their wiring.
  it("with a fake routine, pushes run/<id> to origin, fires once and records the session", async () => {
    const { result, root } = await replayAsync(SCENES, "launch");
    forgetStore(root);
    assert.equal(result.code, 0, result.lines.join("\n"));
    assert.deepEqual(result.fires, [{ payload: "a --ceiling 30", routine: ROUTINE }]);
    assert.deepEqual(result.spawns, [["--import", "tsx", runnerFile("run-story.ts"), "--watch", "a"]]);
    assert.equal(result.url, "https://claude.ai/code/session_new");
    assert.equal(result.pushed.ok, true);
    assert.match(result.lines.join("\n"), /run-story: a fired, session https:\/\/claude\.ai\/code\/session_new/);
  });
});
