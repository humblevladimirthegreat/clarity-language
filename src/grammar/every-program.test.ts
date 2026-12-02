import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { ownProgram, translate } from "../interpret/translate.js";
import { grammar } from "./every-program.js";
import type { SolverRule } from "./types.js";

/** The lines every program shares: the program less its own lines (`ownProgram` strips the generic block). */
function genericLines(switches: Record<string, boolean>): string[] {
  const { program } = translate({ readings: [] }, { switches });
  const lines = program.split("\n");
  const own = ownProgram(program).split("\n");
  assert.notEqual(own.length, lines.length, "the program starts with the generic block");
  return lines.slice(0, lines.length - own.length);
}

const text = (r: SolverRule) => `${r.head} :- ${r.body.join(", ")}.`;
const isTwin = (line: string) => line.startsWith("fired(") || line.startsWith("used(");

describe("every-program rows", () => {
  for (const switches of [{}, { widen: true, defaults: true, closed: true }] as Record<string, boolean>[]) {
    it(`join, in order, to the solver's generic rules (switches ${Object.keys(switches).join(",") || "none"})`, () => {
      const generic = genericLines(switches);
      const rules = generic.filter((l) => l !== "" && !l.startsWith("%") && !isTwin(l));
      assert.deepEqual(grammar.everyProgram.map((r) => text(r.rule)), rules);
    });
  }

  it("give each fired / used twin the body of a row", () => {
    // The twins are not rows (no field names a rule's trace id); each must still repeat a row's body.
    const bodies = new Set(grammar.everyProgram.map((r) => r.rule.body.join(", ")));
    for (const line of genericLines({}).filter(isTwin)) {
      const body = line.slice(line.indexOf(" :- ") + 4, -1);
      assert.ok(bodies.has(body), `no row has the body of ${line}`);
    }
  });
});
