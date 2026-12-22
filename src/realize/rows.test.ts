// The realizer's row reader: the grammar's rows with a `prefer`, and rows given whole. Each preference is compared
// with its row's own `prefer` as written in its file, so the test names no field of `Preference`.
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { grammar as hooksDiscourse } from "../grammar/hooks/discourse.js";
import { grammar as joinsRelations } from "../grammar/joins/relations.js";
import { grammar as knowingHolder } from "../grammar/knowing/holder.js";
import { membersOf } from "../grammar/sets.generated.js";
import { memberOfCode } from "../parse/set-jobs.js";
import type { ConstructionRow, GrammarFile } from "../grammar/types.js";
import { type PreferRow, preferOf, preferRows, preferRowsOf, withPreferRows } from "./rows.js";
import { asCode } from "../forms/spelling.js";

/** The row with id `id` as its file writes it. */
function rowIn(file: GrammarFile, id: string): ConstructionRow {
  const row = (file.constructions ?? []).find((candidate) => candidate.id === id);
  assert.ok(row, `no row ${id} in ${file.file}`);
  return row;
}

/** Three of the rows that set a `prefer`, one from each file the test samples. */
const PREFER_ROWS: [GrammarFile, string][] = [
  [joinsRelations, "token.joinRelationH"],
  [knowingHolder, "word.xFamily.holder"],
  [hooksDiscourse, "sentence.leftEdge.Hook"],
];

describe("realizer rows: the grammar's rows", () => {
  it("gives each row's prefer as its file writes it", () => {
    for (const [file, id] of PREFER_ROWS) {
      assert.deepEqual(preferOf(id), rowIn(file, id).prefer, id);
    }
  });

  it("lists the rows with a prefer, each id once", () => {
    const ids = preferRows().map((row) => row.id);
    for (const [, id] of PREFER_ROWS) assert.ok(ids.includes(id), `${id} not listed`);
    assert.equal(new Set(ids).size, ids.length);
    for (const row of preferRows()) assert.deepEqual(preferOf(row.id), row.prefer);
  });

  it("throws naming the id for a row with no prefer and for an unknown id", () => {
    const bare = (joinsRelations.constructions as readonly ConstructionRow[]).find((row) => !row.prefer)!;
    assert.throws(() => preferOf(bare.id), new RegExp(bare.id.replace(/\./g, "\\.")));
    assert.throws(() => preferOf("no.such.row"), /no\.such\.row/);
  });
});

describe("realizer rows: rows given whole", () => {
  const given: PreferRow[] = [
    { id: "test.first", prefer: rowIn(joinsRelations, "token.joinRelationH").prefer! },
    { id: "test.second", prefer: rowIn(knowingHolder, "word.xFamily.holder").prefer! },
  ];

  it("reads the given rows in place of the grammar's, and the grammar's again after", () => {
    withPreferRows(given, () => {
      assert.deepEqual(preferRows(), given);
      assert.deepEqual(preferOf("test.second"), given[1]!.prefer);
      assert.throws(() => preferOf("token.joinRelationH"), /token\.joinRelationH/);
    });
    assert.throws(() => preferOf("test.first"), /test\.first/);
    assert.deepEqual(preferOf("token.joinRelationH"), rowIn(joinsRelations, "token.joinRelationH").prefer);
  });

  it("throws on two rows with one id, naming it", () => {
    assert.throws(() => withPreferRows([given[0]!, { ...given[1]!, id: "test.first" }], () => undefined), /test\.first/);
  });

  it("expands a set row into its member rows, each with the set row's prefer", () => {
    const setRow = rowIn(joinsRelations, "overlay.joinRelation.adverb");
    const prefer = rowIn(joinsRelations, "token.joinRelationH").prefer!;
    const file: GrammarFile = { file: "test.ts", constructions: [{ ...setRow, prefer }] };
    // Each member row's id names its job (`overlay.include.adverb`), in the set's order.
    const members = membersOf("overlay.joinRelation").map((code) => memberOfCode("overlay.joinRelation", asCode(code)));
    assert.deepEqual(
      preferRowsOf([file]),
      members.map((member) => ({ id: `overlay.${member}.adverb`, prefer })),
    );
  });
});
