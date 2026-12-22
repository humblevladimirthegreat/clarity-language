import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

import { REPO_ROOT } from "../../../src/repo-paths.js";
import type { CompleteResult } from "../models/provider.js";
import { estimateCost, estimateJob, keyBriefs, planCalls, readRates, runCalls, summarize, type EstimateCall, type KeyBrief } from "./estimate.js";

const brief = (key: string): KeyBrief => ({ key, band: "beginner", title: key, summary: "", gloss: "" });
const reply = (rates: unknown): CompleteResult => ({ text: "", structured: { rates }, model: "m", cost: 0.01, tokens: { input: 1, cacheRead: 0, cacheWrite: 0, output: 1 } });

describe("design-search frequency estimates", () => {
  it("briefs a key with its section's summary, its gloss and its band", () => {
    const [b] = keyBriefs(["joinSeries:and"]);
    assert.equal(b!.band, "beginner");
    assert.ok(b!.summary.length > 20);
    assert.match(b!.gloss, /list term/i);
    assert.throws(() => keyBriefs(["no:such"]), /no classification key/);
  });

  it("asks for each key five times, each in a separate call, in a shuffled order", () => {
    const briefs = Array.from({ length: 90 }, (_, i) => brief(`k${i}`));
    const calls = planCalls(briefs, 1);
    for (const b of briefs) assert.equal(calls.filter((c) => c.includes(b)).length, 5);
    assert.ok(calls.every((c) => new Set(c).size === c.length && c.length <= 40));
    assert.notDeepEqual(calls[0]!.map((b) => b.key), briefs.slice(0, 40).map((b) => b.key));
    assert.ok(estimateCost("standard", calls) > 0);
  });

  it("takes each asked key's rate once, and refuses a reply that leaves one out", () => {
    assert.deepEqual([...readRates(reply([{ key: "a", rate: 2 }, { key: "b", rate: 0.5 }]), [brief("a"), brief("b")])], [["a", 2], ["b", 0.5]]);
    assert.throws(() => readRates(reply([{ key: "a", rate: 2 }]), [brief("a"), brief("b")]), /leaves out b/);
    assert.throws(() => readRates(reply([{ key: "a", rate: -1 }]), [brief("a")]), /bad rate/);
  });

  it("keeps the median and the spread of each key's estimates", async () => {
    let n = 0;
    const call: EstimateCall = async (asked) => ({ rates: new Map(asked.map((b) => [b.key, [5, 1, 9, 3, 4][n++ % 5]!])), cost: 0.5 });
    const { estimates, spent } = await runCalls(planCalls([brief("a")], 1), call, 1);
    assert.equal(spent, 2.5);
    assert.deepEqual(summarize(estimates, "m", "2026-12-17"), [{ key: "a", rate: 4, low: 1, high: 9, source: "model", model: "m", date: "2026-12-17" }]);
  });

  it("estimates a job not yet in the language from its English job, and returns it", async () => {
    const asked: string[] = [];
    const call: EstimateCall = async (keys) => (asked.push(...keys.map((k) => k.title)), { rates: new Map(keys.map((k) => [k.key, 2])), cost: 0 });
    const { row } = await estimateJob("forgiving someone", "intermediate", call, "m", "2026-12-17");
    assert.deepEqual(asked, Array(5).fill("forgiving someone"));
    assert.equal(row.rate, 2);
  });

  it("makes no call on a dry run", () => {
    const bin = mkdtempSync(join(tmpdir(), "job-frequency-"));
    const marker = join(bin, "called");
    writeFileSync(join(bin, "claude"), `#!/bin/sh\ntouch ${marker}\nexit 1\n`);
    chmodSync(join(bin, "claude"), 0o755);
    const run = spawnSync(process.execPath, ["--import", "tsx", join(REPO_ROOT, "scripts/job-frequency.ts"), "--dry-run", "--keys", "joinSeries:and"], {
      cwd: REPO_ROOT,
      encoding: "utf8",
      env: { ...process.env, PATH: `${bin}:${process.env["PATH"]}` },
    });
    assert.equal(run.status, 0, run.stderr);
    assert.match(run.stdout, /estimated \$\d+\.\d\d \(cap \$100\.00\)[\s\S]*dry run: no call made/);
    assert.equal(existsSync(marker), false);
  });
});
