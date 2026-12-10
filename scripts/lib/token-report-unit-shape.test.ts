// The retro pack's *Unit shape* on a plan committed in a git repo built here: each phase's units read from the plan at
// the phase's start commit, the split shape and the procedure size, a missing plan, and a run with no phase lines.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, describe, it } from "node:test";

import type { StoryRun } from "./token-report-story.ts";
import { editSizeAt, globRegExp, phaseShapeLines, unitShapeLines } from "./token-report-unit-shape.ts";

const PLAN = `# A plan

## Implementation plan

### Phases

- **Phase 1, the widget.** Wave: A1, A2. Tail: S1.

### Units

**A1 The widget.**
Agent \`worker\`, \`model: opus\`, effort \`high\`. No procedure.
(1) The parser.
(2) The CLI.
(3) The test.
**May edit:** \`src/widget.ts\`, \`src/widget.test.ts\`, \`docs/backlog/x.md\`.

**A2 Docs.**
Agent \`worker\`, \`model: opus\`, effort \`high\`. No procedure.
(1) Write the page.
**May edit:** \`docs/grammar/widget.md\`.

**S1 Style.**
Agent \`style-editor\`, \`model: opus\`, effort \`high\`. No procedure.
(1) The style pass.
**May edit:** \`docs/grammar/widget.md\`.
`;

let root = "";
let sha = "";
const git = (...args: string[]): string => spawnSync("git", args, { cwd: root, encoding: "utf8" }).stdout.trim();

before(() => {
  root = mkdtempSync(join(tmpdir(), "unit-shape-"));
  mkdirSync(join(root, "docs/plans/active"), { recursive: true });
  writeFileSync(join(root, "docs/plans/active/widget.md"), PLAN);
  mkdirSync(join(root, "src/lib"), { recursive: true });
  writeFileSync(join(root, "src/widget.ts"), "x".repeat(36));
  writeFileSync(join(root, "src/lib/a.test.ts"), "x".repeat(72));
  writeFileSync(join(root, "src/lib/b.test.ts"), "x".repeat(72));
  writeFileSync(join(root, "src/lib/b.ts"), "x".repeat(720));
  git("init", "-q");
  git("add", ".");
  git("-c", "user.name=t", "-c", "user.email=t@t", "commit", "-q", "-m", "plan");
  sha = git("rev-parse", "HEAD");
});
after(() => rmSync(root, { recursive: true, force: true }));

describe("unit shape", () => {
  it("reads each unit of the phase from the plan at its start commit, tags the split shape, and gives no advice", () => {
    const lines = phaseShapeLines(root, "P1", sha, "widget.md");
    assert.equal(lines.length, 3);
    assert.match(lines[0]!, /^ {2}P1 A1: 3 items, 2 files, 0 reproductions, May edit ~10t \(2 new\), procedure ~\d+t {2}\[split\]$/);
    assert.match(lines[1]!, /^ {2}P1 A2: 1 items, 1 files, 0 reproductions, May edit ~0t \(1 new\), procedure ~\d+t$/);
    assert.match(lines[2]!, /^ {2}P1 S1 \(tail\): /);
  });

  it("sizes the May edit files at the commit: a glob's matches once each, a new file counted, a folder left unsized", () => {
    assert.deepEqual(editSizeAt(root, sha, ["src/widget.ts", "src/lib/*.test.ts", "src/lib/a.test.ts", "src/new.ts", "src/lib/"]), { tokens: 50, added: 1, dirs: 1 });
    assert.deepEqual(editSizeAt(root, sha, ["src/**/*.ts"]), { tokens: 250, added: 0, dirs: 0 });
    assert.deepEqual(editSizeAt(root, sha, []), { tokens: 0, added: 0, dirs: 0 });
  });

  it("reads a glob as git paths: * and ? stay in a folder, ** crosses folders", () => {
    assert.ok(globRegExp("scripts/lib/run-queue-*.test.ts").test("scripts/lib/run-queue-world.test.ts"));
    assert.ok(!globRegExp("scripts/lib/*.ts").test("scripts/lib/sub/x.ts"));
    assert.ok(globRegExp("scripts/**/x.ts").test("scripts/lib/sub/x.ts"));
    assert.ok(globRegExp("scripts/**/x.ts").test("scripts/x.ts"));
    assert.ok(!globRegExp("a.?s").test("a/ts"));
  });

  it("says so when neither plan folder holds the plan at the commit", () => {
    assert.deepEqual(phaseShapeLines(root, "P1", sha, "gone.md"), [`  P1: no plan gone.md at ${sha.slice(0, 9)}`]);
  });

  it("takes each phase's first run, skips a rest, and says so when there is none", () => {
    const run = (fullRuns: object[]) => ({ fullRuns }) as unknown as StoryRun;
    const first = { role: "phase", phase: "P1", proposal: "widget.md", session: "a", head_start: sha };
    const lines = unitShapeLines(run([first, { ...first, session: "b", rest: true }]), root);
    assert.match(lines[0]!, /^\n## Unit shape at each phase's start/);
    assert.equal(lines.length, 4);
    assert.deepEqual(unitShapeLines(run([]), root).slice(1), ["  no phase line with a start commit"]);
  });
});
