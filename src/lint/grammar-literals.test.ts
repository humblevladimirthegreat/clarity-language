/** Tests for src/lint/grammar-literals.ts on fixture source strings. */

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { inGrammarLiteralScope, lintGrammarLiterals, lintGrammarSource } from "./grammar-literals.ts";

const messages = (text: string): string[] =>
  lintGrammarSource("src/grammar/fixture.ts", text).map(({ line, message }) => `${line}: ${message}`);

describe("grammar-literals", () => {
  it("accepts type imports and exported literal constants with satisfies", () => {
    const text = [
      'import type { GrammarFile } from "./types.js";',
      'import { type Slot } from "./types.js";',
      "// a comment",
      "export const SLOT = { letters: [\"z\", \"d\"], count: -1, open: true, none: null } satisfies Slot;",
      "export const grammar = {",
      "  page: \"bars.md\",",
      "  file: `bars`,",
      "  rows: [SLOT, ...[\"x\"]],",
      "  more: { ...SLOT, slot: SLOT.letters },",
      "} as const satisfies GrammarFile;",
    ].join("\n");
    assert.deepEqual(messages(text), []);
  });

  it("reports functions, calls, templates with ${, computed spreads and keys, and code statements", () => {
    const text = [
      'import { check } from "./check.js";',
      "export const A = { f: () => 1, g() { return 2; } } satisfies X;",
      "export const B = [make(), new Set()] satisfies X;",
      "export const C = { t: `a${1}`, [key]: 1, ...build() } satisfies X;",
      "export const D = { a: 1 };",
      "const E = 1 satisfies number;",
      "export function f() {}",
      "export const F = 1 + 2 satisfies number;",
    ].join("\n");
    assert.deepEqual(messages(text), [
      "1: only type imports are allowed",
      "2: a function is not a literal",
      "2: a method or accessor is a function, not a literal",
      "3: a call is not a literal",
      "3: a call is not a literal",
      "4: a template with `${` is not a literal",
      "4: a computed key is not a literal",
      "4: a spread of a computed value is not a literal",
      "5: the value must end in `satisfies <Type>`",
      "6: a value must be `export const`",
      "7: only type imports and `export const NAME = <literal> satisfies <Type>` are allowed",
      "8: a BinaryExpression is not a literal",
    ]);
  });

  it("scopes out the files that may hold code, generated files and tests", () => {
    for (const name of ["types.ts", "index.ts", "check.ts", "render.ts", "sets.generated.ts", "bars.test.ts", "a.md"])
      assert.equal(inGrammarLiteralScope(`src/grammar/${name}`), false, name);
    assert.equal(inGrammarLiteralScope("src/grammar/bars.ts"), true);
  });

  it("finds nothing in the repo's grammar files", () => {
    assert.deepEqual(lintGrammarLiterals(), []);
  });
});
