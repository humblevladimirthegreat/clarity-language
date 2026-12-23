import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { LinesBinding } from "./manifest.js";
import { linesOf } from "./values.js";

const LINES: LinesBinding = { under: "path", kinds: { "[FILE] ": "file", "[DIR] ": "folder" } };

describe("linesOf", () => {
  it("gives a value a line, with its kind, under the folder asked about", () => {
    const listed = [{ value: "[FILE] a b.txt\n[DIR] c" }];
    assert.deepEqual(linesOf(listed, LINES, { path: "x/" }), { ok: true, values: [{ value: "x/a b.txt", resource: "file" }, { value: "x/c", resource: "folder" }] });
    assert.deepEqual(linesOf(listed, { kinds: LINES.kinds }, {}), { ok: true, values: [{ value: "a b.txt", resource: "file" }, { value: "c", resource: "folder" }] });
    assert.deepEqual(linesOf([{ value: "" }], LINES, { path: "x" }), { ok: true, values: [] });
  });

  it("refuses a text with a line it does not read", () => {
    assert.deepEqual(linesOf([{ value: "[FILE] a\nb" }], LINES, { path: "x" }), { ok: false, reason: 'it gave the line "b", which its binding does not read' });
  });
});
