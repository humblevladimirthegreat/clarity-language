import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import { QueueRun } from "../run-queue.ts";
import { applyCommand, type BacklogRecords } from "./backlog-commands.ts";
import { decide } from "./backlog-decide.ts";
import { parseStory } from "./backlog-record.ts";
import { parkOf } from "./run-queue-life.ts";
import { limitsOf, smallRun, world } from "./run-queue-world.ts";

describe("the events of a story's run", () => {
  it("every state the event log passed through parses, and one phase added exactly two events", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:P1", "alpha:P2"]);
    const events = w.store.events();
    const kinds = events.map((event) => event.command.kind);
    assert.equal(kinds.at(-1), "done");

    // The log replayed from a backlog with no record: each event is accepted, and the record it leaves is one a
    // store would read back, parsed here from its JSON as a store holds it.
    let records: BacklogRecords = { stories: {}, epics: {} };
    const statuses: string[] = [];
    for (const event of events) {
      assert.deepEqual(event.subject, { kind: "story", id: "alpha" });
      const applied = applyCommand(records, event.command, { by: event.by, at: event.at });
      assert.ok(applied.ok, applied.ok ? "" : `event ${event.seq} (${event.command.kind}): ${applied.refusal}`);
      records = applied.records;
      const stored: unknown = JSON.parse(JSON.stringify(records.stories.alpha));
      const record = parseStory("alpha", stored);
      assert.deepEqual(record, records.stories.alpha, `event ${event.seq} (${event.command.kind})`);
      if (statuses.at(-1) !== record.life.status) statuses.push(record.life.status);
    }
    assert.deepEqual(statuses, ["todo", "planned", "running", "finishing", "done"]);
    assert.deepEqual(records.stories.alpha?.life, w.store.story("alpha")?.life, "the replay ends where the store is");

    // A phase is its start and its end and nothing between: from the first phase's start to the last one's end the
    // log holds two events a phase.
    const first = kinds.indexOf("phase-started");
    const last = kinds.lastIndexOf("phase-ended");
    assert.deepEqual(kinds.slice(first, last + 1), ["phase-started", "phase-ended", "phase-started", "phase-ended"]);
    const ended = events.flatMap((event) => (event.command.kind === "phase-ended" ? [event.command.finished] : []));
    assert.deepEqual(ended, ["P1", "P2"]);
  });

  it("a pass over one small story with a carryover leaves no commit on main but the run's merge, and the event log shows its lifecycle and its spent", async () => {
    const w = world(["alpha"], { planPhases: 1, carryover: true });
    smallRun(w);
    // One story may merge, so the pass ends before it takes the carryover story up.
    w.limits = limitsOf({ ceiling: 98, stories: 1 });
    w.usage = [10, 12, 15, 16, 17, 18];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:P1"]);

    // Main gets the run's merge and nothing else: no commit of its own, and no file staged, moved or removed there.
    const merged = "merge --no-ff --no-edit -m alpha: merge run/alpha run/alpha";
    assert.deepEqual(w.mainGit.filter((a) => ["commit", "add", "mv", "rm", "merge"].includes(a[0]!)).map((a) => a.join(" ")), [merged]);
    // The files a status change carries are commits on the run branch, made before the merge that brings them.
    const carried = ["alpha: carryover story alpha-rest", "alpha: done, its story file moved to docs/backlog/done/"];
    assert.deepEqual(w.commits.filter((c) => carried.includes(c) || c === merged), [...carried, merged]);
    for (const [file, there] of [["stories/alpha-rest.md", true], ["done/alpha.md", true], ["stories/alpha.md", false], ["epics/ready/alpha-epic.md", true]] as const) {
      assert.equal(existsSync(join(w.root, "docs/backlog", file)), there, file);
    }

    // The lifecycle, as the commands the store took, all about the story itself.
    const events = w.store.events();
    assert.deepEqual(events.map((event) => event.subject), events.map(() => ({ kind: "story", id: "alpha" })));
    const lifecycle = events.map((event) => event.command.kind).filter((kind) => kind !== "session-added" && kind !== "spend-recorded" && kind !== "step-begun");
    assert.deepEqual(lifecycle, ["taken-up", "planned", "priority-staged", "run-started", "phase-started", "phase-ended", "finishing", "done"]);
    const begun = events.flatMap((event) => (event.command.kind === "step-begun" ? [event.command.step] : []));
    assert.deepEqual(begun, ["retro", "optimize", "rebase", "merge", "fold", "cleanup"], "the end's steps, each begun ahead");
    const planned = events.find((event) => event.command.kind === "planned")!;
    assert.deepEqual(planned.command, { kind: "planned", id: "alpha", phases: ["P1"], small: false, carryover: "alpha-rest" });
    const staged = events.find((event) => event.command.kind === "priority-staged")!;
    assert.equal(staged.by, "runner-carryover");
    assert.deepEqual(staged.command, { kind: "priority-staged", id: "alpha", story: "alpha-rest", value: 1 });
    // The carryover has a record only once its file is on main: the done command gives it one, with the staged priority.
    assert.deepEqual(w.store.story("alpha-rest")?.priority, { value: 1, by: "runner-carryover", at: w.deps.now().toISOString() });
    assert.equal(w.store.story("alpha-rest")?.life.status, "todo");

    // What the run spent, each step in the event that ended it, is what the done story's record holds, each entry
    // with the id the record gave it: the runner's, counted from 1.
    const spent = events.flatMap((event) => (event.command.kind === "spend-recorded" || event.command.kind === "phase-ended" ? [event.command.spent] : []));
    assert.deepEqual(spent.map((entry) => [entry?.step, entry?.usd]), [["planning", 1.5], ["phase P1", 0.8], ["retro", 0], ["optimize", 0]]);
    const done = w.store.story("alpha")!.life;
    assert.equal(done.status, "done");
    assert.deepEqual(done.spent, spent.map((entry, i) => ({ ...entry, id: `runner-${i + 1}` })));
  });

  it("a run parked by a BLOCKED phase, answered through decide, taken up and merged with a carryover leaves on main the answer's commit and the run's merge only", async () => {
    const w = world(["alpha"], { planPhases: 1, carryover: true });
    smallRun(w);
    w.usage = [10];
    w.outcomes = ["BLOCKED"];
    w.reportBody = "\n## Open decisions\n\n1. **Which spelling.**\n   - (a) one\n   - (b) two\n   - **Recommendation:** (a).\n";
    w.afterPhase = (count) => {
      if (count === 1) w.reportBody = "";
    };
    await new QueueRun(w.deps, { resume: false }).run();
    assert.deepEqual(w.phases, ["alpha:P1"]);
    assert.ok(parkOf(w.run("alpha").life), "the BLOCKED phase parks the story");

    // The user's answer, as `npm run backlog -- decide alpha 1 --accept` gives it, with the world's git on its root.
    const answer = decide(w.root, { target: "alpha", n: 1, answer: { accept: true } }, "user", { git: w.deps.git, now: w.deps.now, pause: () => {} });
    assert.ok(answer.ok && answer.lifted, JSON.stringify(answer));
    // One story may merge, so the pass ends before it takes the carryover story up.
    w.limits = limitsOf({ ceiling: 98, stories: 1 });
    await new QueueRun(w.deps, { resume: false }).run();
    assert.deepEqual(w.phases, ["alpha:P1", "alpha:P1:rest"], "the next pick takes the story up and reruns its phase");
    assert.equal(w.story("alpha").status, "done");
    assert.equal(parkOf(w.run("alpha").life), undefined);

    const file = "docs/backlog/stories/alpha.md";
    const written = w.mainGit.filter((a) => ["commit", "add", "mv", "rm", "merge"].includes(a[0]!)).map((a) => a.join(" "));
    assert.deepEqual(written, [`add --all -- ${file}`, `commit --only --quiet -m alpha: user decision 1 -- ${file}`, "merge --no-ff --no-edit -m alpha: merge run/alpha run/alpha"]);
    assert.ok(existsSync(join(w.root, "docs/backlog/stories/alpha-rest.md")), "the carryover reaches main with the merge");
  });
});
