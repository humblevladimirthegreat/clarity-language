/**
 * The two types of a word part's letters (spelling.ts): a spelling where a code is wanted, and a code where a spelling
 * is wanted, do not compile. Each `@ts-expect-error` line is the check: `tsc` fails on one that has no error under it.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { rankSeries } from "../parse/series.js";
import { readCode, spellCode } from "../parse/word-codes.js";
import { codeOfJob, codesOf, defaultFormInventory, formOfJob, jobOfCodeIn, jobOfFormIn, movedFormInventory } from "./inventory.js";
import { asCode, asSpelling, defaultSpelling, heldSpelling, joinCodes, spellingMoves, type Code, type Spelling } from "./spelling.js";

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
    // @ts-expect-error a spelling is no code: under the trade this is the fault, the other member's job
    assert.equal(jobOfCodeIn(SET, spelled), "startWith");
    // @ts-expect-error a code is no spelling: the same fault the other way
    assert.equal(jobOfFormIn(traded, SET, code), "startWith");
  });

  it("turn into each other only through a member's job", () => {
    const spelled = formOfJob(traded, SET, "include");
    const code: Code | undefined = readCode(SET, spelled, traded);
    assert.equal(code, codeOfJob(SET, "include"));
    assert.equal(spellCode(SET, codeOfJob(SET, "include"), traded), spelled);
    // @ts-expect-error `readCode` reads a spelling
    readCode(SET, codeOfJob(SET, "include"), traded);
    // @ts-expect-error `spellCode` writes a code
    spellCode(SET, spelled, traded);
  });

  it("start on text of no known side, never on a value already typed", () => {
    const [spelled, code] = [asSpelling("al"), asCode("al")];
    // @ts-expect-error a spelling is not relabelled as a code
    asCode(spelled);
    // @ts-expect-error a code is not relabelled as a spelling
    asSpelling(code);
    // @ts-expect-error a plain string has no side yet
    jobOfCodeIn("closed.discourseHook", "al");
    // @ts-expect-error nor may the two be compared
    assert.ok(spelled === code);
    assert.equal(defaultSpelling(code), spelled);
  });

  it("key a table by one of the two", () => {
    const code = codeOfJob("parser.JOIN_SERIES", "rank/more");
    assert.ok(codesOf(rankSeries).has(code));
    // @ts-expect-error a table of an inventory's spellings holds no code
    rankSeries(traded).has(code);
    // @ts-expect-error a table of codes holds no spelling
    codesOf(rankSeries).has(asSpelling("o"));
  });

  it("build a longer value of the side its lookup reads", () => {
    const joined: Code = joinCodes(asCode("a"), asCode("n"));
    const held: Spelling = heldSpelling("uwe", asCode("n"), true);
    assert.deepEqual([joined, held, heldSpelling("uwe", undefined)], ["an", "uwenx", "uwe"]);
    // @ts-expect-error a held member's ending is a code
    heldSpelling("uwe", asSpelling("n"));
  });
});
