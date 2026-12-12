import assert from "node:assert/strict";
import { join } from "node:path";
import { describe, it } from "node:test";

import type { BacklogRecords, Command } from "./lib/backlog-commands.ts";
import type { DoctorDeps } from "./lib/backlog-doctor.ts";
import type { StoryRecord } from "./lib/backlog-record.ts";
import type { Park } from "./lib/backlog-schemas.ts";
import { STORIES_DIR } from "./lib/plan-paths.ts";
import type { GitResult } from "./lib/git-run.ts";
import { runDoctor } from "./lib/run-queue-doctor.ts";
import { tempCheckout } from "./lib/temp-checkout.ts";

const ROOT = tempCheckout("run-queue-doctor-");

/** A todo story parked by the planner on one decision, unanswered in the store. */
const parked = (): StoryRecord => {
  const park: Park = { at: "2026-12-01T10:00:00Z", by: "planner", decisions: [{ n: 1, text: "Which way?", recommendation: "left", confidence: "high" }] };
  return { life: { status: "todo", park }, priority: null, skipRetro: false, created: null, staged: {} };
};

/** The doctor's deps over `stories`, each story's file in `stories/` holding `texts[id]`, with no git, watcher or backup distance. */
function depsOf(stories: Record<string, StoryRecord>, texts: Record<string, string>): Partial<DoctorDeps> {
  const files = new Map(Object.keys(stories).map((id) => [join(ROOT, STORIES_DIR, `${id}.md`), texts[id] ?? ""]));
  const git = (_cwd: string, ...args: string[]): GitResult => {
    throw new Error(`unexpected git ${args.join(" ")}`);
  };
  const records: BacklogRecords = { stories, epics: {}, settings: {} };
  return { git, exists: (p) => files.has(p), read: (p) => files.get(p) ?? null, records: () => records, watchers: () => [], landing: () => false, lastEvent: () => 0, backedEvent: () => null };
}

const answered = "# A story\n\n## Open decisions\n\n1. Which way?\n\n   **User decision (2026-12-03):** left\n";
const open = "# A story\n\n## Open decisions\n\n1. Which way?\n";

describe("the runner's doctor step", () => {
  it("applies the answer the story file gives and the store lacks, and goes on", () => {
    const applied: Command[] = [];
    const logged: string[] = [];
    const stop = runDoctor(ROOT, {
      log: (line) => logged.push(line),
      apply: (command) => (applied.push(command), { ok: true }),
      doctor: depsOf({ s1: parked() }, { s1: answered }),
    });
    assert.equal(stop, null);
    assert.deepEqual(applied, [{ kind: "decision-answered", subject: { kind: "story", id: "s1" }, n: 1, text: "left", accepted: true, at: "2026-12-03T00:00:00.000Z" }]);
    assert.equal(logged.length, 1);
    assert.match(logged[0]!, /^doctor settled decision s1: /);
  });

  it("stops naming the line it cannot settle, and stops on a settle the store refuses", () => {
    const record = parked();
    record.life = { status: "todo", park: { ...(record.life as { park: Park }).park, decisions: [{ n: 1, text: "Which way?", recommendation: "left", confidence: "high", answer: { text: "right", accepted: false, at: "2026-12-02T09:00:00Z" } }] } };
    const logged: string[] = [];
    const stop = runDoctor(ROOT, { log: (line) => logged.push(line), apply: () => assert.fail("nothing to settle"), doctor: depsOf({ s2: record }, { s2: open }) });
    assert.match(stop!, /^the backlog doctor found a mismatch the runner cannot settle: decision s2: the store answers decision 1 of s2's park .* \(fix: npm run backlog -- decide s2 1 "right"\); npm run backlog -- doctor lists them$/);
    assert.deepEqual(logged.map((l) => l.split(":")[0]), ["doctor"]);

    const refused = runDoctor(ROOT, { log: () => {}, apply: () => ({ ok: false, refusal: "the story is not parked" }), doctor: depsOf({ s1: parked() }, { s1: answered }) });
    assert.match(refused!, /decision s1: .*; the store refused the runner's settle: the story is not parked; npm run backlog -- doctor lists them$/);
  });
});
