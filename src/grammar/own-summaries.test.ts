/** Tests for the coverage pairs of the agent summaries (src/grammar/own-summaries.ts). */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { pairSentences, sentencesByHeading } from "./own-summaries.js";
import { ab } from "../ageben-marks.js";

const PAGE = [
  "# Fixture",
  "",
  "## Ends {#ends}",
  ab("<!-- Agent summary: A period ends a sentence. Both `-l`{data-form=e.l} and `-m` close a word. Noun `zohel` = a door. Read the table. -->", "-l", "-m"),
  "",
  ab("Every sentence ends in a period. The word closes on `-l`.", "-l"),
  "",
  "## Other {#other}",
  "<!-- Agent summary: Only here. -->",
  "",
  "Nothing.",
].join("\n");

describe("pairSentences", () => {
  it("pairs equal sentences apart from whitespace, then the likeliest that share half their words, and leaves the rest alone", () => {
    assert.deepEqual(pairSentences(["One  two.", "The hinge comes after the verb.", "Gone for good."], ["The hinge comes right after its verb.", "One two.", "Brand new text."]), [
      { kind: "same", base: "One  two.", now: "One two." },
      { kind: "reworded", base: "The hinge comes after the verb.", now: "The hinge comes right after its verb." },
      { kind: "lost", base: "Gone for good." },
      { kind: "new", now: "Brand new text." },
    ]);
  });

  it("reads a page's sentences by heading, tags kept", () => {
    assert.deepEqual(sentencesByHeading(PAGE).get("ends")?.[1], ab("Both `-l`{data-form=e.l} and `-m` close a word.", "-m"));
    assert.deepEqual([...sentencesByHeading(PAGE).keys()], ["ends", "other"]);
  });
});
