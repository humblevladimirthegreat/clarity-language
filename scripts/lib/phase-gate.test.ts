import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { closedFileErrors, gateRel, NEW_KEYS_MARK, newVerifyKeys, testIssue, verifyIssue } from "./phase-gate.ts";

const log = (lines: string[]): string => `verify: building\n✗ lint meta-docs (1.2s)\n\n${NEW_KEYS_MARK} (${lines.length})\n${lines.map((l) => `  ${l}`).join("\n")}\n`;

const handoff = [
  "# x: handoff",
  "## Closed files",
  "- `scripts/a.ts`, `docs/meta/b.md`, `docs/grammar/beginner/clause.md`, `docs/meta/procedures`",
  "- `scripts/reopened.ts`",
  "## Clusters left",
  "1. **C2** (D2): `scripts/reopened.ts`, `scripts/c.ts`",
  "## Open files",
  "None.",
].join("\n\n");

describe("phase gate", () => {
  it("reads each new key of a verify log with the files it names: its context, then every place under it", () => {
    const text = log(["tsc | scripts/a.ts | TS2322: a type error", "  at scripts/a.ts:12, scripts/c.ts:3, … 2 more", "lint ageben | Learning order", "test | a test", "rerun: npm test -- scripts/a.test.ts"]);
    assert.deepEqual(newVerifyKeys(text), [
      { key: "tsc | scripts/a.ts | TS2322: a type error", files: ["scripts/a.ts", "scripts/c.ts"] },
      { key: "lint ageben | Learning order", files: [] },
      { key: "test | a test", files: [] },
    ]);
    assert.equal(newVerifyKeys("verify: building\n"), null, "a log with no closing list");
  });

  it("fails on a key in a closed file (or under a closed folder, or at a path relative to a folder below it) or naming no file; never a test key, or a file a cluster left names", () => {
    const keys = [
      "tsc | scripts/a.ts | an error",
      "lint meta-docs | docs/meta/procedures/queues.md | a page in a closed folder",
      "build | beginner/clause.md | a path relative to docs/grammar",
      "lint ageben | Learning order",
      "test | a test",
      "tsc | scripts/reopened.ts | closed, then reopened by a cluster",
      "tsc | scripts/c.ts | left",
    ];
    assert.deepEqual(closedFileErrors(log(keys), handoff), { failing: keys.slice(0, 4), held: 2 });
    assert.equal(closedFileErrors("no list", handoff), null);
  });

  it("words the gate's issues and the fix's file", () => {
    assert.equal(testIssue(null, "/r"), "the full `npm test` fails; its output is in `tmp/logs/test-last.log`");
    assert.match(verifyIssue(["a | b.md | c"]), /^`npm run verify -- --since main` has 1 new error\(s\) in closed files or naming no file: a \| b\.md \| c$/);
    assert.match(verifyIssue(Array.from({ length: 12 }, (_, i) => `k${i}`)), /k9 \(… 2 more: `npm run verify -- --last`\)$/);
    assert.match(verifyIssue(null), /holds no list of new errors/);
    assert.equal(gateRel("x", "2"), "tmp/state/full-runs/x-phase-2-gate.txt");
  });
});
