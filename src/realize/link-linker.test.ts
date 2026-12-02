import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { ClassifyTables } from "../parse/classify.js";
import type { LinkWords } from "./body-order.js";
import { LINKER_LINKS } from "./link-linker.js";
import type { MeaningLink } from "./meaning.js";

const tables = {} as ClassifyTables;

/** The linker realizer's verdict and the linker words it wrote. */
function run(values: object | undefined): { done: boolean; linkers: string[] } {
  const words: Pick<LinkWords, "front" | "resumes" | "polar" | "linkers"> = { front: [], resumes: [], polar: [], linkers: [] };
  const link = { kind: "linker", key: "unit:linker", ...(values ? { values } : {}) } as unknown as MeaningLink;
  const done = LINKER_LINKS.value(link, words, tables);
  return { done, linkers: words.linkers };
}

describe("sentence linker links", () => {
  it("claim the linker kind", () => {
    assert.deepEqual(LINKER_LINKS.keys, ["linker"]);
    assert.equal(LINKER_LINKS.entry, "link");
  });
  it("write the linker's gloss as an /x/ word", () => {
    assert.deepEqual(run({ ending: "m", gloss: "however" }), { done: true, linkers: ["x-however"] });
    assert.deepEqual(run({ series: "u", ending: "n", gloss: "and-then-not" }), { done: true, linkers: ["x-and-then-not"] });
  });
  it("leave a linker with no gloss, or a resumed one, to the noRule gap", () => {
    assert.deepEqual(run({ ending: "l" }), { done: false, linkers: [] });
    assert.deepEqual(run({ ending: "r", gloss: "therefore" }), { done: false, linkers: [] });
    assert.deepEqual(run(undefined), { done: false, linkers: [] });
  });
});
