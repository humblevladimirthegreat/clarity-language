import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import { REPO_ROOT } from "../src/repo-paths.ts";
import { LINE_WIDTH } from "./lib/build-output.ts";
import { isMetaPage, loadMetaPages, metaPageFiles, RECORD_FILES } from "./lib/meta-docs-pages.ts";
import type { MetaFinding, MetaPage } from "./lib/meta-docs-types.ts";
import { issueLines } from "./lib/verify.ts";
import { recordFor, type SizeRecords } from "./lib/meta-docs-shape.ts";
import {
  CONTENT_RULES,
  findingLine,
  FIX_LINE,
  FIX_LINES,
  formatFindings,
  lint,
  type LintContext,
  type MetaRule,
  parseArgs,
  REFERENCE_RULES,
  reportSummary,
  RULES,
  runLint,
  SHAPE_RULES,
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
const options = (...argv: string[]) => parseArgs(argv, "/repo", "/repo");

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
    const pages = loadMetaPages(REPO_ROOT);
    assert.deepEqual(
      pages.map((page) => page.file),
      files,
    );
    assert.match(pages.find((page) => page.file === "docs/meta/meta-docs.md")!.text, /^## Record files$/m);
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
    assert.deepEqual(RULES, [...REFERENCE_RULES, ...SHAPE_RULES, ...CONTENT_RULES]);
  });
  it("registers every rule name of the contract once, each in its group's list", () => {
    const named = (rules: readonly MetaRule[], group: MetaRule["group"]) => rules.filter((rule) => rule.group === group).map((rule) => rule.rule);
    assert.deepEqual(named(REFERENCE_RULES, "references"), ["paths", "commands", "flags", "identifiers", "code-cites"]);
    assert.deepEqual(named(SHAPE_RULES, "shape"), ["anchor-on-heading", "section-size", "file-size"]);
    assert.deepEqual(named(CONTENT_RULES, "content"), ["history", "tool-output", "restated"]);
    assert.equal(RULES.length, 11);
  });
  it("stamps each registered rule's findings with the rule's own name", () => {
    const ctx: LintContext = { root: REPO_ROOT, pages: loadMetaPages(REPO_ROOT) };
    for (const rule of RULES) {
      const other = rule.run(ctx).find((finding) => finding.rule !== rule.rule);
      assert.equal(other, undefined, `${rule.rule} gave a finding of ${other?.rule}`);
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
      "AGENTS.md: references 1, shape 0, content 1",
      "docs/meta/solver.md: references 2, shape 0, content 1",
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
      "AGENTS.md: references 0, shape 0, content 0",
      "docs/meta/solver.md: references 0, shape 0, content 0",
      "scripts/x.ts: references 1, shape 0, content 0",
    ]);
  });
  it("--help states each flag, each group and both record files, and runs no rule", () => {
    const result = lint(options("--help"), CTX, LISTS);
    assert.equal(result.exitCode, 0);
    assert.deepEqual(result.err, []);
    const text = result.out.join("\n");
    for (const flag of ["FILE…", "--rule NAME", "--report", "--record", "--help", "references", "shape", "content", "warning: "]) assert.ok(text.includes(flag), flag);
    for (const file of ["scripts/lib/meta-docs-sizes.json", "scripts/lib/meta-docs-agent-caps.json", "tmp/logs/meta-docs-report.txt"]) assert.ok(text.includes(file), file);
  });
});

describe("the size records", () => {
  const sized = (text: string, sizes: SizeRecords, file = "docs/meta/x.md"): LintContext => ({
    root: "/repo",
    pages: [{ file, text: `## One\n\n${text}\n` }],
    sizes,
    caps: { "AGENTS.md": 100 },
  });
  it("fails a page grown past its record, and passes it once --record raises the record", () => {
    const grown = sized("x".repeat(800), { files: { "docs/meta/x.md": 150 }, sections: {} });
    const failed = lint(options(), grown, SHAPE_RULES);
    assert.equal(failed.exitCode, 1);
    assert.deepEqual(failed.err, ["docs/meta/x.md:1: file-size: docs/meta/x.md (202 tokens, past its record of 150 in scripts/lib/meta-docs-sizes.json)", FIX_LINES.shape]);
    const recorded = lint(options("--record", "docs/meta/x.md"), grown);
    assert.deepEqual(recorded.out, [`docs/meta/x.md: files 150 → ${recordFor(202)}`, "1 change(s) to scripts/lib/meta-docs-sizes.json"]);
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

describe("parseArgs", () => {
  it("reads the flags, and files from the repo root or the current folder", () => {
    assert.deepEqual(parseArgs([], "/repo", "/repo"), { help: false, report: false, record: false, files: [] });
    assert.deepEqual(parseArgs(["--report", "--rule", "paths", "AGENTS.md", "./docs/meta/solver.md"], "/repo", "/repo"), {
      help: false,
      report: true,
      record: false,
      rule: "paths",
      files: ["AGENTS.md", "docs/meta/solver.md"],
    });
    assert.deepEqual(parseArgs(["solver.md", "/repo/AGENTS.md"], "/repo/docs/meta", "/repo").files, ["docs/meta/solver.md", "AGENTS.md"]);
    assert.equal(parseArgs(["-h"], "/repo", "/repo").help, true);
    assert.deepEqual(parseArgs(["--record", "docs/meta/solver.md"], "/repo", "/repo"), { help: false, report: false, record: true, files: ["docs/meta/solver.md"] });
  });
  it("throws on an unknown flag, on --rule with no name, and on --record with --report or --rule", () => {
    assert.throws(() => parseArgs(["--fix"], "/repo", "/repo"), /Unknown flag: --fix/);
    assert.throws(() => parseArgs(["--rule"], "/repo", "/repo"), /--rule needs a rule name/);
    assert.throws(() => parseArgs(["--rule", "--report"], "/repo", "/repo"), /--rule needs a rule name/);
    assert.throws(() => parseArgs(["--record", "--report"], "/repo", "/repo"), /--record takes no --report and no --rule/);
    assert.throws(() => parseArgs(["--record", "--rule", "paths"], "/repo", "/repo"), /--record takes no --report and no --rule/);
  });
});
