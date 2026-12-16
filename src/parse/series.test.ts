import assert from "node:assert/strict";
import { it } from "node:test";

import { stackKind } from "./enforce-act.js";
import { parseWord } from "./word.js";
import type { LexWord } from "./types.js";

function act(raw: string): LexWord {
  return parseWord(raw) as LexWord;
}

it("stackKind reads a statement over a question as rhetorical, a question over a statement as a quiz, a doubled act as emphatic", () => {
  const pairs = [
    ["yal", "yel"],
    ["yel", "yal"],
    ["yol", "yol"],
    ["yol", "yel"],
  ];
  assert.deepEqual(
    pairs.map(([outer, inner]) => stackKind(act(outer!), act(inner!))),
    ["rhetorical", "quiz", "emphatic", "stack"],
  );
});
