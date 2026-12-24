/** Tests for scripts/lib/failed-log.ts. */
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

import { keepFailedLog } from "./failed-log.ts";

describe("keepFailedLog", () => {
  it("keeps the failed run's log when the next run replaces the last one", () => {
    const dir = mkdtempSync(join(tmpdir(), "failed-log-"));
    try {
      const log = join(dir, "test-last.log");
      writeFileSync(log, "the failure\n");
      keepFailedLog(log);
      writeFileSync(log, "all passed\n");
      assert.equal(readFileSync(join(dir, "test-last-failed.log"), "utf8"), "the failure\n");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
