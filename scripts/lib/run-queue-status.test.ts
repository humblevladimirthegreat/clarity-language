import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, it } from "node:test";
import { mainCheckout } from "./checkouts.ts";

import { type Backlog, loadBacklog, type Story, STORY_STATUSES, writeStory, writeStoryState } from "./backlog.ts";
import { EPICS_READY_DIR } from "./plan-paths.ts";
import { type BacklogStoryView, backlogView, statusLines } from "./run-queue-status.ts";
import { cloudRecordPath } from "./run-story-record.ts";

let root = mainCheckout("");

type StorySpec = Partial<Omit<Story, "id" | "body">> & { body?: string };

/** A story in an epic unless `epic: null`; ready by default (todo, priority 1). */
function story(id: string, spec: StorySpec = {}): Story {
  const { body, ...front } = spec;
  return { status: "todo", epic: "e.md", priority: 1, after: [], related: [], size: 1, defer_until: null, ...front, id, body: body ?? "The part.\n" };
}

const lone = (id: string, spec: StorySpec = {}): Story => story(id, { epic: null, body: "The spec.\n\n**Design authority:** *none*.\n", ...spec });

function epic(name: string, header: string): [string, string] {
  return [`${EPICS_READY_DIR}/${name}`, `# ${name}\n\n**Status:** READY\n${header}\n## Problem\n`];
}

/** An epic at p2 with a story on its first phase that spent some points and a story after it, and a lone story at p1. */
function checkout(): Backlog {
  root = mainCheckout(mkdtempSync(join(tmpdir(), "run-queue-status-")));
  for (const [rel, text] of [epic("e.md", "**Priority:** 2\n")]) {
    mkdirSync(join(root, rel, ".."), { recursive: true });
    writeFileSync(join(root, rel), text);
  }
  for (const s of [story("a"), story("b", { priority: 2, after: ["a"], size: null }), lone("z")]) writeStory(root, s);
  writeStoryState(root, "a", {
    phase: "P1",
    rest: true,
    spent: [
      { step: "plan", points: 1.5, usd: 2.5 },
      { step: "P1", points: null },
      { step: "check", points: 0.25, usd: 0.75 },
    ],
  });
  const backlog = loadBacklog(root);
  backlog.today = "2026-12-05";
  return backlog;
}

const noLedger = (): string => join(root, "no-ledger.md");

describe("run-queue status", () => {
  afterEach(() => {
    if (root) rmSync(root, { recursive: true, force: true });
    root = mainCheckout("");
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
    root = mainCheckout(mkdtempSync(join(tmpdir(), "run-queue-status-")));
    const standing = "**Standing:** stories 5\n";
    for (const [rel, text] of [
      epic("s.md", `**Priority:** 3\n${standing}`),
      epic("t.md", `**Priority:** 4\n${standing}`),
      epic("u.md", `**Priority:** 5\n${standing}**Source:** \`docs/items.md\`\n`),
      ["docs/items.md", "# Items\n\n## Items\n\n"],
    ] as const) {
      mkdirSync(join(root, rel, ".."), { recursive: true });
      writeFileSync(join(root, rel), text);
    }
    writeStory(root, story("s-refill", { epic: null, standing: "s.md", kind: "refill", priority: null }));
    writeStory(root, story("t-refill", { epic: null, standing: "t.md", kind: "refill", priority: null, status: "done" }));
    writeStoryState(root, "t-refill", { refill: { at: "2026-12-03", written: 4, auto: 1 } });
    const backlog = loadBacklog(root);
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

  it("carries a story's state and spend, and a blocked story's blocks", () => {
    const e = backlogView(checkout(), noLedger()).items[1]!;
    const [a, b] = e.stories as [BacklogStoryView, BacklogStoryView];
    assert.deepEqual(a, {
      id: "a",
      status: "todo",
      priority: 1,
      size: 1,
      phase: "P1",
      rest: true,
      stop: null,
      settled: false,
      ready: true,
      blocks: [],
      spent: { usd: 3.25, unpriced: 1 },
      cloudSafe: false,
      reload: false,
      skipRetro: false,
      cloudReady: true,
      cloud: null,
      cloudError: null,
      cloudBlock: null,
    });
    assert.deepEqual([b.ready, b.blocks, b.phase, b.rest, b.spent, b.size], [false, ["after a (todo)"], null, false, { usd: 0, unpriced: 0 }, null]);
    assert.equal(b.cloudReady, false);
  });

  it("counts a story held back only by its priority or its epic's as cloud-ready", () => {
    checkout();
    writeStory(root, story("c", { priority: null }));
    writeStory(root, story("d", { priority: null, after: ["a"] }));
    writeStory(root, story("f", { epic: "none.md" }));
    mkdirSync(join(root, EPICS_READY_DIR), { recursive: true });
    writeFileSync(join(root, EPICS_READY_DIR, "none.md"), "# none\n\n**Status:** READY\n\n## Problem\n");
    const backlog = loadBacklog(root);
    backlog.today = "2026-12-05";
    const stories = new Map(backlogView(backlog, noLedger()).items.flatMap((i) => i.stories.map((s) => [s.id, s] as const)));
    const shape = (id: string) => [stories.get(id)!.ready, stories.get(id)!.blocks, stories.get(id)!.cloudReady];
    assert.deepEqual(shape("c"), [false, ["no priority"], true]);
    assert.deepEqual(shape("d"), [false, ["no priority", "after a (todo)"], false]);
    assert.deepEqual(shape("f"), [false, ["epic has no priority"], true]);
  });

  it("marks a story whose front matter sets `reload` and no other", () => {
    checkout();
    writeStory(root, story("c", { reload: true }));
    const backlog = loadBacklog(root);
    backlog.today = "2026-12-05";
    const stories = new Map(backlogView(backlog, noLedger()).items.flatMap((i) => i.stories.map((s) => [s.id, s] as const)));
    assert.deepEqual([stories.get("c")!.reload, stories.get("a")!.reload], [true, false]);
  });

  it("marks a story whose front matter sets `skipRetro`, in the view and on its `--status` line, and no other", () => {
    checkout();
    writeStory(root, story("c", { skipRetro: true }));
    const backlog = loadBacklog(root);
    backlog.today = "2026-12-05";
    const stories = new Map(backlogView(backlog, noLedger()).items.flatMap((i) => i.stories.map((s) => [s.id, s] as const)));
    assert.deepEqual([stories.get("c")!.skipRetro, stories.get("a")!.skipRetro], [true, false]);
    const lines = statusLines(backlog, noLedger()).filter((l) => /^ {2}[ac]:/.test(l));
    assert.equal(lines.length, 2);
    assert.match(lines.find((l) => l.startsWith("  c:"))!, /^ {2}c: todo; .* \(no retro\)$/);
    assert.doesNotMatch(lines.find((l) => l.startsWith("  a:"))!, /no retro/);
  });

  it("drops a parked stop once the story parked before planning is ready, and keeps it while blocked or mid-run with its flag", () => {
    checkout();
    writeStory(root, story("c", { status: "planned", parked: true }));
    const parked = { stop: { reason: "a decision", at: "2026-12-01T00:00:00Z", parked: true } };
    for (const id of ["z", "b", "c"]) writeStoryState(root, id, parked);
    const backlog = loadBacklog(root);
    backlog.today = "2026-12-05";
    const stops = new Map(backlogView(backlog, noLedger()).items.flatMap((i) => i.stories.map((s) => [s.id, s.stop] as const)));
    const kept = { reason: "a decision", parked: true };
    assert.deepEqual([stops.get("z"), stops.get("b"), stops.get("c")], [null, kept, kept]);
  });

  it("shows a story parked mid-run whose `parked` flag is gone as going on at its phase, with no stop", () => {
    checkout();
    writeStory(root, story("c", { status: "running" }));
    writeStoryState(root, "c", { phases: ["P1", "P2"], phase: "P1", rest: true, stop: { reason: "phase P1 BLOCKED", at: "2026-12-01T00:00:00Z", parked: true } });
    const backlog = loadBacklog(root);
    backlog.today = "2026-12-05";
    const c = backlogView(backlog, noLedger()).items.flatMap((i) => i.stories).find((s) => s.id === "c")!;
    assert.deepEqual([c.stop, c.settled], [null, true]);
    assert.match(statusLines(backlog, noLedger()).find((l) => l.startsWith("  c:"))!, /^ {2}c: goes on at P1;/);
  });

  it("shows a story of every status but done, and an epic whose stories are all done not at all", () => {
    checkout();
    for (const status of STORY_STATUSES) writeStory(root, story(`s-${status}`, { status }));
    writeStory(root, story("d", { status: "done", epic: "gone.md" }));
    const backlog = loadBacklog(root);
    backlog.today = "2026-12-05";
    const items = backlogView(backlog, noLedger()).items;
    assert.deepEqual(items.map((i) => i.name), ["z", "e.md"]);
    const statuses = new Map(items.flatMap((i) => i.stories.map((s) => [s.id, s.status] as const)));
    assert.deepEqual(
      STORY_STATUSES.map((status) => statuses.get(`s-${status}`) ?? null),
      ["todo", "planned", "running", "finishing", null],
    );
  });

  it("prints each top-level item and its open stories, then the opportunities", () => {
    const b = checkout();
    assert.deepEqual(statusLines(b, noLedger()), [
      "story z (p1)",
      "  z: todo; ready",
      "epic e.md (p2): 2 open",
      "  a: todo at phase P1 (rest); ready",
      "  b: todo; blocked after a (todo)",
      "opportunities: none",
    ]);
  });

  it("prints a story under way by its stage: a finishing one at its next end step, a stopped running one with the reason", () => {
    checkout();
    writeStory(root, lone("f", { status: "finishing", priority: 3 }));
    writeStoryState(root, "f", { phase: "P2", spent: [{ step: "P1", points: 1 }, { step: "P2", points: 1 }] });
    writeStory(root, lone("r", { status: "running", priority: 4 }));
    writeStoryState(root, "r", { phase: "P2", rest: true, stop: { reason: "the verify failed", at: "2026-12-01T00:00:00Z" } });
    writeStory(root, lone("q", { status: "running", priority: 5 }));
    writeStoryState(root, "q", { phase: "P3", rest: true });
    const backlog = loadBacklog(root);
    backlog.today = "2026-12-05";
    const lines = statusLines(backlog, noLedger());
    assert.deepEqual(
      lines.filter((l) => /^ {2}[frq]:/.test(l)),
      ["  f: retro; blocked status finishing", "  r: stopped at P2: the verify failed; blocked status running", "  q: P3 (rest); blocked status running"],
    );
  });

  it("prints a finishing story with a skipped retro entry as merging", () => {
    checkout();
    writeStory(root, lone("f", { status: "finishing", priority: 3 }));
    writeStoryState(root, "f", { phase: "P2", spent: [{ step: "P2", points: 1 }, { step: "retro", points: 0, usd: 0, skipped: "small: $3.10, no incident" }] });
    const backlog = loadBacklog(root);
    backlog.today = "2026-12-05";
    assert.deepEqual(statusLines(backlog, noLedger()).filter((l) => /^ {2}f:/.test(l)), ["  f: merging; blocked status finishing"]);
  });

  it("shows a story whose cloud record does not parse as unusable, with why, in the view and on its `--status` line", () => {
    const backlog = checkout();
    const file = cloudRecordPath(root, "z");
    mkdirSync(join(file, ".."), { recursive: true });
    writeFileSync(file, "{");
    const stories = new Map(backlogView(backlog, noLedger()).items.flatMap((i) => i.stories.map((s) => [s.id, s] as const)));
    const z = stories.get("z")!;
    assert.equal(z.cloud, "unusable");
    assert.match(z.cloudError ?? "", /z\.json is not usable: /);
    assert.deepEqual([stories.get("a")!.cloud, stories.get("a")!.cloudError], [null, null]);
    const line = statusLines(backlog, noLedger()).find((l) => l.startsWith("  z:"))!;
    assert.equal(line, `  z: todo; ready; cloud record unusable: ${z.cloudError}`);
  });
});
