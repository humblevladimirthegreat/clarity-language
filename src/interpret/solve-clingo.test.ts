import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { consequences, oneWorld } from "./solve-clingo.ts";
import { warmSolver } from "./solve-warm.ts";

before(warmSolver);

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
