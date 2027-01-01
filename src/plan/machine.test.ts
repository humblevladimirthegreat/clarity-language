/**
 * The state machine of a plan (docs/meta/ageben-plan.md#machine): each construct, the ends, the most calls, and every way
 * a plan can go, walked with stub tools beside the loop's own run of the same text.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { readText } from "../interpret/read.js";
import { callsWith, planMachine, type MachineState, type PlanMachine, type StateId } from "./machine.js";
import { readPlan } from "./read-plan.js";
import { byName, everyWay, loopRun, machine, machineOf, plans, reasons, tables, walk } from "./test-walk.js";
import { ab } from "../ageben-marks.js";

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

/** What the loop can't run: a wait, and a set that reaches a later step. */
const BEYOND = ["wait-send", "wait-answer", "each-then-once", "either-each", "each-backup"];
const SIZES = [0, 1, 2];

describe("a walk of the machine beside the loop's run", () => {
  for (const [name, gloss] of plans) {
    it(name, async () => {
      const m = machine(name);
      const sizes = JSON.stringify(m).includes('"moreMembers"') ? SIZES : [1];
      const beyond: boolean[] = [];
      const isSet = (at: string): boolean => statesOf(m).get(at)?.meta?.kind === "each";
      for (const size of sizes) {
        const most = callsWith(m.meta.most, () => size);
        let highest = 0;
        for (const { result, chosen } of await everyWay((choose) => walk(m, choose, size))) {
          assert.ok(result.end === "done" ? !result.undone.length : result.end === "not-done" && result.undone.length, JSON.stringify(result));
          highest = Math.max(highest, result.calls.length);
          const ran = await loopRun(gloss, chosen, size);
          beyond.push(!ran);
          if (!ran) continue;
          assert.deepEqual(ran.calls, result.calls, JSON.stringify(chosen));
          assert.deepEqual(byName(ran.asked), byName(chosen.filter(([at, way]) => way !== "answered" && !isSet(at)).map(([at]) => at)));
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

  /** The words of each step of a text, or of each condition. */
  const wordsOf = (text: string, kind: "call" | "condition" = "call"): string[] => {
    const read = readPlan(readText(text, tables), tables);
    assert.ok("sentences" in read, JSON.stringify(read));
    return [...statesOf(planMachine(read.sentences, "p")).values()].flatMap((s) => (s.meta?.kind === kind ? [s.meta.words] : []));
  };

  it("a joined step's words have what the steps before it brought in, but nothing that the step says anew", () => {
    // Said anew: the object with what describes it, a listed one, the one two steps back, and the place.
    assert.deepEqual(wordsOf(ab("yol dumewel velobal xan dumewel vewal balazun.")), [ab("dumewel velobal"), ab("dumewel vewal balazun")]);
    assert.deepEqual(wordsOf(ab("yol dumewel gwedohurol blagayul velobal xan deboral velobal.")), [ab("dumewel gwedohurol blagayul velobal"), ab("deboral velobal")]);
    assert.deepEqual(wordsOf(ab("yol dumewel deboral dal velobal xan dubogal vohel.")), [ab("dumewel deboral dal velobal"), ab("dubogal vohel")]);
    assert.deepEqual(wordsOf(ab("yol dumewel velobal xan dubogal vohel xan deboral velobal.")), [ab("dumewel velobal"), ab("dubogal vohel"), ab("deboral velobal")]);
    assert.deepEqual(wordsOf(ab("yol vavobol oel blurahal xan vavobol oel blagayul.")), [ab("vavobol oel blurahal"), ab("vavobol oel blagayul")]);
    // Shared: the object, the subject, and the place with its hook.
    assert.deepEqual(wordsOf(ab("yol dumewel velobal xan vewal balazun.")), [ab("dumewel velobal"), ab("dumewel vewal balazun")]);
    assert.deepEqual(wordsOf(ab("yol zagayul dumewel velobal xan deboral velobal.")), [ab("zagayul dumewel velobal"), ab("zagayul deboral velobal")]);
    assert.deepEqual(wordsOf(ab("yol dumewel velobal el blurahal xan deboral velobal.")), [ab("dumewel velobal el blurahal"), ab("el blurahal deboral velobal")]);
  });

  it("a shared place keeps its hook in every later step, and no step has a place of another's", () => {
    assert.deepEqual(wordsOf(ab("yol dumewel velobal al blawahal el blurahal xan dubogal vohel xan deboral velobal.")).slice(1), [ab("al blawahal el blurahal dubogal vohel"), ab("al blawahal el blurahal deboral velobal")]);
    assert.deepEqual(wordsOf(ab("yol dumewel velobal el blurahal gwedohurol blagayul xan deboral velobal."))[1], ab("el blurahal gwedohurol blagayul deboral velobal"));
    assert.deepEqual(wordsOf(ab("yol dumewel velobal xan deboral velobal el blurahal.")), [ab("dumewel velobal"), ab("deboral velobal el blurahal")]);
    assert.deepEqual(wordsOf(ab("yol dumewel velobal el blurahal xan deboral velobal al blawahal."))[1], ab("deboral velobal al blawahal"));
    // Where Alazun is, whom the second step says nothing of.
    assert.deepEqual(wordsOf(ab("yol dumewel vewal balazun el blurahal xan deboral velobal."))[1], ab("deboral velobal"));
  });

  it("a step under a condition has the condition's stand-in, and the tags given in it", () => {
    const [step, joined] = [ab("yol dumewel velobal thohem blarl zalazun dumewel vohurol vul."), ab("yol dumewel velobal el blurahal xan deboral velobal thohem blarl zalazun danal dwal vohurol.")];
    assert.deepEqual(wordsOf(step), [ab("yol dumewel velobal thohem blarl zalazun dumewel vohurol vul")]);
    assert.deepEqual(wordsOf(joined)[1], ab("el blurahal deboral velobal thohem blarl zalazun danal dwal vohurol"));
    assert.deepEqual(wordsOf(ab("yol dumewel velobal thohem blarl zalazun danal vohurol el blurahal xam zahelan vudurol."), "condition"), [ab("zalazun danal vohurol el blurahal"), ab("danal el blurahal zahelan vudurol")]);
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
    // Each file, and each file that the lion holds: only the second is found by a lookup, which may be refused.
    const every = (of: string) => machineOf(`y-command | [d-everything | g-file-box${of}] | v-open`).states["p:0.0"]!;
    assert.deepEqual([every("").on, Object.keys(every(" | [g-pair-patient-hold | bl-{lion}]").on!)], [undefined, ["refused:p:0.0"]]);
    const two = statesOf(machine("two-things")).get("p:0.0/m0")!.meta!;
    assert.equal(two.kind === "each" && two.members?.length, 2);
  });

  it("a condition has a way out for each verdict, and one that is refused stops what follows", () => {
    assert.deepEqual(waysOut(machine("if-else"), "p:0.0"), { yes: ["#p:0.0/if"], no: ["#p:1.0"], "cannot-tell": ["#p:1.0"], refused: ["#p:1.0"] });
    assert.deepEqual(waysOut(machine("then-if"), "p:0.0/m1"), { yes: ["#p:0.0/m1/if"], no: ["#p:1.0"], "cannot-tell": ["#p:1.0"], refused: ["#end"] });
  });

  it("a listed set is refused as one, and its backup runs", () => {
    assert.deepEqual(waysOut(machine("two-things"), "p:0.0/m0"), { refused: ["#p:0.0/m1"] });
    assert.deepEqual(waysOut(machine("each-file"), "p:0.0"), {});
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
