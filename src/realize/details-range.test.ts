/** The range and in-clause hook detail entry (details-range.ts): the hook and its phrase, after its part. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { defaultFormInventory, formOfJob, movedFormInventory } from "../forms/inventory.js";
import { endingOfCode } from "../parse/ending-jobs.js";
import type { MeaningDetail, MeaningTerm } from "./meaning.js";
import type { DetailContext, PlacedDetails } from "./details.js";

const HOSTED = { kind: "thing", stem: [], named: false, values: {}, details: [] } as MeaningTerm;
const out = (): PlacedDetails => ({ lead: [], before: [], after: [], attached: new Map(), hinges: [], named: new Set() });
const context = (): DetailContext => ({
  phrase: (_term, part) => frontLeaf(part, "x"),
  degree: () => "w-very",
  endingOf: () => undefined,
  landmark: () => "bl-x",
  adverb: (detail) => `h-${detail.values["gloss"] ?? "?"}`,
  extraNouns: [],
  inventory: defaultFormInventory(),
});
const detail = (kind: string, key: string, values: Record<string, string> = {}, hosted?: MeaningTerm): MeaningDetail => ({ kind, key, values, hosted });
import { rangeDetail } from "./details-range.js";
import { ROLE } from "../parse/role-jobs.js";
import { frontLeaf } from "../parse/leaf-front.js";
import { spellingMoves, asCode } from "../forms/spelling.js";

describe("rangeDetail", () => {
  it("attaches a span hook and its phrase after the part", () => {
    const placed = out();
    assert.equal(rangeDetail(detail("range", "hookJob:span", { series: "oe", ending: "concrete", part: "subject" }, HOSTED), placed, context()), true);
    assert.deepEqual(placed.attached.get(ROLE.subject), ["through", "z-x"]);
  });
  it("writes a span hook with no second end right before the predicate, with the adverbs before the verb", () => {
    const placed = out();
    assert.equal(rangeDetail(detail("range", "hookJob:span", { series: "ao", ending: "concrete" }), placed, context()), true);
    assert.deepEqual([placed.before, [...placed.attached]], [["taking-turns"], []]);
  });
  it("names the whole verbless clause from its titled part for a span hook on -n with no second end", () => {
    // `zazozon gadamul aon guzemel` (hooks.md#rather): `NAME[[z-Azozon | g-tired] | taking-turns | g-sleepy]`.
    const placed = out();
    assert.equal(rangeDetail(detail("range", "hookJob:span", { series: "ao", ending: "named", titleLeft: "subject" }), placed, context()), true);
    assert.deepEqual([placed.before, placed.clauseName, [...placed.named]], [["taking-turns"], ROLE.subject, []]);
    assert.throws(() => rangeDetail(detail("range", "hookJob:span", { series: "ao", ending: "named" }), out(), context()), /no titled part/);
  });
  it("makes the phrase a name for a same-role hook on -n", () => {
    const placed = out();
    assert.equal(rangeDetail(detail("hook", "hookJob:clause", { series: "a", ending: "named", part: "object" }, HOSTED), placed, context()), true);
    assert.deepEqual([[...placed.attached], [...placed.named]], [[[ROLE.object, ["including", "d-x"]]], [ROLE.object]]);
  });
  it("makes the range a name for a range hook on -n", () => {
    const placed = out();
    assert.equal(rangeDetail(detail("range", "hookJob:span", { series: "oe", ending: "named", part: "subject" }, HOSTED), placed, context()), true);
    assert.deepEqual([[...placed.attached], [...placed.named]], [[[ROLE.subject, ["through", "z-x"]]], [ROLE.subject]]);
  });
  it("names an in-clause hook by its job in the context's inventory, under a traded inventory too", () => {
    const base = defaultFormInventory();
    const [including, except] = [formOfJob(base, "parser.HOOK_IN_CLAUSE", "including"), formOfJob(base, "parser.HOOK_IN_CLAUSE", "except")];
    const traded = movedFormInventory(base, "parser.HOOK_IN_CLAUSE", spellingMoves([[including, except], [except, including]]), "including and except traded");
    const hook = detail("hook", "hookJob:clause", { series: except.slice(0, -1), ending: endingOfCode(asCode(except.slice(-1))), part: "subject" }, HOSTED);
    const [plain, moved] = [out(), out()];
    assert.equal(rangeDetail(hook, plain, context()), true);
    assert.equal(rangeDetail(hook, moved, { ...context(), inventory: traded }), true);
    // The detail holds the hook's code, which names its job in every inventory: the trade moves the hook it names too.
    assert.deepEqual([plain.attached.get(ROLE.subject), moved.attached.get(ROLE.subject)], [["except", "z-x"], ["except", "z-x"]]);
  });
  it("has no rule for another range key", () => {
    assert.equal(rangeDetail(detail("range", "reading:fromTo"), out(), context()), false);
  });
});
