import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, describe, it } from "node:test";

import { hasErrnoCode, listDirRequired, readRequired } from "./fs-required.js";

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

describe("hasErrnoCode", () => {
  it("is true for a system error with one of the codes, false for another code or a value with none", () => {
    let missing: unknown;
    try {
      readRequired(join(root, "missing.txt"));
    } catch (error) {
      missing = (error as Error).cause;
    }
    assert.equal(hasErrnoCode(missing, "ENOENT"), true);
    assert.equal(hasErrnoCode(missing, "ESRCH", "ENOENT"), true);
    assert.equal(hasErrnoCode(missing, "EACCES"), false);
    assert.equal(hasErrnoCode(missing), false);
    for (const value of [undefined, null, "ENOENT", new Error("ENOENT"), { code: 2 }]) assert.equal(hasErrnoCode(value, "ENOENT"), false, String(value));
  });
});
