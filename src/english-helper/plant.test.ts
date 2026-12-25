import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { onEnding } from "../forms/word-endings.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { analyzeEnglish, type RootSuggestion } from "./analyze.js";
import { loadHelperData } from "./load.js";
import { plantErrors, plantFlagged } from "./plant.js";
import { verifyDraft } from "./verify.js";

// test-shard-group: english-helper-data

const tables = loadDefaultTables();
const data = loadHelperData();

const concrete = (stem: string) => onEnding(stem, ENDING.concrete);
const abstract = (stem: string) => onEnding(stem, ENDING.abstract);

const rootOf = (english: string, word: string, tier: string) =>
  analyzeEnglish(data, english)
    .clauses.flatMap((c) => c.slots)
    .find((s) => s.text === word)!
    .suggestions.find((s): s is RootSuggestion => s.kind === "lexicon" && s.tier === tier)!.form;

describe("plantErrors", () => {
  it("flips each passing word to the other side, and verify flags it", () => {
    const cat = rootOf("The cat sleeps.", "cat", "root");
    const sleep = rootOf("The cat sleeps.", "sleeps", "root");
    const answer = `${concrete(`z${cat}`)} ${concrete(`v${sleep}`)}.`;
    const plants = plantErrors(answer, verifyDraft("The cat sleeps.", answer, tables, data).words!);
    assert.deepEqual(
      plants.map((p) => [p.kind, p.draft]),
      [
        ["side", `${abstract(`z${cat}`)} ${concrete(`v${sleep}`)}.`],
        ["side", `${concrete(`z${cat}`)} ${abstract(`v${sleep}`)}.`],
      ],
    );
    for (const plant of plants) assert.equal(plantFlagged(verifyDraft("The cat sleeps.", plant.draft, tables, data), plant), true, plant.draft);
  });

  it("plants an alias on its other side", () => {
    const lucky = rootOf("I am lucky.", "lucky", "alias");
    const answer = abstract(`g${lucky}`);
    const [plant] = plantErrors(answer, verifyDraft("I am lucky.", answer, tables, data).words!);
    assert.deepEqual([plant?.kind, plant?.draft], ["alias-side", concrete(`g${lucky}`)]);
  });

  it("says nothing about a draft that does not parse", () => {
    const cat = rootOf("The cat sleeps.", "cat", "root");
    const plant = { kind: "side" as const, draft: `${abstract(`z${cat}`)} q.`, from: concrete(`z${cat}`), to: abstract(`z${cat}`), side: "concrete" as const };
    assert.equal(plantFlagged(verifyDraft("The cat sleeps.", plant.draft, tables, data), plant), undefined);
  });
});
