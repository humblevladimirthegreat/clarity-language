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

  it("give each fired / used twin a row with its trace id, head and body", () => {
    // The twins are not rows: each follows from a row's `trace`, head and body.
    const rows: { id: string; rule: SolverRule }[] = grammar.everyProgram;
    const fact = (r: SolverRule) => r.head.slice("holds(".length, -1);
    const twinned = new Set<string>();
    for (const line of genericLines({}).filter(isTwin)) {
      const head = line.slice(0, line.indexOf(" :- "));
      const body = line.slice(line.indexOf(" :- ") + 4, -1);
      const id = head.slice(head.indexOf("(") + 1, head.indexOf(","));
      const row = rows.find((r) => r.rule.trace === id && r.rule.body.join(", ") === body);
      assert.ok(row, `no row has trace ${id} and the body of ${line}`);
      const kind = head.startsWith("fired(") ? "fired" : "used";
      const prefix = `${kind}(${id}, ${fact(row.rule)}`;
      assert.ok(head === `${prefix})` || head.startsWith(`${prefix}, `), `${line} is not a twin of ${row.id}`);
      if (kind === "fired") twinned.add(row.id);
    }
    const traced = rows.filter((r) => r.rule.trace).map((r) => r.id);
    assert.deepEqual([...twinned].sort(), traced.sort(), "each traced row has a fired twin, and no other row");
  });
});
