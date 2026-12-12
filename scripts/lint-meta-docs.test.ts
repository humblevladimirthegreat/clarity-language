import assert from "node:assert/strict";
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import { REPO_ROOT } from "../src/repo-paths.ts";
import { LINE_WIDTH } from "./lib/build-output.ts";
import { gitCalls, gitFail, mockGit } from "./lib/git-mock.ts";
import { loadCodeCites } from "./lib/meta-docs-code-cites.ts";
import { isMetaPage, loadMetaPages, metaPageFiles, RECORD_FILES } from "./lib/meta-docs-pages.ts";
import type { MetaFinding, MetaPage } from "./lib/meta-docs-types.ts";
import { tempCheckout } from "./lib/temp-checkout.ts";
import { issueLines } from "./lib/verify.ts";
import { recordFor, type SizeRecords } from "./lib/meta-docs-shape.ts";
import { loadTrackedFiles, taskCostLines, type TaskSizeRecords } from "./lib/meta-docs-tasks.ts";
import {
  type AllowEntry,
  type AllowList,
  allowUnused,
  CONTENT_RULES,
  findingLine,
  FIX_LINE,
  FIX_LINES,
  formatFindings,
  lint,
  type LintContext,
  type MetaRule,
  readOptions,
  REFERENCE_RULES,
  reportSummary,
  RULES,
  runLint,
  SHAPE_RULES,
  TASK_RULES,
} from "./lint-meta-docs.ts";

const PAGES: MetaPage[] = [
  { file: "AGENTS.md", text: "see `gone.ts`\n" },
  { file: "docs/meta/solver.md", text: "one\nsee `lost.ts` and `dead()`\nthree\n" },
];
const CTX: LintContext = { root: "/repo", pages: PAGES };

/** A fake rule: one finding per page line that holds `needle`, with the needle as its span. */
function fakeRule(rule: string, group: MetaRule["group"], needle: string, note?: string): MetaRule {
  return {
    rule,
    group,
    run: (ctx) =>
      ctx.pages.flatMap((page) =>
        page.text.split("\n").flatMap((text, i): MetaFinding[] => {
          if (!text.includes(needle)) return [];
          return [{ file: page.file, line: i + 1, rule, span: needle, ...(note ? { note } : {}) }];
        }),
      ),
  };
}

const PATHS = fakeRule("paths", "references", ".ts`");
const IDENTIFIERS = fakeRule("identifiers", "references", "dead()", "declared nowhere");
const HISTORY = fakeRule("history", "content", "see");
const ANCHOR = fakeRule("anchor-on-heading", "shape", "one");
const REFS: MetaRule[] = [IDENTIFIERS, PATHS];
const LISTS: MetaRule[] = [...REFS, HISTORY];
const options = (...argv: string[]) => readOptions(argv, { cwd: "/repo", env: {} }, "/repo");
let repoPages: MetaPage[] | undefined;
/** The repo's own scanned pages, listed by the real git once for the tests that read them. */
const ownPages = (): MetaPage[] => (repoPages ??= loadMetaPages(REPO_ROOT));

describe("the scanned pages", () => {
  const files = metaPageFiles(REPO_ROOT);

  it("names eight record files, and each exists", () => {
    assert.equal(RECORD_FILES.length, 8);
    assert.equal(new Set(RECORD_FILES).size, 8);
    for (const file of RECORD_FILES) assert.ok(existsSync(join(REPO_ROOT, file)), file);
  });
  it("holds AGENTS.md, an agent definition and a procedure, and no record file", () => {
    assert.ok(files.includes("AGENTS.md"));
    assert.ok(files.includes("docs/meta/meta-docs.md"));
    assert.ok(files.some((file) => /^\.claude\/agents\/[^/]+\.md$/.test(file)));
    assert.ok(files.some((file) => /^docs\/meta\/procedures\/[^/]+\.md$/.test(file)));
    assert.deepEqual(
      files.filter((file) => RECORD_FILES.includes(file)),
      [],
    );
    assert.deepEqual(files, [...files].sort());
    assert.ok(files.every(isMetaPage));
  });
  it("is the four places only", () => {
    assert.ok(isMetaPage("docs/meta/procedures/conducting.md"));
    assert.ok(isMetaPage(".claude/agents/worker.md"));
    for (const file of ["README.md", "docs/meta/x/y.md", "docs/meta/procedures/x/y.md", "docs/meta/a.ts", "docs/grammar/index.md", RECORD_FILES[0]!]) {
      assert.ok(!isMetaPage(file), file);
    }
  });
  it("loads each page's text under its repo path", () => {
    const pages = ownPages();
    assert.deepEqual(
      pages.map((page) => page.file),
      files,
    );
    assert.match(pages.find((page) => page.file === "docs/meta/meta-docs.md")!.text, /^## Record files$/m);
  });
  it("keeps of git's listing the pages the tree holds, less the record files, sorted", () => {
    const listed = ["docs/meta/meta-docs.md", "AGENTS.md", RECORD_FILES[0]!, "docs/meta/gone.md", "README.md", ""].join("\0");
    const run = mockGit({ "ls-files -z --": listed });
    assert.deepEqual(metaPageFiles(REPO_ROOT, run), ["AGENTS.md", "docs/meta/meta-docs.md"]);
    assert.deepEqual(gitCalls(run), ["ls-files -z -- AGENTS.md :(glob).claude/agents/*.md :(glob)docs/meta/*.md :(glob)docs/meta/procedures/*.md"]);
    assert.throws(() => metaPageFiles(REPO_ROOT, mockGit({ "ls-files": gitFail("fatal: not a git repository") })), /not a git repository/);
  });
});

describe("the tracked files the rules read", () => {
  it("lists every tracked file from git's NUL-separated listing", () => {
    const run = mockGit({ "ls-files -z": "a.md\0dir/b c.ts\0" });
    assert.deepEqual(loadTrackedFiles("/repo", run), ["a.md", "dir/b c.ts"]);
    assert.deepEqual(gitCalls(run), ["ls-files -z"]);
    assert.throws(() => loadTrackedFiles("/repo", mockGit({ "ls-files": gitFail("fatal: bad") })), /fatal: bad/);
  });
  it("splits the code-cite inputs into meta pages, their site namesakes, sources and backlog names", () => {
    const tracked = ["docs/meta/meta-docs.md", "docs/meta/procedures/backlog.md", "docs/backlog/x.md", "scripts/lint-meta-docs.ts", "scripts/lib/meta-docs-sizes.json"];
    const run = mockGit({ "ls-files src scripts docs": tracked.join("\n") + "\n", "ls-files -- *.md": "docs/backlog/done/only-a-story.md\ndocs/meta/meta-docs.md\n" });
    const { sources, targets } = loadCodeCites(REPO_ROOT, run);
    assert.deepEqual(
      targets.pages.map((p) => p.file),
      ["docs/meta/meta-docs.md", "docs/meta/procedures/backlog.md"],
    );
    assert.deepEqual(targets.namesakes, []);
    assert.deepEqual(
      sources.map((p) => p.file),
      ["scripts/lint-meta-docs.ts"],
    );
    assert.match(sources[0]!.text, /RULES/);
    assert.deepEqual([...targets.backlogNames!], ["only-a-story.md"]);
    assert.deepEqual(gitCalls(run), ["ls-files src scripts docs", "ls-files -- *.md"]);
  });
});

describe("runLint", () => {
  it("sorts the findings of every rule by file and line", () => {
    assert.deepEqual(
      runLint(REFS, CTX).map((f) => [f.file, f.line, f.rule]),
      [
        ["AGENTS.md", 1, "paths"],
        ["docs/meta/solver.md", 2, "identifiers"],
        ["docs/meta/solver.md", 2, "paths"],
      ],
    );
  });
  it("keeps one rule, and the findings in the named files", () => {
    assert.deepEqual(
      runLint(REFS, CTX, { rule: "paths" }).map((f) => f.file),
      ["AGENTS.md", "docs/meta/solver.md"],
    );
    assert.deepEqual(
      runLint(REFS, CTX, { files: ["AGENTS.md"] }).map((f) => [f.file, f.rule]),
      [["AGENTS.md", "paths"]],
    );
    assert.deepEqual(runLint(REFS, CTX, { files: [] }).length, 3);
    assert.deepEqual(runLint(REFS, CTX, { rule: "paths", files: ["README.md"] }), []);
  });
  it("finds nothing with no rule", () => {
    assert.deepEqual(runLint([], CTX), []);
  });
});

describe("the finding line", () => {
  it("is file:line: rule: span, with the note in parentheses", () => {
    assert.equal(findingLine({ file: "AGENTS.md", line: 12, rule: "paths", span: "`gone.ts`" }), "AGENTS.md:12: paths: `gone.ts`");
    assert.equal(
      findingLine({ file: "docs/meta/solver.md", line: 2, rule: "identifiers", span: "dead()", note: "declared nowhere" }),
      "docs/meta/solver.md:2: identifiers: dead() (declared nowhere)",
    );
    assert.equal(findingLine({ file: "a.md", line: 1, rule: "flags", span: "npm run x\n  --gone" }), "a.md:1: flags: npm run x --gone");
  });
  it("reads as a path line to verify and the build footer, for a page and for a code source", () => {
    const findings: MetaFinding[] = [
      { file: "docs/meta/solver.md", line: 2, rule: "paths", span: "`lost.ts`" },
      { file: ".claude/agents/worker.md", line: 3, rule: "commands", span: "npm run gone" },
      { file: "scripts/lib/x.ts", line: 40, rule: "code-cites", span: "docs/meta/x.md#gone", note: "no such id" },
    ];
    const issues = issueLines(formatFindings(findings));
    assert.deepEqual(
      issues.map((issue) => [issue.kind, issue.context]),
      [
        ["path", "docs/meta/solver.md"],
        ["path", ".claude/agents/worker.md"],
        ["path", "scripts/lib/x.ts"],
        ["header", issues[3]!.context],
      ],
    );
    assert.equal(issues[3]!.text, FIX_LINE);
  });
  it("is clipped, and the fix line comes once, after the findings", () => {
    const long = formatFindings([
      { file: "AGENTS.md", line: 1, rule: "paths", span: "x".repeat(400) },
      { file: "AGENTS.md", line: 2, rule: "paths", span: "y" },
    ]);
    assert.equal(long.length, 3);
    assert.match(long[0]!, /^AGENTS\.md:1: paths: x+… \(\+\d+ chars\)$/);
    assert.ok(long[0]!.length < LINE_WIDTH + 20);
    assert.equal(long[2], "Fix: correct the reference, or delete its sentence (docs/meta/meta-docs.md#what-the-build-checks)");
    assert.deepEqual(formatFindings([]), []);
  });
});

describe("the command", () => {
  it("names each rule once, and keeps each list to its group", () => {
    assert.equal(new Set(RULES.map((rule) => rule.rule)).size, RULES.length);
    assert.deepEqual(RULES, [...REFERENCE_RULES, ...SHAPE_RULES, ...TASK_RULES, ...CONTENT_RULES]);
  });
  it("registers every rule name of the contract once, each in its group's list", () => {
    const named = (rules: readonly MetaRule[], group: MetaRule["group"]) => rules.filter((rule) => rule.group === group).map((rule) => rule.rule);
    assert.deepEqual(named(REFERENCE_RULES, "references"), [
      "paths",
      "commands",
      "flags",
      "identifiers",
      "code-cites",
      "cite-number",
      "cite-backlog",
      "retired-terms",
      "allow-unused",
    ]);
    assert.deepEqual(named(SHAPE_RULES, "shape"), ["anchor-on-heading", "section-size", "file-size"]);
    assert.deepEqual(named(TASK_RULES, "tasks"), ["task-names", "tag-targets", "tag-shape", "task-size", "procedure-calls"]);
    assert.deepEqual(named(CONTENT_RULES, "content"), ["history", "tool-output", "restated"]);
    assert.equal(RULES.length, 20);
  });
  it("stamps each registered rule's findings with the rule's own name", () => {
    // No spec is read: running every script's --help=json belongs to the lint, not to this test. The repo's own
    // pages run against a near-empty root, its git listing mocked, so the rules that scan the tree read a few files,
    // not all of src/, and the rules that check pages against it (paths, identifiers) find plenty to stamp.
    const root = tempCheckout("lint-meta-docs-");
    try {
      mkdirSync(join(root, "scripts/lib"), { recursive: true });
      mkdirSync(join(root, "src"));
      const records = ["meta-docs-sizes.json", "meta-docs-task-sizes.json", "meta-docs-agent-caps.json"].map((name) => `scripts/lib/${name}`);
      for (const file of ["package.json", ...records]) copyFileSync(join(REPO_ROOT, file), join(root, file));
      writeFileSync(join(root, "scripts/a.ts"), "// see docs/meta/glosses.md#nope\nexport const A = 1;\n");
      // What git lists in the root with every file added, from a real run.
      const tracked = ["scripts/a.ts", "scripts/lib/meta-docs-agent-caps.json", "scripts/lib/meta-docs-sizes.json", "scripts/lib/meta-docs-task-sizes.json"];
      const run = mockGit({ "ls-files src scripts docs": `${tracked.join("\n")}\n`, "ls-files -- *.md": "", "ls-files -z": `${["package.json", ...tracked].join("\0")}\0` });
      const ctx: LintContext = { root, pages: ownPages(), specs: () => new Map(), git: run };
      const fired = new Set<string>();
      for (const rule of RULES) {
        const findings = rule.run(ctx);
        const other = findings.find((finding) => finding.rule !== rule.rule);
        assert.equal(other, undefined, `${rule.rule} gave a finding of ${other?.rule}`);
        if (findings.length > 0) fired.add(rule.rule);
      }
      for (const rule of ["paths", "identifiers", "code-cites"]) assert.ok(fired.has(rule), `${rule} found nothing in the fixture root`);
      assert.deepEqual(gitCalls(run), ["ls-files src scripts docs", "ls-files -- *.md", "ls-files -z"]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
  it("prints OK with its count of warnings and exits 0 with no failing finding", () => {
    assert.deepEqual(lint(options(), CTX, []), { exitCode: 0, out: ["OK: 2 pages, 0 rules, 0 warning(s)"], err: [] });
    const clean: LintContext = { root: "/repo", pages: [{ file: "AGENTS.md", text: "nothing\n" }] };
    assert.deepEqual(lint(options(), clean, LISTS), { exitCode: 0, out: ["OK: 1 pages, 3 rules, 0 warning(s)"], err: [] });
    assert.deepEqual(lint(options("--rule", "paths"), clean, LISTS).out, ["OK: 1 pages, 1 rules, 0 warning(s)"]);
  });
  it("prints the reference findings to stderr, then the fix line, and exits 1", () => {
    assert.deepEqual(lint(options(), CTX, REFS), {
      exitCode: 1,
      out: [],
      err: [
        "AGENTS.md:1: paths: .ts`",
        "docs/meta/solver.md:2: identifiers: dead() (declared nowhere)",
        "docs/meta/solver.md:2: paths: .ts`",
        FIX_LINE,
      ],
    });
  });
  it("fails on a shape finding on any page, and gives each group its fix line after its failures", () => {
    const ctx: LintContext = { root: "/repo", pages: [{ file: "docs/meta/a.md", text: "one\nsee `x.ts`\n" }] };
    const result = lint(options(), ctx, [PATHS, ANCHOR]);
    assert.equal(result.exitCode, 1);
    assert.deepEqual(result.err, ["docs/meta/a.md:2: paths: .ts`", FIX_LINE, "docs/meta/a.md:1: anchor-on-heading: one", FIX_LINES.shape]);
    for (const fix of Object.values(FIX_LINES)) assert.match(fix, /^Fix: .*\(docs\/meta\/meta-docs\.md#what-the-build-checks\)$/);
  });
  it("warns on a content finding on a meta page, with exit 0, and fails on one on AGENTS.md or an agent definition", () => {
    const meta: LintContext = { root: "/repo", pages: [{ file: "docs/meta/solver.md", text: "see\n" }] };
    assert.deepEqual(lint(options(), meta, [HISTORY]), {
      exitCode: 0,
      out: ["warning: docs/meta/solver.md:1: history: see", "OK: 1 pages, 1 rules, 1 warning(s)"],
      err: [],
    });
    const held: LintContext = {
      root: "/repo",
      pages: [...meta.pages, { file: ".claude/agents/worker.md", text: "see\n" }, { file: "AGENTS.md", text: "see\n" }],
    };
    assert.deepEqual(lint(options(), held, [HISTORY]), {
      exitCode: 1,
      out: ["warning: docs/meta/solver.md:1: history: see"],
      err: [".claude/agents/worker.md:1: history: see", "AGENTS.md:1: history: see", FIX_LINES.content],
    });
  });
  it("keeps the findings of the named files and of one rule", () => {
    assert.deepEqual(lint(options("docs/meta/solver.md", "--rule=paths"), CTX, LISTS).err, ["docs/meta/solver.md:2: paths: .ts`", FIX_LINE]);
    assert.deepEqual(lint(options("AGENTS.md", "--rule", "identifiers"), CTX, LISTS), { exitCode: 0, out: ["OK: 2 pages, 1 rules, 0 warning(s)"], err: [] });
  });
  it("runs any rule with --rule, a content rule too, and refuses a rule it does not hold", () => {
    assert.deepEqual(lint(options("--rule", "history"), CTX, LISTS), {
      exitCode: 1,
      out: ["warning: docs/meta/solver.md:2: history: see"],
      err: ["AGENTS.md:1: history: see", FIX_LINES.content],
    });
    assert.deepEqual(lint(options("--rule", "nope"), CTX, LISTS), {
      exitCode: 2,
      out: [],
      err: ["Unknown rule: nope. Rules: identifiers, paths, history."],
    });
    assert.deepEqual(lint(options("--rule", "paths"), CTX, []).err, ["Unknown rule: paths. Rules: none."]);
  });
  it("--report runs every rule, counts each page per group, names the findings file and exits 0", () => {
    const result = lint(options("--report"), CTX, LISTS);
    assert.equal(result.exitCode, 0);
    assert.deepEqual(result.err, []);
    assert.deepEqual(result.out, [
      "AGENTS.md: references 1, shape 0, tasks 0, content 1",
      "docs/meta/solver.md: references 2, shape 0, tasks 0, content 1",
      "5 finding(s) in tmp/logs/meta-docs-report.txt",
    ]);
    assert.deepEqual(result.report, [
      "AGENTS.md:1: history: see",
      "AGENTS.md:1: paths: .ts`",
      "docs/meta/solver.md:2: history: see",
      "docs/meta/solver.md:2: identifiers: dead() (declared nowhere)",
      "docs/meta/solver.md:2: paths: .ts`",
    ]);
    assert.deepEqual(lint(options("--report", "--rule", "history", "AGENTS.md"), CTX, LISTS).report, ["AGENTS.md:1: history: see"]);
  });
  it("--report gives a page with no finding a line of zeros, and a code source with one a line of its own", () => {
    const cites: MetaRule = {
      rule: "code-cites",
      group: "references",
      run: () => [{ file: "scripts/x.ts", line: 4, rule: "code-cites", span: "docs/meta/gone.md" }],
    };
    assert.deepEqual(reportSummary(PAGES, [cites], cites.run(CTX)), [
      "AGENTS.md: references 0, shape 0, tasks 0, content 0",
      "docs/meta/solver.md: references 0, shape 0, tasks 0, content 0",
      "scripts/x.ts: references 1, shape 0, tasks 0, content 0",
    ]);
  });
});

describe("allow-unused", () => {
  const MODULE = "scripts/lib/meta-docs-paths.ts";
  const list = (used: boolean, entries: AllowEntry[] = [{ span: ".claude/worktrees" }]): AllowList => ({ name: "PATHS_ALLOW", module: MODULE, entries, used: () => used });
  const ALL: LintContext = { root: REPO_ROOT, pages: [], allPages: true };
  it("flags an entry that passed no finding, at its line in its module", () => {
    const line = readFileSync(join(REPO_ROOT, MODULE), "utf8").split("\n").findIndex((text) => text.includes('span: ".claude/worktrees"')) + 1;
    assert.deepEqual(allowUnused(ALL, [list(false)]), [
      { file: MODULE, line, rule: "allow-unused", span: ".claude/worktrees", note: "PATHS_ALLOW entry passed no finding: remove it" },
    ]);
  });
  it("names the file a file-bound entry excuses", () => {
    const [finding] = allowUnused(ALL, [list(false, [{ span: "gone/", file: "AGENTS.md" }])]);
    assert.equal(finding?.note, "PATHS_ALLOW entry for AGENTS.md passed no finding: remove it");
  });
  it("passes an entry that passed a finding", () => {
    assert.deepEqual(allowUnused(ALL, [list(true)]), []);
  });
  it("runs only when the run reads every page and keeps every finding", () => {
    assert.deepEqual(allowUnused({ root: REPO_ROOT, pages: [] }), []);
  });
});

describe("the size records", () => {
  const sized = (text: string, sizes: SizeRecords, file = "docs/meta/x.md"): LintContext => ({
    root: "/repo",
    pages: [{ file, text: `## One\n\n${text}\n` }],
    sizes,
    caps: { "AGENTS.md": 100 },
    taskSizes: { pages: {} },
  });
  it("fails a page grown past its record, and passes it once --record raises the record", () => {
    const grown = sized("x".repeat(800), { files: { "docs/meta/x.md": 150 }, sections: {} });
    const failed = lint(options(), grown, SHAPE_RULES);
    assert.equal(failed.exitCode, 1);
    assert.deepEqual(failed.err, ["docs/meta/x.md:1: file-size: docs/meta/x.md (202 tokens, past its record of 150 in scripts/lib/meta-docs-sizes.json)", FIX_LINES.shape]);
    const recorded = lint(options("--record", "docs/meta/x.md"), grown);
    assert.deepEqual(recorded.out, [`docs/meta/x.md: files 150 → ${recordFor(202)}`, "1 change(s) to scripts/lib/meta-docs-sizes.json", "0 change(s) to scripts/lib/meta-docs-task-sizes.json"]);
    assert.deepEqual(recorded.records, { files: { "docs/meta/x.md": 250 }, sections: {} });
    assert.deepEqual(lint(options(), { ...grown, sizes: recorded.records }, SHAPE_RULES), { exitCode: 0, out: ["OK: 1 pages, 3 rules, 0 warning(s)"], err: [] });
  });
  it("--record leaves the caps and a grown sections entry alone", () => {
    const sections = { "docs/meta/x.md": { "## One": 1600 } };
    const grown = sized("word ".repeat(1400), { files: { "docs/meta/x.md": 5000 }, sections });
    const held = { ...grown, pages: [...grown.pages, { file: "AGENTS.md", text: "y".repeat(800) }] };
    const result = lint(options("--record"), held);
    assert.deepEqual(result.records!.sections, sections);
    assert.deepEqual(Object.keys(result.records!), ["files", "sections"]);
    assert.deepEqual(held.caps, { "AGENTS.md": 100 });
    assert.ok(!Object.hasOwn(result.records!.files, "AGENTS.md"));
    const failed = lint(options(), { ...held, sizes: result.records! }, SHAPE_RULES);
    assert.deepEqual(
      failed.err.map((line) => line.replace(/ \(.*$/, "")),
      ["AGENTS.md:1: file-size: AGENTS.md", "docs/meta/x.md:1: section-size: ## One", FIX_LINES.shape.replace(/ \(.*$/, "")],
    );
  });
});

describe("the tasks group", () => {
  const FILE = "docs/meta/procedures/x.md";
  const TEXT = [
    "# X",
    "",
    "| Task | When |",
    "|------|------|",
    "| `write-story` | You write a story. |",
    "",
    "## Steps",
    "",
    "The steps every reader takes.",
    "",
    "## Writing a story",
    "<!-- when: task=write-story; edits=docs/backlog/stories/** -->",
    "",
    "How a story is written. ".repeat(20),
    "",
  ].join("\n");
  // The root is the repo's, for the scripts of package.json; the tracked files and the records are the test's own.
  const ctx = (text: string, taskSizes: TaskSizeRecords): LintContext => ({
    root: REPO_ROOT,
    pages: [{ file: FILE, text }, { file: "docs/meta/plain.md", text: "# Plain\n\nNo tag.\n" }],
    sizes: { files: {}, sections: {} },
    caps: {},
    taskSizes,
    tracked: ["docs/backlog/stories/a.md"],
  });
  const recorded = lint(options("--record"), ctx(TEXT, { pages: {} }));

  it("--record writes a page's task records beside its files record, and the page then passes", () => {
    const core = recorded.taskRecords!.pages[FILE]!["(core)"]!;
    const story = recorded.taskRecords!.pages[FILE]!["write-story"]!;
    assert.deepEqual(recorded.taskRecords, { pages: { [FILE]: { "(core)": core, "write-story": story } } });
    assert.ok(core > 0 && story > core && core % 50 === 0 && story % 50 === 0);
    assert.deepEqual(recorded.out.slice(-3), [
      `${FILE}: tasks (core) none → ${core}`,
      `${FILE}: tasks write-story none → ${story}`,
      "2 change(s) to scripts/lib/meta-docs-task-sizes.json",
    ]);
    assert.ok(Object.hasOwn(recorded.records!.files, FILE));
    assert.deepEqual(lint(options(), ctx(TEXT, recorded.taskRecords!), TASK_RULES), { exitCode: 0, out: ["OK: 2 pages, 5 rules, 0 warning(s)"], err: [] });
  });
  it("--record FILE sets the named page's task records and leaves another page's alone", () => {
    const two = ctx(TEXT, { pages: { "docs/meta/y.md": { "(core)": 10, "write-story": 10 } } });
    two.pages.push({ file: "docs/meta/y.md", text: TEXT });
    const result = lint(options("--record", FILE), two);
    assert.deepEqual(result.taskRecords, { pages: { ...recorded.taskRecords!.pages, "docs/meta/y.md": { "(core)": 10, "write-story": 10 } } });
    assert.deepEqual(Object.keys(result.taskRecords!.pages), [FILE, "docs/meta/y.md"]);
  });
  it("fails the build on a tasks finding on any page, with the group's fix line", () => {
    const grown = TEXT.replace("How a story", `${"More words. ".repeat(40)}How a story`);
    const failed = lint(options(), ctx(grown, recorded.taskRecords!), TASK_RULES);
    assert.equal(failed.exitCode, 1);
    assert.deepEqual(failed.out, []);
    assert.equal(failed.err.length, 2);
    assert.match(failed.err[0]!, /^docs\/meta\/procedures\/x\.md:5: task-size: write-story \(\d+ tokens, past its record of \d+ in scripts\/lib\/meta-docs-task-sizes\.json\)$/);
    assert.equal(failed.err[1], FIX_LINES.tasks);
    const raised = lint(options("--record"), ctx(grown, recorded.taskRecords!));
    assert.deepEqual(raised.out.slice(-2), [`${FILE}: tasks write-story 200 → 300`, "1 change(s) to scripts/lib/meta-docs-task-sizes.json"]);
    assert.equal(lint(options(), ctx(grown, raised.taskRecords!), TASK_RULES).exitCode, 0);
  });
  it("fails on each rule of the group: an undeclared task, a dead glob, a misplaced tag, a size with no record and a call that names no page", () => {
    const call = "npm run -s procedure -- no-such-page write-story";
    const bad = `${TEXT}\nLoad it with \`${call}\`.\n`.replace("task=write-story; edits=docs/backlog/stories/**", "task=write-story, close-story; edits=docs/gone/**").replace("## Steps\n", "## Steps\n\n<!-- when: task=write-story -->\n");
    const failed = lint(options(), ctx(bad, { pages: {} }), RULES.filter((rule) => rule.group === "tasks"));
    assert.equal(failed.exitCode, 1);
    assert.deepEqual(
      failed.err.map((line) => line.replace(/^[^ ]+ ([a-z-]+): .*$/, "$1")),
      ["task-size", "task-size", "tag-shape", "tag-targets", "task-names", "procedure-calls", FIX_LINES.tasks],
    );
    assert.ok(failed.err[5]!.startsWith(`${FILE}:${bad.split("\n").length - 1}: procedure-calls: ${call} (No page no-such-page (`), failed.err[5]);
    assert.match(failed.err[0]!, /holds no record for it: set it with --record docs\/meta\/procedures\/x\.md\)$/);
  });
  it("--tasks prints the cost table of the tagged pages and exits 0, whatever the rules would find", () => {
    const result = lint(options("--tasks"), ctx(TEXT, { pages: {} }));
    assert.equal(result.exitCode, 0);
    assert.deepEqual(result.err, []);
    assert.deepEqual(result.out, taskCostLines([{ file: FILE, text: TEXT }]));
    assert.equal(result.out.length, 3);
    assert.match(result.out[0]!, /^docs\/meta\/procedures\/x\.md: ~\d+t, core ~\d+t \(\d+%\), 1 task\(s\)$/);
    assert.match(result.out[1]!, /^  write-story  ~\d+t  \d+%$/);
    assert.equal(result.out[2], "1 tagged page(s)");
    assert.deepEqual(lint(options("--tasks", "docs/meta/plain.md"), ctx(TEXT, { pages: {} })).out, ["0 tagged page(s)"]);
  });
  it("finds no tasks finding on the repo's own pages", () => {
    const real: LintContext = { root: REPO_ROOT, pages: ownPages() };
    assert.deepEqual(runLint(TASK_RULES, real), []);
  });
});

describe("readOptions", () => {
  const read = (argv: string[], cwd = "/repo") => readOptions(argv, { cwd, env: {} }, "/repo");
  it("reads the flags, and files from the current folder as paths from the repo root", () => {
    assert.deepEqual(read([]), { report: false, record: false, tasks: false, files: [] });
    assert.deepEqual(read(["--report", "--rule", "paths", "AGENTS.md", "./docs/meta/solver.md"]), {
      report: true,
      record: false,
      tasks: false,
      rule: "paths",
      files: ["AGENTS.md", "docs/meta/solver.md"],
    });
    assert.deepEqual(read(["solver.md", "/repo/AGENTS.md"], "/repo/docs/meta").files, ["docs/meta/solver.md", "AGENTS.md"]);
    assert.deepEqual(readOptions(["solver.md"], { cwd: "/elsewhere", env: { INIT_CWD: "/repo/docs/meta" } }, "/repo").files, ["docs/meta/solver.md"]);
    assert.deepEqual(read(["--record", "docs/meta/solver.md"]), { report: false, record: true, tasks: false, files: ["docs/meta/solver.md"] });
  });
  it("refuses --record with --report or --rule", () => {
    assert.throws(() => read(["--record", "--report"]), /--record takes no --report and no --rule/);
    assert.throws(() => read(["--record", "--rule", "paths"]), /--record takes no --report and no --rule/);
  });
  it("reads --tasks, and refuses it beside --record, --report or --rule", () => {
    assert.deepEqual(read(["--tasks", "docs/meta/solver.md"]), { report: false, record: false, tasks: true, files: ["docs/meta/solver.md"] });
    for (const other of [["--record"], ["--report"], ["--rule", "paths"]]) {
      assert.throws(() => read(["--tasks", ...other]), /--tasks takes no --record, no --report and no --rule/);
      assert.throws(() => read([...other, "--tasks"]), /--tasks takes no --record, no --report and no --rule/);
    }
  });
});
