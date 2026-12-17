import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { markTeaching } from "./mark-teaching.js";

const source = `export const grammar = {
  constructions: [
    { id: "one", accept: ['zazozon gexohahal.', "zazozon guoxuvuvul."], reject: ["zazozon."] },
    { id: "two", accept: ["zazozon gexohahal."] },
  ],
} as const;
`;

describe("markTeaching", () => {
  it("marks the named witness of one row, keeps its quoting, and leaves the other row as written", () => {
    const result = markTeaching("fixture.ts", source, new Map([["one", new Set(["zazozon gexohahal."])]]));
    assert.equal(result.source, source.replace(`['zazozon gexohahal.',`, `[{ text: 'zazozon gexohahal.', teach: true },`));
    assert.deepEqual([result.marked, result.unfound], [1, []]);
  });

  it("returns a row with no accept array literal, and a witness with no literal, as unfound", () => {
    const marks = new Map([["none", new Set(["x."])], ["two", new Set(["zazozon guoxuvuvul."])]]);
    const result = markTeaching("fixture.ts", source, marks);
    assert.deepEqual(result, { source, marked: 0, unfound: ["none", 'two: "zazozon guoxuvuvul."'] });
  });
});
