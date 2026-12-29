import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { Backlog, Story } from "./backlog.ts";
import type { SizeChange } from "./backlog-record.ts";
import { candidatesLines, firstEstimate, mapForecast, phasesRan, ranFar, ratioSize, sizeHintLines, type SizeFacts } from "./backlog-sizes.ts";
import type { MainCheckout } from "./checkouts.ts";
import { phaseName, storyId } from "./plan-paths.ts";

const change = (from: number | null, to: number, phase: string | null): SizeChange => ({ from, to, reason: "r", after: null, phase: phase === null ? null : phaseName(phase), by: "agent", at: "2026-12-10T09:00:00.000Z" });

const story = (id: string, status: Story["status"], size: number | null, more: Partial<Story> = {}): Story => ({
  id: storyId(id),
  status,
  epic: "e.md",
  priority: 1,
  after: [],
  related: [],
  size,
  defer_until: null,
  effort: "high",
  areas: ["tooling"],
  body: `Part of ${id}.\n`,
  ...more,
});

const backlogOf = (stories: Story[]): Backlog => ({ root: "/nowhere" as MainCheckout, stories, epics: new Map(), problems: [], unparsed: [], today: "2026-12-10" });

describe("size measures", () => {
  it("take the first estimate from the first change, a null one from the size it set, and the map forecast from phase 1's", () => {
    assert.deepEqual(
      [firstEstimate(3, []), firstEstimate(7, [change(3, 7, "1")]), firstEstimate(5, [change(null, 5, "1")]), mapForecast([change(3, 4, null), change(4, 7, "1")]), mapForecast([change(3, 4, "2")])],
      [3, 3, 5, 7, null],
    );
  });

  it("count a story far by two or more phases or at least twice its first estimate, and ratio sizes rounded up from 1", () => {
    assert.deepEqual([ranFar(3, 5), ranFar(4, 2), ranFar(1, 2), ranFar(3, 4), ranFar(null, 9), ranFar(3, null)], [true, true, true, false, false, false]);
    assert.deepEqual([ratioSize(2, 3, 7), ratioSize(1, 4, 1), ratioSize(null, 3, 7)], [5, 1, null]);
  });

  it("count the phases run by the distinct phases of their costs, else the plan's", () => {
    const cost = (phase: string) => ({ phase: phaseName(phase), units: 0 });
    assert.deepEqual([phasesRan({ costs: [cost("1"), cost("2"), cost("2")], phases: ["1"] }), phasesRan({ phases: ["1", "2"] }), phasesRan({})], [2, 2, null]);
  });
});

describe("resize-candidates", () => {
  const facts: Record<string, SizeFacts> = {
    over: { sizes: [], ran: 7, busy: false },
    under: { sizes: [], ran: 1, busy: false },
    near: { sizes: [], ran: 4, busy: false },
    mapped: { sizes: [change(3, 7, "1")], ran: 7, busy: false },
    unsized: { sizes: [change(null, 5, "1")], ran: 6, busy: false },
    raised: { sizes: [change(1, 3, null), change(3, 4, null), change(4, 2, "1")], ran: 2, busy: false },
    busy: { sizes: [], ran: null, busy: true },
  };
  const read = (id: string): SizeFacts => facts[id] ?? { sizes: [], ran: null, busy: false };
  const backlog = backlogOf([
    story("over", "done", 3),
    story("under", "done", 4),
    story("near", "done", 3),
    story("mapped", "done", 7),
    story("unsized", "done", 5),
    story("raised", "done", 2),
    story("busy", "running", 2),
    story("sibling", "todo", 2),
    story("lone", "todo", 1, { epic: null }),
  ]);

  it("prints the verdict against the first estimate and the epic's open stories not under way with their ratio sizes; --all adds every other", () => {
    assert.deepEqual(candidatesLines(backlog, "over", false, read), ["over: first estimate 3, ran 7: it ran far from its size (over)", "open stories of epic e.md:", "  sibling  size 2, ratio 5"]);
    assert.deepEqual(candidatesLines(backlog, "under", true, read), [
      "under: first estimate 4, ran 1: it ran far from its size (under)",
      "open stories of epic e.md:",
      "  sibling  size 2, ratio 1",
      "every other open story:",
      "  lone  size 1, ratio 1, lone: Part of lone.",
    ]);
    assert.deepEqual(candidatesLines(backlog, "near", true, read), ["near: first estimate 3, ran 4: it did not run far from its size"]);
  });

  it("measures a story resized at phase 1 from its first estimate, and one whose null size phase 1 set from that size", () => {
    assert.deepEqual(candidatesLines(backlog, "mapped", false, read).slice(0, 1), ["mapped: first estimate 3, map forecast 7, ran 7: it ran far from its size (over)"]);
    assert.deepEqual(candidatesLines(backlog, "unsized", false, read), ["unsized: first estimate 5, map forecast 5, ran 6: it did not run far from its size"]);
  });

  it("prints the size a story started with when a change before its run had moved its first estimate", () => {
    assert.equal(candidatesLines(backlog, "raised", false, read)[0], "raised: first estimate 1, size 4 at the start, map forecast 2, ran 2: it ran far from its size (over)");
  });

  it("prints the done stories of the epic and those with the same areas and effort for size-hint", () => {
    const hint = backlogOf([story("new", "todo", 2), story("over", "done", 3), story("other", "done", 2, { epic: "f.md" }), story("xhigh", "done", 2, { epic: "f.md", effort: "max" })]);
    assert.deepEqual(sizeHintLines(hint, "new", read), [
      "size hint for new (size 2, effort high, areas tooling):",
      "done stories of epic e.md:",
      "  over  size 3, first estimate 3, ran 7",
      "done stories with the same areas and effort:",
      "  other  size 2, first estimate 2, ran ?",
    ]);
  });
});
