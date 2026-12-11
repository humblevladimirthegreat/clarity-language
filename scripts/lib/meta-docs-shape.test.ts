import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { REPO_ROOT } from "../../src/repo-paths.ts";
import { loadMetaPages } from "./meta-docs-pages.ts";
import {
  type AgentCaps,
  anchorOnHeading,
  capKey,
  fileSize,
  loadAgentCaps,
  loadSizeRecords,
  recordFor,
  recordSizes,
  SECTION_TOKEN_CAP,
  sectionSize,
  shapeFindings,
} from "./meta-docs-shape.ts";

const page = (text: string, file = "docs/meta/x.md") => ({ file, text });

describe("anchor-on-heading", () => {
  it("passes an <a id> line directly under a heading", () => {
    assert.deepEqual(anchorOnHeading([page('# T\n\n## One\n<a id="one"></a>\n\nText.')]), []);
  });
  it("finds an <a id> line that does not follow a heading directly", () => {
    const found = anchorOnHeading([page('## One\n\n<a id="one"></a>\n\nText.')]);
    assert.deepEqual(
      found.map((f) => [f.file, f.line, f.rule, f.span]),
      [["docs/meta/x.md", 3, "anchor-on-heading", '<a id="one"></a>']],
    );
  });
  it("finds a second <a id> line under one heading", () => {
    const found = anchorOnHeading([page('## One\n<a id="one"></a>\n<a id="old-one"></a>\n')]);
    assert.deepEqual(
      found.map((f) => [f.line, f.span]),
      [[3, '<a id="old-one"></a>']],
    );
    assert.match(found[0]!.note!, /second/);
  });
  it("finds an <a id> inside a line of text and inside a heading line", () => {
    const found = anchorOnHeading([page('## One <a id="one"></a>\n\n**Step.** <a id="step"></a> Do it.')]);
    assert.deepEqual(
      found.map((f) => f.line),
      [1, 3],
    );
  });
  it("skips an <a id> in a fence or a code span", () => {
    const md = ["## One", "", "```", '<a id="in-fence"></a>', "```", "", 'Write `<a id="x"></a>` under the heading.'].join("\n");
    assert.deepEqual(anchorOnHeading([page(md)]), []);
  });
});

describe("section-size", () => {
  const long = "word ".repeat(1300); // 6,500 characters, about 1,625 tokens
  const big = `# T\n\nLead.\n\n## Small\n\nText.\n\n## Big\n\n${long}\n\n### Under big\n\nText.`;
  const bigTokens = () => Number(/^(\d+) tokens/.exec(sectionSize([page(big)])[0]!.note!)![1]);
  it("finds a stretch between headings over the cap and not listed, with its token count", () => {
    const found = sectionSize([page(big)]);
    assert.equal(found.length, 1);
    assert.deepEqual([found[0]!.line, found[0]!.rule, found[0]!.span], [9, "section-size", "## Big"]);
    assert.match(found[0]!.note!, /^16\d\d tokens, over the cap of 1500 and not in scripts\/lib\/meta-docs-sizes\.json$/);
  });
  it("passes a stretch listed at or above its count, under its heading line", () => {
    const tokens = bigTokens();
    assert.deepEqual(sectionSize([page(big)], { "docs/meta/x.md": { "## Big": tokens } }), []);
    assert.deepEqual(sectionSize([page(big)], { "docs/meta/x.md": { "## Big": tokens + 100 } }), []);
  });
  it("finds a listed stretch grown past its entry, with the count and the record", () => {
    const tokens = bigTokens();
    const found = sectionSize([page(big)], { "docs/meta/x.md": { "## Big": tokens - 10 } });
    assert.deepEqual(
      found.map((f) => [f.line, f.span, f.note]),
      [[9, "## Big", `${tokens} tokens, past its record of ${tokens - 10} in scripts/lib/meta-docs-sizes.json`]],
    );
  });
  it("finds a stale entry: a stretch now under the cap, a heading gone, a page not scanned", () => {
    const found = sectionSize([page(`## Big\n\nText.\n`)], {
      "docs/meta/x.md": { "## Big": 1600, "## Gone": 1700 },
      "docs/meta/gone.md": { "(lead)": 2000 },
    });
    assert.deepEqual(
      found.map((f) => [f.file, f.line, f.span, f.note]),
      [
        ["docs/meta/x.md", 1, "## Big", "4 tokens, under the cap of 1500: its record of 1600 in scripts/lib/meta-docs-sizes.json is stale"],
        ["docs/meta/x.md", 1, "## Gone", "no such stretch: its record of 1700 in scripts/lib/meta-docs-sizes.json is stale"],
        ["docs/meta/gone.md", 1, "(lead)", "no such stretch: its record of 2000 in scripts/lib/meta-docs-sizes.json is stale"],
      ],
    );
  });
  it("passes when a subheading splits the text into stretches under the cap", () => {
    const half = "word ".repeat(700);
    assert.deepEqual(sectionSize([page(`## Big\n\n${half}\n\n### Part\n\n${half}`)]), []);
  });
  it("sees a heading after a paragraph with an unpaired backtick", () => {
    const half = "word ".repeat(700);
    assert.deepEqual(sectionSize([page(`## Big\n\nA stray \` tick.\n\n${half}\n\n### Part\n\n${half} and \`code\`.`)]), []);
  });
  it("does not read a # line inside a fence as a heading", () => {
    const half = "word ".repeat(700);
    const found = sectionSize([page(`## Big\n\n${half}\n\n\`\`\`sh\n# a comment\n\`\`\`\n\n${half}`)]);
    assert.equal(found.length, 1);
  });
  it("counts the lead before the first heading, and takes another cap", () => {
    assert.equal(SECTION_TOKEN_CAP, 1500);
    const found = sectionSize([page(`${long}\n\n## One\n\nText.`)], {}, 100);
    assert.deepEqual(
      found.map((f) => [f.line, f.span]),
      [[1, "(lead)"]],
    );
  });
});

describe("file-size", () => {
  const files = { "docs/meta/x.md": 100 };
  const caps: AgentCaps = { "AGENTS.md": 50, worker: 20 };
  it("passes a page at or under its record, and a definition and AGENTS.md at or under their caps", () => {
    const pages = [page("x".repeat(400)), page("y".repeat(200), "AGENTS.md"), page("z".repeat(80), ".claude/agents/worker.md")];
    assert.deepEqual(fileSize(pages, files, caps), []);
  });
  it("finds a page past its record, and a page with no record", () => {
    const found = fileSize([page("x".repeat(404)), page("y".repeat(40), "docs/meta/new.md")], files, caps);
    assert.deepEqual(
      found.map((f) => [f.file, f.line, f.rule, f.note]),
      [
        ["docs/meta/x.md", 1, "file-size", "101 tokens, past its record of 100 in scripts/lib/meta-docs-sizes.json"],
        ["docs/meta/new.md", 1, "file-size", "10 tokens, and scripts/lib/meta-docs-sizes.json holds no record for it"],
      ],
    );
  });
  it("holds an agent definition and AGENTS.md to their caps, not to a files record", () => {
    const pages = [page("z".repeat(84), ".claude/agents/worker.md"), page("y".repeat(204), "AGENTS.md"), page("w".repeat(4), ".claude/agents/new.md")];
    const found = fileSize(pages, { ...files, "AGENTS.md": 1000, ".claude/agents/worker.md": 1000 }, caps);
    assert.deepEqual(
      found.map((f) => [f.file, f.note]),
      [
        [".claude/agents/worker.md", "21 tokens, past its cap of 20 in scripts/lib/meta-docs-agent-caps.json"],
        ["AGENTS.md", "51 tokens, past its cap of 50 in scripts/lib/meta-docs-agent-caps.json"],
        [".claude/agents/new.md", "1 tokens, and scripts/lib/meta-docs-agent-caps.json holds no cap for new"],
        ["docs/meta/x.md", "recorded at 100 in scripts/lib/meta-docs-sizes.json, but the lint does not scan it"],
        ["AGENTS.md", "recorded at 1000 in scripts/lib/meta-docs-sizes.json, but a cap in scripts/lib/meta-docs-agent-caps.json holds it"],
        [".claude/agents/worker.md", "recorded at 1000 in scripts/lib/meta-docs-sizes.json, but a cap in scripts/lib/meta-docs-agent-caps.json holds it"],
      ],
    );
  });
  it("names the cap of each definition by its file name", () => {
    assert.equal(capKey("AGENTS.md"), "AGENTS.md");
    assert.equal(capKey(".claude/agents/worker.md"), "worker");
    assert.equal(capKey("docs/meta/x.md"), undefined);
    assert.equal(capKey(".claude/agents/x/y.md"), undefined);
  });
});

describe("the record files", () => {
  const pages = loadMetaPages(REPO_ROOT);
  it("cap every agent definition and AGENTS.md, and keep no files entry for them", () => {
    const caps = loadAgentCaps(REPO_ROOT);
    const held = pages.map((p) => capKey(p.file)).filter((key) => key !== undefined);
    for (const key of held) assert.ok(caps[key] !== undefined, key);
    const sizes = loadSizeRecords(REPO_ROOT);
    assert.deepEqual(
      Object.keys(sizes.files).filter((file) => capKey(file) !== undefined),
      [],
    );
  });
});

describe("recordSizes", () => {
  const long = "word ".repeat(1300);
  const meta = page(`## Big\n\n${long}\n\n## Small\n\nText.`);
  const tokensOfBig = () => Number(/^(\d+) tokens/.exec(sectionSize([meta])[0]!.note!)![1]);
  it("records 1.1 times the tokens, rounded up to the next 50", () => {
    assert.deepEqual([recordFor(0), recordFor(1), recordFor(1000), recordFor(1001), recordFor(2244)], [0, 50, 1100, 1150, 2500]);
  });
  it("records every page no cap holds when none is named, and drops the files entries of pages not scanned", () => {
    const pages = [page("x".repeat(400)), page("y".repeat(400), "AGENTS.md"), page("z".repeat(400), ".claude/agents/worker.md")];
    const result = recordSizes(pages, { files: { "docs/meta/gone.md": 300, "docs/meta/x.md": 50 }, sections: {} });
    assert.deepEqual(result.records, { files: { "docs/meta/x.md": 150 }, sections: {} });
    assert.deepEqual(result.changes, ["docs/meta/x.md: files 50 → 150", "docs/meta/gone.md: files 300 dropped, not a page held to a record"]);
  });
  it("records only the named pages, and says why it records no capped or unscanned page", () => {
    const pages = [page("x".repeat(400)), page("x".repeat(400), "docs/meta/y.md"), page("y".repeat(400), "AGENTS.md")];
    const result = recordSizes(pages, { files: { "docs/meta/x.md": 50, "docs/meta/y.md": 50 }, sections: {} }, ["docs/meta/y.md", "AGENTS.md", "docs/meta/no.md"]);
    assert.deepEqual(result.records.files, { "docs/meta/x.md": 50, "docs/meta/y.md": 150 });
    assert.deepEqual(result.changes, [
      "docs/meta/y.md: files 50 → 150",
      'AGENTS.md: held to caps["AGENTS.md"] in scripts/lib/meta-docs-agent-caps.json, not recorded',
      "docs/meta/no.md: not a scanned page, not recorded",
    ]);
  });
  it("lowers a sections entry to its count, drops one gone or under the cap, and never raises or adds one", () => {
    const tokens = tokensOfBig();
    const lowered = recordSizes([meta], { files: {}, sections: { "docs/meta/x.md": { "## Big": tokens + 50, "## Small": 1600, "## Gone": 1700 } } }, ["docs/meta/x.md"]);
    assert.deepEqual(lowered.records.sections, { "docs/meta/x.md": { "## Big": tokens } });
    assert.deepEqual(lowered.changes.slice(1), [
      `docs/meta/x.md: sections "## Big" ${tokens + 50} → ${tokens}`,
      'docs/meta/x.md: sections "## Small" 1600 dropped, gone or under the cap',
      'docs/meta/x.md: sections "## Gone" 1700 dropped, gone or under the cap',
    ]);
    const grown = recordSizes([meta], { files: {}, sections: { "docs/meta/x.md": { "## Big": tokens - 10 } } });
    assert.deepEqual(grown.records.sections, { "docs/meta/x.md": { "## Big": tokens - 10 } });
    assert.deepEqual(recordSizes([meta], { files: {}, sections: {} }).records.sections, {});
  });
});

describe("shapeFindings", () => {
  it("runs the three rules", () => {
    const found = shapeFindings([page(`## One\n\n<a id="one"></a>\n\n${"word ".repeat(1300)}`)]);
    assert.deepEqual(
      found.map((f) => f.rule),
      ["anchor-on-heading", "section-size", "file-size"],
    );
  });
});
