/** Tests of the `code-cites` rule: each cite form with a dead fixture, and each skip with a passing one. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  backlogNamesOf,
  citeBacklog,
  citeNumber,
  CODE_CITES_ALLOW,
  codeCites,
  commentRanges,
  rangesOf,
  scanCodeCites,
  testFileRanges,
  type CodeCiteTargets,
} from "./meta-docs-code-cites.ts";
import { ab } from "../../src/ageben-marks.js";

const GLOSSES = [
  "# Gloss guidelines",
  "## Round trip",
  ab("### Anaphors (`-r`)", "-r"),
  "## Numbers — numeric prefixes {#numeric-prefixes}",
  '<a id="ledger"></a>',
].join("\n");
const DECISIONS = ["# Design decisions", "## Hooked joins", "| # | Decision |", "|---|---|", "| D-84 | kept |"].join("\n");
const TARGETS: CodeCiteTargets = {
  pages: [
    { file: "docs/meta/glosses.md", text: GLOSSES },
    { file: "docs/meta/design-decisions.md", text: DECISIONS },
    { file: "docs/meta/procedures/lexicon.md", text: "# Lexicon\n## Adding a root" },
  ],
  namesakes: [{ file: "docs/site/lexicon.md", text: "# Lexicon\n## Root table {#roots}" }],
};

/** The findings of one source as `line span` strings. */
function dead(text: string, file = "src/a.ts"): string[] {
  return codeCites([{ file, text }], TARGETS).map((f) => `${f.line} ${f.span}`);
}

describe("codeCites: full paths", () => {
  it("fails a page that does not exist, with or without an id", () => {
    assert.deepEqual(dead("// see docs/meta/gone.md\n// and ../../docs/meta/procedures/gone.md#steps"), [
      "1 docs/meta/gone.md",
      "2 docs/meta/procedures/gone.md#steps",
    ]);
  });
  it("fails an id the page does not have", () => {
    assert.deepEqual(dead('const a = "docs/meta/glosses.md#round-trips";'), ["1 docs/meta/glosses.md#round-trips"]);
    assert.deepEqual(codeCites([{ file: "src/a.ts", text: "// docs/meta/glosses.md#nope" }], TARGETS), [
      { file: "src/a.ts", line: 1, rule: "code-cites", span: "docs/meta/glosses.md#nope", note: "no id #nope on the page" },
    ]);
  });
  it("passes a page, a heading slug, a custom id and an anchor tag", () => {
    const text = [
      "// docs/meta/glosses.md, docs/meta/glosses.md#round-trip, docs/meta/glosses.md#anaphors--r.",
      "// [x](../docs/meta/glosses.md#numeric-prefixes) docs/meta/glosses.md#ledger docs/meta/procedures/lexicon.md#adding-a-root",
    ].join("\n");
    assert.deepEqual(dead(text), []);
  });
  it("checks a relative path that resolves under docs/meta/ from the citing file's folder", () => {
    const text = '// [x](../../docs/meta/glosses.md#round-trip)\nconst a = "../../docs/meta/glosses.md#missing";';
    assert.deepEqual(dead(text, "scripts/lib/a.ts"), ["2 docs/meta/glosses.md#missing"]);
  });
  it("checks a ../meta/ link a script writes into a page under docs/", () => {
    const text = 'const a = "[x](../meta/glosses.md#missing) [y](../../meta/procedures/lexicon.md#adding-a-root)";';
    assert.deepEqual(dead(text, "scripts/lib/a.ts"), ["1 docs/meta/glosses.md#missing"]);
  });
  it("does not give a full path the ids of a namesake", () => {
    assert.deepEqual(dead("// docs/meta/procedures/lexicon.md#roots"), ["1 docs/meta/procedures/lexicon.md#roots"]);
  });
});

describe("codeCites: bare names", () => {
  it("fails a dead id on a name a meta page has", () => {
    assert.deepEqual(dead("/** (`glosses.md#launcher`) */\n// lexicon.md#gone"), ["1 glosses.md#launcher", "2 lexicon.md#gone"]);
  });
  it("passes an id of the meta page or of a namesake page", () => {
    assert.deepEqual(dead("// glosses.md#round-trip, lexicon.md#adding-a-root, lexicon.md#roots"), []);
  });
  it("resolves a D-<n> id against the rows of the page", () => {
    assert.deepEqual(dead('"hooks|design-decisions.md#D-84": 1, "hooks|design-decisions.md#D-85": 2'), ["1 design-decisions.md#D-85"]);
    assert.deepEqual(dead("// glosses.md#D-84"), ["1 glosses.md#D-84"]);
  });
  it("skips a bare name with no id", () => {
    assert.deepEqual(dead("// see glosses.md and lexicon.md."), []);
  });
  it("skips a name no meta page has", () => {
    assert.deepEqual(dead("// hooks.md#since, meta-docs-trim.md#part-1 and hooks.md § Since"), []);
  });
  it("skips a page in another folder and a path built from parts", () => {
    assert.deepEqual(dead("// docs/backlog/glosses.md#nope intermediate/lexicon.md#nope `${dir}/glosses.md#nope` docs/meta/${name}.md"), []);
  });
  it("skips an id built by a template", () => {
    assert.deepEqual(dead("const a = `glosses.md#${id}`, b = `docs/meta/glosses.md#row-${n}`;"), []);
    const { dead: all } = scanCodeCites([{ file: "src/a.ts", text: "`glosses.md#row-${n}`" }], TARGETS);
    assert.deepEqual(all.map((d) => d.skip), ["an id built by a template"]);
  });
});

describe("codeCites: heading cites", () => {
  it("fails text that starts no heading of the page", () => {
    assert.deepEqual(dead("// the pronouns (glosses.md § Specials).\n// ---- design-decisions.md § Number markers on `/w/`, `/th/`, and stacks ----"), [
      "1 glosses.md § Specials",
      "2 design-decisions.md § Number markers on `/w/`",
    ]);
  });
  it("passes the start of a heading, in any case, and a whole heading with text after it", () => {
    assert.deepEqual(dead("// (glosses.md § Anaphors). (`a-b`; glosses.md § round trip)\n// design-decisions.md § Hooked joins that a row now states"), []);
  });
  it("passes the words of a heading's own id", () => {
    assert.deepEqual(dead("// the open cells of glosses.md § Numeric prefixes: none"), []);
  });
  it("reads each further § on the line as a cite of the same page", () => {
    assert.deepEqual(dead("// (glosses.md § Round trip, § Anaphors and § Gone words) ----"), ["1 glosses.md § Gone words"]);
    assert.deepEqual(dead("// glosses.md § Round trip; design-decisions.md § Hooked joins"), []);
  });
  it("skips the text of a link, and checks the link's target", () => {
    assert.deepEqual(dead("/** ([glosses.md § there and back](../../docs/meta/glosses.md#round-trip)) */"), []);
    assert.deepEqual(dead("/** ([glosses.md § there and back](../../docs/meta/glosses.md#gone)) */"), ["1 docs/meta/glosses.md#gone"]);
  });
});

describe("codeCites: test files", () => {
  const FIXTURE = [
    "// the rule of glosses.md#gone-comment",
    'describe("cites (glosses.md § Gone title)", () => {',
    "  it(`reads glosses.md#gone-title`, () => {",
    '    const page = "docs/meta/x.md#id and glosses.md#gone-string"; /* glosses.md#gone-block */',
    "    assert.match(run(`see ${page} // glosses.md#gone-template`), / glosses.md#gone-regex/);",
    "  });",
    "  it.skip('glosses.md#gone-skip', () => {});",
    "});",
  ].join("\n");
  it("checks comments and the titles of test, it and describe only", () => {
    assert.deepEqual(dead(FIXTURE, "src/a.test.ts"), [
      "1 glosses.md#gone-comment",
      "2 glosses.md § Gone title",
      "3 glosses.md#gone-title",
      "4 glosses.md#gone-block",
      "7 glosses.md#gone-skip",
    ]);
  });
  it("checks every string of a file that is no test", () => {
    assert.equal(dead(FIXTURE, "src/a.ts").length, 9);
  });
  it("finds the comment and title ranges", () => {
    const text = 'test("a", () => f("b")); // c';
    assert.deepEqual(testFileRanges(text).map(([from, to]) => text.slice(from, to)), ['"a"', "// c"]);
  });
});

describe("CODE_CITES_ALLOW", () => {
  it("passes a listed span and counts it", () => {
    const entry = CODE_CITES_ALLOW[0]!;
    const sources = [{ file: entry.file ?? "scripts/a.ts", text: `// writes ${entry.span}` }];
    assert.deepEqual(codeCites(sources, TARGETS), []);
    const { checked, dead: all } = scanCodeCites(sources, TARGETS);
    assert.equal(checked, 1);
    assert.deepEqual(all.map((d) => d.allowed), [entry.why]);
  });
  it("gives every entry a reason", () => {
    for (const entry of CODE_CITES_ALLOW) assert.ok(entry.span && entry.why.length > 10, entry.span);
  });
});

describe("citeNumber", () => {
  const STEPS = ["# Steps", "## The loop", "1. First.", "2. Second.", "## Rows", "- **Step 4. A labelled step.** Kept.", ""].join("\n");
  const NUMBERED: CodeCiteTargets = { pages: [{ file: ".runner/node_modules/story-runner/docs/queues.md", text: STEPS }], namesakes: [] };
  const flagged = (text: string, file = "src/a.ts") => citeNumber([{ file, text }], NUMBERED).map((f) => `${f.line} ${f.span}`);
  it("fails a cite of a meta page whose sentence names a step by its place in a list, before or after the cite", () => {
    assert.deepEqual(flagged("/** Waits (queues.md#the-loop, step 2). */"), ["1 queues.md#the-loop … step 2"]);
    assert.deepEqual(flagged("// Step 2 of .runner/node_modules/story-runner/docs/queues.md#the-loop says so."), ["1 .runner/node_modules/story-runner/docs/queues.md#the-loop … Step 2"]);
  });
  it("passes a number the section gives as a label, a row number, a number in another sentence, and a cite of no meta page", () => {
    assert.deepEqual(flagged("// (queues.md#rows, step 4)"), []);
    assert.deepEqual(flagged("// (queues.md#the-loop, row 2)"), []);
    assert.deepEqual(flagged("// See queues.md#the-loop. Then step 2."), []);
    assert.deepEqual(flagged("// (clause.md#roles, step 2)"), []);
  });
  it("reads a test file's comments and titles, not its strings", () => {
    assert.deepEqual(flagged('const s = "queues.md#the-loop, step 2";\n// queues.md#the-loop, step 1', "src/a.test.ts"), ["2 queues.md#the-loop … step 1"]);
  });
});

describe("citeBacklog", () => {
  const names = backlogNamesOf([
    "docs/backlog/stories/new-rule.md",
    "docs/backlog/done/old-plan.md",
    "docs/backlog/epics/joins.md",
    "docs/backlog/follow-ups.md",
    "docs/grammar/intermediate/joins.md",
  ]);
  const flagged = (text: string, file = "src/a.ts") => citeBacklog([{ file, text }], names).map((f) => `${f.line} ${f.span}`);
  it("names only what a plan or a story has alone: no top-level backlog file, no name a page shares", () => {
    assert.deepEqual([...names].sort(), ["new-rule.md", "old-plan.md"]);
  });
  it("fails a comment that names a plan or story by path or by its bare name", () => {
    assert.deepEqual(flagged("// see docs/backlog/done/old-plan.md\n/** (new-rule.md#spec) */"), ["1 docs/backlog/done/old-plan.md", "2 new-rule.md#spec"]);
    assert.deepEqual(flagged("// docs/plans/active/x.md holds it"), ["1 docs/plans/active/x.md"]);
  });
  it("passes a string, a shared name, and a top-level backlog file", () => {
    assert.deepEqual(flagged('const f = "docs/backlog/stories/new-rule.md";\n// joins.md and docs/backlog/follow-ups.md'), []);
  });
  it("reads the comments of a single-file component by their shape", () => {
    assert.deepEqual(flagged('<template><!-- old-plan.md --></template>\n<script>const u = "https://x/old-plan.md"; // new-rule.md\n</script>', "src/a.vue"), [
      "1 old-plan.md",
      "2 new-rule.md",
    ]);
  });
  it("finds the comment ranges of a file", () => {
    const text = 'const a = "b"; // c\n/* d */';
    assert.deepEqual(commentRanges(text).map(([from, to]) => text.slice(from, to)), ["// c", "/* d */"]);
  });
});

describe("rangesOf", () => {
  it("equals testFileRanges and commentRanges on the same text, and returns the same array again", () => {
    const text = 'describe("a", () => {}); // c\n/* d */ const e = "f";';
    const page = { file: "src/a.test.ts", text };
    const titled = rangesOf(page, true);
    const comments = rangesOf(page, false);
    assert.deepEqual(titled, testFileRanges(text, page.file));
    assert.deepEqual(comments, commentRanges(text, page.file));
    assert.notDeepEqual(titled, comments);
    assert.equal(rangesOf(page, true), titled);
    assert.equal(rangesOf(page, false), comments);
  });
});
