import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { afterEach, describe, it } from "node:test";
import type { MainCheckout } from "./lib/checkouts.ts";

import { CliRefusal, helpText } from "../src/define-cli.mjs";
import { REPO_ROOT } from "../src/repo-paths.ts";
import { cli as backlogCli, parseArgs, run } from "./backlog.ts";
import type { Story, StoryState } from "./lib/backlog.ts";
import { CLOUD_OWNED } from "./lib/backlog-commands.ts";
import { parseStoryFile, type StoryFile, storyFileSchema, storyFileText } from "./lib/backlog-files.ts";
import { forgetStore, provideStore, stateOf, storeFor } from "./lib/backlog-store-for.ts";
import { SEED_AT, seedCloud, seedDump, seedPriority, seedRoot } from "./lib/backlog-store-seed.ts";
import { DONE_STORIES_DIR, EPICS_DIR, STORIES_DIR, storyFile, phaseName, storyId, epicFile } from "./lib/plan-paths.ts";
import { git } from "./lib/git-run.ts";
import { LEDGER_PATH } from "./optimization-ledger.ts";
import { loadBacklog } from "./lib/backlog.ts";
import { backlogView } from "./lib/run-queue-status.ts";
import { tempCheckout } from "./lib/temp-checkout.ts";
import { phaseStep } from "./lib/backlog-schemas.ts";

// test-process: own

let root: MainCheckout;

const LEDGER_REL = relative(REPO_ROOT, LEDGER_PATH);

type StorySpec = Partial<Omit<Story, "id" | "body">> & { body?: string };

/** A story in epic `e.md` unless `epic: null`; ready by default (todo, priority 1). */
function story(id: string, spec: StorySpec = {}): Story {
  const { body, ...front } = spec;
  return { status: "todo", epic: "e.md", priority: 1, after: [], related: [], size: 1, defer_until: null, ...front, id: storyId(id), body: body ?? "The part.\n\n## Definition of Done\n\n- The part is done.\n" };
}

/** A lone story, in area `tooling` as the fixture epics are, unless `areas` says otherwise. */
const lone = (id: string, spec: StorySpec = {}): Story => story(id, { epic: null, areas: ["tooling"], body: "The spec.\n\n**Design authority:** *none*.\n\n## Definition of Done\n\n- The spec holds.\n", ...spec });

/** What of `s` its file holds: every field but the record's. */
function fileOf(s: Story): StoryFile {
  const { status, priority: _priority, skipRetro: _skipRetro, created: _created, id, body, ...front } = s;
  const set = Object.fromEntries(Object.entries(front).filter(([, value]) => value !== undefined));
  return { ...storyFileSchema.parse(set), id, body, done: status === "done" };
}

/** The least a record of a planned or a running story holds. */
const STARTED: StoryState = { phases: ["1"], phase: "1" };

/**
 * A checkout with epics `e.md` (p1) and `f.md` (p2) READY, `r.md` REFINING (p3), and the stories: each one's
 * file in the folder for its status, and a seeded store holding each one's status and priority with its state in
 * `states` (a planned or running story with none gets `STARTED`), and the epics' priorities.
 */
function checkout(stories: Story[], states: Record<string, StoryState> = {}): string {
  root = tempCheckout("backlog-cli-");
  mkdirSync(join(root, EPICS_DIR), { recursive: true });
  for (const [name, status] of [["e.md", "READY"], ["f.md", "READY"], ["r.md", "REFINING"]]) {
    writeFileSync(join(root, EPICS_DIR, name!), `# ${name}\n\n**Status:** ${status}\n\n**Areas:** \`tooling\`\n\n## Problem\n`);
  }
  for (const dir of [STORIES_DIR, DONE_STORIES_DIR]) mkdirSync(join(root, dir), { recursive: true });
  const seeded: Record<string, StoryState> = {};
  for (const s of stories) {
    writeFileSync(join(root, s.status === "done" ? DONE_STORIES_DIR : STORIES_DIR, `${s.id}.md`), storyFileText(fileOf(s)));
    const state = states[s.id] ?? (s.status === "planned" || s.status === "running" ? STARTED : undefined);
    if (state) seeded[s.id] = state;
  }
  seedRoot(root, stories, seeded, { "e.md": 1, "f.md": 2, "r.md": 3 });
  return root;
}

/** The command line as the user runs it: no Claude Code session in the environment. */
const cli = (...argv: string[]) => run(argv, root, {});
/** The command line as an agent runs it. */
const agentCli = (...argv: string[]) => run(argv, root, { CLAUDECODE: "1" });
/** What `run` returns for a command that fails: every line is an error. */
const refused = (lines: string[], code: number) => ({ lines, errors: lines, code });

/** Story `id`'s file in the checkout, as its file reads. */
const fileAt = (id: string): StoryFile => parseStoryFile(storyId(id), readFileSync(storyFile(root, id), "utf8"), false).file;

function cleanup(): void {
  if (root) {
    forgetStore(root);
    rmSync(root, { recursive: true, force: true });
  }
}

describe("backlog: parseArgs", () => {
  it("reads each command's flags", () => {
    assert.deepEqual(parseArgs(["next", "--explain"]), { command: "next", explain: true, count: null, slots: false, parallel: null });
    assert.deepEqual(parseArgs(["next", "--count", "3", "--slots", "--parallel", "2"]), { command: "next", explain: false, count: 3, slots: true, parallel: 2 });
    assert.deepEqual(parseArgs(["ready", "--epic", "e"]), { command: "ready", epic: "e.md" });
    assert.deepEqual(parseArgs(["graph", "--mermaid"]), { command: "graph", epic: null, mermaid: true });
    assert.deepEqual(parseArgs(["new", "s", "--priority", "1.5", "--after", "a, b", "--part", "The part."]), {
      command: "new",
      id: "s",
      epic: null,
      priority: 1.5,
      after: ["a", "b"],
      part: "The part.",
      kind: null,
      audit: null,
      opportunity: null,
      reload: false,
      cloud: false,
      global: false,
      areas: null,
      skipRetro: false,
    });
    assert.deepEqual(parseArgs(["new", "s", "--kind", "move", "--audit", "review", "--opportunity", "k"]), {
      command: "new",
      id: "s",
      epic: null,
      priority: null,
      after: [],
      part: "",
      kind: "move",
      audit: "review",
      opportunity: "k",
      reload: false,
      cloud: false,
      global: false,
      areas: null,
      skipRetro: false,
    });
    assert.equal((parseArgs(["new", "s", "--reload"]) as { reload: boolean }).reload, true);
    assert.deepEqual((parseArgs(["new", "s", "--areas", "engine, language"]) as { areas: unknown }).areas, ["engine", "language"]);
    assert.throws(() => parseArgs(["new", "s", "--areas", "engine,grammar"]), /--areas wants areas, comma-separated, of language, engine, learner, workflow, tooling \(no area grammar\)/);
    assert.deepEqual(parseArgs(["areas", "s"]), { command: "areas", id: "s" });
    assert.deepEqual(parseArgs(["areas", "--done"]), { command: "areas", id: null });
    assert.throws(() => parseArgs(["areas", "s", "--done"]), /give a story id or --done, one of them/);
    assert.throws(() => parseArgs(["areas"]), /give a story id or --done, one of them/);
    assert.equal((parseArgs(["new", "s", "--global"]) as { global: boolean }).global, true);
    assert.equal((parseArgs(["new", "s", "--skip-retro"]) as { skipRetro: boolean }).skipRetro, true);
    assert.deepEqual(parseArgs(["refill", "optimization"]), { command: "refill", epic: "optimization.md" });
    assert.deepEqual(parseArgs(["refill", "optimization.md"]), { command: "refill", epic: "optimization.md" });
    assert.throws(() => parseArgs(["refill"]), /missing <epic>/);
    assert.throws(() => parseArgs(["refill", "e", "--epic", "f"]), /unknown flag --epic/);
  });

  it("refuses an unknown command, a stray flag, a missing value and a bad number", () => {
    assert.throws(() => parseArgs(["bogus"]), /unknown command "bogus"/);
    assert.throws(() => parseArgs([]), /wants a command/);
    assert.throws(() => parseArgs(["next", "--epic", "e"]), /unknown flag --epic/);
    for (const n of ["0", "1.5", "x"]) assert.throws(() => parseArgs(["next", "--count", n]), /--count wants a whole number above 0/);
    for (const n of ["0", "6"]) assert.throws(() => parseArgs(["next", "--slots", "--parallel", n]), /--parallel wants a whole number 1 to 5/);
    assert.deepEqual(parseArgs(["next", "--slots", "--parallel", "5"]), { command: "next", explain: false, count: null, slots: true, parallel: 5 });
    assert.deepEqual(parseArgs(["next", "--explain", "--count", "4", "--slots", "--parallel", "3"]), { command: "next", explain: true, count: 4, slots: true, parallel: 3 });
    assert.throws(() => parseArgs(["next", "--parallel", "2"]), /--parallel goes with --slots/);
    assert.throws(() => parseArgs(["show"]), /missing <id>/);
    assert.throws(() => parseArgs(["new", "s", "--part"]), /--part needs a value/);
    assert.throws(() => parseArgs(["new", "s", "--priority", "high"]), /--priority wants a number such as 2 or 1\.5/);
    assert.throws(() => parseArgs(["new", "s", "--audit", "maybe"]), CliRefusal);
    assert.throws(() => parseArgs(["priority", "a", "high"]), /<value> wants a number such as 2 or 1\.5/);
    assert.throws(() => parseArgs(["skip-retro", "a", "yes"]), CliRefusal);
    assert.throws(() => parseArgs(["done", "a", "  "]), /<reason> wants a reason that is not empty/);
  });

  it("reads priority's value and --by, and decide's three shapes", () => {
    assert.deepEqual(parseArgs(["priority", "a", "1.5", "--by", "auditor"]), { command: "priority", subject: { kind: "story", id: "a" }, value: 1.5, by: "auditor" });
    assert.equal((parseArgs(["priority", "e.md", "none"]) as { value: unknown }).value, null);
    assert.deepEqual(parseArgs(["decide", "a", "2", " yes "]), { command: "decide", target: "a", n: 2, answer: { text: "yes" }, by: null });
    assert.deepEqual(parseArgs(["decide", "a", "1", "--accept", "--by", "agent"]), { command: "decide", target: "a", n: 1, answer: { accept: true }, by: "agent" });
    assert.deepEqual(parseArgs(["decide", "e.md", "--accept-all"]), { command: "decide", target: "e.md", n: "all", answer: { accept: true }, by: null });
    for (const argv of [["decide", "a", "1"], ["decide", "a", "1", "x", "--accept"], ["decide", "a", "1", "--accept-all"], ["decide", "a", "--accept", "--accept-all"]]) {
      assert.throws(() => parseArgs(argv), CliRefusal, argv.join(" "));
    }
    assert.throws(() => parseArgs(["decide", "a", "0", "x"]), /<n> wants a whole number above 0/);
    assert.throws(() => parseArgs(["priority", "a", "1", "--by", "nobody"]), /--by/);
  });

  it("exits 2 with the refusal on a bad command line", () => {
    const { lines, code } = run(["bogus"], "/nonexistent");
    assert.equal(code, 2);
    assert.deepEqual(lines, ['backlog: unknown command "bogus"; the commands are ' + Object.keys(backlogCli.spec.commands).join(", ")]);
  });

  it("lists every command in its help, and each command's help names its flags", () => {
    const help = backlogCli.help();
    for (const command of ["next", "ready", "show", "graph", "new", "areas", "turn-down", "done", "refill", "close-epic", "refine", "follow-ups-prune", "migrate", "priority", "skip-retro", "resume", "decide", "state-log", "backup", "restore", "doctor"]) {
      assert.match(help, new RegExp(`^  ${command}\\b`, "m"), command);
    }
    const commands = backlogCli.spec.commands;
    const of = (name: keyof typeof commands) => helpText(commands[name]);
    for (const flag of ["--explain", "--count N", "--slots", "--parallel N"]) assert.ok(of("next").includes(flag), flag);
    for (const flag of ["--priority N", "--kind K", "--audit auto|review", "--opportunity KEY", "--areas A,B", "--reload", "--cloud", "--global", "--skip-retro"]) assert.ok(of("new").includes(flag), flag);
    for (const flag of ["--accept", "--accept-all", "--by WHO", "<target>", "[<n>]", "[<answer>]"]) assert.ok(of("decide").includes(flag), flag);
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

describe("backlog: doctor", () => {
  afterEach(cleanup);

  /** The doctor's printed lines less the backup's note and its fix: the test checkout is no git repo and has no backup. */
  function doctorLines(): { lines: string[]; code: number } {
    const { lines, code } = cli("doctor");
    const at = lines.findIndex((l) => l.startsWith("note backup store: "));
    return { lines: at < 0 ? lines : lines.filter((_, i) => i !== at && i !== at + 1), code };
  }

  it("prints nothing and exits 0 on a clean backlog", () => {
    checkout([story("a"), story("b", { status: "done" })]);
    assert.deepEqual(doctorLines(), { lines: [], code: 0 });
  });

  it("prints a note with its fix and exits 0", () => {
    checkout([story("d", { status: "done" })]);
    renameSync(join(root, DONE_STORIES_DIR, "d.md"), join(root, STORIES_DIR, "d.md"));
    const { lines, code } = doctorLines();
    assert.equal(code, 0);
    assert.deepEqual(lines, [`note folder d: d is done in the store, and its file is in ${STORIES_DIR}/`, `  fix: git mv ${STORIES_DIR}/d.md ${DONE_STORIES_DIR}/d.md`]);
  });

  it("exits 1 when a line stops the runner", () => {
    checkout([story("r", { status: "running" })]);
    const { lines, code } = cli("doctor");
    assert.equal(code, 1);
    assert.match(lines.join("\n"), /^stop branch r: r is running in the store, and there is no branch run\/r$/m);
    assert.match(lines.join("\n"), /^stop worktree r: /m);
  });

  it("takes no argument or flag", () => {
    assert.deepEqual(parseArgs(["doctor"]), { command: "doctor" });
    assert.throws(() => parseArgs(["doctor", "a"]), /unexpected argument "a"/);
    assert.throws(() => parseArgs(["doctor", "--write"]), /unknown flag --write/);
  });
});

describe("backlog: next, ready, show", () => {
  afterEach(cleanup);

  it("names the next story, or why there is none", () => {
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
  });

  it("lists the next stories, each taken counted as merged before the next", () => {
    checkout([story("a", { status: "running" }), story("b"), story("d", { after: ["b"] }), story("g", { epic: "f.md" }), lone("c", { priority: 5 })]);
    const assuming = "assuming a ends first (the one story in a slot); after it, every story under way counts as merged";
    assert.deepEqual(cli("next", "--count", "4").lines, ["under way: a (e.md, p1)", assuming, "1. b (e.md, p1)", "2. d (e.md, p1)", "3. g (f.md, p1)", "4. c (lone, p5)"]);
    assert.deepEqual(cli("next", "--count", "9").lines.slice(-2), ["4. c (lone, p5)", "then no story is ready"]);
    assert.match(cli("next", "--count", "1", "--explain").lines.join("\n"), /^under way: a \(e\.md, p1\)\nassuming a ends first [^\n]*\n1\. b \(e\.md, p1\)\n {4}epic e\.md \(p1\): 2 open/);
  });

  it("names what starts when each story under way ends, the same in `next`, `next --count` and the runner UI, `prioritize` counted", () => {
    // `e` waits for `a`, under way, so it comes up when `a` ends; `prioritize` largest then takes it (size 5) first.
    checkout([story("a", { status: "running", size: 3 }), story("b", { size: 1 }), story("d", { size: 4 }), story("e", { after: ["a"], size: 5 }), lone("c", { priority: 5, size: 3 })]);
    const views = () => [cli("next").lines[0], cli("next", "--count", "1").lines.at(-1), backlogView(loadBacklog(root, new Date()), join(root, "no-ledger.md")).next];
    assert.deepEqual(views(), ["when a ends: b (e.md, p1)", "1. b (e.md, p1)", [{ ends: "a", id: "b" }]]);
    const settings = join(root, "tmp/state/queues/runner.settings.json");
    mkdirSync(join(settings, ".."), { recursive: true });
    writeFileSync(settings, JSON.stringify({ stories: 1, prioritize: "largest" }));
    assert.deepEqual(views(), ["when a ends: e (e.md, p1)", "1. e (e.md, p1)", [{ ends: "a", id: "e" }]]);
    assert.equal(cli("next").lines[1], "    prioritize largest: taking e (size 5) before b (size 1)");
  });

  it("names each case on a line of its own, and with `--explain` each story it skips for an `after` on a story still under way", () => {
    checkout([story("a", { status: "running" }), lone("u", { status: "running", priority: 2 }), story("e", { after: ["a"] }), lone("c", { priority: 5 })]);
    const settings = join(root, "tmp/state/queues/runner.settings.json");
    mkdirSync(join(settings, ".."), { recursive: true });
    writeFileSync(settings, JSON.stringify({ parallel: 2 }));
    assert.deepEqual(cli("next").lines, ["when a ends: e (e.md, p1), sharing area tooling with u", "when u ends: c (lone, p5), sharing area tooling with a"]);
    const explained = cli("next", "--explain").lines;
    assert.ok(explained.includes("when u ends: c (lone, p5), sharing area tooling with a"));
    assert.ok(explained.includes("    skipped e: after a, still under way"), explained.join("\n"));
  });

  it("shows what each runner slot holds or would start, with the slot checks", () => {
    checkout([story("a", { status: "running" }), story("b"), story("g", { epic: "f.md" }), lone("c", { priority: 5, after: ["g"] })]);
    assert.deepEqual(cli("next", "--slots").lines, ["parallel 1 (default, no settings file)", "slot 1: a (e.md, p1, areas tooling) under way"]);
    assert.deepEqual(cli("next", "--slots", "--parallel", "2", "--count", "2").lines, [
      "parallel 2 (--parallel)",
      "slot 1: a (e.md, p1, areas tooling) under way",
      "slot 2: g (f.md, p1, areas tooling) next, sharing area tooling with a",
      "then:",
      "1. b (e.md, p1)",
      "2. c (lone, p5)",
    ]);
    assert.match(cli("next", "--slots", "--parallel", "2", "--explain").lines.join("\n"), /b +blocked same epic as a/);
    const settings = join(root, "tmp/state/queues/runner.settings.json");
    mkdirSync(join(settings, ".."), { recursive: true });
    writeFileSync(settings, JSON.stringify({ stories: 1, parallel: 2 }));
    assert.equal(cli("next", "--slots").lines[0], "parallel 2 (settings file)");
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
    assert.ok(fallback.includes("    fallback: c, the plain pick, shares area tooling with b under way"));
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

  it("bug O: passes over a story under way in the cloud in --slots and --count, as plain next does", () => {
    checkout([story("a"), story("g", { epic: "f.md" }), lone("c", { priority: 5 })]);
    seedCloud(root, "a");
    assert.deepEqual(cli("next").lines, ["g (f.md, p1)"]);
    assert.deepEqual(cli("next", "--slots", "--parallel", "2").lines.slice(1), ["slot 1: g (f.md, p1, areas tooling) next, sharing area tooling with a", "slot 2: c (lone, p5, areas tooling) next, sharing area tooling with g"]);
    assert.deepEqual(cli("next", "--count", "3").lines, ["1. g (f.md, p1)", "2. c (lone, p5)", "then no story is ready"]);
  });

  it("bug P: puts a story held at todo off its slot, as the runner does, and counts it for the slot checks", () => {
    checkout([lone("x", { status: "running" }), story("b"), story("h"), lone("c", { priority: 5 })], { h: { held: { by: "x", paths: ["src/a.ts"], why: "footprint", at: "2026-12-07" } } });
    assert.deepEqual(cli("next", "--slots", "--parallel", "2").lines.slice(1), ["slot 1: x (lone, p1, areas tooling) under way", "slot 2: c (lone, p5, areas tooling) next, sharing area tooling with x", "off slot: h (e.md, p1) held for x"]);
    assert.deepEqual(cli("next", "--count", "1").lines, [
      "under way: x (lone, p1)",
      "under way: h (e.md, p1), held off a slot for x",
      "assuming x ends first (the one story in a slot); after it, every story under way counts as merged",
      "1. b (e.md, p1)",
    ]);
  });

  it("bug P: counts a story in the cloud for the slot checks, but not a held one against the story it waits for", () => {
    checkout([story("a"), story("b"), lone("c", { priority: 5 })]);
    seedCloud(root, "a");
    assert.deepEqual(cli("next", "--slots", "--parallel", "2").lines.slice(1), ["slot 1: c (lone, p5, areas tooling) next, sharing area tooling with a", "slot 2: free: no story passes the slot checks"]);
    const held = { by: ["b"], why: "same epic as b", since: "2026-12-07T00:00:00Z", ceiling: null };
    seedCloud(root, "a", { held });
    assert.deepEqual(cli("next", "--slots", "--parallel", "2").lines.slice(1), ["slot 1: b (e.md, p1, areas tooling) next, sharing area tooling with a", "slot 2: c (lone, p5, areas tooling) next, sharing area tooling with b"]);
  });

  it("lists the ready stories, all or in one epic", () => {
    checkout([story("a"), story("b", { after: ["a"] }), story("g", { epic: "f.md" }), lone("c")]);
    assert.deepEqual(cli("ready").lines.map((l) => l.split(/\s+/)[0]), ["a", "g", "c"]);
    assert.deepEqual(cli("ready", "--epic", "f").lines.map((l) => l.split(/\s+/)[0]), ["g"]);
    assert.deepEqual(cli("ready", "--epic", "r").lines, ["no story of r.md is ready"]);
  });

  it("shows one story's fields, blocks, unblocks and record", () => {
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
    assert.match(cli("show", "a").lines.join("\n"), /unblocks b/);
    assert.deepEqual(cli("show", "zz"), refused(["backlog: no story `zz`"], 2));
  });

  it("shows a story with no record as todo with no priority, and says it has none", () => {
    checkout([]);
    writeFileSync(join(root, STORIES_DIR, "n.md"), storyFileText(fileOf(lone("n"))));
    const out = cli("show", "n").lines;
    assert.equal(out[0], "n: todo, lone, no priority, size 1");
    assert.match(out.at(-1)!, /record +none/);
  });

  it("shows a finishing story's merge line from its journal entry", () => {
    checkout([story("f", { status: "finishing" })]);
    const good = storeFor(root).dump();
    const end = { step: "verify", main: "0123456789abcdef", tip: "fedcba9876543210", at: "2026-12-01T10:00:00Z" };
    seedDump(root, { stories: { f: { ...good.stories["f"]!, life: { status: "finishing", end } } }, epics: good.epics });
    assert.match(cli("show", "f").lines.join("\n"), /^ {2}merge +verify begun 2026-12-01T10:00:00Z \(main 0123456789ab, tip fedcba987654\)$/m);
  });

  it("show --json: the story's file fields, its record and its events, as one JSON object", () => {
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

  it("draws the top level by priority, each epic's stories nested", () => {
    checkout([story("g", { epic: "f.md" }), story("a"), story("b", { after: ["a"], status: "done" }), lone("c", { priority: 1.5 }), lone("d", { priority: null })]);
    const lines = cli("graph").lines;
    assert.deepEqual(
      lines.map((l) => l.trim().split(" ").slice(0, 2).join(" ")),
      ["epic e.md", "├─ a", "└─ b", "story c", "epic f.md", "└─ g", "story d"],
    );
    assert.match(lines[0]!, /\(p1, READY\)/);
    assert.match(lines[2]!, /done .*after a/);
    assert.deepEqual(cli("graph", "--epic", "f").lines.length, 2);
  });

  it("writes a Mermaid block with an edge for each after link", () => {
    checkout([story("a"), story("b", { after: ["a"] })]);
    const lines = cli("graph", "--mermaid").lines;
    assert.equal(lines[0], "```mermaid");
    assert.equal(lines.at(-1), "```");
    assert.ok(lines.includes("  s_a --> s_b"));
    assert.ok(lines.some((l) => l.includes('subgraph e0["e.md (p1)"]')));
  });
});

describe("backlog: new", () => {
  afterEach(cleanup);

  it("writes a story in an epic, in the canonical shape", () => {
    checkout([story("a")]);
    const { lines, code } = cli("new", "b", "--epic", "e", "--priority", "1.5", "--after", "a", "--part", "The second part.");
    assert.equal(code, 0);
    assert.match(lines[0]!, /wrote .*b\.md \(e\.md, p1\.5\)/);
    assert.equal(lines.length, 1);
    assert.deepEqual(fileAt("b"), { epic: "e.md", after: ["a"], related: [], size: null, defer_until: null, id: "b", body: "The second part.\n", done: false });
    assert.doesNotMatch(readFileSync(storyFile(root, "b"), "utf8"), /status|priority/);
    assert.deepEqual(storeFor(root).story(storyId("b")), { life: { status: "todo" }, priority: { value: 1.5, by: "user", at: SEED_AT }, skipRetro: false, created: SEED_AT, staged: {} });
    assert.deepEqual(storeFor(root).events().map((e) => [e.by, e.command]), [["user", { kind: "priority-set", subject: { kind: "story", id: "b" }, value: 1.5 }]]);
    // `new` writes no Done list, and a story without one is not ready (`hasDone`) until it has one.
    assert.deepEqual(cli("next", "--count", "2").lines, ["1. a (e.md, p1)", "then no story is ready"]);
    writeFileSync(storyFile(root, "b"), `${readFileSync(storyFile(root, "b"), "utf8")}\n## Definition of Done\n\n- The second part holds.\n`);
    assert.deepEqual(cli("next", "--count", "2").lines, ["1. a (e.md, p1)", "2. b (e.md, p1.5)"]);
  });

  it("writes a lone story whose body is the part, with no priority and no record", () => {
    checkout([]);
    assert.equal(cli("new", "c", "--part", "The whole spec.", "--areas", "workflow,tooling").code, 0);
    const text = readFileSync(storyFile(root, "c"), "utf8");
    assert.match(text, /^---\n\{\n  "epic": null,\n  "after": \[\],/);
    assert.match(text, /"defer_until": null,\n  "areas": \[\n    "workflow",\n    "tooling"\n  \]\n\}/);
    assert.ok(text.endsWith("---\nThe whole spec.\n"));
    assert.equal(storeFor(root).story(storyId("c")), null);
    assert.deepEqual(storeFor(root).events(), []);
  });

  it("sets an agent's priority as the agent's", () => {
    checkout([]);
    assert.equal(agentCli("new", "c", "--epic", "e", "--priority", "2").code, 0);
    assert.deepEqual(storeFor(root).story(storyId("c"))?.priority, { value: 2, by: "agent", at: SEED_AT });
  });

  it("writes a story's reload flag only when --reload is given", () => {
    checkout([]);
    assert.equal(cli("new", "r", "--reload", "--epic", "e").code, 0);
    assert.match(readFileSync(storyFile(root, "r"), "utf8"), /"defer_until": null,\n  "reload": true\n\}/);
    assert.equal(cli("new", "q", "--epic", "e").code, 0);
    assert.doesNotMatch(readFileSync(storyFile(root, "q"), "utf8"), /reload/);
  });

  it("writes a story's cloud flag only when --cloud is given, after reload", () => {
    checkout([]);
    assert.equal(cli("new", "c", "--cloud", "--epic", "e").code, 0);
    assert.match(readFileSync(storyFile(root, "c"), "utf8"), /"defer_until": null,\n  "cloud": true\n\}/);
    assert.equal(cli("new", "rc", "--reload", "--cloud", "--epic", "e").code, 0);
    assert.match(readFileSync(storyFile(root, "rc"), "utf8"), /"reload": true,\n  "cloud": true\n\}/);
    assert.equal(cli("new", "q", "--epic", "e").code, 0);
    assert.doesNotMatch(readFileSync(storyFile(root, "q"), "utf8"), /cloud/);
  });

  it("sets a story's skipped retro in the store, and never in its file, only when --skip-retro is given", () => {
    checkout([]);
    assert.equal(cli("new", "k", "--skip-retro", "--epic", "e").code, 0);
    assert.equal(storeFor(root).story(storyId("k"))?.skipRetro, true);
    assert.equal(cli("new", "gk", "--global", "--skip-retro", "--epic", "e").code, 0);
    assert.match(readFileSync(storyFile(root, "gk"), "utf8"), /"defer_until": null,\n  "global": true\n\}/);
    assert.equal(storeFor(root).story(storyId("gk"))?.skipRetro, true);
    assert.equal(cli("new", "q", "--epic", "e").code, 0);
    assert.equal(storeFor(root).story(storyId("q")), null);
    for (const id of ["k", "gk", "q"]) assert.doesNotMatch(readFileSync(storyFile(root, id), "utf8"), /skipRetro/);
    assert.deepEqual(storeFor(root).events().map((e) => e.command), [{ kind: "skip-retro-set", id: "k", on: true }, { kind: "skip-retro-set", id: "gk", on: true }]);
  });

  it("refuses a taken or bad id, an epic not ready, and an unknown after", () => {
    checkout([story("a")]);
    assert.match(cli("new", "a").lines[0]!, /story `a` exists/);
    assert.match(cli("new", "Bad").lines[0]!, /not a story id/);
    assert.match(cli("new", "b", "--epic", "zz").lines[0]!, /no epic `zz\.md`/);
    assert.match(cli("new", "b", "--epic", "r").lines[0]!, /epic `r\.md` is not ready/);
    assert.match(cli("new", "b", "--after", "x", "--epic", "e").lines[0]!, /names no story: x/);
    assert.match(cli("new", "b").lines[0]!, /story `b` needs `--areas` \(areas: language, engine, learner, workflow, tooling\)/);
    writeFileSync(join(root, EPICS_DIR, "n.md"), "# n\n\n**Status:** READY\n\n## Problem\n");
    assert.match(cli("new", "b", "--epic", "n").lines[0]!, /needs `--areas`: epic `n\.md` has no \*\*Areas:\*\* line/);
    assert.equal(existsSync(storyFile(root, "b")), false);
  });

  it("writes a story for an epic with no priority", () => {
    checkout([]);
    writeFileSync(join(root, EPICS_DIR, "n.md"), "# n\n\n**Status:** READY\n\n## Problem\n");
    assert.equal(cli("new", "b", "--epic", "n.md", "--areas", "language").code, 0);
    assert.match(cli("next", "--explain").lines.join("\n"), /epic n\.md \(no priority\): 1 open, not ready yet/);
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

const LEDGER = ["# Optimization ledger", "", "## Opportunities", "", "### slow-scan", "", "- **Cause:** a scan", "- **Status:** queued: t", "", "## Entries", ""].join("\n");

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

  it("passes over a standing epic with nothing ready, and names no refill", () => {
    standingCheckout([]);
    rmSync(join(root, EPICS_DIR, "e.md"));
    assert.deepEqual(cli("next").lines, ["no story is open"]);
    const explained = cli("next", "--explain").lines;
    assert.deepEqual(explained, ["epic s.md (p4, standing): passed over, standing, nothing ready", "no story is ready"]);
  });

  it("runs a written refill story by its priority, ends --count at it, and starts no story beside it", () => {
    const refill = lone("s-refill-2026-12-05", { priority: 0.5, kind: "refill", standing: "s.md" });
    standingCheckout([refill, lone("l", { priority: 2 })]);
    rmSync(join(root, EPICS_DIR, "e.md"));
    assert.deepEqual(cli("next").lines, ["s-refill-2026-12-05 (lone, p0.5)"]);
    assert.deepEqual(cli("next", "--count", "3").lines, ["1. s-refill-2026-12-05 (lone, p0.5)", "the list ends at the refill"]);
    assert.deepEqual(cli("next", "--slots", "--parallel", "2", "--count", "3").lines, [
      "parallel 2 (--parallel)",
      "slot 1: s-refill-2026-12-05 (lone, p0.5, areas tooling) next",
      "slot 2: free: no story starts beside a refill",
    ]);
  });

  it("lists a standing epic with no priority under --explain when no story is open", () => {
    standingCheckout([]);
    rmSync(join(root, EPICS_DIR, "e.md"));
    seedPriority(root, { kind: "epic", id: epicFile("s.md") }, null, "user");
    assert.deepEqual(cli("next").lines, ["no story is open"]);
    const explained = cli("next", "--explain");
    assert.equal(explained.code, 0);
    assert.equal(explained.lines[0], "no story is open");
    assert.match(explained.lines.join("\n"), /epic s\.md \(no priority, standing\)/);
  });

  it("writes a story's kind, audit label and opportunity", () => {
    standingCheckout([]);
    assert.equal(cli("new", "m", "--epic", "s", "--kind", "move", "--audit", "auto", "--opportunity", "slow-scan", "--areas", "tooling").code, 0);
    const s = fileAt("m");
    assert.deepEqual([s.kind, s.audit, s.opportunity, storeFor(root).story(storyId("m"))], ["move", "auto", "slow-scan", null]);
    assert.match(readFileSync(storyFile(root, "m"), "utf8"), /"defer_until": null,\n  "areas": \[\n    "tooling"\n  \],\n  "kind": "move",\n  "audit": "auto",\n  "opportunity": "slow-scan"\n\}\n---/);
  });

  it("refuses a kind the epic lacks, auto for a review kind, a bad audit label and a bad key", () => {
    standingCheckout([]);
    assert.match(cli("new", "m", "--epic", "s", "--kind", "zz").lines[0]!, /has no kind `zz` \(kinds: move, algorithm\)/);
    assert.match(cli("new", "m", "--epic", "s", "--kind", "algorithm", "--audit", "auto").lines[0]!, /`algorithm` is `review`/);
    assert.match(cli("new", "m", "--epic", "s", "--audit", "auto").lines[0]!, /needs a kind whose tier is `auto`/);
    assert.match(cli("new", "m", "--audit", "maybe").lines[0]!, /--audit wants one of auto, review, not "maybe"/);
    assert.match(cli("new", "m", "--opportunity", "Bad Key", "--areas", "tooling").lines[0]!, /ledger cause key/);
    assert.equal(existsSync(storyFile(root, "m")), false);
  });
});

describe("backlog: turn-down", () => {
  afterEach(cleanup);

  const standing = (id: string, spec: StorySpec = {}) => story(id, { epic: "s.md", priority: null, kind: "move", audit: "auto", ...spec });

  it("reads its arguments", () => {
    assert.deepEqual(parseArgs(["turn-down", "a", "too big", "--reverted"]), { command: "turn-down", id: "a", reason: "too big", reverted: true });
    assert.throws(() => parseArgs(["turn-down", "a"]), /missing <reason>/);
    assert.throws(() => parseArgs(["turn-down", "a", "r", "--epic", "e"]), /unknown flag --epic/);
  });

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

  it("refuses a story started, one named in after, a lone story, and an unknown id, and writes nothing", () => {
    const stories = [standing("p", { status: "planned" }), standing("r", { status: "running" }), standing("g", { status: "finishing" }), standing("d", { status: "done" })];
    standingCheckout([...stories, standing("a"), standing("b", { after: ["a"] }), standing("c", { after: ["a"] }), lone("l")]);
    const before = [epicText(), ledgerText()];
    for (const [id, status] of [["p", "planned"], ["r", "running"], ["g", "finishing"]] as const)
      assert.deepEqual(cli("turn-down", id, "no"), refused([`backlog: story \`${id}\` is ${status}: only a story that has not started is turned down`], 2));
    assert.match(cli("turn-down", "d", "no").lines[0]!, /is done: .*takes `--reverted`/);
    assert.deepEqual(cli("turn-down", "a", "no").lines, ["backlog: story `a` is named in `after` by b, c"]);
    assert.match(cli("turn-down", "l", "no").lines[0]!, /is a lone story/);
    assert.match(cli("turn-down", "zz", "no").lines[0]!, /no story `zz`/);
    for (const id of ["p", "r", "g", "d", "a", "l"]) assert.ok(existsSync(storyFile(root, id)) && storeFor(root).story(storyId(id)), id);
    assert.deepEqual([epicText(), ledgerText()], before);
    assert.deepEqual(storeFor(root).events(), []);
  });

  it("refuses an epic with no Turned down section and an opportunity the ledger lacks, and writes nothing", () => {
    standingCheckout([story("a"), standing("o", { opportunity: "no-such-key" })]);
    assert.match(cli("turn-down", "a", "no").lines[0]!, /epic `e\.md` has no `## Turned down` section/);
    const before = epicText();
    assert.match(cli("turn-down", "o", "no").lines[0]!, /no opportunity no-such-key/);
    assert.equal(epicText(), before);
    assert.ok(existsSync(storyFile(root, "a")) && existsSync(storyFile(root, "o")));
  });

  it("with --reverted, keeps a done auto story, records it and sets its kind's tier to review", () => {
    standingCheckout([standing("d", { status: "done", opportunity: "slow-scan" })]);
    const { lines, code } = cli("turn-down", "d", "broke the build", "--reverted");
    assert.equal(code, 0, lines.join("\n"));
    assert.ok(existsSync(storyFile(root, "d")));
    const text = epicText();
    assert.match(text, /- \S+, `d`, `move`, reverted: broke the build\n/);
    assert.match(text, /\| `move` \| review \| moves only \|/);
    assert.match(text, /\| `algorithm` \| review \| same output \|/);
    assert.match(ledgerText(), /- \*\*Status:\*\* dismissed/);
  });

  it("with --reverted, refuses a story not done, one labelled review, and one with no kind", () => {
    standingCheckout([standing("t"), standing("v", { status: "done", audit: "review" }), standing("k", { status: "done", kind: undefined })]);
    const before = epicText();
    assert.match(cli("turn-down", "t", "no", "--reverted").lines[0]!, /is todo, `auto`: `--reverted` records a done `auto` story/);
    assert.match(cli("turn-down", "v", "no", "--reverted").lines[0]!, /is done, `review`: `--reverted`/);
    assert.match(cli("turn-down", "k", "no", "--reverted").lines[0]!, /names no kind/);
    assert.equal(epicText(), before);
  });

  it("deletes a refill not started, with its record, and writes no Turned down line; a plain story still gets its line", () => {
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
  });

  it("refuses a refill that has started, by its status or its takenUp, and writes nothing", () => {
    standingCheckout([standing("rr", { kind: "refill", status: "running" }), standing("rt", { kind: "refill" })], { rt: { takenUp: "2026-12-01T00:00:00Z" } });
    const before = epicText();
    for (const id of ["rr", "rt"]) {
      assert.deepEqual(cli("turn-down", id, "no"), refused([`backlog: refill ${id} has started`], 2));
      assert.ok(existsSync(storyFile(root, id)) && storeFor(root).story(storyId(id)), id);
    }
    assert.equal(epicText(), before);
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

  const SOURCE = "docs/backlog/follow-ups.md";
  const ITEMS_LINE = "**Items** (`docs/backlog/follow-ups.md`):";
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
    checkout([
      story("d", { status: "done", body: `The part.\n\n${ITEMS_LINE}\n\n- 2026-12-05 (\`a.md\` P1): "fix the dead link in \`y.md\`"\n\n**Definition of Done:** it passes.\n` }),
      story("t", {
        body: `The part.\n\n${ITEMS_LINE}\n\n- 2026-12-06 (retro of \`b.md\`): “a long item continued here”\n\nThen a paragraph.\n\n- 2026-12-07 (user): "quoted only outside a list"\n`,
      }),
    ]);
    writeFileSync(join(root, EPICS_DIR, "follow-ups.md"), `# Follow-ups\n\n**Status:** READY\n**Standing:** stories 40\n**Source:** \`${SOURCE}\`\n\n## Problem\n`);
    writeFileSync(join(root, SOURCE), SOURCE_LINES.join("\n"));
    return root;
  }

  const sourceText = () => readFileSync(join(root, SOURCE), "utf8");

  it("reads its flag", () => {
    assert.deepEqual(parseArgs(["follow-ups-prune", "--write"]), { command: "follow-ups-prune", write: true, stale: false });
    assert.deepEqual(parseArgs(["follow-ups-prune"]), { command: "follow-ups-prune", write: false, stale: false });
    assert.deepEqual(parseArgs(["follow-ups-prune", "--stale"]), { command: "follow-ups-prune", write: false, stale: true });
    assert.throws(() => parseArgs(["follow-ups-prune", "--write", "--stale"]), /not both/);
    assert.throws(() => parseArgs(["follow-ups-prune", "x"]), /unexpected argument "x"/);
  });

  it("lists the items a story quotes in an Items list and writes nothing without --write", () => {
    pruneCheckout();
    const out = cli("follow-ups-prune");
    assert.equal(out.code, 0);
    assert.deepEqual(out.lines, ["2026-12-05 (`a.md` P1): quoted by d", "2026-12-06 (retro of `b.md`): quoted by t", `2 item(s) of ${SOURCE} a story already quotes`]);
    assert.equal(sourceText(), SOURCE_LINES.join("\n"));
  });

  it("with --write, removes the quoted items and keeps every other line byte for byte", () => {
    pruneCheckout();
    const out = cli("follow-ups-prune", "--write");
    assert.equal(out.code, 0);
    assert.equal(out.lines.at(-1), "removed 2");
    const kept = SOURCE_LINES.filter((_, i) => ![8, 10, 11].includes(i));
    assert.equal(sourceText(), kept.join("\n"));
    assert.match(sourceText(), /rename `z` in `w\.ts`/, "an item no story quotes stays");
    assert.match(sourceText(), /quoted only outside a list/, "an item quoted outside an Items list stays");
    assert.deepEqual(cli("follow-ups-prune", "--write").lines, [`0 item(s) of ${SOURCE} a story already quotes`, "removed 0"]);
  });

  it("with --stale, lists items naming only deleted paths with the deleting commit, and repeats, and writes nothing", () => {
    pruneCheckout();
    mkdirSync(join(root, "scripts"), { recursive: true });
    writeFileSync(join(root, "scripts/brief.ts"), "// gone\n");
    writeFileSync(join(root, "scripts/kept.ts"), "// here\n");
    commitCheckout();
    must("rm", "-q", "scripts/brief.ts");
    must("commit", "-q", "-m", "delete brief");
    const deleted = must("rev-parse", "--short", "HEAD");
    const items = [
      "## Items",
      "",
      "- 2026-12-01 (`a.md` P1): `scripts/brief.ts` misreads a plan",
      "- 2026-12-01 (`a.md` P2): `docs/x.md` still cites `scripts/brief.ts`",
      "- 2026-12-02 (`b.md` P1): `scripts/kept.ts` is 1,600 lines, past the ceiling",
      "- 2026-12-03 (`c.md` P1): `view-spell.test.ts:113` fails",
      "- 2026-12-04 (`d.md` P1): `scripts/kept.ts` is 1600 lines",
      "- 2026-12-05 (`e.md` P1): again `view-spell.test.ts:113` fails",
      "",
    ];
    writeFileSync(join(root, SOURCE), items.join("\n"));
    const out = cli("follow-ups-prune", "--stale");
    assert.equal(out.code, 0);
    assert.deepEqual(out.lines, [
      `item 1, 2026-12-01 (\`a.md\` P1): likely obsolete, scripts/brief.ts deleted in ${deleted}`,
      "item 5, 2026-12-04 (`d.md` P1): repeat of item 3",
      "item 6, 2026-12-05 (`e.md` P1): repeat of item 4",
      `3 item(s) of ${SOURCE} likely stale`,
    ]);
    assert.equal(sourceText(), items.join("\n"));
  });

  it("says so and exits 0 when the epic is missing or names no Source file", () => {
    checkout([]);
    assert.deepEqual(cli("follow-ups-prune"), { lines: ["no standing epic `follow-ups.md` that is `READY`"], errors: [], code: 0 });
    writeFileSync(join(root, EPICS_DIR, "follow-ups.md"), "# Follow-ups\n\n**Status:** READY\n**Standing:** stories 40\n\n## Problem\n");
    assert.deepEqual(cli("follow-ups-prune"), { lines: ["epic `follow-ups.md` has no **Source:** line"], errors: [], code: 0 });
  });
});

describe("backlog: migrate", () => {
  afterEach(cleanup);

  it("takes `--write`, no other flag and no argument", () => {
    assert.deepEqual(parseArgs(["migrate"]), { command: "migrate", write: false });
    assert.deepEqual(parseArgs(["migrate", "--write"]), { command: "migrate", write: true });
    assert.throws(() => parseArgs(["migrate", "--force"]), /unknown flag --force/);
    assert.throws(() => parseArgs(["migrate", "x"]), /unexpected argument "x"/);
  });

  /**
   * The files as they were before the store, in a new folder that is no git repository: a story's status, priority
   * and `skipRetro` in its frontmatter, the rest of its state in a file beside it, an epic's priority on its
   * **Priority:** line, the epics in the old folders, each with the **Status:** keyword its folder meant. No store is
   * seeded for them.
   */
  function oldFiles(): void {
    root = tempCheckout("backlog-cli-");
    for (const [rel, priority, status] of [[`${EPICS_DIR}/e.md`, 1, "READY"], [`${EPICS_DIR}/f.md`, 2, "READY"], [`${EPICS_DIR}/r.md`, 3, "REFINING"]] as const) {
      mkdirSync(join(root, rel, ".."), { recursive: true });
      writeFileSync(join(root, rel), `# ${rel}\n\n**Status:** ${status}\n**Priority:** ${priority}\n\n## Problem\n`);
    }
    mkdirSync(join(root, STORIES_DIR), { recursive: true });
    const old = (id: string, front: Record<string, unknown>): void =>
      writeFileSync(join(root, STORIES_DIR, `${id}.md`), `---\n${JSON.stringify({ epic: "e.md", after: [], related: [], size: 1, defer_until: null, ...front }, null, 2)}\n---\nThe part.\n\n## Definition of Done\n\n- The part is done.\n`);
    old("a", { status: "todo", priority: 2 });
    old("b", { status: "todo", priority: null, skipRetro: true });
    old("c", { status: "planned", epic: null, priority: 1.5 });
    writeFileSync(join(root, STORIES_DIR, "c.state.json"), JSON.stringify({ phases: ["1", "2"], phase: "1" }));
  }

  it("exits 2 on `--write` in a folder that is no git checkout, and writes nothing", () => {
    const bare = mkdtempSync(join(tmpdir(), "backlog-cli-"));
    const { lines, code } = run(["migrate", "--write"], bare, {});
    assert.equal(code, 2);
    assert.equal(lines.length, 1);
    assert.match(lines[0]!, /^backlog: .* is not a checkout: it has no \.git$/);
    assert.deepEqual(readdirSync(bare), []);
    rmSync(bare, { recursive: true, force: true });
  });

  it("moves the files into a store with `--write`, in one commit, the four views reading the same", () => {
    oldFiles();
    commitCheckout();
    const head = must("rev-parse", "HEAD");
    const out = cli("migrate", "--write");
    try {
      assert.equal(out.code, 0, out.lines.join("\n"));
      assert.equal(out.lines.at(-1), "`next --explain`, `next --count 10`, `refine`, `the runner's --status` read the same before and after");
      assert.match(out.lines.at(-2)!, /^cut the moved values from 3 story file\(s\) and 3 epic\(s\) and deleted 1 state file\(s\), in commit /);
      assert.ok(existsSync(join(root, ".git", "backlog", "store.db")));
      assert.equal(must("rev-parse", "HEAD~1"), head);
      assert.equal(must("status", "--porcelain"), "");
      assert.deepEqual(storeFor(root).story(storyId("c"))?.life, { status: "planned", phases: ["1", "2"], phase: "1" });
      assert.deepEqual([storeFor(root).story(storyId("a"))?.priority?.value, storeFor(root).story(storyId("b"))?.skipRetro, storeFor(root).epic(epicFile("f.md"))?.priority?.value], [2, true, 2]);
      assert.deepEqual(parseStoryFile(storyId("b"), readFileSync(join(root, STORIES_DIR, "b.md"), "utf8"), false).legacy, []);
      assert.ok(!existsSync(join(root, STORIES_DIR, "c.state.json")));
      // The commands read the store the move left for the checkout.
      assert.deepEqual(cli("next"), { lines: ["when c ends: a (e.md, p2)"], errors: [], code: 0 });
      assert.deepEqual(cli("migrate", "--write").code, 0);
    } finally {
      if (out.code === 0) storeFor(root).close();
    }
  });

  it("reports a checkout that is no git repository, every priority undated, and exits 0", () => {
    oldFiles();
    const out = cli("migrate");
    assert.deepEqual(out.lines, [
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
    ]);
    assert.equal(out.code, 0);
  });
});

/** Runs git in the checkout and returns what it printed; fails the test when git does. */
function must(...args: string[]): string {
  const r = git(root, ...args);
  assert.ok(r.ok, `git ${args.join(" ")}: ${r.out}`);
  return r.out;
}

/** Makes the checkout a git repository of its own, its files committed on `main`, with a local identity and no hooks. */
function commitCheckout(): void {
  must("init", "-q", "-b", "main");
  for (const [key, value] of [["user.name", "Test"], ["user.email", "test@example.com"], ["commit.gpgsign", "false"], ["core.hooksPath", "/dev/null"]] as const) must("config", key, value);
  must("add", "-A");
  must("commit", "-q", "-m", "fixture");
}

/** Every event of the checkout's store as its writer and its command. */
const written = () => storeFor(root).events().map((e) => [e.by, e.command]);

describe("backlog: priority", () => {
  afterEach(cleanup);

  it("reads its arguments, and refuses a missing one, a bad priority and a writer that is none", () => {
    assert.deepEqual(parseArgs(["priority", "a", "1.5"]), { command: "priority", subject: { kind: "story", id: "a" }, value: 1.5, by: null });
    assert.deepEqual(parseArgs(["priority", "e.md", "none", "--by", "auditor"]), { command: "priority", subject: { kind: "epic", id: "e.md" }, value: null, by: "auditor" });
    assert.throws(() => parseArgs(["priority", "a"]), /missing <value>/);
    assert.throws(() => parseArgs(["priority", "a", "high"]), /<value> wants a number such as 2 or 1\.5/);
    assert.throws(() => parseArgs(["priority", "a", "1", "--by", "nobody"]), /--by wants one of user, ui, agent, runner, runner-carryover, auditor, watcher, here, not "nobody"/);
    assert.throws(() => parseArgs(["priority", "a", "1", "--by"]), /--by needs a value/);
  });

  it("sets a story's and an epic's priority, and takes one away, one event each", () => {
    checkout([story("a")]);
    assert.deepEqual(cli("priority", "a", "2.5"), { lines: ["set story a to p2.5, by user"], errors: [], code: 0 });
    assert.deepEqual(storeFor(root).story(storyId("a"))?.priority, { value: 2.5, by: "user", at: SEED_AT });
    assert.deepEqual(cli("priority", "f.md", "none"), { lines: ["set epic f.md to no priority, by user"], errors: [], code: 0 });
    assert.equal(storeFor(root).epic(epicFile("f.md"))?.priority, null);
    assert.deepEqual(cli("priority", "a", "none"), { lines: ["set story a to no priority, by user"], errors: [], code: 0 });
    assert.equal(storeFor(root).story(storyId("a"))?.priority, null);
    assert.deepEqual(written(), [
      ["user", { kind: "priority-set", subject: { kind: "story", id: "a" }, value: 2.5 }],
      ["user", { kind: "priority-set", subject: { kind: "epic", id: "f.md" }, value: null }],
      ["user", { kind: "priority-set", subject: { kind: "story", id: "a" }, value: null }],
    ]);
  });

  it("names the writer from the environment, or as `--by` says", () => {
    checkout([story("a")]);
    const by = () => storeFor(root).story(storyId("a"))?.priority?.by;
    assert.equal(cli("priority", "a", "2").code, 0);
    assert.equal(by(), "user");
    assert.deepEqual(agentCli("priority", "a", "3"), { lines: ["set story a to p3, by agent"], errors: [], code: 0 });
    assert.equal(by(), "agent");
    assert.equal(cli("priority", "a", "4", "--by", "ui").code, 0);
    assert.equal(by(), "ui");
    assert.equal(cli("priority", "a", "5", "--by", "agent").code, 0);
    assert.equal(by(), "agent");
    assert.equal(agentCli("priority", "a", "6", "--by", "auditor").code, 0);
    assert.equal(by(), "auditor");
    assert.equal(agentCli("priority", "e.md", "7").code, 0);
    assert.deepEqual(storeFor(root).epic(epicFile("e.md"))?.priority, { value: 7, by: "agent", at: SEED_AT });
    assert.equal(written().length, 6);
  });

  it("refuses `--by user` and `--by ui` in a Claude Code session, and writes nothing", () => {
    checkout([story("a")]);
    for (const who of ["user", "ui"]) {
      for (const subject of ["a", "e.md"]) {
        const { lines, code } = agentCli("priority", subject, "9", "--by", who);
        assert.equal(code, 2);
        assert.deepEqual(lines, [`backlog: \`--by ${who}\` is refused in a Claude Code session (\`CLAUDECODE\` is set): an agent sets a priority as \`agent\``]);
      }
    }
    assert.deepEqual(written(), []);
    assert.equal(storeFor(root).story(storyId("a"))?.priority?.value, 1);
  });

  it("refuses a story or an epic with no file, and a writer that is none, and writes nothing", () => {
    checkout([story("a")]);
    assert.deepEqual(cli("priority", "zz", "1"), refused(["backlog: no story `zz`"], 2));
    const dotted = cli("priority", "../a", "1");
    assert.equal(dotted.code, 2);
    assert.equal(dotted.lines[0], "backlog: not a story id: `../a`");
    assert.deepEqual(cli("priority", "zz.md", "1"), refused(["backlog: no epic `zz.md` in an epic folder"], 2));
    const bad = cli("priority", "a", "1", "--by", "nobody");
    assert.equal(bad.code, 2);
    assert.match(bad.lines.join("\n"), /^backlog: --by .*nobody/);
    assert.deepEqual(written(), []);
    assert.equal(storeFor(root).story(storyId("zz")), null);
    assert.equal(storeFor(root).epic(epicFile("zz.md")), null);
  });

  it("stages the priority of a story `main` does not have on the story whose run branch wrote it, and makes no commit", () => {
    checkout([story("a", { status: "running" })]);
    commitCheckout();
    must("checkout", "-q", "-b", "run/a");
    assert.equal(cli("new", "c", "--epic", "e").code, 0);
    const head = must("rev-parse", "HEAD");
    assert.deepEqual(agentCli("priority", "c", "2"), { lines: ["staged story c's p2 on a, by agent: it is set when a is done"], errors: [], code: 0 });
    assert.equal(storeFor(root).story(storyId("c")), null, "a story main does not have gets no record");
    assert.deepEqual(storeFor(root).story(storyId("a"))?.staged, { c: { value: 2, by: "agent", at: SEED_AT } });
    // A story `main` has is set on its own record, from a run branch too.
    assert.deepEqual(agentCli("priority", "a", "3"), { lines: ["set story a to p3, by agent"], errors: [], code: 0 });
    assert.deepEqual(cli("new", "d", "--epic", "e", "--priority", "4").lines.slice(1), ["staged its priority on a, to be set when a is done"]);
    assert.deepEqual(written(), [
      ["agent", { kind: "priority-staged", id: "a", story: "c", value: 2 }],
      ["agent", { kind: "priority-set", subject: { kind: "story", id: "a" }, value: 3 }],
      ["user", { kind: "priority-staged", id: "a", story: "d", value: 4 }],
    ]);
    assert.equal(must("rev-parse", "HEAD"), head);
    assert.equal(must("rev-list", "--count", "--all"), "1");
    // Off a run branch no story holds the file, so the priority is the story's own.
    must("checkout", "-q", "main");
    assert.deepEqual(cli("priority", "c", "5"), { lines: ["set story c to p5, by user"], errors: [], code: 0 });
    assert.deepEqual(storeFor(root).story(storyId("c"))?.priority, { value: 5, by: "user", at: SEED_AT });
  });
});

describe("backlog: resume", () => {
  afterEach(cleanup);

  it("reads one story id", () => {
    assert.deepEqual(parseArgs(["resume", "a"]), { command: "resume", id: "a" });
    for (const argv of [["resume"], ["resume", "a", "b"]]) assert.throws(() => parseArgs(argv), /missing <id>|unexpected argument "b"/);
  });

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

describe("backlog: skip-retro", () => {
  afterEach(cleanup);

  it("reads a story id and `on` or `off`", () => {
    assert.deepEqual(parseArgs(["skip-retro", "a", "on"]), { command: "skip-retro", id: "a", on: true });
    assert.deepEqual(parseArgs(["skip-retro", "a", "off"]), { command: "skip-retro", id: "a", on: false });
    for (const argv of [["skip-retro"], ["skip-retro", "a"], ["skip-retro", "a", "yes"], ["skip-retro", "a", "on", "b"]]) {
      assert.throws(() => parseArgs(argv), /missing <id>|missing <state>|<state> wants one of on, off, not "yes"|unexpected argument "b"/);
    }
    assert.throws(() => parseArgs(["skip-retro", "a", "on", "--by", "ui"]), /unknown flag --by/);
  });

  it("sets and clears a story's skipped retro in the store, one event each, as whoever runs it", () => {
    checkout([story("a")]);
    assert.deepEqual(cli("skip-retro", "a", "on"), { lines: ["story a skips its retro and optimize, by user"], errors: [], code: 0 });
    assert.equal(storeFor(root).story(storyId("a"))?.skipRetro, true);
    assert.deepEqual(agentCli("skip-retro", "a", "off"), { lines: ["story a runs its retro and optimize, by agent"], errors: [], code: 0 });
    assert.equal(storeFor(root).story(storyId("a"))?.skipRetro, false);
    assert.deepEqual(written(), [["user", { kind: "skip-retro-set", id: "a", on: true }], ["agent", { kind: "skip-retro-set", id: "a", on: false }]]);
    assert.doesNotMatch(readFileSync(storyFile(root, "a"), "utf8"), /skipRetro/);
  });

  it("refuses a story whose retro has run, and one with no file, and writes nothing", () => {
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
  });
});

describe("backlog: decide", () => {
  afterEach(cleanup);

  const FIRST = "Pick A or B.\n\n   **Recommendation (high):** A.";
  const PARK = {
    at: "2026-12-09T09:00:00.000Z",
    by: "phase" as const,
    phase: phaseName("1"),
    decisions: [
      { n: 1, text: FIRST, recommendation: "A.", confidence: "high" as const },
      { n: 2, text: "Name the flag.", recommendation: null, confidence: null },
    ],
  };

  /** A checkout that is a git repo, with story `a` parked on PARK and, when `epicToo`, epic `e.md` parked on its first decision. */
  function parkedCheckout(epicToo = false): void {
    checkout([story("a", { body: `The part.\n\n## Open decisions\n\n1. ${FIRST}\n\n2. Name the flag.\n` })]);
    assert.ok(git(root, "init", "-q", "-b", "main").ok);
    for (const [k, v] of [["user.name", "t"], ["user.email", "t@t"], ["commit.gpgsign", "false"], ["core.hooksPath", "/dev/null"]] as const) assert.ok(git(root, "config", k, v).ok);
    assert.ok(git(root, "add", "-A").ok);
    assert.ok(git(root, "commit", "-q", "-m", "fixture").ok);
    assert.ok(storeFor(root).apply({ kind: "parked", subject: { kind: "story", id: "a" }, park: PARK }, "runner").ok);
    if (epicToo) assert.ok(storeFor(root).apply({ kind: "parked", subject: { kind: "epic", id: "e.md" }, park: { ...PARK, by: "planner", decisions: [PARK.decisions[0]!] } }, "runner").ok);
  }

  it("reads a target, a number and an answer, `--accept` or `--accept-all`, and `--by`", () => {
    assert.deepEqual(parseArgs(["decide", "a", "2", "yes"]), { command: "decide", target: "a", n: 2, answer: { text: "yes" }, by: null });
    assert.deepEqual(parseArgs(["decide", "e.md", "1", "--accept", "--by", "ui"]), { command: "decide", target: "e.md", n: 1, answer: { accept: true }, by: "ui" });
    assert.deepEqual(parseArgs(["decide", "a", "--accept-all"]), { command: "decide", target: "a", n: "all", answer: { accept: true }, by: null });
    for (const argv of [["decide"], ["decide", "a"], ["decide", "a", "1"], ["decide", "a", "1", "x", "y"], ["decide", "a", "1", "--accept-all"], ["decide", "a", "1", "x", "--accept"]]) {
      assert.throws(() => parseArgs(argv), /missing <target>|unexpected argument "y"|give <n> "<answer>", <n> --accept, or --accept-all alone/, argv.join(" "));
    }
    assert.throws(() => parseArgs(["decide", "a", "0", "x"]), /<n> wants a whole number above 0, not "0"/);
    assert.throws(() => parseArgs(["decide", "a", "1", " "]), /<answer> wants an answer that is not empty/);
    assert.throws(() => parseArgs(["decide", "a", "--accept", "--accept-all"]), /do not go together/);
    assert.throws(() => parseArgs(["decide", "a", "1", "x", "--by", "bot"]), /--by wants one of/);
  });

  it("commits the answer, records it, and adds nothing when run again", () => {
    parkedCheckout();
    const first = cli("decide", "a", "1", "--accept");
    assert.equal(first.code, 0, first.lines.join("\n"));
    assert.equal(first.lines[0], "answered decision 1 of story a, by user");
    assert.match(first.lines[1]!, /^ {2}committed [0-9a-f]{12}$/);
    assert.match(readFileSync(storyFile(root, "a"), "utf8"), /\*\*User decision \(\d{4}-\d{2}-\d{2}\):\*\* A\./);
    assert.deepEqual(cli("decide", "a", "1", "B"), { lines: ["story a: nothing to record", "  decision 1 answered already", "  no commit: the file holds the answers"], errors: [], code: 0 });
    assert.equal(storeFor(root).events().filter((e) => e.command.kind === "decision-answered").length, 1);
    assert.deepEqual(cli("decide", "a", "3", "x"), refused(["backlog: story `a`'s park has decisions 1 to 2, not 3"], 2));
    assert.deepEqual(cli("decide", "a", "2", "--accept"), refused(["backlog: decision 2 has no recommendation to accept"], 2));
    const last = cli("decide", "a", "2", "name it quiet");
    assert.equal(last.code, 0, last.lines.join("\n"));
    assert.equal(last.lines.at(-1), "  the park is lifted");
  });

  it("refuses `--by user` in a Claude Code session, and a target with no park", () => {
    parkedCheckout();
    assert.deepEqual(agentCli("decide", "a", "1", "--accept", "--by", "user"), refused(["backlog: `--by user` is refused in a Claude Code session (`CLAUDECODE` is set): an agent answers as `agent`"], 2));
    assert.deepEqual(cli("decide", "e.md", "1", "x"), refused(["backlog: epic `e.md` is not parked"], 2));
    assert.deepEqual(cli("decide", "zz", "1", "x"), refused(["backlog: no story `zz`"], 2));
    assert.equal(storeFor(root).events().filter((e) => e.command.kind === "decision-answered").length, 0);
  });

  it("`show` prints the story's park and its epic's, each decision with its recommendation, confidence and answer", () => {
    parkedCheckout(true);
    assert.equal(cli("decide", "a", "1", "A, plainly").code, 0);
    const shown = cli("show", "a");
    assert.equal(shown.code, 0);
    const lines = shown.lines;
    const at = lines.indexOf("  parked   by phase (P1), 2026-12-09T09:00:00.000Z");
    assert.ok(at > 0, lines.join("\n"));
    assert.equal(lines[at + 1], "    1. Pick A or B.");
    assert.equal(lines[at + 2], "       recommendation A. (high)");
    assert.match(lines[at + 3]!, /^ {7}answer A, plainly, \d{4}-\d{2}-\d{2}T/);
    assert.deepEqual(lines.slice(at + 4, at + 7), ["    2. Name the flag.", "       recommendation none", "       answer none"]);
    assert.deepEqual(lines.slice(at + 7), [
      "  epic e.md parked by planner (P1), 2026-12-09T09:00:00.000Z",
      "    1. Pick A or B.",
      "       recommendation A. (high)",
      "       answer none",
    ]);
  });
});

describe("backlog: state-log", () => {
  afterEach(cleanup);

  it("reads at most one story id or epic file", () => {
    assert.deepEqual(parseArgs(["state-log"]), { command: "state-log", of: null });
    assert.deepEqual(parseArgs(["state-log", "a"]), { command: "state-log", of: { kind: "story", id: "a" } });
    assert.deepEqual(parseArgs(["state-log", "e.md"]), { command: "state-log", of: { kind: "epic", id: "e.md" } });
    assert.throws(() => parseArgs(["state-log", "a", "b"]), /unexpected argument "b"/);
  });

  it("prints each event's sequence, time, writer, subject and command, all of them or one subject's", () => {
    checkout([story("a")]);
    assert.deepEqual(cli("state-log"), { lines: ["no events"], errors: [], code: 0 });
    assert.equal(cli("priority", "a", "2").code, 0);
    assert.equal(agentCli("priority", "e.md", "1.5").code, 0);
    assert.equal(cli("skip-retro", "a", "on").code, 0);
    const [first, second, third] = storeFor(root).events().map((e) => e.seq);
    const lines = [
      `${first}  ${SEED_AT}  user  story a  priority-set {"value":2}`,
      `${second}  ${SEED_AT}  agent  epic e.md  priority-set {"value":1.5}`,
      `${third}  ${SEED_AT}  user  story a  skip-retro-set {"on":true}`,
    ];
    assert.deepEqual([first, second, third], [1, 2, 3]);
    assert.deepEqual(cli("state-log"), { lines, errors: [], code: 0 });
    assert.deepEqual(cli("state-log", "a").lines, [lines[0], lines[2]]);
    assert.deepEqual(cli("state-log", "e.md").lines, [lines[1]]);
    assert.deepEqual(cli("state-log", "zz").lines, ["no events about story zz"]);
    assert.equal(storeFor(root).events().length, 3, "reading the log adds nothing to it");
    assert.equal(existsSync(join(root, "tmp")), false);
  });

  it("prints a long log's newest events and writes them all to a file under tmp/logs", () => {
    checkout([story("a")]);
    for (let n = 1; n <= 42; n++) assert.equal(cli("priority", "a", String(n)).code, 0);
    const { lines, code } = cli("state-log", "a");
    assert.equal(code, 0);
    assert.equal(lines[0], "42 events about story a; the last 40 follow, and all of them are in tmp/logs/backlog-state-log.txt");
    assert.equal(lines.length, 41);
    assert.match(lines[1]!, /  story a  priority-set \{"value":3\}$/);
    assert.match(lines[40]!, /  story a  priority-set \{"value":42\}$/);
    const all = readFileSync(join(root, "tmp", "logs", "backlog-state-log.txt"), "utf8").trimEnd().split("\n");
    assert.equal(all.length, 42);
    assert.deepEqual(all.slice(2), lines.slice(1));
  });
});

describe("backlog: backup and restore", () => {
  afterEach(cleanup);

  /** The database a restore builds: in the checkout's own git folder, which no other clone shares. */
  const database = () => join(root, ".git", "backlog", "store.db");

  it("take no flag and no argument", () => {
    for (const command of ["backup", "restore"]) {
      assert.deepEqual(parseArgs([command]), { command });
      assert.throws(() => parseArgs([command, "--write"]), /unknown flag --write/);
      assert.throws(() => parseArgs([command, "x"]), /unexpected argument "x"/);
    }
  });

  it("backs the store up to origin, and restores it into a clone with no database", () => {
    checkout([story("a")]);
    commitCheckout();
    const origin = join(root, "origin.git");
    must("init", "-q", "--bare", "-b", "main", origin);
    must("remote", "add", "origin", origin);
    assert.equal(cli("priority", "a", "2").code, 0);
    const head = must("rev-parse", "HEAD");
    const first = cli("backup");
    assert.match(first.lines.join("\n"), /^snapshot committed \([0-9a-f]{12}\), pushed to origin$/);
    assert.equal(first.code, 0);
    const snapshot = must("rev-parse", "refs/backlog/state");
    assert.equal(git(origin, "rev-parse", "refs/backlog/state").out, snapshot);
    assert.deepEqual(cli("backup"), { lines: [`snapshot unchanged (${snapshot.slice(0, 12)}), pushed to origin`], errors: [], code: 0 });
    assert.equal(must("rev-parse", "HEAD"), head, "a backup commits nothing on the branch");
    assert.equal(written().length, 1, "and adds no event");

    assert.equal(existsSync(database()), false);
    assert.deepEqual(cli("restore"), { lines: ["restored the store from the snapshot: stories 1, epics 3, events 1"], errors: [], code: 0 });
    assert.equal(existsSync(database()), true);
    const again = cli("restore");
    assert.equal(again.code, 1);
    assert.match(again.lines.join("\n"), /^backlog: there is already a store at .*store\.db; a restore never replaces one$/);
  });

  it("reports a backup origin did not take, and a restore with no snapshot, and exits 1", () => {
    checkout([story("a")]);
    commitCheckout();
    const out = cli("backup");
    assert.equal(out.code, 1);
    assert.match(out.lines[0]!, /^backlog: snapshot committed \([0-9a-f]{12}\), not pushed: the push failed$/);
    assert.ok(out.lines.length > 1, "git's message follows");
    must("update-ref", "-d", "refs/backlog/state");
    const none = cli("restore");
    assert.equal(none.code, 1);
    assert.match(none.lines.join("\n"), /^backlog: could not fetch the snapshot from origin: /);
    assert.equal(existsSync(database()), false);
  });

  it("backs nothing up from a checkout with no store of its own", () => {
    root = tempCheckout("backlog-cli-");
    writeFileSync(join(root, "a.txt"), "a\n");
    commitCheckout();
    const { lines, code } = cli("backup");
    assert.equal(code, 2);
    assert.match(lines.join("\n"), /^backlog: (there is no backlog store at |no backlog store was provided for )/);
    assert.equal(must("for-each-ref", "refs/backlog/"), "");
  });
});

describe("backlog: done", () => {
  /** A git checkout of `stories`, all committed, with lone story `a`'s handoff and an unrelated change left dirty. */
  function doneCheckout(stories: Story[], ledger?: string): void {
    checkout(stories);
    if (ledger !== undefined) {
      mkdirSync(join(root, LEDGER_REL, ".."), { recursive: true });
      writeFileSync(join(root, LEDGER_REL), ledger);
    }
    mkdirSync(join(root, "docs/plans/active"), { recursive: true });
    writeFileSync(join(root, "docs/plans/active/a.md"), "# a\n");
    writeFileSync(join(root, "TODO.md"), "before\n");
    writeFileSync(join(root, ".gitignore"), "tmp/\n.claude/worktrees/\n");
    assert.ok(git(root, "init", "-q", "-b", "main").ok);
    for (const [k, v] of [["user.name", "t"], ["user.email", "t@t"], ["commit.gpgsign", "false"], ["core.hooksPath", "/dev/null"]] as const) assert.ok(git(root, "config", k, v).ok);
    assert.ok(git(root, "add", "-A").ok);
    assert.ok(git(root, "commit", "-q", "-m", "fixture").ok);
    writeFileSync(join(root, "TODO.md"), "after\n");
  }
  const must = (...args: string[]): string => {
    const r = git(root, ...args);
    assert.ok(r.ok, r.out);
    return r.out.trim();
  };

  it("reads a story id, a reason and `--by`", () => {
    assert.deepEqual(parseArgs(["done", "a", " built by hand "]), { command: "done", id: "a", reason: "built by hand", by: null });
    assert.deepEqual(parseArgs(["done", "a", "r", "--by", "agent"]), { command: "done", id: "a", reason: "r", by: "agent" });
    for (const argv of [["done"], ["done", "a"], ["done", "a", " "], ["done", "a", "r", "s"]]) assert.throws(() => parseArgs(argv), CliRefusal, argv.join(" "));
    assert.throws(() => parseArgs(["done", "a", "r", "--by", "bot"]), /--by wants one of/);
  });

  it("moves the story file to done/, deletes its handoff, commits those alone, and records it done with the reason", () => {
    doneCheckout([lone("a"), story("b")]);
    const r = cli("done", "a", "built and merged by hand");
    assert.equal(r.code, 0, r.lines.join("\n"));
    assert.equal(r.lines[0], "story a is done, by user: built and merged by hand");
    assert.match(r.lines[1]!, new RegExp(`^ {2}committed [0-9a-f]{12}: ${STORIES_DIR}/a\\.md → ${DONE_STORIES_DIR}/a\\.md, deleted docs/plans/active/a\\.md$`));
    assert.equal(r.lines.length, 2);
    assert.ok(existsSync(join(root, DONE_STORIES_DIR, "a.md")) && !existsSync(join(root, STORIES_DIR, "a.md")) && !existsSync(join(root, "docs/plans/active/a.md")));
    assert.equal(must("log", "-1", "--format=%s"), `a: done by hand, its story file moved to ${DONE_STORIES_DIR}/ and its handoff deleted`);
    assert.deepEqual(must("show", "--no-renames", "--name-only", "--format=", "HEAD").split("\n").sort(), [`${DONE_STORIES_DIR}/a.md`, `${STORIES_DIR}/a.md`, "docs/plans/active/a.md"]);
    assert.equal(must("status", "--porcelain"), "M TODO.md", "an unrelated change stays uncommitted");
    assert.equal(storeFor(root).story(storyId("a"))?.life.status, "done");
    const event = storeFor(root).events().at(-1)!;
    assert.deepEqual([event.command, event.by], [{ kind: "marked-done", id: "a", reason: "built and merged by hand" }, "user"]);
    assert.deepEqual(cli("done", "a", "again"), refused(["backlog: story `a` is done already"], 2));
  });

  it("sets the story's ledger opportunity to done in the same commit, and says so when the ledger refuses", () => {
    doneCheckout([lone("a", { opportunity: "slow-scan" }), lone("b", { opportunity: "no-such-key" })], LEDGER);
    const r = cli("done", "a", "built by hand");
    assert.equal(r.code, 0, r.lines.join("\n"));
    assert.match(r.lines[1]!, /, ledger opportunity slow-scan set to done$/);
    assert.match(ledgerText(), /- \*\*Status:\*\* done\n/);
    assert.equal(must("log", "-1", "--format=%s"), `a: done by hand, its story file moved to ${DONE_STORIES_DIR}/ and its handoff deleted and its ledger opportunity slow-scan set to done`);
    assert.ok(must("show", "--name-only", "--format=", "HEAD").split("\n").includes(LEDGER_REL.replace(/\\/g, "/")));
    assert.equal(must("status", "--porcelain"), "M TODO.md");
    const refused = cli("done", "b", "built by hand");
    assert.equal(refused.code, 0, refused.lines.join("\n"));
    assert.match(refused.lines.at(-1)!, /^ {2}could not set its ledger opportunity no-such-key to done \(.*no opportunity no-such-key\): set it by hand with `npm run -s optimization-ledger -- --set no-such-key done`$/);
    assert.equal(storeFor(root).story(storyId("b"))?.life.status, "done");
  });

  it("makes no commit for a story whose file is in done/ already, and names a finished epic", () => {
    doneCheckout([story("e1"), lone("a")]);
    rmSync(join(root, "docs/plans/active/a.md"));
    renameSync(join(root, STORIES_DIR, "e1.md"), join(root, DONE_STORIES_DIR, "e1.md"));
    must("add", "-A", STORIES_DIR, DONE_STORIES_DIR, "docs/plans");
    must("commit", "-q", "-m", "by hand");
    const head = must("rev-parse", "HEAD");
    assert.deepEqual(agentCli("done", "e1", "merged by hand"), {
      lines: ["story e1 is done, by agent: merged by hand", `  no commit: its file is in ${DONE_STORIES_DIR}/ and it has no handoff`, "  epic e.md is finished: close it with `npm run backlog -- close-epic e.md`"],
      errors: [],
      code: 0,
    });
    assert.equal(must("rev-parse", "HEAD"), head);
    assert.equal(storeFor(root).story(storyId("e1"))?.life.status, "done");
  });

  /** Story `a`'s run worktree on `run/a`, with one commit, merged into main when `merged`. */
  function runWorktree(merged: boolean): string {
    const dir = join(root, ".claude/worktrees/a");
    must("worktree", "add", "-q", dir, "-b", "run/a");
    writeFileSync(join(dir, "built.txt"), "built\n");
    must("-C", dir, "add", "built.txt");
    must("-C", dir, "commit", "-q", "-m", "build a");
    if (merged) must("merge", "-q", "--ff-only", "run/a");
    return dir;
  }

  it("deletes the run state in its commit, folds the worktree's run state, and removes the worktree and its merged branch", () => {
    doneCheckout([lone("a")]);
    mkdirSync(join(root, "docs/plans/run-state/a"), { recursive: true });
    writeFileSync(join(root, "docs/plans/run-state/a/state.json"), "{}\n");
    must("add", "docs/plans/run-state");
    must("commit", "-q", "-m", "run state");
    const dir = runWorktree(true);
    const fire = JSON.stringify({ t: "2026-12-10T10:00:00.000Z", hook: "h", kind: "nudge", session: "s" });
    mkdirSync(join(dir, "tmp/state"), { recursive: true });
    writeFileSync(join(dir, "tmp/state/hook-fires.jsonl"), `${fire}\n`);
    const r = cli("done", "a", "built by hand");
    assert.equal(r.code, 0, r.lines.join("\n"));
    assert.match(r.lines[1]!, /, deleted docs\/plans\/active\/a\.md, deleted docs\/plans\/run-state\/a\/$/);
    assert.deepEqual(r.lines.slice(2), ["  fold-run-state: full-runs.jsonl 0 → 0, rate-limits.jsonl 0 → 0, hook-fires.jsonl 0 → 1, 0 phase reports copied", "  removed worktree .claude/worktrees/a", "  deleted branch run/a"]);
    assert.equal(readFileSync(join(root, "tmp/state/hook-fires.jsonl"), "utf8"), `${fire}\n`);
    assert.ok(!existsSync(dir) && !existsSync(join(root, "docs/plans/run-state/a")));
    assert.ok(!git(root, "rev-parse", "--verify", "--quiet", "refs/heads/run/a").ok);
    assert.match(must("log", "-1", "--format=%s"), /its handoff deleted and its run state deleted$/);
  });

  it("keeps a worktree with untracked work and a branch main lacks commits of, and still marks the story done", () => {
    doneCheckout([lone("a")]);
    const dir = runWorktree(false);
    writeFileSync(join(dir, "notes.txt"), "unsaved\n");
    const r = cli("done", "a", "built by hand");
    assert.equal(r.code, 0, r.lines.join("\n"));
    assert.match(r.lines[2]!, /^ {2}kept worktree \.claude\/worktrees\/a: git worktree remove refused: .*untracked/);
    assert.match(r.lines[3]!, /^ {2}kept branch run\/a: git branch -d refused: .*used by worktree/);
    assert.ok(existsSync(join(dir, "notes.txt")) && git(root, "rev-parse", "--verify", "--quiet", "refs/heads/run/a").ok);
    assert.equal(storeFor(root).story(storyId("a"))?.life.status, "done");
  });

  it("keeps a branch with commits main lacks when there is no worktree", () => {
    doneCheckout([lone("a")]);
    must("worktree", "remove", runWorktree(false));
    const r = cli("done", "a", "built by hand");
    assert.equal(r.code, 0, r.lines.join("\n"));
    assert.match(r.lines.at(-1)!, /^ {2}kept branch run\/a: git branch -d refused: .*not fully merged/);
    assert.equal(r.lines.length, 3);
  });

  it("refuses `--by user` in a Claude Code session and a story it does not have, and writes nothing", () => {
    doneCheckout([lone("a")]);
    const head = must("rev-parse", "HEAD");
    assert.deepEqual(agentCli("done", "a", "r", "--by", "user"), refused(["backlog: `--by user` is refused in a Claude Code session (`CLAUDECODE` is set): an agent marks a story done as `agent`"], 2));
    assert.deepEqual(cli("done", "zz", "r"), refused(["backlog: no story `zz`"], 2));
    assert.equal(must("rev-parse", "HEAD"), head);
    assert.equal(storeFor(root).events().filter((e) => e.command.kind === "marked-done").length, 0);
  });
});
