/**
 * The runner UI page in its read-only mode, in a DOM (happy-dom, with `index.html`'s body): a status that says
 * `readOnly` shows the banner and disables every control that writes, the ones each poll draws included, while the
 * controls that only read keep working; a write sends nothing; a status that turns it false gives each control its own
 * state back.
 */
import assert from "node:assert/strict";
import { after, afterEach, beforeEach, describe, it, mock } from "node:test";

import type { ReplyBody, StatusBody } from "./lib/runner-api.ts";
import { pageWindow as window } from "./lib/runner-ui-test-dom.ts";

/** The requests the stub `fetch` saw, by path and method. */
const requests: string[] = [];
/** What the stub answers `/api/status`: the status it holds. */
let status: StatusBody;
const stubFetch = (async (path: string, init?: RequestInit) => {
  requests.push(`${init?.method ?? "GET"} ${path}`);
  return new Response(JSON.stringify(status), { status: 200, headers: { "Content-Type": "application/json" } });
}) as typeof fetch;
/** The `fetch` each test found, put back after it. */
let foundFetch = globalThis.fetch;

// The page's modules are imported by URL, so the repo's typecheck (no DOM lib) does not follow them; the runner UI's own
// tsconfig checks them.
const page = (file: string): Promise<unknown> => import(new URL(`./runner-ui/${file}`, import.meta.url).href);
const { pollStatus } = (await page("status-panel.ts")) as { pollStatus: () => Promise<void> };
const { post } = (await page("server.ts")) as { post: (path: string, body: unknown) => Promise<ReplyBody> };
type Button = { disabled: boolean; textContent: string | null };
const { postButton } = (await page("cards.ts")) as { postButton: (action: { text: string; title: string; path: string; body: unknown }, opts?: { disabled?: boolean }) => Button };

/** A status with no story and one load sample, so the panel draws the advice's **Measure from now** button. */
function statusOf(readOnly: boolean): StatusBody {
  const advice = { since: null, verdict: "hold" as const, line: "hold at 1", rows: [], idleLine: "no story under way: none", heavyLine: "heavy slots: idle", failures: false };
  return {
    running: false, pid: null, started: null, stories: [], idle: [], settings: null, reload: null, lockError: null, merged: [], parallel: 1, stops: [], canResume: false,
    cloud: [], cloudCount: 0, cloudCap: 0, cloudStop: null, sessionBuilds: [], load: { at: "2026-12-19T10:00:00Z", line: "load 1.0", overloaded: [], units: null, advice, guard: null, machineStops: [] }, otherRunners: [], usage: null, staleCode: null,
    stopAfterFired: null, slotHold: null, idleReason: null, backupBehind: null, reloadCommand: null, waitingCommands: [], doctor: [], live: {}, readOnly,
  };
}

const doc = window.document;
const byId = (id: string): Button & { hidden: boolean; textContent: string | null } => doc.getElementById(id) as unknown as Button & { hidden: boolean };
/** Each write control's `disabled`, by its id or text. */
const writeStates = (): Record<string, boolean> =>
  Object.fromEntries([...doc.querySelectorAll("[data-writes]")].map((node) => [node.id || node.textContent, (node as unknown as Button).disabled]));

// The console lines the polls and writes log would only clutter the test output.
const quiet = { warn: console.warn, error: console.error, info: console.info };
console.warn = console.error = console.info = () => {};

after(() => {
  Object.assign(console, quiet);
});

describe("runner-ui read-only page", () => {
  beforeEach(() => {
    foundFetch = globalThis.fetch;
    globalThis.fetch = stubFetch;
    requests.length = 0;
  });
  afterEach(async () => {
    status = statusOf(false);
    await pollStatus();
    globalThis.fetch = foundFetch;
  });

  it("lists each waiting command with its writer, story and reason, its Take back disabled while the status says readOnly", async () => {
    const waiting = [
      { n: 1, command: "echo one", session: null, reason: "for the user", after: null, setAt: "2026-01-02T03:04:05Z" },
      { n: 2, command: "echo two", session: "s1", reason: "for foo", after: "foo", setAt: "2026-01-02T03:04:05Z" },
    ];
    const rows = () => [...doc.querySelectorAll("#waiting-commands li")].map((li) => [...li.children].map((c) => c.textContent));
    status = { ...statusOf(true), waitingCommands: waiting };
    await pollStatus();
    assert.deepEqual(rows(), [
      ["1. next reload, set by the user: for the user", "echo one", "Take back"],
      ["2. first reload after foo merges, set by session s1: for foo", "echo two", "Take back"],
    ]);
    const backs = [...doc.querySelectorAll("#waiting-commands button")] as unknown as Button[];
    assert.deepEqual(backs.map((b) => b.disabled), [true, true]);
  });

  it("shows the banner and disables every write control while the status says readOnly, and gives each its own state back once it does not", async () => {
    // A write button drawn disabled of its own, as a refused refill is, and one drawn enabled, outside any panel's redraw.
    const refused = postButton({ text: "Refused refill", title: "", path: "refill", body: {} }, { disabled: true });
    const open = postButton({ text: "Open refill", title: "", path: "refill", body: {} });
    doc.body.append(refused as never, open as never);
    status = statusOf(true);
    await pollStatus();
    const banner = byId("read-only-banner");
    assert.equal(banner.hidden, false);
    assert.match(banner.textContent ?? "", /read-only: it refuses every write.*npm run runner-ui without --read-only/);
    const states = writeStates();
    assert.ok("Measure from now" in states && "ceiling" in states && "command-set" in states, "the status panel's drawn button and the fixed controls are marked");
    assert.deepEqual(Object.entries(states).filter(([, disabled]) => !disabled), [], "no write control is enabled");
    assert.deepEqual(["collapse-all", "expand-all", "story-close"].map((id) => byId(id).disabled), [false, false, false], "the controls that only read keep working");

    status = statusOf(false);
    await pollStatus();
    assert.equal(banner.hidden, true);
    const back = writeStates();
    assert.deepEqual([back["Refused refill"], back["Open refill"], back["Measure from now"], back["ceiling"]], [true, false, false, false]);
    (refused as unknown as { remove(): void }).remove();
    (open as unknown as { remove(): void }).remove();
  });

  it("sends no write while read-only, and shows that the server refuses writes", async () => {
    status = statusOf(true);
    await pollStatus();
    requests.length = 0;
    // The refusal's box hides after a while: no real timer may keep the test's process alive.
    mock.timers.enable({ apis: ["setTimeout"] });
    try {
      const answer = await post("settings", { parallel: 2 });
      assert.equal(answer.ok, false);
      assert.match(answer.message, /read-only/);
      assert.deepEqual(requests, [], "nothing is sent, and no poll follows");
      assert.equal(byId("answer").textContent, answer.message);
    } finally {
      mock.timers.reset();
    }
  });
});
