import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, describe, it } from "node:test";

import { fixtureFromMarkdown, fixtureToMarkdown, goldenOf, listFixtures } from "./fixtures.js";
import { rewriteMarkdown } from "./markdown.js";

const FIXTURE = [
  "# Names: Azozon stands for Pingu. \"Fly\" is v-wing (`vewobol`).",
  "",
  "@ s2",
  "zul gawozal vewobol.",
  "= Penguins never fly.",
  "",
  "Sam: zalazun bazozon varal.",
  "",
].join("\n");

describe("solver fixtures as Markdown", () => {
  it("wraps Ageben lines in code spans, escapes comments, and round-trips", () => {
    const md = fixtureToMarkdown(FIXTURE);
    assert.equal(
      md,
      "\\# Names: Azozon stands for Pingu. \"Fly\" is v-wing (`vewobol`).\n\n@ s2\n`zul gawozal vewobol.`\n= Penguins never fly.\n\nSam: `zalazun bazozon varal.`\n",
    );
    assert.equal(fixtureFromMarkdown(md, FIXTURE), FIXTURE);
  });

  it("reties the Ageben lines and the comment's code, never the labels or English", () => {
    const map = new Map([["awoza", "oboza"], ["ewobo", "ezebo"]]);
    const { text } = rewriteMarkdown(fixtureToMarkdown(FIXTURE), map);
    assert.equal(
      fixtureFromMarkdown(text, FIXTURE),
      FIXTURE.replace("(`vewobol`)", "(`vezebol`)").replace("zul gawozal vewobol.", "zul gobozal vezebol."),
    );
  });

  it("names the golden only for solve-* fixtures", () => {
    assert.equal(goldenOf("src/interpret/fixtures/solve-clash.txt"), "src/interpret/fixtures/solve-clash.lp");
    assert.equal(goldenOf("src/interpret/fixtures/draft-or.txt"), null);
  });
});

describe("Spec fixtures", () => {
  const dir = mkdtempSync(join(tmpdir(), "retie-spec-"));
  after(() => rmSync(dir, { recursive: true, force: true }));
  const SPEC = [
    "# A lending rule.",
    "---lending",
    "@ r1",
    "zul gawozal vewobol.",
    "= Penguins never fly.",
    "? zalazun bazozon varal.",
    "?~ gawozal vewobol.",
    "Sam: zalazun bazozon varal.",
    "",
  ].join("\n");
  const file = join(dir, "lending.spec.ab");
  writeFileSync(file, SPEC);
  writeFileSync(join(dir, "lending.en.md"), "# Lending\n");

  it("lists .spec.ab files by extension, and nothing for a missing directory", () => {
    assert.deepEqual(listFixtures(dir, ".spec.ab"), [file]);
    assert.deepEqual(listFixtures(dir), []);
    assert.deepEqual(listFixtures(join(dir, "missing"), ".spec.ab"), []);
  });

  it("reties questions and turns, never the case label, and round-trips", () => {
    const raw = readFileSync(file, "utf8");
    const md = fixtureToMarkdown(raw);
    assert.equal(
      md,
      "\\# A lending rule.\n---lending\n@ r1\n`zul gawozal vewobol.`\n= Penguins never fly.\n? `zalazun bazozon varal.`\n?~ `gawozal vewobol.`\nSam: `zalazun bazozon varal.`\n",
    );
    assert.equal(fixtureFromMarkdown(md, raw), raw);
    const map = new Map([["awoza", "oboza"], ["ewobo", "ezebo"]]);
    assert.equal(fixtureFromMarkdown(rewriteMarkdown(md, map).text, raw), raw.replaceAll("gawozal vewobol.", "gobozal vezebol."));
  });
});
