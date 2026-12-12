import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, describe, it } from "node:test";

import { jsonlEntries, parseJsonl, readJsonl } from "./jsonl.ts";

describe("parseJsonl", () => {
  it("reads one record per line, with or without a final newline", () => {
    assert.deepEqual(parseJsonl('{"a":1}\n{"a":2}\n', "x.jsonl"), [{ a: 1 }, { a: 2 }]);
    assert.deepEqual(parseJsonl('{"a":1}\r\n{"a":2}', "x.jsonl"), [{ a: 1 }, { a: 2 }]);
    assert.deepEqual(parseJsonl("", "x.jsonl"), []);
  });

  it("drops a cut-off last line", () => {
    assert.deepEqual(parseJsonl('{"a":1}\n{"a":', "x.jsonl"), [{ a: 1 }]);
  });

  it("drops the NUL bytes a crash left mid-file, alone on a line or before the next record", () => {
    assert.deepEqual(parseJsonl(`{"a":1}\n${"\0".repeat(5)}\n{"a":3}\n`, "x.jsonl"), [{ a: 1 }, { a: 3 }]);
    assert.deepEqual(parseJsonl(`{"a":1}\n${"\0".repeat(5)}{"a":2}\n{"a":3}\n`, "x.jsonl"), [{ a: 1 }, { a: 2 }, { a: 3 }]);
    assert.throws(() => parseJsonl('{"a":1}\n\0{"a":\n{"a":3}\n', "x.jsonl"), /x\.jsonl:2: not a JSON line/);
  });

  it("keeps the record a crash's next append left after a cut-off one on the same line", () => {
    assert.deepEqual(parseJsonl('{"a":1}\n{"b":{"c":"cut{"a":2,"d":{"e":3}}\n{"a":4}\n', "x.jsonl"), [{ a: 1 }, { a: 2, d: { e: 3 } }, { a: 4 }]);
    assert.deepEqual(
      jsonlEntries(`${"\0".repeat(3)}{"a":1}\n{"b":"cut{"a":2}\n`, "x.jsonl").map((e) => e.line),
      ['{"a":1}', '{"a":2}'],
    );
  });

  it("throws naming the file and line on a bad line before the last", () => {
    assert.throws(() => parseJsonl('{"a":1}\n{"a":\n{"a":3}\n', "run.jsonl"), /^Error: run\.jsonl:2: not a JSON line: /);
  });

  it("throws on a bad last line that ends in a newline, and on a blank line", () => {
    assert.throws(() => parseJsonl('{"a":1}\n{"a":\n', "run.jsonl"), /run\.jsonl:2: not a JSON line/);
    assert.throws(() => parseJsonl('{"a":1}\n\n{"a":3}\n', "run.jsonl"), /run\.jsonl:2: not a JSON line/);
  });
});

describe("readJsonl", () => {
  const root = mkdtempSync(join(tmpdir(), "jsonl-"));
  after(() => rmSync(root, { recursive: true, force: true }));

  it("reads a file", () => {
    const path = join(root, "log.jsonl");
    writeFileSync(path, '{"a":1}\n');
    assert.deepEqual(readJsonl(path), [{ a: 1 }]);
  });

  it("throws naming a missing file", () => {
    const path = join(root, "none.jsonl");
    assert.throws(() => readJsonl(path), (error: Error) => error.message.startsWith(`cannot read ${path}: `));
  });
});
