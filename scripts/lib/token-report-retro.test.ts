// The `--retro` view's pieces on synthetic analyses and a synthetic main checkout built here (no real transcripts):
// each section's cap, the procedure misses over a page built here, the phase reports' lines, and the epic's stories
// that skipped their retro.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, before, describe, it } from "node:test";

import type { Story, StoryState } from "./backlog.ts";
import { forgetStore } from "./backlog-store-for.ts";
import { phaseStep } from "./backlog-schemas.ts";
import { seedRoot } from "./backlog-store-seed.ts";
import { gitCalls, mockGit } from "./git-mock.ts";
import { phaseName, storyId } from "./plan-paths.ts";
import { parsePage } from "./procedure-sections.ts";
import type { Analysis, Flag, Gap, HookFire, ToolCallRow } from "./token-report-parse.ts";
import { keepCostliest, reportLines, retroCallLines, retroLines, retroFlagLines, retroGapLines, retroHookLines, retroMissLines, retroShapeLines, skippedLines, skippedStories } from "./token-report-retro.ts";
import { resolveStory } from "./token-report-story.ts";
import { tempCheckout } from "./temp-checkout.ts";
import type { MainCheckout } from "./checkouts.ts";

const at = (hhmm: string) => `2026-01-01T${hhmm}:00.000Z`;

/** A transcript's analysis with only the fields the sections read. */
function fake(id: string, over: Partial<Analysis>): Analysis {
  return { id, session: `s-${id}`, sub: true, desc: `unit ${id}`, type: "worker", n: 1, cost: 0, gaps: [], flags: [], toolCalls: [], ...over } as unknown as Analysis;
}

const gap = (minutes: number): Gap => ({ start: at("10:00"), end: at("11:00"), ms: minutes * 60_000, before: { n: minutes, kind: "bash other", label: `before ${minutes}` }, after: null, running: [] });
const flag = (cost: number): Flag => ({ kind: "big-read", calls: [cost], cost, note: `read ${cost}` });
const call = (n: number, cost: number, over: Partial<ToolCallRow> = {}): ToolCallRow =>
  ({ n, name: "Bash", input: { command: "ls" }, kind: "bash other", tok: 10, ctx: 1000, msgCost: cost, ownCost: cost, msgId: `m${n}`, carry: 0, label: `call ${n}`, ...over }) as unknown as ToolCallRow;

describe("token-report --retro caps", () => {
  it("keepCostliest keeps the highest-ranked rows in their own order and counts the rest", () => {
    assert.deepEqual(keepCostliest([3, 9, 1, 7, 5], 3, (x) => x), { kept: [9, 7, 5], left: 2 });
    assert.deepEqual(keepCostliest([3, 9], 3, (x) => x), { kept: [3, 9], left: 0 });
  });

  it("gaps: only those over 2 minutes, the longest up to the cap, then how many it left out", () => {
    const lines = retroGapLines([fake("a", { gaps: [gap(1), gap(3), gap(7)] }), fake("b", { gaps: [gap(5), gap(4), gap(6)] })], 3).join("\n");
    for (const m of [7, 6, 5]) assert.match(lines, new RegExp(`before: ${m} bash other`));
    for (const m of [1, 3, 4]) assert.doesNotMatch(lines, new RegExp(`before: ${m} bash other`));
    assert.match(lines, /… 2 more left out/);
    assert.doesNotMatch(retroGapLines([fake("a", { gaps: [gap(3)] })], 3).join("\n"), /left out/);
  });

  it("flags: the costliest candidates up to the cap, then how many it left out", () => {
    const lines = retroFlagLines([fake("a", { flags: [flag(10_000), flag(90_000)] }), fake("b", { flags: [flag(50_000), flag(20_000)] })], 2).join("\n");
    assert.match(lines, /read 90000/);
    assert.match(lines, /read 50000/);
    assert.doesNotMatch(lines, /read 10000|read 20000/);
    assert.match(lines, /… 2 more left out/);
  });

  it("calls: the costliest transcripts, costliest first, each with its costliest calls, and the transcripts left out", () => {
    const calls = (base: number) => [call(1, base), call(2, base * 3), call(3, base * 2)];
    const all = [fake("cheap", { cost: 1, toolCalls: calls(1000) }), fake("dear", { cost: 9, toolCalls: calls(5000) }), fake("mid", { cost: 5, toolCalls: calls(2000) })];
    const lines = retroCallLines(all, tmpdir(), 2, 2);
    const text = lines.join("\n");
    assert.match(lines[0]!, /The 2 costliest transcripts, each with its 2 costliest tool calls/);
    assert.ok(text.indexOf("unit dear") < text.indexOf("unit mid"));
    assert.doesNotMatch(text, /unit cheap/);
    assert.doesNotMatch(text, /call 1$/m);
    assert.match(text, /call 2$/m);
    assert.match(text, /… 1 rows left out \(--top 2\)/);
    assert.match(text, /… 1 more transcripts left out/);
  });

  it("recurring shapes: the most common up to the cap, then how many it left out", () => {
    const grep = (p: string, n: number) => call(n, 0, { name: "Grep", input: { pattern: p } as ToolCallRow["input"] });
    const subs = ["a", "b", "c"].map((id) => fake(id, { toolCalls: ["alpha", "beta", "gamma", "delta"].map((p, i) => grep(p, i + 1)) }));
    const lines = retroShapeLines(subs, 2).join("\n");
    assert.equal((lines.match(/^ +3 +3 {2}grep /gm) ?? []).length, 2);
    assert.match(lines, /… 2 more left out/);
  });

  it("hook fires: the most frequent hook and kind rows up to the cap, then how many it left out", () => {
    const fire = (hook: string): HookFire => ({ hook, kind: "deny", session: "s-a" });
    const fires = [...Array(4).fill(fire("one")), ...Array(3).fill(fire("two")), ...Array(2).fill(fire("three")), fire("four")];
    const lines = retroHookLines(fires, [fake("a", { sub: false })], 2).join("\n");
    assert.match(lines, /4 {2}one/);
    assert.match(lines, /3 {2}two/);
    assert.doesNotMatch(lines, /^ +\d+ {2}(three|four) /m);
    assert.match(lines, /… 2 more left out/);
    assert.match(lines, /agents with the most fires/);
    assert.deepEqual(retroHookLines([], []), ["\n## Hook fires", "  none"]);
  });
});

describe("token-report --retro procedure misses", () => {
  const FILE = ["docs", "meta", "procedures", "things.md"].join("/");
  const THINGS = [
    "# Things",
    "",
    "| Task | When |",
    "|------|------|",
    "| `write` | You write a thing. |",
    "| `sort` | You sort things. |",
    "",
    "## Writing",
    "<!-- when: task=write -->",
    "",
    "Short.",
    "",
    "## Sorting",
    "<!-- when: task=sort -->",
    "",
    "How to sort things, said twice. ".repeat(2),
    "",
    "## Filing",
    "<!-- when: task=sort -->",
    "",
    "How to file things, said six times. ".repeat(6),
    "",
  ].join("\n");
  const tokens = Object.fromEntries(parsePage(FILE, THINGS).sections.map((s) => [s.id, s.tokens]));
  const procedure = (n: number, args: string): ToolCallRow => call(n, 0, { input: { command: `npm run -s procedure -- ${args}` } });
  let root: MainCheckout;
  before(() => {
    root = tempCheckout("retro-misses-");
    mkdirSync(dirname(join(root, FILE)), { recursive: true });
    writeFileSync(join(root, FILE), THINGS);
  });
  after(() => rmSync(root, { recursive: true, force: true }));

  it("lists each miss with its transcript, call, section, size, read and what left it out, the largest up to the cap", () => {
    const worker = fake("a", { toolCalls: [procedure(1, "things write"), procedure(2, "things#sorting"), procedure(3, "things#filing")] });
    const main = fake("b", { sub: false, session: "0123456789abcdef", toolCalls: [procedure(1, "things sort"), call(2, 0, { name: "Read", input: { file_path: join(root, FILE), offset: 8, limit: 4 } })] });
    assert.ok(tokens["writing"]! < tokens["sorting"]! && tokens["sorting"]! < tokens["filing"]!);
    assert.deepEqual(retroMissLines([worker, main], root), [
      "\n## Procedure misses (3): agent, call, page and section, size, how it was read, what left it out",
      `  worker unit a · #2 · ${FILE}#sorting · ~${tokens["sorting"]}t · procedure things#sorting · left out by procedure things write`,
      `  worker unit a · #3 · ${FILE}#filing · ~${tokens["filing"]}t · procedure things#filing · left out by procedure things write`,
      `  main 01234567 · #2 · ${FILE}#writing · ~${tokens["writing"]}t · Read lines 8-11 · left out by procedure things sort`,
    ]);
    const capped = retroMissLines([main, worker], root, 2);
    assert.deepEqual(capped.slice(1).map((l) => l.split(" · ")[2] ?? l), [`${FILE}#sorting`, `${FILE}#filing`, "  … 1 more left out"]);
  });

  it("is one line when there is no miss", () => {
    const lines = retroMissLines([fake("a", { toolCalls: [procedure(1, "things#sorting"), call(2, 0)] })], root);
    assert.equal(lines.length, 1);
    assert.match(lines[0]!, /^\n## Procedure misses: none /);
  });
});

describe("token-report --retro reports and skipped stories", () => {
  let root: MainCheckout;
  let projects = "";
  before(() => {
    root = tempCheckout("retro-root-");
    projects = mkdtempSync(join(tmpdir(), "retro-projects-"));
    const done = join(root, "docs", "backlog", "done");
    const open = join(root, "docs", "backlog", "stories");
    mkdirSync(done, { recursive: true });
    mkdirSync(open, { recursive: true });
    const state = join(root, "tmp", "state");
    mkdirSync(state, { recursive: true });
    const runs: object[] = [];
    const stories: Story[] = [];
    const states: Record<string, StoryState> = {};
    /**
     * A story with one phase conductor session from `from` to `to`, recording `usd`, and a `retro` entry (skipped with
     * `skipped`): its file, and its record for the store, where its run is read from.
     */
    const story = (dir: string, id: string, epic: string | null, from: string, to: string, usd: number, skipped?: string) => {
      writeFileSync(join(dir, `${id}.md`), `---\n${JSON.stringify({ epic })}\n---\n\nBody.\n`);
      const retro = skipped === undefined ? { step: "retro" as const, points: 1 } : { step: "retro" as const, points: 0, usd: 0, skipped };
      stories.push({ id: storyId(id), status: dir === done ? "done" : "finishing", epic, priority: 1, after: [], related: [], size: null, defer_until: null, body: "Body.\n" });
      states[id] = { phases: ["1", "2"], spent: [{ step: phaseStep(phaseName("1")), points: 1 }, retro], sessions: [`${id}-s`] };
      runs.push({ proposal: `${id}.md`, phase: "1", session: `${id}-s`, start: at(from), end: at(to), exit: 0, cost_usd: usd });
    };
    story(done, "early-skip", "big.md", "08:00", "08:30", 1, "small: $1.00, no incident");
    story(done, "last-retro", "big.md", "09:00", "09:40", 5);
    story(done, "skip-one", "big.md", "10:00", "10:45", 2, "small: $2.00, no incident");
    story(done, "skip-two", "big.md", "11:00", "11:20", 3, "skipRetro on the story");
    story(done, "other-epic", "small.md", "12:00", "12:10", 4, "small: $4.00, no incident");
    story(done, "lone-skip", null, "12:00", "12:10", 4, "small: $4.00, no incident");
    story(open, "current", "big.md", "13:00", "13:30", 6);
    story(open, "alone", null, "13:00", "13:30", 6);
    writeFileSync(join(state, "full-runs.jsonl"), runs.map((r) => JSON.stringify(r)).join("\n") + "\n");
    mkdirSync(join(state, "full-runs"), { recursive: true });
    // The store is seeded, so reading a story's run asks git for no clone's store.
    seedRoot(root, stories, states);
  });
  after(() => {
    forgetStore(root);
    rmSync(root, { recursive: true, force: true });
    rmSync(projects, { recursive: true, force: true });
  });

  it("lists each phase report's Outcome and Inefficient line", () => {
    const dir = join(root, "tmp", "state", "full-runs");
    writeFileSync(join(dir, "current-phase-1.md"), "# Phase 1\n\n**Outcome:** DONE\n\n**Inefficient:** a worker reread the plan twice.\n");
    writeFileSync(join(dir, "current-phase-2.md"), "# Phase 2\n\nNo fields.\n");
    const lines = reportLines([join(dir, "current-phase-1.md"), join(dir, "current-phase-2.md")]);
    assert.equal(lines[1], "  current-phase-1: DONE · Inefficient: a worker reread the plan twice.");
    assert.equal(lines[2], "  current-phase-2: no outcome · Inefficient: none");
    assert.deepEqual(reportLines([]).slice(1), ["  none"]);
  });

  it("lists the epic's done stories that skipped their retro after its last recorded one, not before it", () => {
    const run = resolveStory(root, "current", projects);
    const skipped = skippedStories(root, run, projects);
    assert.deepEqual(
      skipped.map((s) => s.id),
      ["skip-one", "skip-two"],
    );
    const lines = skippedLines(run, skipped);
    assert.match(lines[0]!, /Skipped since the epic's last retro \(big\.md\)/);
    assert.equal(lines[1], "  skip-one: $2.00 · 45 min · 2 phases · 0 flags · skipped: small: $2.00, no incident");
    assert.equal(lines[2], "  skip-two: $3.00 · 20 min · 2 phases · 0 flags · skipped: skipRetro on the story");
  });

  it("follows the gaps between calls with the gaps between the run's sessions", () => {
    // The cluster growth section lists the commits on any ref (token-report-session-cost.test reads a real repo's):
    // here none, as git prints in a repo with no commit.
    const git = mockGit({ "log --all": "" });
    const run = resolveStory(root, "current", projects);
    const lines = retroLines({ run, analyses: [], readings: [], heavyRuns: [], fires: [], skipped: [], root, mainRoot: root, git });
    assert.deepEqual(gitCalls(git), ["log --all --abbrev=10 --format=%h%x00%aI%x00%s"]);
    const gaps = lines.findIndex((l) => l.startsWith("\n## Gaps over 2 min between calls"));
    assert.deepEqual(lines.slice(gaps + 1, gaps + 4), ["  none", "  Between the run's sessions, in no transcript (a hold, the queue, a relaunch), over 2 min (0): length, from, the sessions before and after", "  none"]);
    // The procedure misses follow the hook fires, then the file closure, the cluster growth, and the phase reports.
    const hooks = lines.indexOf("\n## Hook fires");
    assert.match(lines[hooks + 2]!, /^\n## Procedure misses: none /);
    assert.match(lines[hooks + 3]!, /^\n## File closure: reads by a later phase/);
    assert.equal(lines[hooks + 4], "  one phase: nothing to measure");
    assert.match(lines[hooks + 5]!, /^\n## Cluster growth: /);
    assert.equal(lines[hooks + 6], "  no cluster commits");
    assert.match(lines[hooks + 7]!, /^\n## Phase reports/);
  });

  it("prints no skipped section for a lone story", () => {
    const run = resolveStory(root, "alone", projects);
    assert.deepEqual(skippedStories(root, run, projects), []);
    assert.deepEqual(skippedLines(run, []), []);
  });

  it("throws, naming the file, on a done story whose front matter does not parse", () => {
    const broken = join(root, "docs", "backlog", "done", "broken.md");
    writeFileSync(broken, "---\n{ status: done\n---\n\nBody.\n");
    try {
      const run = resolveStory(root, "current", projects);
      assert.throws(() => skippedStories(root, run, projects), /broken\.md: front matter is not JSON/);
      writeFileSync(broken, "No front matter.\n");
      assert.throws(() => skippedStories(root, run, projects), /broken\.md: no front matter/);
    } finally {
      rmSync(broken);
    }
  });
});
