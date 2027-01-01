import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { formatTally, pickTrips, tallyTrips, tripReason } from "./trip-triage.ts";
import { ab } from "../../src/ageben-marks.js";

const trip = (verdict: string, key: string, detail?: string, ageben = "t.", source = "f.md:1") => ({ verdict, key, detail, ageben, source });

describe("round-trip triage", () => {
  it("reads the reason after the key, or after a gloss with the gloss as …", () => {
    const cases: [ReturnType<typeof trip>, string][] = [
      [trip("gap:noRule", "edge:force", "edge:force: frame lexReading:restrictor"), "frame lexReading:restrictor"],
      [trip("gap:noSpell", "anaphor:content", "z-←swan | v-sit: gloss does not round-trip: z-←swan | v-sit"), "gloss does not round-trip: …"],
      [trip("gap:noSpell", "claim", "z-a | [v-b | v-c]: gloss does not round-trip: z-a | [v-b | v-c]"), "gloss does not round-trip: …"],
      [trip("gap:noSpell", "claim", "z-dog | g-big-able: no Ageben form glosses as g-big-able"), "no Ageben form glosses as …"],
      [trip("gap:noParse", "claim", ab("z-←tag.A | g-x → zwar guzemel: does not parse (zwar: a tag needs", "zwar guzemel", "zwar")), "does not parse (…: a tag needs"],
      [trip("ok", "edge:force"), "(ok)"],
      [trip("gap:noRule", "claim", "no frame"), "no frame"],
    ];
    assert.deepEqual(
      cases.map(([t]) => tripReason(t)),
      cases.map(([, want]) => want),
    );
  });

  it("tallies each key's trips by reason, the commonest first, with the first sample", () => {
    const trips = [trip("gap:noRule", "edge:force", "edge:force: a linker link", "a.", "a.md:1"), trip("gap:noRule", "edge:force", "edge:force: a number blank", "b.", "b.md:2"), trip("gap:noRule", "edge:force", "edge:force: a number blank", "c.", "c.md:3"), trip("ok", "claim")];
    const [edge, none] = tallyTrips(trips, ["edge", "nosuch"]);
    assert.deepEqual([edge, none], [
      {
        key: "edge",
        trips: 3,
        reasons: [
          { reason: "a number blank", count: 2, text: "b.", source: "b.md:2" },
          { reason: "a linker link", count: 1, text: "a.", source: "a.md:1" },
        ],
      },
      { key: "nosuch", trips: 0, reasons: [] },
    ]);
    assert.deepEqual(formatTally([edge!], 1), ["edge  3 trip(s), 2 reason(s)", "     2  a number blank  b.  b.md:2", "  … 1 more reason(s)"]);
  });

  it("picks at most N trips per key, each once, in order", () => {
    const trips = [trip("ok", "edge:force"), trip("gap:noRule", "edge:force"), trip("gap:noRule", "unit:linker"), trip("gap:noRule", "unit:linker")];
    assert.deepEqual(pickTrips(trips, ["edge", "unit"]), trips);
    assert.deepEqual(pickTrips(trips, ["edge:force", "gap:noRule", "unit"], 1), [trips[0], trips[1], trips[2]]);
  });
});
