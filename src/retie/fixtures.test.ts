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
    assert.equal(md.split("\n")[0], "\\# Names: Azozon stands for Pingu. \"Fly\" is v-wing (`vewobol`).");
    assert.equal(md.split("\n")[3], "`zul gawozal vewobol.`");
    assert.equal(md.split("\n")[6], "Sam: `zalazun bazozon varal.`");
    assert.equal(fixtureFromMarkdown(md, FIXTURE), FIXTURE);
  });

  it("reties the Ageben lines and the comment's code, never the labels or English", () => {
    const map = new Map([["awoza", "oboza"], ["ewobo", "ezebo"]]);
    const { text } = rewriteMarkdown(fixtureToMarkdown(FIXTURE), map);
    const out = fixtureFromMarkdown(text, FIXTURE);
    assert.match(out, /^zul gobozal vezebol\.$/m);
    assert.match(out, /\(`vezebol`\)/);
    assert.match(out, /^@ s2$/m);
    assert.match(out, /^= Penguins never fly\.$/m);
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
    assert.equal(goldenOf(file), null);
  });

  it("reties questions and turns, never the case label, and round-trips", () => {
    const raw = readFileSync(file, "utf8");
    const md = fixtureToMarkdown(raw);
    assert.equal(md.split("\n")[1], "---lending");
    assert.equal(md.split("\n")[5], "? `zalazun bazozon varal.`");
    assert.equal(md.split("\n")[6], "?~ `gawozal vewobol.`");
    assert.equal(fixtureFromMarkdown(md, raw), raw);
    const map = new Map([["awoza", "oboza"], ["ewobo", "ezebo"]]);
    const out = fixtureFromMarkdown(rewriteMarkdown(md, map).text, raw);
    assert.match(out, /^zul gobozal vezebol\.$/m);
    assert.match(out, /^\?~ gobozal vezebol\.$/m);
    assert.match(out, /^---lending$/m);
  });
});
