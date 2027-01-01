// Every word built from slot values parses or fails with a rejection id: a role letter (`form.roleLetter`), a join or
// restrictor series (`parser.JOIN_SERIES`) and an ending (`parser.WORD_ENDING_CONSTRUCTIONS`), in each place of a
// clause. A rejection with no id (a word the word grammar has no alternative for, or a sentence the parser stops in)
// tells the reader *not a word* or *not a sentence* where a row should say what is wrong, so each such form names the
// row it lacks.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { ConstructionError } from "../parse/enforce.js";
import { parseWithTables } from "../parse/parse-core.js";
import { isParseRejection } from "../parse/try-parse.js";
import { ROLE_LETTER_FORMS } from "./forms/role-letter.js";
import { membersOf } from "./sets.generated.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
const LETTERS = ROLE_LETTER_FORMS.members.map((member) => member.form);
const SERIES = membersOf("parser.JOIN_SERIES");
const ENDINGS = membersOf("parser.WORD_ENDING_CONSTRUCTIONS");

/** The places a word stands in: opening the clause, between two units, closing it, and before an adjective (where a `/w/` word grades). */
const FRAMES: Record<string, (word: string) => string> = {
  "before the subject": (word) => ab(`${word} zazozon vowurol.`),
  "between the subject and the verb": (word) => ab(`zazozon ${word} vowurol.`),
  "after the verb": (word) => ab(`zazozon vowurol ${word}.`),
  "before an adjective": (word) => ab(`zazozon ${word} guzemel.`),
};

// The sentence parser builds on its first parse: the shard's setup, not the first test's.
before(() => void parseWithTables(ab("zazozon vowurol."), tables));

/** The sentences of one frame rejected with no id, each with its error's class. A crash is no rejection: it throws. */
function rejectedWithNoId(frame: (word: string) => string): string[] {
  const found: string[] = [];
  for (const letter of LETTERS) {
    for (const series of SERIES) {
      for (const ending of ENDINGS) {
        const text = frame(`${letter}${series}${ending}`);
        try {
          parseWithTables(text, tables);
        } catch (error) {
          if (!isParseRejection(error)) throw error;
          if (!(error instanceof ConstructionError)) found.push(`${text} (${(error as Error).constructor.name})`);
        }
      }
    }
  }
  return found;
}

describe("a word built from slot values", () => {
  for (const [place, frame] of Object.entries(FRAMES)) {
    it(`${place}: parses or fails with a rejection id`, () => assert.deepEqual(rejectedWithNoId(frame), []));
  }
});
