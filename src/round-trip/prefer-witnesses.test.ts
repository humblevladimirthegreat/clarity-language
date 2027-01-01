/** The generated witnesses of the rows' preferences (prefer-witnesses.ts): every case runs, and a row with none fails. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { GRAMMAR_FILES } from "../grammar/index.js";
import type { ConstructionRow, GrammarFile } from "../grammar/types.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { preferLines, preferWitnesses, runCase, writer, type Written } from "./prefer-witnesses.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
const written = writer(tables);
const rows = preferWitnesses(GRAMMAR_FILES, tables, written);

describe("prefer witnesses", () => {
  it("finds the rows with a prefer, each with a case per field", () => {
    assert.ok(rows.length >= 3);
    for (const r of rows) for (const field of r.fields) assert.ok(r.problem || r.cases.some((c) => c.field === field && c.kind === "self"), `${r.row}: no case for ${field}`);
  });

  for (const r of rows) {
    it(`${r.row}: a witness is in the preferred form`, () => assert.equal(r.problem, undefined, r.problem ?? ""));
    for (const c of r.cases)
      it(`${r.row} ${c.field} ${c.kind}: ${c.text}`, () => {
        const out = runCase(c, tables, written);
        assert.ok(out.ok, `${c.text} wrote ${out.wrote}, not ${c.expect}`);
      });
  }

  it("fails a row with no witness in the preferred form, naming it", () => {
    const row = { id: "test.notPreferred", shape: "placement", accept: [ab("han blalazun zazozon vowurol.")], reject: [], prefer: { preferSlot: "beforeVerb" } };
    const file = { file: "src/grammar/test.ts", constructions: [row as unknown as ConstructionRow] } as unknown as GrammarFile;
    const [out] = preferWitnesses([file], tables, written);
    assert.equal(out?.cases.length, 0);
    assert.match(out?.problem ?? "", /^test\.notPreferred: no accept witness trips to itself/);
    const { lines, failed } = preferLines([out!], (c) => runCase(c, tables, written));
    assert.equal(failed, 1);
    assert.match(lines[0]!, /^test\.notPreferred \[preferSlot\] FAIL /);
  });

  it("takes the preferred form from a same pair when no accept witness trips to itself", () => {
    const row = { id: "test.samePreferred", shape: "word", accept: [ab("yal zodozel vowurol.")], reject: [], same: [[ab("yal zodozel vowurol."), ab("zodozel vowurol.")]], prefer: { implied: "statementAct" } };
    const file = { file: "src/grammar/test.ts", constructions: [row as unknown as ConstructionRow] } as unknown as GrammarFile;
    const [out] = preferWitnesses([file], tables, written);
    assert.equal(out?.problem, undefined);
    assert.deepEqual(out?.preferred, [ab("zodozel vowurol.")]);
    assert.deepEqual(out?.cases.map((c) => [c.kind, c.text]), [["self", ab("zodozel vowurol.")], ["toPreferred", ab("yal zodozel vowurol.")]]);
  });

  it("takes every witness that trips to itself as preferred, one per meaning, each with its own cases", () => {
    const own: readonly string[] = [ab("zodozel vowurol."), ab("han blalazun zazozon vowurol.")];
    const stub = (text: string): Written => ({ realized: own.includes(text) ? text : ab("zodozel vowurol.") });
    const row = { id: "test.twoPreferred", shape: "placement", accept: [own[0], ab("yal zodozel vowurol."), own[1]], reject: [], prefer: { preferSlot: "front" } };
    const file = { file: "src/grammar/test.ts", constructions: [row as unknown as ConstructionRow] } as unknown as GrammarFile;
    const [out] = preferWitnesses([file], tables, stub);
    assert.equal(out?.problem, undefined);
    assert.deepEqual(out?.preferred, own);
    assert.deepEqual(out?.cases.map((c) => [c.kind, c.text, c.expect]), [
      ["self", own[0], own[0]],
      ["toPreferred", ab("yal zodozel vowurol."), own[0]],
      ["self", own[1], own[1]],
    ]);
    const { lines, failed } = preferLines([out!], (c) => runCase(c, tables, stub));
    assert.equal(failed, 0);
    assert.match(lines[0]!, ab(/preferred `zodozel vowurol\.`, `han blalazun zazozon vowurol\.`\)$/));
  });

  it("skips a row the realizer leaves as a gap", () => {
    const row = { id: "test.gap", shape: "placement", accept: [ab("han blalazun zazozon vowurol.")], reject: [], prefer: { gap: { kind: "noRule", why: "The realizer writes no such part." } } };
    const file = { file: "src/grammar/test.ts", constructions: [row as unknown as ConstructionRow] } as unknown as GrammarFile;
    assert.deepEqual(preferWitnesses([file], tables, written), []);
  });
});
