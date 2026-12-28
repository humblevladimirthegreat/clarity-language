/** The runner UI page's view functions (`runner/src/runner-ui/`), with no server and no DOM: what each card, row, badge and button shows and posts. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { cancelAction, cloudAction, cloudCardAction, cloudHead, cloudRows, cloudStep, type CloudStory, type CloudView } from "./runner-ui/cloud-view.ts";
import { buildInSessionPrompt, buildInSessionShown, sessionBuildActivity, sessionBuildRows, sessionBuildStage, type SessionBuildView, releaseAction } from "./runner-ui/session-build-view.ts";
import { backlogWhere, liveStories } from "./runner-ui/live-stories.ts";
import { type InputState, refreshedInputs, SETTINGS_FIELDS, settingsBody, stopPressed, stopWhen } from "./runner-ui/settings-form.ts";
import { type CardSlot, cutText, epicSummary, idleWhyRow, itemReadiness, kindChip, nextEndsRow, shownBlocks, stageAge, statusCell, statusCellText, stopText, storyCardView, storyFactRows, unitsText } from "./runner-ui/stage-view.ts";
import { adviceLines } from "./runner-ui/advice-view.ts";
import { namesCluster, stopControls, withReason } from "./runner-ui/stop-controls.ts";
import { type Block, block } from "./lib/block-kinds.ts";
import { areasMark, capSplitMark, focusPressed, globalMark, reloadMark, stopAfterBody, stopAfterPressed, storyMarkList } from "./runner-ui/story-marks.ts";
import { flagActions, moveTargets } from "./runner-ui/story-menu-view.ts";

describe("runner-ui page", () => {
  const fired: CloudView = { id: "lone", session: "s", url: "https://claude.ai/code/s", fired: "2026-12-07T10:00:00Z", watcher: 1, watching: true };
  const held: CloudView = {
    ...fired,
    session: null,
    url: null,
    fired: null,
    held: { by: ["sib"], why: "same epic as sib", since: "2026-12-07T10:00:00Z", ceiling: null },
  };
  const story: CloudStory = { id: "lone", cloudReady: true, cloudSafe: true, cloud: null, cloudBlock: null };

  it("badges a held record held, and one with a stop stopped at its stage, a `parked …` stop with no park included", () => {
    assert.deepEqual(cloudStep(held), { word: "held", tone: "warn", title: "status: not read yet; held for sib: same epic as sib" });
    assert.deepEqual(cloudStep({ ...held, stop: "the fire failed" }), { word: "stopped at starting", tone: "bad", title: "status: not read yet; held for sib: same epic as sib" });
    assert.deepEqual(cloudStep(fired), { word: "starting", tone: null, title: "status: not read yet" });
    const seen = { tip: "abc", status: "running", phase: "P2", stop: null, at: "2026-12-07T12:05:00Z" };
    assert.deepEqual(cloudStep({ ...fired, seen, stop: "parked on run/lone: ask" }), { word: "stopped at P2", tone: "bad", title: "status: running" });
  });

  it("badges a record fired again by its branch's phase, not the stop its branch still carries", () => {
    // `--again` dropped the old `stop`; the watcher then read the branch, whose record file still holds the stop the last
    // session recorded, from before this `fired`.
    const seen = { tip: "abc", status: "running", phase: "P2", stop: "verify failed", at: "2026-12-07T12:05:00Z" };
    assert.deepEqual(cloudStep({ ...fired, fired: "2026-12-07T12:00:00Z", seen }), { word: "P2", tone: "ok", title: "status: running" });
  });

  it("D6: marks a card the runner launched, and leaves a launch by hand unmarked", () => {
    assert.deepEqual(cloudRows({ ...fired, byRunner: true })[0], ["by", { text: "launched by the runner" }]);
    assert.deepEqual(cloudRows({ ...fired, byRunner: false }), cloudRows(fired), "a launch by hand shows as before");
    assert.ok(!cloudRows({ ...held, byRunner: false }).some(([name]) => name === "by"));
  });

  it("D6: heads the cloud with its count against cloudCap and why the runner's launches stopped, in --status's words", () => {
    const status = (cloudCap: number, cloudCount: number, byRunner: boolean[], cloudStop: string | null) => ({ cloud: byRunner.map((b) => ({ byRunner: b })), cloudCount, cloudCap, cloudStop });
    assert.deepEqual(cloudHead(status(2, 3, [true, false, false], null)), { count: "cloud: 3 stories of cloudCap 2, full", stop: null });
    assert.deepEqual(cloudHead(status(3, 1, [false], null)), { count: "cloud: 1 story of cloudCap 3", stop: null });
    assert.deepEqual(cloudHead(status(2, 1, [true], "the fire failed: no ROUTINE_TOKEN in .env")), {
      count: "cloud: 1 story of cloudCap 2",
      stop: "cloud: the runner's launches stopped: the fire failed: no ROUTINE_TOKEN in .env; set cloudCap to start them again",
    });
    assert.deepEqual(cloudHead(status(0, 1, [true], null))?.count, "cloud: 1 story of cloudCap 0, full", "a runner launch still in the cloud keeps the head after cloudCap goes to 0");
    assert.equal(cloudHead(status(0, 2, [false, false], null)), null, "cloudCap 0 with no runner launch or stop: the cloud view stays as it is");
    assert.equal(cloudHead(status(0, 0, [], null)), null);
  });

  it("shows a held card's hold and since, no session, and a Cancel that posts cancel with the id", () => {
    const rows = cloudRows(held);
    assert.deepEqual(rows.map(([name, value]) => [name, name === "held" ? value.text : ""]), [["held", "for sib: same epic as sib"], ["since", ""], ["watcher", ""]], "the held row as a slot's");
    assert.ok(cloudRows(fired).some(([name, value]) => name === "session" && value.link && value.text === fired.url));
    assert.deepEqual(
      [fired, { ...fired, watching: false }].map((r) => cloudRows(r).find(([name]) => name === "watcher")?.[1]),
      [{ text: "watching", tone: "running" }, { text: "not watching", tone: "warn" }],
    );
    assert.equal(cloudCardAction(held), "cancel");
    assert.equal(cloudCardAction({ ...held, stop: "the fire failed" }), "again");
    assert.equal(cloudCardAction(fired), null);
    assert.deepEqual(cancelAction("lone"), {
      text: "Cancel",
      title: "Cancel lone's held cloud run before it fires",
      confirm: "Cancel lone's held cloud run?",
      path: "cancel",
      body: { id: "lone" },
    });
  });

  it("offers Cancel for a held story and confirms a launch the slot checks would hold", () => {
    assert.deepEqual(cloudAction({ ...story, cloud: "held" }), cancelAction("lone"));
    assert.deepEqual(cloudAction(story)?.body, { id: "lone", again: false });
    assert.equal(cloudAction(story)?.confirm, "Run lone in the cloud?");
    assert.equal(cloudAction({ ...story, cloudBlock: "same epic as sib" })?.confirm, "Hold lone and run it in the cloud once sib merges?");
    assert.equal(cloudAction({ ...story, cloudBlock: "after path from up" })?.confirm, "Hold lone and run it in the cloud once up merges?");
    assert.equal(cloudAction({ ...story, cloudBlock: "a refill" })?.confirm, "Hold lone and run it in the cloud once the stories under way merge?");
    assert.equal(cloudAction({ ...story, cloud: "running" }), null);
  });

  it("marks an open story or a slot's story under way flagged to reload the runner, and no unflagged or done one", () => {
    const reload = { text: "reload", title: "Reloads the runner after it merges" };
    assert.deepEqual(reloadMark({ reload: true, status: null }), reload);
    assert.deepEqual(reloadMark({ reload: true, status: "finishing" }), reload, "a slot's story under way");
    assert.equal(reloadMark({ reload: false, status: "todo" }), null);
    assert.equal(reloadMark({ reload: true, status: "done" }), null);
  });

  it("marks an open story flagged global, and no unflagged or done one, after its reload mark", () => {
    assert.deepEqual(globalMark({ global: true, status: "running" }), { text: "global", title: "Runs alone: starts only while parallel is 1, with nothing else under way" });
    assert.equal(globalMark({ global: false, status: "todo" }), null);
    assert.equal(globalMark({ global: true, status: "done" }), null);
    assert.deepEqual(storyMarkList({ reload: true, global: true, areas: ["workflow"], status: "todo" }).map((m) => m.text), ["reload", "global"]);
  });

  it("marks an open story split at the phase cap with no priority as waiting on one, and none with a priority, unsplit or done", () => {
    const split = { capSplitFrom: "parent", priority: null, status: "todo" };
    assert.deepEqual(capSplitMark(split), { text: "split, no priority", title: "Split from parent at the phase cap; its parent had no priority, so it waits on one" });
    assert.equal(capSplitMark({ ...split, priority: 2.001 }), null);
    assert.equal(capSplitMark({ ...split, capSplitFrom: null }), null);
    assert.equal(capSplitMark({ status: "running" }), null, "a slot's story carries no backlog fields");
    assert.equal(capSplitMark({ ...split, status: "done" }), null);
    assert.deepEqual(storyMarkList({ ...split, reload: true, global: false, areas: ["workflow"] }).map((m) => m.text), ["reload", "split, no priority", "workflow"]);
  });

  it("marks an open story's areas after its other marks, and none for a story with none, a global one or a done one", () => {
    assert.deepEqual(storyMarkList({ reload: true, global: false, areas: ["language", "engine"], status: "todo" }).map((m) => m.text), ["reload", "language · engine"]);
    assert.deepEqual(storyMarkList({ reload: false, global: false, areas: [], status: "todo" }), []);
    assert.match(areasMark({ areas: ["workflow"], global: false, status: "running" })!.title, /^Areas of the repo it changes: workflow;/);
    assert.equal(areasMark({ areas: ["workflow"], global: true, status: "todo" }), null);
    assert.equal(areasMark({ areas: ["workflow"], global: false, status: "done" }), null);
  });

  it("leaves a missing priority and the status out of a story's block row, and leads each block line with its kind's chip", () => {
    const blocks: Block[] = [block("status", "status finishing"), block("priority", "no priority"), block("priority", "epic has no priority"), block("waiting", "after a (todo)", "a")];
    assert.deepEqual(shownBlocks(blocks), [block("waiting", "after a (todo)", "a")]);
    assert.deepEqual([kindChip("decision"), kindChip("broken"), kindChip("incomplete"), kindChip("waiting")], [
      { text: "needs decision", tone: "parked" },
      { text: "broken ref", tone: "bad" },
      { text: "incomplete", tone: "warn" },
      { text: "waiting", tone: null },
    ]);
  });

  it("badges an item with the most urgent kind among its waiting stories' blocks, the others counted after it", () => {
    const todo = (...blocks: Block[]) => ({ status: "todo", ready: blocks.length === 0, blocks });
    const shown = (item: Parameters<typeof itemReadiness>[0]) => {
      const badge = itemReadiness(item);
      return badge === null ? null : [badge.text, badge.tone];
    };
    // One item of each badge kind.
    assert.deepEqual(shown({ priority: 1, stories: [todo(block("decision", "user decision open"))] }), ["needs decision", "parked"]);
    assert.deepEqual(shown({ priority: 1, stories: [todo(block("broken", "after gone (no such story)", "gone"))] }), ["broken ref", "bad"]);
    assert.deepEqual(shown({ priority: 1, stories: [todo(block("incomplete", "epic refining"))] }), ["incomplete", "warn"]);
    assert.deepEqual(shown({ priority: 1, stories: [todo(block("waiting", "after a (todo)", "a"))] }), ["waiting", null]);
    assert.deepEqual(shown({ priority: 1, stories: [todo(block("deferred", "deferred until 2027-01-01"))] }), ["deferred", null]);
    assert.deepEqual(shown({ priority: null, stories: [todo(block("priority", "epic has no priority"))] }), ["no priority", null]);
    assert.deepEqual(shown({ priority: null, stories: [] }), ["no priority", null]);
    // The others counted, by how many stories each holds back; the title names the first block of each.
    const mixed = { priority: 1, stories: [todo(block("waiting", "after a (todo)", "a")), todo(block("decision", "parked: 1 open decisions")), todo(block("waiting", "after b (todo)", "b"))] };
    assert.equal(itemReadiness(mixed)?.text, "needs decision · 2 waiting");
    assert.equal(itemReadiness(mixed)?.title, "needs decision: parked: 1 open decisions\nwaiting: after a (todo)");
    // A decision beside a ready sibling still shows; a waiting story beside a ready or running sibling does not.
    assert.deepEqual(shown({ priority: 1, stories: [todo(block("decision", "user decision open")), todo()] }), ["needs decision", "parked"]);
    assert.equal(itemReadiness({ priority: 1, stories: [todo(block("waiting", "after a (todo)", "a")), todo()] }), null);
    assert.equal(itemReadiness({ priority: 1, stories: [todo(block("waiting", "after a (todo)", "a")), { status: "running", ready: false, blocks: [block("status", "status running")] }] }), null);
    // A story that lacks only its own priority shows through its `set` input, and an empty item shows nothing.
    assert.equal(itemReadiness({ priority: 1, stories: [todo(block("priority", "no priority"))] }), null);
    assert.equal(itemReadiness({ priority: 1, stories: [] }), null);
  });

  it("reads a held story's backlog row cloud, held, and leaves held and stopped records out of the stories under way", () => {
    const status = { running: false, stories: [], cloud: [held, { ...fired, id: "gone", stop: "stopped" }, { ...fired, id: "live" }] };
    assert.deepEqual(liveStories(status).map((s) => s.id), ["live"]);
    assert.equal(backlogWhere(null, "held"), "cloud, held");
    assert.equal(backlogWhere(null, null), null);
    assert.equal(backlogWhere({ where: "cloud" }, "running"), "cloud");
    assert.equal(backlogWhere({ where: "session" }, null), "session");
    assert.equal(backlogWhere({ where: "slot" }, null), null);
  });

  it("a card's stage age and the Runner card's units row", () => {
    const now = new Date("2026-12-10T12:00:00Z");
    assert.equal(stageAge(null, now), null);
    assert.equal(stageAge("not a time", now), null);
    assert.equal(stageAge("2026-12-10T11:59:30Z", now), "for <1m");
    assert.equal(stageAge("2026-12-10T12:00:30Z", now), "for <1m");
    assert.equal(stageAge("2026-12-10T11:48:00Z", now), "for 12m");
    assert.equal(stageAge("2026-12-10T10:55:00Z", now), "for 1h 05m");
    assert.equal(stageAge("2026-12-08T09:00:00Z", now), "for 2d 3h");
    assert.equal(unitsText({ running: 0, kb: 0 }), "none running");
    assert.equal(unitsText({ running: 3, kb: 4.1 * 1024 * 1024 }), "3 running, 4.1 GB");
  });

  it("gives a story under way Pause, Pause now, Cut, Cut now and Abort, each confirming with its Landable cut: line, and Resume and a pressed Cut once paused or cut", () => {
    const slot = { id: "s", status: "running", step: null, paused: false, cut: null, landable: "C3: D1 and D2 hold through it" };
    const texts = (controls: { action: { text: string } }[]) => controls.map((c) => c.action.text);
    assert.deepEqual(texts(stopControls(slot, false)), ["Pause", "Pause now", "Cut", "Cut now", "Abort"]);
    assert.deepEqual(texts(stopControls(slot, true)), ["Pause", "Pause now", "Cut", "Abort"], "an idle story has no phase to end now");
    assert.deepEqual(texts(stopControls({ ...slot, landable: "none (C2's parser change is still without its page)" }, false)), ["Pause", "Pause now", "Cut", "Abort"]);
    assert.deepEqual(texts(stopControls({ ...slot, status: "finishing", step: "merge" }, false)), [], "a merge once begun runs on");
    const retro = stopControls({ ...slot, status: "finishing", step: "retro" }, false);
    assert.deepEqual(texts(retro), ["Pause now"], "a finishing story before its merge can be paused now, as `backlog pause --now` takes it");
    assert.deepEqual([retro[0]!.action.path, retro[0]!.action.body], ["pause", { id: "s", on: true, now: true }]);
    for (const c of stopControls(slot, false)) assert.match(c.action.confirm!, /Landable cut: C3: D1 and D2 hold through it|lands at C3/);
    assert.match(stopControls({ ...slot, landable: null }, false)[0]!.action.confirm!, /has no Landable cut: line yet/);
    const [pause, pauseNow, cut, now, abort] = stopControls(slot, false);
    assert.deepEqual([pause!.action.path, pause!.action.body, pause!.ask], ["pause", { id: "s", on: true }, null]);
    assert.deepEqual([pauseNow!.action.path, pauseNow!.action.body, pauseNow!.ask], ["pause", { id: "s", on: true, now: true }, null]);
    assert.deepEqual([cut!.action.path, cut!.action.body], ["cut", { id: "s" }]);
    assert.deepEqual(now!.action.body, { id: "s", now: true });
    assert.deepEqual([abort!.action.path, abort!.action.body], ["abort", { id: "s" }]);
    assert.ok([cut, now, abort].every((c) => c!.ask !== null), "a cut and an abort ask for their reason");
    assert.deepEqual(withReason(cut!.action.body, "  enough "), { id: "s", reason: "enough" });
    assert.deepEqual([withReason(cut!.action.body, null), withReason(cut!.action.body, " ")], [null, null], "a cancelled or blank reason posts nothing");
    const held = { ...slot, paused: true, cut: { reason: "enough", rest: "story" as const, by: "ui", at: "2026-12-19T10:00:00Z" } };
    const [resume, raise, uncut] = stopControls(held, false);
    assert.deepEqual([resume!.action.text, resume!.action.body], ["Resume", { id: "s", on: false }]);
    assert.deepEqual([raise!.action.text, raise!.action.body], ["Pause now", { id: "s", on: true, now: true }], "a plain pause can be raised to one with now");
    assert.deepEqual([uncut!.action.text, uncut!.action.body, uncut!.ask], ["Cut", { id: "s", clear: true }, null]);
    assert.deepEqual(texts(stopControls({ ...held, cut: { ...held.cut, now: true } }, false)), ["Resume", "Pause now", "Cut", "Abort"], "a cut now already has no second");
    assert.deepEqual(texts(stopControls({ ...held, pauseNow: true }, false)), ["Resume", "Cut", "Cut now", "Abort"], "a pause now already has no second");
    assert.deepEqual(texts(stopControls({ ...held, status: "todo", cut: null }, false)), ["Resume"], "a pause can always be taken off");
    assert.ok(namesCluster("C12: D1") && !namesCluster("none (x)") && !namesCluster(null));
  });

  it("shows a slot's cut and its Landable cut: line on its card, and a paused story as paused", () => {
    const slot: CardSlot = { epic: null, status: "running", step: null, phase: "P2", size: 3, cap: 6, rest: false, stop: null, held: null };
    const cut = { reason: "enough", rest: "idea" as const, by: "ui", at: "2026-12-19T10:00:00Z", now: true as const, phase: "P2" };
    assert.equal(cutText(cut), "enough; rest idea, now, at phase P2");
    const card = storyCardView({ ...slot, cut, landable: "C3: D1 holds through it" }, false, true);
    assert.deepEqual(card.rows, [["cut", { text: "enough; rest idea, now, at phase P2", tone: "warn", title: "cut by ui at 2026-12-19T10:00:00Z" }], ["landable cut", { text: "C3: D1 holds through it" }]]);
    assert.deepEqual(storyCardView(slot, false, true).rows, []);
    assert.match(storyCardView({ ...slot, paused: true }, true, true).stage.word, /^paused at /);
  });

  it("shows a finishing story in its retro as retro, on its card, its backlog cell and its epic's summary, never as finishing", () => {
    const slot: CardSlot & { id: string } = {
      id: "s",
      epic: "e",
      status: "finishing",
      step: "retro",
      phase: "P2",
      size: 2,
      cap: 6,
      rest: false,
      stop: null,
      held: null,
    };
    const card = storyCardView(slot, false, true);
    assert.deepEqual(card.stage, { word: "retro", tone: "ok", title: "status: finishing" });
    assert.deepEqual(card.rows, [], "the epic and Done items are the fact rows every card draws");
    assert.deepEqual(storyFactRows(slot).map(([name]) => name), ["epic"]);
    const running = storyCardView({ ...slot, status: "running" }, false, true).stage.word;
    assert.equal(running, "P2 of ~2");
    assert.equal(storyCardView({ ...slot, status: "running", rest: true, size: 3 }, false, true).stage.word, "P2 of ~3 (rest)");
    assert.equal(storyCardView({ ...slot, status: "running", size: null }, false, true).stage.word, "P2");
    assert.deepEqual(storyFactRows({ ...slot, done: { hold: 3, total: 7 } })[1], ["done items", { text: "3 / 7 hold" }]);
    assert.deepEqual(storyCardView({ ...slot, status: "running", size: 1 }, false, true).stage.tone, "warn");
    assert.ok(storyFactRows(slot).every(([, part]) => !part.text.includes("finishing")), "no row holds the file's status");
    const idle = storyCardView(slot, true, false).stage;
    assert.deepEqual([idle.word, idle.tone], ["awaiting launch at retro", "queued"]);
    const backlog = { id: "s", status: "running", size: 2, spent: { usd: 1, unpriced: 0 } };
    const [local] = liveStories({ running: true, stories: [slot], cloud: [] });
    assert.ok(local);
    assert.equal(statusCellText(statusCell(backlog, local, null)), "retro");
    assert.equal(statusCell(backlog, local, null).title, "status: finishing");
    const seen = { tip: "abc", status: "finishing", phase: "P2", stop: null, step: "retro" as const, at: "2026-12-07T12:05:00Z" };
    const [cloud] = liveStories({ running: false, stories: [], cloud: [{ ...fired, id: "s", seen }] });
    assert.ok(cloud);
    assert.equal(statusCellText(statusCell(backlog, cloud, "running")), "retro (cloud)");
    assert.equal(statusCellText(statusCell({ status: "planned" }, null, "held")), "planned (cloud, held)");
    assert.equal(statusCellText(statusCell({ status: "todo" }, null, null)), "todo");
    const todo = { ...backlog, id: "t", status: "todo", size: null };
    assert.equal(epicSummary([backlog, todo, { ...todo, id: "u" }], [local]), "3 stories · 1 running, 2 todo · ~2 units (2 unsized) · spend 0.14 pts");
    // A story in progress counts as running whatever its stage, under way or not.
    assert.equal(epicSummary([{ ...backlog, status: "planned" }, { ...backlog, id: "f", status: "finishing" }, todo], []), "3 stories · 2 running, 1 todo · ~4 units (1 unsized) · spend 0.14 pts");
    // The epic's own spend, from the server, counts its done stories, which the list no longer shows.
    assert.equal(epicSummary([backlog], [], { usd: 10, unpriced: 2 }), "1 story · 1 running · ~2 units · spend 0.47 pts (+2 unpriced)");
    assert.doesNotMatch(epicSummary([backlog], [], { usd: 10, unpriced: 0 }), /\$/);
  });

  it("reads a cloud story's park as awaiting decisions, a `parked …` stop giving way to it, and a slot's park in its backlog cell", () => {
    const record: CloudView = { id: "c", session: "s", url: null, fired: "2026-12-10T09:00:00Z", watcher: null, watching: true, seen: { tip: "t", status: "running", phase: "P1", stop: null, at: "2026-12-10T09:05:00Z" } };
    const park = { at: "2026-12-10T09:01:00Z", by: "phase" as const, decisions: [{ n: 1, text: "which?", recommendation: null, confidence: null }] };
    assert.match(cloudStep({ ...record, park }).word, /^awaiting decisions/);
    assert.doesNotMatch(cloudStep({ ...record, park, stop: "parked on decision 1" }).word, /stopped/);
    assert.match(cloudStep({ ...record, stop: "parked on decision 1" }).word, /^stopped/, "with no park, a stop like any other");
    const [cloud] = liveStories({ running: false, stories: [], cloud: [{ ...record, park }] });
    assert.match(statusCell({ status: "running" }, cloud ?? null, "running").word, /^awaiting decisions/);
    const slot = { id: "s", epic: null, status: "running", step: null, phase: "P1", size: 2, cap: 6, rest: false, stop: null, held: null, park: { decisions: [{}] } };
    const [local] = liveStories({ running: true, stories: [slot], cloud: [] });
    assert.match(statusCell({ status: "running" }, local ?? null, null).word, /^awaiting decisions/);
  });

  it("tells a story awaiting decisions from one awaiting a slot, in the backlog cell and on the idle card", () => {
    const slot = { id: "s", status: "running", step: null, phase: "2", size: 3, cap: 6, rest: false, stop: null, held: null };
    const [idle] = liveStories({ running: true, stories: [], idle: [slot], cloud: [] });
    assert.deepEqual([idle?.where, idle?.stage.word, idle?.stage.tone], ["idle", "awaiting slot at P2", "queued"]);
    assert.equal(backlogWhere(idle ?? null, null), null, "an idle story carries no where badge");
    const [launch] = liveStories({ running: false, stories: [], idle: [slot], cloud: [] });
    assert.equal(launch?.stage.word, "awaiting launch at P2");
    const parked = statusCell({ status: "running" }, null, null, true);
    assert.deepEqual([parked.word, parked.tone, parked.title], ["awaiting decisions", "park", "status: running"]);
    assert.deepEqual(idleWhyRow(true, 2, 2)[1].text, "parallel is 2 and 2 stories hold its slots: it gave up its slot and goes on before any new story once one frees");
    assert.match(idleWhyRow(true, 2, 1)[1].text, /^a slot is free/);
    assert.match(idleWhyRow(false, 2, 0)[1].text, /next launch/);
    assert.deepEqual(idleWhyRow(true, 0, 0)[1].text, "parallel is 0: it gave up its slot and goes on before any new story once parallel is raised");
    assert.deepEqual(idleWhyRow(true, 2, 1, 1)[1].text, "parallel is 2, and 1 story in a slot and 1 session build fill it: it gave up its slot and goes on before any new story once there is room");
  });

  it("shows on a slot's card what it waits for, and on its next row the story it starts in yellow or why nothing starts for want of room", () => {
    const slot: CardSlot = { epic: null, status: "running", step: null, phase: "P2", size: 3, cap: 6, rest: false, stop: null, held: null, wait: "for the driver session" };
    assert.deepEqual(storyCardView(slot, false, true).rows, [["waiting", { text: "for the driver session", tone: "warn" }]]);
    const why = "parallel 0 starts no story";
    assert.deepEqual([nextEndsRow({ ends: "s", id: "t" }), nextEndsRow({ ends: "s", id: null, why }), nextEndsRow({ ends: "s", id: null })], [
      ["next when this ends", { text: "t", tone: "next-up" }],
      ["next when this ends", { text: "none: parallel 0 starts no story", tone: "muted" }],
      ["next when this ends", { text: "none", tone: "muted" }],
    ]);
  });

  it("lays the advice on parallel out as a line per number of stories, the heavy slots' busy share on each, the current one marked", () => {
    const row = { stories: 2, others: 0, seconds: 9300, overShare: 0.02, memorySamples: 1, guardStops: 0, slotBusy: 0.41, waitP90Ms: 38_800, waitRuns: 69 };
    assert.deepEqual(adviceLines([{ ...row, stories: 3, memorySamples: 0, waitRuns: 0 }, row, { ...row, stories: 4, others: 1.52, guardStops: 2 }], 2), [
      { cells: ["2", "2h35m", "2% · 1 memory", "41%", "39s (69 runs)"], current: true },
      { cells: ["3", "2h35m", "2%", "41%", "—"], current: false },
      { cells: ["4 +1.5", "2h35m", "2% · 1 memory · 2 guard stops", "41%", "39s (69 runs)"], current: false },
    ]);
    assert.deepEqual(adviceLines([row], 4).at(-1), { cells: ["4", "—", "—", "—", "—"], current: true }, "the current parallel shows with no time measured");
    assert.deepEqual(adviceLines([row], 0), adviceLines([row], 9).filter((line) => !line.current), "parallel 0 marks no line and adds none");
  });

  it("shows a park in a row of its own with its decision count, apart from the stop", () => {
    const slot: CardSlot = { epic: "e", status: "running", step: null, phase: "P2", size: 2, cap: 6, rest: false, stop: null, held: null };
    const answer = { text: "yes", accepted: true, at: "2026-12-10T10:00:00Z" };
    const parked = storyCardView({ ...slot, park: { decisions: [{}, { answer }] } }, false, true);
    assert.equal(parked.stage.word, "awaiting decisions at P2");
    assert.deepEqual(parked.rows, [["park", { text: "2 decisions, 1 answered", tone: "parked" }]]);
    const stop = { reason: "verify failed" };
    const both = storyCardView({ ...slot, park: { decisions: [{}] }, stop }, false, true);
    assert.equal(both.stage.word, "stopped, awaiting decisions at P2");
    assert.deepEqual(both.rows, [
      ["park", { text: "1 decision", tone: "parked" }],
      ["stop", { text: "verify failed", tone: "bad" }],
    ]);
    assert.equal(stopText({ reason: "ask" }), "ask");
  });

  it("shows a stopped or held slot story in its backlog cell as its card does, not by its phase alone", () => {
    const slot: CardSlot & { id: string } = {
      id: "s",
      epic: "e",
      status: "running",
      step: null,
      phase: "P2",
      size: 2,
      cap: 6,
      rest: false,
      stop: null,
      held: null,
    };
    const backlog = { status: "running" };
    const stopped = { ...slot, stop: { reason: "verify failed" } };
    const held = { ...slot, held: { by: "sib", paths: ["src/a.ts"] } };
    for (const [one, word] of [
      [stopped, "stopped at P2"],
      [held, "held"],
    ] as const) {
      const card = storyCardView(one, false, true).stage;
      assert.equal(card.word, word);
      const [live] = liveStories({ running: true, stories: [one], cloud: [] });
      assert.ok(live);
      assert.equal(live.where, "slot");
      assert.deepEqual(statusCell(backlog, live, null), { word: card.word, tone: card.tone, title: card.title, where: null });
    }
  });

  const now = new Date("2026-12-10T12:00:00Z");
  const claim: SessionBuildView = { id: "lone", sessions: ["s1", "s2"], claimed: "2026-12-10T09:00:00Z", worktree: ".claude/worktrees/lone", active: "2026-12-10T11:56:00Z", stale: false, tip: "abc1234" };

  it("shows a Session card's sessions, claimed, activity, branch, forced and stop", () => {
    const rows = sessionBuildRows(claim, now);
    const text = (r: [string, { text: string }][], name: string): string | undefined => r.find(([n]) => n === name)?.[1].text;
    assert.deepEqual(rows.map(([name]) => name), ["sessions", "claimed", "activity", "branch"]);
    assert.deepEqual([text(rows, "sessions"), text(rows, "activity"), text(rows, "branch")], ["s1, s2", "active 4m ago", "abc1234"]);
    const stale = sessionBuildRows({ ...claim, active: null, stale: true, tip: null, forced: { by: ["sib"], why: "asked" }, stopped: "2026-12-10T10:00:00Z", stop: "its worktree is missing" }, now);
    assert.deepEqual(
      stale.map(([name]) => name),
      ["sessions", "claimed", "activity", "branch", "forced", "stopped", "stop"],
    );
    assert.deepEqual(["activity", "branch", "forced", "stop"].map((n) => text(stale, n)), ["no activity seen, stale", "branch missing", "beside sib (asked)", "its worktree is missing"]);
    const tone = (name: string): string | undefined => stale.find(([n]) => n === name)?.[1].tone;
    assert.deepEqual([tone("stopped"), tone("stop")], ["bad", "bad"], "red, as a slot's and a cloud card's stop");
    assert.equal(sessionBuildActivity({ active: "2026-12-10T09:00:00Z", stale: false }, now), "active 3h 00m ago", "as a card's stage age");
  });

  it("offers Release on a stale and on a stopped claim, not on a live one, posting release with the id", () => {
    assert.equal(releaseAction(claim), null);
    assert.deepEqual([releaseAction({ ...claim, stale: true })?.path, releaseAction({ ...claim, stale: true })?.body], ["release", { id: "lone" }]);
    assert.equal(releaseAction({ ...claim, stopped: "2026-12-10T10:00:00Z" })?.text, "Release");
  });

  it("reads a claim's stage in a slot's words and tones, and shows the claimed story under way, in session, in the backlog", () => {
    const story = { status: "todo", phase: null };
    assert.deepEqual(sessionBuildStage(claim, story), { word: "building", tone: "ok", title: "status: todo" });
    assert.deepEqual([sessionBuildStage({ ...claim, stale: true }, story).word, sessionBuildStage({ ...claim, stale: true }, story).tone], ["building, stale", "warn"]);
    assert.deepEqual([sessionBuildStage({ ...claim, landing: "merged" }, story).word, sessionBuildStage({ ...claim, landing: "merged" }, story).title], ["landing", "status: todo; landing: merged"]);
    const stopped = sessionBuildStage({ ...claim, stale: true, stopped: "2026-12-10T10:00:00Z" }, { status: "running", phase: "2" });
    assert.deepEqual([stopped.word, stopped.tone], ["stopped at P2", "bad"], "red, as a slot's stop");
    assert.equal(sessionBuildStage({ ...claim, stop: "its worktree is missing" }, story).title, "status: todo; stop: its worktree is missing");
    assert.deepEqual([sessionBuildStage(claim, { ...story, park: {} }).word, sessionBuildStage(claim, { ...story, park: {} }).tone], ["awaiting decisions", "park"]);
    assert.equal(sessionBuildStage(claim, { ...story, park: { lifted: "2026-12-10T11:00:00Z" } }).word, "building", "a lifted park no longer holds it");
    // A claimed story whose file the status could not read shows an error naming the file, never `building`.
    assert.deepEqual(sessionBuildStage(claim, null), { word: "cannot read lone.md", tone: "bad", title: "the status could not read lone's file" });
    assert.deepEqual([sessionBuildStage({ ...claim, stale: true }, null).word, sessionBuildStage({ ...claim, landing: "merged" }, null).tone], ["cannot read lone.md", "bad"]);
    const [live] = liveStories({ running: false, stories: [], cloud: [], sessionBuilds: [{ ...claim, story }] });
    assert.deepEqual([live?.id, live?.where], ["lone", "session"]);
    assert.equal(statusCellText(statusCell({ status: "todo" }, live!, null)), "building (session)");
  });

  it("offers Build in session on a ready story not claimed and not in the cloud, with the prompt", () => {
    assert.equal(buildInSessionShown(story, []), true);
    assert.equal(buildInSessionShown(story, ["lone"]), false);
    assert.equal(buildInSessionShown({ ...story, cloud: "running" }, []), false);
    assert.equal(buildInSessionShown({ ...story, cloudReady: false }, []), false);
    assert.equal(buildInSessionPrompt("lone"), "Build story `lone` in session");
  });

  it("gives a story's flag buttons, each pressed while set and posting the other value, and the places it can move to", () => {
    const flags = flagActions({ id: "s", global: true, reload: false, cloudSafe: true });
    assert.deepEqual(flags.map((f) => [f.text, f.on, f.body]), [
      ["Global", true, { id: "s", flag: "global", on: false }],
      ["Reload after", false, { id: "s", flag: "reload", on: true }],
      ["Cloud-safe", true, { id: "s", flag: "cloud", on: false }],
    ]);
    const todo = { status: "todo", cloud: null };
    const free = { elsewhere: false, refill: false };
    assert.deepEqual(moveTargets(todo, "a.md", ["a.md", "b.md"], free), [{ epic: null, label: "lone story" }, { epic: "b.md", label: "b.md" }]);
    assert.deepEqual(moveTargets(todo, null, ["a.md"], free), [{ epic: "a.md", label: "a.md" }], "a lone story is offered no lone story");
    assert.deepEqual(
      [moveTargets({ status: "planned", cloud: null }, null, ["a.md"], free), moveTargets({ status: "todo", cloud: "held" }, null, ["a.md"], free), moveTargets(todo, null, ["a.md"], { ...free, elsewhere: true }), moveTargets(todo, null, ["a.md"], { ...free, refill: true })],
      [[], [], [], []],
      "a story taken up, in the cloud, in a slot or claimed, or a refill story does not move",
    );
  });

  /** An input holding `value`, checked or not. */
  const typed = (value: string, checked = false): InputState => ({ value, checked });

  it("bug K: sends only the settings field that changed", () => {
    assert.deepEqual(settingsBody("ceiling", typed(" 80 ")), { ceiling: 80 });
    assert.deepEqual(settingsBody("stories", typed("")), { stories: null }, "an emptied stories clears it");
    assert.deepEqual(settingsBody("parallel", typed("3")), { parallel: 3 });
    assert.deepEqual(settingsBody("prioritize", typed("widest")), { prioritize: "widest" });
    assert.deepEqual(settingsBody("prioritize", typed("")), { prioritize: null }, "the priority option clears it");
    assert.deepEqual(settingsBody("skipRetro", typed("", true)), { skipRetro: true });
    assert.deepEqual(settingsBody("transport", typed("session")), { transport: "session" });
    assert.deepEqual(settingsBody("modelOverrides", typed("opus=fable sonnet=haiku")), { modelOverrides: "opus=fable sonnet=haiku" }, "D5: the field's pairs go to the server's parser as typed");
    assert.deepEqual(settingsBody("modelOverrides", typed("  ")), { modelOverrides: null }, "D5: an emptied field clears the map");
    assert.deepEqual(settingsBody("haltOnPark", typed("", true)), { haltOnPark: true });
    assert.deepEqual([settingsBody("autoReload", typed("", true)), settingsBody("autoReload", typed(""))], [{ autoReload: true }, { autoReload: false }]);
    assert.deepEqual(settingsBody("phaseCap", typed("4")), { phaseCap: 4 });
    assert.deepEqual(settingsBody("cloudCap", typed("2")), { cloudCap: 2 });
    assert.deepEqual(settingsBody("cloudCap", typed("")), { cloudCap: null }, "an emptied cloudCap clears it, which reads as 0");
    const now = new Date(2026, 11, 8, 12, 0);
    assert.deepEqual(settingsBody("stopAt", typed("18:00"), now), { stopAt: new Date(2026, 11, 8, 18, 0).toISOString() }, "a time still ahead is today's");
    assert.deepEqual(settingsBody("stopAt", typed("07:30"), now), { stopAt: new Date(2026, 11, 9, 7, 30).toISOString() }, "a time already passed is tomorrow's");
    assert.deepEqual(settingsBody("stopAt", typed(""), now), { stopAt: null }, "a cleared picker clears stopAt");
  });

  it("bug K: a poll refreshes every settings input but the ones being edited, so a refused edit comes back to the server's value", () => {
    const settings = { ceiling: 80, stories: 1, parallel: 2, skipRetro: true, transport: "session", modelOverrides: { opus: "fable", sonnet: "haiku" } };
    const all = refreshedInputs(settings, new Set());
    assert.deepEqual([...all.keys()], [...SETTINGS_FIELDS]);
    assert.deepEqual(Object.fromEntries(all), {
      ceiling: typed("80"),
      stories: typed("1"),
      parallel: typed("2"),
      prioritize: typed(""),
      skipRetro: typed("", true),
      transport: typed("session"),
      modelOverrides: typed("opus=fable sonnet=haiku"),
      haltOnPark: typed(""),
      autoReload: typed(""),
      stopAt: typed(""),
      phaseCap: typed(""),
      contextThreshold: typed(""),
      cloudCap: typed("0"),
    });
    assert.deepEqual(refreshedInputs({ ...settings, cloudCap: 4 }, new Set()).get("cloudCap"), typed("4"), "D1: the control shows the stored cloudCap");
    assert.deepEqual(refreshedInputs({ ...settings, cloudCap: null }, new Set()).get("cloudCap"), typed("0"), "D1: a null cloudCap shows as 0");
    const editing = refreshedInputs(settings, new Set(["ceiling"] as const));
    assert.deepEqual([...editing.keys()], SETTINGS_FIELDS.filter((f) => f !== "ceiling"), "the input being edited is left alone, the others refresh");
    assert.deepEqual(refreshedInputs({ ...settings, haltOnPark: true }, new Set()).get("haltOnPark"), { value: "", checked: true }, "the checkbox shows the file's haltOnPark");
    assert.deepEqual(refreshedInputs({ ...settings, autoReload: true }, new Set()).get("autoReload"), typed("", true), "the checkbox shows the stored autoReload");
    assert.deepEqual(refreshedInputs({ ...settings, prioritize: "largest" }, new Set()).get("prioritize"), typed("largest"), "the select shows the file's prioritize");
    assert.deepEqual(refreshedInputs({ ...settings, modelOverrides: null }, new Set()).get("modelOverrides"), typed(""), "D5: no map shows an empty field");
    const none = refreshedInputs(null, new Set());
    assert.deepEqual([none.get("ceiling"), none.get("stories"), none.get("parallel"), none.get("skipRetro"), none.get("transport"), none.get("modelOverrides"), none.get("stopAt")], [typed(""), typed(""), typed("1"), typed(""), typed("session"), typed(""), typed("")]);
  });

  it("shows a stopAt in the time picker as its local time while it has not passed, and empty once it has or while unset", () => {
    const at = new Date(2026, 11, 8, 12, 0);
    const ahead = { ceiling: 80, stopAt: new Date(2026, 11, 9, 7, 30).toISOString() };
    assert.deepEqual(refreshedInputs(ahead, new Set(), at).get("stopAt"), typed("07:30"));
    assert.deepEqual(refreshedInputs({ ceiling: 80, stopAt: new Date(2026, 11, 8, 11, 0).toISOString() }, new Set(), at).get("stopAt"), typed(""));
    assert.deepEqual(refreshedInputs({ ceiling: 80, stopAt: null }, new Set(), at).get("stopAt"), typed(""));
    assert.ok(!refreshedInputs(ahead, new Set(["stopAt"] as const), at).has("stopAt"), "a picker being edited is left alone");
  });

  it("shows Stop after pressed on the marked story only, and a press of it clears the mark", () => {
    assert.equal(stopAfterPressed("one", { stopAfter: "one" }), true);
    assert.equal(stopAfterPressed("two", { stopAfter: "one" }), false);
    assert.equal(stopAfterPressed("one", null), false);
    assert.deepEqual(stopAfterBody("one", false), { name: "one", on: true });
    assert.deepEqual(stopAfterBody("one", true), { name: "one", on: false });
  });

  it("shows Focus pressed on the focus epic's head only", () => {
    assert.equal(focusPressed("e.md", { focusEpic: "e.md" }), true);
    assert.equal(focusPressed("f.md", { focusEpic: "e.md" }), false);
    assert.equal(focusPressed("e.md", null), false);
  });

  it("shows Stop after step pressed while a running runner's stories is 0 and Stop after story while it is the stories under way, whatever set it", () => {
    assert.equal(stopPressed("now", true, { stories: 0 }, 1), true);
    assert.equal(stopPressed("now", true, { stories: 0, ceiling: 80 }, 0), true, "a stories the countdown brought to 0 too");
    for (const settings of [{ stories: 1 }, null]) assert.equal(stopPressed("now", true, settings, 1), false);
    assert.equal(stopPressed("now", false, { stories: 0 }, 0), false, "no runner, nothing to stop");
    assert.equal(stopPressed("after-story", true, { stories: 1 }, 1), true, "a stories of 1 with one under way, typed or counted down, not only a press");
    assert.equal(stopPressed("after-story", true, { stories: 2 }, 2), true, "two under way in two slots");
    for (const settings of [{ stories: 1 }, { stories: 3 }, null]) assert.equal(stopPressed("after-story", true, settings, 2), false);
    assert.equal(stopPressed("after-story", true, { stories: 0 }, 0), false, "none under way: a 0 is Stop after step's alone");
    assert.equal(stopPressed("after-story", false, { stories: 1 }, 1), false, "no runner, nothing to stop");
  });

  it("a press of a pressed stop button posts clear; an unpressed button posts its own when", () => {
    assert.deepEqual([stopWhen("now", true), stopWhen("after-story", true), stopWhen("now", false), stopWhen("after-story", false)], ["clear", "clear", "now", "after-story"]);
  });
});
