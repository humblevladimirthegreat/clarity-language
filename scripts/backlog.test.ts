import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, it } from "node:test";
import type { MainCheckout } from "./lib/checkouts.ts";

import { readsOnly, run } from "./backlog.ts";
import { parseArgs } from "./lib/backlog-cli.ts";
import type { Story, StoryState } from "./lib/backlog.ts";
import { CLOUD_OWNED, SESSION_OWNED } from "./lib/backlog-commands.ts";
import { parseStoryFile, type StoryFile, storyFileText } from "./lib/backlog-files.ts";
import { forgetStore, stateOf, storeFor } from "./lib/backlog-store-for.ts";
import { SEED_AT, seedCloud, seedDump, seedPriority, seedSessionBuild, seedSettings } from "./lib/backlog-store-seed.ts";
import { OWNER_MODEL } from "./lib/run-queue-state.ts";
import { limitsOf } from "./lib/run-queue-world.ts";
import { AGENT_DECISIONS_LEDGER, DONE_STORIES_DIR, EPICS_DIR, STORIES_DIR, storyFile, phaseName, storyId, epicFile } from "./lib/plan-paths.ts";
import type { GitResult } from "./lib/git-run.ts";
import { loadBacklog } from "./lib/backlog.ts";
import { backlogView } from "./lib/run-queue-status.ts";
import { tempCheckout } from "./lib/temp-checkout.ts";
import { writeLock } from "./lib/runner-lock.ts";
import { phaseStep } from "./lib/backlog-schemas.ts";
import { replay } from "./lib/git-replay.ts";
import { ABORT_AT, DECIDE_SUBJECT, FIRE, RUN_STATE, fileOf, FOLLOW_UPS_EPIC, HANDOFF, layCheckout, LEDGER, LEDGER_REL, lone, MISSING_SUBJECT, pruneStories, REVIEW_LEDGER, REVIEW_SOURCE, SCENES, SOURCE, STALE_ITEMS, story, type StorySpec, STARTED, URGENT_ITEMS } from "./lib/git-scenes/cli-backlog.ts";

// test-process: own

let root: MainCheckout;

/** A checkout laid by {@link layCheckout} in a new folder that is no git repository; its root. */
function checkout(stories: Story[], states: Record<string, StoryState> = {}): string {
  root = tempCheckout("backlog-cli-");
  layCheckout(root, stories, states);
  return root;
}

/** A git no test may reach: a command that asks git anything runs in a scene of `git-scenes/cli-backlog.ts`. */
const NO_GIT = (_cwd: string, ...args: string[]): GitResult => {
  throw new Error(`git ${args.join(" ")} was asked`);
};
/** The command line as the user runs it: no Claude Code session in the environment, and no git asked. */
const cli = (...argv: string[]) => run(argv, root, {}, NO_GIT);
/** The command line as an agent runs it. */
const agentCli = (...argv: string[]) => run(argv, root, { CLAUDECODE: "1" }, NO_GIT);
/** What `run` returns for a command that fails: every line is an error. */
const refused = (lines: string[], code: number) => ({ lines, errors: lines, code });

/** Story `id`'s file in the checkout, as its file reads. */
/** What `cut`, `pause` and `abort` say of story `id` in the cloud, and claimed by a session build. */
const cloudRefusal = (id: string, what: string) => `story ${id}: ${what} refused: ${CLOUD_OWNED}; stop that session from its URL and let its watcher land or stop it (\`cloud-runs.md\`), or end a launch that never fired with \`npm run run-story -- ${id} --cancel\`, then ${what} it here`;
const sessionRefusal = (id: string, what: string) => `story ${id}: ${what} refused: ${SESSION_OWNED}; have that session stop (\`npm run run-story -- ${id} --session --stop\`) or hand the story to the runner (\`--session --release\`), then ${what} it here`;

/** A live runner holding `stories`: this process's pid in the checkout's lock. */
const liveRunner = (...stories: string[]) => writeLock(root, { pid: process.pid, started: null, merged: [], stories });

const fileAt = (id: string): StoryFile => parseStoryFile(storyId(id), readFileSync(storyFile(root, id), "utf8"), false).file;

function cleanup(): void {
  if (root) {
    forgetStore(root);
    rmSync(root, { recursive: true, force: true });
  }
}

// ── The command line ──

describe("backlog: parseArgs", () => {
  it("reads each command's flags and arguments", () => {
    assert.deepEqual(parseArgs(["next", "--explain"]), { command: "next", explain: true, count: null, slots: false, parallel: null });
    assert.deepEqual(parseArgs(["next", "--count", "3", "--slots", "--parallel", "2"]), { command: "next", explain: false, count: 3, slots: true, parallel: 2 });
    assert.deepEqual(parseArgs(["ready", "--epic", "e"]), { command: "ready", epic: "e.md" });
    assert.deepEqual(parseArgs(["graph", "--mermaid"]), { command: "graph", epic: null, mermaid: true });
    assert.deepEqual(parseArgs(["new", "s", "--effort", "high", "--no-cloud", "--priority", "1.5", "--after", "a, b", "--part", "The part."]), {
      command: "new",
      id: "s",
      epic: null,
      priority: 1.5,
      after: ["a", "b"],
      part: "The part.",
      effort: "high",
      model: null,
      kind: null,
      audit: null,
      opportunity: null,
      reload: false,
      cloud: false,
      global: false,
      areas: null,
      skipRetro: false,
    });
    assert.deepEqual(parseArgs(["new", "s", "--effort", "high", "--no-cloud", "--kind", "move", "--audit", "review", "--opportunity", "k"]), {
      command: "new",
      id: "s",
      epic: null,
      priority: null,
      after: [],
      part: "",
      effort: "high",
      model: null,
      kind: "move",
      audit: "review",
      opportunity: "k",
      reload: false,
      cloud: false,
      global: false,
      areas: null,
      skipRetro: false,
    });
    assert.equal((parseArgs(["new", "s", "--effort", "high", "--no-cloud", "--reload"]) as { reload: boolean }).reload, true);
    assert.deepEqual((parseArgs(["new", "s", "--effort", "high", "--no-cloud", "--areas", "engine, language"]) as { areas: unknown }).areas, ["engine", "language"]);
    assert.throws(() => parseArgs(["new", "s", "--effort", "high", "--no-cloud", "--areas", "engine,grammar"]), /--areas wants areas, comma-separated, of language, engine, learner, workflow, tooling \(no area grammar\)/);
    assert.deepEqual(parseArgs(["areas", "s"]), { command: "areas", id: "s", disagree: false, set: null });
    assert.deepEqual(parseArgs(["areas", "--done", "--disagree"]), { command: "areas", id: null, disagree: true, set: null });
    assert.deepEqual(parseArgs(["areas", "s", "--set", "engine, workflow"]), { command: "areas", id: "s", disagree: false, set: ["engine", "workflow"] });
    assert.deepEqual(parseArgs(["areas", "s", "--set", "none"]), { command: "areas", id: "s", disagree: false, set: [] });
    assert.throws(() => parseArgs(["areas", "s", "--set", "none,engine"]), /--set wants areas, comma-separated, of language, engine, learner, workflow, tooling, or none alone/);
    assert.throws(() => parseArgs(["areas", "s", "--done"]), /give a story id or --done, one of them/);
    assert.throws(() => parseArgs(["areas"]), /give a story id or --done, one of them/);
    assert.throws(() => parseArgs(["areas", "s", "--set", "engine,grammar"]), /--set wants areas, comma-separated, of language, engine, learner, workflow, tooling, or none alone \(no area grammar\)/);
    assert.throws(() => parseArgs(["areas", "--done", "--set", "engine"]), /--set takes a story id, not --done/);
    assert.throws(() => parseArgs(["areas", "s", "--disagree"]), /--disagree goes with --done/);
    assert.equal((parseArgs(["new", "s", "--effort", "high", "--no-cloud", "--global"]) as { global: boolean }).global, true);
    assert.equal((parseArgs(["new", "s", "--effort", "high", "--no-cloud", "--skip-retro"]) as { skipRetro: boolean }).skipRetro, true);
    assert.deepEqual(parseArgs(["refill", "optimization"]), { command: "refill", epic: "optimization.md", urgent: false });
    assert.deepEqual(parseArgs(["refill", "optimization.md"]), { command: "refill", epic: "optimization.md", urgent: false });
    assert.deepEqual(parseArgs(["refill", "follow-ups", "--urgent"]), { command: "refill", epic: "follow-ups.md", urgent: true });
    assert.deepEqual(parseArgs(["turn-down", "a", "too big", "--reverted"]), { command: "turn-down", id: "a", reason: "too big", reverted: true });
    assert.deepEqual(parseArgs(["follow-ups-prune", "--write"]), { command: "follow-ups-prune", write: true, stale: false, clusters: false });
    assert.deepEqual(parseArgs(["follow-ups-prune"]), { command: "follow-ups-prune", write: false, stale: false, clusters: false });
    assert.deepEqual(parseArgs(["follow-ups-prune", "--stale"]), { command: "follow-ups-prune", write: false, stale: true, clusters: false });
    assert.deepEqual(parseArgs(["follow-ups-prune", "--clusters"]), { command: "follow-ups-prune", write: false, stale: false, clusters: true });
    assert.throws(() => parseArgs(["follow-ups-prune", "--write", "--stale"]), /not both/);
    assert.throws(() => parseArgs(["follow-ups-prune", "--write", "--clusters"]), /not both/);
    assert.throws(() => parseArgs(["follow-ups-prune", "--stale", "--clusters"]), /not both/);
    assert.deepEqual(parseArgs(["priority", "a", "1.5"]), { command: "priority", subject: { kind: "story", id: "a" }, value: 1.5, by: null });
    assert.deepEqual(parseArgs(["priority", "e.md", "none", "--by", "auditor"]), { command: "priority", subject: { kind: "epic", id: "e.md" }, value: null, by: "auditor" });
    assert.throws(() => parseArgs(["priority", "a", "high"]), /<value> wants a number such as 2 or 1\.5/);
    assert.deepEqual(parseArgs(["resume", "a"]), { command: "resume", id: "a" });
    assert.deepEqual(parseArgs(["forget", "a"]), { command: "forget", id: "a" });
    assert.deepEqual(parseArgs(["skip-retro", "a", "on"]), { command: "skip-retro", id: "a", on: true });
    assert.deepEqual(parseArgs(["skip-retro", "a", "off"]), { command: "skip-retro", id: "a", on: false });
    assert.deepEqual(parseArgs(["decide", "a", "2", " yes "]), { command: "decide", target: "a", n: 2, answer: { text: "yes" }, by: null });
    assert.deepEqual(parseArgs(["decide", "e.md", "1", "--accept", "--by", "ui"]), { command: "decide", target: "e.md", n: 1, answer: { accept: true }, by: "ui" });
    assert.deepEqual(parseArgs(["decide", "a", "--accept-all"]), { command: "decide", target: "a", n: "all", answer: { accept: true }, by: null });
    assert.deepEqual(parseArgs(["decide", "a", "1", "--pick", "B"]), { command: "decide", target: "a", n: 1, answer: { pick: "b" }, by: null });
    for (const argv of [["decide", "a"], ["decide", "a", "1"], ["decide", "a", "1", "--accept-all"], ["decide", "a", "1", "x", "--accept"], ["decide", "a", "--pick", "b"], ["decide", "a", "1", "x", "--pick", "b"]]) {
      assert.throws(() => parseArgs(argv), /give <n> "<answer>", <n> --accept, <n> --pick <letter>, or --accept-all alone/, argv.join(" "));
    }
    assert.throws(() => parseArgs(["decide", "a", "1", "--pick", "bc"]), /one option letter/);
    assert.throws(() => parseArgs(["decide", "a", "1", "--pick", "b", "--accept"]), /--pick and --accept do not go together/);
    assert.throws(() => parseArgs(["decide", "a", "0", "x"]), /<n> wants a whole number above 0, not "0"/);
    assert.throws(() => parseArgs(["decide", "a", "1", " "]), /<answer> wants an answer that is not empty/);
    assert.throws(() => parseArgs(["decide", "a", "--accept", "--accept-all"]), /do not go together/);
    assert.deepEqual(parseArgs(["review", "--all"]), { command: "review", id: null, all: true, verdict: null, note: null, by: null });
    assert.deepEqual(parseArgs(["review", "a-1", "--revert", "--note", " too broad ", "--by", "agent"]), { command: "review", id: "a-1", all: false, verdict: "revert", note: "too broad", by: "agent" });
    for (const argv of [["review", "a-1"], ["review", "a-1", "--ok", "--revert"]]) assert.throws(() => parseArgs(argv), /give --ok or --revert, one of them/, argv.join(" "));
    assert.throws(() => parseArgs(["review", "--ok"]), /review one line: give its id/);
    assert.throws(() => parseArgs(["review", "a-1", "--ok", "--all"]), /--all lists the lines/);
    assert.throws(() => parseArgs(["review", "a-1", "--ok", "--note", "a\tb"]), /on one line with no tab/);
    assert.deepEqual(parseArgs(["state-log"]), { command: "state-log", of: null });
    assert.deepEqual(parseArgs(["state-log", "a"]), { command: "state-log", of: { kind: "story", id: "a" } });
    assert.deepEqual(parseArgs(["state-log", "e.md"]), { command: "state-log", of: { kind: "epic", id: "e.md" } });
    assert.deepEqual(parseArgs(["done", "a", " built by hand "]), { command: "done", id: "a", reason: "built by hand", by: null });
    assert.deepEqual(parseArgs(["done", "a", "r", "--by", "agent"]), { command: "done", id: "a", reason: "r", by: "agent" });
    assert.throws(() => parseArgs(["done", "a", " "]), /<reason> wants a reason that is not empty/);
  });

  it("refuses a bad number, --parallel without --slots, and an empty reason", () => {
    for (const n of ["0", "1.5", "x"]) assert.throws(() => parseArgs(["next", "--count", n]), /--count wants a whole number above 0/);
    for (const n of ["6", "1.5"]) assert.throws(() => parseArgs(["next", "--slots", "--parallel", n]), /--parallel wants a whole number 0 to 5/);
    assert.equal((parseArgs(["next", "--slots", "--parallel", "0"]) as { parallel: number | null }).parallel, 0);
    assert.deepEqual(parseArgs(["next", "--slots", "--parallel", "5"]), { command: "next", explain: false, count: null, slots: true, parallel: 5 });
    assert.deepEqual(parseArgs(["next", "--explain", "--count", "4", "--slots", "--parallel", "3"]), { command: "next", explain: true, count: 4, slots: true, parallel: 3 });
    assert.throws(() => parseArgs(["next", "--parallel", "2"]), /--parallel goes with --slots/);
    assert.throws(() => parseArgs(["new", "s", "--effort", "high", "--no-cloud", "--priority", "high"]), /--priority wants a number such as 2 or 1\.5/);
    assert.throws(() => parseArgs(["new", "s"]), /give --effort, the effort its phase owners run at: low, medium, high, xhigh, max/);
    assert.throws(() => parseArgs(["new", "s", "--effort", "high"]), /give --cloud or --no-cloud, whether it is safe to run in the cloud/);
    assert.throws(() => parseArgs(["new", "s", "--effort", "high", "--cloud", "--no-cloud"]), /give --cloud or --no-cloud, not both/);
    assert.equal((parseArgs(["new", "s", "--effort", "high", "--cloud"]) as { cloud: boolean }).cloud, true);
  });

  it("exits 1 with the refusal when `refill` names no standing epic", () => {
    try {
      checkout([]);
      assert.deepEqual(cli("refill", "e"), refused(["backlog: not a standing epic"], 1));
    } finally {
      cleanup();
    }
  });
});

// ── Reading the backlog: doctor, next, ready, show, graph ──

describe("backlog: readsOnly", () => {
  it("is true of the commands that never write the store, and false of each that may", () => {
    const lines: [string[], boolean][] = [
      [["next"], true], [["ready"], true], [["show", "a"], true], [["graph"], true], [["state-log"], true], [["doctor"], true],
      [["refine"], true], [["resize-candidates", "a"], true], [["size-hint", "a"], true], [["areas", "a"], true], [["areas", "--done"], true],
      [["follow-ups-prune"], true], [["follow-ups-prune", "--stale"], true],
      [["areas", "a", "--set", "engine"], false], [["follow-ups-prune", "--write"], false], [["priority", "a", "1"], false], [["migrate"], false],
    ];
    assert.deepEqual(lines.map(([argv]) => [argv.join(" "), readsOnly(parseArgs(argv))]), lines.map(([argv, want]) => [argv.join(" "), want]));
  });
});

describe("backlog: doctor", () => {
  it("prints nothing and exits 0 on a clean backlog, a note with its fix and exits 0, and exits 1 when a line stops the runner", () => {
    // In a folder that is no git repository, with no backup: the backup's note and its fix are left out.
    const { clean, folder, running } = replay(SCENES, "doctor").result;
    assert.deepEqual(clean, { lines: [], code: 0 });
    assert.deepEqual(folder, { lines: [`note folder d: d is done in the store, and its file is in ${STORIES_DIR}/`, `  fix: git mv ${STORIES_DIR}/d.md ${DONE_STORIES_DIR}/d.md`], code: 0 });
    assert.equal(running.code, 1);
    assert.match(running.lines.join("\n"), /^stop branch r: r is running in the store, and there is no branch run\/r$/m);
    assert.match(running.lines.join("\n"), /^stop worktree r: /m);
  });
});

describe("backlog: next, ready, show", () => {
  afterEach(cleanup);

  it("names the next story, or why there is none, lists the next stories, each taken counted as merged before the next, and the ready stories, all or in one epic", () => {
    checkout([story("a", { priority: 2 }), story("b", { after: ["a"] }), lone("c", { priority: 5 })]);
    assert.deepEqual(cli("next"), { lines: ["a (e.md, p2)"], errors: [], code: 0 });
    const explained = cli("next", "--explain").lines.join("\n");
    assert.match(explained, /a +ready +p2 +unblocks 1 +<- next/);
    assert.match(explained, /b +blocked after a \(todo\)/);
    cleanup();
    checkout([story("a", { priority: null })]);
    assert.deepEqual(cli("next").lines, ["no story is ready (`next --explain` says why)"]);
    cleanup();
    checkout([]);
    assert.deepEqual(cli("next").lines, ["no story is open"]);
    assert.deepEqual(cli("next", "--explain"), { lines: ["no story is open"], errors: [], code: 0 });
    cleanup();
    checkout([story("a", { status: "running" }), story("b"), story("d", { after: ["b"] }), story("g", { epic: "f.md" }), lone("c", { priority: 5 })]);
    const assuming = "assuming a ends first (the one story in a slot); after it, every story under way counts as merged";
    assert.deepEqual(cli("next", "--count", "4").lines, ["under way: a (e.md, p1)", assuming, "1. b (e.md, p1)", "2. d (e.md, p1)", "3. g (f.md, p1)", "4. c (lone, p5)"]);
    assert.deepEqual(cli("next", "--count", "9").lines.slice(-2), ["4. c (lone, p5)", "then no story is ready"]);
    assert.match(cli("next", "--count", "1", "--explain").lines.join("\n"), /^under way: a \(e\.md, p1\)\nassuming a ends first [^\n]*\n1\. b \(e\.md, p1\)\n {4}epic e\.md \(p1\): 2 open/);
    cleanup();
    checkout([story("a"), story("b", { after: ["a"] }), story("g", { epic: "f.md" }), lone("c")]);
    assert.deepEqual(cli("ready").lines.map((l) => l.split(/\s+/)[0]), ["a", "g", "c"]);
    assert.deepEqual(cli("ready", "--epic", "f").lines.map((l) => l.split(/\s+/)[0]), ["g"]);
    assert.deepEqual(cli("ready", "--epic", "r").lines, ["no story of r.md is ready"]);
  });

  it("names what starts when each story under way ends, the same in `next`, `next --count` and the runner UI, `prioritize` counted, each case on a line of its own, and with `--explain` each story it skips for an `after` on a story still under way", () => {
    // `e` waits for `a`, under way, so it comes up when `a` ends; `prioritize` largest then takes it (size 5) first.
    checkout([story("a", { status: "running", size: 3 }), story("b", { size: 1 }), story("d", { size: 4 }), story("e", { after: ["a"], size: 5 }), lone("c", { priority: 5, size: 3 })]);
    const views = () => [cli("next").lines[0], cli("next", "--count", "1").lines.at(-1), backlogView(loadBacklog(root, new Date()), join(root, "no-ledger.md")).next];
    assert.deepEqual(views(), ["when a ends: b (e.md, p1)", "1. b (e.md, p1)", [{ ends: "a", id: "b" }]]);
    seedSettings(root as MainCheckout, limitsOf({ stories: 1 }, { prioritize: "largest" }));
    assert.deepEqual(views(), ["when a ends: e (e.md, p1)", "1. e (e.md, p1)", [{ ends: "a", id: "e" }]]);
    assert.equal(cli("next").lines[1], "    prioritize largest: taking e (size 5) before b (size 1)");
    cleanup();
    checkout([story("a", { status: "running" }), lone("u", { status: "running", priority: 2 }), story("e", { after: ["a"] }), lone("c", { priority: 5 })]);
    seedSettings(root as MainCheckout, limitsOf({}, { parallel: 2 }));
    assert.deepEqual(cli("next").lines, ["when a ends: e (e.md, p1), sharing area tooling with u", "when u ends: c (lone, p5), sharing area tooling with a"]);
    const explained = cli("next", "--explain").lines;
    assert.ok(explained.includes("when u ends: c (lone, p5), sharing area tooling with a"));
    assert.ok(explained.includes("    skipped e: after a, still under way"), explained.join("\n"));
  });

  it("shows what each runner slot holds or would start, with the slot checks", () => {
    checkout([story("a", { status: "running" }), story("b"), story("g", { epic: "f.md" }), lone("c", { priority: 5, after: ["g"] })]);
    assert.deepEqual(cli("next", "--slots").lines, ["parallel 1 (default, no settings in the store)", "slot 1: a (e.md, p1, areas tooling) under way"]);
    assert.deepEqual(cli("next", "--slots", "--parallel", "2", "--count", "2").lines, [
      "parallel 2 (--parallel)",
      "slot 1: a (e.md, p1, areas tooling) under way",
      "slot 2: g (f.md, p1, areas tooling) next, sharing area tooling with a",
      "then:",
      "1. b (e.md, p1)",
      "2. c (lone, p5)",
    ]);
    assert.match(cli("next", "--slots", "--parallel", "2", "--explain").lines.join("\n"), /b +blocked same epic as a/);
    seedSettings(root as MainCheckout, limitsOf({ stories: 1 }, { parallel: 2 }));
    assert.equal(cli("next", "--slots").lines[0], "parallel 2 (settings)");
    cleanup();
    checkout([story("b"), lone("c", { priority: 5, areas: ["language"] })]);
    assert.deepEqual(cli("next", "--slots", "--parallel", "2").lines.slice(1), ["slot 1: b (e.md, p1, areas tooling) next", "slot 2: c (lone, p5, areas language) next"]);
    cleanup();
    // The first pass passes over a story that shares an area with one under way, for a later one whose areas are free.
    checkout([story("b"), lone("c", { priority: 5 }), lone("d", { priority: 6, areas: ["language", "engine"] })]);
    const preferred = cli("next", "--slots", "--parallel", "2", "--explain").lines;
    assert.deepEqual(preferred.filter((l) => l.startsWith("slot")), ["slot 1: b (e.md, p1, areas tooling) next", "slot 2: d (lone, p6, areas language, engine) next"]);
    assert.match(preferred.join("\n"), /c +blocked area tooling: b under way/);
    cleanup();
    // With every ready story sharing an area, the plain pick, by priority, and the area it shares.
    checkout([story("b"), lone("c", { priority: 5 }), lone("d", { priority: 6, areas: ["tooling", "engine"] })]);
    const fallback = cli("next", "--slots", "--parallel", "2", "--explain").lines;
    assert.equal(fallback.find((l) => l.startsWith("slot 2")), "slot 2: c (lone, p5, areas tooling) next, sharing area tooling with b");
    assert.match(fallback.join("\n"), /d +blocked area tooling: b under way/);
    assert.ok(fallback.includes("    fallback: c, the first of those sharing the fewest areas: area tooling with b under way"));
    cleanup();
    checkout([story("b"), story("d")]);
    assert.deepEqual(cli("next", "--slots", "--parallel", "2").lines.slice(1), ["slot 1: b (e.md, p1, areas tooling) next", "slot 2: free: no story passes the slot checks"]);
    cleanup();
    checkout([lone("g", { priority: 1, global: true }), lone("c", { priority: 5 })]);
    assert.deepEqual(cli("next", "--slots", "--parallel", "2").lines.slice(1), ["slot 1: c (lone, p5, areas tooling) next", "slot 2: free: no story passes the slot checks"]);
    assert.deepEqual(cli("next", "--slots", "--parallel", "1").lines.slice(1), ["slot 1: g (lone, p1, areas global) next"]);
    cleanup();
    checkout([story("a", { status: "running" }), story("g", { epic: "f.md", status: "running" }), story("b"), lone("c", { priority: 5 })]);
    assert.deepEqual(cli("next", "--slots", "--parallel", "3").lines, [
      "parallel 3 (--parallel)",
      "slot 1: a (e.md, p1, areas tooling) under way",
      "slot 2: g (f.md, p1, areas tooling) under way",
      "slot 3: c (lone, p5, areas tooling) next, sharing area tooling with a",
    ]);
  });

  it("bugs O and P: passes over a story under way in the cloud in --slots and --count, as plain next does, and counts it for the slot checks; counts no held cloud story against the story it waits for", () => {
    checkout([story("a"), story("g", { epic: "f.md" }), lone("c", { priority: 5 })]);
    seedCloud(root, "a");
    assert.deepEqual(cli("next").lines, ["g (f.md, p1)"]);
    assert.deepEqual(cli("next", "--slots", "--parallel", "2").lines.slice(1), ["slot 1: g (f.md, p1, areas tooling) next, sharing area tooling with a", "slot 2: c (lone, p5, areas tooling) next, sharing area tooling with g"]);
    assert.deepEqual(cli("next", "--count", "3").lines, ["1. g (f.md, p1)", "2. c (lone, p5)", "then no story is ready"]);
    cleanup();
    checkout([story("a"), story("b"), lone("c", { priority: 5 })]);
    seedCloud(root, "a");
    assert.deepEqual(cli("next", "--slots", "--parallel", "2").lines.slice(1), ["slot 1: c (lone, p5, areas tooling) next, sharing area tooling with a", "slot 2: free: no story passes the slot checks"]);
    const held = { by: ["b"], why: "same epic as b", since: "2026-12-07T00:00:00Z", ceiling: null };
    seedCloud(root, "a", { held });
    assert.deepEqual(cli("next", "--slots", "--parallel", "2").lines.slice(1), ["slot 1: b (e.md, p1, areas tooling) next, sharing area tooling with a", "slot 2: c (lone, p5, areas tooling) next, sharing area tooling with b"]);
  });

  it("shows one story's fields, blocks, unblocks and record, a story with no record as todo with no priority, a finishing story's merge line, and with --json the file fields, record and events as one JSON object", () => {
    const state: StoryState = { phase: "2", rest: true, phases: ["1", "2"], costs: [{ phase: phaseName("1"), units: 2, delta: 3 }], stop: { reason: "window", at: "2026-12-05" } };
    checkout([story("a"), story("b", { after: ["a"], size: 3, status: "running", skipRetro: true })], { b: state });
    const out = cli("show", "b").lines.join("\n");
    assert.match(out, /^b: running, e\.md, p1, size 3/);
    assert.match(out, /part +The part\./);
    assert.match(out, /blocked +status running; after a \(todo\)/);
    assert.match(out, new RegExp(`set by +user, ${SEED_AT}`));
    assert.match(out, new RegExp(`created +${SEED_AT}`));
    assert.match(out, /retro +skipped/);
    assert.match(out, /phase +P2 \(rest\) of P1, P2/);
    assert.match(out, /spent +2 units in 1 phase\n/);
    assert.match(out, /stopped +window/);
    assert.match(out, /\n {2}areas {4}tooling \(epic e\.md\)\n/);
    assert.match(out, new RegExp(`\\n {2}owner {4}effort none, model none \\(${OWNER_MODEL} through \`modelOverrides\`\\)\\n`));
    assert.match(cli("show", "a").lines.join("\n"), /unblocks b/);
    assert.deepEqual(cli("show", "zz"), refused(["backlog: no story `zz`"], 2));
    cleanup();
    {
      checkout([]);
      writeFileSync(join(root, STORIES_DIR, "n.md"), storyFileText(fileOf(lone("n"))));
      const out = cli("show", "n").lines;
      assert.equal(out[0], "n: todo, lone, no priority, size 1");
      assert.match(out.at(-1)!, /record +none/);
    }
    cleanup();
    checkout([story("f", { status: "finishing" })]);
    const good = storeFor(root).dump();
    const end = { step: "verify", main: "0123456789abcdef", tip: "fedcba9876543210", at: "2026-12-01T10:00:00Z" };
    seedDump(root, { stories: { f: { ...good.stories["f"]!, life: { status: "finishing", end } } }, epics: good.epics });
    assert.match(cli("show", "f").lines.join("\n"), /^ {2}merge +verify begun 2026-12-01T10:00:00Z \(main 0123456789ab, tip fedcba987654\)$/m);
    cleanup();
    {
      checkout([story("a", { priority: null }), story("b")]);
      for (const [id, value] of [["a", 2], ["b", 3]] as const) assert.ok(storeFor(root).apply({ kind: "priority-set", subject: { kind: "story", id }, value }, "user").ok);
      const out = cli("show", "a", "--json");
      assert.equal(out.code, 0);
      const shown = JSON.parse(out.lines.join("\n")) as { file: StoryFile; record: unknown; events: unknown[] };
      assert.deepEqual(Object.keys(shown), ["file", "record", "events"]);
      assert.deepEqual(shown.file, fileOf(story("a")));
      assert.deepEqual(shown.record, storeFor(root).story(storyId("a")));
      assert.deepEqual(shown.events, [{ seq: 1, at: SEED_AT, by: "user", subject: { kind: "story", id: "a" }, command: { kind: "priority-set", subject: { kind: "story", id: "a" }, value: 2 } }]);
      assert.deepEqual(parseArgs(["show", "a", "--json"]), { command: "show", id: "a", json: true });
      assert.deepEqual(cli("show", "zz", "--json"), refused(["backlog: no story `zz`"], 2));
    }
  });

  it("stops show, next and ready on a record that does not parse, with the store's error naming the record", () => {
    checkout([story("a"), story("b")]);
    const good = storeFor(root).dump();
    seedDump(root, { stories: { ...good.stories, b: { life: { status: "running" }, priority: null, skipRetro: false, created: null, staged: {} } }, epics: good.epics });
    for (const argv of [["show", "b"], ["show", "a"], ["show", "b", "--json"], ["next"], ["next", "--count", "2"], ["ready"]]) {
      const { lines, code } = cli(...argv);
      assert.equal(code, 2, argv.join(" "));
      assert.equal(lines.length, 1, argv.join(" "));
      assert.match(lines[0]!, /^backlog: the stored story b is not valid: story b: life\.phases: /, argv.join(" "));
    }
    assert.equal(cli("graph").code, 0);
  });
});

describe("backlog: graph", () => {
  afterEach(cleanup);

  it("draws the top level by priority, each epic's stories nested, and with --mermaid a block with an edge for each after link", () => {
    checkout([story("g", { epic: "f.md" }), story("a"), story("b", { after: ["a"], status: "done" }), lone("c", { priority: 1.5 }), lone("d", { priority: null })]);
    const lines = cli("graph").lines;
    assert.deepEqual(
      lines.map((l) => l.trim().split(" ").slice(0, 2).join(" ")),
      ["epic e.md", "├─ a", "└─ b", "story c", "epic f.md", "└─ g", "story d"],
    );
    assert.match(lines[0]!, /\(p1, READY\)/);
    assert.match(lines[2]!, /done .*after a/);
    assert.deepEqual(cli("graph", "--epic", "f").lines.length, 2);
    cleanup();
    {
      checkout([story("a"), story("b", { after: ["a"] })]);
      const lines = cli("graph", "--mermaid").lines;
      assert.equal(lines[0], "```mermaid");
      assert.equal(lines.at(-1), "```");
      assert.ok(lines.includes("  s_a --> s_b"));
      assert.ok(lines.some((l) => l.includes('subgraph e0["e.md (p1)"]')));
    }
  });
});

// ── New stories and standing epics ──

describe("backlog: new", () => {
  afterEach(cleanup);

  const newPriority = replay(SCENES, "newPriority").result;

  it("writes a story in an epic, in the canonical shape", () => {
    const { out, text, record, events, before, after } = newPriority;
    assert.equal(out.code, 0);
    assert.match(out.lines[0]!, /wrote .*b\.md \(e\.md, p1\.5\)/);
    assert.equal(out.lines[1], "size hint for b (size none, effort high, areas tooling):", "then the hint for sizing it");
    assert.deepEqual(parseStoryFile(storyId("b"), text, false).file, { epic: "e.md", after: ["a"], related: [], effort: "high", size: null, defer_until: null, cloud: false, id: "b", body: "The second part.\n", done: false });
    assert.doesNotMatch(text, /status|priority/);
    assert.deepEqual(record, { life: { status: "todo" }, priority: { value: 1.5, by: "user", at: SEED_AT }, skipRetro: false, created: SEED_AT, staged: {} });
    assert.deepEqual(events, [["user", { kind: "priority-set", subject: { kind: "story", id: "b" }, value: 1.5 }]]);
    // `new` writes no Done list, and a story without one is not ready (`hasDone`) until it has one.
    assert.deepEqual([before, after], [["1. a (e.md, p1)", "then no story is ready"], ["1. a (e.md, p1)", "2. b (e.md, p1.5)"]]);
  });

  it("writes a lone story whose body is the part, with no priority and no record, and a story for an epic with no priority", () => {
    checkout([]);
    assert.equal(cli("new", "c", "--effort", "high", "--no-cloud", "--part", "The whole spec.", "--areas", "workflow,tooling").code, 0);
    const text = readFileSync(storyFile(root, "c"), "utf8");
    assert.match(text, /^---\n\{\n  "epic": null,\n  "after": \[\],/);
    assert.match(text, /"defer_until": null,\n  "cloud": false,\n  "areas": \[\n    "workflow",\n    "tooling"\n  \]\n\}/);
    assert.ok(text.endsWith("---\nThe whole spec.\n"));
    assert.equal(storeFor(root).story(storyId("c")), null);
    assert.deepEqual(storeFor(root).events(), []);
    assert.equal(cli("new", "m", "--effort", "high", "--no-cloud", "--model", "fable", "--areas", "tooling").code, 0);
    assert.match(readFileSync(storyFile(root, "m"), "utf8"), /"effort": "high",\n  "model": "fable",\n  "size": null,/);
    assert.match(cli("show", "m").lines.join("\n"), /\n {2}owner {4}effort high, model fable\n/);
    assert.equal(cli("new", "n", "--effort", "high", "--no-cloud", "--model", "opus/high", "--areas", "tooling").code, 2, "a MODEL takes no effort");
    assert.equal(cli("new", "n", "--effort", "high", "--no-cloud", "--model", "gpt5", "--areas", "tooling").code, 2, "a MODEL the registry lacks");
    assert.equal(cli("new", "t", "--effort", "high", "--no-cloud", "--model", "deep", "--areas", "tooling").code, 0, "a tier");
    assert.match(readFileSync(storyFile(root, "t"), "utf8"), /"model": "deep",/);
    cleanup();
    checkout([]);
    writeFileSync(join(root, EPICS_DIR, "n.md"), "# n\n\n**Status:** READY\n\n## Problem\n");
    assert.equal(cli("new", "b", "--effort", "high", "--no-cloud", "--epic", "n.md", "--areas", "language").code, 0);
    assert.match(cli("next", "--explain").lines.join("\n"), /epic n\.md \(no priority\): 1 open, not ready yet/);
  });

  it("sets an agent's priority as the agent's; writes the reload flag only when given and cloud as given, and sets a skipped retro in the store, never in the file", () => {
    assert.deepEqual(newPriority.agent, { code: 0, priority: { value: 2, by: "agent", at: SEED_AT } });
    checkout([]);
    assert.equal(cli("new", "r", "--effort", "high", "--no-cloud", "--reload", "--epic", "e").code, 0);
    assert.match(readFileSync(storyFile(root, "r"), "utf8"), /"defer_until": null,\n  "reload": true,\n  "cloud": false\n\}/);
    assert.equal(cli("new", "q", "--effort", "high", "--no-cloud", "--epic", "e").code, 0);
    assert.doesNotMatch(readFileSync(storyFile(root, "q"), "utf8"), /reload/);
    cleanup();
    checkout([]);
    assert.equal(cli("new", "c", "--effort", "high", "--cloud", "--epic", "e").code, 0);
    assert.match(readFileSync(storyFile(root, "c"), "utf8"), /"defer_until": null,\n  "cloud": true\n\}/);
    assert.equal(cli("new", "rc", "--effort", "high", "--reload", "--cloud", "--epic", "e").code, 0);
    assert.match(readFileSync(storyFile(root, "rc"), "utf8"), /"reload": true,\n  "cloud": true\n\}/);
    assert.equal(cli("new", "q", "--effort", "high", "--no-cloud", "--epic", "e").code, 0);
    assert.match(readFileSync(storyFile(root, "q"), "utf8"), /"defer_until": null,\n  "cloud": false\n\}/);
    cleanup();
    checkout([]);
    assert.equal(cli("new", "k", "--effort", "high", "--no-cloud", "--skip-retro", "--epic", "e").code, 0);
    assert.equal(storeFor(root).story(storyId("k"))?.skipRetro, true);
    assert.equal(cli("new", "gk", "--effort", "high", "--no-cloud", "--global", "--skip-retro", "--epic", "e").code, 0);
    assert.match(readFileSync(storyFile(root, "gk"), "utf8"), /"defer_until": null,\n  "cloud": false,\n  "global": true\n\}/);
    assert.equal(storeFor(root).story(storyId("gk"))?.skipRetro, true);
    assert.equal(cli("new", "q", "--effort", "high", "--no-cloud", "--epic", "e").code, 0);
    assert.equal(storeFor(root).story(storyId("q")), null);
    for (const id of ["k", "gk", "q"]) assert.doesNotMatch(readFileSync(storyFile(root, id), "utf8"), /skipRetro/);
    assert.deepEqual(storeFor(root).events().map((e) => e.command), [{ kind: "skip-retro-set", id: "k", on: true }, { kind: "skip-retro-set", id: "gk", on: true }]);
  });

  it("writes a story into a REFINING epic, saying so, and the epic's block keeps the story from being ready until the epic is READY", () => {
    checkout([]);
    const out = cli("new", "b", "--effort", "high", "--no-cloud", "--epic", "r");
    assert.equal(out.code, 0);
    assert.match(out.lines[0]!, /wrote .*b\.md \(r\.md, no priority\)/);
    assert.equal(out.lines[1], "epic r.md is REFINING: b is not ready (`epic refining`) until its open decisions are answered");
    assert.equal(fileAt("b").epic, "r.md");
    // With a priority and a Done list, the epic's keyword is the story's one block.
    assert.ok(storeFor(root).apply({ kind: "priority-set", subject: { kind: "story", id: storyId("b") }, value: 1 }, "user").ok);
    writeFileSync(storyFile(root, "b"), readFileSync(storyFile(root, "b"), "utf8") + "## Definition of Done\n\n- It is built.\n");
    assert.ok(cli("show", "b").lines.includes("  blocked  epic refining"));
    assert.deepEqual(cli("ready", "--epic", "r").lines, ["no story of r.md is ready"]);
    assert.match(cli("next").lines[0]!, /^no story is ready/);
    const epic = join(root, EPICS_DIR, "r.md");
    writeFileSync(epic, readFileSync(epic, "utf8").replace("**Status:** REFINING", "**Status:** READY"));
    assert.deepEqual(cli("ready", "--epic", "r").lines.map((l) => l.split(/\s+/)[0]), ["b"]);
  });

  it("refuses a taken or bad id, an epic with no Status keyword, and an unknown after", () => {
    checkout([story("a")]);
    assert.match(cli("new", "a", "--effort", "high", "--no-cloud").lines[0]!, /story `a` exists/);
    assert.match(cli("new", "Bad", "--effort", "high", "--no-cloud").lines[0]!, /not a story id/);
    assert.match(cli("new", "b", "--effort", "high", "--no-cloud", "--epic", "zz").lines[0]!, /no epic `zz\.md`/);
    writeFileSync(join(root, EPICS_DIR, "x.md"), "# x\n\n**Areas:** `tooling`\n\n## Problem\n");
    assert.match(cli("new", "b", "--effort", "high", "--no-cloud", "--epic", "x").lines[0]!, /epic `x\.md` has no \*\*Status:\*\* keyword/);
    assert.match(cli("new", "b", "--effort", "high", "--no-cloud", "--after", "x", "--epic", "e").lines[0]!, /names no story: x/);
    assert.match(cli("new", "b", "--effort", "high", "--no-cloud").lines[0]!, /story `b` needs `--areas` \(areas: language, engine, learner, workflow, tooling\)/);
    writeFileSync(join(root, EPICS_DIR, "n.md"), "# n\n\n**Status:** READY\n\n## Problem\n");
    assert.match(cli("new", "b", "--effort", "high", "--no-cloud", "--epic", "n").lines[0]!, /needs `--areas`: epic `n\.md` has no \*\*Areas:\*\* line/);
    assert.equal(existsSync(storyFile(root, "b")), false);
  });
});

const STANDING_EPIC = [
  "# s.md",
  "",
  "**Status:** READY",
  "**Standing:** stories 5",
  "",
  "## Kinds",
  "",
  "| Kind | Tier | Rules |",
  "|------|------|-------|",
  "| `move` | auto | moves only |",
  "| `algorithm` | review | same output |",
  "",
  "## Turned down",
  "<a id=\"turned-down\"></a>",
  "",
  "None yet.",
  "",
  "## Refill",
  "",
  "### Phases",
  "",
].join("\n");


/** The checkout of `checkout(stories, states)` with standing epic `s.md` (p4) and a ledger page with opportunity `slow-scan`. */
function standingCheckout(stories: Story[], states: Record<string, StoryState> = {}): string {
  checkout(stories, states);
  writeFileSync(join(root, EPICS_DIR, "s.md"), STANDING_EPIC);
  seedPriority(root, { kind: "epic", id: epicFile("s.md") }, 4, "user");
  mkdirSync(join(root, LEDGER_REL, ".."), { recursive: true });
  writeFileSync(join(root, LEDGER_REL), LEDGER);
  return root;
}

const epicText = () => readFileSync(join(root, EPICS_DIR, "s.md"), "utf8");
const ledgerText = () => readFileSync(join(root, LEDGER_REL), "utf8");

describe("backlog: standing epics", () => {
  afterEach(cleanup);

  it("passes over a standing epic with nothing ready, names no refill, and lists one with no priority under --explain when no story is open", () => {
    standingCheckout([]);
    rmSync(join(root, EPICS_DIR, "e.md"));
    assert.deepEqual(cli("next").lines, ["no story is open"]);
    const explained = cli("next", "--explain").lines;
    assert.deepEqual(explained, ["epic s.md (p4, standing): passed over, standing, nothing ready", "no story is ready"]);
    cleanup();
    {
      standingCheckout([]);
      rmSync(join(root, EPICS_DIR, "e.md"));
      seedPriority(root, { kind: "epic", id: epicFile("s.md") }, null, "user");
      assert.deepEqual(cli("next").lines, ["no story is open"]);
      const explained = cli("next", "--explain");
      assert.equal(explained.code, 0);
      assert.equal(explained.lines[0], "no story is open");
      assert.match(explained.lines.join("\n"), /epic s\.md \(no priority, standing\)/);
    }
  });

  it("runs a written refill story by its priority, ends --count at it, and starts a story beside it", () => {
    const refill = lone("s-refill-2026-12-05", { priority: 0.5, kind: "refill", standing: "s.md" });
    standingCheckout([refill, lone("l", { priority: 2 })]);
    rmSync(join(root, EPICS_DIR, "e.md"));
    assert.deepEqual(cli("next").lines, ["s-refill-2026-12-05 (lone, p0.5)"]);
    assert.deepEqual(cli("next", "--count", "3").lines, ["1. s-refill-2026-12-05 (lone, p0.5)", "the list ends at the refill"]);
    assert.deepEqual(cli("next", "--slots", "--parallel", "2", "--count", "3").lines, [
      "parallel 2 (--parallel)",
      "slot 1: s-refill-2026-12-05 (lone, p0.5, areas tooling) next",
      "slot 2: l (lone, p2, areas tooling) next, sharing area tooling with s-refill-2026-12-05",
    ]);
  });

  /** A checkout with `stories`, standing epic `follow-ups.md` naming {@link SOURCE}, and the Source's text `items`. */
  function followUpsCheckout(stories: Story[], items: string): void {
    checkout(stories);
    writeFileSync(join(root, EPICS_DIR, "follow-ups.md"), FOLLOW_UPS_EPIC);
    writeFileSync(join(root, SOURCE), items);
  }
  const UNTAGGED = "# Follow-ups\n\n## Items\n\n- 2026-12-03 (user): fix the dead link in `y.md`.\n";
  const urgentRefill = (priority: number | null) => lone("follow-ups-urgent-refill-2026-12-05", { priority, kind: "refill", standing: "follow-ups.md", scope: "urgent" });

  it("writes an urgent refill beside an open full one and commits it, then refuses a second while it is open", () => {
    const { out, scope, committed, again } = replay(SCENES, "urgentRefill").result;
    assert.deepEqual([out, scope, committed], [{ lines: ["wrote follow-ups-urgent-refill-2026-12-09 for follow-ups.md (no priority)"], errors: [], code: 0 }, "urgent", "refill follow-ups-urgent-refill-2026-12-09: written for follow-ups.md"]);
    assert.deepEqual(again, refused(["backlog: open refill follow-ups-urgent-refill-2026-12-09"], 1));
  });

  it("refuses --urgent with exit 2 on a standing epic with no Source line, and with exit 1 when no item is tagged or an urgent refill is open", () => {
    standingCheckout([]);
    assert.deepEqual(cli("refill", "s", "--urgent"), refused(["backlog: s.md has no **Source:** line, so it has no urgent items to refill"], 2));
    cleanup();
    followUpsCheckout([], UNTAGGED);
    assert.deepEqual(cli("refill", "follow-ups", "--urgent"), refused(["backlog: no urgent items"], 1));
    cleanup();
    followUpsCheckout([urgentRefill(null)], URGENT_ITEMS);
    assert.deepEqual(cli("refill", "follow-ups", "--urgent"), refused(["backlog: open refill follow-ups-urgent-refill-2026-12-05"], 1));
  });

  it("ends plain next and --explain with the urgent count and the command, or the urgent refill that waits for a priority, keeping the pick; adds nothing to --count, with no tagged item, or once the urgent refill has a priority", () => {
    followUpsCheckout([lone("l", { priority: 2 })], UNTAGGED);
    const plain = cli("next").lines;
    const explained = cli("next", "--explain").lines;
    writeFileSync(join(root, SOURCE), URGENT_ITEMS);
    const days = Math.round((Date.parse(loadBacklog(root, new Date()).today) - Date.parse("2026-12-02")) / 86_400_000);
    const line = `follow-ups.md: 1 urgent, oldest ${days} days; npm run backlog -- refill follow-ups.md --urgent`;
    assert.deepEqual([cli("next").lines, cli("next", "--explain").lines, cli("next", "--count", "1").lines], [[...plain, line], [...explained, line], ["1. l (lone, p2)"]]);
    cleanup();
    followUpsCheckout([lone("l", { priority: 2 }), urgentRefill(null)], URGENT_ITEMS);
    assert.equal(cli("next").lines.at(-1), `follow-ups.md: 1 urgent, oldest ${days} days; urgent refill follow-ups-urgent-refill-2026-12-05 waits for a priority`);
    cleanup();
    followUpsCheckout([urgentRefill(1)], URGENT_ITEMS);
    assert.deepEqual(cli("next").lines, ["follow-ups-urgent-refill-2026-12-05 (lone, p1)"]);
  });

  it("writes a story's kind, audit label and opportunity, and refuses a kind the epic lacks, auto for a review kind, and a bad key", () => {
    standingCheckout([]);
    assert.equal(cli("new", "m", "--effort", "high", "--no-cloud", "--epic", "s", "--kind", "move", "--audit", "auto", "--opportunity", "slow-scan", "--areas", "tooling").code, 0);
    const s = fileAt("m");
    assert.deepEqual([s.kind, s.audit, s.opportunity, storeFor(root).story(storyId("m"))], ["move", "auto", "slow-scan", null]);
    assert.match(readFileSync(storyFile(root, "m"), "utf8"), /"defer_until": null,\n  "cloud": false,\n  "areas": \[\n    "tooling"\n  \],\n  "kind": "move",\n  "audit": "auto",\n  "opportunity": "slow-scan"\n\}\n---/);
    cleanup();
    standingCheckout([]);
    assert.match(cli("new", "m", "--effort", "high", "--no-cloud", "--epic", "s", "--kind", "zz").lines[0]!, /has no kind `zz` \(kinds: move, algorithm\)/);
    assert.match(cli("new", "m", "--effort", "high", "--no-cloud", "--epic", "s", "--kind", "algorithm", "--audit", "auto").lines[0]!, /`algorithm` is `review`/);
    assert.match(cli("new", "m", "--effort", "high", "--no-cloud", "--epic", "s", "--audit", "auto").lines[0]!, /needs a kind whose tier is `auto`/);
    assert.match(cli("new", "m", "--effort", "high", "--no-cloud", "--opportunity", "Bad Key", "--areas", "tooling").lines[0]!, /ledger cause key/);
    assert.equal(existsSync(storyFile(root, "m")), false);
  });
});

// ── Turning down, closing and pruning ──

describe("backlog: turn-down", () => {
  afterEach(cleanup);

  const standing = (id: string, spec: StorySpec = {}) => story(id, { epic: "s.md", priority: null, kind: "move", audit: "auto", ...spec });


  it("deletes a story not started and its record, records it, and dismisses its opportunity", () => {
    standingCheckout([standing("t", { opportunity: "slow-scan" }), standing("u")], { t: { stop: { reason: "window", at: "2026-12-05T00:00:00Z" } } });
    assert.ok(storeFor(root).story(storyId("t")));
    const { lines, code } = agentCli("turn-down", "t", "not worth it");
    assert.equal(code, 0, lines.join("\n"));
    assert.equal(existsSync(storyFile(root, "t")), false);
    assert.equal(storeFor(root).story(storyId("t")), null);
    assert.deepEqual(storeFor(root).events().map((e) => [e.by, e.command]), [["agent", { kind: "removed", subject: { kind: "story", id: "t" } }]]);
    const text = epicText();
    assert.match(text, /## Turned down\n<a id="turned-down"><\/a>\n\n- \d{4}-\d\d-\d\d, `t`, `move`: not worth it\n\n## Refill/);
    assert.doesNotMatch(text, /None yet/);
    assert.match(ledgerText(), /- \*\*Status:\*\* dismissed/);
    assert.ok(lines.some((l) => l === "set opportunity slow-scan to dismissed"));
    assert.equal(cli("turn-down", "u", "also no").code, 0);
    assert.match(epicText(), /`t`, `move`: not worth it\n- \S+, `u`, `move`: also no\n\n## Refill/);
  });

  it("refuses a story started, one named in after, a lone story, an unknown id, an epic with no Turned down section and an opportunity the ledger lacks, and writes nothing", () => {
    const stories = [standing("p", { status: "planned" }), standing("r", { status: "running" }), standing("g", { status: "finishing" }), standing("d", { status: "done" })];
    standingCheckout([...stories, standing("a"), standing("b", { after: ["a"] }), standing("c", { after: ["a"] }), lone("l")]);
    const before = [epicText(), ledgerText()];
    for (const [id, status] of [["p", "planned"], ["r", "running"], ["g", "finishing"]] as const)
      assert.deepEqual(cli("turn-down", id, "no"), refused([`backlog: story \`${id}\` is ${status}: only a story that has not started is turned down; one under way is turned down through \`npm run backlog -- abort ${id} "<reason>" --turn-down\``], 2));
    assert.match(cli("turn-down", "d", "no").lines[0]!, /is done: .*takes `--reverted`/);
    assert.deepEqual(cli("turn-down", "a", "no").lines, ["backlog: story `a` is named in `after` by b, c"]);
    assert.match(cli("turn-down", "l", "no").lines[0]!, /is a lone story/);
    assert.match(cli("turn-down", "zz", "no").lines[0]!, /no story `zz`/);
    for (const id of ["p", "r", "g", "d", "a", "l"]) assert.ok(existsSync(storyFile(root, id)) && storeFor(root).story(storyId(id)), id);
    assert.deepEqual([epicText(), ledgerText()], before);
    assert.deepEqual(storeFor(root).events(), []);
    cleanup();
    {
      standingCheckout([story("a"), standing("o", { opportunity: "no-such-key" })]);
      assert.match(cli("turn-down", "a", "no").lines[0]!, /epic `e\.md` has no `## Turned down` section/);
      const before = epicText();
      assert.match(cli("turn-down", "o", "no").lines[0]!, /no opportunity no-such-key/);
      assert.equal(epicText(), before);
      assert.ok(existsSync(storyFile(root, "a")) && existsSync(storyFile(root, "o")));
    }
  });

  it("with --reverted, keeps a done auto story, records it and sets its kind's tier to review, and refuses a story not done, one labelled review, and one with no kind", () => {
    standingCheckout([standing("d", { status: "done", opportunity: "slow-scan" })]);
    const { lines, code } = cli("turn-down", "d", "broke the build", "--reverted");
    assert.equal(code, 0, lines.join("\n"));
    assert.ok(existsSync(storyFile(root, "d")));
    const text = epicText();
    assert.match(text, /- \S+, `d`, `move`, reverted: broke the build\n/);
    assert.match(text, /\| `move` \| review \| moves only \|/);
    assert.match(text, /\| `algorithm` \| review \| same output \|/);
    assert.match(ledgerText(), /- \*\*Status:\*\* dismissed/);
    cleanup();
    standingCheckout([standing("t"), standing("v", { status: "done", audit: "review" }), standing("k", { status: "done", kind: undefined })]);
    const before = epicText();
    assert.match(cli("turn-down", "t", "no", "--reverted").lines[0]!, /is todo, `auto`: `--reverted` records a done `auto` story/);
    assert.match(cli("turn-down", "v", "no", "--reverted").lines[0]!, /is done, `review`: `--reverted`/);
    assert.match(cli("turn-down", "k", "no", "--reverted").lines[0]!, /names no kind/);
    assert.equal(epicText(), before);
  });

  it("deletes a refill not started, with its record, and writes no Turned down line, a plain story still getting its line; refuses a refill that has started, by its status or its takenUp", () => {
    standingCheckout([standing("rf", { kind: "refill", priority: 0 }), standing("m")]);
    const before = epicText();
    assert.deepEqual(cli("turn-down", "rf", "not needed"), { lines: ["deleted refill rf"], errors: [], code: 0 });
    assert.equal(existsSync(storyFile(root, "rf")), false);
    assert.equal(storeFor(root).story(storyId("rf")), null);
    assert.deepEqual(storeFor(root).events().map((e) => [e.by, e.command]), [["user", { kind: "removed", subject: { kind: "story", id: "rf" } }]]);
    assert.equal(epicText(), before);
    assert.equal(cli("turn-down", "m", "no").code, 0);
    assert.match(epicText(), /- \S+, `m`, `move`: no\n\n## Refill/);
    assert.doesNotMatch(epicText(), /`rf`/);
    cleanup();
    {
      standingCheckout([standing("rr", { kind: "refill", status: "running" }), standing("rt", { kind: "refill" })], { rt: { takenUp: "2026-12-01T00:00:00Z" } });
      const before = epicText();
      for (const id of ["rr", "rt"]) {
        assert.deepEqual(cli("turn-down", id, "no"), refused([`backlog: refill ${id} has started`], 2));
        assert.ok(existsSync(storyFile(root, id)) && storeFor(root).story(storyId(id)), id);
      }
      assert.equal(epicText(), before);
    }
  });

  it("refuses a story in the cloud with the store's ownership line, a refill and --reverted too, and writes nothing", () => {
    standingCheckout([standing("a"), standing("rf", { kind: "refill" }), standing("d", { status: "done" })]);
    for (const id of ["a", "rf", "d"]) seedCloud(root, id);
    const before = [epicText(), ledgerText()];
    assert.deepEqual(cli("turn-down", "a", "no"), refused([`backlog: story a: removed refused: ${CLOUD_OWNED}`], 2));
    assert.deepEqual(cli("turn-down", "rf", "no"), refused([`backlog: story rf: removed refused: ${CLOUD_OWNED}`], 2));
    assert.deepEqual(cli("turn-down", "d", "no", "--reverted"), refused([`backlog: story d: turn-down --reverted refused: ${CLOUD_OWNED}`], 2));
    for (const id of ["a", "rf", "d"]) assert.ok(existsSync(storyFile(root, id)) && storeFor(root).story(storyId(id)), id);
    assert.deepEqual([epicText(), ledgerText()], before);
    assert.deepEqual(storeFor(root).events(), []);
  });
});

describe("backlog: close-epic", () => {
  afterEach(cleanup);

  it("deletes a finished epic's file and its record, and refuses one with a story not done", () => {
    checkout([story("a", { status: "done" }), story("g", { epic: "f.md" })]);
    assert.match(cli("close-epic", "f").lines[0]!, /epic `f\.md` is not finished/);
    assert.ok(storeFor(root).epic(epicFile("f.md")));
    const { lines, code } = cli("close-epic", "e");
    assert.equal(code, 0, lines.join("\n"));
    assert.equal(existsSync(join(root, EPICS_DIR, "e.md")), false);
    assert.equal(storeFor(root).epic(epicFile("e.md")), null);
    assert.deepEqual(storeFor(root).events().map((e) => [e.by, e.command]), [["user", { kind: "removed", subject: { kind: "epic", id: "e.md" } }]]);
  });
});

describe("backlog: follow-ups-prune", () => {
  afterEach(cleanup);

  const SOURCE_LINES = [
    "# Follow-ups",
    "",
    "How to add one:",
    "",
    "- 2026-12-01 (`x.md` P1): fix the dead link in `y.md`",
    "",
    "## Items",
    "",
    "- 2026-12-05 (`a.md` P1): fix the dead link in `y.md`",
    "- 2026-12-05 (`a.md` P2): rename `z` in `w.ts`",
    "- 2026-12-06 (retro of `b.md`): a long item",
    "  continued here",
    "- 2026-12-07 (user): quoted only outside a list",
    "",
  ];

  /** A checkout with standing epic `follow-ups.md` naming {@link SOURCE}, the source file, a done story and a todo one quoting items. */
  function pruneCheckout(): string {
    checkout(pruneStories());
    writeFileSync(join(root, EPICS_DIR, "follow-ups.md"), FOLLOW_UPS_EPIC);
    writeFileSync(join(root, SOURCE), SOURCE_LINES.join("\n"));
    return root;
  }

  const sourceText = () => readFileSync(join(root, SOURCE), "utf8");

  it("lists the items a story quotes in an Items list and writes nothing without --write, removes them with --write, keeping every other line byte for byte, and says so and exits 0 when the epic is missing or names no Source file", () => {
    pruneCheckout();
    const out = cli("follow-ups-prune");
    assert.equal(out.code, 0);
    assert.deepEqual(out.lines, ["2026-12-05 (`a.md` P1): quoted by d", "2026-12-06 (retro of `b.md`): quoted by t", `2 item(s) of ${SOURCE} a story already quotes`]);
    assert.equal(sourceText(), SOURCE_LINES.join("\n"));
    cleanup();
    {
      pruneCheckout();
      const out = cli("follow-ups-prune", "--write");
      assert.equal(out.code, 0);
      assert.equal(out.lines.at(-1), "removed 2");
      const kept = SOURCE_LINES.filter((_, i) => ![8, 10, 11].includes(i));
      assert.equal(sourceText(), kept.join("\n"));
      assert.match(sourceText(), /rename `z` in `w\.ts`/, "an item no story quotes stays");
      assert.match(sourceText(), /quoted only outside a list/, "an item quoted outside an Items list stays");
      assert.deepEqual(cli("follow-ups-prune", "--write").lines, [`0 item(s) of ${SOURCE} a story already quotes`, "removed 0"]);
    }
    cleanup();
    checkout([]);
    assert.deepEqual(cli("follow-ups-prune"), { lines: ["no standing epic `follow-ups.md` that is `READY`"], errors: [], code: 0 });
    writeFileSync(join(root, EPICS_DIR, "follow-ups.md"), "# Follow-ups\n\n**Status:** READY\n**Standing:** stories 40\n\n## Problem\n");
    assert.deepEqual(cli("follow-ups-prune"), { lines: ["epic `follow-ups.md` has no **Source:** line"], errors: [], code: 0 });
  });

  it("with --clusters, lists each source file three items name, with its shared names and items, and writes nothing", () => {
    pruneCheckout();
    const item = (n: number) => `- 2026-12-0${n} (\`c.md\` P${n}): extend \`spliceReply\` in \`src/interpret/read-reply.ts:${n}\``;
    const lines = [...SOURCE_LINES.slice(0, -1), item(1), item(2), item(3), ""];
    writeFileSync(join(root, SOURCE), lines.join("\n"));
    assert.deepEqual(cli("follow-ups-prune", "--clusters"), {
      lines: [
        "src/interpret/read-reply.ts: 3 items; shared: `spliceReply`",
        "  item 5, 2026-12-01 (`c.md` P1)",
        "  item 6, 2026-12-02 (`c.md` P2)",
        "  item 7, 2026-12-03 (`c.md` P3)",
        `1 source file(s) named by 3 or more items of ${SOURCE} and the stories not done`,
      ],
      errors: [],
      code: 0,
    });
    assert.equal(sourceText(), lines.join("\n"));
  });

  it("with --stale, lists items naming only deleted paths with the deleting commit, and repeats, and writes nothing", () => {
    const { out, calls, source, deleted } = replay(SCENES, "stale").result;
    assert.equal(out.code, 0);
    assert.deepEqual(calls, ["scripts/brief.ts", "docs/x.md", "scripts/brief.ts"].map((path) => `log --diff-filter=D -1 --format=%h -- ${path}`));
    assert.deepEqual(out.lines, [
      `item 1, 2026-12-01 (\`a.md\` P1): likely obsolete, scripts/brief.ts deleted in ${deleted}`,
      "item 5, 2026-12-04 (`d.md` P1): repeat of item 3",
      "item 6, 2026-12-05 (`e.md` P1): repeat of item 4",
      `3 item(s) of ${SOURCE} likely stale`,
    ]);
    assert.equal(source, STALE_ITEMS.join("\n"));
  });
});

// ── The store's records: migrate, priority, resume, forget, skip-retro ──

describe("backlog: migrate", () => {
  it("moves the epics into the one folder in a commit of their own, then the files into a store with `--write`, in one commit, the four views reading the same", () => {
    const { result: r, root: at } = replay(SCENES, "migrateWrite");
    assert.equal(r.out.code, 0, r.out.lines.join("\n"));
    assert.deepEqual(r.out.lines.slice(-3), [
      `made the store at ${join(at, ".git", "backlog", "store.db")}: 3 stories, 3 epics`,
      `cut the moved values from 3 story file(s) and 3 epic(s) and deleted 1 state file(s), in commit ${r.head.slice(0, 12)}`,
      "`next --explain`, `next --count 10`, `refine`, `the runner's --status` read the same before and after",
    ]);
    assert.match(r.out.lines[0]!, /^moved 3 epic\(s\) into the one epic folder in commit [0-9a-f]{12}$/);
    assert.deepEqual(r.writes, ["add", "commit", "add", "commit"]);
    assert.equal(r.database, true);
    assert.deepEqual(r.c, { status: "planned", phases: ["1", "2"], phase: "1" });
    assert.deepEqual(r.values, [2, true, 2]);
    assert.deepEqual(r.legacy, []);
    assert.equal(r.state, false);
    // The commands read the store the move left for the checkout.
    assert.deepEqual(r.next, { lines: ["when c ends: a (e.md, p2)"], errors: [], code: 0 });
    assert.equal(r.again, 0);
  });

  it("reports a checkout that is no git repository, every priority undated, and exits 0, and exits 2 on `--write` in a folder that is no git checkout, writing nothing", () => {
    const { out, calls } = replay(SCENES, "migrateDry").result;
    assert.deepEqual(calls, ["rev-parse --git-common-dir", "rev-parse --is-inside-work-tree"]);
    assert.deepEqual(out, {
      lines: [
        "stories: 3 (todo 2, planned 1)",
        "stories in docs/backlog/stories/: 3",
        "state files read: 1",
        "story priorities: 2 (user 2); stories with none: 1",
        "epic priorities: 3 (user 3)",
        "undated priorities, given the time of this run: 5 (story a, story c, epic e.md, epic f.md, epic r.md)",
        "stories with skipRetro: 1",
        "epics: 3 (with a priority 3; without 0, which get no record)",
        "created, stories: filled 0, missing 3",
        "created, epics with a priority: filled 0, missing 3",
        "records: 3 stories, 3 epics",
        "could not carry over: 0",
        "backlog problems, not counted above: 0",
        "migrate --write would refuse on: 0 cloud record(s), 0 origin/run/* branch(es)",
        "dry run: no database was written and no file changed",
      ],
      errors: [],
      code: 0,
    });
    const bare = mkdtempSync(join(tmpdir(), "backlog-cli-"));
    try {
      const { lines, code } = run(["migrate", "--write"], bare, {}, NO_GIT);
      assert.equal(code, 2);
      assert.equal(lines.length, 1);
      assert.match(lines[0]!, /^backlog: .* is not a checkout: it has no \.git$/);
      assert.deepEqual(readdirSync(bare), []);
    } finally {
      rmSync(bare, { recursive: true, force: true });
    }
  });
});

/** Every event of the checkout's store as its writer and its command. */
const written = () => storeFor(root).events().map((e) => [e.by, e.command]);

describe("backlog: priority", () => {
  it("sets a story's and an epic's priority, and takes one away, one event each, naming the writer from the environment or as `--by` says; refuses an epic's from an agent or the auditor, `--by user` and `--by ui` in a Claude Code session, a story or an epic with no file, and a writer that is none, writing nothing", () => {
    const { set, writers, epicRefused, agentRefused, noFile } = replay(SCENES, "priority").result;
    assert.deepEqual(set, [
      { lines: ["set story a to p2.5, by user"], errors: [], code: 0 },
      { value: 2.5, by: "user", at: SEED_AT },
      { lines: ["set epic f.md to no priority, by user"], errors: [], code: 0 },
      null,
      { lines: ["set story a to no priority, by user"], errors: [], code: 0 },
      null,
      [
        ["user", { kind: "priority-set", subject: { kind: "story", id: "a" }, value: 2.5 }],
        ["user", { kind: "priority-set", subject: { kind: "epic", id: "f.md" }, value: null }],
        ["user", { kind: "priority-set", subject: { kind: "story", id: "a" }, value: null }],
      ],
    ]);
    assert.deepEqual(writers, [
      [0, "user"],
      [{ lines: ["set story a to p3, by agent"], errors: [], code: 0 }, "agent"],
      [0, "ui"],
      [0, "agent"],
      [0, "auditor"],
      5,
    ]);
    const epicRefusal = (who: string, value: string) =>
      refused([`backlog: epic e.md: priority-set refused: ${who} may not set an epic's priority, only the user may: ask them to run \`npm run backlog -- priority e.md ${value}\` in their own terminal, or to set it in the runner UI`], 2);
    assert.deepEqual(epicRefused, { refused: [epicRefusal("agent", "7"), epicRefusal("agent", "none"), epicRefusal("auditor", "7")], written: [], kept: true });
    const refusal = (who: string) => refused([`backlog: \`--by ${who}\` is refused in a Claude Code session (\`CLAUDECODE\` is set): an agent sets a priority as \`agent\``], 2);
    assert.deepEqual(agentRefused, { asAgent: [refusal("user"), refusal("user"), refusal("ui"), refusal("ui")], written: [], value: 1 });
    assert.deepEqual(noFile.story, refused(["backlog: no story `zz`"], 2));
    assert.deepEqual([noFile.dotted.code, noFile.dotted.lines[0]], [2, "backlog: not a story id: `../a`"]);
    assert.deepEqual(noFile.epic, refused(["backlog: no epic `zz.md` in an epic folder"], 2));
    assert.equal(noFile.nobody.code, 2);
    assert.match(noFile.nobody.lines.join("\n"), /^backlog: --by .*nobody/);
    assert.deepEqual([noFile.written, noFile.records], [[], [null, null]]);
  });

  it("stages the priority of a story `main` does not have on the story whose run branch wrote it, and makes no commit", () => {
    const r = replay(SCENES, "staged").result;
    assert.equal(r.newC, 0);
    assert.deepEqual(r.stagedC, { lines: ["staged story c's p2 on a, by agent: it is set when a is done"], errors: [], code: 0 });
    assert.deepEqual(r.records, { c: null, staged: { c: { value: 2, by: "agent", at: SEED_AT } } }, "a story main does not have gets no record");
    // A story `main` has is set on its own record, from a run branch too.
    assert.deepEqual(r.setA, { lines: ["set story a to p3, by agent"], errors: [], code: 0 });
    assert.deepEqual(r.newD, ["staged its priority on a, to be set when a is done", "size hint for d (size none, effort high, areas tooling):", "done stories of epic e.md: none", "done stories with the same areas and effort: none"]);
    assert.deepEqual(r.events, [
      ["agent", { kind: "priority-staged", id: "a", story: "c", value: 2 }],
      ["agent", { kind: "priority-set", subject: { kind: "story", id: "a" }, value: 3 }],
      ["user", { kind: "priority-staged", id: "a", story: "d", value: 4 }],
    ]);
    // Off a run branch no story holds the file, so the priority is the story's own.
    assert.deepEqual(r.onMain, { lines: ["set story c to p5, by user"], errors: [], code: 0 });
    const asked = (id: string) => [`cat-file -e main:${STORIES_DIR}/${id}.md`, ...(id === "a" ? [] : ["branch --show-current"])];
    assert.deepEqual(r.calls, [...asked("c"), ...asked("a"), ...asked("d"), ...asked("c")], "it reads git and commits nothing");
    assert.deepEqual(r.c, { value: 5, by: "user", at: SEED_AT });
  });
});

describe("backlog: resume", () => {
  afterEach(cleanup);

  it("clears a stopped story's stop in the store, and refuses a story with no stop or no file, writing nothing", () => {
    checkout([story("a", { status: "running" }), story("b", { status: "running" })], {
      a: { ...STARTED, stop: { reason: "the verify failed", at: "2026-12-11T10:00:00.000Z" } },
      b: { ...STARTED },
    });
    assert.deepEqual(cli("resume", "b"), refused(["backlog: story `b` is not stopped"], 2));
    assert.deepEqual(cli("resume", "zz"), refused(["backlog: no story `zz`"], 2));
    assert.deepEqual(written(), []);
    assert.deepEqual(cli("resume", "a"), { lines: ["story a's stop is cleared, by user (was: the verify failed); the runner takes it up at its next pick, or at its next launch"], errors: [], code: 0 });
    assert.equal(stateOf(root, storyId("a")).stop, undefined);
    assert.deepEqual(written(), [["user", { kind: "stop-cleared", id: "a" }]]);
  });
});

describe("backlog: forget", () => {
  afterEach(cleanup);

  it("removes a record whose file is gone, and refuses one with a file, no record, or a run under way, writing nothing", () => {
    checkout([story("gone"), story("kept"), story("busy", { status: "running" })]);
    for (const id of ["gone", "busy"]) rmSync(storyFile(root, id));
    assert.deepEqual(cli("forget", "kept"), refused([`backlog: story \`kept\` has its file in ${STORIES_DIR}/: \`forget\` is only for a record whose file is gone`], 2));
    assert.deepEqual(cli("forget", "zz"), refused(["backlog: the store holds no record of `zz`"], 2));
    assert.deepEqual(cli("forget", "busy"), refused(["backlog: story `busy` is running in the store: settle its run first (`npm run backlog -- doctor`)"], 2));
    assert.deepEqual(written(), []);
    assert.deepEqual(agentCli("forget", "gone"), { lines: ["story gone's todo record is removed from the store, by agent"], errors: [], code: 0 });
    assert.equal(storeFor(root).story(storyId("gone")), null);
    assert.deepEqual(written(), [["agent", { kind: "removed", subject: { kind: "story", id: "gone" } }]]);
  });
});

describe("backlog: skip-retro", () => {
  afterEach(cleanup);

  it("refuses a story whose retro has run, and one with no file, writing nothing; sets and clears a story's skipped retro in the store, one event each, as whoever runs it", () => {
    checkout([story("a", { status: "running" }), story("b", { status: "running" })], {
      a: { ...STARTED, spent: [{ step: phaseStep(phaseName("1")), points: 1 }, { step: "retro", points: 0.5 }] },
      b: { ...STARTED, spent: [{ step: phaseStep(phaseName("1")), points: 1 }] },
    });
    for (const word of ["on", "off"]) {
      assert.deepEqual(cli("skip-retro", "a", word), refused(["backlog: story `a`'s retro has run, so `skip-retro` no longer changes it"], 2));
    }
    assert.deepEqual(cli("skip-retro", "zz", "on"), refused(["backlog: no story `zz`"], 2));
    assert.deepEqual(written(), []);
    assert.equal(cli("skip-retro", "b", "on").code, 0, "a step that is not the retro refuses nothing");
    assert.equal(storeFor(root).story(storyId("b"))?.skipRetro, true);
    cleanup();
    checkout([story("a")]);
    assert.deepEqual(cli("skip-retro", "a", "on"), { lines: ["story a skips its retro and optimize, by user"], errors: [], code: 0 });
    assert.equal(storeFor(root).story(storyId("a"))?.skipRetro, true);
    assert.deepEqual(agentCli("skip-retro", "a", "off"), { lines: ["story a runs its retro and optimize, by agent"], errors: [], code: 0 });
    assert.equal(storeFor(root).story(storyId("a"))?.skipRetro, false);
    assert.deepEqual(written(), [["user", { kind: "skip-retro-set", id: "a", on: true }], ["agent", { kind: "skip-retro-set", id: "a", on: false }]]);
    assert.doesNotMatch(readFileSync(storyFile(root, "a"), "utf8"), /skipRetro/);
  });
});

// ── Decisions: decide and review ──

describe("backlog: decide", () => {
  it("refuses `--by user` in a Claude Code session, and a target with no park; commits the answer, records it, and adds nothing when run again", () => {
    const r = replay(SCENES, "decide").result;
    assert.deepEqual(r.refusals, {
      asUser: refused(["backlog: `--by user` is refused in a Claude Code session (`CLAUDECODE` is set): an agent answers as `agent`"], 2),
      epic: refused(["backlog: epic `e.md` is not parked and has no Open decisions section"], 2),
      unknown: refused(["backlog: no story `zz`"], 2),
      answers: 0,
      calls: [],
    });
    assert.deepEqual(r.accepted, { lines: ["answered decision 1 of story a, by user", `  committed ${r.head.slice(0, 12)}`], errors: [], code: 0 });
    const story = `${STORIES_DIR}/a.md`;
    assert.deepEqual(r.acceptCalls, [`ls-files -s -z -- ${story}`, `add --all -- ${story}`, `commit --only --quiet -m a: user decision 1 -- ${story}`, "rev-parse HEAD"]);
    assert.match(r.text, /\n {3}\*\*Recommendation \(high\):\*\* A\.\n\n {3}\*\*User decision \(2026-12-09\):\*\* A\.\n/);
    assert.deepEqual(r.again, { lines: ["story a: nothing to record", "  decision 1 answered already", "  no commit: the file holds the answers"], errors: [], code: 0 });
    assert.equal(r.answered, 1);
    assert.deepEqual(r.past, refused(["backlog: story `a`'s park has decisions 1 to 2, not 3"], 2));
    assert.deepEqual(r.noRecommendation, refused(["backlog: decision 2 has no recommendation to accept"], 2));
    assert.equal(r.last.code, 0, r.last.lines.join("\n"));
    assert.equal(r.last.lines.at(-1), "  the park is lifted");
  });

  it("`show` prints the story's park and its epic's, each decision with its recommendation, confidence and answer", () => {
    const { plainly, shown } = replay(SCENES, "decide").result;
    assert.equal(plainly, 0);
    assert.equal(shown.code, 0);
    const at = shown.lines.indexOf("  parked   by phase (P1), 2026-12-09T09:00:00.000Z");
    assert.ok(at > 0, shown.lines.join("\n"));
    assert.deepEqual(shown.lines.slice(at + 1), [
      "    1. Pick A or B.",
      "       recommendation A. (high)",
      "       answer A, plainly, 2026-12-09T10:00:00.000Z",
      "    2. Name the flag.",
      "       recommendation none",
      "       answer none",
      "  epic e.md parked by planner (P1), 2026-12-09T09:00:00.000Z",
      "    1. Pick A or B.",
      "       recommendation A. (high)",
      "       answer none",
    ]);
  });
});

describe("backlog: review", () => {
  it("lists the unreviewed lines by story, most urgent first, each subject with its hash or none, and every line with --all; refuses `--by user` in a Claude Code session, an unknown id and a line reviewed already; fills a line's review cells, with --revert adds a follow-up naming the commit, commits those files alone, and runs no git revert", () => {
    const r = replay(SCENES, "review").result;
    const a = [
      "a (e.md)",
      "  a-2 [flagged] medium, autonomous, 2026-12-01: cache key",
      "      Keyed the cache on blob hashes.",
      `      commits: ${DECIDE_SUBJECT} (${r.decideHash})`,
      "  a-1 high, review-later, 2026-12-01: flag name",
      "      Named it --quiet, as the other commands do.",
      "      commits: abc1234",
      "b (lone)",
      "  b-1 [load-bearing] low, review-later, 2026-12-02: split file",
      "      Split it in two.",
      `      commits: ${MISSING_SUBJECT} (no commit with this subject here)`,
    ];
    assert.deepEqual(r.listed, { lines: [...a, "3 unreviewed lines of 4"], errors: [], code: 0 });
    assert.deepEqual(r.listCalls, ["log --format=%h%x09%s"]);
    assert.deepEqual(r.all.lines, [...a, "c (e.md)", "  c-1 high, review-later, 2026-11-30: old one", "      Kept it.", "      reviewed 2026-12-03 by user: ok", "3 unreviewed lines of 4"]);
    assert.deepEqual(r.refusals, {
      asUser: refused(["backlog: `--by user` is refused in a Claude Code session (`CLAUDECODE` is set): an agent reviews as `agent`"], 2),
      unknown: refused(["backlog: the ledger has no line `zz-1` (`npm run backlog -- review --all` lists them)"], 2),
      reviewed: refused(["backlog: `c-1` was reviewed on 2026-12-03 by user (ok)"], 2),
      calls: [],
    });
    assert.deepEqual(r.ok.lines.slice(0, 1), ["reviewed a-1: ok, by user"]);
    assert.deepEqual(r.okCalls, [`ls-files -s -z -- ${AGENT_DECISIONS_LEDGER}`, `add --all -- ${AGENT_DECISIONS_LEDGER}`, `commit --only --quiet -m a: review a-1, ok (user) -- ${AGENT_DECISIONS_LEDGER}`, "rev-parse HEAD"]);
    assert.deepEqual(r.reverted, { lines: ["reviewed a-2: revert, by agent", `  added a follow-up to ${SOURCE}`, `  committed ${r.head.slice(0, 12)}`], errors: [], code: 0 });
    const both = `${AGENT_DECISIONS_LEDGER} ${SOURCE}`;
    assert.deepEqual(r.revertCalls, ["log --format=%h%x09%s", `ls-files -s -z -- ${AGENT_DECISIONS_LEDGER}`, `ls-files -s -z -- ${SOURCE}`, `add --all -- ${both}`, `commit --only --quiet -m a: review a-2, revert (agent) -- ${both}`, "rev-parse HEAD"]);
    const reviewedLedger = REVIEW_LEDGER.replace(/^(a-1\t.*)\t-\t-\t-$/m, "$1\t2026-12-09 user\tok\t-").replace(/^(a-2\t.*)\t-\t-\t-$/m, "$1\t2026-12-09 agent\trevert\tkeep the old key");
    assert.equal(r.ledger, reviewedLedger);
    assert.equal(r.followUps, `${REVIEW_SOURCE}- 2026-12-09 (review of \`a-2\`): revert the agent decision *cache key* of \`a\`: Keyed the cache on blob hashes. Its commits: ${DECIDE_SUBJECT} (${r.decideHash}). The reviewer's note: keep the old key.\n`);
    assert.equal(r.last, 0);
    assert.deepEqual(r.none, { lines: ["the ledger has no unreviewed line"], errors: [], code: 0 });
  });
});

// ── The store's log, backup and restore ──

describe("backlog: state-log", () => {
  afterEach(cleanup);

  /** Sets a story's or an epic's priority in the checkout's store as `by`, as the `priority` command sends it. */
  const setPriority = (kind: "story" | "epic", id: string, value: number, by: "user" | "ui") =>
    storeFor(root).apply({ kind: "priority-set", subject: kind === "story" ? { kind, id: storyId(id) } : { kind, id: epicFile(id) }, value }, by);

  it("prints each event's sequence, time, writer, subject and command, all of them or one subject's, and a long log's newest events, writing them all to a file under tmp/logs", () => {
    checkout([story("a")]);
    assert.deepEqual(cli("state-log"), { lines: ["no events"], errors: [], code: 0 });
    // The priorities are set on the store itself: the `priority` command, which asks git, is the priority tests'.
    assert.ok(setPriority("story", "a", 2, "user").ok);
    assert.ok(setPriority("epic", "e.md", 1.5, "ui").ok);
    assert.equal(cli("skip-retro", "a", "on").code, 0);
    const [first, second, third] = storeFor(root).events().map((e) => e.seq);
    const lines = [
      `${first}  ${SEED_AT}  user  story a  priority-set {"value":2}`,
      `${second}  ${SEED_AT}  ui  epic e.md  priority-set {"value":1.5}`,
      `${third}  ${SEED_AT}  user  story a  skip-retro-set {"on":true}`,
    ];
    assert.deepEqual([first, second, third], [1, 2, 3]);
    assert.deepEqual(cli("state-log"), { lines, errors: [], code: 0 });
    assert.deepEqual(cli("state-log", "a").lines, [lines[0], lines[2]]);
    assert.deepEqual(cli("state-log", "e.md").lines, [lines[1]]);
    assert.deepEqual(cli("state-log", "zz").lines, ["no events about story zz"]);
    assert.equal(storeFor(root).events().length, 3, "reading the log adds nothing to it");
    assert.equal(existsSync(join(root, "tmp")), false);
    cleanup();
    {
      checkout([story("a")]);
      for (let n = 1; n <= 42; n++) assert.ok(setPriority("story", "a", n, "user").ok);
      const { lines, code } = cli("state-log", "a");
      assert.equal(code, 0);
      assert.equal(lines[0], "42 events about story a; the last 40 follow, and all of them are in tmp/logs/backlog-state-log.txt");
      assert.equal(lines.length, 41);
      assert.match(lines[1]!, /  story a  priority-set \{"value":3\}$/);
      assert.match(lines[40]!, /  story a  priority-set \{"value":42\}$/);
      const all = readFileSync(join(root, "tmp", "logs", "backlog-state-log.txt"), "utf8").trimEnd().split("\n");
      assert.equal(all.length, 42);
      assert.deepEqual(all.slice(2), lines.slice(1));
    }
  });
});

describe("backlog: backup and restore", () => {
  it("backs the store up, pushed once origin takes it, and restores it into a clone with no database", () => {
    const { result: r, root: at } = replay(SCENES, "backup");
    assert.equal(r.set, true);
    const snapshot = /^refs\/backlog\/state (\w+)$/m.exec(r.after)![1]!;
    assert.equal(r.first.code, 1);
    assert.deepEqual(r.first.lines.map((l) => l.split("\n")[0]), [`backlog: snapshot committed (${snapshot.slice(0, 12)}), not pushed: the push failed`, `fatal: '${join(at, "gone")}' does not appear to be a git repository`], "git's message follows");
    assert.deepEqual(r.second, { lines: [`snapshot unchanged (${snapshot.slice(0, 12)}), pushed to origin`], errors: [], code: 0 });
    assert.equal(r.after, `refs/backlog/origin ${snapshot}\nrefs/backlog/state ${snapshot}\n${r.before}`, "origin holds the snapshot, and a backup moves no branch");
    assert.equal(r.events, 1, "and adds no event");
    assert.deepEqual([r.had, r.made], [false, true]);
    assert.deepEqual(r.restored, { lines: ["restored the store from the snapshot: stories 1, epics 3, events 1"], errors: [], code: 0 });
    assert.deepEqual(r.again, refused([`backlog: there is already a store at ${join(at, ".git", "backlog", "store.db")}; a restore never replaces one`], 1));
  });

  it("reports a restore with no snapshot here and none fetched from origin, and exits 1, and backs nothing up from a checkout with no store of its own", () => {
    const { result: r, root: at } = replay(SCENES, "noSnapshot");
    assert.equal(r.restore.code, 1);
    assert.deepEqual(r.restore.lines.map((l) => l.split("\n")[0]), [`backlog: could not fetch the snapshot from origin: fatal: '${join(at, "gone")}' does not appear to be a git repository`]);
    const asked = ["rev-parse --git-common-dir", "for-each-ref --format=%(refname) %(objectname) refs/backlog/state", "fetch --no-tags origin refs/backlog/state:refs/backlog/state"];
    assert.deepEqual(r.restoreCalls, asked);
    assert.equal(r.made, false);
    assert.deepEqual(r.backup, refused([`backlog: there is no backlog store at ${join(at, ".git", "backlog", "store.db")} and no snapshot at refs/backlog/state in this clone or on origin: \`npm run backlog -- migrate --write\` makes an empty store`], 2));
    // The backup's open asks origin with ls-remote, where the restore fetches, so it writes no snapshot ref.
    assert.deepEqual(r.backupCalls, [asked[0], "ls-files -z -- :(glob)docs/backlog/**/*.state.json", asked[1], "ls-remote origin refs/backlog/state"], "and writes no snapshot");
  });
});

// ── Done and removed stories ──

describe("backlog: done", () => {
  afterEach(cleanup);

  const FROM = `${STORIES_DIR}/a.md`;
  const TO = `${DONE_STORIES_DIR}/a.md`;
  /** The commands of `commitFiles`'s commit of `paths` with `message`. */
  const committed = (paths: string[], message: string): string[] => [...paths.map((path) => `ls-files -s -z -- ${path}`), `add --all -- ${paths.join(" ")}`, `commit --only --quiet -m ${message} -- ${paths.join(" ")}`, "rev-parse HEAD"];
  /** The commit a `done` line names. */
  const commitOf = (line: string): string => /^ {2}committed ([0-9a-f]{12}):/.exec(line)![1]!;

  it("sets the story's ledger opportunity to done in the same commit, and says so when the ledger refuses", () => {
    const r = replay(SCENES, "doneLedger").result;
    assert.deepEqual(r.a, ["story a is done, by user: built by hand", `  committed ${commitOf(r.a[1]!)}: ${FROM} → ${TO}, deleted ${HANDOFF}, ledger opportunity slow-scan set to done`]);
    assert.match(r.ledger, /- \*\*Status:\*\* done\n/);
    assert.deepEqual(r.aCalls, [
      "ls-files -- docs/plans/run-state/a",
      ...committed([TO, LEDGER_REL, FROM, HANDOFF], `a: done by hand, its story file moved to ${DONE_STORIES_DIR}/ and its handoff deleted and its ledger opportunity slow-scan set to done`),
      "rev-parse --verify --quiet refs/heads/run/a",
    ]);
    assert.equal(r.b.code, 0, r.b.lines.join("\n"));
    assert.match(r.b.lines.at(-1)!, /^ {2}could not set its ledger opportunity no-such-key to done \(.*no opportunity no-such-key\): set it by hand with `npm run -s optimization-ledger -- --set no-such-key done`$/);
    assert.equal(r.bStatus, "done");
  });

  it("makes no commit for a story whose file is in done/ already, and names a finished epic", () => {
    const r = replay(SCENES, "doneInDone").result;
    assert.deepEqual(r.out, {
      lines: ["story e1 is done, by agent: merged by hand", `  no commit: its file is in ${DONE_STORIES_DIR}/ and it has no handoff`, "  epic e.md is finished: close it with `npm run backlog -- close-epic e.md`"],
      errors: [],
      code: 0,
    });
    assert.deepEqual(r.calls, ["ls-files -- docs/plans/run-state/e1", "rev-parse --verify --quiet refs/heads/run/e1"]);
    assert.equal(r.status, "done");
  });

  it("deletes the run state in its commit, folds the worktree's run state, and removes the worktree and its merged branch, or keeps one git refuses to remove, with git's first line, still marking the story done", () => {
    const { result: r, root: at } = replay(SCENES, "doneRun");
    const dir = join(at, ".claude/worktrees/a");
    assert.deepEqual(r.out.slice(1), [
      `  committed ${commitOf(r.out[1]!)}: ${FROM} → ${TO}, deleted ${HANDOFF}, deleted docs/plans/run-state/a/`,
      "  fold-run-state: full-runs.jsonl 0 → 0, rate-limits.jsonl 0 → 0, hook-fires.jsonl 0 → 1, 0 phase reports copied",
      "  removed worktree .claude/worktrees/a",
      "  deleted branch run/a",
    ]);
    assert.equal(r.fires, `${FIRE}\n`);
    assert.equal(r.runState, false, "the run state's folder, left empty, goes");
    assert.deepEqual(r.calls.slice(-4), ["rev-parse HEAD", `worktree remove ${dir}`, "rev-parse --verify --quiet refs/heads/run/a", "branch -d run/a"]);
    assert.match(r.calls.find((c) => c.startsWith("commit"))!, /its handoff deleted and its run state deleted -- .* docs\/plans\/run-state\/a\/state\.json$/);
    const kept = replay(SCENES, "doneKept");
    assert.deepEqual(kept.result.out.slice(3), [
      `  kept worktree .claude/worktrees/a: git worktree remove refused: fatal: '${join(kept.root, ".claude/worktrees/a")}' contains modified or untracked files, use --force to delete it`,
      `  kept branch run/a: git branch -d refused: error: cannot delete branch 'run/a' used by worktree at '${join(kept.root, ".claude/worktrees/a")}'`,
    ]);
    assert.equal(kept.result.status, "done");
  });

  it("refuses `--by user` in a Claude Code session and a story it does not have, writing nothing; moves the story file to done/, deletes its handoff, commits those alone, and records it done with the reason", () => {
    checkout([lone("a")]);
    assert.deepEqual(agentCli("done", "a", "r", "--by", "user"), refused(["backlog: `--by user` is refused in a Claude Code session (`CLAUDECODE` is set): an agent marks a story done as `agent`"], 2));
    assert.deepEqual(cli("done", "zz", "r"), refused(["backlog: no story `zz`"], 2));
    assert.equal(storeFor(root).events().filter((e) => e.command.kind === "marked-done").length, 0);
    const r = replay(SCENES, "donePlain").result;
    assert.deepEqual(r.out, { lines: ["story a is done, by user: built and merged by hand", `  committed ${commitOf(r.out.lines[1]!)}: ${FROM} → ${TO}, deleted ${HANDOFF}`], errors: [], code: 0 });
    assert.deepEqual(r.files, [true, false, false]);
    assert.deepEqual(r.calls, [
      "ls-files -- docs/plans/run-state/a",
      ...committed([TO, FROM, HANDOFF], `a: done by hand, its story file moved to ${DONE_STORIES_DIR}/ and its handoff deleted`),
      "rev-parse --verify --quiet refs/heads/run/a",
    ]);
    assert.equal(r.status, "done");
    assert.deepEqual(r.event, [{ kind: "marked-done", id: "a", reason: "built and merged by hand" }, "user"]);
    assert.deepEqual(r.again, refused(["backlog: story `a` is done already"], 2));
  });
});

describe("backlog: cut", () => {
  afterEach(cleanup);

  it("refuses a story not started, merging, done, in the cloud or claimed, an unknown id, a clear with no cut, and a reason missing or given with --clear, and writes nothing", () => {
    checkout([story("t"), story("f", { status: "finishing" }), story("d", { status: "done" }), story("c", { status: "running" }), story("s", { status: "running" }), story("r", { status: "running" })]);
    seedCloud(root, "c");
    seedSessionBuild(root, "s");
    const cases: [string[], string, number][] = [
      [["t", "no"], "story `t` has not started: drop it with `remove` or `turn-down` instead", 2],
      [["f", "no"], "story `f` is merging already: its phases are done", 2],
      [["d", "no"], "story `d` is done", 2],
      [["c", "no"], cloudRefusal("c", "cut"), 2],
      [["s", "no"], sessionRefusal("s", "cut"), 2],
      [["zz", "no"], "no story `zz`", 2],
      [["r", "--clear"], "story `r` has no cut to clear", 2],
      [["r"], "give a reason for the cut", 2],
      [["r", "no", "--clear"], "--clear takes no reason", 2],
    ];
    for (const [argv, line, code] of cases) assert.deepEqual(agentCli("cut", ...argv), refused([`backlog: ${line}`], code), argv.join(" "));
    assert.equal(storeFor(root).events().filter((e) => e.command.kind.startsWith("cut-")).length, 0);
  });

  it("writes the cut mark of a story under way, replaces it on a second cut, and takes it off with --clear", () => {
    checkout([story("r", { status: "running" })]);
    const cutOf = () => storeFor(root).story(storyId("r"))?.cut;
    assert.deepEqual(agentCli("cut", "r", "scope grew"), { lines: ["story r is cut, by agent: scope grew", "  recorded in the store: its next phase runs as its final one, and a new story takes the rest"], errors: [], code: 0 });
    const mark = cutOf()!;
    assert.deepEqual([mark.reason, mark.rest, mark.by, mark.phase], ["scope grew", "story", "agent", undefined]);
    storeFor(root).apply({ kind: "cut-set", id: "r", mark: { ...mark, phase: "2" } }, "runner");
    assert.equal(agentCli("cut", "r", "again", "--rest", "story").lines[0], "story r is cut, by agent: again (replacing its cut at phase 2)");
    assert.equal(cutOf()?.phase, undefined);
    assert.deepEqual(agentCli("cut", "r", "--clear").lines, ["story r's cut is taken off, by agent: it runs on from its next phase"]);
    assert.equal(cutOf(), undefined);
  });

  it("with --now, refuses a story no live runner holds and one whose handoff on its branch names no landable cluster, and records a cut now that first says what it throws away", () => {
    checkout([story("r", { status: "running" })]);
    const other = 'plain `npm run backlog -- cut r "<reason>"` runs its next phase as its final one, and `abort` lands nothing';
    assert.deepEqual(agentCli("cut", "r", "stop", "--now"), refused([`backlog: story \`r\` has no phase under way in a live runner, so \`--now\` has nothing to end: ${other}`], 2));
    assert.deepEqual(agentCli("cut", "r", "--clear", "--now"), refused(["backlog: --clear and --now do not go together"], 2));
    const r = replay(SCENES, "cutNow").result;
    assert.deepEqual(r.a.lines, ["backlog: story `a`'s handoff on run/a names no landable cut (`none (C2 is half made)`), so `--now` has nothing to land: plain `npm run backlog -- cut a \"<reason>\"` runs its next phase as its final one, and `abort` lands nothing"]);
    assert.deepEqual(r.b, {
      lines: [
        "uncommitted work in .claude/worktrees/b is thrown away: the live runner ends the phase under way now and resets run/b to C1's last commit",
        "story b is cut now, by agent: stop",
        "  recorded in the store: the branch lands at its landable cut once the gate passes, and the rest is cut back to an idea",
      ],
      errors: [],
      code: 0,
    });
    assert.deepEqual(r.mark, { reason: "stop", rest: "idea", by: "agent", at: ABORT_AT, now: true });
  });
});

describe("backlog: pause", () => {
  afterEach(cleanup);

  it("refuses a story not started, merging, done, in the cloud or claimed, an unknown id, and an unpause with no pause, and writes nothing", () => {
    checkout([story("t"), story("f", { status: "finishing" }), story("d", { status: "done" }), story("c", { status: "running" }), story("s", { status: "running" }), story("r", { status: "running" })]);
    seedCloud(root, "c");
    seedSessionBuild(root, "s");
    const cases: [string[], string][] = [
      [["pause", "t"], "story `t` has not started, so it has nothing to pause: `priority t none` or `last t on` holds a story back"],
      [["pause", "f"], "story `f` is merging: a merge once begun runs on"],
      [["pause", "d"], "story `d` is done"],
      [["pause", "c"], cloudRefusal("c", "pause")],
      [["pause", "s"], sessionRefusal("s", "pause")],
      [["pause", "zz"], "no story `zz`"],
      [["unpause", "r"], "story `r` is not paused"],
    ];
    for (const [argv, line] of cases) assert.deepEqual(agentCli(...argv), refused([`backlog: ${line}`], 2), argv.join(" "));
    assert.equal(storeFor(root).events().filter((e) => e.command.kind === "pause-set").length, 0);
  });

  it("pauses a story a live runner holds, refuses a second pause, and takes the pause off", () => {
    checkout([story("r", { status: "running" })]);
    liveRunner("r");
    assert.deepEqual(agentCli("pause", "r").lines, [
      "story r is paused, by agent: it holds at its next step boundary, with no stop recorded and its slot freed; `npm run backlog -- unpause r` takes it up again",
      "  the live runner holds it once the step under way ends; a runner launched before `backlog pause` existed needs a reload (`npm run run-queue -- --reload`)",
    ]);
    const paused = storeFor(root).story(storyId("r"))!.paused!;
    assert.equal(paused.by, "agent");
    assert.deepEqual(agentCli("pause", "r"), refused([`backlog: story \`r\` is paused already, by agent at ${paused.at}`], 2));
    assert.deepEqual(agentCli("unpause", "r").lines, ["story r's pause is taken off, by agent: the runner takes it up again at its next pick"]);
    assert.equal(storeFor(root).story(storyId("r"))?.paused, undefined);
  });

  it("pauses now a story a live runner holds, raising a plain pause and refusing a second pause now, and pauses now a story at its end steps before the merge", () => {
    checkout([story("r", { status: "running" }), story("f", { status: "finishing" }), story("c", { status: "running" }), story("s", { status: "running" })]);
    liveRunner("r");
    seedCloud(root, "c");
    seedSessionBuild(root, "s");
    agentCli("pause", "r");
    assert.deepEqual(agentCli("pause", "r", "--now").lines, [
      "story r is paused now, by agent: the step under way ends at once, its work kept, with no stop recorded and its slot freed; `npm run backlog -- unpause r` takes it up again, a phase going on as its rest",
      "  the live runner ends its step within 15 seconds; a runner launched before `backlog pause --now` existed needs a reload (`npm run run-queue -- --reload`), and holds it only once the step ends",
    ]);
    const paused = storeFor(root).story(storyId("r"))!.paused!;
    assert.equal(paused.now, true);
    assert.deepEqual(agentCli("pause", "r", "--now"), refused([`backlog: story \`r\` is paused already now, by agent at ${paused.at}`], 2));
    assert.deepEqual(agentCli("pause", "r"), refused([`backlog: story \`r\` is paused already now, by agent at ${paused.at}`], 2));
    assert.deepEqual(agentCli("pause", "c", "--now"), refused([`backlog: ${cloudRefusal("c", "pause")}`], 2));
    assert.deepEqual(agentCli("pause", "s", "--now"), refused([`backlog: ${sessionRefusal("s", "pause")}`], 2));
    assert.equal(agentCli("pause", "f", "--now").code, 0);
    assert.equal(storeFor(root).story(storyId("f"))!.paused!.now, true);
  });
});

describe("backlog: abort", () => {
  afterEach(cleanup);

  it("refuses a story not started or done, in the cloud or claimed, merging in the live runner, named in after, an outcome that would be refused, an unknown id and two outcomes, and writes nothing", () => {
    checkout([story("t"), story("d", { status: "done" }), story("c", { status: "running" }), story("s", { status: "running" }), story("f", { status: "finishing" }), story("a", { status: "running" }), story("b", { after: ["a"] }), lone("l", { status: "running" })]);
    seedCloud(root, "c");
    seedSessionBuild(root, "s");
    liveRunner("f");
    mkdirSync(join(root, "docs/backlog/ideas"), { recursive: true });
    writeFileSync(join(root, "docs/backlog/ideas/l.md"), "# L\n");
    const cases: [string[], string][] = [
      [["t", "no"], "story `t` has not started, so it has no run to abort: `remove` or `turn-down` drops it"],
      [["d", "no"], "story `d` is done"],
      [["c", "no"], cloudRefusal("c", "abort")],
      [["s", "no"], sessionRefusal("s", "abort")],
      [["f", "no"], "story `f` is merging in the live runner: a merge once begun runs on"],
      [["a", "no"], "story `a` is named in `after` by b: `--force` aborts it all the same"],
      [["l", "no", "--turn-down"], "story `l` is a lone story: only a standing epic's story is turned down"],
      [["l", "no", "--to-idea"], "docs/backlog/ideas/l.md exists already, so story `l` cannot be cut back to it"],
      [["zz", "no"], "no story `zz`"],
      [["a", "no", "--remove", "--to-idea"], "give one of --requeue, --remove, --turn-down and --to-idea, not --remove and --to-idea"],
    ];
    for (const [argv, line] of cases) assert.deepEqual(agentCli("abort", ...argv), refused([`backlog: ${line}`], 2), argv.join(" "));
    assert.deepEqual(storeFor(root).events(), []);
  });

  it("records the abort of a story the live runner holds, or one with --retro, for the runner, first saying what it throws away", () => {
    checkout([story("r", { status: "running" }), story("q", { status: "running" }), story("b", { after: ["q"] }), story("p", { status: "running" })]);
    liveRunner("r");
    assert.deepEqual(agentCli("abort", "r", "wrong design", "--remove").lines, [
      "uncommitted work in .claude/worktrees/r is thrown away, and run/r is deleted once its tip is tagged `aborted/r/<date>`",
      "story r is aborted, by agent: wrong design; it is left removed",
      "  recorded in the store: the live runner ends its phase under way at once, then carries it out; a runner launched before `backlog abort` existed needs a reload (`npm run run-queue -- --reload`)",
    ]);
    assert.deepEqual(agentCli("abort", "q", "later", "--retro", "--force").lines.slice(1), ["story q is aborted, by agent: later; it is left todo again with its priority", "  b still names it in `after`", "  recorded in the store: the live runner, at its next pick, runs its retro and carries it out"]);
    rmSync(join(root, "tmp/state/queues/runner.lock"));
    assert.equal(agentCli("abort", "p", "later", "--retro", "--to-idea").lines.at(-1), "  recorded in the store: no runner is live, so the abort waits for the runner's next start, which runs its retro and carries it out");
    const marks = ["r", "q", "p"].map((id) => {
      const { at: _at, ...mark } = storeFor(root).story(storyId(id))!.abort!;
      return mark;
    });
    assert.deepEqual(marks, [
      { reason: "wrong design", then: "remove", by: "agent" },
      { reason: "later", then: "requeue", force: true, retro: true, by: "agent" },
      { reason: "later", then: "to-idea", retro: true, by: "agent" },
    ]);
    assert.equal(storeFor(root).story(storyId("r"))!.life.status, "running");
  });

  it("tags the branch tip, removes the run worktree and branch, deletes the handoff and run state in a commit, and requeues the story with its priority", () => {
    const r = replay(SCENES, "abortRequeue").result;
    const commit = /^ {2}committed ([0-9a-f]{12}):/.exec(r.out.lines[6]!)![1]!;
    assert.deepEqual(r.out.lines, [
      "uncommitted work in .claude/worktrees/a is thrown away, and run/a is deleted once its tip is tagged `aborted/a/<date>`",
      "story a is aborted, by agent: wrong design; it is left todo again with its priority",
      "  tagged run/a's tip aborted/a/2026-12-19",
      "  fold-run-state: full-runs.jsonl 0 → 0, rate-limits.jsonl 0 → 0, hook-fires.jsonl 0 → 1, 0 phase reports copied",
      "  removed worktree .claude/worktrees/a, its uncommitted work with it",
      "  deleted branch run/a",
      `  committed ${commit}: deleted ${HANDOFF}, docs/plans/run-state/a/`,
      "  story a is todo again, priority 3",
    ]);
    assert.deepEqual(r.calls.filter((c) => /^(tag|worktree|branch|commit) /.test(c)).map((c) => c.replace(/ \S*\.claude/, " .claude")), [
      "tag aborted/a/2026-12-19 refs/heads/run/a",
      "worktree remove --force .claude/worktrees/a",
      "branch -D run/a",
      `commit --only --quiet -m a: aborted (wrong design), its handoff and its run state deleted -- ${HANDOFF} ${RUN_STATE}`,
    ]);
    assert.deepEqual([r.left, r.record, r.events], [[false, false], { status: "todo", priority: 3 }, [["agent", { kind: "aborted", id: "a" }]]]);
  });

  it("with --to-idea, cuts the story back to an idea in its own commit and removes its record", () => {
    const r = replay(SCENES, "abortToIdea").result;
    assert.match(r.out.lines.at(-1)!, /^ {2}committed [0-9a-f]{12}: docs\/backlog\/stories\/a\.md → docs\/backlog\/ideas\/a\.md, cut back to an idea$/);
    assert.equal(r.idea, "# A\n\n**Status:** IDEA (2026-12-19). Cut back from story `a`, aborted: not now.\n\n## Problem\n\nThe part.\n\n## Sketch\n\n### Definition of Done\n\n- The part is done.\n\n## Open questions\n\nNone recorded.\n");
    assert.deepEqual([r.story, r.record], [false, null]);
  });
});

describe("backlog: remove", () => {
  afterEach(cleanup);

  it("refuses a story started, one in the cloud or claimed, one named in after, an unknown id, and a --merged-into naming no story or itself, and writes nothing", () => {
    checkout([story("p", { status: "planned" }), story("c"), story("s"), story("a"), story("b", { after: ["a"] }), story("t")]);
    seedCloud(root, "c");
    seedSessionBuild(root, "s");
    const cases: [string[], string][] = [
      [["p", "no"], 'story `p` is planned: only a story that has not started is removed; one under way is removed through `npm run backlog -- abort p "<reason>" --remove`'],
      [["c", "no"], `story c: removed refused: ${CLOUD_OWNED}`],
      [["s", "no"], `story s: removed refused: ${SESSION_OWNED}`],
      [["a", "no"], "story `a` is named in `after` by b"],
      [["zz", "no"], "no story `zz`"],
      [["t", "no", "--merged-into", "zz"], "`--merged-into`: no story `zz`"],
      [["t", "no", "--merged-into", "t"], "`--merged-into` names `t` itself"],
    ];
    for (const [argv, line] of cases) assert.deepEqual(agentCli("remove", ...argv), refused([`backlog: ${line}`], 2), argv.join(" "));
    for (const id of ["p", "c", "s", "a", "t"]) assert.ok(existsSync(storyFile(root, id)) && storeFor(root).story(storyId(id)), id);
    assert.deepEqual(storeFor(root).events(), []);
  });

  it("deletes the story file in its own commit and removes its record, with no Turned down line; --merged-into gives its priority to a story with none and leaves one that has one", () => {
    const r = replay(SCENES, "remove").result;
    const commit = (id: string, reason: string) => {
      const path = `${STORIES_DIR}/${id}.md`;
      return [`ls-files -s -z -- ${path}`, `add --all -- ${path}`, `commit --only --quiet -m ${id}: removed (${reason}) -- ${path}`, "rev-parse HEAD"];
    };
    const hash = (i: number) => /^ {2}committed ([0-9a-f]{12}):/.exec(r.runs[i]!.out.lines[1]!)![1]!;
    assert.deepEqual(
      r.runs.map((x) => x.out),
      [
        { lines: ["story a is removed, by agent: not needed", `  committed ${hash(0)}: deleted ${STORIES_DIR}/a.md`], errors: [], code: 0 },
        { lines: ["story x is removed, by agent: merged into b", `  committed ${hash(1)}: deleted ${STORIES_DIR}/x.md`, "  story b takes its priority, 5"], errors: [], code: 0 },
        { lines: ["story y is removed, by agent: merged into c", `  committed ${hash(2)}: deleted ${STORIES_DIR}/y.md`, "  story c keeps its priority, 2"], errors: [], code: 0 },
      ],
    );
    assert.deepEqual(r.runs.map((x) => x.calls), [commit("a", "not needed"), commit("x", "merged into b"), commit("y", "merged into c")]);
    assert.deepEqual(r.files, [false, false, false, true, true]);
    const removedEvent = (id: string) => ["agent", { kind: "removed", subject: { kind: "story", id } }];
    assert.deepEqual(r.events, [removedEvent("a"), removedEvent("x"), ["agent", { kind: "priority-set", subject: { kind: "story", id: "b" }, value: 5 }], removedEvent("y")]);
    assert.deepEqual(r.priorities, [5, 2]);
    assert.deepEqual(r.again, refused(["backlog: no story `a`"], 2));
  });
});
