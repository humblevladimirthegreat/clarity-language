/**
 * The variant corpus (docs/meta/realizer.md#variants): slot domains collected from parsed words, and one example's
 * variants made with the `find --map` letter-slot maps, kept when they read, deduped by gloss and capped. The variant
 * run and its ratchet are `npm run round-trip -- --variants`, too slow for this file.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { project } from "../realize/meaning.js";
import { buildLog } from "../interpret/log.js";
import { parseWithTables } from "../parse/parse-core.js";
import { oneTurnParse, readTurn, TurnRejected, type CorpusEntry } from "./corpus.js";
import { exampleVariants, slotDomains, variantOf } from "./variants.js";

const tables = loadDefaultTables();
const entryOf = (ageben: string): CorpusEntry => {
  const readings = readTurn(ageben, tables);
  return { ageben, source: "t", readings, meanings: project(readings, tables) };
};

describe("variant corpus", () => {
  const domains = slotDomains(["zexual blohahal vezuvel.", "zexal blohahal vezuvel."], tables);

  it("collects each slot's values over the parsed words, by field and family kind", () => {
    const series = [...domains].filter(([key]) => key.startsWith("series|"));
    assert.deepEqual(series.map(([, values]) => values), [["a", "ua"]]);
  });

  it("changes one word's slot to each other value in its domain, marking the change in the source", () => {
    const variants = exampleVariants(entryOf("zexual blohahal vezuvel."), domains, tables);
    assert.deepEqual(
      variants.map((v) => [v.ageben, v.source, v.original, v.gloss, v.meanings.length]),
      [["zexal blohahal vezuvel.", "t (zexual series ua→a)", "zexual blohahal vezuvel.", "[z-at-x-none | bl-house] | v-sleep", 1]],
    );
  });

  it("keeps a gloss once, and at most the cap per example", () => {
    const seen = new Set<string>();
    assert.equal(exampleVariants(entryOf("zexual blohahal vezuvel."), domains, tables, seen).length, 1);
    assert.equal(exampleVariants(entryOf("zexual blohahal vezuvel."), domains, tables, seen).length, 0);
    assert.equal(exampleVariants(entryOf("zexual blohahal vezuvel."), domains, tables, new Set(), 0).length, 0);
  });

  it("makes no variant of a candidate the parser rejects", () => {
    assert.equal(variantOf(entryOf("zexual blohahal vezuvel."), { text: "qqq.", change: "t" }, tables), undefined);
  });
});

describe("one turn's parse", () => {
  const text = "zexual blohahal vezuvel. zexal blohahal vezuvel.";

  it("serves the parse with one speaker from the parse with none, as a fresh parse makes it", () => {
    const { parse, plain } = oneTurnParse(tables);
    assert.deepEqual(parse(text, tables), parseWithTables(text, tables));
    assert.equal(plain()?.text, text);
    assert.deepEqual(parse(text, tables, { speakers: ["A", "A"] }), parseWithTables(text, tables, { speakers: ["A", "A"] }));
  });

  it("parses fresh for two speakers or another text", () => {
    const { parse } = oneTurnParse(tables);
    parse(text, tables);
    assert.deepEqual(parse(text, tables, { speakers: ["A", "B"] }), parseWithTables(text, tables, { speakers: ["A", "B"] }));
    assert.deepEqual(parse("zexal blohahal vezuvel.", tables, { speakers: ["A"] }), parseWithTables("zexal blohahal vezuvel.", tables, { speakers: ["A"] }));
  });

  it("rejects a turn as the log rejects it", () => {
    const error = buildLog([{ speaker: "A", at: 0, text: "qqq." }], tables).rejected[0]!.error.split("\n")[0];
    assert.throws(() => readTurn("qqq.", tables), (e) => e instanceof TurnRejected && e.message === error);
  });
});
