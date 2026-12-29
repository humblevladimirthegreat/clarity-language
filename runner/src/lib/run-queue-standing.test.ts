import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { afterEach, describe, it } from "node:test";

import { refillFileFront } from "./backlog-standing.ts";
import { STORIES_DIR, storyId } from "./plan-paths.ts";
import { auditLogLine, changesBy, closeOpportunity, ledgerFile, refillAdded, refillOutcome } from "./run-queue-standing.ts";

describe("run-queue standing", () => {
  let root = "";
  afterEach(() => {
    if (root) rmSync(root, { recursive: true, force: true });
    root = "";
  });

  it("lists the story files the run branch added, not the refill's own or a run-state file, and none with no merge base", () => {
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

  it("closes a story's opportunity in the checkout's ledger, and says why when the ledger refuses", () => {
    root = mkdtempSync(join(tmpdir(), "run-queue-standing-"));
    const story = { ...refillFileFront("opt.md"), status: "todo" as const, priority: null, id: storyId("s"), body: "A story.\n", kind: undefined, opportunity: "slow-reads" };
    assert.deepEqual(closeOpportunity(root, { ...story, opportunity: undefined }), { changes: [], line: null });
    const refused = closeOpportunity(root, story);
    assert.deepEqual(refused.changes, []);
    assert.match(refused.line!, /^s: could not set ledger opportunity slow-reads to done: /);
    const ledger = ledgerFile(root);
    mkdirSync(dirname(ledger), { recursive: true });
    const queued = ["# Optimization ledger", "", "## Opportunities", "", "### slow-reads", "", "- **Cause:** c", "- **Status:** queued: s", "", "## Entries", ""].join("\n");
    writeFileSync(ledger, queued);
    // The change is the ledger written whole with the opportunity done; the file itself waits for the commit.
    const done = queued.replace("- **Status:** queued: s", "- **Status:** done");
    assert.deepEqual(closeOpportunity(root, story), { changes: [{ kind: "write", path: relative(root, ledger), content: done }], line: "s: ledger opportunity slow-reads set to done" });
    assert.equal(readFileSync(ledger, "utf8"), queued);
    writeFileSync(ledger, done);
    assert.deepEqual(closeOpportunity(root, story), { changes: [], line: null }, "an opportunity done already gives no change");
    // A story that built nothing for it set another status in its last commit, which the merge leaves.
    for (const status of ["open", "dismissed", "queued: other"]) {
      writeFileSync(ledger, queued.replace("queued: s", status));
      assert.deepEqual(closeOpportunity(root, story), { changes: [], line: `s: ledger opportunity slow-reads stays \`${status}\`, since only \`queued: s\` is set to done` });
    }
  });

  it("changesBy returns what an act wrote and removed among its paths, and puts the files back, also when the act throws", () => {
    root = mkdtempSync(join(tmpdir(), "run-queue-standing-"));
    for (const name of ["kept", "edited", "removed"]) writeFileSync(join(root, name), `${name}\n`);
    const files = () => ["kept", "edited", "removed", "sub/added"].map((name) => (existsSync(join(root, name)) ? readFileSync(join(root, name), "utf8") : null));
    const was = files();
    const act = () => {
      writeFileSync(join(root, "edited"), "new\n");
      rmSync(join(root, "removed"));
      mkdirSync(join(root, "sub"));
      writeFileSync(join(root, "sub/added"), "added\n");
    };
    assert.deepEqual(changesBy(root, ["kept", "edited", "removed", "sub/added"], act), [
      { kind: "write", path: "edited", content: "new\n" },
      { kind: "delete", path: "removed" },
      { kind: "write", path: "sub/added", content: "added\n" },
    ]);
    assert.deepEqual(files(), was);
    assert.throws(() => changesBy(root, ["edited", "removed"], () => {
      rmSync(join(root, "removed"));
      throw new Error("the act failed");
    }), /the act failed/);
    assert.deepEqual(files(), was);
  });

  it("refillOutcome throws on an added story whose file does not parse", () => {
    root = mkdtempSync(join(tmpdir(), "run-queue-standing-"));
    const file = join(root, STORIES_DIR, "broken.md");
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, "---\n{ not json\n---\n# Broken\n");
    assert.throws(() => refillOutcome(root as Parameters<typeof refillOutcome>[0], ["broken"], new Date()), /frontmatter is not JSON/);
  });
});
