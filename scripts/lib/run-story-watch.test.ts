// The watcher of a story run in the cloud (`watchStory`): a held record, the polls of the branch, and its stops.
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";
import type { StoryState } from "./backlog.ts";
import { forgetStore } from "./backlog-store-for.ts";
import { mainCheckout } from "./checkouts.ts";
import { git as realGit } from "./run-queue-procs.ts";
import { landByHand } from "./run-story-land.ts";
import { type CloudRecord, readCloudRecord, removeCloudRecord, writeCloudRecord } from "./run-story-record.ts";
import { inEpic, type Known, PHASES, put, putEpic, RETRO, type StorySpec, watchFakes } from "./run-story-watch-fakes.ts";
import { watchStory } from "./run-story-watch.ts";

describe("run-story watcher", () => {
  let root = mainCheckout("");
  let known: Known = new Map();

  beforeEach(() => {
    root = mainCheckout(mkdtempSync(join(tmpdir(), "run-story-watch-")));
    known = new Map();
    put(root, known, []);
    writeCloudRecord(root, "w", { session: "session_w", url: "https://claude.ai/code/session_w", fired: "2026-12-07T10:00:00.000Z", watcher: null });
  });

  afterEach(() => {
    forgetStore(root);
    rmSync(root, { recursive: true, force: true });
  });

  const noMainRewrite = (calls: string[][]): void => {
    for (const args of calls) assert.ok(args[0] !== "pull" && args[0] !== "rebase", `git ${args.join(" ")}`);
  };

  /** Story `w` held for its sibling `x` of the ready epic `e.md`, with `--ceiling 30`; `x` with `xSpec`. */
  const heldBy = (xSpec: StorySpec = { status: "running" }): NonNullable<CloudRecord["held"]> => {
    putEpic(root);
    put(root, known, [inEpic("w"), inEpic("x", xSpec)]);
    const held = { by: ["x"], why: "same epic as x", since: "2026-12-07T09:00:00.000Z", ceiling: 30 };
    writeCloudRecord(root, "w", { session: null, url: null, fired: null, watcher: null, held });
    return held;
  };

  it("stays held while its sibling is under way, checking locally, and rewrites by when it changes", async () => {
    const held = heldBy();
    const w = watchFakes({ tips: [null], branches: {}, ends: 3, onPause: (n) => n === 1 && put(root, known, [inEpic("y", { status: "running" })]) });
    await assert.rejects(watchStory(root, "w", w.deps), /end/);
    assert.deepEqual([w.fires, w.gitCalls], [[], []], "nothing fetched, pushed or fired");
    assert.deepEqual(readCloudRecord(root, "w"), { session: null, url: null, fired: null, watcher: 777, held: { ...held, by: ["x", "y"] } });
    assert.equal(w.lines.filter((l) => /still held, now for x, y \(same epic as x\)/.test(l)).length, 1, "logged once, when by changed");
  });

  it("fires once its sibling is done: main pushed, the stored ceiling, the record filled, then the branch watch", async () => {
    heldBy({ status: "done" });
    const w = watchFakes({ tips: [null], branches: {}, ahead: 1 });
    await assert.rejects(watchStory(root, "w", w.deps), /end/);
    assert.deepEqual(w.fires, ["w --ceiling 30"]);
    assert.deepEqual(w.gitCalls.filter((a) => a[0] === "push"), [["push", "origin", "main"]]);
    assert.deepEqual(readCloudRecord(root, "w"), { session: "session_w", url: "https://claude.ai/code/session_w", fired: "2026-12-07T12:00:00.000Z", watcher: 777 });
    assert.ok(w.gitCalls.some((a) => a[0] === "ls-remote"), "the branch loop runs");
    assert.ok(w.lines.some((l) => /watching run\/w on origin every 0s, session https:\/\/claude.ai\/code\/session_w/.test(l)));
    noMainRewrite(w.gitCalls);
  });

  it("writes stop and exits 3 without firing when the held story turns not ready", async () => {
    const held = heldBy();
    const w = watchFakes({ tips: [null], branches: {}, ends: 5, onPause: () => put(root, known, [inEpic("w", { after: ["ghost"] })]) });
    assert.equal(await watchStory(root, "w", w.deps), 3);
    assert.deepEqual(w.fires, []);
    const record = readCloudRecord(root, "w")!;
    assert.deepEqual([record.held, record.fired], [held, null]);
    assert.match(record.stop ?? "", /after ghost \(no such story\)/);
    assert.ok(!w.gitCalls.some((a) => a[0] === "ls-remote"));
  });

  it("writes a failed fire into stop, exits 3 and never retries it", async () => {
    heldBy({ status: "done" });
    const w = watchFakes({ tips: [null], branches: {}, ends: 5, fire: () => ({ ok: false, message: "routine fire refused: HTTP 500" }) });
    assert.equal(await watchStory(root, "w", w.deps), 3);
    assert.equal(w.fires.length, 1);
    const record = readCloudRecord(root, "w")!;
    assert.match(record.stop ?? "", /the fire failed: routine fire refused: HTTP 500/);
    assert.equal(record.fired, null);
    assert.ok(!w.gitCalls.some((a) => a[0] === "ls-remote"));
  });

  it("exits 0 once a cancel has removed the held record", async () => {
    heldBy();
    const w = watchFakes({ tips: [null], branches: {}, ends: 5, onPause: () => removeCloudRecord(root, "w") });
    assert.equal(await watchStory(root, "w", w.deps), 0);
    assert.deepEqual([w.fires, w.gitCalls], [[], []]);
    assert.ok(w.lines.some((l) => /no cloud record any more/.test(l)));
  });

  it("--land refuses a held record: not fired yet", async () => {
    heldBy();
    const w = watchFakes({ tips: ["aaa"], branches: { aaa: { tip: "aaa", status: "finishing", state: RETRO } } });
    assert.equal(await landByHand(root, "w", w.deps), 2);
    assert.ok(w.lines.some((l) => /w not landed: not fired yet/.test(l)));
    assert.deepEqual([w.merged, w.worktrees, w.gitCalls], [[], [], []]);
    assert.ok(readCloudRecord(root, "w")?.held);
  });

  it("writes its pid, waits for the branch, and does nothing on an unchanged tip", async () => {
    writeCloudRecord(root, "w", { session: "session_w", url: "https://claude.ai/code/session_w", fired: "2026-12-07T11:45:00.000Z", watcher: null });
    const w = watchFakes({ tips: [null, "aaa", "aaa", "aaa"], branches: { aaa: { tip: "aaa", status: "running", state: { phases: PHASES, phase: "P1" } } }, ends: 4 });
    await assert.rejects(watchStory(root, "w", w.deps), /end/);
    assert.equal(w.gitCalls.filter((a) => a[0] === "ls-remote").length, 4);
    assert.equal(w.gitCalls.filter((a) => a[0] === "fetch").length, 1);
    const record = readCloudRecord(root, "w")!;
    assert.equal(record.watcher, 777);
    assert.deepEqual(record.seen, { tip: "aaa", status: "running", step: null, phase: "P1", stop: null, at: "2026-12-07T12:00:00.000Z" });
    assert.equal(w.lines.filter((l) => /status running, phase P1/.test(l)).length, 1);
    assert.equal(w.lines.filter((l) => /no run\/w on origin yet/.test(l)).length, 1);
    assert.equal(w.merged.length, 0);
  });

  it("bug O: reads the tip from ls-remote's stdout only: an SSH warning on stderr with no branch is no tip", async () => {
    const origin = join(root, "origin.git");
    const clone = join(root, "clone");
    assert.ok(realGit(root, "init", "-q", "--bare", origin).ok);
    assert.ok(realGit(root, "init", "-q", clone).ok);
    assert.ok(realGit(clone, "config", "protocol.ext.allow", "always").ok);
    // The ext transport runs this command as the connection, which, like ssh, prints a warning on stderr.
    const warns = `ext::sh -c echo% Warning:% Permanently% added% 'github.com'% to% the% list% of% known% hosts.>&2;git% %s% ${origin}`;
    assert.ok(realGit(clone, "remote", "add", "origin", warns).ok);
    writeCloudRecord(root, "w", { session: "session_w", url: "https://claude.ai/code/session_w", fired: "2026-12-07T11:50:00.000Z", watcher: null });
    const w = watchFakes({ tips: [null], branches: {}, ends: 2, lsRemote: (args) => realGit(clone, ...args) });
    await assert.rejects(watchStory(root, "w", w.deps), /end/);
    assert.deepEqual(w.gitCalls.map((a) => a[0]), ["ls-remote", "ls-remote"], "nothing fetched");
    assert.equal(w.lines.filter((l) => /no run\/w on origin yet; waiting/.test(l)).length, 1);
  });

  it("bug J: records a stop and exits 3 when the branch is still not pushed 30 minutes after the fire", async () => {
    let minutes = 0;
    const fired = Date.parse("2026-12-07T10:00:00.000Z");
    const w = watchFakes({ tips: [null], branches: {}, ends: 10, onPause: () => void (minutes += 10), now: () => new Date(fired + minutes * 60_000) });
    assert.equal(await watchStory(root, "w", w.deps), 3);
    assert.equal(w.gitCalls.filter((a) => a[0] === "ls-remote").length, 5, "polls at 0, 10, 20 and 30 minutes wait; the one at 40 stops");
    assert.match(readCloudRecord(root, "w")!.stop ?? "", /no run\/w on origin 30 minutes after the fire/);
  });

  it("records a stop naming the file and zod's issue paths for a state file that is no lifecycle of the story's status", async () => {
    const state = { phase: 3, spent: [{ step: "retro" }] } as unknown as StoryState;
    for (const status of ["running", "finishing"] as const) {
      writeCloudRecord(root, "w", { session: "session_w", url: "https://claude.ai/code/session_w", fired: "2026-12-07T10:00:00.000Z", watcher: null });
      const w = watchFakes({ tips: ["aaa"], branches: { aaa: { tip: "aaa", status, state } }, ends: 2 });
      assert.equal(await (status === "running" ? watchStory(root, "w", w.deps) : landByHand(root, "w", w.deps)), 3, status);
      const stop = readCloudRecord(root, "w")!.stop ?? "";
      assert.match(stop, /origin\/run\/w:\S+\/w\.state\.json does not fit the lifecycle's schema: /, status);
      assert.match(stop, /spent\.0\.points: /, status);
      assert.match(stop, /[ ;]phase: /, status);
      assert.equal(w.merged.length, 0);
    }
  });

  it("exits 3 on a stop recorded on the branch, keeping the record with the stop", async () => {
    const stop = { reason: "phase P1 BLOCKED", at: "2026-12-07T11:00:00.000Z", parked: true };
    const w = watchFakes({ tips: ["aaa"], branches: { aaa: { tip: "aaa", status: "running", state: { phases: PHASES, phase: "P1", stop } } }, ends: 5 });
    assert.equal(await watchStory(root, "w", w.deps), 3);
    const record = readCloudRecord(root, "w")!;
    assert.match(record.stop ?? "", /parked on run\/w: phase P1 BLOCKED/);
    assert.equal(record.seen?.stop, "phase P1 BLOCKED");
    assert.ok(w.lines.some((l) => /PARKED: phase P1 BLOCKED; session https:\/\/claude.ai\/code\/session_w/.test(l)));
    assert.equal(w.merged.length, 0);
  });

  it("bug M: passes over a stop older than the session, the lost session's, and waits, showing no stop in seen", async () => {
    const stop = { reason: "the session ended", at: "2026-12-07T09:00:00.000Z" };
    const w = watchFakes({ tips: ["aaa"], branches: { aaa: { tip: "aaa", status: "running", state: { phases: PHASES, phase: "P1", stop } } }, ends: 2 });
    await assert.rejects(watchStory(root, "w", w.deps), /end/);
    const record = readCloudRecord(root, "w")!;
    assert.equal(record.stop, undefined);
    assert.deepEqual(record.seen, { tip: "aaa", status: "running", step: null, phase: "P1", stop: null, at: "2026-12-07T12:00:00.000Z" });
  });

  it("logs no stop in the seen line for a stop older than the session", async () => {
    const stop = { reason: "the session ended", at: "2026-12-07T09:00:00.000Z", parked: true };
    const w = watchFakes({ tips: ["aaa"], branches: { aaa: { tip: "aaa", status: "running", state: { phases: PHASES, phase: "P1", stop } } }, ends: 2 });
    await assert.rejects(watchStory(root, "w", w.deps), /end/);
    const seen = w.lines.filter((l) => /run\/w at aaa: status running, phase P1/.test(l));
    assert.deepEqual(seen, ["watch: w run/w at aaa: status running, phase P1"]);
    assert.ok(!w.lines.some((l) => /the session ended/.test(l)), w.lines.join("\n"));
  });
});
