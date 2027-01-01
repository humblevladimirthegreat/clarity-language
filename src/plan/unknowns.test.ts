/**
 * Plans where something isn't known (docs/meta/plan-planner.md#unknown), on small descriptions of their own: what finds
 * out, what is tried and what is asked, and that none of them rests on what nobody can tell.
 */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { warmSolver } from "../interpret/solve-warm.js";
import { ann, bell, ben, BIG, door, fact, findForked, HANDS, HELD, HERE, HOLDS, IF, KNOWS, me, namesOf, ONE_HOLDER, ONLY, OPEN, open, partText, PERSON, RED, spelled, table, TELLING, told, wanted, wantedText } from "./test-tools.js";
import { emptyCopy, learned, revise, truthOf } from "./trial-copy.js";
import type { Found } from "./unknowns.js";
import { ab } from "../ageben-marks.js";

before(warmSolver);

/** Each part of the plan, how it deals with what isn't known, and whether it reaches the goal however that is. */
const forkedOf = (found: Found): [string[], string, boolean] => {
  assert.ok(found.kind === "forked", found.kind);
  return [found.forked.parts.map(partText), found.forked.open.map((o) => o.how).join(" "), found.forked.full];
};
const BELL = fact("z-tag.A | g-red", bell);
/** A picks up what is big, which *carry* can't. */
const HAUL = [
  "haul.call: th-NOTIONAL-rehearse | z-tag.A | d-tag.O | v-monkey",
  `haul.needs-size: z-tag.A | d-tag.O | v-monkey | ${ONLY} | z-←tag.O | g-big`,
  `haul.gives: z-tag.A | d-tag.O | v-hold | ${IF} | z-←tag.A | d-←tag.O | v-monkey`,
];
const OPENS = ["open.call: th-NOTIONAL-rehearse | z-tag.A | d-tag.O | v-open", `open.needs-shut: z-tag.A | d-tag.O | v-open | ${ONLY} | z-←tag.O | [g-openness | g-not]`, `open.gives: ${OPEN} | ${IF} | z-tag.A | d-←tag.O | v-open`];
/** A thing is painted only while it is open. */
const PAINTS = ["paint.call: th-NOTIONAL-rehearse | z-tag.A | d-tag.O | v-burn", `paint.needs-open: z-tag.A | d-tag.O | v-burn | ${ONLY} | z-←tag.O | g-openness`, `paint.gives: ${RED} | ${IF} | z-tag.A | d-←tag.O | v-burn`];
/** A comes to know of O from E, who has to know of it. */
const SAYS = ["say.call: th-NOTIONAL-rehearse | z-tag.A | d-tag.O | v-tell | b-tag.E", `say.needs: z-tag.A | d-tag.O | v-tell | b-tag.E | ${ONLY} | z-←tag.E | d-←tag.O | v-knowledge`, `say.gives: z-tag.A | d-tag.O | v-knowledge | ${IF} | z-←tag.A | d-←tag.O | v-tell | b-tag.E`];
/** A picks up only what nobody holds. */
const FREE = ["carry.call: th-NOTIONAL-rehearse | z-tag.A | d-tag.O | v-carry", `carry.needs-free: z-tag.A | d-tag.O | v-carry | ${ONLY} | d-←tag.O | [v-hold | v-not]`, `carry.gives: z-tag.A | d-tag.O | v-hold | ${IF} | z-←tag.A | d-←tag.O | v-carry`];
const SOMEBODY = `held.rule-someone: ${HELD} | ${IF} | z-tag.A | d-←tag.O | v-hold`;
const maybeBig = [...HERE, BELL, open(BIG, bell)];
const mine = [wanted(HOLDS, [me, bell])];
const bens = [wanted(HOLDS, [ben, bell])];

describe("a plan where something isn't known", () => {
  it("finds out first where a query can tell, and takes each way under its condition", async () => {
    assert.deepEqual(forkedOf(await findForked([...HANDS, ...HAUL, ONE_HOLDER], maybeBig, bens, { tells: { [BIG]: "now" } })), [["not big bell: carry(me, bell)", "big bell: haul(me, bell)", "give(me, bell, ben)"], "looks", true]);
    // Where it is big there is no way, and then no step is taken.
    assert.deepEqual(forkedOf(await findForked([...HANDS, ONE_HOLDER], maybeBig, bens, { tells: { [BIG]: "now" } })), [["not big bell: carry(me, bell), give(me, bell, ben)"], "looks", false]);
  });

  it("does nothing under a condition that the goal is so already", async () => {
    assert.deepEqual(forkedOf(await findForked(OPENS, [...HERE, open(OPEN, door)], [wanted(OPEN, [door])], { tells: { [OPEN]: "now" } })), [["not open door: open(me, door)"], "looks", true]);
  });

  it("says what both ways end in once, with no condition", async () => {
    assert.deepEqual(forkedOf(await findForked([...OPENS, ...PAINTS], [...HERE, open(OPEN, door)], [wanted(RED, [door])], { tells: { [OPEN]: "now" } })), [["not open door: open(me, door)", "paint(me, door)"], "looks", true]);
  });

  it("looks later where the query could not tell yet, and never without a step before it", async () => {
    const maybePerson = [fact(PERSON, me), fact(BIG, table), BELL, open(PERSON, ben)];
    assert.deepEqual(forkedOf(await findForked([...HANDS, ONE_HOLDER], maybePerson, bens, { tells: { [PERSON]: "later" } })), [["carry(me, bell)", "person ben: give(me, bell, ben)"], "looks", false]);
    assert.deepEqual(forkedOf(await findForked([...HANDS, ONE_HOLDER], maybePerson, bens, { tells: { [PERSON]: "now" } })), [["person ben: carry(me, bell), give(me, bell, ben)"], "looks", false]);
    const found = await findForked([...HANDS, ONE_HOLDER], maybeBig, mine, { tells: { [BIG]: "later" } });
    assert.ok(found.kind === "untold");
    assert.deepEqual(namesOf(found.unmet), ["carry.needs-size"]);
  });

  it("gives a step a need of its own for a condition where a step before it has ended the first one", async () => {
    // Whoever carries the bell holds it, and then it isn't so any more that nobody does.
    const give = ["give.call: th-NOTIONAL-rehearse | z-tag.A | d-tag.O | v-give | b-tag.E", `give.needs: z-tag.A | d-tag.O | v-give | b-tag.E | ${ONLY} | z-←tag.A | d-←tag.O | v-hold`, `give.gives: ${KNOWS} | ${IF} | z-tag.A | d-←tag.O | v-give | b-←tag.E`];
    const tools = [...FREE, ...give, SOMEBODY];
    const facts = [...HERE, BELL, open(HELD, bell)];
    const goal = [wanted(KNOWS, [ben, bell])];
    assert.deepEqual(forkedOf(await findForked(tools, facts, goal, { tells: { [HELD]: "now", [HOLDS]: "now" } })), [["not held bell: carry(me, bell)", "holds me bell: give(me, bell, ben)"], "looks", false]);
    assert.equal((await findForked(tools, facts, goal, { tells: { [HELD]: "now" } })).kind, "untold", "no query tells who holds it");
  });

  it("names what isn't known behind the needs, where no plan deals with it", async () => {
    const found = await findForked([...HANDS, ONE_HOLDER], maybeBig, bens);
    assert.ok(found.kind === "untold");
    assert.deepEqual(found.behind.map(wantedText), ["not big bell"]);
  });

  it("asks for each of two conditions before each step", async () => {
    const both = [fact(PERSON, me), BELL, open(BIG, bell), open(PERSON, ben)];
    assert.deepEqual(forkedOf(await findForked([...HANDS, ONE_HOLDER], both, bens, { tells: { [BIG]: "now", [PERSON]: "now" } })), [["not big bell and person ben: carry(me, bell), give(me, bell, ben)"], "looks looks", false]);
  });

  it("takes a plan that works either way with no condition, and looks first where it doesn't", async () => {
    const either = (second: string): string[] => ["paint.call: th-NOTIONAL-rehearse | z-tag.A | d-tag.O | v-burn", `paint.gives: ${RED} | ${IF} | z-tag.A | d-←tag.O | v-burn | [th-if | bl-that-clause] | z-←tag.O | g-big`, ...second.split("\n").filter(Boolean)];
    const other = `paint.gives-small: ${RED} | ${IF} | z-tag.A | d-←tag.O | v-burn | [th-if | bl-that-clause] | z-←tag.O | [g-big | g-not]`;
    const facts = [fact(PERSON, me), open(BIG, door)];
    const goal = [wanted(RED, [door])];
    assert.deepEqual(forkedOf(await findForked(either(other), facts, goal, { tells: { [BIG]: "now" } })), [["paint(me, door)"], "anyway", true]);
    assert.deepEqual(forkedOf(await findForked(either(""), facts, goal, { tells: { [BIG]: "now" } })), [["big door: paint(me, door)"], "looks", false]);
    assert.equal((await findForked(either(""), facts, goal)).kind, "untold");
  });

  it(ab("tries a step only where its binding says that a refusal does no harm and there is another way", "harm"), async () => {
    const tools = [...HANDS, ...HAUL, ONE_HOLDER];
    assert.deepEqual(forkedOf(await findForked(tools, maybeBig, mine, { tries: ["carry"] })), [["try carry(me, bell) or else haul(me, bell)"], "tries", true]);
    // What both ways end in is said once.
    assert.deepEqual(forkedOf(await findForked(tools, maybeBig, bens, { tries: ["carry", "haul"] })), [["try carry(me, bell) or else haul(me, bell), give(me, bell, ben)"], "tries", true]);
    assert.deepEqual(forkedOf(await findForked([...OPENS, ...PAINTS], [...HERE, open(OPEN, door)], [wanted(RED, [door])], { tries: ["open"] })), [["try open(me, door), paint(me, door) or else paint(me, door)"], "tries", true]);
    for (const [lines, tries] of [[tools, []], [tools, ["give"]], [[...HANDS, ONE_HOLDER], ["carry"]]] as const) {
      const found = await findForked(lines, maybeBig, mine, { tries });
      assert.ok(found.kind === "untold");
      assert.deepEqual(namesOf(found.unmet).slice(0, 1), ["carry.needs-size"]);
    }
  });

  it("asks the person who it is so of, and uses the answer, where the plan works with every one it may be", async () => {
    const mineToKnow = [wanted(KNOWS, [me, bell])];
    assert.deepEqual(forkedOf(await findForked(SAYS, [...HERE, BELL, open(KNOWS, ben, bell)], mineToKnow)), [["who? knows answer bell of ben", "say(me, bell, answer)"], "asks", false]);
    // The table may know of it too, and nothing can be said to a table. Ben may know of the table, and then what he knows is no help.
    const strict = [...SAYS, `say.needs-person: z-tag.A | d-tag.O | v-tell | b-tag.E | ${ONLY} | z-←tag.E | g-person`];
    const found = await findForked(strict, [...HERE, BELL, open(KNOWS, ben, bell), open(KNOWS, table, bell), open(KNOWS, ben, table)], mineToKnow);
    assert.ok(found.kind === "untold");
    // A look comes before a question.
    assert.deepEqual(forkedOf(await findForked(SAYS, [...HERE, BELL, open(KNOWS, ben, bell)], mineToKnow, { tells: { [KNOWS]: "now" } })), [["knows ben bell: say(me, bell, ben)"], "looks", false]);
  });

  it("keeps a standing instruction however it turns out, with its act under a condition only where one way alone asks for it", async () => {
    const TELL = ab("hwuvol zezuyon vezuyol bahelan");
    const facts = [...maybeBig, fact(PERSON, ann)];
    const lines = [...HANDS, ...HAUL, ONE_HOLDER, ...TELLING];
    const under = async (when: string, goal: typeof mine, how: Parameters<typeof findForked>[3], tools: readonly string[] = lines): Promise<string[]> => forkedOf(await findForked(tools, facts, goal, { ...how, keeps: [`${TELL} ${when}.`] }))[0];
    const [HAULS, PAINT] = ["v-monkey", "v-burn"].map((verb) => spelled(`z-tag.A | d-tag.O | ${verb}`).replace(/^\S+ \S+ |\.$/g, ""));
    const looks = { tells: { [BIG]: "now" } } as const;
    assert.deepEqual(await under(ab("thohem blarl zezuyon dar vewal"), bens, looks), ["not big bell: carry(me, bell)", "big bell: haul(me, bell)", "give(me, bell, ben), tell(me, ann)"]);
    assert.deepEqual(await under(ab(`thohem blarl zezuyon dar ${HAULS}`), bens, looks), ["not big bell: carry(me, bell), give(me, bell, ben)", "big bell: haul(me, bell), give(me, bell, ben), tell(me, ann)"]);
    assert.deepEqual(await under(ab(`habam blarl zezuyon dar ${HAULS}`), bens, looks), ["not big bell: carry(me, bell)", "big bell: tell(me, ann), haul(me, bell)", "give(me, bell, ben)"]);
    // Where it tries, the act stands in the way that asks for it, or before both.
    assert.deepEqual(await under(ab("thohem blarl zezuyon dar velobal"), mine, { tries: ["carry"] }), ["try carry(me, bell), tell(me, ann) or else haul(me, bell)"]);
    assert.deepEqual(await under(ab("habam blarl zezuyon var"), mine, { tries: ["carry"] }), ["tell(me, ann)", "try carry(me, bell) or else haul(me, bell)"]);
    const either = ["g-big", "[g-big | g-not]"].map((size, i) => `paint.gives-${i ? "small" : "big"}: ${RED} | ${IF} | z-tag.A | d-←tag.O | v-burn | [th-if | bl-that-clause] | z-←tag.O | ${size}`);
    const paints = await findForked(["paint.call: th-NOTIONAL-rehearse | z-tag.A | d-tag.O | v-burn", ...either, ...TELLING], [fact(PERSON, me), fact(PERSON, ann), open(BIG, door)], [wanted(RED, [door])], { keeps: [ab(`${TELL} thohem blarl zezuyon dar ${PAINT}.`)] });
    assert.deepEqual(forkedOf(paints), [["paint(me, door), tell(me, ann)"], "anyway", true]);
  });

  it("takes back a doubt that a rule spread once its cause is known, and none that the facts have on their own", async () => {
    const facts = [...HERE, BELL, open(HOLDS, ben, bell)];
    const tools = [...FREE, ONE_HOLDER, SOMEBODY];
    assert.deepEqual(forkedOf(await findForked(tools, facts, mine, { tells: { [HOLDS]: "now" } })), [["not holds ben bell: carry(me, bell)"], "looks", false]);
    assert.equal((await findForked(tools, [...facts, open(HELD, bell)], mine, { tells: { [HOLDS]: "now" } })).kind, "untold");
  });

  it("leaves a doubt open for good once its cause has changed", () => {
    const { rules } = told([...HANDS, ONE_HOLDER]);
    const [bens, no] = [open(HOLDS, ben, bell), { ...fact(HOLDS, ben, bell), so: "no" as const }];
    const { says } = bens;
    const unsure = revise(revise(emptyCopy(true), [fact(HOLDS, me, bell)], rules).copy, [bens], rules).copy;
    const mine = [unsure, learned(unsure, [no], rules).copy, learned(unsure, [fact(HOLDS, ben, bell)], rules).copy, revise(unsure, [no], rules).copy].map((copy) => truthOf(copy, says, [me, bell]));
    assert.deepEqual(mine, ["unknown", "yes", "no", "unknown"]);
  });

  it("tells what isn't known from a goal that takes too many calls, or that nothing brings about", async () => {
    const tools = [...HANDS, ONE_HOLDER];
    const [untold, short, never] = await Promise.all([findForked(tools, maybeBig, bens), findForked(tools, [...HERE, BELL], bens, { limit: 1 }), findForked(tools, maybeBig, [wanted(BIG, [me])])]);
    assert.deepEqual([untold.kind, short.kind, short.kind === "none" && short.within, never.kind, never.kind === "none" && never.within], ["untold", "none", 1, "none", undefined]);
  });
});
