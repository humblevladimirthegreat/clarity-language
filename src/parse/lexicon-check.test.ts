import assert from "node:assert/strict";
import { it } from "node:test";

import { parse } from "./index.js";
import { loadDefaultTables } from "./default-tables.js";
import { isPlainEnding, onEnding } from "../forms/word-endings.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { type UnknownWord, unknownWords } from "./lexicon-check.js";
import { ab } from "../ageben-marks.js";

// Roots are picked from the lexicon, so a retie that respells them leaves these cases standing.
const tables = loadDefaultTables();
const FIVE = /^[aeou][^aeou][aeou][^aeou][aeou]$/;
const fives = [...tables.published.keys()].filter((root) => FIVE.test(root));
/** A stem `left + l + right` that is no lexicon word and has only that split: no other join letter follows a published prefix. */
function unlistedStem(): { left: string; right: string; stem: string } {
  for (const left of fives) {
    for (const right of fives) {
      const stem = `${onEnding(left, ENDING.concrete)}${right}`;
      if (tables.published.has(stem) || tables.compounds.has(stem)) continue;
      const otherSplit = [...stem].some((letter, i) => i !== left.length && isPlainEnding(letter) && tables.published.has(stem.slice(0, i)));
      if (!otherSplit) return { left, right, stem };
    }
  }
  throw new Error("no unlisted two-root stem in the lexicon");
}
const unlisted = unlistedStem();
const listedStem = [...tables.compounds.keys()][0]!;
/** A root-shaped spelling with no join letter (so no split) that the lexicon does not publish. */
const nonsense = ["ababa", "ebebe", "ododo", "ugugu"].find((root) => !tables.published.has(root))!;

it("unknownWords reports each word the lexicon does not know, with its compound split", () => {
  const { left, right, stem } = unlisted;
  const cases: [string, UnknownWord[]][] = [
    [ab(`z${onEnding(stem, ENDING.concrete)} vowurol.`), [{ raw: `z${onEnding(stem, ENDING.concrete)}`, maybeCompound: [`${left}+${onEnding("", ENDING.concrete)}+${right}`] }]],
    // A listed compound stem, or a role compound on one or on an ordinary compound of listed roots, is known.
    [ab(`z${onEnding(listedStem, ENDING.concrete)} vowurol.`), []],
    [ab(`zwuz${onEnding(listedStem, ENDING.concrete)} varuyol.`, "varuyol."), []],
    [ab(`zwuz${fives[0]}x${onEnding(fives[1]!, ENDING.concrete)} varuyol.`, "varuyol."), []],
    [ab(`zwuz${onEnding(stem, ENDING.concrete)} varuyol.`, "varuyol."), [{ raw: `zwuz${onEnding(stem, ENDING.concrete)}`, maybeCompound: [] }]],
    // A nonsense root splits nowhere.
    [ab(`z${onEnding(nonsense, ENDING.concrete)} vowurol.`), [{ raw: `z${onEnding(nonsense, ENDING.concrete)}`, maybeCompound: [] }]],
    // An opaque span is skipped; a cite is checked by its words, not as a whole.
    [ab("zazozon d<kimchi> vowurol."), []],
    [ab("zazozon d[zalazun vozuyel. zahelan vowurol.] vezuyol."), []],
    [ab(`zazozon d[z${onEnding(nonsense, ENDING.concrete)} vowurol] vezuyol.`), [{ raw: `z${onEnding(nonsense, ENDING.concrete)}`, maybeCompound: [] }]],
  ];
  assert.deepEqual(
    cases.map(([text]) => [text, unknownWords(parse(text))]),
    cases,
  );
});
