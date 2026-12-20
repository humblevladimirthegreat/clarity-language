// The generated word grammar against the grammar it replaced (grammar-tables.md#word-grammar): the parser as story
// `forms-word-gen-words` left it, with the number body hand-written, kept in `word-kept.peggy` until story
// `forms-number-shapes` lands, and the template with every shape rule generated, the number body's too, read every
// string of the differential test (word-diff.ts) alike, rejections and their messages too.
import assert from "node:assert/strict";
import { join } from "node:path";
import { describe, it } from "node:test";

import { readRequired } from "../fs-required.js";
import { REPO_ROOT } from "../repo-paths.js";
import { diffWordGrammars, formatWordDifference } from "./word-diff.js";

const grammar = (file: string): string => readRequired(join(REPO_ROOT, "src/parse", file));

describe("the generated word grammar", () => {
  it("reads every string as the hand-written grammar it replaced", () => {
    const { differences } = diffWordGrammars(grammar("word-kept.peggy"), grammar("word.peggy"), { limit: 10 });
    assert.deepEqual(differences.map(formatWordDifference), []);
  });
});
