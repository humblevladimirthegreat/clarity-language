/** Tests the `paths` rule of `lint:meta-docs` on string fixtures: one failing fixture per check, one passing fixture per skip. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { clonePaths, hasPlaceholder, loadPaths, pathFindings, PATHS_ALLOW, scanPaths, tokenPath, type PathsEnv } from "./meta-docs-paths.ts";

const FILES: Record<string, string> = {
  "AGENTS.md": "# Agents\n\n## Layout\n",
  "docs/README.md": "# Docs\n",
  "docs/meta/solver.md": "# Solver\n\n## Terms\n\n## How to change it\n",
  "docs/meta/procedures/runs.md": "# Runs\n\n## Where a run lives\n",
  "src/parse/browser.ts": "",
  "scripts/lib/build-output.ts": "",
  "data/roots.csv": "",
  ".claude/agents/worker.md": "# Worker\n",
};

const env: PathsEnv = {
  exists: (path) => path in FILES || Object.keys(FILES).some((file) => file.startsWith(`${path}/`)),
  read: (path) => FILES[path],
};

/** The findings on one page, as `line span` strings. */
function found(text: string, file = "docs/meta/page.md", allow: Parameters<typeof pathFindings>[2] = []): string[] {
  return pathFindings([{ file, text }], env, allow).map((f) => `${f.line} ${f.span}`);
}

describe("tokenPath", () => {
  it("drops a trailing :line and punctuation, and splits the id off", () => {
    assert.deepEqual(tokenPath("src/parse/browser.ts:231,"), { path: "src/parse/browser.ts" });
    assert.deepEqual(tokenPath("src/parse/browser.ts:10-20)."), { path: "src/parse/browser.ts" });
    assert.deepEqual(tokenPath("docs/meta/solver.md#terms;"), { path: "docs/meta/solver.md", id: "terms" });
    assert.deepEqual(tokenPath("src/parse/"), { path: "src/parse/" });
  });
});

describe("hasPlaceholder", () => {
  it("reads each placeholder shape", () => {
    for (const path of [
      "tmp/scratch/<id>-briefs",
      "src/realize/*.ts",
      "src/parse/…",
      "src/parse/...",
      "docs/meta/{solver,realizer}.md",
      "tmp/scratch/$NAME",
      "src/grammar/FILE",
      "src/grammar/FILE:LINE",
      "docs/meta/NAME.md",
      "src/interpret/fixtures/solve-NAME.txt",
    ]) {
      assert.ok(hasPlaceholder(path), path);
    }
    assert.ok(!hasPlaceholder("src/parse/browser.ts"));
    assert.ok(!hasPlaceholder("src/tmp-paths.ts"));
  });
});

describe("pathFindings", () => {
  it("fails a backticked path that does not exist, as a file or as a folder", () => {
    assert.deepEqual(found("Read `src/parse/browser.ts` in `src/parse/`.\n\nNot `src/parse/gone.ts`, nor `docs/gone/`."), [
      "3 docs/gone/",
      "3 src/parse/gone.ts",
    ]);
  });
  it("checks every token of a span under a repo root", () => {
    assert.deepEqual(found("`npx tsx scripts/gone.ts data/roots.csv .claude/agents/gone.md`"), ["1 .claude/agents/gone.md", "1 scripts/gone.ts"]);
  });
  it("reads a path with its :line and its punctuation dropped", () => {
    assert.deepEqual(found("`codeSpans (src/parse/browser.ts:231)` and `src/parse/gone.ts:7.`"), ["1 src/parse/gone.ts"]);
    assert.deepEqual(found("`src/parse/browser.ts:231`, `scripts/lib/build-output.ts,`"), []);
  });
  it("fails a link target that does not exist, by its plain path from the page", () => {
    assert.deepEqual(found("[solver](solver.md), [runs](procedures/runs.md), [gone](gone.md), [code](../../src/parse/gone.ts)"), [
      "1 ../../src/parse/gone.ts",
      "1 gone.md",
    ]);
    assert.deepEqual(found("[solver](docs/meta/solver.md) and [gone](docs/gone/)", "AGENTS.md"), ["1 docs/gone/"]);
    assert.deepEqual(found("[solver](../solver.md) and [gone](solver.md)", "docs/meta/procedures/runs.md"), ["1 solver.md"]);
  });
  it("fails an id the page does not publish, on a backticked path and on a link", () => {
    assert.deepEqual(found("`docs/meta/solver.md#terms` and `docs/meta/solver.md#gone`."), ["1 docs/meta/solver.md#gone"]);
    assert.deepEqual(found("[a](solver.md#how-to-change-it)\n[b](solver.md#gone)\n[c](procedures/runs.md#where-a-run-lives)"), ["2 solver.md#gone"]);
    assert.deepEqual(found("`docs/meta/solver.md#gone`", "AGENTS.md"), ["1 docs/meta/solver.md#gone"]);
  });
  it("fails a link to an id its own page does not publish", () => {
    assert.deepEqual(found("# Page\n\n## Here\n\n[up](#here) and [gone](#there)"), ["5 #there"]);
    assert.deepEqual(found("# Worker\n\n[gone](#there)", ".claude/agents/worker.md"), ["3 #there"]);
  });
  it("reports a dead page once, its id unchecked", () => {
    assert.deepEqual(found("`docs/meta/gone.md#terms`"), ["1 docs/meta/gone.md#terms"]);
  });
  it("fails a tmp/ path whose first folder is no tier, and checks nothing past the tier", () => {
    assert.deepEqual(found("`tmp/`, `tmp/logs/verify-last.log`, `tmp/scratch/any/thing.ts`, `tmp/notes/x.md`, `tmp/stray.txt`"), [
      "1 tmp/notes/x.md",
      "1 tmp/stray.txt",
    ]);
  });
  it("names the rule and gives a note", () => {
    const [finding] = pathFindings([{ file: "docs/meta/page.md", text: "`src/gone.ts`" }], env, []);
    assert.deepEqual(finding, { file: "docs/meta/page.md", line: 1, rule: "paths", span: "src/gone.ts", note: "no such file or folder" });
  });

  it("skips a path with a placeholder", () => {
    assert.deepEqual(
      found(
        "`tmp/bad-<tier>/x`, `src/realize/<family>.ts`, `src/gone/*.ts`, `src/gone/…`, `docs/meta/{gone,solver}.md`, `scripts/$NAME.ts`, `src/gone/FILE:LINE`, `src/gone/solve-NAME.txt`, [sample](gone/*.md)",
      ),
      [],
    );
  });
  it("checks an existing path whose name is in capitals", () => {
    assert.deepEqual(found("`docs/README.md`, `docs/README.md#gone` and `docs/CHANGES.md`"), ["1 docs/README.md#gone"]);
  });
  it("skips a path under the backlog or the plans", () => {
    assert.deepEqual(found("`docs/backlog/stories/gone.md`, `docs/plans/ready/gone.md#id`, `docs/plans/`, [plan](../plans/ready/gone.md)"), []);
  });
  it("skips a name with its arity", () => {
    assert.deepEqual(found("The fact `src/2` holds."), []);
  });
  it("takes no bare filename and no path written without its root", () => {
    assert.deepEqual(found("`gone.ts`, `knowing/core.ts`, `lib/gone.ts`, `src`, `--out=src/gone.ts`"), []);
  });
  it("takes no URL and no site path as a link target", () => {
    assert.deepEqual(found("[a](https://example.com/src/gone.ts), [b](mailto:a@example.com), [c](//example.com/x), [d](/gone#id)"), []);
  });
  it("reads no link inside code, and no path in a fence", () => {
    assert.deepEqual(found("`[gone](gone.md)`\n\n```\n[gone](gone.md)\nsrc/gone.ts\n```"), []);
  });
  it("drops a finding with an allowlist entry, on every page or on one", () => {
    const text = "`.claude/worktrees/` and `src/gone.ts`";
    assert.deepEqual(found(text, "docs/meta/page.md", [{ span: ".claude/worktrees", why: "made at run time" }]), ["1 src/gone.ts"]);
    assert.deepEqual(found(text, "docs/meta/page.md", [{ span: "src/gone.ts", why: "test", file: "docs/meta/other.md" }]), [
      "1 .claude/worktrees/",
      "1 src/gone.ts",
    ]);
    assert.deepEqual(found(text, "docs/meta/page.md", [{ span: "src/gone.ts", why: "test", file: "docs/meta/page.md" }]), ["1 .claude/worktrees/"]);
  });
});

describe("scanPaths", () => {
  it("counts the candidates, the skips, the ids and the allowed findings", () => {
    const text = "`src/parse/browser.ts`, `src/parse/browser.ts`, `src/<x>.ts`, `docs/plans/a.md`, `src/2`, `tmp/logs/a.log`, `src/gone.ts`, [s](solver.md#terms), [s](#gone)";
    const scan = scanPaths([{ file: "docs/meta/page.md", text }], env, [{ span: "src/gone.ts", why: "test" }]);
    assert.deepEqual(scan, {
      findings: [{ file: "docs/meta/page.md", line: 1, rule: "paths", span: "#gone", note: "no id #gone on the page" }],
      candidates: 8,
      distinctSpans: 6,
      distinctLinks: 1,
      skipped: { placeholder: 1, "backlog or plan": 1, "name and arity": 1 },
      tmp: 1,
      ids: 2,
      allowed: 1,
    });
  });
});

describe("loadPaths", () => {
  it("reads the tree: a file, a folder, a page", () => {
    const real = loadPaths();
    assert.ok(real.exists("scripts/lib/meta-docs-paths.ts") && real.exists("scripts/lib") && !real.exists("scripts/lib/no-such-file.ts"));
    assert.match(real.read("AGENTS.md") ?? "", /Ageben/);
    assert.equal(real.read("docs/meta/no-such-page.md"), undefined);
  });
  it("sees a fresh clone with clonePaths: a tracked file and its folders, never an untracked folder on disk", () => {
    const clone = clonePaths(loadPaths(), ["scripts/lib/meta-docs-paths.ts", "AGENTS.md"]);
    assert.ok(clone.exists("scripts/lib/meta-docs-paths.ts") && clone.exists("scripts/lib/") && clone.exists("scripts"));
    assert.ok(!clone.exists("scripts/lib/meta-docs-tasks.ts") && !clone.exists("scripts/li") && !clone.exists("node_modules"));
    assert.match(clone.read("AGENTS.md") ?? "", /Ageben/);
    assert.equal(clone.read("docs/meta/meta-docs.md"), undefined);
  });
  it("gives every allowlist entry a reason", () => {
    for (const entry of PATHS_ALLOW) assert.ok(entry.why.length > 20, entry.span);
  });
});
