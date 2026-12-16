import assert from "node:assert/strict";
import { it } from "node:test";

import { parse } from "./index.js";
import { loadDefaultTables } from "./default-tables.js";
import { type UnknownWord, unknownWords } from "./lexicon-check.js";

// Roots are picked from the lexicon, so a retie that respells them leaves these cases standing.
const tables = loadDefaultTables();
const FIVE = /^[aeou][^aeou][aeou][^aeou][aeou]$/;
const fives = [...tables.published.keys()].filter((root) => FIVE.test(root));
/** A stem `left + l + right` that is no lexicon word and has only that split: no other join letter follows a published prefix. */
function unlistedStem(): { left: string; right: string; stem: string } {
  for (const left of fives) {
    for (const right of fives) {
      const stem = `${left}l${right}`;
      if (tables.published.has(stem) || tables.compounds.has(stem)) continue;
      const otherSplit = [...stem].some((letter, i) => i !== left.length && "lmnr".includes(letter) && tables.published.has(stem.slice(0, i)));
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
    [`z${stem}l vowurol.`, [{ raw: `z${stem}l`, maybeCompound: [`${left}+l+${right}`] }]],
    // A listed compound stem, or a role compound on one or on an ordinary compound of listed roots, is known.
    [`z${listedStem}l vowurol.`, []],
    [`zwuz${listedStem}l varuyol.`, []],
    [`zwuz${fives[0]}x${fives[1]}l varuyol.`, []],
    [`zwuz${stem}l varuyol.`, [{ raw: `zwuz${stem}l`, maybeCompound: [] }]],
    // A nonsense root splits nowhere.
    [`z${nonsense}l vowurol.`, [{ raw: `z${nonsense}l`, maybeCompound: [] }]],
    // An opaque span is skipped; a cite is checked by its words, not as a whole.
    ["zazozon d<kimchi> vowurol.", []],
    ["zazozon d[zalazun vozuyel. zahelan vowurol.] vezuyol.", []],
    [`zazozon d[z${nonsense}l vowurol] vezuyol.`, [{ raw: `z${nonsense}l`, maybeCompound: [] }]],
  ];
  assert.deepEqual(
    cases.map(([text]) => [text, unknownWords(parse(text))]),
    cases,
  );
});
