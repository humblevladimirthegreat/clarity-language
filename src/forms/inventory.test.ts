/** Tests for src/forms/inventory.ts: the spelling inventory and the lookups by set and job. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { DATA_FORMS } from "../grammar/data-forms.generated.ts";
import {
  defaultFormInventory,
  formOfJob,
  formsOfJobs,
  jobOfForm,
  jobOfFormIn,
  membersByJob,
  movedFormInventory,
  perInventory,
  type FormInventory,
} from "./inventory.ts";
import { closedWordMoves } from "./drill-sets.ts";
import { FORM_TABLES } from "./tables.ts";
import { spellingMoves, asSetForms, asSpelling } from "./spelling.js";

describe("form inventory", () => {
  const inventory: FormInventory = { name: "test", sets: { "closed.turn": asSetForms({ command: "yol", question: "yel" }) } };

  it("gives the form of a job, the job of a form, and a set's members by job", () => {
    assert.equal(formOfJob(inventory, "closed.turn", "question"), "yel");
    assert.equal(jobOfForm(inventory, "closed.turn", asSpelling("yol")), "command");
    assert.equal(jobOfFormIn(inventory, "closed.turn", asSpelling("yam")), undefined);
    assert.deepEqual(membersByJob(inventory, "closed.turn"), { command: "yol", question: "yel" });
    assert.deepEqual(formsOfJobs(inventory, "closed.turn", ["question", "command"]), ["yel", "yol"]);
  });

  it("throws on an unknown set, job or form", () => {
    assert.throws(() => membersByJob(inventory, "closed.nope"), /inventory test: no spelling set closed.nope/);
    assert.throws(() => formOfJob(inventory, "closed.turn", "statement"), /closed.turn has no job statement/);
    assert.throws(() => jobOfForm(inventory, "closed.turn", asSpelling("yam")), /yam is no member of closed.turn/);
    assert.throws(() => jobOfFormIn(inventory, "closed.nope", asSpelling("yam")), /no spelling set closed.nope/);
  });

  it("holds every data set and form table in the default, built once", () => {
    const sets = Object.keys(defaultFormInventory().sets);
    for (const name of [...Object.keys(DATA_FORMS), ...FORM_TABLES.map((t) => t.name)]) assert.ok(sets.includes(name), name);
    assert.equal(defaultFormInventory(), defaultFormInventory());
  });

  it("moves a set's members in a new inventory and leaves the old one as it was", () => {
    const moved = movedFormInventory(inventory, "closed.turn", spellingMoves([["yol", "yel"], ["yel", "yol"]]), "traded");
    assert.equal(formOfJob(moved, "closed.turn", "command"), "yel");
    assert.equal(jobOfForm(moved, "closed.turn", asSpelling("yol")), "question");
    assert.equal(jobOfForm(inventory, "closed.turn", asSpelling("yol")), "command");
    assert.throws(() => movedFormInventory(inventory, "closed.turn", spellingMoves([["yam", "yol"]]), "bad"), /yam is no member/);
  });

  it("moves every form table member that names a moved member, through any chain of references, and a reference's root", () => {
    const base = defaultFormInventory();
    const [a, b] = [formOfJob(base, "parser.HOOK_EXTRA_NOUN", "throughThere"), formOfJob(base, "parser.HOOK_EXTRA_NOUN", "withIt")];
    const moved = movedFormInventory(base, "parser.HOOK_EXTRA_NOUN", spellingMoves([[a, b], [b, a]]), "traded");
    assert.equal(formOfJob(moved, "parser.RANGE_MEMBER_CONSTRUCTIONS", "throughThere"), b);
    assert.equal(formOfJob(moved, "parser.POINT_BACK_HOOKS", "throughThere"), b);
    assert.equal(formOfJob(moved, "parser.RANGE_MEMBER_CONSTRUCTIONS", "withIt"), a);
    assert.equal(formOfJob(base, "parser.RANGE_MEMBER_CONSTRUCTIONS", "throughThere"), a);
    const twice = movedFormInventory(moved, "parser.RANGE_MEMBER_CONSTRUCTIONS", spellingMoves([[b, "zzz"]]), "twice");
    assert.equal(formOfJob(twice, "parser.RANGE_MEMBER_CONSTRUCTIONS", "throughThere"), "zzz");
    assert.equal(formOfJob(twice, "parser.POINT_BACK_HOOKS", "throughThere"), "zzz");
    assert.equal(formOfJob(twice, "parser.HOOK_EXTRA_NOUN", "throughThere"), "zzz", "a moved reference moves the member it names");
  });

  it("spells a hook from its parts when either moves, and keeps a hook moved whole through a later move of a part", () => {
    const base = defaultFormInventory();
    const endings = movedFormInventory(base, "parser.WORD_ENDING_CONSTRUCTIONS", spellingMoves([["l", "n"], ["n", "l"]]), "endings");
    assert.deepEqual([formOfJob(endings, "parser.HOOK_EXTRA_NOUN", "in"), formOfJob(endings, "parser.EXTRA_NOUN_HOOKS", "in"), formOfJob(endings, "parser.HOOK_EXTRA_NOUN", "inNamed")], ["an", "an", "al"]);
    const both = movedFormInventory(endings, "form.vowelSeries", spellingMoves([["a", "oe"], ["oe", "a"]]), "both");
    assert.deepEqual([formOfJob(both, "parser.HOOK_EXTRA_NOUN", "in"), formOfJob(both, "parser.HOOK_EXTRA_NOUN", "toward")], ["oen", "an"]);
    const whole = movedFormInventory(base, "parser.HOOK_EXTRA_NOUN", spellingMoves([["al", "am"], ["am", "al"]]), "whole");
    const later = movedFormInventory(whole, "parser.WORD_ENDING_CONSTRUCTIONS", spellingMoves([["l", "n"], ["n", "l"]]), "later");
    assert.deepEqual([formOfJob(later, "parser.HOOK_EXTRA_NOUN", "in"), formOfJob(later, "parser.HOOK_EXTRA_NOUN", "at")], ["am", "en"]);
  });

  it("moves a reference's root with the part it cuts kept", () => {
    const base = defaultFormInventory();
    const [a, b] = [formOfJob(base, "parser.LINKER_ENGLISH", "next"), formOfJob(base, "parser.LINKER_ENGLISH", "byTheWay")];
    const moved = movedFormInventory(base, "parser.LINKER_ENGLISH", spellingMoves([[a, b], [b, a]]), "traded");
    const joiner = formOfJob(base, "form.roleLetter", "joiner");
    assert.equal(formOfJob(moved, "closed.linker", "next"), joiner + b);
    assert.equal(formOfJob(moved, "parser.LINKER_ENGLISH", "byTheWay"), a);
  });

  it("moves a member that is one letter, and each member made of it, without the letter, and keeps it moved through a later move", () => {
    const base = defaultFormInventory();
    const moved = movedFormInventory(base, "form.vowelSeries", spellingMoves([["a", "e"], ["e", "a"]]), "traded");
    assert.deepEqual([formOfJob(moved, "form.vowelSeries", "open"), formOfJob(moved, "form.letter", "openVowel"), formOfJob(moved, "parser.JOIN_SERIES", "and")], ["e", "a", "e"]);
    const later = movedFormInventory(moved, "closed.turn", spellingMoves([["yol", "yel"], ["yel", "yol"]]), "later");
    assert.equal(formOfJob(later, "form.vowelSeries", "open"), "e");
    const letters = movedFormInventory(base, "form.letter", spellingMoves([["a", "e"], ["e", "a"]]), "letters");
    assert.equal(formOfJob(letters, "form.vowelSeries", "open"), "e", "an unmoved member still names its letter");
  });

  it("moves other sets in the same pass, so a role letter takes the closed words on it along", () => {
    const base = defaultFormInventory();
    const [joiner, subject] = [formOfJob(base, "form.roleLetter", "joiner"), formOfJob(base, "form.roleLetter", "subject")];
    const letters = new Map([[joiner, subject], [subject, joiner]]);
    assert.throws(() => movedFormInventory(base, "parser.JOIN_BY_POS", letters, "letters alone"), /does not start with form.roleLetter.joiner/);
    const closed = closedWordMoves("parser.JOIN_BY_POS", letters, base);
    const next = formOfJob(base, "closed.linker", "next");
    assert.equal(closed.get("closed.linker")?.get(next), subject + next.slice(joiner.length));
    assert.equal(closed.has("closed.turn"), false, "no act word starts with a traded letter");
    const moved = movedFormInventory(base, "parser.JOIN_BY_POS", letters, "traded", closed);
    assert.equal(formOfJob(moved, "form.roleLetter", "joiner"), subject);
    assert.equal(formOfJob(moved, "closed.linker", "next"), subject + next.slice(joiner.length));
    assert.equal(formOfJob(moved, "parser.LINKER_ENGLISH", "next"), formOfJob(base, "parser.LINKER_ENGLISH", "next"));
    assert.equal(closedWordMoves("parser.JOIN_SERIES", new Map([["a", "ao"], ["ao", "a"]]), base).size, 0, "only a role-letter trade moves closed words");
  });

  it("builds a derived value once per inventory, never shared between two", () => {
    let builds = 0;
    const commandForm = perInventory((inv) => (builds++, formOfJob(inv, "closed.turn", "command")));
    const moved = movedFormInventory(inventory, "closed.turn", spellingMoves([["yol", "yel"], ["yel", "yol"]]), "traded");
    assert.equal(commandForm(inventory), "yol");
    assert.equal(commandForm(moved), "yel");
    assert.equal(commandForm(inventory), "yol");
    assert.equal(builds, 2);
  });
});
