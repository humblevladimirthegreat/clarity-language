import assert from "node:assert/strict";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, afterEach, before, beforeEach, describe, it } from "node:test";

import type { Deps } from "../run-queue.ts";
import type { StoryRecord } from "./backlog-record.ts";
import { branchFileText, recordOfBranchFile } from "./backlog-store-branch.ts";
import { storeFor } from "./backlog-store-for.ts";
import { runRecordFile, phaseName, storyId } from "./plan-paths.ts";
import { type Reading } from "./run-queue-procs.ts";
import { git } from "./git-run.ts";
import { parseSettingsValue } from "./run-queue-settings.ts";
import { checkoutRun, type CloudRunDeps, cloudDeps, cloudLimits, needsInstall, runInCloud, storyCloudSafe, storyExists, storyRefill } from "./run-story-deps.ts";
import { type Checkout, mainCheckout, type MainCheckout } from "./checkouts.ts";

/** Writes the story file of `id` in the checkout `root`, untracked, marked cloud-safe unless `cloud` is false, of `kind` when given. */
function addStory(root: string, id: string, cloud = true, kind?: string): void {
  mkdirSync(join(root, "docs", "backlog", "stories"), { recursive: true });
  const front = { epic: null, after: [], related: [], size: 1, defer_until: null, ...(cloud ? { cloud: true } : {}), ...(kind ? { kind } : {}) };
  writeFileSync(join(root, "docs", "backlog", "stories", `${id}.md`), `---\n${JSON.stringify(front, null, 2)}\n---\nThe spec.\n`);
}

/** A planned story's record, as the launch writes it into the branch's record file. */
const PLANNED: StoryRecord = {
  life: { status: "planned", phases: [phaseName("1"), phaseName("2")], phase: phaseName("1"), rest: false },
  priority: { value: 3, by: "user", at: "2026-12-01T08:00:00.000Z" },
  skipRetro: false,
  created: "2026-12-01T08:00:00.000Z",
  staged: {},
};

/** Writes story `id`'s record file in the checkout `root`, untracked, as the launch's first commit holds it; gives its path. */
function addRecord(root: Checkout, id: string, text: string = branchFileText(id, PLANNED)): string {
  const file = runRecordFile(root, id);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text);
  return file;
}

/** `runInCloud`'s deps, recording each call; `git` is the given one, a fake on `run/s` by default. */
function recording(o: { git?: CloudRunDeps["git"]; reading?: Reading | null } = {}) {
  const calls = { git: [] as string[][], install: 0, usage: 0, lines: [] as string[], runs: [] as { deps: Deps; options: { resume: true; single: string; defaultCeiling: number } }[] };
  const deps: CloudRunDeps = {
    git: (cwd, ...args) => {
      calls.git.push(args);
      return o.git ? o.git(cwd, ...args) : { ok: true, out: "run/s" };
    },
    install: () => {
      calls.install++;
      return true;
    },
    usage: () => {
      calls.usage++;
      return o.reading === undefined ? null : o.reading;
    },
    log: (line) => calls.lines.push(line),
    run: async (d, options) => {
      calls.runs.push({ deps: d, options });
      return 0;
    },
  };
  return { calls, deps };
}

/** Runs git in `cwd` and fails the test when it does. */
function must(cwd: string, ...args: string[]): string {
  const r = git(cwd, ...args);
  assert.ok(r.ok, `git ${args.join(" ")}: ${r.out}`);
  return r.out;
}

/** Commits `file` with `text` in the checkout `cwd`. */
function commit(cwd: string, file: string, text: string): string {
  writeFileSync(join(cwd, file), text);
  must(cwd, "add", file);
  must(cwd, "-c", "user.name=t", "-c", "user.email=t@t", "commit", "-q", "-m", file);
  return must(cwd, "rev-parse", "HEAD");
}

describe("run-story cloud deps", () => {
  let dir: string;
  let origin: string;
  let seed: string;
  let clone: MainCheckout;
  let mainSha: string;
  /** The repos each test copies: an origin with one commit on `main`, the seed that pushed it, and a clone of it. */
  let template: string;

  // Git work is the cost here, so the repos are built once and each test gets its own copy of them.
  before(() => {
    template = mkdtempSync(join(tmpdir(), "run-story-deps-template-"));
    const templateOrigin = join(template, "origin.git");
    const templateSeed = join(template, "seed");
    must(template, "init", "-q", "--bare", "-b", "main", templateOrigin);
    must(template, "clone", "-q", templateOrigin, templateSeed);
    must(templateSeed, "checkout", "-q", "-B", "main");
    mainSha = commit(templateSeed, "a.txt", "a\n");
    must(templateSeed, "push", "-q", "origin", "main");
    must(template, "clone", "-q", templateOrigin, join(template, "clone"));
  });

  after(() => rmSync(template, { recursive: true, force: true }));

  // The copy's checkouts are pointed at the copy's origin by editing their config files rather than by running
  // `git remote set-url`: two git calls a test saved.
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "run-story-deps-"));
    cpSync(template, dir, { recursive: true });
    origin = join(dir, "origin.git");
    seed = join(dir, "seed");
    clone = mainCheckout(join(dir, "clone"));
    for (const checkout of [seed, clone]) {
      const config = join(checkout, ".git", "config");
      const text = readFileSync(config, "utf8");
      const url = `url = ${join(template, "origin.git")}\n`;
      assert.equal(text.split(url).length, 2, `${config} names the template's origin once`);
      writeFileSync(config, text.replace(url, `url = ${origin}\n`));
    }
  });

  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  it("starts run/<id> from origin/main when origin has no such branch", () => {
    assert.ok(checkoutRun(clone, "s", git).ok);
    assert.equal(must(clone, "symbolic-ref", "--short", "HEAD"), "run/s");
    assert.equal(must(clone, "rev-parse", "HEAD"), mainSha);
  });

  it("takes an existing origin/run/<id> with its commits", () => {
    must(seed, "checkout", "-q", "-b", "run/s");
    const runSha = commit(seed, "b.txt", "b\n");
    must(seed, "push", "-q", "origin", "run/s");
    assert.ok(checkoutRun(clone, "s", git).ok);
    assert.equal(must(clone, "symbolic-ref", "--short", "HEAD"), "run/s");
    assert.equal(must(clone, "rev-parse", "HEAD"), runSha);
  });

  it("changes nothing on a second call", () => {
    assert.ok(checkoutRun(clone, "s", git).ok);
    const local = commit(clone, "c.txt", "c\n");
    const calls: string[][] = [];
    const watched = (cwd: string, ...args: string[]) => {
      calls.push(args);
      return git(cwd, ...args);
    };
    assert.ok(checkoutRun(clone, "s", watched).ok);
    assert.equal(must(clone, "rev-parse", "HEAD"), local);
    assert.deepEqual(calls.map((c) => c[0]), ["symbolic-ref"]);
  });

  it("uses the clone as the worktree and checks out the run there", () => {
    const deps = cloudDeps(clone, "s", cloudLimits(90));
    assert.equal(deps.worktree("s"), clone);
    assert.equal(deps.root, clone);
    assert.ok(deps.makeWorktree("s").ok);
    assert.equal(must(clone, "symbolic-ref", "--short", "HEAD"), "run/s");
    assert.deepEqual(deps.settings(), cloudLimits(90));
    assert.equal(deps.setSettings({ kind: "settings-merge-counted" }).ok, false, "a cloud run's settings are its own, never the store's");
    assert.deepEqual(deps.runnerCode(), []);
    assert.equal(deps.stopRequested(), false);
  });

  it("builds settings that parse back with the ceiling and one plan", () => {
    const parsed = parseSettingsValue(cloudLimits(90));
    assert.ok(typeof parsed !== "string", String(parsed));
    assert.equal(parsed.ceiling, 90);
    assert.equal(parsed.stories, 1);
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

  it("finds a node_modules out of step with the lockfile", () => {
    const pkg = { version: "1.0.0", resolved: "https://registry.npmjs.org/a/-/a-1.0.0.tgz", integrity: "sha512-a" };
    writeFileSync(join(clone, "package-lock.json"), JSON.stringify({ packages: { "": {}, "node_modules/a": pkg } }));
    mkdirSync(join(clone, "node_modules"));
    assert.equal(needsInstall(clone), true);
    writeFileSync(join(clone, "node_modules", ".package-lock.json"), JSON.stringify({ packages: { "node_modules/a": pkg } }));
    assert.equal(needsInstall(clone), false);
  });

  it("refuses a payload off the pattern or naming no story, with no git call", async () => {
    addStory(clone, "S");
    for (const args of [{ id: "S", ceiling: null }, { id: "s", ceiling: null }, { id: "s", ceiling: 100 }]) {
      const { calls, deps } = recording();
      assert.equal(await runInCloud(clone, args, deps), 2);
      assert.deepEqual(calls.git, []);
      assert.equal(calls.install + calls.usage + calls.runs.length, 0);
      assert.match(calls.lines.join("\n"), /payload rejected/);
    }
  });

  it("refuses a story not marked cloud-safe, with no git call and no install", async () => {
    addStory(clone, "s", false);
    const { calls, deps } = recording();
    assert.equal(await runInCloud(clone, { id: "s", ceiling: 50 }, deps), 2);
    assert.deepEqual(calls.git, []);
    assert.equal(calls.install + calls.usage + calls.runs.length, 0);
    assert.match(calls.lines.join("\n"), /s is not marked cloud-safe \("cloud": true in its frontmatter\); not run/);
  });

  it("refuses a refill, marked cloud-safe or not, with no git call and no install", async () => {
    for (const cloud of [true, false]) {
      addStory(clone, "s", cloud, "refill");
      const { calls, deps } = recording();
      assert.equal(await runInCloud(clone, { id: "s", ceiling: 50 }, deps), 2);
      assert.deepEqual(calls.git, []);
      assert.equal(calls.install + calls.usage + calls.runs.length, 0);
      assert.match(calls.lines.join("\n"), /run-story: s: a refill never runs in the cloud; not run/);
    }
  });

  it("runs npm ci only when node_modules is missing", async () => {
    addStory(clone, "s");
    addRecord(clone, "s");
    const first = recording();
    assert.equal(await runInCloud(clone, { id: "s", ceiling: 50 }, first.deps), 0);
    assert.equal(first.calls.install, 1);
    mkdirSync(join(clone, "node_modules"));
    const second = recording();
    assert.equal(await runInCloud(clone, { id: "s", ceiling: 50 }, second.deps), 0);
    assert.equal(second.calls.install, 0);
  });

  it("takes the ceiling from --ceiling, else from a reading at start", async () => {
    addStory(clone, "s");
    addRecord(clone, "s");
    mkdirSync(join(clone, "node_modules"));
    const ceilingOf = (d: Deps) => {
      return d.settings()?.ceiling;
    };
    const given = recording({ reading: { used: 50, resetsAt: 0 } });
    await runInCloud(clone, { id: "s", ceiling: 40 }, given.deps);
    assert.equal(given.calls.usage, 0);
    assert.equal(ceilingOf(given.calls.runs[0]!.deps), 40);
    assert.equal(given.calls.runs[0]!.options.defaultCeiling, 40);
    const read = recording({ reading: { used: 50, resetsAt: 0 } });
    await runInCloud(clone, { id: "s", ceiling: null }, read.deps);
    assert.equal(read.calls.usage, 1);
    assert.equal(ceilingOf(read.calls.runs[0]!.deps), 70);
    assert.equal(read.calls.runs[0]!.options.defaultCeiling, 70);
    const none = recording({ reading: null });
    await runInCloud(clone, { id: "s", ceiling: null }, none.deps);
    assert.equal(ceilingOf(none.calls.runs[0]!.deps), 98);
    assert.match(read.calls.lines.join("\n"), /s in the cloud on run\/s, ceiling 70%/);
  });

  it("runs the story alone with --resume, on the clone's deps", async () => {
    addStory(clone, "s");
    addRecord(clone, "s");
    mkdirSync(join(clone, "node_modules"));
    const { calls, deps } = recording();
    await runInCloud(clone, { id: "s", ceiling: 60 }, deps);
    assert.equal(calls.runs.length, 1);
    const run = calls.runs[0]!;
    assert.equal(run.options.single, "s");
    assert.equal(run.options.resume, true);
    assert.equal(run.deps.worktree("s"), clone);
    assert.deepEqual(run.deps.runnerCode(), []);
  });

  it("checks out an existing origin/run/<id> on a re-run", async () => {
    must(seed, "checkout", "-q", "-b", "run/s");
    addRecord(mainCheckout(seed), "s");
    const runSha = commit(seed, "docs/plans/run-state/s/record.json", branchFileText("s", PLANNED));
    must(seed, "push", "-q", "origin", "run/s");
    addStory(clone, "s");
    mkdirSync(join(clone, "node_modules"));
    const { calls, deps } = recording({ git });
    assert.equal(await runInCloud(clone, { id: "s", ceiling: 60 }, deps), 0);
    assert.equal(must(clone, "symbolic-ref", "--short", "HEAD"), "run/s");
    assert.equal(must(clone, "rev-parse", "HEAD"), runSha);
    assert.equal(calls.runs.length, 1);
  });
  describe("the session's store", () => {
    let had: string | undefined;

    beforeEach(() => {
      had = process.env["BACKLOG_STORE_DEFAULT"];
      process.env["BACKLOG_STORE_DEFAULT"] = "none";
      addStory(clone, "s");
      mkdirSync(join(clone, "node_modules"));
    });

    afterEach(() => {
      if (had === undefined) delete process.env["BACKLOG_STORE_DEFAULT"];
      else process.env["BACKLOG_STORE_DEFAULT"] = had;
    });

    it("is the branch's record file, and a command the run applies is in the file", async () => {
      const file = addRecord(clone, "s");
      const { calls, deps } = recording();
      deps.run = async (d, options) => {
        calls.runs.push({ deps: d, options });
        const store = storeFor(d.root);
        assert.equal(store.story(storyId("s"))?.life.status, "planned");
        assert.deepEqual(Object.keys(store.all().stories), ["s"]);
        assert.equal(store.apply({ kind: "run-started", id: "s" }, "runner").ok, true);
        return 0;
      };
      assert.equal(await runInCloud(clone, { id: "s", ceiling: 60 }, deps), 0);
      assert.equal(calls.runs.length, 1);
      const read = recordOfBranchFile(readFileSync(file, "utf8"), "s");
      assert.ok(read.ok, read.ok ? "" : read.problem);
      assert.equal(read.record.life.status, "running");
      const events = (JSON.parse(readFileSync(file, "utf8")) as { events: { command: { kind: string } }[] }).events;
      assert.deepEqual(events.map((e) => e.command.kind), ["run-started"]);
    });

    it("opens the file the checkout brought from origin/run/<id>", async () => {
      must(seed, "checkout", "-q", "-b", "run/s");
      addRecord(mainCheckout(seed), "s");
      commit(seed, "docs/plans/run-state/s/record.json", branchFileText("s", PLANNED));
      must(seed, "push", "-q", "origin", "run/s");
      assert.equal(existsSync(runRecordFile(clone, "s")), false);
      const { calls, deps } = recording({ git });
      deps.run = async (d, options) => {
        calls.runs.push({ deps: d, options });
        assert.equal(storeFor(d.root).story(storyId("s"))?.life.status, "planned");
        return 0;
      };
      assert.equal(await runInCloud(clone, { id: "s", ceiling: 60 }, deps), 0);
      assert.equal(calls.runs.length, 1);
    });

    it("exits 2 on a branch with no record file, before any reading or run", async () => {
      const { calls, deps } = recording({ reading: { used: 50, resetsAt: 0 } });
      assert.equal(await runInCloud(clone, { id: "s", ceiling: null }, deps), 2);
      assert.equal(calls.usage + calls.runs.length, 0);
      assert.deepEqual(calls.lines, ["run-story: s: run/s holds no record file docs/plans/run-state/s/record.json: the launch seeds it when it pushes the branch; not run"]);
      assert.equal(existsSync(runRecordFile(clone, "s")), false);
    });

    it("exits 2 on a record file of another version, naming both versions", async () => {
      const dump = JSON.parse(branchFileText("s", PLANNED)) as { version: number };
      const code = dump.version;
      const text = JSON.stringify({ ...dump, version: code + 1 }, null, 2) + "\n";
      const file = addRecord(clone, "s", text);
      const { calls, deps } = recording();
      assert.equal(await runInCloud(clone, { id: "s", ceiling: 60 }, deps), 2);
      assert.equal(calls.runs.length, 0);
      assert.deepEqual(calls.lines, [
        `run-story: s: the record file of run/s does not open: docs/plans/run-state/s/record.json is at version ${code + 1} and this code is at version ${code}; not run`,
      ]);
      assert.equal(readFileSync(file, "utf8"), text);
    });

    it("exits 2 on a record file that is no dump", async () => {
      addRecord(clone, "s", "{}\n");
      const { calls, deps } = recording();
      assert.equal(await runInCloud(clone, { id: "s", ceiling: 60 }, deps), 2);
      assert.equal(calls.runs.length, 0);
      assert.equal(calls.lines.length, 1);
      assert.match(calls.lines[0]!, /^run-story: s: the record file of run\/s does not open: docs\/plans\/run-state\/s\/record\.json is no branch file: .*; not run$/);
    });

    // Only the runner's process writes the record file: the store is this process's alone, kept for the run and no
    // longer, and nothing a child process inherits (the environment, the run's deps) carries the file's path.
    it("is provided to this process for the run alone, and hands no child the file's path", async () => {
      const file = addRecord(clone, "s");
      const env = { ...process.env };
      const { calls, deps } = recording();
      deps.run = async (d, options) => {
        calls.runs.push({ deps: d, options });
        assert.deepEqual({ ...process.env }, env);
        const own = Object.entries(d).filter(([, value]) => typeof value !== "function");
        assert.equal(own.some(([, value]) => JSON.stringify(value)?.includes("record.json")), false);
        return 0;
      };
      assert.throws(() => storeFor(clone), /no backlog store was provided/);
      assert.equal(await runInCloud(clone, { id: "s", ceiling: 60 }, deps), 0);
      assert.equal(calls.runs.length, 1);
      assert.deepEqual({ ...process.env }, env);
      assert.throws(() => storeFor(clone), /no backlog store was provided/);
      assert.equal(readFileSync(file, "utf8"), branchFileText("s", PLANNED));
    });

    it("forgets the store when the run throws", async () => {
      addRecord(clone, "s");
      const { deps } = recording();
      deps.run = async () => {
        throw new Error("the run broke");
      };
      await assert.rejects(runInCloud(clone, { id: "s", ceiling: 60 }, deps), /the run broke/);
      assert.throws(() => storeFor(clone), /no backlog store was provided/);
    });
  });
});
