import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { type ContentAllow, contentFindings, history, restated, scriptNames, toolOutput } from "./meta-docs-content.ts";

const page = (text: string, file = "docs/meta/x.md") => ({ file, text });
const spans = (found: readonly { span: string; note?: string }[]) => found.map((f) => [f.span, f.note]);

describe("history", () => {
  it("finds a date, a unit id, a duration and a token count in prose", () => {
    const md = ["# T", "", "On 2026-03-04 unit P3 E2 ran for 45 minutes and used 120k tokens.", "It was fixed in March 2026 after 3.5 s."].join("\n");
    const found = history([page(md)]);
    assert.deepEqual(
      found.map((f) => [f.line, f.rule, f.span, f.note]),
      [
        [3, "history", "2026-03-04", "date"],
        [3, "history", "P3 E2", "unit id"],
        [3, "history", "45 minutes", "duration"],
        [3, "history", "120k tokens", "token count"],
        [4, "history", "March 2026", "date"],
        [4, "history", "3.5 s", "duration"],
      ],
    );
  });
  it("finds the other spellings of a date and a token count", () => {
    assert.deepEqual(spans(history([page("Since 4 March 2026 and June 9, 2025 the cap is 1,500 tokens, near 100k.")])), [
      ["4 March 2026", "date"],
      ["June 9, 2025", "date"],
      ["1,500 tokens", "token count"],
      ["100k", "token count"],
    ]);
  });
  it("skips code spans, fences and link targets", () => {
    const md = ["Run `timeout 90 npm test` and see [the log](logs/2026-03-04.md).", "", "```", "took 45 minutes on 2026-03-04", "```"].join("\n");
    assert.deepEqual(history([page(md)]), []);
  });
  it("skips a number that is no marker", () => {
    assert.deepEqual(history([page("Rules 6 to 8 hold for 3 pages, 12 words and stage 4; see P3 and E2.")]), []);
  });
  it("drops an allowlisted span on its page only, and an entry with no files on any page", () => {
    const allow: ContentAllow[] = [
      { rule: "history", span: "100k", files: ["a.md"], why: "a stop line" },
      { rule: "history", span: "625 s", why: "a backoff" },
      { rule: "tool-output", span: "45 minutes", why: "another rule" },
    ];
    const text = "Stop at 100k; retry after 625 s; it took 45 minutes.";
    assert.deepEqual(spans(history([page(text, "a.md")], allow)), [["45 minutes", "duration"]]);
    assert.deepEqual(
      history([page(text, "b.md")], allow).map((f) => [f.file, f.span]),
      [
        ["b.md", "100k"],
        ["b.md", "45 minutes"],
      ],
    );
  });
  it("keeps the real allowlist to the pages its entries name", () => {
    assert.deepEqual(history([page("Stop at 200k tokens; retry after 625 s.", ".claude/agents/worker.md")]), []);
    assert.deepEqual(spans(history([page("Stop at 200k tokens; retry after 625 s.", "docs/meta/x.md")])), [["200k tokens", "token count"]]);
  });
});

describe("tool-output", () => {
  const names = scriptNames({ verify: "node scripts/verify.mjs", "lint:anchors": "tsx scripts/lint-anchors.ts" }, [
    "scripts/round-trip.ts",
    "parse.mjs",
    "parse.test.ts",
    "notes.md",
  ]);
  it("takes the script keys and the script file names, without tests and other files", () => {
    assert.deepEqual([...names].sort(), ["lint:anchors", "parse", "round-trip", "verify"]);
  });
  it("finds a code span that starts with a script's log prefix", () => {
    const found = toolOutput([page("# T\n\nWait for `verify: PASS` and `lint:anchors: 2 dead links`, then `round-trip: saved log`.")], names);
    assert.deepEqual(
      found.map((f) => [f.line, f.rule, f.span, f.note]),
      [
        [3, "tool-output", "verify: PASS", "log prefix of verify"],
        [3, "tool-output", "lint:anchors: 2 dead links", "log prefix of lint:anchors"],
        [3, "tool-output", "round-trip: saved log", "log prefix of round-trip"],
      ],
    );
  });
  it("skips a span with another prefix, a bare name, a prefix later in the span, and a fence", () => {
    const md = ["Set `model: opus`, run `verify`, `npm run verify: PASS` and `verify:x`.", "", "```", "verify: PASS", "```"].join("\n");
    assert.deepEqual(toolOutput([page(md)], names), []);
  });
  it("drops an allowlisted span on its page only, and an entry with no files on any page", () => {
    const allow: ContentAllow[] = [
      { rule: "tool-output", span: "verify: PASS", files: ["a.md"], why: "a waited line" },
      { rule: "tool-output", span: "round-trip: saved log", why: "a named log" },
    ];
    const text = "Wait for `verify: PASS`, then `round-trip: saved log`.";
    assert.deepEqual(toolOutput([page(text, "a.md")], names, allow), []);
    assert.deepEqual(
      toolOutput([page(text, "b.md")], names, allow).map((f) => [f.file, f.span]),
      [["b.md", "verify: PASS"]],
    );
  });
  it("passes the worker's wait pattern, which matches every verify mode's line, on any page", () => {
    const text = "Wait for its `verify[^:]*: (PASS|FAIL)` line.";
    assert.deepEqual(toolOutput([page(text, ".claude/agents/worker.md")], names), []);
    assert.deepEqual(toolOutput([page(text)], names), []);
    for (const line of ["verify: FAIL, 1 new", "verify --changed: PASS, 0 new", "verify --since main: FAIL, 2 new"]) assert.match(line, /verify[^:]*: (PASS|FAIL)/);
  });
});

describe("restated", () => {
  const sentence = "A worker never commits and it leaves the tree green before it reports to the conductor.";
  it("finds a run of 12 words on two pages, once on each", () => {
    const a = page(`# A\n\nFirst. ${sentence} Then more.`, "docs/meta/a.md");
    const b = page(`# B\n\nOther text.\n\n- ${sentence}`, "docs/meta/b.md");
    const found = restated([a, b]);
    assert.deepEqual(
      found.map((f) => [f.file, f.line, f.rule, f.note]),
      [
        ["docs/meta/a.md", 3, "restated", "16 words, also at docs/meta/b.md:5"],
        ["docs/meta/b.md", 5, "restated", "16 words, also at docs/meta/a.md:3"],
      ],
    );
    assert.match(found[0]!.span, /^a worker never commits and it leaves/);
  });
  it("ignores case, emphasis and link targets", () => {
    const a = page("A **worker** never commits and it leaves [the tree](x.md#tree) green before it reports back.", "a.md");
    const b = page("a worker never commits and it leaves *the tree* green before it reports back", "b.md");
    assert.equal(restated([a, b]).length, 2);
  });
  it("passes a shorter run, and a run that repeats on one page only", () => {
    const short = "A worker never commits and it leaves the tree green.";
    assert.deepEqual(restated([page(short, "a.md"), page(short, "b.md")]), []);
    assert.deepEqual(restated([page(`${sentence}\n\n${sentence}`, "a.md"), page("Other.", "b.md")]), []);
  });
  it("skips fenced code and generated blocks", () => {
    const a = page(`# A\n\n${sentence}`, "a.md");
    const fenced = page(`# B\n\n\`\`\`\n${sentence}\n\`\`\``, "b.md");
    const generated = page(`# C\n\n<!-- generated:read-by -->\n${sentence}\n<!-- /generated -->\n\nText.`, "c.md");
    assert.deepEqual(restated([a, fenced, generated]), []);
  });
  it("counts a code span as one word, so sentences that name different commands differ", () => {
    const one = "After an edit run `npm run a` and then read the last line of its own saved log file.";
    const two = "After an edit run `npm run b` and then read the last line of its own saved log file.";
    assert.deepEqual(
      restated([page(one, "a.md"), page(two, "b.md")]).map((f) => f.note),
      ["12 words, also at b.md:1", "12 words, also at a.md:1"],
    );
    assert.equal(restated([page(one, "a.md"), page(one, "b.md")])[0]!.note, "17 words, also at b.md:1");
  });
});

describe("contentFindings", () => {
  it("runs the three rules", () => {
    const text = "On 2026-03-04 `verify: PASS` showed that a worker never commits and it leaves the tree green always.";
    const found = contentFindings([page(text, "a.md"), page(text, "b.md")], new Set(["verify"]));
    assert.deepEqual([...new Set(found.map((f) => f.rule))], ["history", "tool-output", "restated"]);
  });
});
