import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { houseTables } from "../lint/practice-fixtures.js";
import { sameReadings } from "./equal.js";
import { readText } from "./read.js";
import { ab } from "../ageben-marks.js";

const tables = houseTables();

describe(ab("label-reach.md#how-firmly-a-kind-holds: `hual` over a denied kind is a second way to say `hal`"), () => {
  it(ab("reads `gul hual` on either side as bare `hal` over the kind"), () => {
    for (const text of [ab("zazozon godozel gul hual."), ab("zazozon hual godozel gul.")]) {
      assert.equal(sameReadings(text, ab("zazozon godozel hal."), tables).verdict, "same", text);
    }
  });

  it("keeps the restrictor's words, in text order", () => {
    const frame = readText(ab("zazozon hual godozel gul."), tables)[0]!.frames.find((f) => f.key === "lexReading:restrictor")!;
    assert.deepEqual([frame.words.map((w) => w.raw), frame.values["series"]], [[ab("hual"), ab("gul")], "and"]);
  });

  it(ab("leaves `hual` with occasions, `huam` and `hal` over a denied kind as they are"), () => {
    for (const text of [ab("zazozon godozel gul herulal hual."), ab("zazozon godozel gul huam."), ab("zazozon godozel gul hal.")]) {
      assert.equal(readText(text, tables)[0]!.claim.predicate[0]?.kind, "list", text);
    }
  });
});
