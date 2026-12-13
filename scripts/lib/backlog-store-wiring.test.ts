import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { backlogRules, type Command } from "./backlog-commands.ts";
import type { EpicRecord, StoryRecord } from "./backlog-record.ts";
import { memoryStore, type Store, type StoreDump } from "./backlog-store.ts";
import { storyId } from "./plan-paths.ts";

// The engine and the backlog's rules were written apart, each against the same shapes. This test puts the real ones
// together, in memory only, with no cast anywhere; the snapshot's side is `backlog-store-snapshot.test.ts`'s.

const NOW = new Date("2026-03-04T05:06:07.000Z");
const open = (dump: StoreDump | null): Store<StoryRecord, EpicRecord, Command> => memoryStore(backlogRules, dump, { now: () => NOW });

describe("the backlog store's parts fit", () => {
  it("applies a priority set by the UI, reads it back and adds one event", () => {
    const store = open(null);
    const command: Command = { kind: "priority-set", subject: { kind: "story", id: "tidy-up" }, value: 2 };
    const event = { seq: 1, at: NOW.toISOString(), by: "ui", subject: command.subject, command };
    assert.deepEqual(store.apply(command, "ui"), { ok: true, event });
    assert.deepEqual(store.story(storyId("tidy-up"))?.priority, { value: 2, by: "ui", at: NOW.toISOString() });
    assert.deepEqual(store.events(), [event]);
    store.close();
  });
});
