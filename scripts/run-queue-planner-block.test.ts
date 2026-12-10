/**
 * The planner's block: a planner that meets a user decision parks its epic, or its lone story, in the backlog's store
 * before the plan check, with no write to main; a story not ready at planning ends its slot with no stop and no park.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { loadBacklog, readiness } from "./lib/backlog.ts";
import { decide } from "./lib/backlog-decide.ts";
import { plan } from "./lib/run-queue-planning.ts";
import { EPICS_READY_DIR, EPICS_REFINING_DIR } from "./lib/plan-paths.ts";
import { parkOf, stopOf } from "./lib/run-queue-life.ts";
import { sendCommand } from "./lib/run-queue-store.ts";
import { QueueRun } from "./run-queue.ts";
import { addLone, putStory, storyOf, type World, world } from "./lib/run-queue-world.ts";

/** Whether the runner ran `git add` or `git commit` in the main checkout. */
const wroteMain = (w: World): boolean => w.mainGit.some((a) => a[0] === "add" || a[0] === "commit");

/**
 * A planner that returns `result`, a blocked one, in place of a plan; other agents run as the world's do. Gives the
 * stories the planner was launched for, in order.
 */
function blockedPlanner(w: World, result: Record<string, unknown>): string[] {
  const planned: string[] = [];
  const agent = w.deps.agent;
  w.deps.agent = async (launch) => {
    if (launch.role !== "planner") return agent(launch);
    planned.push(launch.id);
    return { session: "s", exit: 0, result: { outcome: "blocked", ...result }, log: "log" };
  };
  return planned;
}

/** A planner's park as the runner sends it, of one decision `text`. */
const parkOf1 = (text: string) => ({ at: "2026-12-05T10:00:00.000Z", by: "planner" as const, decisions: [{ n: 1, text, recommendation: null, confidence: null }] });

describe("run-queue planner block", () => {
  it("a planner's block on an epic's story parks the epic with the result's decisions, so no story of the epic is ready, and writes nothing on main", async () => {
    const w = world(["alpha"]);
    putStory(w.root, storyOf("beta", { epic: "alpha-epic.md", priority: 2 }));
    w.usage = [10];
    const planned = blockedPlanner(w, {
      decisions: [
        { text: "**Which spelling.**\n   - (a) one\n   - (b) two", recommendation: "(a)", confidence: "high" },
        { text: "**Which page.**", recommendation: null },
      ],
    });
    await new QueueRun(w.deps, { resume: false }).run();
    const park = w.store.epic("alpha-epic.md")?.park;
    assert.ok(park, "the epic's record holds the park");
    assert.equal(park.by, "planner");
    assert.equal(park.phase, undefined);
    assert.deepEqual(
      park.decisions.map((d) => [d.n, d.text, d.recommendation, d.confidence]),
      [
        [1, "**Which spelling.**\n   - (a) one\n   - (b) two", "(a)", "high"],
        [2, "**Which page.**", null, null],
      ],
    );
    assert.equal(parkOf(w.run("alpha").life), undefined, "the story has no park of its own");
    assert.equal(stopOf(w.run("alpha").life), undefined, "a park records no stop");
    const backlog = loadBacklog(w.root);
    for (const s of backlog.stories) assert.equal(readiness(backlog, s).ready, false, `${s.id} is not ready while its epic is parked`);
    assert.deepEqual(planned, ["alpha"], "beta is not planned");
    assert.ok(existsSync(join(w.root, EPICS_READY_DIR, "alpha-epic.md")), "the epic stays in ready/");
    assert.equal(existsSync(join(w.root, EPICS_REFINING_DIR, "alpha-epic.md")), false);
    assert.equal(wroteMain(w), false, w.mainGit.map((a) => a.join(" ")).join("\n"));
  });

  it("after a planner's block on an epic's story, the last decide makes every story of the epic ready and leaves the answer in the epic in one commit", async () => {
    const w = world(["alpha"]);
    putStory(w.root, storyOf("beta", { epic: "alpha-epic.md", priority: 2 }));
    w.usage = [10];
    blockedPlanner(w, { decisions: [{ text: "**Which spelling.**", recommendation: "(a)", confidence: "high" }, { text: "**Which page.**", recommendation: null }] });
    await new QueueRun(w.deps, { resume: false }).run();
    assert.ok(w.store.epic("alpha-epic.md")?.park, "the epic is parked");
    const ready = (): boolean[] => {
      const backlog = loadBacklog(w.root);
      return backlog.stories.map((s) => readiness(backlog, s).ready);
    };
    const deps = { git: w.deps.git, now: w.deps.now, pause: () => {} };

    const first = decide(w.root, { target: "alpha-epic.md", n: 1, answer: { accept: true } }, "user", deps);
    assert.ok(first.ok && !first.lifted, JSON.stringify(first));
    assert.deepEqual(ready(), [false, false], "one decision is still open");
    const from = w.mainGit.length;
    const last = decide(w.root, { target: "alpha-epic.md", n: 2, answer: { text: "the grammar page" } }, "user", deps);
    assert.ok(last.ok && last.lifted, JSON.stringify(last));
    assert.equal(w.store.epic("alpha-epic.md")?.park, undefined, "the last answer removes the epic's park");
    assert.deepEqual(ready(), [true, true], "every story of the epic is ready");

    const file = join(EPICS_READY_DIR, "alpha-epic.md");
    const written = w.mainGit.slice(from).filter((a) => a[0] === "add" || a[0] === "commit").map((a) => a.join(" "));
    assert.deepEqual(written, [`add --all -- ${file}`, `commit --only --quiet -m alpha-epic.md: user decision 2 -- ${file}`]);
    assert.match(readFileSync(join(w.root, file), "utf8"), /the grammar page/);
  });

  it("a planner's block on a lone story parks the story, a `blocking` alone as one decision", async () => {
    const w = world([]);
    addLone(w, "solo", 1);
    w.usage = [10];
    blockedPlanner(w, { blocking: "which spelling" });
    await new QueueRun(w.deps, { resume: false }).run();
    const park = parkOf(w.run("solo").life);
    assert.ok(park, "the story's record holds the park");
    assert.equal(park.by, "planner");
    assert.deepEqual(park.decisions, [{ n: 1, text: "which spelling", recommendation: null, confidence: null }]);
    assert.equal(stopOf(w.run("solo").life), undefined);
    assert.equal(wroteMain(w), false, w.mainGit.map((a) => a.join(" ")).join("\n"));
  });

  it("a blocked result with neither decisions nor `blocking` stops the story, naming the result's issue", async () => {
    const w = world([]);
    addLone(w, "solo", 1);
    w.usage = [10];
    blockedPlanner(w, { decisions: [] });
    await new QueueRun(w.deps, { resume: false }).run();
    assert.match(stopOf(w.run("solo").life)?.reason ?? "", /the planner's result: .*decisions/);
    assert.equal(parkOf(w.run("solo").life), undefined);
  });

  it("a story not ready at planning ends its slot with no stop and no park", async () => {
    const w = world(["alpha"]);
    sendCommand(w.root, { kind: "parked", subject: { kind: "epic", id: "alpha-epic.md" }, park: parkOf1("Split the epic?") }, "runner");
    const tr = new QueueRun(w.deps, { resume: false });
    await assert.rejects(plan(tr, "alpha"), (e: Error & { kind?: string }) => e.kind === "skipped" && /not ready to plan: .*alpha-epic\.md parked/.test(e.message));
    assert.equal(stopOf(w.run("alpha").life), undefined);
    assert.equal(parkOf(w.run("alpha").life), undefined);
    assert.equal(w.store.epic("alpha-epic.md")?.park?.decisions.length, 1, "the epic's park stays as it was");
    assert.deepEqual(w.agents, []);
  });

  it("planning clears a lifted park on the story's record, so a new block parks the story again", async () => {
    const w = world([]);
    addLone(w, "solo", 1);
    w.usage = [10];
    sendCommand(w.root, { kind: "parked", subject: { kind: "story", id: "solo" }, park: parkOf1("Which one?") }, "runner");
    sendCommand(w.root, { kind: "decision-answered", subject: { kind: "story", id: "solo" }, n: 1, text: "this one", accepted: false, at: "2026-12-05T11:00:00.000Z" }, "user");
    assert.ok(parkOf(w.run("solo").life)?.lifted !== undefined);
    blockedPlanner(w, { decisions: [{ text: "Which page?" }] });
    const tr = new QueueRun(w.deps, { resume: false });
    await assert.rejects(plan(tr, "solo"), (e: Error & { kind?: string }) => e.kind === "parked");
    assert.ok(w.store.events().some((e) => e.command.kind === "park-cleared" && e.command.id === "solo"));
    const park = parkOf(w.run("solo").life)!;
    assert.deepEqual(park.decisions.map((d) => d.text), ["Which page?"]);
    assert.equal(park.lifted, undefined);
  });
});
