import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, it } from "node:test";

import { type Backlog, loadBacklog, type Story, type StoryState } from "./backlog.ts";
import type { Park } from "./backlog-schemas.ts";
import { REFILL_KIND } from "./backlog-standing.ts";
import { seedRoot } from "./backlog-store-seed.ts";
import { EPICS_DIR, phaseName, storyId } from "./plan-paths.ts";
import { blockedBy, type BlockedState, carried, exceptCloudHolders, footprint, generatedBlocksOnly, globMatch, HUB_PATHS, MERGE_SAFE_PATHS, mergeSafePatterns, Mutex, overlapPaths, parallelBlock, rankBlock, rankedNext, slotBlock, slotBlockers, takenUp, touchesHub, underWayOutside, waitingStories, withoutGeneratedBlocks, withoutMergeSafe, workersLine } from "./run-queue-slots.ts";
import { writeStoryFileOf } from "./run-queue-world.ts";
import { tempCheckout } from "./temp-checkout.ts";
import type { MainCheckout } from "./checkouts.ts";

/** A phase's park of one decision, answered and lifted when `lifted`. */
function phasePark(lifted: boolean): Park {
  const answer = { text: "yes", accepted: true, at: "2026-12-08T00:00:00Z" };
  const decision = { n: 1, text: "Which way?", recommendation: "this way", confidence: "high" as const };
  return { at: "2026-12-07T00:00:00Z", by: "phase", phase: phaseName("1"), decisions: [lifted ? { ...decision, answer } : decision], ...(lifted ? { lifted: answer.at } : {}) };
}

describe("run-queue-slots", () => {
  let root: MainCheckout;

  type StorySpec = Partial<Omit<Story, "id" | "body">> & { body?: string };

  /** A story in an epic unless `epic: null`; ready by default (todo, priority 1). */
  function story(id: string, spec: StorySpec = {}): Story {
    const { body, ...front } = spec;
    return { status: "todo", epic: "e.md", priority: 1, after: [], related: [], size: 1, defer_until: null, ...front, id: storyId(id), body: body ?? "The part.\n" };
  }

  const lone = (id: string, spec: StorySpec = {}): Story => story(id, { epic: null, body: "The spec.\n\n**Design authority:** *none*.\n", ...spec });

  function epic(name: string, header = ""): [string, string] {
    return [`${EPICS_DIR}/${name}`, `# ${name}\n\n**Status:** READY\n${header}\n## Problem\n`];
  }

  /** The lifecycle a story under way is seeded with when a test names none: one phase, not yet begun. */
  const UNDER_WAY: StoryState = { phases: ["P1"], phase: "P1" };

  /**
   * A checkout with `stories` and three ready epics, `e.md`, `f.md` and the parallel `p.md`, each of priority 1: the
   * stories' files, and a store seeded with each story's status and priority and each epic's priority.
   */
  function checkout(stories: Story[]): Backlog {
    root = tempCheckout("run-queue-slots-");
    for (const [rel, text] of [epic("e.md"), epic("f.md"), epic("p.md", "**Parallel:** yes\n")]) {
      mkdirSync(join(root, rel, ".."), { recursive: true });
      writeFileSync(join(root, rel), text);
    }
    for (const s of stories) writeStoryFileOf(root, s);
    const states = Object.fromEntries(stories.filter((s) => s.status === "planned" || s.status === "running").map((s) => [s.id, UNDER_WAY]));
    seedRoot(root, stories, states, { "e.md": 1, "f.md": 1, "p.md": 1 });
    const backlog = loadBacklog(root, new Date());
    backlog.today = "2026-12-07";
    return backlog;
  }

  const get = (b: Backlog, id: string): Story => b.stories.find((s) => s.id === id)!;
  const block = (b: Backlog, id: string, ...underWay: string[]): string | null => slotBlock(b, get(b, id), underWay.map((u) => get(b, u)));

  const blockers = (b: Backlog, id: string, ...underWay: string[]) => slotBlockers(b, get(b, id), underWay.map((u) => get(b, u)));

  afterEach(() => {
    if (root) rmSync(root, { recursive: true, force: true });
  });

  it("matches globs: ** across folders, * within one, a trailing / as a folder", () => {
    assert.ok(globMatch("src/**/*.generated.ts", "src/realize/tables.generated.ts"));
    assert.ok(globMatch("src/**/*.generated.ts", "src/a/b/c.generated.ts"));
    assert.ok(!globMatch("src/**/*.generated.ts", "src/realize/tables.ts"));
    assert.ok(globMatch("data/lexicon-*.csv", "data/lexicon-core.csv"));
    assert.ok(!globMatch("data/lexicon-*.csv", "data/sub/lexicon-core.csv"));
    assert.ok(globMatch("docs/grammar/", "docs/grammar/cheat-sheets/x.md"));
    assert.ok(!globMatch("docs/grammar/", "docs/meta/x.md"));
  });

  it("tells which hubs an entry touches", () => {
    assert.ok(touchesHub("src/realize/", "src/**/*.generated.ts"));
    assert.ok(touchesHub("data/", "data/lexicon-*.csv"));
    assert.ok(!touchesHub("data/claritish-flows.json", "data/lexicon-*.csv"));
    assert.ok(!HUB_PATHS.some((h) => touchesHub("data/claritish-flows.json", h)));
    assert.ok(!HUB_PATHS.some((h) => touchesHub("docs/grammar/beginner/verbs.md", h)));
    assert.ok(!HUB_PATHS.some((h) => touchesHub("docs/grammar/cheat-sheets/numbers.md", h)));
    assert.ok(touchesHub("package.json", "package.json"));
    assert.ok(!touchesHub("scripts/", "package.json"));
  });

  it("finds overlaps between file, folder and glob entries", () => {
    assert.deepEqual(overlapPaths(["scripts/a.ts", "scripts/b.ts"], ["scripts/b.ts"]), ["scripts/b.ts"]);
    assert.deepEqual(overlapPaths(["scripts/lib/"], ["scripts/lib/x.ts"]), ["scripts/lib/"]);
    assert.deepEqual(overlapPaths(["scripts/lib/x.ts"], ["scripts/lib/"]), ["scripts/lib/x.ts"]);
    assert.deepEqual(overlapPaths(["scripts/lib/"], ["scripts/"]), ["scripts/lib/"]);
    assert.deepEqual(overlapPaths(["scripts/lib/run-queue-*.ts"], ["scripts/lib/run-queue-slots.ts"]), ["scripts/lib/run-queue-*.ts"]);
    assert.deepEqual(overlapPaths(["scripts/a.ts", "src/b.ts"], ["scripts/c.ts", "docs/meta/d.md"]), []);
  });

  it("counts a hub only when both lists touch it", () => {
    assert.deepEqual(overlapPaths(["docs/grammar/verbs.md"], ["docs/grammar/nouns.md"]), []);
    assert.deepEqual(overlapPaths(["docs/grammar/verbs.md"], ["docs/grammar/verbs.md"]), ["docs/grammar/verbs.md"]);
    assert.deepEqual(overlapPaths(["docs/grammar/"], ["docs/grammar/nouns.md"]), ["docs/grammar/"]);
    assert.deepEqual(overlapPaths(["package.json", "scripts/a.ts"], ["package.json"]), ["package.json"]);
    assert.deepEqual(overlapPaths(["docs/grammar/verbs.md"], ["scripts/a.ts"]), []);
    assert.deepEqual(overlapPaths(["docs/grammar/cheat-sheets/vowels.md"], ["docs/grammar/cheat-sheets/numbers.md"]), []);
    assert.deepEqual(overlapPaths(["docs/grammar/cheat-sheets/vowels.md"], ["docs/grammar/cheat-sheets/vowels.md"]), ["docs/grammar/cheat-sheets/vowels.md"]);
    assert.deepEqual(overlapPaths(["src/realize/"], ["src/grammar/ids.generated.ts"]), ["src/**/*.generated.ts"]);
    assert.deepEqual(overlapPaths(["src/grammar/ids.generated.ts"], ["src/realize/"]), ["src/**/*.generated.ts"]);
  });

  it("tells a page changed only inside its generated blocks", () => {
    const page = (readBy: string, rows: string, prose: string): string =>
      [
        "# Page",
        "<!-- read-by (generated: npm run page-readers -- --write; do not edit)",
        readBy,
        "-->",
        prose,
        "<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)",
        rows,
        "-->",
        "End.",
      ].join("\n");
    const base = page("Inbound links: x", "rows: 1", "Prose.");
    assert.ok(generatedBlocksOnly(base, page("Inbound links: y", "rows: 2", "Prose.")));
    assert.ok(!generatedBlocksOnly(base, page("Inbound links: y", "rows: 1", "Prose, edited.")));
    assert.ok(!generatedBlocksOnly(base, base));
    assert.ok(!generatedBlocksOnly(null, base));
    assert.ok(!generatedBlocksOnly(base, null));
    assert.equal(withoutGeneratedBlocks("<!-- lint off -->\ntext\n-->"), "<!-- lint off -->\ntext\n-->");
  });

  it("tells a cheat sheet changed only inside its generated blocks", () => {
    const sheet = (row: string, prose: string): string =>
      ["# Sheet", prose, "<!-- generated: overlays pos=th -->", "| Ageben | English |", row, "<!-- /generated -->", "End."].join("\n");
    const base = sheet("| `a` | one |", "Prose.");
    assert.ok(generatedBlocksOnly(base, sheet("| `a` | one, two |", "Prose.")));
    assert.ok(!generatedBlocksOnly(base, sheet("| `a` | one, two |", "Prose, edited.")));
    assert.ok(!generatedBlocksOnly(base, sheet("| `a` | one |", "Prose.").replace("overlays pos=th", "overlays pos=h")));
  });

  it("reads the merge-safe paths from .gitattributes", () => {
    const attributes = ["# a comment", "docs/backlog/follow-ups.md merge=union", "/src/x-*.tsv merge=union", "times.tsv merge=union", "*.png binary", ""].join("\n");
    assert.deepEqual(mergeSafePatterns(attributes), ["AGENTS.md", "scripts/lib/test-doc-reads.json", "docs/backlog/follow-ups.md", "src/x-*.tsv", "**/times.tsv"]);
    assert.deepEqual(MERGE_SAFE_PATHS, ["AGENTS.md", "scripts/lib/test-doc-reads.json"]);
  });

  it("counts the paths of the repo's own merge drivers as merge-safe, and not another driver's", () => {
    const attributes = [
      "data/lexicon-published.csv merge=ageben-lexicon",
      "docs/grammar/.vitepress/lib/reading-order.json merge=ageben-sidebar",
      "data/other.csv merge=someone-else",
      "*.lock merge=binary",
    ].join("\n");
    assert.deepEqual(mergeSafePatterns(attributes), ["AGENTS.md", "scripts/lib/test-doc-reads.json", "data/lexicon-published.csv", "docs/grammar/.vitepress/lib/reading-order.json"]);
  });

  it("leaves merge-safe files out of an overlap, but not a folder that holds them", () => {
    const safe = mergeSafePatterns("docs/backlog/follow-ups.md merge=union\ntimes.tsv merge=union\n");
    const all = ["AGENTS.md", "scripts/lib/test-doc-reads.json", "docs/backlog/follow-ups.md", "a/times.tsv"];
    assert.deepEqual(overlapPaths(all, all, safe), []);
    assert.deepEqual(overlapPaths(["AGENTS.md", "scripts/a.ts"], ["AGENTS.md", "scripts/a.ts"], safe), ["scripts/a.ts"]);
    assert.deepEqual(overlapPaths(["docs/backlog/"], ["docs/backlog/"], safe), ["docs/backlog/"]);
    assert.deepEqual(overlapPaths(["AGENTS.md"], ["AGENTS.md"]), ["AGENTS.md"]);
    assert.deepEqual(withoutMergeSafe(["AGENTS.md", "docs/backlog/", "x.md"], safe), ["docs/backlog/", "x.md"]);
  });

  it("takes a story's footprint from its handoff's work map and clusters left, and none before the map", () => {
    const handoff = [
      "# Handoff",
      "",
      "## Work map",
      "",
      "| D1 | `scripts/b.ts`, `scripts/a.ts` |",
      "",
      "## Closed files",
      "",
      "- `scripts/c.ts`",
      "",
      "## Clusters left",
      "",
      "1. **C2** `scripts/a.ts`, `docs/meta/x.md`",
      "",
    ].join("\n");
    assert.deepEqual(footprint(handoff), ["docs/meta/x.md", "scripts/a.ts", "scripts/b.ts"]);
    assert.deepEqual(footprint(""), []);
  });

  it("prints the unit cap with one slot or more", () => {
    assert.equal(workersLine(2, 4), "parallel 2: up to 8 workers at once (MAX_WORKERS 4 per slot)");
    assert.equal(workersLine(3, 4), "parallel 3: up to 12 workers at once (MAX_WORKERS 4 per slot)");
    assert.equal(workersLine(4, 3), "parallel 4: up to 12 workers at once (MAX_WORKERS 3 per slot)");
    assert.equal(workersLine(1, 4), "parallel 1: up to 4 workers at once (MAX_WORKERS 4)");
  });

  it("holds a story of the same epic, a carryover of an epic story included", () => {
    const b = checkout([story("e1"), story("e2"), story("f1", { epic: "f.md" }), lone("e1-carry", { from: "e1" })]);
    assert.equal(block(b, "e2", "e1"), "same epic as e1");
    assert.equal(block(b, "e1-carry", "e2"), "same epic as e2");
    assert.equal(block(b, "f1", "e1"), null);
  });

  it("lets the stories of a parallel epic share the slots, but still holds an after path or a refill between them", () => {
    const b = checkout([story("p1", { epic: "p.md" }), story("p2", { epic: "p.md" }), story("p3", { epic: "p.md", after: ["p1"] }), lone("p1-carry", { from: "p1" })]);
    assert.equal(block(b, "p2", "p1"), null);
    assert.equal(block(b, "p1-carry", "p2"), null);
    assert.equal(block(b, "p3", "p1"), "after path to p1");
    assert.equal(block(b, "p2", "p1", "p3"), null);
  });

  it("holds a story with an after path either way, through another story too", () => {
    const b = checkout([lone("a"), lone("b", { after: ["a"] }), lone("c", { after: ["b"] }), lone("d")]);
    assert.equal(block(b, "b", "a"), "after path to a");
    assert.equal(block(b, "a", "b"), "after path from b");
    assert.equal(block(b, "c", "a"), "after path to a");
    assert.equal(block(b, "a", "c"), "after path from c");
    assert.equal(block(b, "d", "c"), null);
  });

  it("checks a candidate against every story under way, the third of three included", () => {
    const b = checkout([lone("a"), lone("b"), story("e1"), lone("c", { after: ["d"] }), lone("d"), story("e2"), lone("x")]);
    assert.equal(block(b, "e2", "a", "b", "e1"), "same epic as e1");
    assert.equal(block(b, "c", "a", "b", "d"), "after path to d");
    assert.equal(block(b, "d", "a", "b", "c"), "after path from c");
    assert.equal(block(b, "x", "a", "b", "e1"), null);
  });

  it("holds a refill, and any story while a refill is under way", () => {
    const b = checkout([lone("r", { kind: REFILL_KIND }), lone("x"), lone("y")]);
    assert.equal(block(b, "r", "x"), "a refill");
    assert.equal(block(b, "x", "r"), "refill r under way");
    assert.equal(block(b, "x", "y"), null);
    assert.equal(block(b, "x"), null);
  });

  it("holds a global story beside any other, and any story while a global one is under way", () => {
    const b = checkout([lone("g", { global: true }), lone("x"), lone("y")]);
    assert.equal(block(b, "g", "x"), "a global story");
    assert.equal(block(b, "x", "g"), "global story g under way");
    assert.equal(block(b, "g"), null);
    assert.deepEqual(blockers(b, "g", "x", "y"), { why: "a global story", by: ["x", "y"] });
    assert.deepEqual(blockers(b, "x", "y", "g"), { why: "global story g under way", by: ["g"] });
  });

  /** A lone story `next` can pick: ready, with a Definition of Done. */
  const ready = (id: string, spec: StorySpec = {}): Story => lone(id, { body: "The spec.\n\n**Design authority:** *none*.\n\n## Definition of Done\n\n- It is done.\n", ...spec });

  it("rankedNext largest takes the ready story with the most phases, ties by priority, and logs when it skips priority order", () => {
    const b = checkout([ready("a", { priority: 1, size: 1 }), ready("b", { priority: 2, size: 3 }), ready("c", { priority: 3, size: 2 }), ready("d", { priority: 4, size: 3 })]);
    const pick = (prioritize: "largest" | null, ...held: string[]) => rankedNext(b, (s) => (held.includes(s.id) ? "held" : null), prioritize).story?.id ?? null;
    assert.equal(pick(null), "a", "no prioritize: priority order");
    assert.equal(pick("largest"), "b", "the biggest, the first in priority order among them");
    assert.equal(pick("largest", "b"), "d");
    assert.equal(pick("largest", "b", "d"), "c", "the size-3 stories held: the next biggest");
    assert.equal(pick("largest", "b", "c", "d"), "a");
    assert.equal(pick("largest", "a", "b", "c", "d"), null);
    const found = rankedNext(b, () => null, "largest");
    const passed = found.passedOver.flatMap((i) => i.stories.map((s) => `${s.id}: ${s.blocks.join(", ")}`));
    assert.deepEqual(passed, ["a: size 1 below 3"], "the size is the reason logged");
    assert.equal(found.why, "prioritize largest: taking b (size 3) before a (size 1)");
    assert.equal(rankedNext(b, (s) => (s.id === "a" ? "held" : null), "largest").why, undefined, "the plain pick needs no note");
  });

  it("rankedNext widest takes the ready story with the most areas, a global story widest, ties by priority", () => {
    const b = checkout([
      ready("a", { priority: 1, areas: ["engine"] }),
      ready("b", { priority: 2, areas: ["engine", "tooling"] }),
      ready("c", { priority: 3, areas: ["language", "engine", "learner"] }),
      ready("g", { priority: 4, global: true }),
    ]);
    const pick = (...held: string[]) => rankedNext(b, (s) => (held.includes(s.id) ? "held" : null), "widest").story?.id ?? null;
    assert.equal(pick(), "g", "a global story counts every area");
    assert.equal(pick("g"), "c");
    assert.equal(pick("g", "c"), "b");
    assert.equal(rankedNext(b, (s) => (s.id === "g" ? "held" : null), "widest").why, "prioritize widest: taking c (3 areas) before a (1 area)");
    assert.equal(rankedNext(b, () => null, "widest").why, "prioritize widest: taking g (global) before a (1 area)");
  });

  it("rankBlock never holds a refill story, and ranks a story with no size, or no areas under widest, after every story that has one", () => {
    const b = checkout([]);
    assert.equal(rankBlock(b, lone("r", { kind: REFILL_KIND, size: 1 }), "largest", 3), null);
    assert.equal(rankBlock(b, lone("n", { size: null }), "largest", 1), "size none, ranked last");
    assert.equal(rankBlock(b, lone("s", { size: 2 }), "largest", 3), "size 2 below 3");
    assert.equal(rankBlock(b, lone("s", { size: 3 }), "largest", 3), null);
    assert.equal(rankBlock(b, lone("w", { areas: ["engine"] }), "widest", 2), "1 area below 2 areas");
    assert.equal(rankBlock(b, lone("none"), "widest", 1), "no areas, ranked last");
    const ranked = checkout([ready("big", { priority: 2, size: 3 }), ready("r", { kind: REFILL_KIND, priority: 1, size: 1 }), ready("n", { priority: 0.5, size: null }), ready("small", { priority: 3, size: 1 })]);
    const pick = (...held: string[]) => rankedNext(ranked, (s) => (held.includes(s.id) ? "held" : null), "largest").story?.id ?? null;
    assert.equal(pick(), "r", "a refill story passes every floor");
    assert.equal(pick("r"), "big");
    assert.equal(pick("r", "big"), "small", "a sized story before the sizeless one, despite its priority");
    assert.equal(pick("r", "big", "small"), "n", "the sizeless story once no sized one is ready");
    assert.equal(rankedNext(ranked, (s) => (["r", "big", "small"].includes(s.id) ? "held" : null), "largest").why, undefined);
  });

  it("parallelBlock holds a global story only while parallel is above 1", () => {
    assert.equal(parallelBlock(lone("g", { global: true }), 1), null);
    assert.equal(parallelBlock(lone("g", { global: true }), 2), "global story, runs only with parallel 1 (parallel is 2)");
    assert.equal(parallelBlock(lone("x"), 3), null);
  });

  it("slotBlockers names every sibling under way, with slotBlock's reason", () => {
    const b = checkout([story("e1"), story("e2"), story("e3"), lone("x")]);
    assert.deepEqual(blockers(b, "e3", "e1", "x", "e2"), { why: "same epic as e1", by: ["e1", "e2"] });
    assert.equal(blockers(b, "x", "e1", "e2"), null);
    assert.equal(blockers(b, "x"), null);
  });

  it("slotBlockers names each story with an after path either way", () => {
    const b = checkout([lone("a"), lone("b", { after: ["a"] }), lone("c", { after: ["b"] }), lone("d")]);
    assert.deepEqual(blockers(b, "b", "d", "a", "c"), { why: "after path to a", by: ["a", "c"] });
    assert.deepEqual(blockers(b, "a", "c"), { why: "after path from c", by: ["c"] });
  });

  it("slotBlockers names the refill under way, and every story under way for a refill", () => {
    const b = checkout([lone("r", { kind: REFILL_KIND }), lone("x"), lone("y"), story("e1"), story("e2")]);
    assert.deepEqual(blockers(b, "x", "y", "r"), { why: "refill r under way", by: ["r"] });
    assert.deepEqual(blockers(b, "r", "x", "y"), { why: "a refill", by: ["x", "y"] });
    assert.deepEqual(blockers(b, "e2", "r", "e1"), { why: "same epic as e1", by: ["r", "e1"] });
  });

  it("exceptCloudHolders drops a held record only for a story its by names", () => {
    const b = checkout([story("e1"), story("e2"), story("e3"), lone("x")]);
    const held = new Map([["e2", ["e1"]]]);
    const underWay = [get(b, "x"), get(b, "e2")];
    assert.deepEqual(exceptCloudHolders(underWay, held, get(b, "e1")).map((s) => s.id), ["x"]);
    assert.deepEqual(exceptCloudHolders(underWay, held, get(b, "e3")).map((s) => s.id), ["x", "e2"]);
    assert.equal(slotBlock(b, get(b, "e1"), exceptCloudHolders(underWay, held, get(b, "e1"))), null);
    assert.equal(slotBlock(b, get(b, "e3"), exceptCloudHolders(underWay, held, get(b, "e3"))), "same epic as e2");
  });

  it("Mutex runs its calls one at a time, in the order they came", async () => {
    const lock = new Mutex();
    const seen: string[] = [];
    const step = (name: string, ms: number) =>
      lock.run(async () => {
        seen.push(`${name} in`);
        await new Promise((done) => setTimeout(done, ms));
        seen.push(`${name} out`);
        return name;
      });
    const results = await Promise.all([step("a", 20), step("b", 0), lock.run(() => "c")]);
    assert.deepEqual(results, ["a", "b", "c"]);
    assert.deepEqual(seen, ["a in", "a out", "b in", "b out"]);
  });

  it("Mutex lets the next call in when one throws, and passes the throw on", async () => {
    const lock = new Mutex();
    const failed = lock.run(async () => {
      throw new Error("boom");
    });
    const after = lock.run(() => "next");
    await assert.rejects(failed, /boom/);
    assert.equal(await after, "next");
    await assert.rejects(
      lock.run(() => {
        throw new Error("sync");
      }),
      /sync/,
    );
    assert.equal(await lock.run(() => 1), 1);
  });

  it("waitingStories: a held story waits while the story it is held for is in a slot or under way off one", () => {
    const backlog = checkout([
      lone("one", { status: "running" }),
      lone("two", { status: "planned" }),
      lone("three", { status: "planned" }),
      lone("four", { status: "planned" }),
      lone("five", { status: "planned" }),
      lone("parked", { status: "running" }),
      lone("six", { status: "planned" }),
    ]);
    const held = (by: string): StoryState => ({ held: { by, paths: ["scripts/a.ts"], why: "footprint", at: "2026-12-07" } });
    const states: Record<string, BlockedState> = {
      two: held("one"),
      three: held("two"),
      four: held("gone"),
      five: { ...held("one"), stop: { reason: "x", at: "2026-12-07T00:00:00Z" } },
      parked: { park: phasePark(false) },
      six: held("parked"),
    };
    const waiting = waitingStories(backlog, new Set(["one"]), (s) => states[s.id] ?? {});
    assert.deepEqual([...waiting].sort(), [["three", "two"], ["two", "one"]], "a missing, stopped or parked story keeps none waiting, nor does a stop of its own");
    assert.deepEqual([...waitingStories(backlog, new Set(), (s) => states[s.id] ?? {})].sort(), [["three", "two"], ["two", "one"]], "one under way off a slot still keeps two waiting");
    const mutual: Record<string, BlockedState> = { ...states, one: held("two") };
    assert.deepEqual([...waitingStories(backlog, new Set(), (s) => mutual[s.id] ?? {})], [["three", "two"]], "two stories held for each other do not wait");
  });

  it("waitingStories: a story with an open park keeps none waiting and waits itself for none; a lifted park blocks nothing", () => {
    const backlog = checkout([lone("one", { status: "running" }), lone("two", { status: "planned" }), lone("three", { status: "planned" }), lone("four", { status: "planned" })]);
    const held = (by: string): StoryState => ({ held: { by, paths: ["scripts/a.ts"], why: "footprint", at: "2026-12-07" } });
    const states: Record<string, BlockedState> = { one: { park: phasePark(false) }, two: held("one"), three: { ...held("four"), park: phasePark(false) }, four: { park: phasePark(true) } };
    assert.deepEqual([...waitingStories(backlog, new Set(), (s) => states[s.id] ?? {})], [], "a parked story is not under way, and a parked held story does not wait");
    const lifted: Record<string, BlockedState> = { ...states, one: { park: phasePark(true) } };
    assert.deepEqual([...waitingStories(backlog, new Set(), (s) => lifted[s.id] ?? {})], [["two", "one"]], "a lifted park is under way again");
  });

  it("blockedBy, underWayOutside, carried and takenUp: a park on the record is told apart from a stop", () => {
    const stop = { reason: "a failed verify", at: "2026-12-07T00:00:00Z" };
    const open = phasePark(false);
    const lifted = phasePark(true);
    assert.deepEqual(blockedBy("running", { stop, park: open }), { parked: true, stop, held: undefined }, "a park and a stop both show");
    assert.deepEqual(blockedBy("running", { park: lifted }), { parked: false, stop: undefined, held: undefined }, "a lifted park parks nothing");
    assert.equal(blockedBy("todo", { stop }).parked, false, "a stop alone parks nothing");
    assert.deepEqual(blockedBy("done", { stop, park: open }), { parked: false, stop: undefined, held: undefined }, "a done story has no blockers");
    const running = lone("r", { status: "running" });
    assert.equal(underWayOutside(running, {}, "h"), true);
    assert.equal(underWayOutside(running, { park: open }, "h"), false);
    assert.equal(underWayOutside(running, { park: lifted }, "h"), true);
    assert.equal(underWayOutside(lone("t", { status: "todo" }), { stop }, "h"), true);
    assert.equal(underWayOutside(lone("t", { status: "todo" }), { stop, park: open }, "h"), false);
    assert.equal(carried("running", undefined, open), false);
    assert.equal(carried("running", stop, open), false, "a parked story with a stop is not carried");
    assert.equal(carried("running", undefined, lifted), true);
    assert.equal(carried("todo", stop), true);
    assert.equal(carried("todo", undefined, lifted), false);
    assert.equal(carried("running", stop), true, "a stopped story with no park is carried");
    assert.equal(takenUp("running", undefined, false, lifted), true, "a mid-run park is taken up");
    assert.equal(takenUp("todo", undefined, false, lifted), false, "a park before planning is a start without --resume");
    assert.equal(takenUp("todo", undefined, true, lifted), true);
    assert.equal(takenUp("todo", undefined, false, open), false);
    assert.equal(takenUp("planned", undefined, false, open), true);
    assert.equal(takenUp("todo", undefined, true), false, "no park, no stop: a start");
  });

  it("waitingStories: a finishing story held by drift does not wait, one held otherwise does", () => {
    const backlog = checkout([lone("one", { status: "running" }), lone("two", { status: "finishing" }), lone("three", { status: "finishing" })]);
    const states: Record<string, StoryState> = {
      two: { held: { by: "one", paths: ["scripts/a.ts"], why: "drift", at: "2026-12-07" } },
      three: { held: { by: "one", paths: ["scripts/a.ts"], why: "footprint", at: "2026-12-07" } },
    };
    assert.deepEqual([...waitingStories(backlog, new Set(["one"]), (s) => states[s.id] ?? {})], [["three", "one"]]);
  });
});
