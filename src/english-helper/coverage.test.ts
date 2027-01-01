import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { loadPromptContext } from "../parse/llm-examples.js";
import { morphGlossLine } from "../parse/morph-gloss.js";
import { lineLabels, ShownLabels, shownLabels } from "./coverage.js";
import { loadReference } from "./load.js";
import { checkpointItems } from "./test-sets.js";
import { ab } from "../ageben-marks.js";

// test-shard-group: doc-example-index

const tables = loadDefaultTables();
const { index } = loadPromptContext(tables);
const reference = loadReference(tables, index);

describe("the English helper's reference", () => {
  it("shows every word of an accepted answer to each English → Ageben checkpoint item", () => {
    const shown = shownLabels(reference);
    const items = checkpointItems();
    assert.ok(items.length > 400);
    const uncovered = items.flatMap(({ source, english, answers }) => {
      const missing = answers.map((a) => [...new Set(lineLabels(morphGlossLine(a, tables, { strict: true })).filter((l) => shown.cover(l) === "missing"))]);
      return missing.some((labels) => !labels.length) ? [] : [`${source}: ${missing[0]!.map((l) => `\`${l}\``).join(", ")} in the answer to "${english}"`];
    });
    assert.deepEqual(
      uncovered,
      [],
      "show each word below in an example of the section that teaches it, or in its cheat sheet row: a checkpoint asks for it, and nothing else shows it. " +
        "The English helper's prompt takes its words from those (docs/meta/procedures/english-helper.md#regression-net)",
    );
  });

  it("shows every word of every doc example", () => {
    const shown = shownLabels(reference);
    assert.deepEqual(index.filter((p) => lineLabels(p.gloss).some((l) => shown.cover(l) === "missing")).map((p) => p.source), []);
  });
});

describe("coverage of one label", () => {
  const shown = new ShownLabels(["dog", "teach", "learn", "leave"], ["role-agent-teach", "in-x-everything", "at-x-something", "#-e-1", "quite"]);
  const cases: [string, string, string][] = [
    ["quite", "label", "a word a row shows"],
    ["learn", "label", "a root's sense"],
    [ab("Ahelan", "Ahelan"), "label", "a name"],
    ["role-agent-learn", "shape", "a root in a shape shown with another"],
    ["at-x-everything", "shape", "a part shown elsewhere, in a frame shown with another part"],
    ["#-e-2", "shape", "another number in the same place"],
    ["role-patient-learn", "missing", "a part never shown"],
    ["dog-x-quite", "missing", "a frame never shown"],
  ];
  for (const [label, cover, why] of cases) it(`${label}: ${cover}, ${why}`, () => assert.equal(shown.cover(label), cover));

  it("reads a line's labels without prefixes, plural marks, resume arrows and quotes", () => {
    assert.deepEqual(lineLabels('z-dog-x | d-CITE["odoze"] | v-walk . z-←dog | [in | bl-house]'), ["dog", "CITE", "walk", "dog", "in", "house"]);
  });
});
