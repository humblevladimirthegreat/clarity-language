/** The grounds link entry (link-grounds.ts): it claims `grounds` and writes no word. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { ClassifyTables } from "../parse/classify.js";
import type { MeaningLink } from "./meaning.js";
import { GROUNDS_LINKS } from "./link-grounds.js";

describe("grounds links", () => {
  it("claim grounds and write no word", () => {
    assert.deepEqual(GROUNDS_LINKS.keys, ["grounds"]);
    const words = { front: [] as string[], resumes: [] as string[], polar: [] as string[], linkers: [] as string[], topics: [] as string[] };
    const link = { kind: "grounds", key: "slot:grounds", to: "t:1.0" } as unknown as MeaningLink;
    assert.equal(GROUNDS_LINKS.value(link, words, {} as ClassifyTables), true);
    assert.deepEqual(words, { front: [], resumes: [], polar: [], linkers: [], topics: [] });
  });
});
