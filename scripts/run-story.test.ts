// The command line's parsing, the cloud launch over its real deps and the help of `npm run run-story`. The launch's
// own tests are in `lib/run-story-launch-flow.test.ts`, the watcher's in `lib/run-story-watch.test.ts` and the
// landing's in `lib/run-story-land.test.ts`.
import assert from "node:assert/strict";
import type { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";
import { forgetStore } from "./lib/backlog-store-for.ts";
import { git } from "./lib/git-run.ts";
import { CliRefusal } from "../src/define-cli.mjs";
import { cloudOf } from "./lib/run-story-cloud.ts";
import type { FireResult, Routine } from "./lib/run-story-fire.ts";
import { launch } from "./lib/run-story-launch.ts";
import { type Known, lone, put, putEpic, ROUTINE } from "./lib/run-story-watch-fakes.ts";
import { cli, launchDeps, storyArgs } from "./run-story.ts";
import { tempCheckout } from "./lib/temp-checkout.ts";
import type { MainCheckout } from "./lib/checkouts.ts";

describe("run-story launch", () => {
  it("parses each mode, and refuses --ceiling 100 and anything else", () => {
    assert.deepEqual(storyArgs(["a", "--cloud", "--again", "--ceiling", "99"]), { mode: "launch", id: "a", again: true, ceiling: 99 });
    assert.deepEqual(storyArgs(["--in-cloud", "a", "--ceiling", "1"]), { mode: "in-cloud", id: "a", ceiling: 1 });
    assert.deepEqual(storyArgs(["--watch", "a"]), { mode: "watch", id: "a" });
    assert.deepEqual(storyArgs(["a", "--land"]), { mode: "land", id: "a" });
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
      ["a", "--cloud", "--land"],
      ["--cancel"],
      ["a", "--cancel", "--again"],
      ["a", "--cancel", "--ceiling", "5"],
      ["A", "--cloud"],
      ["a", "--cloud", "--force"],
    ]) {
      assert.throws(() => storyArgs(bad), CliRefusal, bad.join(" "));
    }
  });
});

/** Runs git in `cwd` and fails the test when git does. */
function mustGit(cwd: string, ...args: string[]): string {
  const r = git(cwd, ...args);
  assert.ok(r.ok, `git ${args.join(" ")}: ${r.out}`);
  return r.out;
}

describe("run-story --cloud", () => {
  let root: MainCheckout;
  let origin = "";

  // Stories `a`, cloud-safe, and `b`, not, in a temp checkout with no repo yet.
  beforeEach(() => {
    root = tempCheckout("run-story-cloud-");
    putEpic(root);
    const known: Known = new Map();
    put(root, known, [lone("a"), lone("b", { cloud: false })]);
  });

  /** Makes `root` a repo with the stories committed on `main`, pushed to a bare `origin`. */
  const repo = (): void => {
    origin = mkdtempSync(join(tmpdir(), "run-story-origin-"));
    mustGit(origin, "init", "--bare", "-b", "main");
    mustGit(root, "init", "-b", "main");
    for (const [key, value] of [["user.name", "t"], ["user.email", "t@example.com"], ["commit.gpgsign", "false"], ["core.hooksPath", "/dev/null"]]) mustGit(root, "config", key!, value!);
    mustGit(root, "add", "-A");
    mustGit(root, "commit", "-m", "stories");
    mustGit(root, "remote", "add", "origin", origin);
    mustGit(root, "push", "origin", "main");
  };

  afterEach(() => {
    forgetStore(root);
    rmSync(root, { recursive: true, force: true });
    if (origin) rmSync(origin, { recursive: true, force: true });
    origin = "";
  });

  // No git runs: the launch checks refuse first.
  it("refuses a story that is not cloud-safe with launchBlock's line, exit 2, firing nothing", async () => {
    const lines: string[] = [];
    const fires: string[] = [];
    const fire = async (payload: string): Promise<FireResult> => {
      fires.push(payload);
      return { ok: false, message: "a test never fires" };
    };
    const code = await launch(root, { mode: "launch", id: "b", again: false, ceiling: null }, { ...launchDeps(root), fire, log: (line) => void lines.push(line) });
    assert.equal(code, 2);
    assert.deepEqual(lines, ['run-story: b not launched: b is not marked cloud-safe ("cloud": true in its frontmatter)']);
    assert.ok(!lines.some((l) => /cloud runs are off/.test(l)), "no refusal line");
    assert.deepEqual(fires, []);
  });

  // The CLI's real deps (`launchDeps`) against a real repo and `origin`: their wiring.
  it("with a fake routine, pushes run/<id> to origin, fires once and records the session", async () => {
    repo();
    const lines: string[] = [];
    const fires: string[] = [];
    const spawns: string[][] = [];
    const fire = async (payload: string, routine: Routine): Promise<FireResult> => {
      fires.push(payload);
      assert.deepEqual(routine, ROUTINE);
      return { ok: true, session: "session_new", url: "https://claude.ai/code/session_new" };
    };
    const fakeSpawn = (_command: string, args: string[]) => {
      spawns.push(args);
      return { pid: 4242, unref: () => {} };
    };
    const deps = { ...launchDeps(root), fire, routine: () => ROUTINE, spawn: fakeSpawn as unknown as typeof spawn, log: (line: string) => void lines.push(line) };
    const code = await launch(root, { mode: "launch", id: "a", again: false, ceiling: 30 }, deps);
    assert.equal(code, 0, lines.join("\n"));
    assert.deepEqual(fires, ["a --ceiling 30"]);
    assert.deepEqual(spawns, [["scripts/run-story.ts", "--watch", "a"]]);
    assert.equal(cloudOf(root, "a")?.url, "https://claude.ai/code/session_new");
    assert.notEqual(mustGit(origin, "rev-parse", "--verify", "run/a"), "");
    assert.match(lines.join("\n"), /run-story: a fired, session https:\/\/claude\.ai\/code\/session_new/);
  });
});

describe("run-story --help", () => {
  it("names every mode and flag, and keeps --ceiling's default", () => {
    const help = cli.help("npm run run-story --");
    for (const flag of Object.keys(cli.spec.flags)) assert.ok(help.includes(`--${flag}`), flag);
    assert.match(help, /--ceiling N/);
    assert.match(help, /without it, the\s+runner's default ceiling/);
  });

  it("refuses with the reason in one line", () => {
    assert.throws(() => storyArgs(["a", "--cloud", "--ceiling", "100"]), { message: '--ceiling wants an integer from 1 to 99, not "100"' });
    assert.throws(() => storyArgs(["A", "--cloud"]), { message: '<id> wants a story id (lowercase letters, digits and hyphens), not "A"' });
    assert.throws(() => storyArgs(["a", "--session", "--stop", "--release"]), { message: "one of --footprint, --stop and --release, not --release as well" });
    assert.throws(() => storyArgs(["a", "--cloud", "--cloud"]), { message: "--cloud given twice" });
    assert.throws(() => storyArgs(["a", "--here"]), { message: "unknown flag --here" }, "the old claim flag has no alias");
    assert.throws(() => storyArgs(["--cloud"]), { message: "a story id is needed" });
  });
});
