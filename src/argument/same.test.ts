/** The same-claim rule (docs/meta/argument-map.md#same). */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { sameClaim } from "./same.js";
import { sidesOf } from "./sides.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();

/** How the last claim of A's turn and the last of B's compare, the second read after the first. */
function same(a: string, b: string): "same" | "maybe" | undefined {
  const sides = sidesOf({ names: ["A", "B"], turns: [{ by: 0, text: a }, { by: 1, text: b }] }, tables);
  assert.deepEqual(sides.notRead, []);
  const last = (by: 0 | 1) => sides.stands.filter((s) => s.by === by).at(-1)!;
  const [x, y] = [sameClaim(last(0), last(1), sides), sameClaim(last(1), last(0), sides)];
  assert.equal(x, y, "the rule reads the same both ways");
  return x;
}

describe("two claims are the same", () => {
  it("whoever says them, however they know them, held or denied", () => {
    assert.equal(same(ab("zohol vagowum."), ab("zohor thebam vagowum vul.")), "same");
    assert.equal(same(ab("zohol galayom."), ab("zohor galayom gul.")), "same");
    assert.equal(same(ab("zohol vagowum hanurul."), ab("zohor vagowum vul hanurul.")), "same");
    assert.equal(same(ab("zohol vagowum."), ab("zohor vagowum hal.")), "same");
    assert.equal(same(ab("zohol vagowum."), ab("zazozon gozuyel thahum blarl zohor vagowum.")), "same");
    assert.equal(same(ab("zuwen vowurol."), ab("zawan vowurol.")), "same");
  });

  it("not when one says more, or is about someone else", () => {
    for (const [a, b] of [
      [ab("zohol vagowum."), ab("zohor vagowum hanurul.")],
      [ab("zohol vagowum."), ab("zohor vagowum vul hanurul.")],
      [ab("zuwen vowurol."), ab("zuwen vowurol.")],
      [ab("zazozon vowurol."), ab("zalazun vowurol.")],
      [ab("zazozon vayebel dalazun."), ab("zalazun vayebel dazozon.")],
    ] as const) assert.equal(same(a, b), undefined, `${a} ${b}`);
  });

  it("not when a frame changes what one covers, or how many it names", () => {
    assert.equal(same(ab("zodozel vodozel."), ab("zodozer vodozel hual.")), undefined);
    assert.equal(same(ab("zodozel vodozel."), ab("zual godozel vodozel.")), undefined);
    assert.equal(same(ab("zazozon vowurol."), ab("zazozonx vowurol.")), undefined);
    assert.equal(same(ab("zuwenx vowurol."), ab("zawanx vowurol.")), undefined);
  });

  it("maybe, when a noun of one is brought in as new", () => {
    assert.equal(same(ab("zodozel vodozel."), ab("zodozel vodozel.")), "maybe");
    assert.equal(same(ab("zodozel vodozel."), ab("zodozer vodozel.")), "same");
    // Pointing back to one's own new dog is no better than bringing it in.
    assert.equal(same(ab("zodozel vodozel."), ab("zodozel vowurol. zodozer vodozel.")), "maybe");
  });

  it("not two commands to each other, which are two people's acts", () => {
    assert.equal(same(ab("yol valewul dohol."), ab("yol valewul dohor.")), undefined);
  });
});
