import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import { doneProgress, handoffProgress } from "./handoff-progress.ts";
import { PLANS_ACTIVE_DIR, STORIES_DIR } from "./plan-paths.ts";
import { runCheckout, type RunCheckout } from "./checkouts.ts";
import { tempWorktree } from "./temp-checkout.ts";

const STORY = ["Body.", "", "## Definition of Done", "", "- First.", "  - a nested part, not an item", "- Second.", "- Third.", ""].join("\n");

/** A handoff whose *Done items that hold* holds `held`, and whose *Clusters left* names D3 besides. */
function handoff(held: string): string {
  return ["# Handoff", "", "## Work map", "", "| D1 | C1 |", "", "## Done items that hold", "", held, "", "## Clusters left", "", "- **C1** (D3): `a.ts`", ""].join("\n");
}

/** A temp checkout holding `files`, each path with its text. */
function checkout(files: Record<string, string>): RunCheckout {
  const root = tempWorktree("handoff-progress-");
  for (const [f, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, f)), { recursive: true });
    writeFileSync(join(root, f), text);
  }
  return root;
}

describe("doneProgress", () => {
  it("counts the items under *Done items that hold*, a part for its item, of all the story's items", () => {
    assert.deepEqual(doneProgress(handoff("- D1: holds.\n- D2a: its first part holds."), STORY), { hold: 2, total: 3 });
  });

  it("counts none for an item named only under *Clusters left*, or under no section", () => {
    assert.deepEqual(doneProgress(handoff("None yet."), STORY), { hold: 0, total: 3 });
    assert.deepEqual(doneProgress("# Handoff\n", STORY), { hold: 0, total: 3 });
  });

  it("gives null for a story with no Done items", () => {
    assert.equal(doneProgress(handoff("- D1"), "No section.\n"), null);
  });
});

describe("handoffProgress", () => {
  it("reads the handoff against the story file in the run worktree", () => {
    const root = checkout({ [`${PLANS_ACTIVE_DIR}/s.md`]: handoff("- D2"), [`${STORIES_DIR}/s.md`]: STORY });
    assert.deepEqual(handoffProgress(root, "s"), { hold: 1, total: 3 });
  });

  it("gives null with no handoff, no story file, or no worktree", () => {
    assert.equal(handoffProgress(checkout({ [`${STORIES_DIR}/s.md`]: STORY }), "s"), null);
    assert.equal(handoffProgress(checkout({ [`${PLANS_ACTIVE_DIR}/s.md`]: handoff("- D2") }), "s"), null);
    assert.equal(handoffProgress(runCheckout(join(tmpdir(), "handoff-progress-missing")), "s"), null);
  });

  it("throws on a story it cannot read for any reason but a missing file", () => {
    const root = checkout({ [`${PLANS_ACTIVE_DIR}/s.md`]: handoff("- D2"), [`${STORIES_DIR}/s.md/x`]: "" });
    assert.throws(() => handoffProgress(root, "s"), /EISDIR/);
  });
});
