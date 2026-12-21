import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { houseTables } from "../lint/practice-fixtures.js";
import { sameReadings } from "./equal.js";
import { readText } from "./read.js";

const tables = houseTables();

describe("label-reach.md#how-firmly-a-kind-holds: `hual` over a denied kind is a second way to say `hal`", () => {
  it("reads `gul hual` on either side as bare `hal` over the kind", () => {
    for (const text of ["zazozon godozel gul hual.", "zazozon hual godozel gul."]) {
      assert.equal(sameReadings(text, "zazozon godozel hal.", tables).verdict, "same", text);
    }
  });

  it("keeps the restrictor's words, in text order", () => {
    const frame = readText("zazozon hual godozel gul.", tables)[0]!.frames.find((f) => f.key === "lexReading:restrictor")!;
    assert.deepEqual([frame.words.map((w) => w.raw), frame.values["series"]], [["hual", "gul"], "and"]);
  });

  it("leaves `hual` with occasions, `huam` and `hal` over a denied kind as they are", () => {
    for (const text of ["zazozon godozel gul herulal hual.", "zazozon godozel gul huam.", "zazozon godozel gul hal."]) {
      assert.equal(readText(text, tables)[0]!.claim.predicate[0]?.kind, "list", text);
    }
  });
});
