/** The binding reader (enforce-bind-rows.ts): a row's `bind` on one binding, on rows and bindings given whole. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { BindCondition, ConstructionRow, Slot } from "../grammar/types.js";
import { ConstructionError } from "./enforce.js";
import { bindMatches, enforceBindRow, readBindRow } from "./enforce-bind-rows.js";
import type { AnaphorBind, AnaphorKind } from "./types.js";

const raised = (run: () => void): string | undefined => {
  try {
    run();
    return undefined;
  } catch (error) {
    if (!(error instanceof ConstructionError)) throw error;
    return error.rejection;
  }
};

/** A word as resolve hands it over: a tag, a pointer, a resume. */
const tag = (raw: string, ending: string, vowels: string[]) => ({ raw, pos: raw.slice(0, 1), ending, family: { kind: "tag", vowels } }) as never;
const zwal = tag("zwal", "l", ["a"]);
const zwar = tag("zwar", "r", ["a"]);
const zwan = tag("zwan", "n", ["a"]);
const zwaon = tag("zwaon", "n", ["a", "o"]);
const zwuzor = { raw: "zwuzor", pos: "z", ending: "r", family: { kind: "x", xFamily: "role", leftRoots: [], part: "z", pointerVowel: "o" } } as never;
const zalazun = { raw: "zalazun", pos: "z", ending: "n", family: { kind: "content", roots: ["alazu"] } } as never;
const bound = (pronoun: never, kind: AnaphorKind, more: Partial<AnaphorBind> = {}): AnaphorBind => ({ pronoun, kind, ...more });

const row = (id: string, rejection: string, bind: BindCondition, slots?: Slot[]): ConstructionRow =>
  ({ id, shape: "reach", rejection, bind, ...(slots ? { slots } : {}), status: "open", note: "a test row", accept: [], reject: [] }) as ConstructionRow;

describe("enforce-bind-rows: a binding's kind and state", () => {
  it("rebind: a bound tag assigned again raises, with or without an antecedent; a plain assignment does not", () => {
    const rebind = row("tagBoundRebind", "tagBoundRebind", { kind: "tag", state: "rebind" });
    assert.equal(raised(() => readBindRow(rebind, bound(zwal, "tag", { boundRebind: true, antecedent: zalazun }))), "tagBoundRebind");
    assert.equal(raised(() => readBindRow(rebind, bound(zwal, "tag", { antecedent: zalazun }))), undefined);
  });

  it("expired, nameHeld and pairMixed read resolve's marks on a tag", () => {
    const expired = row("tagBoundExpired", "tagBoundExpired", { kind: "tag", state: "expired" });
    assert.equal(raised(() => readBindRow(expired, bound(zwar, "tag", { boundExpired: true }))), "tagBoundExpired");
    assert.equal(raised(() => readBindRow(expired, bound(zwar, "tag"))), undefined);
    const held = row("tagNameHeld", "tagNameHeld", { kind: "tag", state: "nameHeld" });
    assert.equal(raised(() => readBindRow(held, bound(zwan, "tag", { placeholderHeld: true }))), "tagNameHeld");
    assert.equal(raised(() => readBindRow(held, bound(zwan, "tag", { pairMixed: true }))), undefined);
    const mixed = row("tagPairMixed", "tagPairMixed", { kind: "tag", state: "pairMixed" });
    assert.equal(raised(() => readBindRow(mixed, bound(zwaon, "tag", { pairMixed: true }))), "tagPairMixed");
    assert.equal(raised(() => readBindRow(mixed, bound(zwaon, "tag", { placeholderHeld: true }))), undefined);
  });

  it("unbound: no antecedent raises, one does not; a binding of another kind never matches", () => {
    const unbound = row("numberResumeUnbound", "numberResumeUnbound", { kind: "number", state: "unbound" });
    assert.equal(raised(() => readBindRow(unbound, bound(zalazun, "number"))), "numberResumeUnbound");
    assert.equal(raised(() => readBindRow(unbound, bound(zalazun, "number", { antecedent: zalazun }))), undefined);
    assert.equal(raised(() => readBindRow(unbound, bound(zalazun, "content"))), undefined);
  });

  it("ownSlot: a self pointer on its own slot raises, one that names another does not", () => {
    const own = row("pointerOwnSlot", "pointerOwnSlot", { kind: "pointer", state: "ownSlot" });
    assert.equal(raised(() => readBindRow(own, bound(zwuzor, "pointer", { part: "z", pointerVowel: "o", ownSlot: true }))), "pointerOwnSlot");
    assert.equal(raised(() => readBindRow(own, bound(zwuzor, "pointer", { part: "z", pointerVowel: "o", antecedent: zalazun }))), undefined);
  });

  it("a kind with no state is any binding of that kind", () => {
    assert.equal(bindMatches({ kind: "topic" }, bound(zalazun, "topic", { antecedent: zalazun })), true);
    assert.equal(bindMatches({ kind: "topic" }, bound(zalazun, "content")), false);
  });
});

describe("enforce-bind-rows: the slots name the pronoun", () => {
  it("tagUnbound as its row would state it: an unbound tag that is no -l assignment raises, an -l does not", () => {
    const unbound = row("tagUnbound", "tagUnbound", { kind: "tag", state: "unbound" }, [{ notEndings: ["l"] }]);
    assert.equal(raised(() => readBindRow(unbound, bound(zwar, "tag"))), "tagUnbound");
    assert.equal(raised(() => readBindRow(unbound, bound(zwal, "tag"))), undefined);
  });

  it("reads a slot's pointer vowel from the binding", () => {
    const unsaid = row("pointerUnbound", "pointerUnbound", { kind: "pointer", state: "unbound" }, [{ pointerVowel: ["u"] }]);
    assert.equal(raised(() => readBindRow(unsaid, bound(zwuzor, "pointer", { part: "z", pointerVowel: "u" }))), "pointerUnbound");
    assert.equal(raised(() => readBindRow(unsaid, bound(zwuzor, "pointer", { part: "z", pointerVowel: "o" }))), undefined);
  });
});

describe("enforce-bind-rows: rows the reader refuses", () => {
  it("refuses a row with no bind, no rejection, or a predicate, and a row no grammar file holds a bind on", () => {
    const plain = row("tagUnbound", "tagUnbound", { kind: "tag" });
    const { bind: _bind, ...unbound } = plain;
    const { rejection: _rejection, ...unrejected } = plain;
    assert.throws(() => readBindRow(unbound, bound(zwar, "tag")), /no row with a bind and a rejection/);
    assert.throws(() => readBindRow(unrejected, bound(zwar, "tag")), /no row with a bind and a rejection/);
    assert.throws(() => readBindRow({ ...plain, predicate: "enforceBindings" }, bound(zwar, "tag")), /names no predicate/);
    assert.throws(() => readBindRow({ ...plain, slots: [{ xFamily: "role" } as never] }, bound(zwar, "tag")), /cannot read slot field xFamily/);
    // `tagPronoun` keeps its predicate (a fence and host rule, not a binding), so it carries no bind.
    assert.throws(() => enforceBindRow("tagPronoun", bound(zwar, "tag")), /no row with a bind and a rejection/);
  });
});
