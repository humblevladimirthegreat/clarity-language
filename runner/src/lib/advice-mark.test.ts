import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

import { adviceMarkPath, readAdviceMark, setAdviceMark } from "./advice-mark.ts";

describe("advice mark", () => {
  it("sets the mark to now, reads it back, clears it, and reads a file with no time as none", () => {
    const root = mkdtempSync(join(tmpdir(), "advice-mark-"));
    try {
      const now = new Date("2026-12-17T15:05:00.000Z");
      assert.deepEqual(setAdviceMark(root, false), { ok: true, message: "no mark was set" });
      assert.deepEqual(setAdviceMark(root, true, now), { ok: true, message: "the advice on parallel measures from 2026-12-17T15:05:00.000Z" });
      assert.deepEqual(readAdviceMark(root), now);
      assert.deepEqual(setAdviceMark(root, false), { ok: true, message: "the advice on parallel reads the last 24 hours again" });
      assert.equal(readAdviceMark(root), null);
      setAdviceMark(root, true, now);
      writeFileSync(adviceMarkPath(root), "{ not json");
      assert.equal(readAdviceMark(root), null);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
