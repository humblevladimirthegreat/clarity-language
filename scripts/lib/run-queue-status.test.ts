import assert from "node:assert/strict";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, it, mock } from "node:test";
import type { MainCheckout } from "./checkouts.ts";

import { type Backlog, loadBacklog, type Story, type StoryState, STORY_STATUSES } from "./backlog.ts";
import { storyFileText, type StoryFile } from "./backlog-files.ts";
import type { Park } from "./backlog-schemas.ts";
import { forgetStore, storeFor } from "./backlog-store-for.ts";
import { gitCalls, mockGit } from "./git-mock.ts";
import { seedCloud, seedDump, seedRoot, seedSettings, seedState } from "./backlog-store-seed.ts";
import { NO_RUN_KEYS, NO_STANDING } from "./run-queue-settings.ts";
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

  it("orders the top-level items by priority, a lone story before a later epic, and names the runner's pick as `next`", () => {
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
    assert.deepEqual([e.standing, e.refill, e.noPriority], [false, null, false]);
    assert.deepEqual(view.next, [{ ends: null, id: "z" }], "the runner's pick now, with nothing under way");
  });

  it("reads the store twice however many stories it checks, once for their states and once for the cloud and claim checks, and again for the next view", () => {
    checkout();
    put(lone("y", { cloud: true }));
    put(lone("x", { cloud: true }));
    const backlog = load();
    const all = mock.method(storeFor(root), "all");
    try {
      const view = backlogView(backlog, noLedger());
      assert.equal(all.mock.callCount(), 2);
      assert.deepEqual(backlogView(backlog, noLedger()), view);
      assert.equal(all.mock.callCount(), 4, "nothing is kept from one view to the next");
    } finally {
      all.mock.restore();
    }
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
      "s.md": [true, 0, { open: "s-refill", refusal: "open refill s-refill", last: null, urgent: null, urgentRefill: null, passes: null }],
      "t.md": [true, 0, { open: null, refusal: null, last: { at: "2026-12-03", written: 4, auto: 1 }, urgent: null, urgentRefill: null, passes: null }],
      "u.md": [true, 0, { open: null, refusal: "no follow-up items", last: null, urgent: null, urgentRefill: { open: null, refusal: "no urgent items" }, passes: null }],
    });
    assert.deepEqual(
      statusLines(backlog, noLedger()).filter((l) => l.startsWith("epic ")),
      ["epic s.md (p3, standing): 0 open, open refill s-refill", "epic t.md (p4, standing): 0 open, last refill 2026-12-03: 4 written, 1 auto", "epic u.md (p5, standing): 0 open"],
    );
  });

  it("gives a standing epic's tagged items and its open urgent refill, in the view and on its `--status` head", () => {
    root = tempCheckout("run-queue-status-");
    const standing = (source: string): string => `**Standing:** stories 5\n**Source:** \`${source}\`\n`;
    putEpic("v.md", 3, standing("docs/v.md"));
    putEpic("w.md", 4, standing("docs/w.md"));
    mkdirSync(join(root, "docs"), { recursive: true });
    const items = (lines: string[]): string => `# Items\n\n## Items\n\n${lines.join("\n")}\n`;
    writeFileSync(
      join(root, "docs/v.md"),
      items(["- 2026-12-03 (`a.md` P1): **urgent:** a check fails on main. Fix it.", "- 2026-12-01 (retro): a plain item.", "- 2026-11-28 (retro): **urgent:** it hides a failure. Show it."]),
    );
    writeFileSync(join(root, "docs/w.md"), items(["- 2026-12-04 (retro): **urgent:** it blocks a check. Fix it."]));
    put(story("v-urgent-refill", { epic: null, standing: "v.md", kind: "refill", priority: null, scope: "urgent" }));
    const backlog = load();
    const view = backlogView(backlog, noLedger());
    const refills = Object.fromEntries(view.items.filter((i) => i.kind === "epic").map((i) => [i.name, i.refill]));
    assert.deepEqual(refills, {
      "v.md": { open: null, refusal: null, last: null, urgent: { count: 2, oldest: "2026-11-28", days: 7 }, urgentRefill: { open: "v-urgent-refill", refusal: "open refill v-urgent-refill" }, passes: null },
      "w.md": { open: null, refusal: null, last: null, urgent: { count: 1, oldest: "2026-12-04", days: 1 }, urgentRefill: { open: null, refusal: null }, passes: null },
    });
    assert.deepEqual(
      statusLines(backlog, noLedger()).filter((l) => l.startsWith("epic ")),
      ["epic v.md (p3, standing): 0 open, 2 urgent, oldest 7 days, open urgent refill v-urgent-refill", "epic w.md (p4, standing): 0 open, 1 urgent, oldest 1 day"],
    );
  });

  it("gives how old the passes of an epic's **Passes:** file are, in the view and on its `--status` head, and throws naming a file that is missing or does not parse", () => {
    root = tempCheckout("run-queue-status-");
    const passes = (name: string, text: string): void => {
      putEpic(`${name}.md`, 3, `**Standing:** stories 5\n**Passes:** \`docs/${name}.json\`\n`);
      mkdirSync(join(root, "docs"), { recursive: true });
      writeFileSync(join(root, `docs/${name}.json`), text);
    };
    passes("x", '{ "a": { "commit": "c", "date": "2026-12-04" }, "b": { "commit": "c", "date": "2026-11-26" } }');
    passes("y", '{ "a": { "commit": "c", "date": "2026-12-04" }, "b": null }');
    const backlog = load();
    assert.deepEqual(Object.fromEntries(backlogView(backlog, noLedger()).items.map((i) => [i.name, i.refill?.passes])), {
      "x.md": { never: [], oldest: { check: "b", date: "2026-11-26", days: 9 } },
      "y.md": { never: ["b"], oldest: { check: "a", date: "2026-12-04", days: 1 } },
    });
    assert.deepEqual(
      statusLines(backlog, noLedger()).filter((l) => l.startsWith("epic ")),
      ["epic x.md (p3, standing): 0 open, last full pass 9 days ago", "epic y.md (p3, standing): 0 open, never passed: b"],
    );
    writeFileSync(join(root, "docs/x.json"), "<<<<<<< HEAD\n");
    assert.throws(() => backlogView(backlog, noLedger()), /docs\/x\.json is not JSON/);
    rmSync(join(root, "docs/x.json"));
    assert.throws(() => statusLines(backlog, noLedger()), /cannot read .*docs\/x\.json/);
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

  it("marks the focus epic's head, with what keeps its stories back when anything does", () => {
    root = tempCheckout("run-queue-status-");
    putEpic("f.md", 2);
    putEpic("g.md", null);
    put(story("f1", { epic: "f.md" }));
    put(story("g1", { epic: "g.md" }));
    const heads = (focusEpic: string): string[] => {
      seedSettings(root, { ...NO_STANDING, ...NO_RUN_KEYS, focusEpic });
      return statusLines(loadBacklog(root, new Date()), noLedger()).filter((l) => l.startsWith("epic "));
    };
    assert.deepEqual(heads("f.md"), ["epic f.md (p2, focus): 1 open", "epic g.md (no priority): 1 open, no priority"]);
    assert.deepEqual(heads("g.md"), ["epic f.md (p2): 1 open", "epic g.md (no priority, focus: the epic has no priority): 1 open, no priority"]);
  });

  it("orders items of one priority by the older `created`, then the name, one with none last, whose first commit it asks git for", () => {
    root = tempCheckout("run-queue-status-");
    for (const id of ["m", "n", "o", "q"]) put(lone(id));
    const seeded = seedRoot(root, world.stories).dump();
    const at = (id: string, created: string | null) => ({ ...(seeded.stories[id] as object), created });
    seedDump(root, { stories: { m: at("m", null), n: at("n", "2026-03-01T00:00:00.000Z"), o: at("o", "2026-02-01T00:00:00.000Z"), q: at("q", "2026-03-01T00:00:00.000Z") } });
    const backlog = load();
    // The view's own order reads `created` alone; its `next` lines ask git for the age of the one item with none.
    const git = mockGit({ "log --format=%ct -- docs/backlog/stories/m.md": "1767225600\n" });
    assert.deepEqual(backlogView(backlog, noLedger(), git).items.map((i) => i.name), ["o", "n", "q", "m"]);
    assert.deepEqual(gitCalls(git), ["log --format=%ct -- docs/backlog/stories/m.md"]);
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

  it("carries a story's state and spend, and a blocked story's blocks, counting one held back only by its priority or its epic's as cloud-ready", () => {
    checkout();
    put(story("c", { status: "planned", priority: 3 }), { ...PLAN, rest: true });
    const e = backlogView(load(), noLedger()).items[1]!;
    const [a, b, c] = e.stories as [BacklogStoryView, BacklogStoryView, BacklogStoryView];
    assert.deepEqual(a, {
      id: "a",
      status: "todo",
      priority: 1,
      effort: null,
      model: null,
      size: 1,
      phase: null,
      rest: false,
      stop: null,
      settled: false,
      park: null,
      decisions: [],
      ready: true,
      blocks: [],
      spent: { usd: 3.25, unpriced: 1, cells: { "opus/process": 3.25 } },
      cloudSafe: false,
      reload: false,
      global: false,
      areas: [],
      skipRetro: false,
      last: false,
      cut: null,
      paused: false,
      cloudReady: true,
      cloud: null,
      cloudBlock: null,
      capSplitFrom: null,
    });
    assert.deepEqual([b.ready, b.blocks, b.phase, b.rest, b.spent, b.size, b.cloudReady], [false, [{ kind: "waiting", text: "after a (todo)", on: "a" }], null, false, { usd: 0, unpriced: 0, cells: {} }, null, false]);
    assert.deepEqual([c.status, c.phase, c.rest, c.ready, c.blocks], ["planned", "1", true, false, [{ kind: "status", text: "status planned" }]]);
    // A story held back only by its priority or its epic's is cloud-ready.
    put(story("g", { priority: null }));
    put(story("h", { priority: null, after: ["a"] }));
    put(story("f", { epic: "none.md" }));
    putEpic("none.md", null);
    const stories = new Map(backlogView(load(), noLedger()).items.flatMap((i) => i.stories.map((s) => [s.id, s] as const)));
    const shape = (id: string) => [stories.get(id)!.ready, stories.get(id)!.blocks.map((b) => b.text), stories.get(id)!.cloudReady];
    assert.deepEqual(["g", "h", "f"].map(shape), [[false, ["no priority"], true], [false, ["no priority", "after a (todo)"], false], [false, ["epic has no priority"], true]]);
  });

  it("carries a story's own effort and model, each null when it sets none", () => {
    checkout();
    put(story("x", { effort: "low", model: "fable" }));
    const view = backlogView(load(), noLedger());
    const stories = new Map(view.items.flatMap((i) => i.stories.map((s) => [s.id, [s.effort, s.model]] as const)));
    assert.deepEqual([stories.get("x"), stories.get("a")], [["low", "fable"], [null, null]]);
  });

  it("names a story `after` one under way only when that one ends, none for a stopped one, nothing after a parked one, and the parked one itself once its park is lifted", () => {
    checkout();
    put(lone("z", { status: "done" }));
    put(story("a", { status: "running" }), PLAN);
    assert.deepEqual(backlogView(load(), noLedger()).next, [{ ends: "a", id: "b" }]);
    setState("a", { ...PLAN, stop: { reason: "the verify failed", at: "2026-12-01T00:00:00Z" } });
    assert.deepEqual(backlogView(load(), noLedger()).next, [{ ends: "a", id: null }]);
    setState("a", PLAN);
    parkIn({ id: "a" }, TWO);
    assert.deepEqual(backlogView(load(), noLedger()).next, []);
    parkIn({ id: "a" }, LIFTED);
    assert.deepEqual(backlogView(load(), noLedger()).next, [{ ends: null, id: "a", back: true }], "a lifted park is next to be continued");
  });

  it("names a story under way with no slot as the one a freed slot carries on, ahead of a new story", () => {
    checkout();
    put(lone("z", { status: "done" }));
    put(story("a", { status: "running" }), PLAN);
    put(lone("c", { status: "running", priority: 3 }), PLAN);
    put(lone("y", { priority: 1 }));
    const full = "the other stories still fill every slot";
    assert.deepEqual(backlogView(load(), noLedger(), undefined, []).next, [{ ends: "a", id: null, why: full }, { ends: "c", id: null, why: full }], "with no idle list, each story under way holds a slot");
    assert.deepEqual(backlogView(load(), noLedger(), undefined, ["c"]).next, [{ ends: "a", id: "c" }], "c gave up its slot: a's end carries it on before y starts");
  });

  it("says why nothing starts at parallel 0, on the pick now with nothing under way and on each end", () => {
    checkout();
    // A `put` seeds the store again, its settings included, so the settings follow each.
    const zero = (): void => seedSettings(root, { ...NO_STANDING, ...NO_RUN_KEYS, parallel: 0 });
    zero();
    const why = "parallel 0 starts no story";
    assert.deepEqual(backlogView(load(), noLedger()).next, [{ ends: null, id: null, why }]);
    put(story("a", { status: "running" }), PLAN);
    zero();
    assert.deepEqual(backlogView(load(), noLedger()).next, [{ ends: "a", id: null, why }]);
  });

  it("carries the open decisions of a story's own file when it has no park of its own, numbered as the file numbers them, and none under a park", () => {
    checkout();
    const decisions = "\n## Open decisions\n\n1. **Which form.**\n   - (a) short\n   - (b) long\n\n   **Class:** blocking, Language goals.\n   **Recommendation (high):** (a).\n   **User decision (2026-12-01):** (a).\n\n2. **Keep the name.**\n   - (a) yes\n   - (b) no\n\n   **Class:** blocking, Language goals.\n   **Recommendation (medium):** (b).\n";
    put(story("d", { body: `The part.\n\n## Definition of Done\n\n- The part is done.\n${decisions}` }));
    const view = () => new Map(backlogView(load(), noLedger()).items.flatMap((i) => i.stories.map((s) => [s.id, s] as const)));
    const d = view().get("d")!;
    assert.deepEqual(
      d.decisions.map((x) => [x.n, x.recommendation, x.confidence, x.answer]),
      [[2, "(b).", "medium", undefined]],
      "only the open one, as decision 2",
    );
    assert.ok(d.blocks.some((b) => b.text === "user decision open"));
    assert.deepEqual(view().get("a")!.decisions, [], "a story with no Open decisions has none");
    parkIn({ id: "d" }, TWO);
    assert.deepEqual(view().get("d")!.decisions, [], "its park holds the decisions");
  });

  it("marks a story whose front matter sets `reload`, or whose record sets `skipRetro` or `last` (in the view and on its `--status` line), and no other", () => {
    checkout();
    put(story("c", { skipRetro: true, reload: true, last: true }));
    const backlog = load();
    const stories = new Map(backlogView(backlog, noLedger()).items.flatMap((i) => i.stories.map((s) => [s.id, s] as const)));
    const marks = (id: string) => [stories.get(id)!.skipRetro, stories.get(id)!.reload, stories.get(id)!.last];
    assert.deepEqual([marks("c"), marks("a")], [[true, true, true], [false, false, false]]);
    assert.deepEqual(statusLines(backlog, noLedger()).filter((l) => /^ {2}[ac]:/.test(l)), ["  a: todo; ready", "  c: todo; ready (no retro) (last)"]);
  });

  it("shows a cut and a pause of a story under way, in the view and on its `--status` line", () => {
    checkout();
    put(story("u", { status: "running" }), PLAN);
    const mark = { reason: "scope grew", rest: "idea", by: "user", at: "2026-12-18T10:00:00.000Z", now: true, phase: "1" } as const;
    storeFor(root).apply({ kind: "cut-set", id: "u", mark }, "user");
    storeFor(root).apply({ kind: "pause-set", id: "u", on: true }, "user");
    const backlog = load();
    const u = backlogView(backlog, noLedger()).items.flatMap((i) => i.stories).find((s) => s.id === "u")!;
    assert.deepEqual([u.cut, u.paused], [mark, true]);
    assert.match(statusLines(backlog, noLedger()).find((l) => l.startsWith("  u:"))!, /^ {2}u: P1, pausing, cut \(scope grew; rest idea, now, at phase 1\)/);
  });

  it("names the parent of a story split at the phase cap, and shows one with no priority as waiting on one on its `--status` line", () => {
    checkout();
    put(lone("s", { priority: null, capSplit: true, from: "z" }));
    put(lone("n", { priority: null, from: "z" }));
    const backlog = load();
    const stories = new Map(backlogView(backlog, noLedger()).items.flatMap((i) => i.stories.map((s) => [s.id, s] as const)));
    assert.deepEqual([stories.get("s")!.capSplitFrom, stories.get("n")!.capSplitFrom, stories.get("a")!.capSplitFrom], ["z", null, null]);
    const lines = statusLines(backlog, noLedger());
    assert.match(lines.find((l) => l.startsWith("  s:"))!, /no priority: split from z at the phase cap, it waits on one/);
    assert.doesNotMatch(lines.find((l) => l.startsWith("  n:"))!, /split from/);
  });

  it("keeps a stop, ready or blocked, shows a park as a park and not as a stop, and a story whose park is lifted as going on at its phase", () => {
    checkout();
    const stopped = { stop: { reason: "the verify failed", at: "2026-12-01T00:00:00Z" } };
    put(story("c", { status: "planned" }), PLAN);
    put(story("l", { status: "running" }), { ...PLAN, rest: true });
    for (const id of ["z", "b"]) setState(id, stopped);
    parkIn({ id: "c" }, PLANNER);
    parkIn({ id: "l" }, LIFTED);
    const backlog = load();
    const stories = new Map(backlogView(backlog, noLedger()).items.flatMap((i) => i.stories.map((s) => [s.id, s] as const)));
    const kept = { reason: "the verify failed" };
    assert.deepEqual([stories.get("z")!.stop, stories.get("b")!.stop, stories.get("c")!.stop, stories.get("l")!.stop], [kept, kept, null, null]);
    assert.deepEqual([stories.get("z")!.settled, stories.get("c")!.settled, stories.get("c")!.park, stories.get("l")!.settled], [false, false, PLANNER, true]);
    assert.match(statusLines(backlog, noLedger()).find((l) => l.startsWith("  l:"))!, /^ {2}l: awaiting slot at P1$/, "a story under way whose park is lifted awaits a slot at its phase");
  });

  it("shows a parked story with its decisions, one answered, and one both parked and stopped with its stop and its park, in the view and on its `--status` lines", () => {
    checkout();
    put(lone("p", { status: "planned", priority: 3 }), PLAN);
    put(lone("r", { status: "running", priority: 4 }), { ...PLAN, stop: { reason: "the verify failed", at: "2026-12-01T00:00:00Z" } });
    put(lone("q", { status: "planned", priority: 5 }), { ...PLAN, stop: { reason: "the plan check failed", at: "2026-12-01T00:00:00Z" } });
    parkIn({ id: "p" }, TWO);
    parkIn({ id: "r" }, TWO);
    parkIn({ id: "q" }, PLANNER);
    const backlog = load();
    const view = backlogView(backlog, noLedger());
    const p = view.items.find((i) => i.name === "p")!.stories[0]!;
    const r = view.items.find((i) => i.name === "r")!.stories[0]!;
    assert.deepEqual([p.park, p.stop, r.park, r.stop], [TWO, null, TWO, { reason: "the verify failed" }]);
    const lines = statusLines(backlog, noLedger());
    const at = lines.findIndex((l) => l.startsWith("  p:"));
    assert.match(lines[at]!, /^ {2}p: planned at phase P1, parked \(phase, phase P1\); blocked /);
    assert.deepEqual(lines.slice(at + 1, at + 3), TWO_LINES);
    assert.match(lines.find((l) => l.startsWith("  r:"))!, /^ {2}r: stopped at P1: the verify failed, parked \(phase, phase P1\); blocked /);
    assert.match(lines.find((l) => l.startsWith("  q:"))!, /^ {2}q: planned at phase P1, stopped: the plan check failed, parked \(planner\); blocked /);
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
    assert.deepEqual(lines.slice(at, at + 3), ["epic e.md (p2): 2 open, needs decision, parked (planner)", "    decision 1: Split the epic?; recommends split it (low)", "  a: todo; blocked epic e.md parked: 1 open decisions"]);
  });

  it("sums an epic's spend over its open and its done stories, a done one with no cost as unpriced, and gives a lone story or an epic with no stories none", () => {
    checkout();
    put(story("d", { status: "done" }), { spent: [{ step: "planning", points: 1, usd: 1 }, { step: phaseStep(phaseName("1")), points: 0.5, usd: 0.5 }] });
    const [z, e] = backlogView(load(), noLedger()).items;
    assert.deepEqual(e!.stories.map((s) => s.id), ["a", "b"]);
    assert.deepEqual(e!.spent, { usd: 4.75, unpriced: 1, cells: { "opus/process": 4.75 } });
    assert.equal(z!.spent, null);
    put(story("d", { status: "done" }));
    assert.deepEqual(backlogView(load(), noLedger()).items[1]!.spent, { usd: 3.25, unpriced: 2, cells: { "opus/process": 3.25 } }, "a done story with no cost recorded is skipped and counted as unpriced");
    // An epic with no stories has no spend.
    putEpic("s.md", 3, "**Standing:** stories 5\n");
    const s = backlogView(load(), noLedger()).items.find((i) => i.name === "s.md");
    assert.deepEqual([s!.stories, s!.spent], [[], { usd: 0, unpriced: 0, cells: {} }]);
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

  it("prints each top-level item and its open stories, each with its areas, then the opportunities", () => {
    checkout();
    put(story("c", { status: "planned", priority: 3 }), { ...PLAN, rest: true });
    put(story("d", { priority: 4, areas: ["workflow", "tooling"] }));
    put(story("y", { epic: "f.md", defer_until: "2099-01-01" }));
    putEpic("f.md", 6);
    put(story("n", { epic: "g.md" }));
    putEpic("g.md", null);
    assert.deepEqual(statusLines(load(), noLedger()), [
      "story z (p1)",
      "  z: todo; ready",
      "epic e.md (p2): 4 open",
      "  a: todo; ready",
      "  b: todo; blocked after a (todo)",
      "  c: planned at phase P1 (rest); blocked status planned",
      "  d: todo; ready (areas workflow, tooling)",
      "epic f.md (p6): 1 open, deferred",
      "  y: todo; blocked deferred until 2099-01-01",
      "epic g.md (no priority): 1 open, no priority",
      "  n: todo; blocked epic has no priority",
      "opportunities: none",
    ]);
  });

  it("prints a story under way by its stage: a finishing one at its next end step, a stopped running one with the reason, one with a skipped retro entry as merging", () => {
    checkout();
    put(lone("f", { status: "finishing", priority: 3 }), { phase: "2", spent: [{ step: phaseStep(phaseName("1")), points: 1 }, { step: phaseStep(phaseName("2")), points: 1 }] });
    put(lone("r", { status: "running", priority: 4 }), { phases: ["1", "2"], phase: "2", rest: true, stop: { reason: "the verify failed", at: "2026-12-01T00:00:00Z" } });
    put(lone("q", { status: "running", priority: 5, size: 4 }), { phases: ["1", "2", "3"], phase: "3", rest: true });
    put(lone("m", { status: "finishing", priority: 6 }), { phase: "2", spent: [{ step: phaseStep(phaseName("2")), points: 1 }, { step: "retro", points: 0, usd: 0, skipped: "small: $3.10, no incident" }] });
    const lines = statusLines(load(), noLedger());
    assert.deepEqual(
      lines.filter((l) => /^ {2}[frqm]:/.test(l)),
      ["  f: retro", "  r: stopped at P2: the verify failed", "  q: P3 of ~4 (rest)", "  m: merging"],
      "a story under way shows its stage, never its status, which reads `running` for one no runner runs",
    );
    assert.deepEqual(
      statusLines(load(), noLedger(), { running: false, idle: ["q", "f"] }).filter((l) => /^ {2}[frq]:/.test(l)),
      ["  f: awaiting launch at retro", "  r: stopped at P2: the verify failed", "  q: awaiting launch at P3"],
      "with no runner, an idle story reads as going on at the next launch",
    );
  });

  it("shows a story in the cloud as its record's `cloud` says (running, held or stopped), and its status, phase and stop as its last copy left them, in the view and on its `--status` line", () => {
    checkout();
    put(lone("c", { status: "running", priority: 3 }), { ...PLAN });
    put(lone("f", { status: "running", priority: 4 }), { ...PLAN });
    put(lone("h", { priority: 5 }));
    put(lone("w", { priority: 6 }));
    put(lone("x", { priority: 7 }));
    seedCloud(root, "c", { tip: "abc", copied: "2026-12-02T00:00:00Z" });
    seedCloud(root, "f", { tip: "def", copied: "2026-12-02T00:00:00Z" });
    seedCloud(root, "z");
    seedCloud(root, "h", { held: { by: ["z"], why: "z is in the cloud", since: "2026-12-01T00:00:00Z", ceiling: null } });
    seedCloud(root, "w", { stop: "the session ended with no retro" });
    seedCloud(root, "x", { held: { by: ["z"], why: "z is in the cloud", since: "2026-12-01T00:00:00Z", ceiling: null }, stop: "the routine did not fire" });
    // The copy of a branch replaces the lifecycle and leaves the record's `cloud` as it was.
    seedState(root, "c", { phases: ["1", "2"], phase: "2", rest: true, stop: { reason: "the verify failed", at: "2026-12-01T12:00:00Z" } });
    seedState(root, "f", { phases: ["1", "2"], phase: "2", spent: [{ step: phaseStep(phaseName("1")), points: 1 }, { step: phaseStep(phaseName("2")), points: 1 }] }, "finishing");
    const backlog = load();
    const stories = new Map(backlogView(backlog, noLedger()).items.flatMap((i) => i.stories.map((s) => [s.id, s] as const)));
    const shape = (id: string) => [stories.get(id)!.status, stories.get(id)!.phase, stories.get(id)!.rest, stories.get(id)!.stop, stories.get(id)!.cloud];
    assert.deepEqual(shape("c"), ["running", "2", true, { reason: "the verify failed" }, "running"]);
    assert.deepEqual(shape("f"), ["finishing", "2", false, null, "running"]);
    assert.deepEqual(
      ["z", "h", "w", "x", "a"].map((id) => [stories.get(id)!.cloud, stories.get(id)!.cloudBlock]),
      [["running", null], ["held", null], ["stopped", null], ["stopped", null], [null, null]],
      "a held or stopped record shows as held or stopped, and a story with none is not in the cloud",
    );
    assert.deepEqual(
      statusLines(backlog, noLedger()).filter((l) => /^ {2}[cf]:/.test(l)),
      ["  c: stopped at P2: the verify failed", "  f: retro"],
    );
  });

});
