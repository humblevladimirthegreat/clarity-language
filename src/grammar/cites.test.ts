/** Tests for src/grammar/cites.ts: a row's quote is one or more whole sentences, a whole table row or a whole list item. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { pageSections } from "../lint/learning-order.js";
import { partQuote } from "./cites.js";
import { ab } from "../ageben-marks.js";

const PAGE = [
  "# Page {#page}",
  "",
  "## Lists {#lists}",
  '<a id="fences"></a>',
  ab("The join applies to every item right before it, back to the last fence. A name is one item. `zul` is *nobody.* After it, nothing is left."),
  "",
  "- a **break**: the next beat comes late;",
  "- After a pause, sing on. The beat stays.",
  "",
  "| Word | Use |",
  "|---|---|",
  ab("| `ol` | *In other words, …* |"),
  "",
  ab("> `zazozon zul.`"),
  "",
  "::: details Show answer",
  "Only the join shows a list.",
  ":::",
  "",
  "## Next {#next}",
  "A fence is one letter.",
].join("\n");

const sections = { ...pageSections("page.md", PAGE), markdown: PAGE };
const problem = (quote: string, id = "lists") => partQuote({ anchor: `page.md#${id}`, quote }, () => sections);
/** The quote the message says to give instead. */
const instead = (quote: string) => /: quote "([^]*)"$/.exec(problem(quote)!)?.[1];

describe("a row's quote", () => {
  it("is one whole sentence, or more in a row", () => {
    assert.equal(problem("The join applies to every item right before it, back to the last fence."), undefined);
    assert.equal(problem("The join applies to every item right before it, back to the last fence. A name is one item."), undefined);
    // The anchor line above a sentence, a box's marks and the sentence before a capital are no part of it.
    assert.equal(problem(ab("`zul` is *nobody.*")), undefined);
    assert.equal(problem("After it, nothing is left."), undefined);
    assert.equal(problem("Only the join shows a list."), undefined);
    // A sentence of another section is none of this one.
    assert.ok(problem("A fence is one letter."));
    assert.equal(problem("A fence is one letter.", "next"), undefined);
  });

  it("is a whole table row, with or without its outer bars", () => {
    assert.equal(problem(ab("`ol` | *In other words, …*")), undefined);
    assert.equal(problem(ab("| `ol` | *In other words, …* |")), undefined);
    assert.equal(instead("*In other words, …*"), ab("`ol` | *In other words, …*"));
  });

  it("is a whole list item, with or without its mark", () => {
    assert.equal(problem("a **break**: the next beat comes late;"), undefined);
    assert.equal(problem("- After a pause, sing on. The beat stays."), undefined);
    assert.equal(problem("After a pause, sing on. The beat stays."), undefined);
    assert.equal(instead("the next beat comes late"), "a **break**: the next beat comes late;");
  });

  it("is no part of a sentence, and the message gives the whole", () => {
    assert.equal(instead("The join applies to every item right before it"), "The join applies to every item right before it, back to the last fence.");
    assert.equal(instead("back to the last fence. A name is one item."), "The join applies to every item right before it, back to the last fence. A name is one item.");
    // A line of an example is no sentence, and nothing whole holds it.
    assert.match(problem(ab("`zazozon zul.`"))!, /quote one that states the rule, or give a `noQuote` reason$/);
  });
});
