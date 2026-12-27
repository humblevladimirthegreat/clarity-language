import assert from "node:assert/strict";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";

import { storeFor } from "./backlog-store-for.ts";
import { type MainCheckout } from "./checkouts.ts";
import { replay, replayAsync } from "./git-replay.ts";
import { addStory, recording, SCENES } from "./git-scenes/run-story-deps.ts";
import { parseSettingsValue } from "./run-queue-settings.ts";
import { cloudDeps, cloudLimits, needsInstall, runInCloud, storyCloudSafe, storyExists, storyRefill } from "./run-story-deps.ts";
import { tempCheckout } from "./temp-checkout.ts";

describe("checkoutRun", () => {
  const { result: r } = replay(SCENES, "fromMain");

  it("starts run/<id> from origin/main when origin has no such branch", () => {
    assert.deepEqual(r.started.result, { ok: true, out: "branch 'run/s' set up to track 'origin/main'." });
    assert.deepEqual(r.started.calls, ["symbolic-ref --quiet --short HEAD", "fetch origin", "rev-parse --verify --quiet origin/run/s", "checkout -B run/s origin/main"]);
    assert.deepEqual([r.head, r.at], ["run/s", r.main]);
  });

  it("gives a failed fetch as its result, checking nothing out", () => {
    assert.equal(r.failed.result.ok, false);
    assert.match(r.failed.result.out, /^fatal: '.*\/gone' does not appear to be a git repository\n/);
    assert.deepEqual(r.failed.calls, ["symbolic-ref --quiet --short HEAD", "fetch origin"]);
  });
});

describe("run-story cloud deps", () => {
  let clone: MainCheckout;

  beforeEach(() => {
    clone = tempCheckout("run-story-deps-");
  });

  afterEach(() => rmSync(clone, { recursive: true, force: true }));

  it("uses the clone as the worktree, with the run's own settings", () => {
    const deps = cloudDeps(clone, "s", cloudLimits(90), recording().deps.git, 3);
    assert.equal(deps.worktree("s"), clone);
    assert.equal(deps.unitCap, 3);
    assert.equal(deps.root, clone);
    assert.deepEqual(deps.settings(), cloudLimits(90));
    assert.equal(deps.setSettings({ kind: "settings-merge-counted" }).ok, false, "a cloud run's settings are its own, never the store's");
    assert.deepEqual(deps.runnerCode(), []);
    assert.equal(deps.stopRequested(), false);
  });

  it("builds settings that parse back with the ceiling and one plan", () => {
    const parsed = parseSettingsValue(cloudLimits(90));
    assert.ok(typeof parsed !== "string", String(parsed));
    assert.deepEqual([parsed.ceiling, parsed.stories], [90, 1]);
  });

  it("finds a missing node_modules and the story file", () => {
    assert.equal(needsInstall(clone), true);
    mkdirSync(join(clone, "node_modules"));
    assert.equal(needsInstall(clone), false);
    assert.equal(storyExists(clone, "s"), false);
    mkdirSync(join(clone, "docs", "backlog", "stories"), { recursive: true });
    writeFileSync(join(clone, "docs", "backlog", "stories", "s.md"), "---\n---\n");
    assert.equal(storyExists(clone, "s"), true);
  });

  it("finds a node_modules out of step with the lockfile", () => {
    const pkg = { version: "1.0.0", resolved: "https://registry.npmjs.org/a/-/a-1.0.0.tgz", integrity: "sha512-a" };
    writeFileSync(join(clone, "package-lock.json"), JSON.stringify({ packages: { "": {}, "node_modules/a": pkg } }));
    mkdirSync(join(clone, "node_modules"));
    assert.equal(needsInstall(clone), true);
    writeFileSync(join(clone, "node_modules", ".package-lock.json"), JSON.stringify({ packages: { "node_modules/a": pkg } }));
    assert.equal(needsInstall(clone), true, "npm's record lists a package with no folder");
    mkdirSync(join(clone, "node_modules", "a"));
    assert.equal(needsInstall(clone), false);
  });

  it("reads the cloud mark and the refill kind of a story file that holds no status", () => {
    const stories = join(clone, "docs", "backlog", "stories");
    mkdirSync(stories, { recursive: true });
    const put = (id: string, front: object): void =>
      writeFileSync(join(stories, `${id}.md`), `---\n${JSON.stringify({ epic: null, after: [], related: [], size: 1, defer_until: null, ...front }, null, 2)}\n---\nThe spec.\n`);
    put("safe", { cloud: true });
    put("fill", { kind: "refill", standing: "opt.md", cloud: true });
    put("plain", {});
    const ids = ["safe", "fill", "plain"];
    assert.deepEqual(ids.map((id) => storyCloudSafe(clone, id)), [true, true, false]);
    assert.deepEqual(ids.map((id) => storyRefill(clone, id)), [false, true, false]);
  });

  it("throws naming the file when a story file does not parse or cannot be read", () => {
    const stories = join(clone, "docs", "backlog", "stories");
    mkdirSync(stories, { recursive: true });
    writeFileSync(join(stories, "broken.md"), "---\n{ \"cloud\": true,\n---\nThe spec.\n");
    writeFileSync(join(stories, "bare.md"), "no frontmatter\n");
    for (const id of ["broken", "bare", "none"]) {
      const named = new RegExp(`${id}\\.md`);
      assert.throws(() => storyCloudSafe(clone, id), named);
      assert.throws(() => storyRefill(clone, id), named);
    }
  });

  /** Runs `args` in the clone, which refuses it with exit 2 and a line matching `line`, making no git call and no install. */
  const refused = async (args: { id: string; ceiling: number | null }, line: RegExp): Promise<void> => {
    const { calls, deps } = recording();
    assert.equal(await runInCloud(clone, args, deps), 2);
    assert.equal(calls.install + calls.usage + calls.runs.length, 0);
    assert.match(calls.lines.join("\n"), line);
  };

  it("refuses a payload off the pattern or naming no story, with no git call", async () => {
    addStory(clone, "S");
    for (const args of [{ id: "S", ceiling: null }, { id: "s", ceiling: null }, { id: "s", ceiling: 100 }]) await refused(args, /payload rejected/);
  });

  it("refuses a story not marked cloud-safe, with no git call and no install", async () => {
    addStory(clone, "s", false);
    await refused({ id: "s", ceiling: 50 }, /s is not marked cloud-safe \("cloud": true in its frontmatter\); not run/);
  });

  it("refuses a refill, marked cloud-safe or not, with no git call and no install", async () => {
    for (const cloud of [true, false]) {
      addStory(clone, "s", cloud, "refill");
      await refused({ id: "s", ceiling: 50 }, /run-story: s: a refill never runs in the cloud; not run/);
    }
  });
});

describe("runInCloud in a clone on run/<id>", async () => {
  const { result: r, root } = await replayAsync(SCENES, "onRun");

  it("checks out the run in the clone, changing nothing when HEAD is already run/<id>", () => {
    assert.deepEqual(r.worktree, { made: { ok: true, out: "on run/s" }, calls: ["symbolic-ref --quiet --short HEAD"] });
  });

  it("runs npm ci only when node_modules is missing, then the story alone with --resume", () => {
    assert.deepEqual(r.install, { codes: [0, 0], installs: [1, 0], runs: [["s", true, true]] });
  });

  it("takes the ceiling from --ceiling, else from a reading at start", () => {
    assert.deepEqual(
      r.ceilings.map((c) => [c.usage, c.ceiling, c.defaultCeiling]),
      [[0, 40, 40], [1, 70, 70], [1, 98, 98]],
    );
    assert.deepEqual(r.ceilings[1]!.lines, ["run-story: s in the cloud on run/s, ceiling 70% (7d 50% at start + 20, at most 98%)"]);
  });

  it("gives the session the branch's record file as its store, and a command the run applies is in the file", () => {
    assert.deepEqual(r.store, { code: 0, seen: { status: "planned", ids: ["s"], applied: true }, after: "running", events: ["run-started"] });
  });

  it("exits 2 on a branch with no record file, before any reading or run", () => {
    assert.deepEqual(r.noRecord, {
      code: 2,
      usage: 0,
      runs: 0,
      lines: ["run-story: s: run/s holds no record file docs/plans/run-state/s/record.json: the launch seeds it when it pushes the branch; not run"],
      file: false,
    });
  });

  it("exits 2 on a record file of another version, naming both versions, and on one that is no dump", () => {
    const { version } = r.version;
    assert.deepEqual(r.version, {
      code: 2,
      runs: 0,
      lines: [`run-story: s: the record file of run/s does not open: docs/plans/run-state/s/record.json is at version ${version + 1} and this code is at version ${version}; not run`],
      kept: true,
      version,
    });
    assert.deepEqual([r.noDump.code, r.noDump.runs], [2, 0]);
    assert.match(r.noDump.lines.join("\n"), /^run-story: s: the record file of run\/s does not open: docs\/plans\/run-state\/s\/record\.json is no branch file: .*; not run$/);
  });

  // Only the runner's process writes the record file: the store is this process's alone, kept for the run and no
  // longer, and nothing a child process inherits (the environment, the run's deps) carries the file's path.
  it("provides the store to this process for the run alone, hands no child the file's path, and forgets it when the run throws", () => {
    assert.deepEqual(r.alone, { code: 0, inRun: { env: true, path: false }, env: true, kept: true });
    assert.equal(r.thrown, "the run broke");
    const had = process.env["BACKLOG_STORE_DEFAULT"];
    process.env["BACKLOG_STORE_DEFAULT"] = "none";
    try {
      assert.throws(() => storeFor(root), /no backlog store was provided/);
    } finally {
      if (had === undefined) delete process.env["BACKLOG_STORE_DEFAULT"];
      else process.env["BACKLOG_STORE_DEFAULT"] = had;
    }
  });
});

describe("runInCloud in a clone on main", () => {
  it("checks out origin/run/<id> and opens the record file it brought", async () => {
    const { result } = await replayAsync(SCENES, "fromOrigin");
    assert.deepEqual(result, {
      code: 0,
      status: "planned",
      calls: ["symbolic-ref --quiet --short HEAD", "fetch origin", "rev-parse --verify --quiet origin/run/s", "checkout -B run/s origin/run/s"],
      head: "run/s",
      at: result.origin,
      origin: result.origin,
    });
  });
});
