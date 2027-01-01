import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { ClassifyTables } from "../parse/classify.js";
import type { LinkWords } from "./body-order.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { LINKER_LINKS, topicLeaf } from "./link-linker.js";
import type { MeaningLink } from "./meaning.js";
import { ab } from "../ageben-marks.js";

const tables = {} as ClassifyTables;

/** The linker realizer's verdict and the linker words it wrote. */
function run(values: object | undefined): { done: boolean; linkers: string[] } {
  const words: Pick<LinkWords, "front" | "resumes" | "polar" | "linkers"> = { front: [], resumes: [], polar: [], linkers: [] };
  const link = { kind: "linker", key: "unit:linker", ...(values ? { values } : {}) } as unknown as MeaningLink;
  const done = LINKER_LINKS.value(link, words, tables);
  return { done, linkers: words.linkers };
}

describe("sentence linker links", () => {
  it(ab("write the linker's gloss as an /x/ word, one resumed on -r by the gloss it resumes, and leave one with no gloss to the noRule gap", "-r"), () => {
    const cases: [object | undefined, { done: boolean; linkers: string[] }][] = [
      [{ ending: "abstract", gloss: "however" }, { done: true, linkers: ["x-however"] }],
      // sentence-linkers.md#sentence-linkers
      [{ ending: "resume", gloss: "therefore" }, { done: true, linkers: ["x-←therefore"] }],
      [undefined, { done: false, linkers: [] }],
    ];
    assert.deepEqual(cases.map(([values]) => run(values)), cases.map(([, out]) => out));
  });
  it("write a number linker by its number, in a later sentence (a link to the one before) as in the first (number-roles.md#number-as-discourse-marker-by-marker)", () => {
    const number = { number: "#2", marker: "#", ending: "concrete" };
    const write = (to?: string): string[] => {
      const words = { front: [], resumes: [], polar: [], linkers: [] };
      const link = { kind: "linker", key: "unit:linker", values: number, ...(to ? { to } : {}) } as unknown as MeaningLink;
      assert.equal(LINKER_LINKS.value(link, words, tables), true);
      return words.linkers;
    };
    assert.deepEqual([write(), write("t:0.0")], [["x-2nd"], ["x-2nd"]]);
  });
});

describe("topic words", () => {
  const real = loadDefaultTables();
  it(ab("write an introduce on its noun's ending, a name on -n and -ln, a built noun, and a return on -r as its noun's resume, a house name's by the name", "-n", "-ln", "-r"), () => {
    const cases: [Record<string, string>, string][] = [
      [{ root: "azozo", ending: "named" }, ab("x-Azozon", "Azozon")],
      [{ root: "azozo", ending: "nameInstance" }, ab("x-Azozon.instance", "Azozon")],
      [{ root: "odoze", ending: "concrete" }, "x-dog"],
      [{ root: "odoze", ending: "concrete", plural: "x" }, "x-dog-x"],
      [{ root: "eduyo", ending: "concrete", built: "role", part: "subject", reach: "close" }, "x-episode-agent-teach"],
      [{ root: "azozo", ending: "resume" }, ab("x-←Azozon", "Azozon")],
      [{ root: "odoze", ending: "resume" }, "x-←dog"],
      [{ root: "aho", ending: "resume" }, "x-←east"],
    ];
    assert.deepEqual(cases.map(([values]) => topicLeaf({ values }, real)), cases.map(([, out]) => out));
  });
  it("put a topic word where a sentence linker goes, the place of the sentence's one /x/ word (topic.md#topic)", () => {
    const words = { front: [], resumes: [], polar: [], linkers: [] };
    const link = { kind: "linker", key: "unit:linker", values: { root: "odoze", ending: "concrete" } } as unknown as MeaningLink;
    assert.equal(LINKER_LINKS.value(link, words, real), true);
    assert.deepEqual(words, { front: [], resumes: [], polar: [], linkers: ["x-dog"] });
  });
});
