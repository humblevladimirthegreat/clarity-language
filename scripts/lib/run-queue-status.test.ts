import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, it } from "node:test";
import type { MainCheckout } from "./checkouts.ts";

import { type Backlog, loadBacklog, type Story, type StoryState, STORY_STATUSES } from "./backlog.ts";
import { storyFileText, type StoryFile } from "./backlog-files.ts";
import type { Park } from "./backlog-schemas.ts";
import { forgetStore, storeFor } from "./backlog-store-for.ts";
import { seedCloud, seedDump, seedRoot, seedState } from "./backlog-store-seed.ts";
import { DONE_STORIES_DIR, EPICS_DIR, STORIES_DIR, phaseName, storyId } from "./plan-paths.ts";
import { type BacklogStoryView, backlogView, statusLines } from "./run-queue-status.ts";
import { tempCheckout } from "./temp-checkout.ts";
import { phaseStep } from "./backlog-schemas.ts";

let root: MainCheckout;

/** What the store of `root` is seeded with: every story put so far, each one's state, and each epic's priority. */
let world: { stories: Story[]; states: Record<string, StoryState>; epics: Record<string, number | null> } = { stories: [], states: {}, epics: {} };

type StorySpec = Partial<Omit<Story, "id" | "body">> & { body?: string };

/** A story in an epic unless `epic: null`; ready by default (todo, priority 1). */
function story(id: string, spec: StorySpec = {}): Story {
  const { body, ...front } = spec;
  return { status: "todo", epic: "e.md", priority: 1, after: [], related: [], size: 1, defer_until: null, ...front, id: storyId(id), body: body ?? "The part.\n\n## Definition of Done\n\n- The part is done.\n" };
}

const lone = (id: string, spec: StorySpec = {}): Story => story(id, { epic: null, body: "The spec.\n\n**Design authority:** *none*.\n\n## Definition of Done\n\n- The spec holds.\n", ...spec });

/** A plan of two phases with the first to run, which a `planned` or `running` story's state must hold. */
const PLAN = { phases: ["1", "2"], phase: "1" };

/**
 * Puts story `s` in the backlog of `root`: its file, with no state in it and in `done/` for a done story, and its
 * record in the store, with `state` as its lifecycle. A story put again replaces the one before.
 */
function put(s: Story, state?: StoryState): void {
  const done = s.status === "done";
  const dir = join(root, done ? DONE_STORIES_DIR : STORIES_DIR);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, `${s.id}.md`), storyFileText({ ...s, done } as unknown as StoryFile));
  world.stories = [...world.stories.filter((x) => x.id !== s.id), s];
  if (state) world.states[s.id] = state;
  else delete world.states[s.id];
  seedRoot(root, world.stories, world.states, world.epics);
}

/** Gives the story `id`, put before, `state` as its lifecycle in the store. */
function setState(id: string, state: StoryState): void {
  world.states[id] = state;
  seedRoot(root, world.stories, world.states, world.epics);
}

/** Writes epic `name` to `ready/` with `header` under its status line, and gives its record `priority`. */
function putEpic(name: string, priority: number | null, header = ""): void {
  mkdirSync(join(root, EPICS_DIR), { recursive: true });
  writeFileSync(join(root, EPICS_DIR, name), `# ${name}\n\n**Status:** READY\n${header}\n## Problem\n`);
  if (priority !== null) world.epics[name] = priority;
  seedRoot(root, world.stories, world.states, world.epics);
}

/** The backlog of `root` as it loads, on the day the fixtures' dates are written for. */
function load(): Backlog {
  const backlog = loadBacklog(root, new Date());
  backlog.today = "2026-12-05";
  return backlog;
}

/**
 * Runs `body` with a `git` that writes down what it was asked and prints nothing, alone on the PATH, and gives the
 * list: one line for each git `body` started, whatever module started it.
 */
function gitsRun(body: () => void): string[] {
  const bin = mkdtempSync(join(tmpdir(), "run-queue-status-bin-"));
  const calls = join(bin, "calls");
  writeFileSync(calls, "");
  writeFileSync(join(bin, "git"), `#!/bin/sh\necho "$@" >> "${calls}"\n`, { mode: 0o755 });
  const path = process.env["PATH"];
  process.env["PATH"] = bin;
  try {
    body();
    return readFileSync(calls, "utf8").split("\n").filter(Boolean);
  } finally {
    process.env["PATH"] = path;
    rmSync(bin, { recursive: true, force: true });
  }
}

/** An epic at p2 with a story that spent some points and a story after it, and a lone story at p1. */
function checkout(): Backlog {
  root = tempCheckout("run-queue-status-");
  putEpic("e.md", 2);
  put(story("a"), {
    spent: [
      { step: "planning", points: 1.5, usd: 2.5 },
      { step: phaseStep(phaseName("1")), points: null },
      { step: "plan check", points: 0.25, usd: 0.75 },
    ],
  });
  put(story("b", { priority: 2, after: ["a"], size: null }));
  put(lone("z"));
  return load();
}

const noLedger = (): string => join(root, "no-ledger.md");

/**
 * Sets `park` on story `id`'s record, or on epic `epic`'s (made with no priority when it has none), in the store
 * seeded for `root`. A later `put` or `setState` seeds the store again, so a park is set last.
 */
function parkIn(subject: { id: string } | { epic: string }, park: Park): void {
  const dump = storeFor(root).dump();
  if ("id" in subject) {
    const record = storeFor(root).story(storyId(subject.id))!;
    dump.stories[subject.id] = { ...record, life: { ...record.life, park } };
  } else dump.epics[subject.epic] = { ...(dump.epics[subject.epic] ?? { priority: null, created: null }), park };
  seedDump(root, dump);
}

/** A park a phase raised, with two decisions: the first open with a recommendation, the second answered. */
const TWO: Park = {
  at: "2026-12-04T00:00:00Z",
  by: "phase",
  phase: phaseName("1"),
  decisions: [
    { n: 1, text: "Which form does the list take?\n\nMore on it.", recommendation: "the short one\nwhy", confidence: "high" },
    { n: 2, text: "Keep the old name?", recommendation: null, confidence: null, answer: { text: "yes, keep it", accepted: false, at: "2026-12-04T01:00:00Z" } },
  ],
};

/** A park a phase raised, its one decision answered, so it is lifted. */
const LIFTED: Park = {
  at: "2026-12-01T00:00:00Z",
  by: "phase",
  phase: phaseName("1"),
  decisions: [{ n: 1, text: "Which form?", recommendation: null, confidence: null, answer: { text: "the short one", accepted: false, at: "2026-12-02T00:00:00Z" } }],
  lifted: "2026-12-02T00:00:00Z",
};

/** A park the planner raised, with one open decision. */
const PLANNER: Park = { at: "2026-12-04T00:00:00Z", by: "planner", decisions: [{ n: 1, text: "Split the epic?", recommendation: "split it", confidence: "low" }] };

const TWO_LINES = ["    decision 1: Which form does the list take?; recommends the short one (high)", "    decision 2: Keep the old name?; answered: yes, keep it"];

describe("run-queue status", () => {
  afterEach(() => {
    forgetStore(root);
    if (root) rmSync(root, { recursive: true, force: true });
    world = { stories: [], states: {}, epics: {} };
  });

  it("orders the top-level items by priority, a lone story before a later epic", () => {
    const view = backlogView(checkout(), noLedger());
    assert.deepEqual(
      view.items.map((i) => [i.kind, i.name, i.priority, i.stories.map((s) => s.id)]),
      [
        ["story", "z", 1, ["z"]],
        ["epic", "e.md", 2, ["a", "b"]],
      ],
    );
    assert.deepEqual(view.opportunities, []);
    const e = view.items[1]!;
    assert.deepEqual([e.standing, e.refill, e.notReady], [false, null, false]);
  });

  it("gives a standing epic's open refill, refusal and last outcome, in the view and on its `--status` head", () => {
    root = tempCheckout("run-queue-status-");
    const standing = "**Standing:** stories 5\n";
    putEpic("s.md", 3, standing);
    putEpic("t.md", 4, standing);
    putEpic("u.md", 5, `${standing}**Source:** \`docs/items.md\`\n`);
    mkdirSync(join(root, "docs"), { recursive: true });
    writeFileSync(join(root, "docs/items.md"), "# Items\n\n## Items\n\n");
    put(story("s-refill", { epic: null, standing: "s.md", kind: "refill", priority: null }));
    put(story("t-refill", { epic: null, standing: "t.md", kind: "refill", priority: null, status: "done" }), { refill: { at: "2026-12-03", written: 4, auto: 1 } });
    const backlog = loadBacklog(root, new Date());
    const view = backlogView(backlog, noLedger());
    const refills = Object.fromEntries(view.items.filter((i) => i.kind === "epic").map((i) => [i.name, [i.standing, i.stories.length, i.refill]]));
    assert.deepEqual(refills, {
      "s.md": [true, 0, { open: "s-refill", refusal: "open refill s-refill", last: null }],
      "t.md": [true, 0, { open: null, refusal: null, last: { at: "2026-12-03", written: 4, auto: 1 } }],
      "u.md": [true, 0, { open: null, refusal: "no follow-up items", last: null }],
    });
    assert.deepEqual(
      statusLines(backlog, noLedger()).filter((l) => l.startsWith("epic ")),
      ["epic s.md (p3, standing): 0 open, open refill s-refill", "epic t.md (p4, standing): 0 open, last refill 2026-12-03: 4 written, 1 auto", "epic u.md (p5, standing): 0 open"],
    );
  });

  it("marks a parallel epic in the view and on its `--status` head", () => {
    root = tempCheckout("run-queue-status-");
    putEpic("p.md", 1, "**Parallel:** yes\n");
    putEpic("q.md", 2);
    put(story("p1", { epic: "p.md" }));
    put(story("q1", { epic: "q.md" }));
    const backlog = loadBacklog(root, new Date());
    assert.deepEqual(
      backlogView(backlog, noLedger()).items.map((i) => [i.name, i.parallel]),
      [
        ["p.md", true],
        ["q.md", false],
      ],
    );
    assert.deepEqual(
      statusLines(backlog, noLedger()).filter((l) => l.startsWith("epic ")),
      ["epic p.md (p1, parallel): 1 open", "epic q.md (p2): 1 open"],
    );
  });

  it("orders items of one priority by the older `created`, then the name, one with none last, whose first commit it asks git for", () => {
    root = tempCheckout("run-queue-status-");
    for (const id of ["m", "n", "o", "q"]) put(lone(id));
    const seeded = seedRoot(root, world.stories).dump();
    const at = (id: string, created: string | null) => ({ ...(seeded.stories[id] as object), created });
    seedDump(root, { stories: { m: at("m", null), n: at("n", "2026-03-01T00:00:00.000Z"), o: at("o", "2026-02-01T00:00:00.000Z"), q: at("q", "2026-03-01T00:00:00.000Z") } });
    const backlog = load();
    let names: string[] = [];
    // The view's own order reads `created` alone; its `next` lines ask git for the age of the one item with none.
    const gits = gitsRun(() => (names = backlogView(backlog, noLedger()).items.map((i) => i.name)));
    assert.deepEqual(names, ["o", "n", "q", "m"]);
    assert.deepEqual(gits, ["log --format=%ct -- docs/backlog/stories/m.md"]);
  });

  it("runs no git: an item's age is its record's `created`", () => {
    const backlog = checkout();
    // The list catches a git the views start, as the test above shows.
    const gits = gitsRun(() => {
      assert.equal(backlogView(backlog, noLedger()).items.length, 2);
      assert.equal(statusLines(backlog, noLedger()).length, 6);
    });
    assert.deepEqual(gits, []);
  });

  it("throws the store's error, naming the record, when a record does not parse", () => {
    checkout();
    put(story("bad"));
    const good = seedRoot(root, world.stories, world.states, world.epics).dump();
    seedDump(root, { stories: { ...good.stories, bad: { life: "nope" } }, epics: good.epics });
    const backlog = load();
    // The backlog leaves the story out, and the views still refuse to show a store they cannot read.
    assert.deepEqual([backlog.stories.map((s) => s.id), backlog.unparsed], [["a", "b", "z"], ["bad"]]);
    const refusal = { name: "StoreRecordError", message: /^the stored story bad is not valid: / };
    assert.throws(() => backlogView(backlog, noLedger()), refusal);
    assert.throws(() => statusLines(backlog, noLedger()), refusal);
  });

  it("carries a story's state and spend, and a blocked story's blocks", () => {
    checkout();
    put(story("c", { status: "planned", priority: 3 }), { ...PLAN, rest: true });
    const e = backlogView(load(), noLedger()).items[1]!;
    const [a, b, c] = e.stories as [BacklogStoryView, BacklogStoryView, BacklogStoryView];
    assert.deepEqual(a, {
      id: "a",
      status: "todo",
      priority: 1,
      size: 1,
      phase: null,
      rest: false,
      stop: null,
      settled: false,
      park: null,
      ready: true,
      blocks: [],
      spent: { usd: 3.25, unpriced: 1 },
      cloudSafe: false,
      reload: false,
      global: false,
      areas: [],
      skipRetro: false,
      cloudReady: true,
      cloud: null,
      cloudBlock: null,
    });
    assert.deepEqual([b.ready, b.blocks, b.phase, b.rest, b.spent, b.size], [false, ["after a (todo)"], null, false, { usd: 0, unpriced: 0 }, null]);
    assert.equal(b.cloudReady, false);
    assert.deepEqual([c.status, c.phase, c.rest, c.ready, c.blocks], ["planned", "1", true, false, ["status planned"]]);
  });

  it("counts a story held back only by its priority or its epic's as cloud-ready", () => {
    checkout();
    put(story("c", { priority: null }));
    put(story("d", { priority: null, after: ["a"] }));
    put(story("f", { epic: "none.md" }));
    putEpic("none.md", null);
    const stories = new Map(backlogView(load(), noLedger()).items.flatMap((i) => i.stories.map((s) => [s.id, s] as const)));
    const shape = (id: string) => [stories.get(id)!.ready, stories.get(id)!.blocks, stories.get(id)!.cloudReady];
    assert.deepEqual(shape("c"), [false, ["no priority"], true]);
    assert.deepEqual(shape("d"), [false, ["no priority", "after a (todo)"], false]);
    assert.deepEqual(shape("f"), [false, ["epic has no priority"], true]);
  });

  it("names the runner's pick now as `next`, with nothing under way", () => {
    assert.deepEqual(backlogView(checkout(), noLedger()).next, [{ ends: null, id: "z" }]);
  });

  it("names a story `after` one under way only when that one ends, none for a stopped one, and nothing after a parked one", () => {
    checkout();
    put(lone("z", { status: "done" }));
    put(story("a", { status: "running" }), PLAN);
    assert.deepEqual(backlogView(load(), noLedger()).next, [{ ends: "a", id: "b" }]);
    setState("a", { ...PLAN, stop: { reason: "the verify failed", at: "2026-12-01T00:00:00Z" } });
    assert.deepEqual(backlogView(load(), noLedger()).next, [{ ends: "a", id: null }]);
    setState("a", PLAN);
    parkIn({ id: "a" }, TWO);
    assert.deepEqual(backlogView(load(), noLedger()).next, []);
  });

  it("marks a story whose front matter sets `reload` and no other", () => {
    checkout();
    put(story("c", { reload: true }));
    const stories = new Map(backlogView(load(), noLedger()).items.flatMap((i) => i.stories.map((s) => [s.id, s] as const)));
    assert.deepEqual([stories.get("c")!.reload, stories.get("a")!.reload], [true, false]);
  });

  it("marks a story whose record sets `skipRetro`, in the view and on its `--status` line, and no other", () => {
    checkout();
    put(story("c", { skipRetro: true }));
    const backlog = load();
    const stories = new Map(backlogView(backlog, noLedger()).items.flatMap((i) => i.stories.map((s) => [s.id, s] as const)));
    assert.deepEqual([stories.get("c")!.skipRetro, stories.get("a")!.skipRetro], [true, false]);
    const lines = statusLines(backlog, noLedger()).filter((l) => /^ {2}[ac]:/.test(l));
    assert.equal(lines.length, 2);
    assert.match(lines.find((l) => l.startsWith("  c:"))!, /^ {2}c: todo; .* \(no retro\)$/);
    assert.doesNotMatch(lines.find((l) => l.startsWith("  a:"))!, /no retro/);
  });

  it("keeps a stop, ready or blocked, and shows a park as a park and not as a stop", () => {
    checkout();
    const stopped = { stop: { reason: "the verify failed", at: "2026-12-01T00:00:00Z" } };
    put(story("c", { status: "planned" }), PLAN);
    for (const id of ["z", "b"]) setState(id, stopped);
    parkIn({ id: "c" }, PLANNER);
    const stories = new Map(backlogView(load(), noLedger()).items.flatMap((i) => i.stories.map((s) => [s.id, s] as const)));
    const kept = { reason: "the verify failed" };
    assert.deepEqual([stories.get("z")!.stop, stories.get("b")!.stop, stories.get("c")!.stop], [kept, kept, null]);
    assert.deepEqual([stories.get("z")!.settled, stories.get("c")!.settled, stories.get("c")!.park], [false, false, PLANNER]);
  });

  it("shows a story under way whose park is lifted as going on at its phase, with no stop", () => {
    checkout();
    put(story("c", { status: "running" }), { ...PLAN, rest: true });
    parkIn({ id: "c" }, LIFTED);
    const backlog = load();
    const c = backlogView(backlog, noLedger()).items.flatMap((i) => i.stories).find((s) => s.id === "c")!;
    assert.deepEqual([c.stop, c.settled], [null, true]);
    assert.match(statusLines(backlog, noLedger()).find((l) => l.startsWith("  c:"))!, /^ {2}c: goes on at P1;/);
  });

  it("shows a parked story with its decisions, one answered, in the view and under its `--status` line", () => {
    checkout();
    put(lone("p", { status: "planned", priority: 3 }), PLAN);
    parkIn({ id: "p" }, TWO);
    const backlog = load();
    const p = backlogView(backlog, noLedger()).items.find((i) => i.name === "p")!.stories[0]!;
    assert.deepEqual([p.park, p.stop], [TWO, null]);
    const lines = statusLines(backlog, noLedger());
    const at = lines.findIndex((l) => l.startsWith("  p:"));
    assert.match(lines[at]!, /^ {2}p: planned at phase P1, parked \(phase, phase P1\); blocked /);
    assert.deepEqual(lines.slice(at + 1, at + 3), TWO_LINES);
    assert.equal(lines[at + 3], "opportunities: none");
  });

  it("shows a parked epic's park on its head, its decisions under it, and its stories blocked by it", () => {
    checkout();
    parkIn({ epic: "e.md" }, PLANNER);
    const backlog = load();
    const e = backlogView(backlog, noLedger()).items.find((i) => i.name === "e.md")!;
    assert.deepEqual([e.park, e.stories.map((s) => s.park)], [PLANNER, [null, null]]);
    assert.equal(backlogView(backlog, noLedger()).items.find((i) => i.name === "z")!.park, null);
    const lines = statusLines(backlog, noLedger());
    const at = lines.findIndex((l) => l.startsWith("epic e.md"));
    assert.deepEqual(lines.slice(at, at + 3), ["epic e.md (p2): 2 open, parked (planner)", "    decision 1: Split the epic?; recommends split it (low)", "  a: todo; blocked epic e.md parked: 1 open decisions"]);
  });

  it("shows a story both parked and stopped with its stop and its park", () => {
    checkout();
    put(lone("r", { status: "running", priority: 3 }), { ...PLAN, stop: { reason: "the verify failed", at: "2026-12-01T00:00:00Z" } });
    put(lone("q", { status: "planned", priority: 4 }), { ...PLAN, stop: { reason: "the plan check failed", at: "2026-12-01T00:00:00Z" } });
    parkIn({ id: "r" }, TWO);
    parkIn({ id: "q" }, PLANNER);
    const backlog = load();
    const r = backlogView(backlog, noLedger()).items.find((i) => i.name === "r")!.stories[0]!;
    assert.deepEqual([r.stop, r.park], [{ reason: "the verify failed" }, TWO]);
    const lines = statusLines(backlog, noLedger());
    assert.match(lines.find((l) => l.startsWith("  r:"))!, /^ {2}r: stopped at P1: the verify failed, parked \(phase, phase P1\); blocked /);
    assert.match(lines.find((l) => l.startsWith("  q:"))!, /^ {2}q: planned at phase P1, stopped: the plan check failed, parked \(planner\); blocked /);
  });

  it("sums an epic's spend over its open and its done stories, and gives a lone story none", () => {
    checkout();
    put(story("d", { status: "done" }), { spent: [{ step: "planning", points: 1, usd: 1 }, { step: phaseStep(phaseName("1")), points: 0.5, usd: 0.5 }] });
    const [z, e] = backlogView(load(), noLedger()).items;
    assert.deepEqual(e!.stories.map((s) => s.id), ["a", "b"]);
    assert.deepEqual(e!.spent, { usd: 4.75, unpriced: 1 });
    assert.equal(z!.spent, null);
  });

  it("skips a done story with no cost recorded in an epic's spend and counts it as unpriced", () => {
    checkout();
    put(story("d", { status: "done" }));
    assert.deepEqual(backlogView(load(), noLedger()).items[1]!.spent, { usd: 3.25, unpriced: 2 });
  });

  it("gives an epic with no stories no spend", () => {
    root = tempCheckout("run-queue-status-");
    putEpic("s.md", 3, "**Standing:** stories 5\n");
    const [s] = backlogView(load(), noLedger()).items;
    assert.deepEqual([s!.name, s!.stories, s!.spent], ["s.md", [], { usd: 0, unpriced: 0 }]);
  });

  it("shows a story of every status but done, and an epic whose stories are all done not at all", () => {
    checkout();
    const plans: Partial<Record<Story["status"], StoryState>> = { planned: PLAN, running: PLAN };
    for (const status of STORY_STATUSES) put(story(`s-${status}`, { status }), plans[status]);
    put(story("d", { status: "done", epic: "gone.md" }));
    const items = backlogView(load(), noLedger()).items;
    assert.deepEqual(items.map((i) => i.name), ["z", "e.md"]);
    const statuses = new Map(items.flatMap((i) => i.stories.map((s) => [s.id, s.status] as const)));
    assert.deepEqual(
      STORY_STATUSES.map((status) => statuses.get(`s-${status}`) ?? null),
      ["todo", "planned", "running", "finishing", null],
    );
  });

  it("prints each top-level item and its open stories, then the opportunities", () => {
    checkout();
    put(story("c", { status: "planned", priority: 3 }), { ...PLAN, rest: true });
    assert.deepEqual(statusLines(load(), noLedger()), [
      "story z (p1)",
      "  z: todo; ready",
      "epic e.md (p2): 3 open",
      "  a: todo; ready",
      "  b: todo; blocked after a (todo)",
      "  c: planned at phase P1 (rest); blocked status planned",
      "opportunities: none",
    ]);
  });

  it("ends an open story's line with its areas, its own or none", () => {
    checkout();
    put(story("c", { priority: 3, areas: ["workflow", "tooling"] }));
    assert.ok(statusLines(load(), noLedger()).includes("  c: todo; ready (areas workflow, tooling)"));
  });

  it("prints a story under way by its stage: a finishing one at its next end step, a stopped running one with the reason", () => {
    checkout();
    put(lone("f", { status: "finishing", priority: 3 }), { phase: "2", spent: [{ step: phaseStep(phaseName("1")), points: 1 }, { step: phaseStep(phaseName("2")), points: 1 }] });
    put(lone("r", { status: "running", priority: 4 }), { phases: ["1", "2"], phase: "2", rest: true, stop: { reason: "the verify failed", at: "2026-12-01T00:00:00Z" } });
    put(lone("q", { status: "running", priority: 5, size: 4 }), { phases: ["1", "2", "3"], phase: "3", rest: true });
    const lines = statusLines(load(), noLedger());
    assert.deepEqual(
      lines.filter((l) => /^ {2}[frq]:/.test(l)),
      ["  f: retro; blocked status finishing", "  r: stopped at P2: the verify failed; blocked status running", "  q: P3 of ~4 (rest); blocked status running"],
    );
  });

  it("prints a finishing story with a skipped retro entry as merging", () => {
    checkout();
    put(lone("f", { status: "finishing", priority: 3 }), { phase: "2", spent: [{ step: phaseStep(phaseName("2")), points: 1 }, { step: "retro", points: 0, usd: 0, skipped: "small: $3.10, no incident" }] });
    assert.deepEqual(statusLines(load(), noLedger()).filter((l) => /^ {2}f:/.test(l)), ["  f: merging; blocked status finishing"]);
  });

  it("shows a story in the cloud as its record's `cloud` says: running, held, or stopped, and no other story", () => {
    checkout();
    put(lone("h", { priority: 3 }));
    put(lone("w", { priority: 4 }));
    put(lone("x", { priority: 5 }));
    seedCloud(root, "z");
    seedCloud(root, "h", { held: { by: ["z"], why: "z is in the cloud", since: "2026-12-01T00:00:00Z", ceiling: null } });
    seedCloud(root, "w", { stop: "the session ended with no retro" });
    seedCloud(root, "x", { held: { by: ["z"], why: "z is in the cloud", since: "2026-12-01T00:00:00Z", ceiling: null }, stop: "the routine did not fire" });
    const stories = new Map(backlogView(load(), noLedger()).items.flatMap((i) => i.stories.map((s) => [s.id, s] as const)));
    assert.deepEqual(
      ["z", "h", "w", "x", "a"].map((id) => [stories.get(id)!.cloud, stories.get(id)!.cloudBlock]),
      [["running", null], ["held", null], ["stopped", null], ["stopped", null], [null, null]],
    );
  });

  it("shows a cloud story's status, phase and stop as its last copy left them, in the view and on its `--status` line", () => {
    checkout();
    put(lone("c", { status: "running", priority: 3 }), { ...PLAN });
    put(lone("f", { status: "running", priority: 4 }), { ...PLAN });
    seedCloud(root, "c", { tip: "abc", copied: "2026-12-02T00:00:00Z" });
    seedCloud(root, "f", { tip: "def", copied: "2026-12-02T00:00:00Z" });
    // The copy of a branch replaces the lifecycle and leaves the record's `cloud` as it was.
    seedState(root, "c", { phases: ["1", "2"], phase: "2", rest: true, stop: { reason: "the verify failed", at: "2026-12-01T12:00:00Z" } });
    seedState(root, "f", { phases: ["1", "2"], phase: "2", spent: [{ step: phaseStep(phaseName("1")), points: 1 }, { step: phaseStep(phaseName("2")), points: 1 }] }, "finishing");
    const backlog = load();
    const stories = new Map(backlogView(backlog, noLedger()).items.flatMap((i) => i.stories.map((s) => [s.id, s] as const)));
    const shape = (id: string) => [stories.get(id)!.status, stories.get(id)!.phase, stories.get(id)!.rest, stories.get(id)!.stop, stories.get(id)!.cloud];
    assert.deepEqual(shape("c"), ["running", "2", true, { reason: "the verify failed" }, "running"]);
    assert.deepEqual(shape("f"), ["finishing", "2", false, null, "running"]);
    assert.deepEqual(
      statusLines(backlog, noLedger()).filter((l) => /^ {2}[cf]:/.test(l)),
      ["  c: stopped at P2: the verify failed; blocked status running", "  f: retro; blocked status finishing"],
    );
  });

  it("throws the store's error for a record whose `cloud` does not parse, rather than showing the story", () => {
    checkout();
    const good = seedRoot(root, world.stories, world.states, world.epics).dump();
    seedDump(root, { stories: { ...good.stories, z: { ...(good.stories["z"] as object), cloud: { session: 1 } } }, epics: good.epics });
    const backlog = load();
    const refusal = { name: "StoreRecordError", message: /^the stored story z is not valid: / };
    assert.throws(() => backlogView(backlog, noLedger()), refusal);
    assert.throws(() => statusLines(backlog, noLedger()), refusal);
  });
});
