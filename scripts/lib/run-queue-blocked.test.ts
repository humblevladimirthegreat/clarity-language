import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, it } from "node:test";

import { parseStoryFile, type StoryFile, writeStoryFile } from "./backlog-files.ts";
import { STORIES_DIR } from "./plan-paths.ts";
import { blockerOnMain, reportDecisions, settledStatusLine, withDecisions } from "./run-queue-blocked.ts";
import { classifyGit, type GitResult } from "./run-queue-procs.ts";

const DECISIONS = ["1. **Copy or cherry-pick?**", "   - (a) copy the files.", "   - (b) cherry-pick the commit.", "", "   **Recommendation:** (a)."].join("\n");

const REPORT = ["# Phase P1", "", "- Status: BLOCKED", "- Blocked: the copy needs a choice", "", "## Open decisions", "", DECISIONS, "", "## Units", "", "- H1 done."].join("\n");

describe("reportDecisions", () => {
  it("takes the text under the Open decisions heading, up to the next section", () => {
    assert.equal(reportDecisions(REPORT), DECISIONS);
  });

  it("builds one decision from the Blocked field when the report has no Open decisions section", () => {
    const report = ["# Phase P1", "", "- Status: BLOCKED", "- Blocked: the parser rejects `ka`; options are to add a row or drop the example", "- Units: H1"].join("\n");
    assert.equal(reportDecisions(report), "1. **the parser rejects `ka`; options are to add a row or drop the example** (from the phase report, which gave no options).");
  });

  it("builds the decision from the Blocked field when the section is empty", () => {
    const report = ["- **Blocked:** a choice", "", "## Open decisions", "", "## Units"].join("\n");
    assert.equal(reportDecisions(report), "1. **a choice** (from the phase report, which gave no options).");
  });
});

describe("withDecisions", () => {
  it("appends to an Open decisions section that has decisions", () => {
    const body = ["The part.", "", "## Open decisions", "", "1. **Old?** (a) or (b).", "", "## Checks", "", "- Tests."].join("\n");
    assert.equal(withDecisions(body, DECISIONS), ["The part.", "", "## Open decisions", "", "1. **Old?** (a) or (b).", "", DECISIONS, "", "## Checks", "", "- Tests."].join("\n"));
  });

  it("replaces a content of none, under a heading and after a bold lead", () => {
    const heading = ["The part.", "", "## Open decisions", "", "None.", "", "## Checks", ""].join("\n");
    assert.equal(withDecisions(heading, DECISIONS), ["The part.", "", "## Open decisions", "", DECISIONS, "", "## Checks", ""].join("\n"));
    const lead = ["The part.", "", "**Open decisions:** none.", "", "**Checks:** tests.", ""].join("\n");
    assert.equal(withDecisions(lead, DECISIONS), ["The part.", "", "**Open decisions:**", "", DECISIONS, "", "**Checks:** tests.", ""].join("\n"));
  });

  it("adds an Open decisions section at the end when the body has none", () => {
    assert.equal(withDecisions("The part.\n", DECISIONS), `The part.\n\n## Open decisions\n\n${DECISIONS}\n`);
  });
});

describe("settledStatusLine", () => {
  it("appends the restart note to the Status line, before its closing period", () => {
    const plan = "# Plan\n\n**Status:** READY, 2026-12-06; stopped at P1.\n\n## Phases\n";
    const clause = "; 2026-12-07: the user's decisions are recorded under Open decisions in `x.md` on main, and phase P1 restarts with --rest at the point this line names";
    assert.equal(settledStatusLine(plan, "x", "P1", "2026-12-07"), `# Plan\n\n**Status:** READY, 2026-12-06; stopped at P1${clause}.\n\n## Phases\n`);
  });

  it("says the next phase starts fresh when the plan no longer lists the parked one", () => {
    const clause = "; 2026-12-07: the user's decisions are recorded under Open decisions in `x.md` on main, and phase P2 starts, since the plan no longer lists P1";
    assert.equal(settledStatusLine("**Status:** READY\n", "x", "P2", "2026-12-07", "P1"), `**Status:** READY${clause}\n`);
  });

  it("throws when the plan has no Status line", () => {
    assert.throws(() => settledStatusLine("# Plan\n", "x", "P1", "2026-12-07"), /no \*\*Status:\*\* line/);
  });
});

describe("blockerOnMain", () => {
  let dir = "";

  afterEach(() => {
    if (dir) rmSync(dir, { recursive: true, force: true });
    dir = "";
  });

  /** Git in `cwd`, with no GIT_* variable of the calling process leaking into the temp repo. */
  function git(cwd: string, ...args: string[]): GitResult {
    const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith("GIT_")));
    const r = spawnSync("git", args, { cwd, encoding: "utf8", env });
    const out = `${r.stdout ?? ""}${r.stderr ?? ""}`;
    if (r.status === 0) return { ok: true, out };
    return { ok: false, out, reason: classifyGit(r.error ? null : (r.status ?? 128), r.stderr ?? "", r.stdout ?? "") };
  }

  function must(cwd: string, ...args: string[]): string {
    const r = git(cwd, ...args);
    assert.ok(r.ok, `git ${args.join(" ")}: ${r.out}`);
    return r.out;
  }

  function write(root: string, rel: string, text: string): void {
    mkdirSync(join(root, rel, ".."), { recursive: true });
    writeFileSync(join(root, rel), text);
  }

  /** Story `x`'s file in the checkout at `root`, as it parses. */
  const fileOf = (root: string): StoryFile => parseStoryFile("x", readFileSync(join(root, STORIES_DIR, "x.md"), "utf8"), false).file;

  it("commits the run state and the story's decisions on main, and the run branch's rebase drops its run-state commit", () => {
    dir = mkdtempSync(join(tmpdir(), "run-queue-blocked-"));
    const root = join(dir, "main");
    const run = join(dir, "run");
    mkdirSync(root);
    must(root, "init", "-q", "-b", "main");
    must(root, "config", "user.name", "Test");
    must(root, "config", "user.email", "test@example.com");
    must(root, "config", "commit.gpgsign", "false");
    must(root, "config", "core.hooksPath", "/dev/null");
    write(root, "README.md", "repo\n");
    writeStoryFile(root, { epic: null, after: [], related: [], size: 1, defer_until: null, id: "x", body: "The part.\n", done: false });
    must(root, "add", "-A");
    must(root, "commit", "-q", "-m", "start");
    must(root, "worktree", "add", "-q", "-b", "run/x", run);

    write(run, "docs/plans/run-state/x/x-phase-P1.md", `${REPORT}\n`);
    write(run, "docs/plans/run-state/x/H1.md", "- `f(): void`: does f.\n");
    must(run, "add", "-A");
    must(run, "commit", "-q", "-m", "x: phase P1 run state");
    write(run, "src.txt", "unrelated\n");
    must(run, "add", "-A");
    must(run, "commit", "-q", "-m", "x: unrelated");

    const paths = blockerOnMain({ git: (...args) => git(root, ...args), root, worktree: run, id: "x", phase: "P1" });
    const expected = ["docs/backlog/stories/x.md", "docs/plans/run-state/x/H1.md", "docs/plans/run-state/x/x-phase-P1.md"];
    assert.deepEqual([...paths].sort(), expected);
    assert.deepEqual(must(root, "show", "--name-only", "--format=", "HEAD").trim().split("\n").sort(), expected);
    assert.equal(must(root, "log", "-1", "--format=%s").trim(), "x: phase P1 BLOCKED, its open decisions and run state");
    assert.equal(must(root, "status", "--porcelain").trim(), "");
    assert.ok(fileOf(root).body.includes(`## Open decisions\n\n${DECISIONS}`));
    assert.equal(fileOf(root).parked, true);
    assert.equal(readFileSync(join(root, "docs/plans/run-state/x/x-phase-P1.md"), "utf8"), `${REPORT}\n`);

    must(run, "rebase", "main");
    assert.deepEqual(must(root, "log", "--format=%s", "main..run/x").trim().split("\n"), ["x: unrelated"]);
    assert.ok(fileOf(run).body.includes(DECISIONS));
  });
});
