/** The binding reader (enforce-bind-rows.ts): a row's `bind` on one binding, on rows and bindings given whole. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { BindCondition, ConstructionRow, Slot } from "../grammar/types.js";
import { ConstructionError } from "./enforce.js";
import { enforceBindRow, readBindRow } from "./enforce-bind-rows.js";
import { memberOfText } from "../forms/set-jobs.js";
import { ROLE } from "../grammar/jobs.generated.js";
import type { AnaphorBind, AnaphorKind } from "./types.js";
import { ab } from "../ageben-marks.js";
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
const tag = (raw: string, ending: string, vowels: string[]) => ({ raw, pos: raw.slice(0, 1), ending: memberOfText("parser.WORD_ENDING_CONSTRUCTIONS", ending), family: { kind: "tag", vowels } }) as never;
const zwal = tag(ab("zwal"), ab("l"), ["a"]);
const zwar = tag(ab("zwar"), ab("r"), ["a"]);
const zwuzor = { raw: ab("zwuzor"), pos: ROLE.subject, ending: "resume", family: { kind: "x", xFamily: "role", leftRoots: [], part: ROLE.subject, pointerVowel: "back" } } as never;
const zalazun = { raw: ab("zalazun"), pos: ROLE.subject, ending: "named", family: { kind: "content", roots: ["alazu"] } } as never;
const bound = (pronoun: never, kind: AnaphorKind, more: Partial<AnaphorBind> = {}): AnaphorBind => ({ pronoun, kind, ...more });

const row = (id: string, rejection: string, bind: BindCondition, slots?: Slot[]): ConstructionRow =>
  ({ id, shape: "binding", rejection, bind, ...(slots ? { slots } : {}), status: "open", note: "a test row", accept: [], reject: [] }) as ConstructionRow;

describe("enforce-bind-rows", () => {
  it("raises a row's rejection on a binding of its kind and state whose pronoun a slot picks out", () => {
    const rebind = row("tagBoundRebind", "tagBoundRebind", { kind: "tag", state: "rebind" });
    const expired = row("tagBoundExpired", "tagBoundExpired", { kind: "tag", state: "expired" });
    const unbound = row("numberResumeUnbound", "numberResumeUnbound", { kind: "number", state: "unbound" });
    const own = row("pointerOwnSlot", "pointerOwnSlot", { kind: "pointer", state: "ownSlot" });
    const pinned = row("resumeSenseName", "resumeSenseName", { kind: "content", state: "pinnedName" });
    const linkerGroup = row("reserved.pluralLinkerAgain", "pluralOnPos", { kind: "content", state: "linkerGroup" });
    const anyTopic = row("anyTopic", "tagUnbound", { kind: "topic" });
    // The slots name the pronoun: tagUnbound as its row would state it, and a slot's pointer vowel read from the binding.
    const tagUnbound = row("tagUnbound", "tagUnbound", { kind: "tag", state: "unbound" }, [{ notEndings: ["concrete"] }]);
    const unsaid = row("pointerUnbound", "pointerUnbound", { kind: "pointer", state: "unbound" }, [{ pointerVowel: ["close"] }]);
    const cases: [ConstructionRow, AnaphorBind, string | undefined][] = [
      // A bound tag assigned again raises, with or without an antecedent; a plain assignment does not.
      [rebind, bound(zwal, "tag", { boundRebind: true, antecedent: zalazun }), "tagBoundRebind"],
      [rebind, bound(zwal, "tag", { antecedent: zalazun }), undefined],
      [expired, bound(zwar, "tag", { boundExpired: true }), "tagBoundExpired"],
      [expired, bound(zwar, "tag"), undefined],
      // A binding of another kind never matches.
      [unbound, bound(zalazun, "number"), "numberResumeUnbound"],
      [unbound, bound(zalazun, "number", { antecedent: zalazun }), undefined],
      [unbound, bound(zalazun, "content"), undefined],
      [own, bound(zwuzor, "pointer", { part: ROLE.subject, pointerVowel: "back", ownSlot: true }), "pointerOwnSlot"],
      [own, bound(zwuzor, "pointer", { part: ROLE.subject, pointerVowel: "back", antecedent: zalazun }), undefined],
      // A pin that resolve marked as after a name raises; a pin with no such name is the one you both know.
      [pinned, bound(zalazun, "content", { pinnedName: true }), "resumeSenseName"],
      [pinned, bound(zalazun, "content"), undefined],
      // A linker's resume with `-x` has an antecedent, and raises on resolve's mark.
      [linkerGroup, bound(zalazun, "content", { linkerGroup: true, antecedent: zalazun }), "pluralOnPos"],
      [linkerGroup, bound(zalazun, "content", { antecedent: zalazun }), undefined],
      // A kind with no state is any binding of that kind.
      [anyTopic, bound(zalazun, "topic", { antecedent: zalazun }), "tagUnbound"],
      [tagUnbound, bound(zwar, "tag"), "tagUnbound"],
      [tagUnbound, bound(zwal, "tag"), undefined],
      [unsaid, bound(zwuzor, "pointer", { part: ROLE.subject, pointerVowel: "close" }), "pointerUnbound"],
      [unsaid, bound(zwuzor, "pointer", { part: ROLE.subject, pointerVowel: "back" }), undefined],
    ];
    assert.deepEqual(
      cases.map(([r, b]) => raised(() => readBindRow(r, b))),
      cases.map(([, , expected]) => expected),
    );
  });

  it("refuses a row with no rejection or a predicate, a slot it cannot read, and a row no grammar file holds a bind on", () => {
    const plain = row("tagUnbound", "tagUnbound", { kind: "tag" });
    const { rejection: _rejection, ...unrejected } = plain;
    assert.throws(() => readBindRow(unrejected, bound(zwar, "tag")), /no row with a bind and a rejection/);
    assert.throws(() => readBindRow({ ...plain, predicate: "enforceBindings" }, bound(zwar, "tag")), /names no predicate/);
    assert.throws(() => readBindRow({ ...plain, slots: [{ xFamily: "role" } as never] }, bound(zwar, "tag")), /cannot read slot field xFamily/);
    // `tagPronoun` keeps its predicate (a fence and host rule, not a binding), so it carries no bind.
    assert.throws(() => enforceBindRow("tagPronoun", bound(zwar, "tag")), /no row with a bind and a rejection/);
  });
});
