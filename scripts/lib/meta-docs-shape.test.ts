import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { anchorOnHeading, fileSize, SECTION_TOKEN_CAP, sectionSize, shapeFindings } from "./meta-docs-shape.ts";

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
  it("finds a stretch between headings over the cap, with its token count", () => {
    const found = sectionSize([page(`# T\n\nLead.\n\n## Small\n\nText.\n\n## Big\n\n${long}\n\n### Under big\n\nText.`)]);
    assert.equal(found.length, 1);
    assert.deepEqual([found[0]!.line, found[0]!.rule, found[0]!.span], [9, "section-size", "## Big"]);
    assert.match(found[0]!.note!, /^16\d\d tokens \(cap 1500\)$/);
  });
  it("passes when a subheading splits the text into stretches under the cap", () => {
    const half = "word ".repeat(700);
    assert.deepEqual(sectionSize([page(`## Big\n\n${half}\n\n### Part\n\n${half}`)]), []);
  });
  it("does not read a # line inside a fence as a heading", () => {
    const half = "word ".repeat(700);
    const found = sectionSize([page(`## Big\n\n${half}\n\n\`\`\`sh\n# a comment\n\`\`\`\n\n${half}`)]);
    assert.equal(found.length, 1);
  });
  it("counts the lead before the first heading, and takes another cap", () => {
    assert.equal(SECTION_TOKEN_CAP, 1500);
    const found = sectionSize([page(`${long}\n\n## One\n\nText.`)], 100);
    assert.deepEqual(
      found.map((f) => [f.line, f.span]),
      [[1, "(lead)"]],
    );
  });
});

describe("file-size", () => {
  it("gives one finding per page with its token count", () => {
    const found = fileSize([page("x".repeat(400)), page("y".repeat(10), "AGENTS.md")]);
    assert.deepEqual(
      found.map((f) => [f.file, f.line, f.rule, f.note]),
      [
        ["docs/meta/x.md", 1, "file-size", "100 tokens"],
        ["AGENTS.md", 1, "file-size", "3 tokens"],
      ],
    );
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
