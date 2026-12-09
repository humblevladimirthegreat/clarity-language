import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, it } from "node:test";

import { refillStoryFront } from "./backlog-standing.ts";
import { EPICS_READY_DIR, PLANS_READY_DIR, STORIES_DIR } from "./plan-paths.ts";
import { auditLogLine, closeOpportunity, ledgerFile, refillAdded, refillStory, writeRefillPlan, writeRefillStory } from "./run-queue-standing.ts";

describe("run-queue standing", () => {
  let root = "";
  afterEach(() => {
    if (root) rmSync(root, { recursive: true, force: true });
    root = "";
  });

  it("lists the story files the run branch added, not the refill's own or a state file, and none with no merge base", () => {
    const calls: string[][] = [];
    const out = [`${STORIES_DIR}/opt-a.md`, `${STORIES_DIR}/opt-a.state.json`, `${STORIES_DIR}/opt-refill-2026-12-05.md`, `${STORIES_DIR}/opt-b.md`, ""].join("\0");
    const git = (...args: string[]) => {
      calls.push(args);
      return { ok: true as const, out: args[0] === "merge-base" ? "abc\n" : out };
    };
    assert.deepEqual(refillAdded(git, "opt-refill-2026-12-05"), ["opt-a", "opt-b"]);
    assert.deepEqual(calls[1], ["diff", "--name-only", "-z", "--diff-filter=A", "abc", "HEAD", "--", STORIES_DIR]);
    assert.deepEqual(
      refillAdded(() => ({ ok: false, out: "", reason: "no-such-ref" }), "x"),
      [],
    );
    const failing = (...args: string[]) => (args[0] === "merge-base" ? { ok: true as const, out: "abc" } : { ok: false as const, out: "fatal: bad object abc", reason: "other" as const });
    assert.throws(() => refillAdded(failing, "x"), /fatal: bad object abc/, "a diff that fails is no empty list");
  });

  it("logs the auditor's result line, a failure, or a run with no result line", () => {
    root = mkdtempSync(join(tmpdir(), "run-queue-standing-"));
    const log = join(root, "auditor.log");
    writeFileSync(log, "checked opt-a\naudit: passed 2, moved to review 1\n\n");
    assert.equal(auditLogLine("r", { exit: 0, log }), "auditor for r: passed 2, moved to review 1");
    assert.match(auditLogLine("r", { exit: 2, log }), /^auditor for r FAILED \(exit 2, log /);
    assert.match(auditLogLine("r", { exit: 0, log: join(root, "missing.log") }), /^auditor for r exit 0 but no result line/);
  });

  it("writes the refill story once, with the commit message that sets its priority by rule", () => {
    root = mkdtempSync(join(tmpdir(), "run-queue-standing-"));
    const story = refillStory({ epic: "opt.md", id: "opt-refill-2026-12-05" });
    assert.deepEqual({ ...story, body: "" }, { ...refillStoryFront("opt.md"), id: "opt-refill-2026-12-05", body: "" });
    assert.deepEqual(writeRefillStory(root, story), { file: `${STORIES_DIR}/opt-refill-2026-12-05.md`, message: "refill opt-refill-2026-12-05: written for opt.md" });
    assert.equal(writeRefillStory(root, story), null);
  });

  it("writes the refill plan from the story's standing epic, which its epic stands in for on a story without one", () => {
    root = mkdtempSync(join(tmpdir(), "run-queue-standing-"));
    mkdirSync(join(root, EPICS_READY_DIR), { recursive: true });
    writeFileSync(join(root, EPICS_READY_DIR, "x.md"), ["# X", "", "**Standing:** yes", "", "## Refill", "", "Research {story} and write its stories.", ""].join("\n"));
    const story = { ...refillStory({ epic: "x.md", id: "x-refill-2026-12-08" }), epic: null, standing: "x.md" };
    const plan = writeRefillPlan(root, story, "2026-12-08");
    assert.deepEqual(plan, { file: `${PLANS_READY_DIR}/x-refill-2026-12-08.md`, message: "x-refill-2026-12-08: plan written from the Refill section of x.md" });
    const text = readFileSync(join(root, plan.file), "utf8");
    assert.match(text, /^\*\*Epic:\*\* `x\.md` \(refill\)$/m);
    assert.match(text, /^Research x-refill-2026-12-08 and write its stories\.$/m);
    const { standing: _, ...legacy } = { ...story, epic: "x.md" };
    assert.match(readFileSync(join(root, writeRefillPlan(root, legacy, "2026-12-08").file), "utf8"), /^\*\*Epic:\*\* `x\.md` \(refill\)$/m);
  });

  it("closes a story's opportunity in the checkout's ledger, and says why when the ledger refuses", () => {
    root = mkdtempSync(join(tmpdir(), "run-queue-standing-"));
    const story = { ...refillStory({ epic: "opt.md", id: "s" }), kind: undefined, opportunity: "slow-reads" };
    assert.deepEqual(closeOpportunity(root, { ...story, opportunity: undefined }), { files: [], line: null });
    const refused = closeOpportunity(root, story);
    assert.deepEqual(refused.files, []);
    assert.match(refused.line!, /^s: could not set ledger opportunity slow-reads to done: /);
    const ledger = ledgerFile(root);
    mkdirSync(dirname(ledger), { recursive: true });
    writeFileSync(ledger, ["# Optimization ledger", "", "## Opportunities", "", "### slow-reads", "", "- **Cause:** c", "- **Status:** open", "", "## Entries", ""].join("\n"));
    const closed = closeOpportunity(root, story);
    assert.equal(closed.line, "s: ledger opportunity slow-reads set to done");
    assert.equal(closed.files.length, 1);
    assert.match(readFileSync(ledger, "utf8"), /- \*\*Status:\*\* done/);
  });
});
