/**
 * The runner UI page's **Next**, **Stop after** and **Focus** buttons in a DOM (happy-dom, with `index.html`'s body):
 * their pressed state comes from the settings, so the status poll after a press draws the backlog again.
 */
import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "node:test";

import type { StatusBody } from "./lib/runner-api.ts";
import type { BacklogStoryView, BacklogView } from "./lib/run-queue-status.ts";
import { pageWindow as window } from "./lib/runner-ui-test-dom.ts";
import { when } from "./runner-ui/times.ts";

/** The settings the stub's `/api/status` holds. */
let settings: Record<string, unknown> = {};
/** The load it holds. */
let load: StatusBody["load"] = null;
/** The machine's other runners it holds. */
let otherRunners: StatusBody["otherRunners"] = [];
/** The paths the stub `fetch` saw. */
const requests: string[] = [];

function status(): StatusBody {
  return {
    running: false, pid: null, started: null, stories: [], idle: [], settings, reload: null, lockError: null, merged: [], parallel: 1, stops: [], canResume: false,
    cloud: [], cloudCount: 0, cloudCap: 0, cloudStop: null, sessionBuilds: [], load, otherRunners, usage: null, staleCode: null,
    stopAfterFired: null, slotHold: null, idleReason: null, backupBehind: null, reloadCommand: null, waitingCommands: [], doctor: [], live: {}, readOnly: false,
  };
}

const story: BacklogStoryView = {
  id: "my-story", status: "todo", priority: 1, effort: "high", model: null, size: 1, phase: null, rest: false, stop: null, park: null, decisions: [], settled: false,
  ready: true, blocks: [], spent: { usd: 0, unpriced: 0, cells: {} }, cloudSafe: false, reload: false, global: false, areas: [], skipRetro: false, last: false, cut: null,
  paused: false, cloudReady: true, cloud: null, cloudBlock: null, capSplitFrom: null,
};
const backlog: BacklogView = {
  items: [{ kind: "epic", name: "my-epic.md", priority: 1, standing: false, parallel: false, refill: null, noPriority: false, park: null, spent: null, stories: [story] }],
  opportunities: [],
  next: [],
};

const stubFetch = (async (path: string) => {
  requests.push(path);
  return new Response(JSON.stringify(path === "/api/backlog" ? backlog : status()), { status: 200, headers: { "Content-Type": "application/json" } });
}) as typeof fetch;

// The page's modules are imported by URL, so the repo's typecheck (no DOM lib) does not follow them; the runner UI's own
// tsconfig checks them.
const page = (file: string): Promise<unknown> => import(new URL(`./runner-ui/${file}`, import.meta.url).href);
const { pollStatus } = (await page("status-panel.ts")) as { pollStatus: () => Promise<void> };
const { pollBacklog } = (await page("backlog-panel.ts")) as { pollBacklog: () => Promise<void> };

const pressed = (cls: string): string | null | undefined => window.document.querySelector(`#backlog button.${cls}`)?.getAttribute("aria-pressed");

describe("runner-ui marks", () => {
  let foundFetch = globalThis.fetch;
  beforeEach(async () => {
    foundFetch = globalThis.fetch;
    globalThis.fetch = stubFetch;
    settings = {};
    await pollStatus();
    await pollBacklog();
    requests.length = 0;
  });
  afterEach(async () => {
    settings = {};
    await pollStatus();
    globalThis.fetch = foundFetch;
  });

  for (const [key, cls, name] of [["forceNext", "force-next", "my-story"], ["stopAfter", "stop-after", "my-story"], ["focusEpic", "focus-epic", "my-epic.md"]] as const) {
    it(`shows ${key} pressed, and cleared, from the status poll alone`, async () => {
      assert.equal(pressed(cls), "false");
      settings = { [key]: name };
      await pollStatus();
      assert.equal(pressed(cls), "true");
      settings = {};
      await pollStatus();
      assert.equal(pressed(cls), "false");
      assert.deepEqual(requests, ["/api/status", "/api/status"], "no backlog read is waited for");
    });
  }

  it("shows each stop of the machine or the runner in an orange row, with its start and length", async () => {
    const advice = { since: null, verdict: "hold" as const, line: "hold", rows: [], idleLine: "", heavyLine: "", failures: false };
    const from = "2026-12-23T10:25:45.035Z";
    load = { at: "2026-12-23T12:26:00Z", line: "load 1.0", overloaded: [], units: null, advice, guard: null, machineStops: [{ from, to: "2026-12-23T12:25:34.335Z", stories: ["a", "b"] }] };
    await pollStatus();
    load = null;
    const warnings = [...window.document.querySelectorAll("#status .warn")].map((node) => node.textContent);
    assert.deepEqual(warnings, [`the machine or the runner stopped for 1h 59m from ${when(from)}, with a, b under way`]);
  });

  it("shows each other runner on the machine in a row of its own", async () => {
    const started = "2026-12-23T10:25:45.035Z";
    otherRunners = [
      { project: "acme", root: "/home/u/acme", host: null, started, stories: [{ id: "login-form", stage: "P2" }], idle: null },
      { project: "tools", root: "/work", host: "box", started, stories: [], idle: "no ready story" },
    ];
    await pollStatus();
    otherRunners = [];
    const text = window.document.querySelector("#status")?.textContent ?? "";
    assert.ok(text.includes(`other runneracme (/home/u/acme), running since ${when(started)}: at login-form (P2)`), text);
    assert.ok(text.includes(`other runnertools (/work) on host box, running since ${when(started)}: no ready story`), text);
  });
});
