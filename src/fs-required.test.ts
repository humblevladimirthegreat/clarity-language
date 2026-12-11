import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, describe, it } from "node:test";

import { listDirRequired, readRequired } from "./fs-required.js";

const root = mkdtempSync(join(tmpdir(), "fs-required-"));
after(() => rmSync(root, { recursive: true, force: true }));
writeFileSync(join(root, "a.txt"), "text");
mkdirSync(join(root, "sub"));

describe("readRequired", () => {
  it("reads a file", () => {
    assert.equal(readRequired(join(root, "a.txt")), "text");
  });

  it("throws naming the path of a missing file", () => {
    const path = join(root, "missing.txt");
    assert.throws(() => readRequired(path), (error: Error) => error.message.startsWith(`cannot read ${path}: `) && /ENOENT/.test(error.message));
  });

  it("throws naming the path of a folder", () => {
    const path = join(root, "sub");
    assert.throws(() => readRequired(path), (error: Error) => error.message.startsWith(`cannot read ${path}: `));
  });
});

describe("listDirRequired", () => {
  it("lists a folder", () => {
    assert.deepEqual(listDirRequired(root).sort(), ["a.txt", "sub"]);
  });

  it("throws naming the path of a missing folder or a file", () => {
    for (const path of [join(root, "none"), join(root, "a.txt")]) {
      assert.throws(() => listDirRequired(path), (error: Error) => error.message.startsWith(`cannot list ${path}: `));
    }
  });
});
