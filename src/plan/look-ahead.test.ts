/**
 * One step tried on a trial copy (docs/meta/plan-planner.md#looking-ahead), on small descriptions of its own: what can't be
 * told, what clashes, and that nothing given is changed. The wizard's world is held to its copy in src/game/.
 */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { VOWEL } from "../grammar/jobs.generated.js";
import type { Value } from "../generic-ui/values.js";
import { readActions, type ActionRecord } from "../interpret/actions.js";
import { buildLog } from "../interpret/log.js";
import { readText } from "../interpret/read.js";
import { warmSolver } from "../interpret/solve-warm.js";
import { spellGloss } from "../knowledge/spell.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { needsOf, played } from "./look-ahead.js";
import { clausesOf, emptyCopy, revise, rulesOf, truthOf, type Fact, type Rules, type TrialCopy, type Truth } from "./trial-copy.js";
import { ab } from "../ageben-marks.js";

before(warmSolver);

const tables = loadDefaultTables();
const [A, O, E] = [VOWEL.open, VOWEL.back, VOWEL.front];
const spelled = (gloss: string): string => {
  const line = spellGloss(gloss, tables);
  assert.ok("text" in line, gloss);
  return line.text;
};
/** Descriptions from `label: gloss` lines. */
const describedBy = (...lines: string[]): ActionRecord[] => readActions(lines.map((line) => `@ ${line.slice(0, line.indexOf(":"))}\n${spelled(line.slice(line.indexOf(":") + 2))}\n`).join("\n"), tables);
const thing = (id: string): Value => ({ type: "handle", application: "app", id, label: "bell" });
const [ana, carl, bell, hall] = ["ana", "carl", "bell", "hall"].map(thing) as [Value, Value, Value, Value];

/** A fact from a gloss about the tags A, O and E in the order it names them. */
const fact = (gloss: string, of: Value[], so: Truth = "yes"): Fact => {
  const clause = clausesOf(readText(spelled(gloss), tables)[0]!)![0]!;
  return { says: clause.says, of, so };
};
const HOLDS = "z-tag.A | d-tag.O | v-hold";
const IN = "z-tag.A | [in | bl-tag.O]";
const IF = "th-CAUSE | [th-if | bl-that-clause]";
const NEEDS = "[th-only-if | bl-that-clause]";

const give = describedBy(
  "give.call: th-NOTIONAL-rehearse | z-tag.A | d-tag.O | v-give | b-tag.E",
  `give.needs: z-tag.A | d-tag.O | v-give | b-tag.E | ${NEEDS} | z-←tag.A | d-←tag.O | v-hold`,
  `give.gives: z-tag.E | d-tag.O | v-hold | ${IF} | z-tag.A | d-←tag.O | v-give | b-←tag.E`,
);
const one = describedBy(`held.rule-one: z-tag.E | d-tag.O | [v-hold | v-not] | ${IF} | z-tag.A | d-←tag.O | v-hold`);
const step = { act: give[0]!, things: { [A]: ana, [O]: bell, [E]: carl } };
const made = (closed: boolean, facts: Fact[], rules: Rules): TrialCopy => {
  const { copy, clashes } = revise(emptyCopy(closed), facts, rules);
  assert.deepEqual(clashes, []);
  return copy;
};
const told = (copy: TrialCopy, gloss: string, of: Value[]): Truth => truthOf(copy, fact(gloss, of).says, of);
const need = async (copy: TrialCopy): Promise<Truth> => (await needsOf(copy, step, { tables }))[0]!.so;

describe("looking ahead", () => {
  const rules = rulesOf(one, tables);

  it("moves what is given from one holder to the other, and changes nothing it was given", async () => {
    const copy = made(false, [fact(HOLDS, [ana, bell])], rules);
    const was = structuredClone([...copy.facts].map(([key, of]) => [key, [...of].map(([id, f]) => [id, f.so])]));
    const { copy: after, clashes, beyond } = played(copy, step, rules);
    assert.deepEqual([clashes, beyond], [[], []]);
    assert.deepEqual([told(after, HOLDS, [ana, bell]), told(after, HOLDS, [carl, bell])], ["no", "yes"]);
    assert.deepEqual([await need(copy), await need(after)], ["yes", "no"]);
    assert.deepEqual([...copy.facts].map(([key, of]) => [key, [...of].map(([id, f]) => [id, f.so])]), was);
  });

  it("can't tell what nobody said, and takes it to be not so only where the copy holds everything", async () => {
    assert.equal(await need(made(false, [fact(HOLDS, [carl, hall])], rules)), "unknown");
    assert.equal(await need(made(true, [fact(HOLDS, [carl, hall])], rules)), "no");
  });

  it("can't tell what the solver refuses", async () => {
    const huge = buildLog(Array.from({ length: 12 }, (_, at) => ({ speaker: "a", at, text: ab(`z<${"x".repeat(100_000)}${at}> vowurol.`) })), tables);
    // Neither where the need is so nor where it isn't.
    for (const so of ["yes", "no"] as const) {
      const copy = made(false, [fact(HOLDS, [ana, bell], so)], rules);
      assert.equal(await need(copy), so);
      const [found] = await needsOf(copy, step, { tables, log: huge });
      assert.deepEqual([found!.asked[0]!.answer.verdict, found!.so], ["refused", "unknown"]);
    }
  });

  it("can't tell what the solver has no row for", async () => {
    // No line of a description says such a thing yet, so the frame is put on the need by hand.
    const [quoting] = readText(ab("zazozon d[zuwen vowurol] vezuyol."), tables);
    const [own] = step.act.needs;
    const strange = { ...own!, condition: { ...own!.condition, frames: [...own!.condition.frames, ...quoting!.frames] } };
    for (const so of ["yes", "no"] as const) {
      const copy = made(false, [fact(HOLDS, [ana, bell], so)], rules);
      const [found] = await needsOf(copy, { ...step, act: { ...step.act, needs: [strange] } }, { tables });
      assert.deepEqual([found!.asked[0]!.answer.verdict, found!.so], ["beyond", "unknown"]);
    }
  });

  it("reads a rule the log adds", async () => {
    const copy = made(false, [fact("z-tag.A | g-guard", [ana])], rules);
    const log = buildLog([{ speaker: "a", at: 0, text: spelled("[z-everything | g-guard] | d-{lion} | v-hold") }], tables);
    const lion: Value = { ...bell, name: ab("alazun") };
    const asked = async (from: { log?: typeof log }): Promise<Truth> => (await needsOf(copy, { ...step, things: { ...step.things, [O]: lion } }, { tables, ...from }))[0]!.so;
    assert.deepEqual([await asked({}), await asked({ log })], ["unknown", "yes"]);
  });

  it("leaves a fact untold when what would end it can't be told", () => {
    const rule = rulesOf(describedBy(`place.rule-one: z-tag.A | [v-exist | v-not] | [in | bl-tag.O] | ${IF} | [z-←tag.A | [in | bl-tag.E] | x-and.open | z-←tag.O | g-room]`), tables);
    const [attic, room] = [thing("attic"), "z-tag.A | g-room"];
    const copy = (hallIs: Fact[]) => made(false, [fact(IN, [ana, hall]), ...hallIs], rule);
    const moved = (from: TrialCopy): Truth => told(revise(from, [fact(IN, [ana, attic])], rule).copy, IN, [ana, hall]);
    assert.deepEqual([moved(copy([fact(room, [hall])])), moved(copy([])), moved(copy([fact(room, [hall], "no")]))], ["no", "unknown", "yes"]);
  });

  it("clashes where a rule denies what the act makes so, or the news denies itself", () => {
    const banned = rulesOf(describedBy(`held.rule-guard: z-tag.A | d-tag.O | [v-hold | v-not] | ${IF} | z-←tag.A | g-guard`), tables);
    const copy = made(false, [fact("z-tag.A | g-guard", [carl]), fact(HOLDS, [ana, bell])], banned);
    assert.deepEqual(played(copy, step, banned).clashes.map((c) => c.rule?.label), ["held.rule-guard"]);
    assert.equal(revise(emptyCopy(), [fact(HOLDS, [ana, bell]), fact(HOLDS, [ana, bell], "no")], banned).clashes.length, 1);
  });

  it("works a rule from what a closed copy leaves out", () => {
    const shut = rulesOf(describedBy(`state.rule-shut: z-tag.O | g-room | ${IF} | z-←tag.O | [g-openness | g-not]`), tables);
    const copy = made(true, [fact("z-tag.A | g-openness", [hall]), fact(HOLDS, [ana, bell])], shut);
    assert.deepEqual([hall, bell].map((v) => told(copy, "z-tag.A | g-room", [v])), ["no", "yes"]);
  });

  it("keeps two things with one label apart, and takes what is said of several as several facts", () => {
    const two = made(true, [fact(HOLDS, [ana, bell]), fact(HOLDS, [ana, hall])], rulesOf([], tables));
    assert.equal(two.facts.get(fact(HOLDS, [ana, bell]).says.key)!.size, 2);
    assert.equal(clausesOf(readText(spelled("z-tag.A | [g-big | g-room | g-and]"), tables)[0]!)!.length, 2);
    assert.equal(clausesOf(readText(spelled("z-tag.A | v-walk | [in | bl-tag.O]"), tables)[0]!), undefined);
  });
});
