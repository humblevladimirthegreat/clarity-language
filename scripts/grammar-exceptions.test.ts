// The generated exceptions list (grammar-exceptions.ts): which way round a scope case is worded.
import assert from "node:assert/strict";
import { it } from "node:test";

import { GRAMMAR_FILES } from "../src/grammar/index.js";
import { grammarExceptions } from "./grammar-exceptions.js";

it("words a case where a member is over a family as the member covering it", () => {
  const lines = grammarExceptions(GRAMMAR_FILES).map((e) => `${e.row}: ${e.what}`);
  assert.ok(lines.includes("residue.former: covers occasion, wherever each sits"), "residue-and-former.md#former-climate");
  assert.ok(lines.includes("stance.channel: covers hinge, wherever each sits"), "evidentiality.md#evidence-clause");
});
