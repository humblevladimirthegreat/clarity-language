import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { call, consequences, inWorlds, oneWorld } from "./solve-clingo.ts";
import { warmSolver } from "./solve-warm.ts";

before(warmSolver);

describe("inWorlds", () => {
  it("reads the clash-free worlds, and gives the program that has just those", async () => {
    const program = "1 { a; b } 1. clash(x) :- a.";
    const run = await inWorlds(program, "cautious");
    assert.ok(run.ok);
    assert.deepEqual([run.atoms, run.program], [["b"], `${program}\n:- clash(P).`]);
  });

  it("reads every world when each has a clash, and says when there is none", async () => {
    const program = "1 { a; b } 1. clash(x).";
    const [every, some] = [await inWorlds(program, "cautious"), await inWorlds(program, "brave")];
    assert.ok(every.ok && some.ok);
    assert.deepEqual([every.atoms, every.program], [["clash(x)"], program]);
    assert.deepEqual([...some.atoms].sort(), ["a", "b", "clash(x)"]);
    assert.deepEqual(await inWorlds("a. :- a.", "cautious"), { ok: false, why: "The solver found no world." });
  });
});

describe("call", () => {
  it("gives one program asked twice at once the same answer, each caller its own copy", async () => {
    const [one, other] = await Promise.all([call("{ p; q }.", 0, []), call("{ p; q }.", 0, [])]);
    assert.ok(one.ok && other.ok);
    assert.equal(one.witnesses.length, 4);
    assert.deepEqual(one, other);
    one.witnesses.length = 0;
    const again = await call("{ p; q }.", 0, []);
    assert.deepEqual([other.witnesses.length, again.ok && again.witnesses.length], [4, 4]);
  });
});

describe("oneWorld", () => {
  it("gives a one-world program the atoms true in every world", async () => {
    const program = "a. b :- a. c :- not d.";
    const [one, every] = [await oneWorld(program), await consequences(program, "cautious")];
    assert.ok(one !== "several" && one.ok && every.ok);
    assert.deepEqual([...one.atoms].sort(), ["a", "b", "c"]);
    assert.deepEqual([...one.atoms].sort(), [...every.atoms].sort());
  });

  it("tells several worlds from none", async () => {
    assert.equal(await oneWorld("{ a }."), "several");
    assert.deepEqual(await oneWorld("a. :- a."), { ok: false, why: "The solver found no world." });
  });
});
