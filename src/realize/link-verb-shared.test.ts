/** The verbShared link entry (link-verb-shared.ts): its role term or adverb is written inside the verb list by the claim. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { ClassifyTables } from "../parse/classify.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { readTurn } from "../round-trip/corpus.js";
import { VERB_SHARED_LINKS } from "./link-verb-shared.js";
import { project, type MeaningLink } from "./meaning.js";
import { realize } from "./realize.js";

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

  it("takes a link that names a shared /h/ adverb", () => {
    assert.equal(run({ kind: "verbShared", values: { part: "h" } }), true);
  });
});

describe("realizer: a shared /h/ adverb after a shared noun (verb-and-stance-joins.md#vp-clause-forms)", () => {
  const tables = loadDefaultTables();
  const realized = (text: string): string[] =>
    project(readTurn(text, tables), tables).map((view) => {
      const out = realize(view, tables);
      return "ageben" in out ? out.ageben : out.gap.detail;
    });

  it("writes it after the shared noun, and a claim's adverb before the subject", () => {
    for (const text of ["zalazun vezuyol varal val bazozon hahunom.", "hahunom zalazun vezuyol varal val bazozon.", "hadurom zalazun vezuyol varal val bazozon hahunom.", "zazozon vowurol veruvol val hahunom hadurom."]) {
      assert.deepEqual(realized(text), [text], text);
    }
  });
});
