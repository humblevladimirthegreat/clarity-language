/**
 * A resume on **-r** (terms.ts `resumeLeaf`): `←` and the label of the word it resumes, whatever kind of word that is,
 * as the morph line glosses it, and not its root's on **-l** (glosses.md#round-trip); each spelled after the turn's
 * earlier line (say-people-places.md).
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { morphGlossLine } from "../parse/morph-gloss.js";
import { readTurn } from "../round-trip/corpus.js";
import { project } from "./meaning.js";
import { realizeTurn } from "./realize-turn.js";

const tables = loadDefaultTables();

/** Each reading of a text realized after the turn's earlier lines, joined back into one turn, with its gloss. */
function inTurn(text: string): { ageben: string; gloss: string } {
  const out = realizeTurn(project(readTurn(text, tables), tables), tables).map((line) => ("ageben" in line ? line : { ageben: line.gap.detail, gloss: line.gap.detail }));
  return { ageben: out.map((line) => line.ageben).join(" "), gloss: out.map((line) => line.gloss).join(" . ") };
}

const VERY = "zarowel welazem gerulol.";
const LIKE = "zalazun hewem blazozon vemowul.";
const THEREFORE = "zazozon vowurol. xahom zalazun veruvol.";
const MEMORY = "zazozon dalazun vevum vul.";

/** Each kind of word whose label is not its root's on **-l**, by the resume on each letter that had the root's. */
const RESUMED: [label: string, before: string, resumes: string[]][] = [
  ["very", VERY, ["zalazun velazer.", "zazozon thelazer varowem."]],
  ["like", LIKE, ["zewer vozumul.", "zahelan dewer vayebel.", "zahelan gawem blewer.", "zahelan vewer.", "zahelan thewer varowem.", "yewer."]],
  [
    "therefore",
    THEREFORE,
    ["zahor vozumul.", "zahelan dahor vayebel.", "zahelan gawem blahor.", "zahelan vahor.", "zuzewel gahor.", "zahelan hahor varowem.", "zahelan thahor varowem.", "yahor."],
  ],
  ["memory", MEMORY, ["zevur gubedem.", "zahelan devur vayebel.", "zahelan vevur.", "zahelan hevur varowem.", "yevur."]],
];

/** The page examples whose resume had its root's label: say-people-places.md, say-reasons.md and, last, roles.md. */
const PAGES = [
  "zalazun dazurom vayebel. zazozon vowurol hazuror.",
  "zazozon dalazun vevum vul. zevur gubedem.",
  "zalazun danal vewal bazozon. zazozon dewar vayebel.",
  "zazozon varowem. zalazun harower vemowul.",
  "zalazun hewem blazozon vemowul. zahelan dewer vayebel.",
  "zalazun hewem blazozon vemowul. zahelan vewer.",
  "zalazun hewem blazozon vemowul. yewer.",
  "zalazun venumul. zalazun denumur vanam theyomalazun.",
  "zazozon gawem blalazun. zwubawer veruvol.",
];

/** Other resumes the one leaf writes: on the letters that were right, of a resume, pinned, with a tone mark, in a holder. */
const OTHERS = [
  `${VERY} zuzewel ?gelazer.`,
  `${VERY} zalazun delazer vayebel. zazozon delazer vayebel.`,
  `${LIKE} zuzewel gewer.`,
  `${LIKE} zarowel wewer gelazem.`,
  `${LIKE} zahelan hewer varowem.`,
  // On the relation word's own letter the resume has its noun again, with no word for it.
  `${LIKE} zahelan varowem vul hewer.`,
  "zazozon hewel blalazun vowurol. zahelan welazem hewer vowurol.",
  "zazozon hanem blalazun vowurol. zahelan haner vowurol.",
  "zazozon hohom blohahal vowurol. zahelan hohor vowurol.",
  "zazozon gewem blalazun. zahelan gewer.",
  "zazozon dodozel gulom blohahal vayebel. zahelan dodozel gulor vayebel.",
  "zazozon wewem blalazun gelazem. zahelan wewer gelazem.",
  `${THEREFORE} xahor zahelan varowem. xahor zazozon vowurol.`,
  `${MEMORY} zevur gubedem. zalazun devur vayebel.`,
  "zazozon gawem blalazun. zahelan gwubawer.",
  "zodozel vowurol. zazozon dodozerl vayebel.",
  "zazozon vowurol. zalazun theyomazozor vudurul.",
];

const resumesIn = (gloss: string): string[] => gloss.match(/[^\s|[\]]*←[^\s|[\]]*/g) ?? [];

describe("a resume of a word whose label is not its root's", () => {
  for (const [label, before, resumes] of RESUMED) {
    it(`glosses as ←${label} on each letter, as the morph line does`, () => {
      for (const resume of resumes) {
        const text = `${before} ${resume}`;
        const out = inTurn(text);
        assert.equal(out.ageben, text);
        assert.equal(out.gloss, morphGlossLine(text, tables), text);
        assert.match(out.gloss, new RegExp(`-←${label}(?![\\w-])`), text);
      }
    });
  }
  it("glosses each page example's resume as the morph line does", () => {
    for (const text of PAGES) {
      const { gloss } = inTurn(text);
      const want = resumesIn(morphGlossLine(text, tables));
      assert.equal(want.length, 1, text);
      assert.deepEqual(resumesIn(gloss), want, text);
    }
  });
  it("glosses a resume of a resume, a pinned one, a marked one, a role word and a holder by the same leaf", () => {
    for (const text of OTHERS) {
      const out = inTurn(text);
      assert.equal(out.ageben, text);
      assert.equal(out.gloss, morphGlossLine(text, tables), text);
    }
  });
});
