import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { parseCmuDict } from "./cmu-dict.ts";
import { parsePublishedCsv } from "./lexicon-search.ts";
import { onEnding } from "./forms/word-endings.ts";
import { ENDING } from "./grammar/jobs.generated.ts";
import { fullNameCitation, matchNamedRow, respellEnglishName } from "./name-respell.ts";
import { readFileSync } from "node:fs";
import { dataPath } from "./repo-paths.ts";
import { ab } from "./ageben-marks.js";

/** The pinned CMU dictionary's lines for the words these tests read, so they need no download. */
const cmu = parseCmuDict([
  "japan JH AH0 P AE1 N",
  "new N UW1",
  "new(2) N Y UW1",
  "owen OW1 AH0 N",
  "sam S AE1 M",
  "zealand Z IY1 L AH0 N D",
].join("\n"));
const rows = parsePublishedCsv(readFileSync(dataPath("lexicon-published.csv"), "utf8"));

/** The result with its published row cut to the row's root. */
function respell(name: string, dict: typeof cmu | null) {
  const result = respellEnglishName(name, dict, rows);
  return { ...result, published: result.published?.root ?? null };
}

const spelled = (source: string, root: string, via = "cmu") => ({ source, root, citation: onEnding(root, ENDING.named), via });

describe("respellEnglishName", () => {
  it("matches convert-word --kind named for a country already in the lexicon", () => {
    assert.deepEqual(respell("Japan", cmu), { query: "Japan", whole: spelled("Japan", "azabana"), fullName: undefined, published: "azabana" });
  });

  it("respells a person name that is not in the lexicon", () => {
    assert.deepEqual(respell("Sam", cmu), { query: "Sam", whole: spelled("Sam", "azamana"), fullName: undefined, published: null });
  });

  it("offers given + family when the input is two words and not a published place", () => {
    assert.deepEqual(respell("Sam Owen", cmu), {
      query: "Sam Owen",
      whole: spelled("Sam Owen", "azamowana"),
      fullName: { given: spelled("Sam", "azamana"), family: [spelled("Owen", "owanana")] },
      published: null,
    });
  });

  it("joins New Zealand as one published place, not a full name", () => {
    assert.deepEqual(respell("New Zealand", cmu), { query: "New Zealand", whole: spelled("New Zealand", "unuzelanda"), fullName: undefined, published: "unuzelanda" });
  });

  it("writes a full name as the given name, then each family name as an adjective", () => {
    const { fullName } = respell("Sam Owen", cmu);
    assert.equal(fullName && fullNameCitation(fullName), ab("azamanan gowananan"));
  });

  it("falls back to letters when CMU is missing", () => {
    assert.deepEqual(respell("Sam", null), { query: "Sam", whole: spelled("Sam", "azamana", "letters"), fullName: undefined, published: null });
  });
});

describe("matchNamedRow", () => {
  it("finds a flag row from the place label", () => {
    const row = matchNamedRow("france", rows);
    assert.equal(row?.root, "avranza");
  });
});
