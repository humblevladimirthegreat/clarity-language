import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

import { activityText, ago, claimActivity, type ClaimView, claimLines, isStale, STALE_MS } from "./run-story-claim.ts";

const NOW = new Date("2026-12-11T12:00:00Z");
const at = (msBefore: number): string => new Date(NOW.getTime() - msBefore).toISOString();

describe("run-story-claim", () => {
  it("shows a claim as stale only once it has been idle past the threshold, from its activity or its claim", () => {
    assert.equal(isStale(at(STALE_MS + 1), at(STALE_MS - 1), NOW), false);
    assert.equal(isStale(at(STALE_MS + 60_000), at(STALE_MS + 1), NOW), true);
    assert.equal(isStale(at(STALE_MS - 1), null, NOW), false);
    assert.equal(isStale(at(STALE_MS + 1), null, NOW), true);
    assert.equal(activityText({ active: at(4 * 60_000), stale: false }, NOW), "active 4 min ago");
    assert.equal(activityText({ active: null, stale: true }, NOW), "no activity seen, stale");
    assert.equal(ago(at(3 * 3_600_000), NOW), "3 h ago");
    assert.equal(ago(at(50 * 3_600_000), NOW), "2 days ago");
  });

  it("reads activity from the newest transcript of the claim's sessions, subagents included", () => {
    const projects = mkdtempSync(join(tmpdir(), "claim-projects-"));
    try {
      const root = "/work/repo";
      const dir = join(projects, "-work-repo");
      mkdirSync(join(dir, "s2", "subagents"), { recursive: true });
      const file = (path: string, when: Date) => {
        writeFileSync(path, "{}\n");
        utimesSync(path, when, when);
      };
      file(join(dir, "s1.jsonl"), new Date("2026-12-11T10:00:00Z"));
      file(join(dir, "s2.jsonl"), new Date("2026-12-11T09:00:00Z"));
      file(join(dir, "s2", "subagents", "a.jsonl"), new Date("2026-12-11T11:00:00Z"));
      file(join(dir, "other.jsonl"), new Date("2026-12-11T11:30:00Z"));
      assert.equal(claimActivity(root, ["s1", "s2"], projects), "2026-12-11T11:00:00.000Z");
      assert.equal(claimActivity(root, ["missing"], projects), null);
    } finally {
      rmSync(projects, { recursive: true, force: true });
    }
  });

  it("prints one line per claim, or none", () => {
    assert.deepEqual(claimLines([], NOW), ["session: none"]);
    const view: ClaimView = { id: "a", sessions: ["s1"], claimed: at(STALE_MS * 2), worktree: ".claude/worktrees/a", active: null, stale: true, tip: null, forced: { by: ["b"], why: "b is idle" }, stop: "verify failed" };
    assert.deepEqual(claimLines([view], NOW), [`session: a sessions s1, claimed ${view.claimed}, no activity seen, stale, branch missing, forced beside b (b is idle), stop: verify failed`]);
  });
});
