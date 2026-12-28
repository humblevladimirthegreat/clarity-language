// The `--retro` view's pieces on synthetic analyses and a synthetic main checkout built here (no real transcripts):
// each section's cap, the procedure misses over a page built here, the phase reports' lines, and the epic's stories
// that skipped their retro.
import assert from "node:assert/strict";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, before, describe, it } from "node:test";

import { replay } from "./git-replay.ts";
import { at, retroCheckout, SCENES } from "./git-scenes/token-report-retro.ts";
import { parsePage } from "./procedure-sections.ts";
import type { Analysis, Flag, Gap, HookFire, ToolCallRow } from "./token-report-parse.ts";
import { machineStopLines, reportLines, retroCallLines, retroFlagLines, retroGapLines, retroHookLines, retroMissLines, retroShapeLines, skippedLines, skippedStories } from "./token-report-retro.ts";
import { resolveStory, type StoryRun } from "./token-report-story.ts";
import { tempCheckout } from "./temp-checkout.ts";
import type { MainCheckout } from "./checkouts.ts";

/** A transcript's analysis with only the fields the sections read. */
function fake(id: string, over: Partial<Analysis>): Analysis {
  return { id, session: `s-${id}`, sub: true, desc: `unit ${id}`, type: "worker", n: 1, cost: 0, gaps: [], flags: [], toolCalls: [], ...over } as unknown as Analysis;
}

const gap = (minutes: number): Gap => ({ start: at("10:00"), end: at("11:00"), ms: minutes * 60_000, before: { n: minutes, kind: "bash other", label: `before ${minutes}` }, after: null, running: [] });
const flag = (cost: number): Flag => ({ kind: "big-read", calls: [cost], cost, note: `read ${cost}` });
const call = (n: number, cost: number, over: Partial<ToolCallRow> = {}): ToolCallRow =>
  ({ n, name: "Bash", input: { command: "ls" }, kind: "bash other", tok: 10, ctx: 1000, msgCost: cost, ownCost: cost, msgId: `m${n}`, carry: 0, label: `call ${n}`, ...over }) as unknown as ToolCallRow;

describe("token-report --retro caps", () => {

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

describe("token-report --retro machine stops", () => {
  const session = (role: string, phase: string | null, start: string, end: string) => ({ id: role, role, phase, start, end });
  const run = { sessions: [session("phase-owner", "1", "2026-12-23T10:06:00Z", "2026-12-23T12:26:00Z"), session("retro", null, "2026-12-23T12:30:00Z", "2026-12-23T13:00:00Z")] } as unknown as StoryRun;
  const sample = (t: string, intervalS?: number, ended?: true) => ({ t, intervalS, cores: 12, stories: [], slotsHeld: 0, overload: [], ...(ended && { ended }) });

  it("names each stop with its length, start and phase, and prints no section without one", () => {
    assert.deepEqual(machineStopLines(run, [], [sample("2026-12-23T12:25:34.335Z", 7189.3), sample("2026-12-23T12:50:00Z", 600)]), [
      "\n## Machine stops",
      "  no load sample for 119.8 min from 2026-12-23 10:25, inside phase P1: the machine or the runner stopped; the phase's minutes and lock waits include it",
      "  no load sample for 10.0 min from 2026-12-23 12:40, inside no phase: the machine or the runner stopped",
    ]);
    // A runner that did not outlive the stop left no `intervalS`; one that ended as asked marked its last line.
    const restarted = (ended?: true) => machineStopLines(run, [], [sample("2026-12-23T11:00:00Z", 30, ended), sample("2026-12-23T11:45:00Z")]);
    assert.deepEqual([restarted().length, restarted()[1]?.slice(0, 53), restarted(true)], [2, "  no load sample for 45.0 min from 2026-12-23 11:00, ", []]);
    assert.deepEqual(machineStopLines(run, [], [sample("2026-12-23T12:25:34.335Z"), sample("2026-12-23T12:26:04Z", 30)]), []);
    assert.deepEqual(machineStopLines({ ...run, sessions: [] }, [], [sample("2026-12-23T12:25:34.335Z", 7189.3)]), []);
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
    const main = fake("b", { sub: false, session: "0123456789abcdef", toolCalls: [procedure(1, "things sort"), call(2, 0, { name: "Read", input: { file_path: join(root, FILE), offset: 8, limit: 5 } })] });
    assert.ok(tokens["writing"]! < tokens["sorting"]! && tokens["sorting"]! < tokens["filing"]!);
    assert.deepEqual(retroMissLines([worker, main], root), [
      "\n## Procedure misses (3): agent, call, page and section, size, how it was read, what left it out",
      `  worker unit a · #2 · ${FILE}#sorting · ~${tokens["sorting"]}t · procedure things#sorting · left out by procedure things write`,
      `  worker unit a · #3 · ${FILE}#filing · ~${tokens["filing"]}t · procedure things#filing · left out by procedure things write`,
      `  main 01234567 · #2 · ${FILE}#writing · ~${tokens["writing"]}t · Read lines 8-12 · left out by procedure things sort`,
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
  let remove = () => {};
  before(() => ({ root, projects, remove } = retroCheckout()));
  after(() => remove());

  it("lists each phase report's Outcome, Inefficient and Same fix again line", () => {
    const dir = join(root, "tmp", "state", "full-runs");
    writeFileSync(join(dir, "current-phase-1.md"), "# Phase 1\n\n**Outcome:** DONE\n\n**Inefficient:** a worker reread the plan twice.\n\n- Same fix again: root-cause/splices.md\n");
    writeFileSync(join(dir, "current-phase-2.md"), "# Phase 2\n\nNo fields.\n");
    const lines = reportLines([join(dir, "current-phase-1.md"), join(dir, "current-phase-2.md")]);
    assert.equal(lines[1], "  current-phase-1: DONE · Inefficient: a worker reread the plan twice. · Same fix again: root-cause/splices.md");
    assert.equal(lines[2], "  current-phase-2: no outcome · Inefficient: none · Same fix again: none");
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
    // The cluster growth section lists the commits on any ref: here none, in a repo with no commit.
    const lines = replay(SCENES, "noCommits").result;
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
