/** Tests for src/forms/tables.ts: resolving a form table's members to spellings. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { DEGREE_WORDS_FORMS } from "../grammar/forms/degree-words.ts";
import { DIGIT_FORMS } from "../grammar/forms/digit.ts";
import { loadDefaultTables } from "../parse/default-tables.ts";
import { ROLE } from "../grammar/jobs.generated.js";
import { tryParseWord } from "../parse/try-parse.ts";
import { FORM_TABLES, formOf, formsByJob, formsOf, memberForm } from "./tables.ts";

describe("form tables", () => {
  const data = { "closed.linker": { therefore: "xahom" }, "closed.turn": { command: "yol" } };

  it("gives a member's own spelling, or the one its reference names, less a part", () => {
    assert.equal(memberForm({ job: "two", form: "do" }), "do");
    assert.equal(memberForm({ job: "command", same: "closed.turn.command" }, data), "yol");
    assert.equal(memberForm({ job: "two", same: "form.digit.two" }), "do");
    assert.equal(memberForm({ job: "therefore", same: "closed.linker.therefore", drop: "closed.turn.command" }, { ...data, "closed.turn": { command: "om" } }), "xah");
    assert.equal(memberForm({ job: "therefore", same: "closed.linker.therefore", dropStart: "form.roleLetter.joiner" }, data), "ahom");
  });

  it("throws on a reference to no set or no job, and on a part the spelling does not end in", () => {
    assert.throws(() => formOf("closed.turn.ask", data), /closed.turn has no member with job ask/);
    assert.throws(() => formOf("nowhere.x", data), /nowhere is neither a form table nor a data set/);
    assert.throws(() => formOf("form.digit.eleven", data), /form.digit has no member with job eleven/);
    assert.throws(() => memberForm({ job: "c", same: "closed.turn.command", drop: "form.digit.two" }, data), /does not end in/);
    assert.throws(() => memberForm({ job: "c", same: "closed.turn.command", dropStart: "form.digit.two" }, data), /does not start with/);
  });

  it("lists a table's spellings in order, and by job", () => {
    assert.deepEqual(formsOf(DIGIT_FORMS), ["mo", "ba", "do", "ge", "hu", "za", "vo", "re", "lu", "na"]);
    assert.equal(formsByJob(DIGIT_FORMS)["nine"], "na");
  });

  it("spells each degree word on a published root, so a root's respelling that leaves the table stale fails here", () => {
    const { published } = loadDefaultTables();
    for (const { job, form } of DEGREE_WORDS_FORMS.members) {
      const word = tryParseWord(form);
      assert.equal(word?.pos, ROLE.nextDescriber, `${job}: ${form} is no /w/ word`);
      const roots = word.family.kind === "content" ? word.family.roots : [];
      assert.equal(roots.length, 1, `${job}: ${form} is not one root`);
      assert.ok(published.has(roots[0]!), `${job}: ${form} is on ${roots[0]}, no root of data/lexicon-published.csv; respell the form in src/grammar/forms/degree-words.ts`);
    }
  });

  it("names each table once", () => {
    const names = FORM_TABLES.map((table) => table.name);
    assert.equal(new Set(names).size, names.length);
  });
});
