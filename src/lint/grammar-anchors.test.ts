import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { grammarHeadings, headingText } from "./grammar-anchors.js";

describe("fragment tags in headings", () => {
  it("reads a tagged heading as the untagged one", () => {
    assert.equal(headingText("Can (`xa`{data-form=a.b})"), "Can (xa)");
    const [tagged, custom] = grammarHeadings("### Can (`xa`{data-form=a.b})\n\n### Can (`xa`{data-form=a.b}) {#can}\n");
    assert.deepEqual([tagged!.title, tagged!.id], ["Can (xa)", "can-xa"]);
    assert.deepEqual([custom!.title, custom!.id], ["Can (xa)", "can"]);
  });
});
