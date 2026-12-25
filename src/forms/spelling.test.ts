/**
 * The two types of a word part's letters (spelling.ts): a spelling where a code is wanted, and a code where a spelling
 * is wanted, do not compile. Each `@ts-expect-error` line is the check: `tsc` fails on one that has no error under it.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { readCode, spellCode } from "./word-codes.js";
import { codeOfJob, codesByJob, defaultFormInventory, formOfJob, membersByJob, jobOfCodeIn, jobOfFormIn, movedFormInventory, defaultSpelling, heldSpelling, codeText, codesIn, jobOfText } from "./inventory.js";
import { asSpelling, spellingMoves, type Code, type Spelling } from "./spelling.js";
import { memberText } from "./set-jobs.js";
import { written } from "./test-spelling.js";
import { onEnding } from "./word-endings.js";

const SET = "overlay.joinRelation";
const base = defaultFormInventory();
const [a, b] = [formOfJob(base, SET, "include"), formOfJob(base, SET, "startWith")];
const traded = movedFormInventory(base, SET, spellingMoves([[a, b], [b, a]]), "join relations traded");

describe("a spelling and a code", () => {
  it("are read against their own inventory, and swapping them does not compile", () => {
    const spelled: Spelling = formOfJob(traded, SET, "include");
    const code: Code = codeOfJob(SET, "include");
    assert.equal(jobOfFormIn(traded, SET, spelled), "include");
    assert.equal(jobOfCodeIn(SET, code), "include");
    // @ts-expect-error a spelling is no code, and names no member past the types either
    assert.equal(jobOfCodeIn(SET, spelled), undefined);
    // @ts-expect-error a code is no spelling: the same fault the other way
    assert.equal(jobOfFormIn(traded, SET, code), undefined);
  });

  it("turn into each other only through a member's job", () => {
    const spelled = formOfJob(traded, SET, "include");
    const code: Code | undefined = readCode(SET, spelled, traded);
    assert.equal(code, codeOfJob(SET, "include"));
    assert.equal(spellCode(SET, codeOfJob(SET, "include"), traded), spelled);
    // @ts-expect-error `readCode` reads a spelling
    readCode(SET, codeOfJob(SET, "include"), traded);
    // @ts-expect-error `spellCode` writes a code
    assert.throws(() => spellCode(SET, spelled, traded));
  });

  it("start on text of no known side, never on a value already typed", () => {
    const [spelled, code] = [asSpelling(written("al")), codeOfJob("closed.discourseHook", "add")];
    // @ts-expect-error a code is not relabelled as a spelling
    asSpelling(code);
    // @ts-expect-error a plain string has no side yet
    jobOfCodeIn("closed.discourseHook", "al");
    // @ts-expect-error nor may the two be compared
    assert.ok(spelled !== code);
    assert.equal(defaultSpelling(code), spelled);
  });

  it("a code has no letters to compare, cut or pass on as text; its text is `codeText`", () => {
    const code = codeOfJob(SET, "include");
    const text: string = codeText(code);
    // @ts-expect-error a code is no literal's equal
    assert.ok(!(code === "zzz"));
    // @ts-expect-error a code has no string method
    code.startsWith;
    // @ts-expect-error a code keys a Map, never a record
    ({} as Record<string, string>)[code];
    // @ts-expect-error a code is no text
    const cut: string = code;
    assert.equal(jobOfText(SET, text), "include");
    // @ts-expect-error nor is a code's text a code again: `jobOfText` finds its job
    jobOfCodeIn(SET, codeText(code));
    // @ts-expect-error nor a spelling
    asSpelling(codeText(code));
    void cut;
  });

  it("are never the same value: no set's code is any set's spelling, and each names the set and job that spell it", () => {
    const spellings = new Set(Object.values(base.sets).flatMap((forms) => Object.values(forms).map(String)));
    for (const [set, forms] of Object.entries(base.sets)) {
      for (const [job, code] of Object.entries(codesByJob(set))) {
        assert.ok(!spellings.has(String(code)), `${set} ${job} has the code ${String(code)}, a spelling`);
        assert.equal(jobOfCodeIn(set, code), job);
        assert.equal(codeText(code), forms[job]);
      }
    }
    assert.equal(String(codeOfJob("closed.turn", "command")), "closed.turn:command");
    assert.equal(codeOfJob("parser.STAND_IN_CONSTRUCTIONS", "that"), codeOfJob("parser.JOIN_SERIES", "and"), "a member named by `same` has the named member's code");
  });

  it("key a table by one of the two", () => {
    const code = codeOfJob("parser.JOIN_SERIES", "rankMore");
    assert.ok(codesIn("parser.JOIN_SERIES").has(code));
    // @ts-expect-error a table of an inventory's spellings holds no code
    new Set(Object.values(membersByJob(traded, "parser.JOIN_SERIES"))).has(code);
    // @ts-expect-error a table of codes holds no spelling
    codesIn("parser.JOIN_SERIES").has(asSpelling("o"));
  });

  it("build a longer value of the side its lookup reads", () => {
    const held: Spelling = heldSpelling("uwe", codeOfJob("parser.WORD_ENDING_CONSTRUCTIONS", "named"), base, true);
    assert.deepEqual([held, heldSpelling("uwe", undefined, base)], [`${onEnding("uwe", "named")}${memberText("form.roleLetter", "joiner")}`, "uwe"]);
    // @ts-expect-error a held member's ending is a code
    assert.throws(() => heldSpelling("uwe", asSpelling(onEnding("", "named")), base));
  });
});
