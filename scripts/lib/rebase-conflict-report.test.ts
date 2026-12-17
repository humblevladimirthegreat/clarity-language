// The conflict rankings of `run-stats --conflicts` over hand-written merger lines.
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { RunLine } from "./full-runs-line.ts";
import { rankConflicts } from "./rebase-conflict-report.ts";

const merger = (story: string, cost_usd: number, extra: Partial<RunLine> = {}): RunLine => ({
  proposal: `${story}.md`,
  session: `s-${story}-${cost_usd}`,
  role: "run-merger",
  story,
  cost_usd,
  ...extra,
});

const LINES: RunLine[] = [
  // two conflicted paths, and a third both sides changed
  merger("s1", 4, {
    conflicts: {
      paths: ["p1", "p2"],
      overlap: [
        { path: "p1", stories: ["s2"], other: 0 },
        { path: "p2", stories: ["s2", "s3"], other: 1 },
        { path: "p3", stories: ["s3"], other: 0 },
      ],
    },
  }),
  // overlap paths only
  merger("s4", 2, { conflicts: { paths: [], overlap: [{ path: "p1", stories: ["s1"], other: 0 }] } }),
  // written before the field
  merger("s5", 1),
  // a verify fix
  merger("s6", 3, { tag: "verify" }),
  // another role, skipped
  { proposal: "s1.md", session: "owner", role: "phase", phase: "P1", story: "s1", cost_usd: 50 },
];

const AREAS: Record<string, string[] | null> = { s1: ["tooling"], s2: ["grammar"], s3: null, s4: ["tooling", "data"] };

describe("rankConflicts", () => {
  it("ranks paths, story pairs and area pairs by merger dollars, each line once per ranking row", () => {
    assert.deepEqual(rankConflicts(LINES, (s) => AREAS[s] ?? null), {
      paths: [
        { key: "p1", dollars: 4, lines: 1, overlapOnly: 1 },
        { key: "p2", dollars: 4, lines: 1, overlapOnly: 0 },
        { key: "p3", dollars: 0, lines: 0, overlapOnly: 1 },
      ],
      stories: [
        { key: "s1 + s2", dollars: 4, lines: 1 },
        { key: "s1 + s3", dollars: 4, lines: 1 },
        { key: "s1 + s4", dollars: 2, lines: 1 },
      ],
      areas: [
        { key: "grammar + tooling", dollars: 4, lines: 1 },
        { key: "none + tooling", dollars: 4, lines: 1 },
        { key: "data + tooling", dollars: 2, lines: 1 },
        { key: "tooling + tooling", dollars: 2, lines: 1 },
      ],
      attributed: { lines: 2, dollars: 6 },
      unattributed: { lines: 2, dollars: 4 },
    });
  });
});
