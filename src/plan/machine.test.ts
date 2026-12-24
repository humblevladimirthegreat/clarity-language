/**
 * The state machine of a plan (docs/meta/ageben-plan.md#machine): each construct, the ends, the most calls, and every way
 * a plan can go, walked with stub tools beside the loop's own run of the same text.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

import type { Host } from "../interpret/host.js";
import { forceOf, createSession, run } from "../interpret/run.js";
import { parseEntries } from "../knowledge/entries.js";
import { spellGloss } from "../knowledge/spell.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { callsWith, planMachine, type MachineState, type Move, type PlanMachine, type StateId, type Undone } from "./machine.js";
import { readPlanGloss } from "./read-gloss.js";
import type { PlanSentence } from "./read-plan.js";

const tables = loadDefaultTables();
const plansOf = (file: string): [string, string][] =>
  parseEntries(file, readFileSync(new URL(`./fixtures/${file}`, import.meta.url), "utf8")).entries.map((e) => [e.id.replace(/\.plan$/, ""), e.gloss]);
const plans = new Map([...plansOf("trial.gloss"), ...plansOf("machine.gloss")]);

function sentencesOf(gloss: string): PlanSentence[] {
  const read = readPlanGloss(gloss, tables, "p");
  assert.ok("sentences" in read, JSON.stringify(read));
  return read.sentences;
}
const machineOf = (gloss: string): PlanMachine => planMachine(sentencesOf(gloss), "p");
const machine = (name: string): PlanMachine => machineOf(plans.get(name)!);

/** Every state of a machine, at any depth, by its id. */
function statesOf(m: PlanMachine): Map<StateId, MachineState> {
  const out = new Map<StateId, MachineState>();
  const add = (s: MachineState): void => {
    assert.ok(!out.has(s.id), `two states with the id ${s.id}`);
    out.set(s.id, s);
    Object.values(s.states ?? {}).forEach(add);
  };
  Object.values(m.states).forEach(add);
  return out;
}
/** Each way out of a state: the event or timer, and where it goes. */
const waysOut = (m: PlanMachine, id: StateId): Record<string, string[]> => {
  const s = statesOf(m).get(id)!;
  return Object.fromEntries(Object.entries({ ...s.on, ...s.after }).map(([name, moves]) => [name.slice(0, name.indexOf(":")), moves.map((move) => move.target)]));
};

/** What a stub tool, a condition or a timer does: one of the ways out of the state it is asked in. */
type Choose = (at: string, ways: readonly string[]) => string;
type Walk = { end: string; undone: Undone[]; calls: string[] };

/** Walk a machine to its end. A call and a choice are named by the state's id, each set's member numbered as the evaluator does. `reverse` takes regions last first. */
function walk(m: PlanMachine, choose: Choose, size: number, reverse = false): Walk {
  const undone: Undone[] = [];
  const calls: string[] = [];
  const sets = new Map<StateId, { at: number; size: number }>();
  const named = (id: StateId): string => [...sets].reduceRight((name, [set, { at }]) => (name.startsWith(`${set}/e`) ? `${set}/e${at}${name.slice(set.length + 2)}` : name), id);
  const take = (moves: readonly Move[]): StateId => {
    const open = moves.find(({ guard }) => {
      if (!guard) return true;
      if (guard.type === "anyUndone") return undone.length > 0;
      if (guard.type === "stops") return undone.some((u) => u.sentence === guard.params.sentence && u.why !== "cannot-tell");
      const set = sets.get(guard.params.set)!;
      return set.at + 1 < set.size;
    })!;
    for (const { type, params } of open.actions ?? []) {
      if (type === "nextMember") sets.get(params.set)!.at++;
      else if (type === "undone" && !undone.some((u) => u.sentence === params.sentence && u.why === params.why && u.at === params.at)) undone.push(params);
    }
    return open.target.slice(1);
  };
  /** Go through `states` from `id` until a move leaves them or a final state is reached; the state it ends at. */
  const through = (states: Record<StateId, MachineState>, id: StateId): StateId => {
    for (let s = states[id]; s && s.type !== "final"; s = states[id]) id = step(s);
    return id;
  };
  const step = (s: MachineState): StateId => {
    if (s.type === "parallel") {
      const regions = Object.values(s.states!);
      for (const region of reverse ? regions.reverse() : regions) {
        const id = through(region.states!, region.initial!);
        if (!region.states![id]) return id;
      }
      return take(s.onDone!);
    }
    if (s.meta?.kind === "each") {
      sets.delete(s.id);
      sets.set(s.id, { at: -1, size: s.meta.members?.length ?? size });
      const id = through(s.states!, s.initial!);
      sets.delete(s.id);
      return id;
    }
    if (s.always) return take(s.always);
    if (s.meta?.kind === "call") calls.push(named(s.id));
    const ways = { ...s.on, ...s.after };
    return take(ways[`${choose(named(s.id), Object.keys(ways).map((way) => way.slice(0, way.indexOf(":"))))}:${s.id}`]!);
  };
  return { end: through(m.states, m.initial), undone, calls };
}

/** `once` run for every way its choices can go, with the choices of each. */
function everyWay<T>(once: (choose: Choose) => T): { result: T; chosen: [string, string][] }[] {
  const out: { result: T; chosen: [string, string][] }[] = [];
  let picks: number[] = [];
  for (;;) {
    const chosen: [string, string][] = [];
    const left: number[] = [];
    const result = once((at, ways) => {
      const pick = (picks[chosen.length] ??= 0);
      left.push(ways.length - 1 - pick);
      chosen.push([at, ways[pick]!]);
      return ways[pick]!;
    });
    out.push({ result, chosen });
    const last = left.findLastIndex((n) => n > 0);
    if (last < 0) return out;
    picks = [...picks.slice(0, last), picks[last]! + 1];
  }
}

/** The loop's run of a plan in one turn, its handlers and conditions answering as `chosen` says, in order; `asked` is where each was. Undefined when the loop calls the plan beyond. */
async function loopRun(gloss: string, chosen: readonly [string, string][], size: number): Promise<Omit<Walk, "end"> & { asked: string[] } | undefined> {
  const answers = chosen.filter(([, way]) => way !== "answered").map(([, way]) => way);
  const next = (): string => {
    assert.ok(answers.length, "the loop asks for more than the machine did");
    return answers.shift()!;
  };
  const host: Host<string> = {
    handler: () => () => (next() === "done" ? { ok: true } : { ok: false, reason: "no" }),
    refer: (term) => (term.kind === "list" ? { kind: "several", entities: Array.from({ length: size }, (_, i) => `member ${i}`) } : { kind: "one", entity: "thing" }),
    verdict: (question) => {
      if (forceOf(question) === "question") return { kind: "fill", answers: [], because: [] };
      const way = next();
      return { kind: way === "yes" || way === "no" ? way : "unknown", because: [] };
    },
  };
  const spelled = spellGloss(gloss, tables);
  assert.ok("text" in spelled);
  const turn = await run(spelled.text, createSession(host, tables));
  if (turn.outcome === "beyond") return undefined;
  assert.equal(answers.length, 0, "the machine asks for more than the loop does");
  const at = (i: number, path: string): string => (path ? `p:${i}.0/${path}` : `p:${i}.0`);
  const own = (id: string): string => at(turn.readings.findIndex((r) => r.reading.id === id), "");
  const sentences = sentencesOf(gloss);
  const undone = turn.readings.flatMap((r, i): Undone[] => {
    const untold = (r.conditions ?? []).filter((c) => c.verdict.kind === "unknown").map((c): Undone => ({ sentence: at(i, ""), why: "cannot-tell", at: at(i, c.path) }));
    if (r.stoppedBy) {
      // The loop names the head of a chain, the machine the command right before: the one leads back to the other.
      const { after } = sentences[i]!;
      let head = after;
      while (head && head !== own(r.stoppedBy)) head = sentences.find((s) => s.id === head)!.after;
      assert.ok(after && head, `${at(i, "")} is stopped by ${own(r.stoppedBy)}`);
      return [{ sentence: at(i, ""), why: "stopped", at: after }];
    }
    return [...untold, ...(r.outcome === "refused" ? [{ sentence: at(i, ""), why: "refused" as const, at: at(i, r.steps!.at(-1)!.path) }] : [])];
  });
  const asked = turn.readings.flatMap((r, i) => [...(r.steps ?? []).map((s) => at(i, s.path)), ...(r.conditions ?? []).map((c) => at(i, c.path))]);
  return { undone, calls: turn.readings.flatMap((r, i) => (r.steps ?? []).map((s) => at(i, s.path))), asked };
}
/** A state's id with no member numbers: as the machine writes it. */
const bare = (id: string): string => id.replace(/\/e\d+(?=\/|$)/g, "/e");
const byName = (list: readonly string[]): string[] => [...list].sort();
/** What a sentence is not done for, in an order that doesn't matter, each state as the machine writes it. */
const reasons = (undone: readonly Undone[]): string[] => [...new Set(undone.map((u) => `${u.sentence} ${u.why} ${bare(u.at)}`))].sort();

/** What the loop can't run: a wait, and a set that reaches a later step. */
const BEYOND = ["wait-send", "wait-answer", "each-then-once", "either-each", "each-backup"];
const SIZES = [0, 1, 2];

describe("a walk of the machine beside the loop's run", () => {
  for (const [name, gloss] of plans) {
    it(name, async () => {
      const m = machine(name);
      const sizes = JSON.stringify(m).includes('"moreMembers"') ? SIZES : [1];
      const beyond: boolean[] = [];
      for (const size of sizes) {
        const most = callsWith(m.meta.most, () => size);
        let highest = 0;
        for (const { result, chosen } of everyWay((choose) => walk(m, choose, size))) {
          assert.ok(result.end === "done" ? !result.undone.length : result.end === "not-done" && result.undone.length, JSON.stringify(result));
          highest = Math.max(highest, result.calls.length);
          const ran = await loopRun(gloss, chosen, size);
          beyond.push(!ran);
          if (!ran) continue;
          assert.deepEqual(ran.calls, result.calls, JSON.stringify(chosen));
          assert.deepEqual(byName(ran.asked), byName(chosen.filter(([, way]) => way !== "answered").map(([at]) => at)));
          assert.deepEqual(reasons(ran.undone), reasons(result.undone), JSON.stringify(chosen));
        }
        assert.ok(highest <= most, `${highest} calls, over ${most}`);
        if (size) assert.equal(highest, most, "some way makes the most calls");
      }
      assert.deepEqual([...new Set(beyond)], [BEYOND.includes(name)]);
    });
  }

  it("steps in either order are the same calls, whichever goes first", () => {
    for (const name of ["either", "either-each"]) {
      const all = (reverse: boolean): string[] => walk(machine(name), (_, ways) => ways[0]!, 2, reverse).calls;
      assert.notDeepEqual(all(true), all(false));
      assert.deepEqual(byName(all(true)), byName(all(false)));
    }
  });
});

describe("each construct in the machine", () => {
  it("a step names its call, its roles and whether it is a prohibition", () => {
    const states = statesOf(machine("then-not"));
    const meta = (id: string): unknown => states.get(id)!.meta;
    assert.deepEqual(["p:0.0/m0", "p:0.0/m1", "p:1.0"].map((id) => (meta(id) as { prohibition: boolean }).prohibition), [false, true, true]);
    const send = statesOf(machine("send")).get("p:0.0/m0")!.meta!;
    assert.ok(send.kind === "call");
    assert.deepEqual([send.sentence, send.reading, Object.keys(send.roles)], ["p:0.0", "p:0.0/m0", ["object"]]);
    assert.ok(send.words.includes(send.roles.object!));
  });

  it("a backup is a move on failure, the next step a move on success", () => {
    assert.deepEqual(waysOut(machine("find-or-make"), "p:0.0/m0/m0"), { done: ["#p:0.0/m1"], refused: ["#p:0.0/m0/m1"] });
    assert.deepEqual(waysOut(machine("find-or-make"), "p:0.0/m0/m1"), { done: ["#p:0.0/m1"], refused: ["#end"] });
  });

  it("steps in either order are regions side by side", () => {
    const group = machine("either").states["p:0.0"]!;
    assert.deepEqual([group.type, Object.keys(group.states!), group.onDone], ["parallel", ["p:0.0/m0/region", "p:0.0/m1/region"], [{ target: "#p:1.0" }]]);
  });

  it("a set is one nested machine, around every step the set reaches", () => {
    const m = machine("each-then-once");
    const set = m.states["p:0.0/m0"]!;
    assert.deepEqual(set.entry, [{ type: "fixSet", params: { set: set.id } }]);
    assert.deepEqual(Object.keys(set.states!), ["p:0.0/m0/next", "p:0.0/m0/e", "p:0.0/m1"]);
    assert.deepEqual(walk(m, () => "done", 2).calls, ["p:0.0/m0/e0", "p:0.0/m1", "p:0.0/m0/e1", "p:0.0/m1", "p:1.0"]);
    const two = statesOf(machine("two-things")).get("p:0.0/m0")!.meta!;
    assert.equal(two.kind === "each" && two.members?.length, 2);
  });

  it("a condition has three ways out", () => {
    assert.deepEqual(waysOut(machine("if-else"), "p:0.0"), { yes: ["#p:0.0/if"], no: ["#p:1.0"], "cannot-tell": ["#p:1.0"] });
  });

  it("a wait has a timed move: a success for a time, a failure for an event's deadline", () => {
    assert.deepEqual(waysOut(machine("wait-send"), "p:0.0/m0"), { until: ["#p:0.0/m1"] });
    const m = machine("wait-answer");
    assert.deepEqual(waysOut(m, "p:0.0"), { happened: ["#p:1.0"], by: ["#end"] });
    assert.deepEqual(walk(m, () => "by", 0).undone, [{ sentence: "p:0.0", why: "deadline", at: "p:0.0" }, { sentence: "p:1.0", why: "stopped", at: "p:0.0" }]);
    const wait = m.states["p:0.0"]!.meta!;
    assert.ok(wait.kind === "wait" && wait.until && wait.by);
  });

  it("a hole waits for its answer", () => {
    const m = machine("ask-who");
    const hole = m.states["p:1.0"]!;
    assert.deepEqual([hole.meta!.kind, Object.keys(hole.on!)], ["hole", ["answered:p:1.0"]]);
  });

  it("a refused step with no backup moves past what it stops, over a question too", () => {
    assert.deepEqual(waysOut(machine("chain"), "p:0.0"), { done: ["#p:1.0"], refused: ["#p:3.0"] });
    assert.deepEqual(waysOut(machine("then-not"), "p:0.0/m0")["refused"], ["#p:2.0"]);
    const asked = machine("question-between");
    assert.deepEqual(waysOut(asked, "p:0.0")["refused"], ["#p:2.0"]);
    const out = walk(asked, (at, ways) => (at === "p:0.0" ? "refused" : ways[0]!), 0);
    assert.deepEqual([out.end, out.calls], ["not-done", ["p:0.0", "p:4.0"]]);
    assert.deepEqual(out.undone.map((u) => [u.sentence, u.why, u.at]), [["p:0.0", "refused", "p:0.0"], ["p:1.0", "stopped", "p:0.0"], ["p:3.0", "stopped", "p:1.0"]]);
  });
});

describe("the machine as data", () => {
  it("is plain, the same each time, and each state's id starts with its sentence's", () => {
    for (const [name, gloss] of plans) {
      const m = machine(name);
      assert.deepEqual(JSON.parse(JSON.stringify(m)), m, name);
      assert.deepEqual(machineOf(gloss), m, name);
      for (const [id, s] of statesOf(m)) if (s.meta) assert.ok(id === s.meta.sentence || id.startsWith(`${s.meta.sentence}/`), id);
    }
  });

  it("every move goes to a state it has", () => {
    for (const name of plans.keys()) {
      const states = statesOf(machine(name));
      for (const s of states.values()) {
        for (const move of [...(s.always ?? []), ...(s.onDone ?? []), ...Object.values({ ...s.on, ...s.after }).flat()]) assert.ok(states.has(move.target.slice(1)), `${name}: ${move.target}`);
      }
    }
  });
});

describe("the most calls", () => {
  const most = (name: string): unknown => machine(name).meta.most;

  it("counts each try of a retry, and both of two conditions", () => {
    assert.deepEqual([most("retry"), most("if-else"), most("wait-send")], [{ calls: 4 }, { calls: 2 }, { calls: 1 }]);
  });

  it("counts a listed set, and gives a count for each member of one the text does not list", () => {
    assert.deepEqual(most("two-things"), { calls: 4 });
    assert.deepEqual(most("each-then-once"), { calls: 1, perMember: [{ set: "p:0.0/m0", most: { calls: 2 } }] });
    assert.deepEqual(most("each-pair"), { calls: 0, perMember: [{ set: "p:0.0", most: { calls: 0, perMember: [{ set: "p:0.0/e", most: { calls: 1 } }] } }] });
  });

  it("leaves out a backup that is never reached", () => {
    assert.deepEqual(machineOf("y-command | [v-wait | [h-until | bl-morning] | x-or-else | v-walk]").meta.most, { calls: 0 });
  });
});
