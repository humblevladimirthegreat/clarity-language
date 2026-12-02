import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { grammar as everyProgram } from "../grammar/every-program.js";
import { hookJobs, ruleText, viewClashes, viewTerm } from "./translate-rows.js";

describe("translate-rows", () => {
  it("sorts every discourse hook with a job into one action", () => {
    const [kept, withdraw, except] = (["kept", "withdraw", "except"] as const).map((a) => [...hookJobs(a)]);
    assert.equal(kept!.length + withdraw!.length + except!.length, 16);
    assert.deepEqual(except!.sort(), ["except", "exceptOpen"]);
    assert.deepEqual(withdraw!.sort(), ["dropLast", "replace", "replaceOpen"]);
  });

  it("gives the generic clashes inside a view as the every-program view rows state them", () => {
    const rows = ["view.clash", "view.clash.fits"].map((id) => everyProgram.everyProgram.find((r) => r.id === id)!.rule);
    assert.deepEqual(viewClashes(), rows.map(ruleText));
  });

  it("writes a view term as the claim encoder does, the holder's own MAY inside it", () => {
    assert.equal(viewTerm("azozo", "uduru(z(alazu))"), "view(azozo,uduru(z(alazu)))");
    assert.equal(viewTerm("azozo", "uduru(z(alazu))", true), "view(azozo,may(uduru(z(alazu))))");
  });
});
