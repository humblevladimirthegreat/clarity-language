import assert from "node:assert/strict";
import { it } from "node:test";
import { classify } from "./classify.js";
import { loadDefaultTables } from "./default-tables.js";
import { parseWord } from "../forms/word.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();

function overlayOf(text: string) {
  return classify(parseWord(text), tables).overlay!;
}

it(ab("grades each stance kind's -l / -m / -r as settled / middle / passing, and leaves other overlays ungraded", "-l", "-m", "-r"), () => {
  const graded = [
    ["evidential", ab("thevul"), ab("thevum"), ab("thevur")],
    ["mirative", ab("themel"), ab("themem"), ab("themer")],
    ["phasal", ab("thelol"), ab("thelom"), ab("thelor")],
    ["want", ab("thalol"), ab("thalom"), ab("thalor")],
    ["decision", ab("thogel"), ab("thogem"), ab("thoger")], // -m leaves how final unstated
    ["plan", ab("thagol"), ab("thagom"), ab("thagor")],
    ["may", ab("thomal"), ab("thomam"), ab("thomar")],
    ["notional", ab("theyul"), ab("theyum"), ab("theyur")],
  ].flatMap(([kind, l, m, r]) => [
    [l, kind, "settled"],
    [m, kind, "middle"],
    [r, kind, "passing"],
  ]);
  // BECAUSE fault, a kind with no grade; an /h/ phasal, not a /th/ stance.
  const ungraded = [
    [ab("thahul"), "clause_hinge", undefined],
    [ab("havel"), "phasal", undefined],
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
  assert.deepEqual([overlayOf(ab("thalor")).gloss, overlayOf(ab("thelor")).gloss], ["WANT-passing", "not-yet.maybe-never"]);
});
