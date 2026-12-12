import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, it, type TestContext } from "node:test";

import { cloudRows, type CloudView as PageCloudView, cloudStep, effectiveStop } from "../runner-ui/cloud-view.ts";
import type { Backlog, Story, StoryState } from "./backlog.ts";
import { forgetStore, storeFor } from "./backlog-store-for.ts";
import { seedCloud, seedDump, seedRoot, seedState } from "./backlog-store-seed.ts";
import { storyFile, storyId } from "./plan-paths.ts";
import { cloudHeldBy, cloudIds, cloudLines, cloudOf, type CloudView, cloudViews, inCloud, isHeld } from "./run-story-cloud.ts";
import { removeWatcherPid, writeWatcherPid } from "./run-story-record.ts";
import { tempCheckout } from "./temp-checkout.ts";
import type { Checkout, MainCheckout } from "./checkouts.ts";

const story = (id: string, front: Partial<Story> = {}): Story => ({ status: "todo", epic: null, priority: 1, after: [], related: [], size: 1, defer_until: null, id: storyId(id), body: "", ...front });

/** A pid no process holds. */
const DEAD_PID = 3999999;

/**
 * For the length of test `t`, `process.kill` answers a signal to {@link DEAD_PID} as the kernel does for a pid no
 * process holds (`kill ESRCH`), and passes every other call on: a dead pid with no process started to make one.
 */
function deadPid(t: TestContext): number {
  const kill = process.kill.bind(process);
  t.mock.method(process, "kill", (pid: number, signal?: string | number) => {
    if (pid === DEAD_PID) throw Object.assign(new Error("kill ESRCH"), { errno: -3, code: "ESRCH", syscall: "kill" });
    return kill(pid, signal);
  });
  return DEAD_PID;
}

const URL = "https://example.test/s1";
const FIRED = "2026-12-07T10:00:00.000Z";
const COPIED = "2026-12-07T11:00:00.000Z";
/** A launch that fired and whose watcher has copied the branch once. */
const copied = { session: "s1", url: URL, fired: FIRED, tip: "abc", copied: COPIED };
const P2: StoryState = { phases: ["1", "2"], phase: "2", rest: false, finished: ["1"] };
const ENDING: StoryState = { phases: ["1", "2"], phase: "2", finished: ["1", "2"] };
const held = { by: ["x", "y"], why: "epic e.md under way", since: "2026-12-07T09:00:00.000Z", ceiling: 3 };

/** Opens a park of one decision on story `id`'s record in the store seeded for `root`, keeping the rest of it. */
function seedPark(root: Checkout, id: string, phase: string): void {
  const dumped = storeFor(root).dump();
  const life = (dumped.stories[id] as { life: Record<string, unknown> }).life;
  const park = { at: "2026-12-07T10:30:00.000Z", by: "phase", phase, decisions: [{ n: 1, text: "Which way?", recommendation: null, confidence: null }] };
  seedDump(root, { stories: { ...dumped.stories, [id]: { ...(dumped.stories[id] as object), life: { ...life, park } } }, epics: dumped.epics });
}

describe("run-story-cloud", () => {
  let root: MainCheckout;
  beforeEach(() => {
    root = tempCheckout("run-story-cloud-");
  });
  afterEach(() => {
    forgetStore(root);
    rmSync(root, { recursive: true, force: true });
  });

  /** The backlog a caller would hold: `stories` under `root`. */
  const backlogOf = (stories: Story[]): Backlog => ({ root, stories, epics: new Map(), problems: [], unparsed: [], today: "2026-12-07" });

  /** Seeds `stories`, all `todo`, and gives back the backlog of them. */
  const seed = (...stories: Story[]): Backlog => {
    seedRoot(root, stories);
    return backlogOf(stories);
  };

  /** The one view of `id`, from the root's store and from `backlog`'s, which must agree. */
  const viewOf = (backlog: Backlog, id: string): CloudView => {
    const fromRoot = cloudViews(root).filter((v) => v.id === id);
    assert.deepEqual(cloudViews(backlog).filter((v) => v.id === id), fromRoot);
    assert.equal(fromRoot.length, 1, `${id} has one view`);
    return fromRoot[0]!;
  };

  it("a fired story: the view and the line its file record gave, before and after its watcher's first copy", () => {
    const backlog = seed(story("a"));
    seedCloud(root, "a", { session: "s1", url: URL, fired: FIRED });
    writeWatcherPid(root, "a", process.pid);
    assert.deepEqual(viewOf(backlog, "a"), { id: "a", session: "s1", url: URL, fired: FIRED, watcher: process.pid, watching: true });
    assert.deepEqual(cloudLines(cloudViews(root)), [`cloud: a ${URL}, fired ${FIRED}, watcher ${process.pid}, branch not seen`]);
    assert.equal(cloudStep(viewOf(backlog, "a")).word, "starting");

    seedState(root, "a", P2, "running");
    seedCloud(root, "a", copied);
    const view = viewOf(backlog, "a");
    assert.deepEqual(view, {
      id: "a",
      session: "s1",
      url: URL,
      fired: FIRED,
      watcher: process.pid,
      watching: true,
      seen: { tip: "abc", status: "running", step: null, phase: "2", stop: null, at: COPIED },
    });
    assert.deepEqual(cloudLines([view]), [`cloud: a ${URL}, fired ${FIRED}, watcher ${process.pid}, branch P2`]);
    assert.equal(inCloud(root, "a"), true);
    assert.equal(cloudHeldBy(root, "a"), null);
    assert.equal(isHeld(cloudOf(root, "a")!), false);
  });

  it("a held story: the view and the line its file record gave, with and without a stop", (t) => {
    const backlog = seed(story("h"), story("f"));
    seedCloud(root, "h", { held });
    seedCloud(root, "f");
    const dead = deadPid(t);
    writeWatcherPid(root, "h", dead);
    const view = viewOf(backlog, "h");
    assert.deepEqual(view, { id: "h", session: null, url: null, fired: null, watcher: dead, watching: false, held });
    assert.deepEqual(cloudLines([view]), ["cloud: h held for x, y (epic e.md under way) since 2026-12-07T09:00:00.000Z, watcher not watched"]);
    assert.deepEqual(cloudHeldBy(root, "h"), ["x", "y"]);
    assert.deepEqual([...cloudHeldBy(backlog)], [["h", ["x", "y"]]]);
    assert.equal(inCloud(backlog)(story("h")), "in cloud");
    assert.equal(isHeld(cloudOf(root, "h")!), true);

    writeWatcherPid(root, "h", process.pid);
    seedCloud(root, "h", { held, stop: "fire failed: 500" });
    const stopped = viewOf(backlog, "h");
    assert.deepEqual(stopped, { id: "h", session: null, url: null, fired: null, watcher: process.pid, watching: true, held, stop: "fire failed: 500" });
    assert.deepEqual(cloudLines([stopped]), [`cloud: h held for x, y (epic e.md under way) since 2026-12-07T09:00:00.000Z, watcher ${process.pid}, stop: fire failed: 500`]);
    assert.equal(isHeld(cloudOf(root, "h")!), false, "a held launch that stopped waits for no one");
    assert.deepEqual(cloudHeldBy(root, "h"), ["x", "y"]);
  });

  it("a stopped story: the branch's stop in `seen`, the watcher's in `stop`, and a parked one reads as parked", () => {
    const backlog = seed(story("a"), story("p"));
    seedState(root, "a", { ...P2, stop: { reason: "verify failed", at: "2026-12-07T10:30:00.000Z" }, stops: 1 }, "running");
    seedCloud(root, "a", { ...copied, stop: "stopped on run/a: verify failed" });
    const view = viewOf(backlog, "a");
    assert.deepEqual(view, {
      id: "a",
      session: "s1",
      url: URL,
      fired: FIRED,
      watcher: null,
      watching: false,
      seen: { tip: "abc", status: "running", step: null, phase: "2", stop: "verify failed", at: COPIED },
      stop: "stopped on run/a: verify failed",
    });
    assert.deepEqual(cloudLines([view]), [`cloud: a ${URL}, fired ${FIRED}, watcher not watched, branch stopped at P2, stop: stopped on run/a: verify failed`]);

    seedState(root, "p", { ...ENDING }, "finishing");
    seedPark(root, "p", "2");
    seedCloud(root, "p", { ...copied, stop: "parked on run/p: park" });
    const parked = viewOf(backlog, "p");
    assert.deepEqual(parked.seen, { tip: "abc", status: "finishing", step: "retro", phase: "2", stop: null, at: COPIED });
    assert.deepEqual(cloudLines([parked]), [`cloud: p ${URL}, fired ${FIRED}, watcher not watched, branch parked at retro, stop: parked on run/p: park`]);
  });

  it("shows in `seen` the stop among the branch's blockers, never its park", () => {
    const backlog = seed(story("a"));
    seedState(root, "a", P2, "running");
    seedCloud(root, "a", copied);
    const dumped = storeFor(root).dump();
    const life = (dumped.stories["a"] as { life: Record<string, unknown> }).life;
    const park = { at: "2026-12-07T10:30:00.000Z", by: "phase", phase: "2", decisions: [{ n: 1, text: "Which way?", recommendation: null, confidence: null }] };
    seedDump(root, { stories: { a: { ...(dumped.stories["a"] as object), life: { ...life, park } } }, epics: dumped.epics });
    assert.equal(viewOf(backlog, "a").seen?.stop, null);
    const stop = { reason: "verify failed", at: "2026-12-07T10:40:00.000Z" };
    seedDump(root, { stories: { a: { ...(dumped.stories["a"] as object), life: { ...life, park, stop } } }, epics: dumped.epics });
    assert.equal(viewOf(backlog, "a").seen?.stop, "verify failed");
  });

  it("gives a story's park, with its decisions and answers, on its view, and no `park` key to one with none", () => {
    const backlog = seed(story("a"), story("b"));
    seedState(root, "a", P2, "running");
    seedState(root, "b", P2, "running");
    seedCloud(root, "a", copied);
    seedCloud(root, "b", copied);
    const dumped = storeFor(root).dump();
    const life = (dumped.stories["a"] as { life: Record<string, unknown> }).life;
    const answer = { text: "the left", accepted: false, at: "2026-12-07T10:35:00.000Z" };
    const decisions = [
      { n: 1, text: "Which way?", recommendation: "the left", confidence: "high", answer },
      { n: 2, text: "How far?", recommendation: null, confidence: null },
    ];
    const park = { at: "2026-12-07T10:30:00.000Z", by: "phase", phase: "2", decisions };
    seedDump(root, { stories: { ...dumped.stories, a: { ...(dumped.stories["a"] as object), life: { ...life, park } } }, epics: dumped.epics });
    const lines = cloudLines(cloudViews(root));
    assert.deepEqual(viewOf(backlog, "a").park, park);
    assert.equal("park" in viewOf(backlog, "b"), false);
    assert.match(lines[0]!, /, branch parked at P2$/, "the park's stage word");
    seedDump(root, dumped);
    const plain = cloudLines(cloudViews(root));
    assert.deepEqual(plain, [lines[0]!.replace("parked at P2", "P2"), lines[1]], "the park changes only the stage word");
  });

  it("leaves out of `seen` a stop older than the fire, which is the lost session's", () => {
    const backlog = seed(story("a"));
    seedState(root, "a", { ...P2, stop: { reason: "verify failed", at: "2026-12-07T10:30:00.000Z" }, stops: 1 }, "running");
    // Fired again after the stop: the fire dropped the watcher's stop, and the branch's lifecycle still holds the old one.
    seedCloud(root, "a", { ...copied, fired: "2026-12-07T12:00:00.000Z", copied: "2026-12-07T12:05:00.000Z" });
    const again = viewOf(backlog, "a");
    assert.equal(again.seen?.stop, null);
    assert.equal(effectiveStop(again), null);
    assert.deepEqual(cloudLines([again]), [`cloud: a ${URL}, fired 2026-12-07T12:00:00.000Z, watcher not watched, branch P2`]);
    // A stop at the very time of the fire is not older than it, and a launch that has not fired hides none.
    seedCloud(root, "a", { ...copied, fired: "2026-12-07T10:30:00.000Z" });
    assert.equal(viewOf(backlog, "a").seen?.stop, "verify failed");
    seedCloud(root, "a", { ...copied, fired: null });
    assert.equal(viewOf(backlog, "a").seen?.stop, "verify failed");
  });

  it("a story mid-landing: the landing's step, and the end step its `spent` leaves next", () => {
    const backlog = seed(story("a"), story("b"));
    const spent = [
      { id: "runner-1", step: "retro" as const, points: 1 },
      { id: "runner-2", step: "optimize" as const, points: 1 },
    ];
    seedState(root, "a", { ...ENDING, spent }, "finishing");
    seedCloud(root, "a", { ...copied, landing: "merged" });
    const view = viewOf(backlog, "a");
    assert.deepEqual(view, {
      id: "a",
      session: "s1",
      url: URL,
      fired: FIRED,
      watcher: null,
      watching: false,
      seen: { tip: "abc", status: "finishing", step: "merge", phase: "2", stop: null, at: COPIED },
      landing: "merged",
    });
    assert.deepEqual(cloudLines([view]), [`cloud: a ${URL}, fired ${FIRED}, watcher not watched, branch merging`]);

    // The retro is owed whatever the record's `skipRetro` says, and a retro the gate skipped counts with its optimize.
    seedRoot(root, [story("a", { skipRetro: true }), story("b")]);
    seedState(root, "a", ENDING, "finishing");
    seedState(root, "b", { ...ENDING, spent: [{ id: "runner-1", step: "retro", points: null, skipped: "small story, no incident" }] }, "finishing");
    seedCloud(root, "a", copied);
    seedCloud(root, "b", copied);
    assert.deepEqual(
      cloudViews(root).map((v) => [v.id, v.seen?.step]),
      [
        ["a", "retro"],
        ["b", "merge"],
      ],
    );
    assert.deepEqual(cloudLines(cloudViews(root)), [`cloud: a ${URL}, fired ${FIRED}, watcher not watched, branch retro`, `cloud: b ${URL}, fired ${FIRED}, watcher not watched, branch merging`]);
  });

  it("starts a finishing refill story's end steps at its audit, by the backlog's kind or the story file's", () => {
    const backlog = seed(story("r", { kind: "refill", epic: null, standing: "opt.md" }), story("plain"));
    for (const id of ["r", "plain"]) {
      seedState(root, id, ENDING, "finishing");
      seedCloud(root, id, copied);
    }
    const steps = (views: CloudView[]): unknown => views.map((v) => [v.id, v.seen?.step]);
    const want = [
      ["plain", "retro"],
      ["r", "audit"],
    ];
    assert.deepEqual(steps(cloudViews(backlog)), want);
    assert.deepEqual(steps(cloudViews(root)), [["plain", "retro"], ["r", "retro"]], "with no story file, a root's view takes the story as no refill");
    mkdirSync(dirname(storyFile(root, "r")), { recursive: true });
    writeFileSync(storyFile(root, "r"), `---\n${JSON.stringify({ epic: null, standing: "opt.md", kind: "refill", after: [], related: [], size: 1, defer_until: null })}\n---\n# r\n`);
    writeFileSync(storyFile(root, "plain"), `---\n${JSON.stringify({ epic: null, after: [], related: [], size: 1, defer_until: null })}\n---\n# plain\n`);
    assert.deepEqual(steps(cloudViews(root)), want);
    assert.match(cloudLines(cloudViews(root))[1]!, /, branch auditing$/);
    // A story file that does not parse throws naming the file; it never reads as no refill.
    writeFileSync(storyFile(root, "plain"), "no frontmatter\n");
    assert.throws(() => cloudViews(root), /plain\.md: the story file does not parse/);
  });

  it("a story with no `cloud` is in none of them", () => {
    const backlog = seed(story("local"), story("cloudy"), story("waiting"), story("unrecorded"));
    seedState(root, "local", P2, "running");
    // A pid file alone puts no story in the cloud.
    writeWatcherPid(root, "local", process.pid);
    assert.deepEqual(cloudIds(root), []);
    assert.deepEqual(cloudViews(root), []);
    assert.deepEqual(cloudLines(cloudViews(root)), ["cloud: none"]);
    assert.deepEqual([...cloudHeldBy(backlog)], []);

    seedCloud(root, "cloudy");
    seedCloud(root, "waiting", { held });
    assert.equal(inCloud(root, "local"), false);
    assert.equal(inCloud(root, "unknown"), false, "a story with no record is not in the cloud");
    assert.equal(cloudOf(root, "local"), null);
    assert.equal(cloudHeldBy(root, "local"), null);
    assert.equal(cloudHeldBy(root, "cloudy"), null, "a launch that fired is not held");
    assert.deepEqual(cloudIds(root), ["cloudy", "waiting"]);
    assert.deepEqual(cloudIds(backlog), ["cloudy", "waiting"]);
    const exclude = inCloud(backlog);
    assert.deepEqual(
      backlog.stories.map((s) => exclude(s)),
      [null, "in cloud", "in cloud", null],
    );
    assert.deepEqual([...cloudHeldBy(backlog).keys()], ["waiting"]);
    assert.deepEqual(
      cloudViews(backlog).map((v) => v.id),
      ["cloudy", "waiting"],
    );
    assert.equal(cloudLines(cloudViews(root)).some((line) => line.includes("local")), false);

    // Taken out of the cloud, as the landing's end leaves it, the story is in none of them again.
    seedCloud(root, "cloudy", null);
    assert.equal(inCloud(root, "cloudy"), false);
    assert.deepEqual(cloudIds(root), ["waiting"]);
    assert.equal(inCloud(backlog)(story("cloudy")), null);
  });

  it("shows a story whose watcher's pid file is gone, or names a dead pid, as not watched", (t) => {
    seed(story("dead"), story("live"), story("none"));
    for (const id of ["dead", "live", "none"]) seedCloud(root, id, copied);
    const dead = deadPid(t);
    writeWatcherPid(root, "dead", dead);
    writeWatcherPid(root, "live", process.pid);
    assert.deepEqual(
      cloudViews(root).map((v) => [v.id, v.watcher, v.watching]),
      [
        ["dead", dead, false],
        ["live", process.pid, true],
        ["none", null, false],
      ],
    );
    removeWatcherPid(root, "live");
    assert.deepEqual(
      cloudViews(root).map((v) => v.watching),
      [false, false, false],
    );
    assert.match(cloudLines(cloudViews(root))[1]!, /, watcher not watched, /);
  });

  it("reads past a record that does not parse, which hides no other story", () => {
    const record = { life: { status: "todo" }, priority: null, skipRetro: false, created: null, staged: {} };
    seedDump(root, {
      stories: {
        good: { ...record, cloud: { session: "s1", url: URL, fired: FIRED } },
        waiting: { ...record, cloud: { session: null, url: null, fired: null, held } },
        local: record,
        odd: { ...record, cloud: { session: "s2", url: URL, fired: FIRED, landing: "landed" } },
      },
    });
    assert.deepEqual(cloudIds(root), ["good", "waiting"]);
    assert.deepEqual(
      cloudViews(root).map((v) => v.id),
      ["good", "waiting"],
    );
    assert.deepEqual([...cloudHeldBy(backlogOf([]))], [["waiting", ["x", "y"]]]);
    assert.equal(inCloud(root, "good"), true);
    assert.throws(() => inCloud(root, "odd"), /odd/);
    assert.throws(() => cloudOf(root, "odd"), /odd/);
  });

  it("lists a story in the cloud whose file the backlog does not have, and a done one", () => {
    seedRoot(root, [story("gone"), story("landed", { status: "done" })], { landed: { phases: ["1"], finished: ["1"] } });
    seedCloud(root, "gone");
    seedCloud(root, "landed", copied);
    assert.deepEqual(cloudIds(backlogOf([])), ["gone", "landed"]);
    assert.deepEqual(cloudViews(backlogOf([])).map((v) => [v.id, v.seen?.status, v.seen?.phase]), [
      ["gone", undefined, undefined],
      ["landed", "done", null],
    ]);
  });

  it("prints the lines the file record's views printed", () => {
    assert.deepEqual(cloudLines([]), ["cloud: none"]);
    const base: CloudView = { session: "s1", url: URL, fired: "2026-12-07T10:00:00Z", watcher: 42, id: "a", watching: true };
    const seen = { tip: "abc", status: "running", phase: "2", stop: null, at: "2026-12-07T11:00:00Z" };
    assert.deepEqual(cloudLines([base, { ...base, id: "b", watching: false, seen, stop: "rebase stopped" }]), [
      "cloud: a https://example.test/s1, fired 2026-12-07T10:00:00Z, watcher 42, branch not seen",
      "cloud: b https://example.test/s1, fired 2026-12-07T10:00:00Z, watcher not watched, branch stopped at P2, stop: rebase stopped",
    ]);
    assert.deepEqual(cloudLines([{ ...base, seen: { ...seen, status: "finishing", stop: "park", step: "retro" }, stop: "parked on run/a: park" }]), [
      "cloud: a https://example.test/s1, fired 2026-12-07T10:00:00Z, watcher 42, branch stopped at retro, stop: parked on run/a: park",
    ]);
    assert.deepEqual(cloudLines([{ ...base, seen: { ...seen, status: "finishing", step: "optimize" } }, { ...base, seen: { ...seen, status: "todo", phase: null } }]), [
      "cloud: a https://example.test/s1, fired 2026-12-07T10:00:00Z, watcher 42, branch optimizing",
      "cloud: a https://example.test/s1, fired 2026-12-07T10:00:00Z, watcher 42, branch taking up",
    ]);
    // A branch's stop the watcher did not count (`seen.stop` with no `stop`) prints as no stop.
    assert.deepEqual(cloudLines([{ ...base, seen: { ...seen, stop: "verify failed" } }]), ["cloud: a https://example.test/s1, fired 2026-12-07T10:00:00Z, watcher 42, branch P2"]);
    const waiting: CloudView = { session: null, url: null, fired: null, watcher: 42, id: "h", watching: true, held };
    assert.deepEqual(cloudLines([waiting, { ...waiting, watching: false, stop: "fire failed: 500" }]), [
      "cloud: h held for x, y (epic e.md under way) since 2026-12-07T09:00:00.000Z, watcher 42",
      "cloud: h held for x, y (epic e.md under way) since 2026-12-07T09:00:00.000Z, watcher not watched, stop: fire failed: 500",
    ]);
  });

  it("gives views the runner UI page's cloud helpers take as they are", () => {
    seed(story("a"));
    seedState(root, "a", P2, "running");
    seedCloud(root, "a", copied);
    const views: PageCloudView[] = cloudViews(root);
    assert.equal(cloudStep(views[0]!).word, "P2");
    assert.deepEqual(
      cloudRows(views[0]!).map(([name]) => name),
      ["session", "fired", "watcher"],
    );
  });
});
