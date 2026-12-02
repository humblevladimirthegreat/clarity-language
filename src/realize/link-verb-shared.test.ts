/** The verbShared link entry (link-verb-shared.ts): its role term is written inside the verb list by the claim. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { ClassifyTables } from "../parse/classify.js";
import { VERB_SHARED_LINKS } from "./link-verb-shared.js";
import type { MeaningLink } from "./meaning.js";

const words = () => ({ front: [] as string[], resumes: [] as string[], polar: [] as string[], linkers: [] as string[], topics: [] as string[] });
const run = (link: Partial<MeaningLink>): boolean => VERB_SHARED_LINKS.value(link as MeaningLink, words(), {} as ClassifyTables);

describe("VERB_SHARED_LINKS", () => {
  it("claims the verbShared kind", () => {
    assert.deepEqual(VERB_SHARED_LINKS.keys, ["verbShared"]);
  });

  it("takes a link that names the shared role", () => {
    assert.equal(run({ kind: "verbShared", values: { part: "d" } }), true);
    assert.equal(run({ kind: "verbShared" }), false);
  });
});
