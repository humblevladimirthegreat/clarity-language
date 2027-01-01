/** Plans that keep the standing instructions (docs/meta/plan-planner.md#standing), on small descriptions of tools. */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import type { Value } from "../generic-ui/values.js";
import { warmSolver } from "../interpret/solve-warm.js";
import { heededIn } from "./heeding.js";
import { orderOf, type Ordered } from "./order.js";
import { search, searching, stepText, type Held, type SearchAsking, type Searched } from "./search.js";
import type { Wanted } from "./relevance.js";
import { ann, ASLEEP, bell, ben, BIG, door, fact, find, HANDS, HOLDS, IF, heldTo, me, ONE_HOLDER, ONLY, OPEN, opener, PERSON, plansOf, RED, SLEEPING, table, tables, TELLING, thing, told, wanted } from "./test-tools.js";
import { emptyCopy, revise, type Fact } from "./trial-copy.js";
import { ab } from "../ageben-marks.js";

before(warmSolver);

const PEOPLE = [me, ben, ann].map((v) => fact(PERSON, v));
const TOOLS = [...HANDS, ONE_HOLDER, ...opener("open"), ...TELLING, ...SLEEPING];
/** Another way to have somebody hold a thing. */
const SENDS = ["send.call: th-NOTIONAL-rehearse | z-tag.A | d-tag.O | v-post-box | b-tag.E", `send.gives: z-tag.E | d-tag.O | v-hold | ${IF} | z-tag.A | d-←tag.O | v-post-box | b-←tag.E`];
const TELL = ab("hwuvol zezuyon vezuyol bahelan");
const [GIVE_IT, HAVE_IT] = [[wanted(HOLDS, [ben, bell])], [wanted(HOLDS, [me, bell])]];

type With = { facts?: readonly Fact[]; more?: readonly string[]; people?: readonly Value[] } & Pick<Partial<SearchAsking>, "banned" | "limit">;
async function kept(texts: readonly string[], goal: readonly Wanted[], { facts = [], more = [], people, ...rest }: With = {}): Promise<{ found: Searched; asking: Pick<SearchAsking, "copy" | "goal" | "rules" | "asking"> }> {
  const lines = [...TOOLS, ...more];
  const rules = await heldTo(texts, told(lines).rules);
  const at = people ? [...facts, ...people.map((v) => fact(PERSON, v))] : [...PEOPLE, ...facts];
  return { found: await find(lines, at, goal, { rules, ...rest }), asking: { copy: revise(emptyCopy(true), at, rules).copy, goal, rules, asking: { tables } } };
}
/** The kind of each answer as the limit goes up, each held to a new search with that limit, and the last one as a whole. */
async function goingOn(texts: readonly string[], goal: readonly Wanted[], { more = [], ...rest }: With = {}, most = 5): Promise<string[]> {
  const own = told([...TOOLS, ...more]);
  const rules = await heldTo(texts, own.rules);
  const asking: SearchAsking = { ...own, rules, copy: revise(emptyCopy(true), PEOPLE, rules).copy, goal, doer: () => me, asking: { tables }, ...rest };
  const upTo = searching(asking);
  const kinds: string[] = [];
  for (let limit = 0; limit <= most; limit++) {
    const [now, anew] = [await upTo(limit), await search({ ...asking, limit })];
    assert.equal(now.kind, anew.kind === "held" || anew.kind === "banned" ? "barred" : anew.kind);
    if (now.kind === "none") assert.equal(now.within, "within" in anew ? anew.within : undefined);
    if (limit === most) assert.deepEqual(await now.whole(), anew);
    kinds.push(anew.kind);
  }
  // Once it was asked for the whole, or for less than it went to, it answers as a new search does too.
  for (const limit of [2, most + 1]) assert.deepEqual(await (await upTo(limit)).whole(), await search({ ...asking, limit }));
  return kinds;
}
const shape = (one: Ordered): string => (one.kind === "step" ? stepText(one.step) : `${one.kind}[${one.members.map(shape).join("; ")}]`);
/** Each plan, and for the first one its order and the acts that it has for an instruction. */
async function planned(...of: Parameters<typeof kept>): Promise<{ plans: string[]; order: string; acts: string[]; spared: string[] }> {
  const { found, asking } = await kept(...of);
  const plans = plansOf(found);
  const [plan] = found.kind === "plans" ? found.plans : [];
  const { acts, spared } = await heededIn(asking.copy, plan!.map((step, at) => ({ at, step })), asking);
  return { plans, order: shape(await orderOf(plan!, asking)), acts: acts.map((a) => `${stepText(plan![a.act]!)} for ${stepText(plan![a.with]!)}, by ${a.time.of}${a.time.so === "yes" ? "" : " maybe"}`), spared: spared.map((s) => `${s.of} by ${stepText(plan![s.act]!)}`) };
}
async function heldBy(...of: Parameters<typeof kept>): Promise<string[]> {
  const { found } = await kept(...of);
  assert.ok(found.kind === "held", found.kind);
  const why = ({ bars, or, ends }: Held): string => (bars ? "barred" : or ? ab(`or ${stepText(or)}`) : !ends ? "no room" : [...ends.bans.map((b) => b.ban), ...ends.unmet.map((u) => u.for?.need.label ?? "a fact")].join(", ") || "no tool");
  return [...found.by.map((h) => `${h.of} at ${stepText(h.step)}: ${why(h)}`), ...found.bans.map((b) => b.ban), ...(found.within === undefined ? [] : [`within ${found.within}`])];
}
const bans = (...names: string[]): With => ({ banned: ({ tool }) => (names.includes(tool.name) ? `never ${tool.name}` : undefined) });

describe("a search that goes on to a higher limit", () => {
  it("answers each limit as a new search does", async () => {
    const GIVES = ab(`${TELL} thohem blarl zezuyon dar vewal.`);
    assert.deepEqual(await goingOn([GIVES], GIVE_IT), ["none", "none", "held", "plans", "plans", "plans"]);
    assert.deepEqual(await goingOn([GIVES], GIVE_IT, bans("tell")), ["none", "none", "held", "held", "held", "held"]);
    assert.deepEqual(await goingOn([], GIVE_IT, bans("give")), ["none", "none", "banned", "banned", "banned", "banned"]);
    assert.deepEqual(await goingOn([], GIVE_IT, { more: SENDS, ...bans("carry") }), ["none", "plans", "plans", "plans", "plans", "plans"]);
    assert.deepEqual(await goingOn([], [wanted(RED, [bell])]), Array(6).fill("none"));
  });
});

describe("a plan with a standing instruction", () => {
  it("has the act that it asks for after the step at which it comes true, and none where it doesn't", async () => {
    const GIVES = ab(`${TELL} thohem blarl zezuyon dar vewal.`);
    assert.deepEqual(await planned([GIVES], GIVE_IT), {
      plans: ["carry(me, bell), give(me, bell, ben), tell(me, ann)"],
      order: "order[carry(me, bell); give(me, bell, ben); tell(me, ann)]",
      acts: ["tell(me, ann) for give(me, bell, ben), by 0"],
      spared: [],
    });
    assert.deepEqual((await planned([GIVES], HAVE_IT)).plans, ["carry(me, bell)"]);
    // What the act brings about, whoever does it and by whatever tool.
    assert.deepEqual((await planned([ab(`${TELL} thohem blarl zalazun dar vohurol.`)], GIVE_IT)).acts, ["tell(me, ann) for give(me, bell, ben), by 0"]);
    // Each time has an act of its own.
    const both = await planned([GIVES], [...GIVE_IT, wanted(HOLDS, [ben, table])], { facts: [fact(HOLDS, me, bell), fact(HOLDS, me, table)] });
    assert.deepEqual(both.acts, ["tell(me, ann) for give(me, bell, ben), by 0", "tell(me, ann) for give(me, table, ben), by 0"]);
  });

  it("has it before the step where the instruction says so, with all that the act needs", async () => {
    const FIRST = ab(`${TELL} habam blarl zezuyon dar vewal.`);
    const has = [fact(HOLDS, me, bell)];
    assert.deepEqual(await planned([FIRST], GIVE_IT, { facts: has }), { plans: ["tell(me, ann), give(me, bell, ben)"], order: "order[tell(me, ann); give(me, bell, ben)]", acts: ["tell(me, ann) for give(me, bell, ben), by 0"], spared: [] });
    // Whoever sleeps talks.
    const more = [`tell.needs: z-tag.A | v-tell | b-tag.E | ${ONLY} | z-←tag.A | g-sleep`];
    assert.deepEqual((await planned([FIRST], GIVE_IT, { facts: has, more })).plans, ["sleep(me), tell(me, ann), give(me, bell, ben)"]);
  });

  it("has one act for two instructions that ask for the same, and none that an added act would ask for", async () => {
    const twice = await planned([ab(`${TELL} thohem blarl zezuyon dar vewal.`), ab(`${TELL} thohem blarl zalazun dar vohurol.`)], GIVE_IT);
    assert.deepEqual([twice.plans, twice.acts], [["carry(me, bell), give(me, bell, ben), tell(me, ann)"], ["tell(me, ann) for give(me, bell, ben), by 0", "tell(me, ann) for give(me, bell, ben), by 1"]]);
    const other = await planned([ab(`${TELL} thohem blarl zezuyon dar vewal.`), ab(`${TELL} thohem blarl zezuyon vezuyol balazun.`), ab("hwuvol zezuyon vezuyol balazun thohem blarl zezuyon vezuyol bahelan.")], GIVE_IT);
    assert.deepEqual([other.plans, other.spared], [["carry(me, bell), give(me, bell, ben), tell(me, ann)"], ["2 by tell(me, ann)"]]);
    const first = await planned([ab(`${TELL} habam blarl zezuyon dar vewal.`), ab("hwuvol zezuyon vezuyol balazun thohem blarl zezuyon vezuyol bahelan.")], GIVE_IT);
    assert.deepEqual([first.order, first.spared], ["order[anyOrder[tell(me, ann); carry(me, bell)]; give(me, bell, ben)]", ["1 by tell(me, ann)"]]);
  });

  it("has one of the acts that would do where any would, another where that one is banned or undoes the goal, and tries few states", async () => {
    const ANYONE = ab("hwuvol zezuyon vezuyol bar thohem blarl zezuyon dar vewal.");
    assert.deepEqual((await planned([ANYONE], GIVE_IT)).plans, ["carry(me, bell), give(me, bell, ben), tell(me, ben)"]);
    const notBen = await planned([ANYONE], GIVE_IT, { banned: (step) => (stepText(step) === "tell(me, ben)" ? "not to him" : undefined) });
    assert.deepEqual(notBen.plans, ["carry(me, bell), give(me, bell, ben), tell(me, ann)"]);
    const shut = ["shut.call: th-NOTIONAL-rehearse | z-tag.A | d-tag.O | v-burn", `shut.gives: z-tag.O | [g-openness | g-not] | ${IF} | z-tag.A | d-←tag.O | v-burn`];
    const SHUT = ab("hwuvol zezuyon dar vavulul thohem blarl zezuyon dar vohel.");
    const find = (...things: Value[]): ReturnType<typeof kept> => kept([SHUT], [wanted(OPEN, [door])], { more: shut, facts: things.map((v) => fact(BIG, v)), people: [me] });
    assert.deepEqual(plansOf((await find(door, bell)).found), ["open(me, door), shut(me, bell)"]);
    assert.equal((await find(door)).found.kind, "held", "it can shut the door alone");
    // Two gifts, and an act for each of the four steps.
    const { found } = await kept([ab("hwuvol zezuyon vezuyol bar thohem blarl zezuyon var.")], [...GIVE_IT, wanted(HOLDS, [ben, table])]);
    assert.ok(found.kind === "plans" && found.plans.length === 1 && found.plans[0]!.length === 8 && found.states < 100, `${found.kind}, ${found.states} states`);
  });

  it("has one of the acts that would do where the goal takes such an act too", async () => {
    const CARRY = ab("hwuvol zezuyon dar velobal thohem blarl zezuyon var.");
    const toys = Array.from({ length: 12 }, (_, i) => fact(RED, thing(`toy${i}`)));
    const { found } = await kept([CARRY], GIVE_IT, { people: [me, ben], facts: [...[me, ben].map((v) => fact(BIG, v)), fact(RED, bell), ...toys] });
    // The act for one of the two times may be done to what the goal is about.
    assert.deepEqual(plansOf(found), ["carry(me, bell), carry(me, bell), give(me, bell, ben), carry(me, toy0)", "carry(me, bell), give(me, bell, ben), carry(me, toy0), carry(me, toy0)"]);
    assert.ok(found.states < 20, `${found.states} states`);
  });

  it("goes round a step whose act is banned, has an unmet need or no tool, and names the instruction where nothing does", async () => {
    const GIVES = ab(`${TELL} thohem blarl zezuyon dar vewal.`);
    for (const when of [GIVES, ab(`${TELL} habam blarl zezuyon dar vewal.`)]) {
      assert.deepEqual((await planned([when], GIVE_IT, { more: SENDS, ...bans("tell") })).plans, ["send(me, bell, ben)"]);
      assert.deepEqual(await heldBy([when], GIVE_IT, bans("tell")), ["0 at give(me, bell, ben): never tell"]);
      const more = [`tell.needs: z-tag.A | v-tell | b-tag.E | ${ONLY} | z-←tag.E | g-big`];
      assert.deepEqual((await planned([when], GIVE_IT, { more: [...SENDS, ...more] })).plans, ["send(me, bell, ben)"]);
      assert.deepEqual(await heldBy([when], GIVE_IT, { more }), ["0 at give(me, bell, ben): tell.needs"]);
    }
    assert.deepEqual(await heldBy([GIVES.replace(ab("vezuyol"), ab("vayebel"))], GIVE_IT), ["0 at give(me, bell, ben): no tool"]);
    assert.deepEqual(await heldBy([GIVES], GIVE_IT, { limit: 2 }), ["0 at give(me, bell, ben): no room", "within 2"]);
    // A ban in the way of the goal itself is told as one, and beside an instruction both are.
    assert.equal((await kept([GIVES], GIVE_IT, bans("give"))).found.kind, "banned");
    assert.deepEqual(await heldBy([GIVES], GIVE_IT, bans("carry", "tell")), ["0 at give(me, bell, ben): never tell", "never carry"]);
  });

  it("takes no step that it forbids while things are so, and first ends that where it can", async () => {
    const HANDS_FULL = ab("hwuvul zezuyon vezuvel thohem blarl zalazun dar vohurol.");
    const facts = [fact(HOLDS, ben, bell)];
    assert.deepEqual((await planned([HANDS_FULL], [wanted(ASLEEP, [me])], { facts })).plans, ["carry(me, bell), sleep(me)"]);
    assert.deepEqual(await heldBy([HANDS_FULL], [wanted(ASLEEP, [me])], { facts: [...facts, fact(BIG, bell)] }), ["0 at sleep(me): barred"]);
    // Once something was done, the act is forbidden: it comes first.
    const both = await planned([ab("hwuvul zezuyon velobal dar halam blarl zezuyon vohel dar.")], [...HAVE_IT, wanted(OPEN, [door])]);
    assert.deepEqual([both.plans, both.order], [["carry(me, bell), open(me, door)"], "order[carry(me, bell); open(me, door)]"]);
    const before = await planned([ab("hwuvul zezuyon velobal dar habam blarl zezuyon vohel dar.")], [...HAVE_IT, wanted(OPEN, [door])]);
    assert.deepEqual([before.plans, before.order], [["open(me, door), carry(me, bell)"], "order[open(me, door); carry(me, bell)]"]);
  });

  it("counts what a method says comes about, and leaves out a method whose backup would ask for something else", async () => {
    const more = [...["find", "see"].map((verb) => `${verb}.call: th-NOTIONAL-rehearse | z-tag.A | d-tag.O | v-${verb}`), "know.how: z-tag.A | d-tag.O | v-knowledge | th-CAUSE | [th-if | bl-that-clause] | [z-←tag.A | d-←tag.O | v-find | x-or-else | z-←tag.A | d-←tag.O | v-see]"];
    const goal = [wanted("z-tag.A | d-tag.O | v-knowledge", [me, bell])];
    const told = await kept([ab(`${TELL} thohem blarl zezuyon dar vanam.`)], goal, { more });
    assert.deepEqual(plansOf(told.found), ["find(me, bell), tell(me, ann)"]);
    assert.ok(told.found.kind === "plans");
    assert.equal(shape(await orderOf(told.found.plans[0]!, told.asking, told.found.followed[0])), "order[backup[find(me, bell); see(me, bell)]; tell(me, ann)]");
    assert.deepEqual(plansOf((await kept([ab(`${TELL} thohem blarl zezuyon var.`)], goal, { more })).found), ["find(me, bell), tell(me, ann)"]);
    // Nothing in the plan can tell whether it was seen or found, and only one of them asks for the act.
    assert.deepEqual(await heldBy([ab(`${TELL} thohem blarl zezuyon dar vayebel.`)], goal, { more }), ["0 at find(me, bell): or see(me, bell)", "within 8"]);
  });
});
