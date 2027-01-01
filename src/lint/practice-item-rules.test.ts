import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { lintPracticeItems } from "./practice-item-rules.js";
import { taughtBy } from "../grammar/taught-rejections.js";
import { ConstructionError } from "../parse/enforce.js";
import { parseWithTables } from "../parse/parse-core.js";
import { houseTables, PRACTICE } from "./practice-fixtures.js";
import { ab } from "../ageben-marks.js";

const tables = houseTables();
const lint = (md: string) => lintPracticeItems(md, tables).map((f) => f.detail);

/** Tables whose lexicon throws a `TypeError`: a bug, not a parse rejection. */
const broken = new Proxy(tables, {
  get(target, prop, receiver) {
    if (prop === "published") throw new TypeError("broken tables");
    return Reflect.get(target, prop, receiver);
  },
});

/** {@link PRACTICE} with only its item section `heading` (up to the next `####`). */
const onlySection = (heading: string): string => {
  const start = PRACTICE.indexOf(heading);
  const end = PRACTICE.indexOf("\n#### ", start + 1);
  return PRACTICE.slice(0, PRACTICE.indexOf("#### ")) + PRACTICE.slice(start, end < 0 ? undefined : end + 1);
};

describe("lintPracticeItems", () => {
  it("passes the fixture checkpoint", () => {
    assert.deepEqual(lint(PRACTICE), []);
  });

  it("flags an Also correct variant with another reading, or one that repeats the answer", () => {
    assert.match(lint(PRACTICE.replace(ab("`dazozon zahelan vayebel.`, "), ab("`zazozon dahelan vayebel.`, "))).join("\n"), ab(/English → Ageben 1: variant `zazozon dahelan vayebel\.` has a different morph reading/));
    assert.match(lint(PRACTICE.replace(ab("`dazozon zahelan vayebel.`, "), ab("`zahelan dazozon vayebel.`, "))).join("\n"), /repeats the main answer/);
  });

  it("lets a level review **Rule:** line follow Also correct, and does not read it as a why line", () => {
    const rule = "\n\n**Rule:** [Role letters](clause.md#role-letters)";
    let md = PRACTICE.replace(ab("`yal zahelan dazozon vayebel.`"), ab("`yal zahelan dazozon vayebel.`") + rule);
    md = md.replace("The one who sees takes **z-**.", "The one who sees takes **z-**." + rule);
    assert.deepEqual(lint(md), []);
    assert.match(lint(md.replace("The one who sees takes **z-**.\n\n", "")).join("\n"), /Pick one 1: answer needs one line on why/);
  });

  it("flags Also correct outside English → Ageben", () => {
    const md = PRACTICE.replace(ab("*Alazun sees Ahelan.*\n", "Alazun", "Ahelan"), ab("*Alazun sees Ahelan.*\n\n**Also correct:** `dahelan zalazun vayebel.`\n", "Alazun", "Ahelan"));
    assert.match(lint(md).join("\n"), /Ageben → English 1: \*\*Also correct:\*\* belongs only/);
  });

  it("flags a Pick one pair with one reading, or with other roots", () => {
    assert.match(lint(PRACTICE.replace(ab("or `zalazun dazozon vayebel.`"), ab("or `dalazun zazozon vayebel.`"))).join("\n"), /Pick one 1: the two forms have the same reading/);
    assert.match(lint(PRACTICE.replace(ab("or `zalazun dazozon vayebel.`"), ab("or `zalazun dahelan vayebel.`"))).join("\n"), /Pick one 1: the two forms use different content roots/);
  });

  it("counts the host roots of an x-family word as content roots", () => {
    const md = PRACTICE.replace(ab("`zazozon dalazun vayebel.` or `zalazun dazozon vayebel.`"), ab("`zwazowurol vayebel.` or `zowurol vayebel.`"));
    assert.doesNotMatch(lint(md).join("\n"), /different content roots|same reading/);
  });

  it("flags a Pick one answer that is neither form, or has no why line", () => {
    const md = PRACTICE.replace(ab("`zazozon dalazun vayebel.`\n\nz-Azozon | d-Alazun | v-see\n\nThe one who sees takes **z-**.\n", "Azozon", "Alazun"), ab("`zahelan vehohel.`\n"));
    const out = lint(md).join("\n");
    assert.match(out, /is neither prompt form/);
    assert.match(out, /needs a morph line/);
    assert.match(out, /needs one line on why/);
  });

  it("flags an unmarked Fix it form, and one with the correction's reading", () => {
    assert.match(lint(PRACTICE.replace("<!-- lint: error -->", "")).join("\n"), /Fix it 1: mark the wrong form/);
    assert.match(
      lint(PRACTICE.replace(ab("<!-- lint: error -->`zazozon dalazun vayebel.`"), ab("<!-- lint: error -->`dazozon zalazun vayebel.`"))).join("\n"),
      /Fix it 1: the wrong form has the same reading/,
    );
  });

  it("accepts a Fix it form the parser rejects", () => {
    assert.deepEqual(lint(PRACTICE.replace(ab("<!-- lint: error -->`zazozon dalazun vayebel.`"), ab("<!-- lint: error -->`zalazun dazozon.`"))), []);
  });

  it("fails a rejected Fix it form whose rejection is taught only on a later page", () => {
    const md = PRACTICE.replace(ab("<!-- lint: error -->`zazozon dalazun vayebel.`"), ab("<!-- lint: error -->`zalazun dazozon.`"));
    const rejection = rejectionIdOf(ab("zalazun dazozon."));
    assert.ok(rejection, "the fixture's wrong form raises a rejection id");
    const order = ["fixture.md", "later.md"];
    const taughtOn = (page: string) => taughtBy(new Map([[rejection, new Set([page])]]), order, "fixture.md");
    assert.match(lintPracticeItems(md, tables, { rejectionTaught: (id) => taughtOn("later.md")(id, undefined) }).map((f) => f.detail).join("\n"), /Fix it 1: the wrong form raises `[^`]+`.*no row teaches on this page or an earlier one/);
    assert.deepEqual(lintPracticeItems(md, tables, { rejectionTaught: (id) => taughtOn("fixture.md")(id, undefined) }), []);
  });

  it("throws a crash in the parser instead of reporting the form as not parsing", () => {
    for (const heading of ["#### Fix it", "#### What changes"])
      assert.throws(() => lintPracticeItems(onlySection(heading), broken), /broken tables/, heading);
  });

  it("flags a What changes pair that differs in more than one word, or lacks morph lines", () => {
    assert.match(lint(PRACTICE.replace(ab("`zazozon vehohel.` / `zalazun vehohel.`"), ab("`zazozon vehohel.` / `zalazun vowurol.`"))).join("\n"), /differ in exactly one word/);
    assert.match(lint(PRACTICE.replace(ab("z-Alazun | v-sit\n\n", "Alazun"), "")).join("\n"), /needs a morph line for each sentence/);
  });
});

/** The rejection id a form raises, or undefined. */
function rejectionIdOf(text: string): string | undefined {
  try {
    parseWithTables(text, tables);
  } catch (error) {
    if (error instanceof ConstructionError) return error.rejection;
    throw error;
  }
  return undefined;
}
