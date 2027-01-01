/** When a standing instruction comes true at a step, and what is owed or forbidden from then on (docs/meta/plan-planner.md#standing). */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import type { Tagged } from "../interpret/actions.js";
import { warmSolver } from "../interpret/solve-warm.js";
import type { Value } from "../generic-ui/values.js";
import { hasComeTrue, played, type Step } from "./look-ahead.js";
import { isClear } from "./owed.js";
import { ann, ASLEEP, bell, ben, BIG, door, fact, HANDS, heldTo, HOLDS, me, ONE_HOLDER, open, opener, PERSON, SLEEPING, table, tables, TELLING, told } from "./test-tools.js";
import { emptyCopy, revise, stateKey, type Fact, type Rules, type Time, type TrialCopy } from "./trial-copy.js";
import { ab } from "../ageben-marks.js";

before(warmSolver);

const LINES = [...HANDS, ONE_HOLDER, ...opener("open"), ...TELLING, ...SLEEPING];
const { tools, rules: plain } = told(LINES);
const step = (name: string, things: Tagged<Value>): Step => ({ act: tools.find((t) => t.name === name)!.record, things: { open: me, ...things } });
const give = (o: Value, e: Value): Step => step("give", { back: o, front: e });
const carry = (o: Value): Step => step("carry", { back: o });
const tell = (e: Value): Step => step("tell", { front: e });
const opens = (o: Value): Step => step("open", { back: o });
const sleep = step("sleep", {});

const PEOPLE_HERE = [me, ben, ann].map((v) => fact(PERSON, v));

type After = { said: string[]; copy: TrialCopy; at: { copy: TrialCopy; step: Step; set: readonly Time[] }[]; rules: Rules };
/** What each step comes to, as one line each: what it sets off, what had to be done before it, and what forbids it. */
async function walk(texts: readonly string[], steps: readonly Step[], facts: readonly Fact[] = [], closed = true): Promise<After> {
  const rules = await heldTo(texts, plain);
  let { copy } = revise(emptyCopy(closed), [...PEOPLE_HERE, fact(HOLDS, me, bell), ...facts], rules);
  const at: After["at"] = [];
  const said = steps.map((one) => {
    const { copy: after, set, lacks, barred } = played(copy, one, rules);
    copy = after;
    at.push({ copy, step: one, set });
    const show = (word: string, all: readonly Time[]): string[] => all.map((t) => `${word} ${t.of}${t.so === "unknown" ? " maybe" : ""}`);
    return [...show("owes", set), ...show("lacks", lacks), ...show("barred", barred), ...(isClear(copy) ? [] : ["open"])].join(", ") || "nothing";
  });
  return { said, copy, at, rules };
}
const saidBy = async (...of: Parameters<typeof walk>): Promise<string[]> => (await walk(...of)).said;

const TELL = ab("hwuvol zezuyon vezuyol bahelan");
const GIVES = ab(`${TELL} thohem blarl zezuyon dar vewal.`);

describe("an instruction comes true at a step", () => {
  it("by the act, whoever gets it, by the kind of thing, by who gets it, and by what the act causes", async () => {
    assert.deepEqual(await saidBy([GIVES], [carry(table), give(bell, ben), tell(ann)]), ["nothing", "owes 0, open", "nothing"]);
    assert.deepEqual(await saidBy([ab(`${TELL} thohem blarl zezuyon vewal beyel.`)], [give(bell, ben)]), ["owes 0, open"]);
    assert.deepEqual(await saidBy([ab(`${TELL} thohem blarl zezuyon deyel vewal.`)], [give(bell, ben)]), ["nothing"]);
    assert.deepEqual(await saidBy([ab(`${TELL} thohem blarl zezuyon vewal balazun.`)], [give(bell, ben)]), ["owes 0, open"]);
    assert.deepEqual(await saidBy([ab(`${TELL} thohem blarl zezuyon vewal balazun.`)], [give(bell, ann)]), ["nothing"]);
    // Alazun holds something: no word of the act, and only what it brings about.
    assert.deepEqual(await saidBy([ab(`${TELL} thohem blarl zalazun dar vohurol.`)], [carry(door), give(bell, ben)], [fact(HOLDS, me, table)]), ["nothing", "owes 0, open"]);
    // Somebody in one sentence may be who the other one names.
    assert.deepEqual(await saidBy([ab(`${TELL} thohem blarl zezuyon vewal bar xam zalazun dar vohurol.`)], [give(bell, ben)]), ["owes 0, open"]);
    assert.deepEqual(await saidBy([ab(`${TELL} thohem blarl zezuyon var.`)], [opens(door), tell(ann)]), ["owes 0, open", "nothing"]);
  });

  it("each time anew, and not by what held already or what the step has no part in", async () => {
    const HELD = ab(`${TELL} thohem blarl zar dar vohurol.`);
    assert.deepEqual(await saidBy([HELD], [opens(door), carry(table), carry(table), carry(door)]), ["nothing", "owes 0, open", "open", "owes 0, open"]);
    assert.deepEqual(await saidBy([GIVES], [give(bell, ben), give(table, ben), tell(ann), tell(ann)], [fact(HOLDS, me, table)]), ["owes 0, open", "owes 0, open", "open", "nothing"]);
    // Nobody can tell whether Alazun sleeps, and opening a door changes nothing in that.
    assert.deepEqual(await saidBy([ab(`${TELL} thohem blarl zalazun gezuvel.`)], [opens(door)], [open(ASLEEP, ben)]), ["nothing"]);
  });

  it("also when only the run can tell whether it does", async () => {
    const TWO = ab(`${TELL} thohem blarl zezuyon vewal bar xam zalazun gezuvel.`);
    assert.deepEqual(await saidBy([TWO], [give(bell, ben)]), ["nothing"]);
    assert.deepEqual(await saidBy([TWO], [give(bell, ben)], [open(ASLEEP, ben)]), ["owes 0 maybe, open"]);
    assert.deepEqual(await saidBy([TWO], [give(bell, ben)], [fact(ASLEEP, ben)]), ["owes 0, open"]);
    assert.deepEqual(await saidBy([ab(`${TELL} thohem blarl zezuyon deyel vewal.`)], [give(bell, ben)], [open(PERSON, bell)]), ["owes 0 maybe, open"]);
  });

  it("and the solver says the same of the trial copy, told of the act", async () => {
    const cases: [text: string, steps: Step[], facts: Fact[], so: string][] = [
      [GIVES, [give(bell, ben)], [], "yes"],
      [ab(`${TELL} thohem blarl zezuyon vewal beyel.`), [give(bell, ben)], [], "yes"],
      [ab(`${TELL} thohem blarl zalazun dar vohurol.`), [give(bell, ben)], [], "yes"],
      [ab(`${TELL} thohem blarl zezuyon var.`), [opens(door)], [], "yes"],
      [ab(`${TELL} thohem blarl zezuyon vewal bar xam zalazun gezuvel.`), [give(bell, ben)], [open(ASLEEP, ben)], "unknown"],
      [ab(`${TELL} thohem blarl zezuyon vewal bar xam zalazun gezuvel gul.`), [give(bell, ben)], [], "yes"],
    ];
    for (const [text, steps, facts, so] of cases) {
      const { at, rules } = await walk([text], steps, facts);
      const { copy, step: last, set } = at.at(-1)!;
      assert.equal(set.length, 1, text);
      assert.equal(await hasComeTrue(copy, last, rules.instructions![0]!, set[0]!.tags, { tables }), so, text);
    }
    // The copy is not asked for what it doesn't hold: the solver gives its own answer.
    const { copy, rules } = await walk([GIVES], [carry(table)]);
    assert.notEqual(await hasComeTrue(copy, carry(table), rules.instructions![0]!, { open: me, back: table }, { tables }), "yes");
  });
});

describe("what an instruction asks for", () => {
  it("before something has to be done by then, once for each time", async () => {
    const FIRST = ab(`${TELL} habam blarl zezuyon dar vewal.`);
    const both = [fact(HOLDS, me, table)];
    assert.deepEqual(await saidBy([FIRST], [give(bell, ben)]), ["lacks 0"]);
    assert.deepEqual(await saidBy([FIRST], [tell(ben), give(bell, ben)]), ["nothing", "lacks 0"]);
    assert.deepEqual(await saidBy([FIRST], [tell(ann), give(bell, ben), give(table, ben)], both), ["nothing", "nothing", "lacks 0"]);
    assert.deepEqual(await saidBy([FIRST], [tell(ann), tell(ann), give(bell, ben), give(table, ben)], both), ["nothing", "nothing", "nothing", "nothing"]);
    // Whoever gets it is told first.
    const WHO = ab("hwuvol zezuyon vezuyol beyer habam blarl zezuyon dar vewal beyel.");
    assert.deepEqual(await saidBy([WHO], [tell(ann), give(bell, ben)]), ["nothing", "lacks 0"]);
    assert.deepEqual(await saidBy([WHO], [tell(ben), give(bell, ben)]), ["nothing", "nothing"]);
    // Telling somebody who may be no person is not known to be what it asks for.
    const SOMEBODY = ab("hwuvol zezuyon vezuyol beyel habam blarl zezuyon dar vewal.");
    assert.deepEqual(await saidBy([SOMEBODY], [tell(door), give(bell, ben)], [open(PERSON, door)]), ["nothing", "lacks 0"]);
    assert.deepEqual(await saidBy([SOMEBODY], [tell(ann), give(bell, ben)]), ["nothing", "nothing"]);
  });

  it("sets off nothing itself, so that two instructions never go on without end", async () => {
    const [ANN, BEN] = [ab(`${TELL} thohem blarl zezuyon vezuyol balazun.`), ab("hwuvol zezuyon vezuyol balazun thohem blarl zezuyon vezuyol bahelan.")];
    assert.deepEqual(await saidBy([ANN, BEN], [tell(ben), tell(ann)]), ["owes 0, open", "nothing"]);
    assert.deepEqual(await saidBy([ANN, BEN], [tell(ann), tell(ben)]), ["owes 1, open", "nothing"]);
    // Telling Ahelan is asked for only once something is given; until then it sets off what it would by itself.
    const [FIRST, SLEEP] = [ab(`${TELL} habam blarl zezuyon dar vewal.`), ab("hwuvol zezuyon vezuvel thohem blarl zezuyon vezuyol bahelan.")];
    assert.deepEqual(await saidBy([FIRST, SLEEP], [tell(ann), give(bell, ben)]), ["owes 1, open", "nothing"]);
    assert.deepEqual(await saidBy([FIRST, SLEEP], [tell(ann), sleep]), ["owes 1, open", "nothing"]);
  });

  it("may be never to do something: while things are so, once something was done, or until then", async () => {
    const NEVER = ab("hwuvul zezuyon vezuvel");
    assert.deepEqual(await saidBy([ab(`${NEVER} thohem blarl zalazun dar vohurol.`)], [sleep, give(bell, ben), sleep, carry(bell), sleep]), ["nothing", "nothing", "barred 0", "nothing", "nothing"]);
    assert.deepEqual(await saidBy([ab(`${NEVER} thohem blarl zalazun gezuvel.`)], [sleep], [open(ASLEEP, ben)]), ["barred 0 maybe"]);
    assert.deepEqual(await saidBy([ab(`${NEVER} thohem blarl zezuyon dar vewal.`)], [sleep, give(bell, ben), carry(bell), sleep]), ["nothing", "nothing", "nothing", "barred 0"]);
    // What is forbidden once something was done is so whoever asked for that.
    assert.deepEqual(await saidBy([GIVES, ab(`${NEVER} thohem blarl zezuyon vezuyol bahelan.`)], [give(bell, ben), tell(ann), sleep]), ["owes 0, open", "nothing", "barred 1"]);
    assert.deepEqual(await saidBy([ab(`${NEVER} halam blarl zalazun dar vohurol.`)], [give(bell, ben), carry(bell), sleep]), ["nothing", "nothing", "barred 0"]);
    assert.deepEqual(await saidBy([ab(`${NEVER} habam blarl zezuyon dar vewal.`)], [give(bell, ben), sleep]), ["nothing", "nothing"]);
    assert.deepEqual(await saidBy([ab(`${NEVER} habam blarl zezuyon dar vewal.`)], [sleep, give(bell, ben)]), ["nothing", "barred 0"]);
  });

  it("is part of a point of a plan: two that owe different things are two", async () => {
    const [{ copy: owing }, { copy: clear }] = [await walk([GIVES], [give(bell, ben)]), await walk([], [give(bell, ben)])];
    assert.notEqual(stateKey(owing, emptyCopy(true)), stateKey(clear, emptyCopy(true)));
    assert.equal(revise(owing, [fact(BIG, table)], plain).copy.dues.length, 1);
  });
});
