import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { QueueRun } from "../run-queue.ts";
import { applyCommand, type BacklogRecords } from "./backlog-commands.ts";
import { parseStory } from "./backlog-record.ts";
import { world } from "./run-queue-world.ts";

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
});
