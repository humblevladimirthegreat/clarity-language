import assert from "node:assert/strict";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

import { commonEnglish, rebuildGoldens } from "./retie-steps.ts";

describe("commonEnglish", () => {
  it("adds the common words of the frequency list", async () => {
    const words = await commonEnglish(
      async () => {},
      () => new Map([["elm", 10], ["zymurgy", 900000]]),
    );
    assert.ok(words.has("elm") && !words.has("zymurgy"));
  });

  it("throws when the frequency list cannot be fetched, rather than check fewer words", async () => {
    await assert.rejects(
      commonEnglish(
        async () => {
          throw new Error("fetch failed");
        },
        () => new Map(),
      ),
      /retie needs the English word list for its collision check: fetch failed/,
    );
  });
});

describe("rebuildGoldens", () => {
  it("throws, naming the goldens and the test's output, when the rebuild fails", () => {
    const dir = mkdtempSync(join(tmpdir(), "retie-goldens-"));
    try {
      const golden = join(dir, "solve-x.golden");
      writeFileSync(golden, "old\n");
      const failing = () => {
        throw Object.assign(new Error("exit 1"), { stdout: "not ok 1 - solve-x\n", stderr: "" });
      };
      assert.throws(() => rebuildGoldens([golden], failing), /translate\.test\.ts failed rebuilding .*solve-x\.golden[\s\S]*not ok 1 - solve-x/);
      assert.ok(!existsSync(golden));
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
