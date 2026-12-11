import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { backlogRules, type Command } from "./backlog-commands.ts";
import type { EpicRecord, StoryRecord } from "./backlog-record.ts";
import { dumpToFiles, filesToDump } from "./backlog-snapshot.ts";
import { memoryStore, type Store, type StoreDump } from "./backlog-store.ts";
import { storyId } from "./plan-paths.ts";

// The engine, the backlog's rules and the snapshot were written apart, each against the same shapes.
// These tests put the real ones together, in memory only, with no cast anywhere.

const NOW = new Date("2026-03-04T05:06:07.000Z");
const open = (dump: StoreDump | null): Store<StoryRecord, EpicRecord, Command> => memoryStore(backlogRules, dump, { now: () => NOW });

describe("the backlog store's parts fit", () => {
  it("applies a priority set by the UI, reads it back and adds one event", () => {
    const store = open(null);
    const command: Command = { kind: "priority-set", subject: { kind: "story", id: "tidy-up" }, value: 2 };
    const result = store.apply(command, "ui");
    assert.ok(result.ok, result.ok ? "" : result.refusal);
    assert.deepEqual(store.story(storyId("tidy-up"))?.priority, { value: 2, by: "ui", at: NOW.toISOString() });
    assert.deepEqual(store.events(), [{ seq: 1, at: NOW.toISOString(), by: "ui", subject: command.subject, command }]);
    assert.deepEqual(store.events(), [result.event]);
    store.close();
  });

  it("rebuilds an equal store from the snapshot's files", () => {
    const first = open(null);
    for (const command of [
      { kind: "priority-set", subject: { kind: "story", id: "tidy-up" }, value: 2 },
      { kind: "priority-set", subject: { kind: "epic", id: "big.md" }, value: 1.5 },
      { kind: "priority-set", subject: { kind: "story", id: "tidy-up" }, value: 3 },
    ] satisfies Command[]) {
      const result = first.apply(command, "ui");
      assert.ok(result.ok, result.ok ? "" : result.refusal);
    }
    const files = dumpToFiles(first.dump());
    assert.ok(files.has("stories/tidy-up.json") && files.has("epics/big.md.json") && files.has("events/2026-03.json"), [...files.keys()].join(" "));
    const second = open(filesToDump(files));
    assert.deepEqual(second.all(), first.all());
    assert.deepEqual(second.events(), first.events());
    assert.equal(second.events().length, 3);
    assert.deepEqual(dumpToFiles(second.dump()), files);
    first.close();
    second.close();
  });
});
