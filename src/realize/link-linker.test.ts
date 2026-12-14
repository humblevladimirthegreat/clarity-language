import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { ClassifyTables } from "../parse/classify.js";
import type { LinkWords } from "./body-order.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { LINKER_LINKS, topicLeaf } from "./link-linker.js";
import type { MeaningLink } from "./meaning.js";

const tables = {} as ClassifyTables;

/** The linker realizer's verdict and the linker words it wrote. */
function run(values: object | undefined): { done: boolean; linkers: string[] } {
  const words: Pick<LinkWords, "front" | "resumes" | "polar" | "linkers" | "topics"> = { front: [], resumes: [], polar: [], linkers: [], topics: [] };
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
  it("leave a linker with no gloss to the noRule gap", () => {
    assert.deepEqual(run({ ending: "l" }), { done: false, linkers: [] });
    assert.deepEqual(run(undefined), { done: false, linkers: [] });
  });

  it("write a linker resumed on -r by the gloss it resumes (sentence-linkers.md#sentence-linkers)", () => {
    assert.deepEqual(run({ ending: "r", gloss: "therefore" }), { done: true, linkers: ["x-←therefore"] });
  });

  it("write a topic word in a later sentence, which links back to the one before it, as a topic word", () => {
    const link = { kind: "linker", key: "unit:linker", values: { ending: "n", root: "alazu" }, to: "t:0.0" } as unknown as MeaningLink;
    const words = { front: [], resumes: [], polar: [], linkers: [], topics: [] as string[] };
    assert.equal(LINKER_LINKS.value(link, words, loadDefaultTables()), true);
    assert.deepEqual(words.topics, ["x-Alazun"]);
  });
});

describe("topic words", () => {
  const real = loadDefaultTables();
  it("write an introduce on its noun's ending, a name on -n and -ln, and a built noun", () => {
    assert.equal(topicLeaf({ root: "azozo", ending: "n" }, real), "x-Azozon");
    assert.equal(topicLeaf({ root: "azozo", ending: "ln" }, real), "x-Azozon.instance");
    assert.equal(topicLeaf({ root: "odoze", ending: "l" }, real), "x-dog");
    assert.equal(topicLeaf({ root: "odoze", ending: "l", plural: "x" }, real), "x-dog-x");
    assert.equal(topicLeaf({ root: "eduyo", ending: "l", built: "role", part: "z", reach: "u" }, real), "x-episode-agent-teach");
  });
  it("write a return on -r as the resume of its noun, a house name's by the name", () => {
    assert.equal(topicLeaf({ root: "azozo", ending: "r" }, real), "x-←Azozon");
    assert.equal(topicLeaf({ root: "odoze", ending: "r" }, real), "x-←dog");
  });
  it("put a topic word in the topic position, not among the linkers", () => {
    const words = { front: [], resumes: [], polar: [], linkers: [], topics: [] };
    const link = { kind: "linker", key: "unit:linker", values: { root: "odoze", ending: "l" } } as unknown as MeaningLink;
    assert.equal(LINKER_LINKS.value(link, words, real), true);
    assert.deepEqual(words, { front: [], resumes: [], polar: [], linkers: [], topics: ["x-dog"] });
  });
});
