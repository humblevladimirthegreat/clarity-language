import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import { QueueRun } from "../run-queue.ts";
import { applyCommand, type BacklogRecords } from "./backlog-commands.ts";
import { decide } from "./backlog-decide.ts";
import { parseStory } from "./backlog-record.ts";
import { parkOf } from "./run-queue-life.ts";
import { quietRun, world } from "./run-queue-world.ts";
import { storyId } from "./plan-paths.ts";

describe("the events of a story's run", () => {
  it("every state the event log passed through parses, and a phase adds its start, its end and a handoff's spend but for its steps", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:1", "alpha:2"]);
    const events = w.store.events();
    // A step of the runner that leaves nothing else on the record is a `moved`; the rest is what the run did.
    const kinds = events.map((event) => event.command.kind).filter((kind) => kind !== "moved");
    // The optimize after the merge records its spend on the done story.
    assert.deepEqual(kinds.slice(-2), ["done", "spend-recorded"]);

    // The log replayed from a backlog with no record: each event is accepted, and the record it leaves is one a
    // store would read back, parsed here from its JSON as a store holds it.
    let records: BacklogRecords = { stories: {}, epics: {}, settings: {} };
    const statuses: string[] = [];
    for (const event of events) {
      assert.deepEqual(event.subject, { kind: "story", id: "alpha" });
      const applied = applyCommand(records, event.command, { by: event.by, at: event.at });
      assert.ok(applied.ok, applied.ok ? "" : `event ${event.seq} (${event.command.kind}): ${applied.refusal}`);
      records = applied.records;
      const stored: unknown = JSON.parse(JSON.stringify(records.stories[storyId("alpha")]));
      const record = parseStory("alpha", stored);
      assert.deepEqual(record, records.stories[storyId("alpha")], `event ${event.seq} (${event.command.kind})`);
      if (statuses.at(-1) !== record.life.status) statuses.push(record.life.status);
    }
    assert.deepEqual(statuses, ["todo", "planned", "running", "finishing", "done"]);
    assert.deepEqual(records.stories[storyId("alpha")]?.life, w.store.story(storyId("alpha"))?.life, "the replay ends where the store is");

    // A phase is its start and its end, its steps apart, and a handoff's has the owner's spend between them, written as
    // the gate starts.
    const first = kinds.indexOf("phase-started");
    const last = kinds.lastIndexOf("phase-ended");
    assert.deepEqual(kinds.slice(first, last + 1), ["phase-started", "spend-recorded", "phase-ended", "phase-started", "phase-ended"]);
    const spends = events.flatMap(({ command: c }) => (c.kind === "phase-ended" || c.kind === "spend-recorded" ? [`${c.kind} ${c.spent?.step ?? "-"}`] : []));
    assert.deepEqual(spends.slice(0, 3), ["spend-recorded phase 1", "phase-ended -", "phase-ended phase 2"]);
    const ended = events.flatMap((event) => (event.command.kind === "phase-ended" ? [event.command.finished] : []));
    assert.deepEqual(ended, ["1", "2"]);
  });

  it("a pass over a quiet one-phase story leaves no commit on main but the run's merge, and the event log shows its lifecycle and its spent", async () => {
    const w = world(["alpha"], { phases: 1 });
    quietRun(w);
    w.usage = [10, 12, 15, 16, 17, 18];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:1"]);

    // Main gets the run's merge and nothing else: no commit of its own, and no file staged, moved or removed there.
    const merged = "merge --no-ff --no-edit -m alpha: merge run/alpha run/alpha";
    assert.deepEqual(w.mainGit.filter((a) => ["commit", "add", "mv", "rm", "merge"].includes(a[0]!)).map((a) => a.join(" ")), [merged]);
    // The files a status change carries are commits on the run branch, made before the merge that brings them.
    const carried = ["alpha: done, its story file moved to docs/backlog/done/"];
    assert.deepEqual(w.commits.filter((c) => carried.includes(c) || c === merged), [...carried, merged]);
    for (const [file, there] of [["done/alpha.md", true], ["stories/alpha.md", false], ["epics/alpha-epic.md", false]] as const) {
      assert.equal(existsSync(join(w.root, "docs/backlog", file)), there, file);
    }

    // The lifecycle, as the commands the store took, all about the story itself.
    const events = w.store.events();
    assert.deepEqual(events.map((event) => event.subject), events.map(() => ({ kind: "story", id: "alpha" })));
    const lifecycle = events.map((event) => event.command.kind).filter((kind) => !["session-added", "spend-recorded", "step-begun", "moved"].includes(kind));
    assert.deepEqual(lifecycle, ["taken-up", "planned", "run-started", "phase-started", "phase-ended", "finishing", "done"]);
    const begun = events.flatMap((event) => (event.command.kind === "step-begun" ? [event.command.step] : []));
    assert.deepEqual(begun, ["retro", "rebase", "merge", "fold", "cleanup"], "the end's steps, each begun ahead: the retro gate skips the retro of a quiet one-phase story, and the optimize with it");
    const planned = events.find((event) => event.command.kind === "planned")!;
    assert.deepEqual(planned.command, { kind: "planned", id: "alpha", phases: ["1"], small: false });

    // What the run spent, each step in the event that ended it, is what the done story's record holds, each entry
    // with the id the record gave it: the runner's, counted from 1.
    const spent = events.flatMap((event) => (event.command.kind === "spend-recorded" || event.command.kind === "phase-ended" ? [event.command.spent] : []));
    assert.deepEqual(spent.map((entry) => [entry?.step, entry?.usd]), [["phase 1", 0.8], ["retro", 0]]);
    assert.deepEqual(w.store.story(storyId("alpha"))!.life.spent, spent.map((entry, i) => ({ ...entry, id: `runner-${i + 1}` })));
  });

  it("a run parked by a BLOCKED phase, answered through decide, taken up and merged leaves on main the answer's commit and the run's merge only", async () => {
    const w = world(["alpha"], { phases: 1 });
    quietRun(w);
    w.usage = [10];
    w.outcomes = ["BLOCKED"];
    w.reportBody = "\n## Open decisions\n\n1. **Which spelling.**\n   - (a) one\n   - (b) two\n\n   **Class:** blocking, Language goals.\n   **Recommendation (high):** (a).\n";
    w.afterPhase = (count) => {
      if (count === 1) w.reportBody = "";
    };
    await new QueueRun(w.deps, { resume: false }).run();
    assert.deepEqual(w.phases, ["alpha:1"]);
    assert.ok(parkOf(w.run("alpha").life), "the BLOCKED phase parks the story");

    // The user's answer, as `npm run backlog -- decide alpha 1 --accept` gives it, with the world's git on its root.
    const answer = decide(w.root, { target: "alpha", n: 1, answer: { accept: true } }, "user", { git: w.deps.git, now: w.deps.now, pause: () => {} });
    assert.ok(answer.ok && answer.lifted, JSON.stringify(answer));
    await new QueueRun(w.deps, { resume: false }).run();
    assert.deepEqual(w.phases, ["alpha:1", "alpha:1:rest"], "the next pick takes the story up and reruns its phase");
    assert.equal(w.story("alpha").status, "done");
    assert.equal(parkOf(w.run("alpha").life), undefined);

    const file = "docs/backlog/stories/alpha.md";
    const written = w.mainGit.filter((a) => ["commit", "add", "mv", "rm", "merge"].includes(a[0]!)).map((a) => a.join(" "));
    assert.deepEqual(written, [`add --all -- ${file}`, `commit --only --quiet -m alpha: user decision 1 -- ${file}`, "merge --no-ff --no-edit -m alpha: merge run/alpha run/alpha"]);
  });
});
