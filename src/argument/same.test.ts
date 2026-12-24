/** The same-claim rule (docs/meta/argument-map.md#same). */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { sameClaim } from "./same.js";
import { sidesOf } from "./sides.js";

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
    assert.equal(same("zohol vagowum.", "zohor thebam vagowum vul."), "same");
    assert.equal(same("zohol galayom.", "zohor galayom gul."), "same");
    assert.equal(same("zohol vagowum hanurul.", "zohor vagowum vul hanurul."), "same");
    assert.equal(same("zohol vagowum.", "zohor vagowum hal."), "same");
    assert.equal(same("zohol vagowum.", "zazozon gozuyel thahum blarl zohor vagowum."), "same");
    assert.equal(same("zuwen vowurol.", "zawan vowurol."), "same");
  });

  it("not when one says more, or is about someone else", () => {
    for (const [a, b] of [
      ["zohol vagowum.", "zohor vagowum hanurul."],
      ["zohol vagowum.", "zohor vagowum vul hanurul."],
      ["zuwen vowurol.", "zuwen vowurol."],
      ["zazozon vowurol.", "zalazun vowurol."],
      ["zazozon vayebel dalazun.", "zalazun vayebel dazozon."],
    ] as const) assert.equal(same(a, b), undefined, `${a} ${b}`);
  });

  it("not when a frame changes what one covers, or how many it names", () => {
    assert.equal(same("zodozel vodozel.", "zodozer vodozel hual."), undefined);
    assert.equal(same("zodozel vodozel.", "zual godozel vodozel."), undefined);
    assert.equal(same("zazozon vowurol.", "zazozonx vowurol."), undefined);
    assert.equal(same("zuwenx vowurol.", "zawanx vowurol."), undefined);
  });

  it("maybe, when a noun of one is brought in as new", () => {
    assert.equal(same("zodozel vodozel.", "zodozel vodozel."), "maybe");
    assert.equal(same("zodozel vodozel.", "zodozer vodozel."), "same");
    // Pointing back to one's own new dog is no better than bringing it in.
    assert.equal(same("zodozel vodozel.", "zodozel vowurol. zodozer vodozel."), "maybe");
  });

  it("not two commands to each other, which are two people's acts", () => {
    assert.equal(same("yol valewul dohol.", "yol valewul dohor."), undefined);
  });
});
