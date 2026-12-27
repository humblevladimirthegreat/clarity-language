import assert from "node:assert/strict";
import { mkdtempSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { hash, NO_PASSES, type Passes } from "./claims-run.ts";
import { sharedPasses, sharePasses } from "./claims-store.ts";

const passes = (...keys: string[]): Passes => ({ claims: Object.fromEntries(keys.map((key) => [key, { tried: 1, quick: `q${key}` }])), sentences: keys.map((key) => `s${key}`) });

test("a checkout finds what another tried on the same parser, and nothing of another parser's", () => {
  const dir = mkdtempSync(join(tmpdir(), "claims-store-"));
  assert.deepEqual(sharedPasses(dir, "p"), NO_PASSES);
  sharePasses(dir, "p", passes("a", "b"));
  // A second checkout's passes join the first's, and take none of them away.
  sharePasses(dir, "p", passes("b", "c"));
  assert.deepEqual(sharedPasses(dir, "p"), passes("a", "b", "c"));
  assert.deepEqual(sharedPasses(dir, "q"), NO_PASSES);
  assert.deepEqual(readdirSync(dir), [`${hash("p")}.json`]);
});

test("with no store, or a file that holds no passes, nothing is shared and nothing fails", () => {
  sharePasses(undefined, "p", passes("a"));
  assert.deepEqual(sharedPasses(undefined, "p"), NO_PASSES);
  const dir = mkdtempSync(join(tmpdir(), "claims-store-"));
  for (const text of ["{", "{\"abc\":12}"]) {
    writeFileSync(join(dir, `${hash("p")}.json`), text);
    assert.deepEqual(sharedPasses(dir, "p"), NO_PASSES);
  }
});
