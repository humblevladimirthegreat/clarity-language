/** Tests for src/forms/tables.ts: resolving a form table's members to spellings. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { DEGREE_WORDS_FORMS } from "../grammar/forms/degree-words.ts";
import { DIGIT_FORMS } from "../grammar/forms/digit.ts";
import { loadDefaultTables } from "../parse/default-tables.ts";
import { ROLE } from "../grammar/jobs.generated.js";
import { tryParseWord } from "../parse/try-parse.ts";
import { FORM_TABLES, formOf, formsByJob, formsOf, memberForm, partsOfMember, writtenTwin } from "./tables.ts";
import type { FormTable } from "../grammar/types.ts";

describe("form tables", () => {
  const data = { "closed.linker": { therefore: "xahom" }, "closed.turn": { command: "yol" } };

  it("gives a member's own spelling, or the one its reference names, whole or the root and the ending of a closed word", () => {
    assert.equal(memberForm({ job: "two", form: "do" }), "do");
    assert.equal(memberForm({ job: "command", same: "closed.turn.command" }, data), "yol");
    assert.equal(memberForm({ job: "two", same: "form.digit.two" }), "do");
    assert.equal(memberForm({ job: "therefore", same: "closed.linker.therefore", part: "rootEnding" }, data), "ahom");
    assert.equal(memberForm({ job: "therefore", same: "closed.linker.therefore", part: "rootEnding" }, { "closed.linker": { therefore: "thahom" } }), "ahom", "the role letter is read whole, not as its first letter");
  });

  it("spells a member made of parts by joining them, so it follows a trade of a part", () => {
    const hook = { job: "in", parts: ["form.series.open", "form.ends.concrete"] };
    const word = { job: "very", parts: ["'w'", "'elaze'", "form.ends.nameInstance"] };
    const table = (ends: { concrete: string; named: string }): ReadonlyMap<string, FormTable> =>
      new Map<string, FormTable>([
        ["form.series", { name: "form.series", members: [{ job: "open", form: "a" }] }],
        ["form.ends", { name: "form.ends", members: [{ job: "concrete", form: ends.concrete }, { job: "named", form: ends.named }, { job: "nameInstance", parts: ["form.ends.concrete", "form.ends.named"] }] }],
      ]);
    const tree = table({ concrete: "l", named: "n" });
    const traded = table({ concrete: "n", named: "l" });
    assert.deepEqual([memberForm(hook, data, [], tree), memberForm(word, data, [], tree)], ["al", "welazeln"]);
    assert.deepEqual([memberForm(hook, data, [], traded), memberForm(word, data, [], traded)], ["an", "welazenl"]);
    assert.throws(() => memberForm({ job: "none", parts: ["''"] }, data, [], tree), /the part '' of none spells nothing/);
    assert.throws(() => memberForm({ job: "lost", parts: ["form.series.shut"] }, data, [], tree), /form.series has no member with job shut/);
    assert.equal(partsOfMember("form.digit", "two"), undefined, "a member with a spelling of its own has no parts");
    assert.deepEqual(partsOfMember("parser.LINKER_ENGLISH", "next"), [{ literal: "evewo" }, { set: "parser.WORD_ENDING_CONSTRUCTIONS", job: "abstract" }], "a linker has its closed word's root and ending");
    assert.deepEqual(partsOfMember("parser.CLEARING_LINKERS", "next"), partsOfMember("parser.LINKER_ENGLISH", "next"), "and so has a member that names one");
  });

  it("throws on a reference to no set or no job, and on a part of a word with no role letter", () => {
    assert.throws(() => formOf("closed.turn.ask", data), /closed.turn has no member with job ask/);
    assert.throws(() => formOf("nowhere.x", data), /nowhere is neither a form table nor a data set/);
    assert.throws(() => formOf("form.digit.eleven", data), /form.digit has no member with job eleven/);
    assert.throws(() => memberForm({ job: "c", same: "closed.turn.command", part: "rootEnding" }, { "closed.turn": { command: "ol" } }), /ol starts with no role letter/);
  });

  it("lists a table's spellings in order, and by job", () => {
    assert.deepEqual(formsOf(DIGIT_FORMS), ["mo", "ba", "do", "ge", "hu", "za", "vo", "re", "lu", "na"]);
    assert.equal(formsByJob(DIGIT_FORMS)["nine"], "na");
  });

  it("gives a member's written twin, a member of a written table with the same job, and lists it after the member", () => {
    const plus = { job: "plus", same: "form.numberMarker.plus", written: "form.writtenMarker.plus" } as const;
    assert.equal(writtenTwin(plus), "+");
    assert.equal(writtenTwin({ job: "plus", same: "form.numberMarker.plus" }), undefined);
    assert.deepEqual(formsOf({ name: "parser.T", members: [plus, { job: "minus", same: "form.numberMarker.minus" }] }), ["ra", "+", "ru"]);
    assert.throws(() => writtenTwin({ ...plus, written: "form.numberMarker.plus" }), /is in no written table/);
    assert.throws(() => writtenTwin({ ...plus, written: "form.writtenMarker.minus" }), /has another job/);
  });

  it("spells each degree word on a published root, so a root's respelling that leaves the table stale fails here", () => {
    const { published } = loadDefaultTables();
    for (const [job, form] of Object.entries(formsByJob(DEGREE_WORDS_FORMS))) {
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
