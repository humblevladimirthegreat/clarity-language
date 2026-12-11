import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { assertNever, invariant } from "./assert.js";

describe("assertNever", () => {
  it("throws naming the value it was handed", () => {
    assert.throws(() => assertNever("stray" as never, "kind"), /unexpected kind: "stray"/);
  });

  it("names a value JSON cannot show", () => {
    const cycle: Record<string, unknown> = {};
    cycle["self"] = cycle;
    assert.throws(() => assertNever(cycle as never), /unexpected value: \[object Object\]/);
  });
});

describe("invariant", () => {
  it("passes when the condition holds", () => {
    assert.doesNotThrow(() => invariant(1 + 1 === 2, "arithmetic"));
  });

  it("throws its message when the condition fails", () => {
    assert.throws(() => invariant(false, "no row for x"), /^Error: no row for x$/);
    assert.throws(() => invariant(undefined, () => "built lazily"), /built lazily/);
  });
});
