import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";

import { urgentItems, urgentTagProblems } from "./backlog-standing.ts";
import { checkoutAt } from "./checkouts.ts";
import { clearPending, lineMissingPrices, loadPending, notePending, pendingPath, withMissingPrices } from "./missing-prices.ts";

const SOURCE = "docs/fu.md";
const FILE = "# Follow-ups\n\n## Items\n\n- 2026-12-01 (user): fix the dead link in `y.md`.\n";

describe("missing prices", () => {
  let root: string;
  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), "missing-prices-"));
  });
  afterEach(() => rmSync(root, { recursive: true, force: true }));

  it("finds a model either table lacks, from a line's models and its unpriced models", () => {
    const line = { models: { "claude-opus-5-5": 1, "claude-haiku-5-5": 0.1 }, unpriced_models: ["claude-newmodel-1", "<synthetic>"] };
    assert.deepEqual(lineMissingPrices(line, "a phase 1"), [
      { model: "claude-newmodel-1", table: "token price", seen: "a phase 1" },
      { model: "claude-newmodel-1", table: "points rate", seen: "a phase 1" },
    ]);
  });

  it("keeps each model and table pending once, and empties the file", () => {
    const m = { model: "claude-newmodel-1", table: "points rate" as const, seen: "a phase 1" };
    assert.deepEqual(notePending(root, [m, { ...m, seen: "a phase 2" }]), [m]);
    assert.deepEqual(notePending(root, [{ ...m, seen: "b retro" }]), []);
    assert.deepEqual(loadPending(root), [m]);
    clearPending(root);
    assert.deepEqual(loadPending(root), []);
    writeFileSync(pendingPath(root), '[{ "model": 1 }]');
    assert.throws(() => loadPending(root), /not a list of missing prices/);
  });

  it("writes one urgent item a model and table lacks, and none for one the file already has", () => {
    const pending = [
      { model: "claude-newmodel-1", table: "token price" as const, seen: "a phase 1" },
      { model: "claude-newmodel-1", table: "points rate" as const, seen: "a phase 1" },
    ];
    const first = withMissingPrices(FILE, pending, "2026-12-19");
    assert.deepEqual(first.written, pending);
    mkdirSync(join(root, "docs"));
    mkdirSync(join(root, ".git"));
    writeFileSync(join(root, SOURCE), first.text);
    assert.deepEqual(urgentItems(checkoutAt(root), SOURCE), [
      { date: "2026-12-19", reason: "a model has no price, so its cost is misreported" },
      { date: "2026-12-19", reason: "a model has no price, so its cost is misreported" },
    ]);
    assert.deepEqual(urgentTagProblems(first.text, SOURCE), []);
    assert.deepEqual(withMissingPrices(first.text, pending, "2026-12-20"), { text: first.text, written: [] });
  });
});
