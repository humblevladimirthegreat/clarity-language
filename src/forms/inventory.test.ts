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
import { FORM_TABLES } from "./tables.ts";
import { memberText, type MemberJob } from "./set-jobs.js";
import { spellingMoves, asSetForms, asSpelling } from "./spelling.js";

describe("form inventory", () => {
  // A made-up inventory, whose forms need not be the tree's.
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
    const [a, b] = [formOfJob(base, "parser.HOOK_EXTRA_NOUN", "for"), formOfJob(base, "parser.HOOK_EXTRA_NOUN", "at")];
    const moved = movedFormInventory(base, "parser.HOOK_EXTRA_NOUN", spellingMoves([[a, b], [b, a]]), "traded");
    assert.equal(formOfJob(moved, "parser.HOOK_IN_CLAUSE", "rather"), b);
    assert.equal(formOfJob(moved, "parser.HOOK_IN_CLAUSE", "instead"), a);
    assert.equal(formOfJob(base, "parser.HOOK_IN_CLAUSE", "rather"), a);
    const twice = movedFormInventory(moved, "parser.HOOK_IN_CLAUSE", spellingMoves([[b, "zzz"]]), "twice");
    assert.equal(formOfJob(twice, "parser.HOOK_IN_CLAUSE", "rather"), "zzz");
    assert.equal(formOfJob(twice, "parser.HOOK_EXTRA_NOUN", "for"), "zzz", "a moved reference moves the member it names");
  });

  it("spells a hook from its parts when either moves, and keeps a hook moved whole through a later move of a part", () => {
    const base = defaultFormInventory();
    const hook = (job: MemberJob<"parser.HOOK_EXTRA_NOUN">) => memberText("parser.HOOK_EXTRA_NOUN", job);
    const [concrete, named] = [formOfJob(base, "parser.WORD_ENDING_CONSTRUCTIONS", "concrete"), formOfJob(base, "parser.WORD_ENDING_CONSTRUCTIONS", "named")];
    const endingMoves = spellingMoves([[concrete, named], [named, concrete]]);
    const endings = movedFormInventory(base, "parser.WORD_ENDING_CONSTRUCTIONS", endingMoves, "endings");
    assert.deepEqual([formOfJob(endings, "parser.HOOK_EXTRA_NOUN", "in"), formOfJob(endings, "parser.HOOK_EXTRA_NOUN", "inNamed")], [hook("inNamed"), hook("in")]);
    const [open, backFront] = [formOfJob(base, "form.vowelSeries", "open"), formOfJob(base, "form.vowelSeries", "backFront")];
    const both = movedFormInventory(endings, "form.vowelSeries", spellingMoves([[open, backFront], [backFront, open]]), "both");
    assert.deepEqual([formOfJob(both, "parser.HOOK_EXTRA_NOUN", "in"), formOfJob(both, "parser.HOOK_EXTRA_NOUN", "toward")], [hook("towardNamed"), hook("inNamed")]);
    const whole = movedFormInventory(base, "parser.HOOK_EXTRA_NOUN", spellingMoves([[hook("in"), hook("amid")], [hook("amid"), hook("in")]]), "whole");
    const later = movedFormInventory(whole, "parser.WORD_ENDING_CONSTRUCTIONS", endingMoves, "later");
    assert.deepEqual([formOfJob(later, "parser.HOOK_EXTRA_NOUN", "in"), formOfJob(later, "parser.HOOK_EXTRA_NOUN", "at")], [hook("amid"), hook("atNamed")]);
  });

  it("moves a reference's root with the role letter it leaves off kept", () => {
    const base = defaultFormInventory();
    const [a, b] = [formOfJob(base, "parser.LINKER_ENGLISH", "next"), formOfJob(base, "parser.LINKER_ENGLISH", "byTheWay")];
    const moved = movedFormInventory(base, "parser.LINKER_ENGLISH", spellingMoves([[a, b], [b, a]]), "traded");
    const joiner = formOfJob(base, "form.roleLetter", "joiner");
    assert.equal(formOfJob(moved, "closed.linker", "next"), joiner + b);
    assert.equal(formOfJob(moved, "parser.LINKER_ENGLISH", "byTheWay"), a);
  });

  it("moves a member that is one letter, and each member made of it, without the letter, and keeps it moved through a later move", () => {
    const base = defaultFormInventory();
    const [open, front] = [formOfJob(base, "form.vowelSeries", "open"), formOfJob(base, "form.vowelSeries", "front")];
    const [command, question] = [formOfJob(base, "closed.turn", "command"), formOfJob(base, "closed.turn", "question")];
    const moved = movedFormInventory(base, "form.vowelSeries", spellingMoves([[open, front], [front, open]]), "traded");
    assert.deepEqual([formOfJob(moved, "form.vowelSeries", "open"), formOfJob(moved, "form.letter", "openVowel"), formOfJob(moved, "parser.JOIN_SERIES", "and")], [front, formOfJob(base, "form.letter", "openVowel"), front]);
    const later = movedFormInventory(moved, "closed.turn", spellingMoves([[command, question], [question, command]]), "later");
    assert.equal(formOfJob(later, "form.vowelSeries", "open"), front);
    const letters = movedFormInventory(base, "form.letter", spellingMoves([[open, front], [front, open]]), "letters");
    assert.equal(formOfJob(letters, "form.vowelSeries", "open"), front, "an unmoved member still names its letter");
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
