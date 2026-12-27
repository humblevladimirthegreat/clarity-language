/**
 * From a goal to a plan (docs/meta/plan-planner.md#search), on small descriptions of its own: which tools are looked at,
 * what ends a way at once, which way is shortest, and what stands in the way where there is none. The wizard's world is
 * searched in src/game/.
 */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import type { UiFunction } from "../generic-ui/manifest.js";
import type { Value } from "../generic-ui/values.js";
import { isRules, readActions } from "../interpret/actions.js";
import { readText } from "../interpret/read.js";
import { warmSolver } from "../interpret/solve-warm.js";
import { spellGloss } from "../knowledge/spell.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import type { Wanted } from "./relevance.js";
import { search, stepText, type SearchAsking, type Searched, type Unmet } from "./search.js";
import { clausesOf, emptyCopy, revise, rulesOf, type Fact } from "./trial-copy.js";

before(warmSolver);

const tables = loadDefaultTables();
const spelled = (gloss: string): string => {
  const line = spellGloss(gloss, tables);
  assert.ok("text" in line, gloss);
  return line.text;
};
const thing = (id: string): Value => ({ type: "handle", application: "app", id });
const [me, ben, bell, table, door] = ["me", "ben", "bell", "table", "door"].map(thing) as [Value, Value, Value, Value, Value];

const IF = "th-CAUSE | [th-if | bl-that-clause]";
const ONLY = "[th-only-if | bl-that-clause]";
const HOLDS = "z-tag.A | d-tag.O | v-hold";
const OPEN = "z-tag.O | g-openness";
const ASLEEP = "z-tag.A | g-sleep";
const BIG = "z-tag.O | g-big";
const PERSON = "z-tag.E | g-person";

/** Tools and rules from `label: gloss` lines. */
function told(lines: readonly string[]): Pick<SearchAsking, "tools" | "rules"> {
  const records = readActions(lines.map((line) => `@ ${line.slice(0, line.indexOf(":"))}\n${spelled(line.slice(line.indexOf(":") + 2))}\n`).join("\n"), tables);
  assert.deepEqual(records.flatMap((r) => r.gaps), []);
  const tools = records.filter((r) => !isRules(r)).map((record): UiFunction => ({ application: "app", name: record.name, root: record.verb!, record, binding: { protocol: "test", tool: record.name, params: {} }, query: false }));
  return { tools, rules: rulesOf(records, tables) };
}

/** A gives O to E, who has to be a person; A picks O up when it is not big. */
const HANDS = [
  "give.call: th-NOTIONAL-rehearse | z-tag.A | d-tag.O | v-give | b-tag.E",
  `give.needs: z-tag.A | d-tag.O | v-give | b-tag.E | ${ONLY} | z-←tag.A | d-←tag.O | v-hold`,
  `give.needs-person: z-tag.A | d-tag.O | v-give | b-tag.E | ${ONLY} | z-←tag.E | g-person`,
  `give.gives: z-tag.E | d-tag.O | v-hold | ${IF} | z-tag.A | d-←tag.O | v-give | b-←tag.E`,
  "carry.call: th-NOTIONAL-rehearse | z-tag.A | d-tag.O | v-carry",
  `carry.needs-size: z-tag.A | d-tag.O | v-carry | ${ONLY} | z-←tag.O | [g-big | g-not]`,
  `carry.gives: z-tag.A | d-tag.O | v-hold | ${IF} | z-←tag.A | d-←tag.O | v-carry`,
];
const ONE_HOLDER = `held.rule-one: z-tag.E | d-tag.O | [v-hold | v-not] | ${IF} | z-tag.A | d-←tag.O | v-hold`;
const opener = (name: string): string[] => [`${name}.call: th-NOTIONAL-rehearse | z-tag.A | d-tag.O | v-open`, `${name}.gives: ${OPEN} | ${IF} | z-tag.A | d-←tag.O | v-open`];

const wanted = (gloss: string, of: readonly Value[], so = true): Wanted => ({ says: clausesOf(readText(spelled(gloss), tables)[0]!)![0]!.says, of, so });
const fact = (gloss: string, ...of: Value[]): Fact => ({ ...wanted(gloss, of), so: "yes" });

const find = (lines: readonly string[], facts: readonly Fact[], goal: readonly Wanted[], more: Partial<SearchAsking> & { closed?: boolean } = {}): Promise<Searched> => {
  const { closed = true, ...rest } = more;
  const at = told(lines);
  return search({ ...at, copy: revise(emptyCopy(closed), facts, at.rules).copy, goal, doer: () => me, takes: () => true, asking: { tables }, ...rest });
};
const plansOf = (found: Searched): string[] => {
  assert.equal(found.kind, "plans");
  return found.kind === "plans" ? found.plans.map((plan) => plan.map(stepText).join(", ")).sort() : [];
};
const namesOf = (unmet: readonly Unmet[]): string[] => unmet.map((u) => u.for?.need.label ?? "the goal").sort();
const lookedAt = (found: Searched): string[] => [...found.looked.keys()].map((tool) => tool.name).sort();
const HERE = [fact(PERSON, ben), fact(PERSON, me), fact(BIG, table), fact(BIG, door)];

describe("the search for a plan", () => {
  it("works back from the goal, and takes no step where the goal is so already", async () => {
    const found = await find([...HANDS, ONE_HOLDER], [...HERE, fact("z-tag.A | g-red", bell)], [wanted(HOLDS, [ben, bell])]);
    assert.deepEqual([plansOf(found), lookedAt(found)], [["carry(me, bell), give(me, bell, ben)"], ["carry", "give"]]);
    const had = await find([...HANDS, ONE_HOLDER], [...HERE, fact(HOLDS, ben, bell)], [wanted(HOLDS, [ben, bell])]);
    assert.deepEqual([plansOf(had), lookedAt(had)], [[""], []]);
  });

  it("ends a way at a need that no tool brings about, before anything else of it is asked", async () => {
    const found = await find([...HANDS, ONE_HOLDER], [...HERE, fact("z-tag.A | g-red", bell)], [wanted(HOLDS, [table, bell])]);
    assert.ok(found.kind === "none");
    // The need to hold the bell comes first in the text, and `carry` would bring it about.
    assert.deepEqual([found.within, namesOf(found.unmet), lookedAt(found), found.turned.map((e) => e.need.label)], [undefined, ["give.needs-person"], [], ["give.needs-person"]]);
  });

  it("looks at no more tools, and gives the same plan, beside 200 that have nothing to do with the goal", async () => {
    const others = Array.from({ length: 200 }, (_, i) => opener(`other${i}`)).flat();
    const [few, many] = await Promise.all([[], others].map((more) => find([...HANDS, ...more, ONE_HOLDER], [...HERE, fact("z-tag.A | g-red", bell)], [wanted(HOLDS, [ben, bell])])));
    assert.deepEqual([plansOf(many!), lookedAt(many!), many!.states], [plansOf(few!), lookedAt(few!), few!.states]);
  });

  it("tells no plan of any length from none of so many calls", async () => {
    const goal = [wanted(HOLDS, [ben, bell])];
    const facts = [...HERE, fact("z-tag.A | g-red", bell)];
    const short = await find([...HANDS, ONE_HOLDER], facts, goal, { limit: 1 });
    assert.ok(short.kind === "none");
    assert.equal(short.within, 1);
    assert.ok(short.unmet.length);
    const never = await find([...HANDS, ONE_HOLDER], [...facts, fact(BIG, bell)], goal);
    assert.ok(never.kind === "none");
    assert.deepEqual([never.within, namesOf(never.unmet)], [undefined, ["carry.needs-size"]]);
  });

  it("goes round a ban, and names it where every way runs into it", async () => {
    const both = [...opener("open"), ...opener("push")];
    const goal = [wanted(OPEN, [door])];
    const ban = (...names: string[]) => ({ banned: ({ tool }: { tool: UiFunction }) => (names.includes(tool.name) ? `never ${tool.name}` : undefined) });
    assert.deepEqual(plansOf(await find(both, HERE, goal)), ["open(me, door)", "push(me, door)"]);
    assert.deepEqual(plansOf(await find(both, HERE, goal, ban("open"))), ["push(me, door)"]);
    const none = await find(both, HERE, goal, ban("open", "push"));
    assert.ok(none.kind === "banned");
    assert.ok(none.bans.length && none.bans.every((b) => b.ban === `never ${b.step.tool.name}`));
  });

  it("gives no plan on a need that nobody can tell, and names it", async () => {
    const found = await find([...HANDS, ONE_HOLDER], [fact(PERSON, ben), fact(HOLDS, ben, table)], [wanted(HOLDS, [me, table])], { closed: false });
    assert.ok(found.kind === "untold");
    assert.deepEqual(namesOf(found.unmet), ["carry.needs-size"]);
  });

  it("keeps a step from ending what is wanted, by what it would end it through", async () => {
    // Whoever is asleep beside an open door loses what they hold, and nothing gives it back: the door has to be shut first.
    const lines = [
      "sleep.call: th-NOTIONAL-rehearse | z-tag.A | v-sleep",
      `sleep.gives: ${ASLEEP} | ${IF} | z-←tag.A | v-sleep`,
      "burn.call: th-NOTIONAL-rehearse | z-tag.A | d-tag.O | v-burn",
      `burn.gives: z-tag.O | [g-openness | g-not] | ${IF} | z-tag.A | d-←tag.O | v-burn`,
      `lost.rule-one: z-tag.A | d-tag.O | [v-hold | v-not] | ${IF} | [z-←tag.A | g-sleep | x-and.open | z-tag.E | g-openness | x-and.open | z-←tag.A | d-←tag.O | v-hold]`,
    ];
    const found = await find(lines, [fact(HOLDS, me, bell), fact(OPEN, door)], [wanted(ASLEEP, [me]), wanted(HOLDS, [me, bell])]);
    assert.deepEqual(plansOf(found), ["burn(me, door), sleep(me)"]);
  });
});
