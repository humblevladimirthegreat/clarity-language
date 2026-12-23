import assert from "node:assert/strict";
import { it } from "node:test";
import { classify } from "./classify.js";
import { loadDefaultTables } from "./default-tables.js";
import { parseWord } from "../forms/word.js";

const tables = loadDefaultTables();

function overlayOf(text: string) {
  return classify(parseWord(text), tables).overlay!;
}

it("grades each stance kind's -l / -m / -r as settled / middle / passing, and leaves other overlays ungraded", () => {
  const graded = [
    ["evidential", "thevul", "thevum", "thevur"],
    ["mirative", "themel", "themem", "themer"],
    ["phasal", "thelol", "thelom", "thelor"],
    ["want", "thalol", "thalom", "thalor"],
    ["decision", "thogel", "thogem", "thoger"], // -m leaves how final unstated
    ["plan", "thagol", "thagom", "thagor"],
    ["may", "thomal", "thomam", "thomar"],
    ["notional", "theyul", "theyum", "theyur"],
  ].flatMap(([kind, l, m, r]) => [
    [l, kind, "settled"],
    [m, kind, "middle"],
    [r, kind, "passing"],
  ]);
  // BECAUSE fault, a kind with no grade; an /h/ phasal, not a /th/ stance.
  const ungraded = [
    ["thahul", "clause_hinge", undefined],
    ["havel", "phasal", undefined],
  ];
  const rows = [...graded, ...ungraded];
  assert.deepEqual(
    rows.map(([text]) => {
      const overlay = overlayOf(text!);
      return [text, overlay.kind, overlay.grade];
    }),
    rows,
  );
});

it("keeps each kind's own gloss", () => {
  assert.deepEqual([overlayOf("thalor").gloss, overlayOf("thelor").gloss], ["WANT-passing", "not-yet.maybe-never"]);
});
