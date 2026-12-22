// Tests for granted runner commands (`run-queue-grant.ts`): the grant rule, the launcher's run of one grant, its
// refusals and lapses, and the environment a granted command runs in.
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, it } from "node:test";

import { beat, grantEnv, grantOf, grantsDir, GRANT_TTL_MS, liveBeat, LAUNCHER_BEAT_STALE_MS, pendingGrants, resultPath, runGrant, writeGrant, type Grant, type GrantSpawn } from "./run-queue-grant.ts";

const roots: string[] = [];

function tempRoot(): string {
  const root = mkdtempSync(join(tmpdir(), "grants-"));
  roots.push(root);
  return root;
}

const now = new Date("2026-12-22T17:00:00.000Z");
const grant = (args: string[], at = now): Grant => ({ id: "g1", args, mode: "run", session: "s1", host: "box", at: at.toISOString() });

/** A spawn that records its words and ends when `end` is called. */
function fakeSpawn(): { spawn: GrantSpawn; calls: string[][]; end: (code: number) => void } {
  const calls: string[][] = [];
  let done: (code: number | null, signal: string | null) => void = () => {};
  const spawn: GrantSpawn = (args, out) => {
    calls.push(args);
    writeFileSync(out, "run-queue: the runner is already running, pid 7\n");
    return { pid: 99, onExit: (d) => void (done = d) };
  };
  return { spawn, calls, end: (code) => done(code, null) };
}

describe("run-queue grants", () => {
  afterEach(() => {
    for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
  });

  it("grants a launch with --transport process only, and a settings command as typed", () => {
    assert.equal(grantOf("hello"), null);
    assert.equal(grantOf("authorize run-queuex"), null);
    assert.deepEqual(grantOf("authorize run-queue --stories 3"), { ok: true, args: ["--stories", "3", "--transport", "process"], mode: "run" });
    assert.deepEqual(grantOf("authorize run-queue --resume --transport process"), { ok: true, args: ["--resume", "--transport", "process"], mode: "run" });
    assert.deepEqual(grantOf("authorize run-queue --stop after-story"), { ok: true, args: ["--stop", "after-story"], mode: "stop" });
    assert.deepEqual(grantOf("authorize run-queue --stories 2 --transport session"), { ok: false, why: "a granted launch runs with --transport process only, not session" });
    assert.match((grantOf("authorize run-queue --status") as { why: string }).why, /needs no grant/);
    assert.match((grantOf("authorize run-queue --help") as { why: string }).why, /needs no grant/);
    assert.match((grantOf("authorize run-queue --stories 3; rm x") as { why: string }).why, /not a plain word/);
    assert.match((grantOf("authorize run-queue --bogus") as { why: string }).why, /run-queue refuses it/);
  });

  it("runs a pending grant once, records it started, then exited with its output, and lists it no more", () => {
    const root = tempRoot();
    writeGrant(root, grant(["--stories", "3", "--transport", "process"]));
    assert.deepEqual(pendingGrants(root).map((g) => g.id), ["g1"]);
    const fake = fakeSpawn();
    const started = runGrant(root, pendingGrants(root)[0]!, fake.spawn, new Date(now.getTime() + 5000));
    assert.equal(started.status, "started");
    assert.deepEqual(fake.calls, [["--stories", "3", "--transport", "process"]]);
    assert.deepEqual(pendingGrants(root), []);
    fake.end(1);
    const result = JSON.parse(readFileSync(resultPath(root, "g1"), "utf8"));
    assert.equal(result.status, "exited");
    assert.equal(result.code, 1);
    assert.match(result.output, /already running/);
  });

  it("refuses a grant whose words the rule would not give, and lets an old one lapse, running neither", () => {
    const root = tempRoot();
    const fake = fakeSpawn();
    assert.match(JSON.stringify(runGrant(root, grant(["--stories", "3"]), fake.spawn, now)), /not what the grant rule gives/, "a launch with no transport written by hand");
    assert.match(JSON.stringify(runGrant(root, grant(["--stories", "3", "--transport", "session"]), fake.spawn, now)), /--transport process only/);
    assert.equal(runGrant(root, grant(["--stories", "3", "--transport", "process"], new Date(now.getTime() - GRANT_TTL_MS - 1)), fake.spawn, now).status, "expired");
    assert.deepEqual(fake.calls, []);
    writeFileSync(join(grantsDir(root), "g2.json"), "{not json");
    assert.deepEqual(pendingGrants(root, now), []);
    assert.equal(JSON.parse(readFileSync(resultPath(root, "g2"), "utf8")).status, "refused");
  });

  it("reads the launcher's heartbeat while it is fresh", () => {
    const root = tempRoot();
    assert.equal(liveBeat(root), null);
    beat(root, now, 4242);
    assert.equal(liveBeat(root)?.pid, 4242);
    assert.equal(liveBeat(root, Date.now() + LAUNCHER_BEAT_STALE_MS + 1000), null);
  });

  it("runs a granted command with no Claude Code session's variables", () => {
    const env = grantEnv({ PATH: "/bin", HOME: "/h", CLAUDECODE: "1", CLAUDE_CODE_ENTRYPOINT: "cli", CLAUDE_PROJECT_DIR: "/p", RUN_STORY_SESSION: "s", RUN_QUEUE_RELOADED: "1", ANTHROPIC_MODEL: "m" });
    assert.deepEqual(env, { PATH: "/bin", HOME: "/h", ANTHROPIC_MODEL: "m" });
  });
});
