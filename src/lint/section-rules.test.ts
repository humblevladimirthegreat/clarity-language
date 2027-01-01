import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { BLOCK_START, BLOCK_END } from "../grammar/render.js";
import { ROW_BLOCK_END, ROW_BLOCK_START, sectionRules } from "./section-rules.js";
import { ab } from "../ageben-marks.js";

const S = (text: string) => `<!-- Agent summary: ${text} -->`;

const page = [
  "# Can {#can}",
  "",
  "Lead.",
  "",
  "### Ability {#ability}",
  '<a id="old-ability"></a>',
  S(ab("`xa` = can; default `xam`.")),
  ROW_BLOCK_START,
  "rows: 1 (src/grammar/can.ts)",
  ab("form xam = can | job modal", "xam"),
  "row can.ability | word | allowed",
  "  slot: x root a",
  "family modal | seat body | order text | forms reading:can/clause",
  "  covers: say",
  "  composes with: may",
  ROW_BLOCK_END,
  "",
  ab("Prose with `xam`."),
  "",
  "```text",
  "### not a heading",
  ab("fenced `xom`"),
  "```",
  "",
  "#### Can be",
  '<a id="can-be"></a>',
  "",
  "Sub with `xamu`.",
  "",
  "### Fallback {#fallback}",
  S("`oda` when there is no verb."),
  "",
  "Prose `oda`.",
  "",
  "## Other",
  "",
  "### No summary",
  "",
].join("\n");

describe("sectionRules", () => {
  const rules = sectionRules(page);

  it("returns only headings with a summary, in page order", () => {
    assert.deepEqual(
      rules.map((r) => [r.title, r.level]),
      [
        ["Ability", 3],
        ["Fallback", 3],
      ],
    );
  });

  it("gives the heading id and each <a id> line up to the next heading", () => {
    assert.deepEqual(rules[0]!.ids, ["ability", "old-ability"]);
    assert.deepEqual(rules[1]!.ids, ["fallback"]);
  });

  it("gives the summary line and body", () => {
    assert.equal(rules[0]!.summaryLine, 6);
    assert.equal(rules[0]!.summary, ab("`xa` = can; default `xam`."));
  });

  it("gives the form and family lines of the blocks, not their indented facts or row lines", () => {
    assert.deepEqual(rules[0]!.blockLines, [ab("form xam = can | job modal", "xam"), "family modal | seat body | order text | forms reading:can/clause"]);
    assert.deepEqual(rules[1]!.blockLines, []);
  });

  it("takes every block between the summary and the next heading", () => {
    const two = ["### A", S("`xa`."), ROW_BLOCK_START, "form xa = a", ROW_BLOCK_END, ROW_BLOCK_START, "form xe = e", ROW_BLOCK_END, "#### B", ROW_BLOCK_START, "form xo = o", ROW_BLOCK_END].join("\n");
    assert.deepEqual(sectionRules(two)[0]!.blockLines, ["form xa = a", "form xe = e"]);
  });

  it("keeps subsections and blocks in the text, and leaves out the summary and fenced code", () => {
    const text = rules[0]!.text;
    assert.ok(text.startsWith("### Ability {#ability}"));
    assert.ok(text.includes(ab("form xam = can", "xam")));
    assert.ok(text.includes("Sub with `xamu`."));
    assert.ok(!text.includes("Agent summary"));
    assert.ok(!text.includes("fenced"));
    assert.ok(!text.includes("not a heading"));
    assert.ok(!text.includes("Fallback"));
  });

  it("ends a section at a heading of a higher level", () => {
    assert.ok(rules[1]!.text.includes("Prose `oda`."));
    assert.ok(!rules[1]!.text.includes("## Other"));
  });

  it("matches the renderer's block markers", () => {
    assert.equal(ROW_BLOCK_START, BLOCK_START);
    assert.equal(ROW_BLOCK_END, BLOCK_END);
  });
});

describe("sectionRules — tags", () => {
  it("reads a tagged span in a summary as the untagged one", () => {
    const rules = sectionRules(`### Ability {#ability}\n${S("`xa`{data-form=none} = can.")}\n`);
    assert.equal(rules[0]!.summary, "`xa` = can.");
  });
});
