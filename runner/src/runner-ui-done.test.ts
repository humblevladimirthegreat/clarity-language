/**
 * The runner UI's **Done** panel: the rows `/api/done` answers (runner/src/lib/runner-done.ts), served from a temp folder
 * that is no git repo with no process to run, and the panel the page draws from them (runner/src/runner-ui/done-view.ts and
 * done-panel.ts, in happy-dom with `index.html`'s body).
 */
import assert from "node:assert/strict";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";

import { calculatedPoints, formatPoints } from "./lib/calculated-points.ts";
import { forgetStore, type StoreEvent } from "./lib/backlog-store-for.ts";
import { SEED_AT, seedDump } from "./lib/backlog-store-seed.ts";
import type { MainCheckout } from "./lib/checkouts.ts";
import type { RunLine } from "./lib/full-runs-line.ts";
import type { GitRun } from "./lib/git-run.ts";
import { sendTo } from "./lib/git-scenes/runner-ui.ts";
import { DONE_STORIES_DIR } from "./lib/plan-paths.ts";
import type { Done } from "./lib/run-queue-life.ts";
import { doneBodySchema, type DoneBody, type DoneRow } from "./lib/runner-api.ts";
import { DONE_LIMIT, type DoneFacts, doneRow, doneSteps } from "./lib/runner-done.ts";
import { pageWindow as window } from "./lib/runner-ui-test-dom.ts";
import { tempCheckout } from "./lib/temp-checkout.ts";
import { createRunnerUi } from "./runner-ui.ts";
import { DASH, DONE_HEADS, detailFacts, doneCells, doneFacts, stepLines } from "./runner-ui/done-view.ts";

// ---- Fixtures ----

const MERGE = { files_changed: 14, lines_added: 1828, lines_removed: 312, lines_modified: 290, commits: 9, lines: { code: { added: 1500, removed: 300, moved: 12 }, generated: { added: 328, removed: 12, moved: 0 } } };

/** A run line of story `story`: its session, step and start, and `more` over them. */
function line(story: string, step: string, start: string, more: Partial<RunLine> = {}): RunLine {
  return { proposal: `${story}.md`, session: `s-${step}-${start}`, schema: 2, story, step, start, ...more };
}

/** A done life with a phase 1 run twice (a rest), a retro and a rebase, its merge's changes and its merge-lock wait. */
const FULL_LIFE: Done = {
  status: "done",
  spent: [
    { id: "runner-1", step: "phase 1", usd: 10, model: "opus", before: { used: 10, resets_at: "R" }, after: { used: 13, resets_at: "R" } },
    { id: "runner-2", step: "phase 1", usd: 5, model: "opus", shared: true },
    { id: "runner-3", step: "retro", skipped: "one phase, no incident" },
    { id: "runner-4", step: "rebase", usd: 1 },
  ],
  takenUp: "2026-12-18T10:00:00.000Z",
  stops: 1,
  phases: ["1"] as Done["phases"],
  finished: ["1"] as Done["finished"],
  costs: [{ phase: "1", units: 0, usd: 10 }, { phase: "1", units: 0, usd: 5 }] as Done["costs"],
  changes: MERGE,
  mergeWaitMs: 3000,
};

/** The run lines of `full`: both phase 1 sessions, the retro, the rebase and its merger's `verify`. */
const FULL_LINES: RunLine[] = [
  line("full", "phase 1", "2026-12-18T10:01:00.000Z", { role: "phase", wall_ms: 600_000, heavy_wait_ms: 60_000, test_wait_ms: 5_000, heavy_held_ms: 120_000, shared_held_ms: 180_000, peak_context: 182_400, context_warned: true, cost_usd: 10, files_changed: 10, lines_added: 100, lines_removed: 5, lines_modified: 3, commits: 4, agents: [{ type: "worker", count: 2, cost_usd: 1, output_tokens: 10, model: "sonnet", peak_context: 90_000 }] }),
  line("full", "phase 1", "2026-12-18T10:20:00.000Z", { role: "phase", wall_ms: 300_000, heavy_wait_ms: 0, peak_context: 120_000, cost_usd: 5 }),
  line("full", "retro", "2026-12-18T10:30:00.000Z", { role: "retro", wall_ms: 60_000 }),
  line("full", "rebase", "2026-12-18T10:40:00.000Z", { role: "run-merger", wall_ms: 30_000, cost_usd: 0.8, files_changed: 300, commits: 120 }),
  line("full", "rebase", "2026-12-18T10:45:00.000Z", { role: "run-merger", tag: "verify", wall_ms: 20_000, cost_usd: 0.2 }),
];

const FULL_FACTS: DoneFacts = {
  id: "full",
  done: { at: "2026-12-18T11:00:00.000Z", seq: 9, merged: true },
  life: FULL_LIFE,
  sizes: [{ from: 2, to: 1, at: SEED_AT, by: "agent", reason: "resized", after: null, phase: null }],
  cloud: false,
  sessionBuild: false,
  file: { epic: "workflow.md", model: null, effort: "xhigh", size: 1, standing: false },
  lines: FULL_LINES,
};

const BARE_FACTS: DoneFacts = {
  id: "bare",
  done: { at: "2026-12-11T09:00:00.000Z", seq: 2, merged: false },
  life: { status: "done" },
  sizes: [],
  cloud: false,
  sessionBuild: false,
  file: null,
  lines: [],
};

// ---- Rows ----

describe("the Done panel's rows", () => {
  it("builds a row from a story with changes, spent and run lines, its cells in section 6's order", () => {
    const row = doneRow(FULL_FACTS);
    assert.deepEqual(DONE_HEADS, ["Story", "Epic", "Done", "Phases", "Cost", "Changes", "Elapsed", "Waits", "Lock held", "Model · effort", "Peak context", "L/$", "Stops"]);
    const cells = doneCells(row);
    assert.deepEqual(cells.map((c) => c.text), [
      "full",
      "workflow",
      new Date("2026-12-18T11:00:00.000Z").toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }),
      "1 / 2",
      `${formatPoints(calculatedPoints(16))} (+1 unpriced)`,
      "14 files · +1,828 −312 ~290 · 9 commits",
      "1h 00m",
      "1m08s",
      "5m00s",
      "opus · xhigh",
      "182k !",
      "113",
      "1",
    ]);
    assert.match(cells[4]!.title!, /^\$16\.00 \(1 step unpriced\)$/, "the dollars go in the cost's title");
    assert.equal(cells[5]!.title, "code +1,500 −300, 12 moved\ngenerated +328 −12, 0 moved", "the merge's lines by kind in the title");
    assert.equal(cells[7]!.title, "heavy lock: 1m00s\ntest slots: 5s\nmerge lock: 3s");
    assert.equal(cells[8]!.title, "exclusive (builds, full test runs, engine-diff, npm ci): 2m00s\nshared (scoped checks, each counted): 3m00s");
    assert.equal(cells[11]!.title, "1,800 lines added + removed (generated left out) / $16.00 (1 step unpriced)", "L/$ counts every kind but generated");
    assert.equal(row.label, null);
  });

  it("shows — for each figure no source keeps on a story with no changes, spent or run lines", () => {
    const row = doneRow(BARE_FACTS);
    const cells = doneCells(row);
    assert.deepEqual(cells.map((c) => c.text), ["bare", "", new Date("2026-12-11T09:00:00.000Z").toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }), DASH, DASH, DASH, DASH, DASH, DASH, DASH, DASH, DASH, ""]);
    assert.deepEqual(stepLines(row), [{ name: "no steps were recorded", parts: [] }]);
    assert.deepEqual(doneFacts(row).map((f) => f.head), ["Cost", "Elapsed", "Phases", "Waits", "Lock held", "L/$"], "the summary line");
    assert.deepEqual(detailFacts(row).map((f) => [f.head, f.cell.text]), [["Changes", DASH], ["Model · effort", DASH], ["Peak context", DASH]], "the rest wait in the breakdown");
  });

  it("reads L/$ as — with no priced spend or no lines by kind", () => {
    const perDollar = (facts: DoneFacts): string => doneCells(doneRow(facts))[DONE_HEADS.indexOf("L/$")]!.text;
    assert.equal(perDollar({ ...FULL_FACTS, life: { ...FULL_LIFE, spent: [{ step: "phase 1", usd: 0 }] } }), DASH, "a $0 spend");
    assert.equal(perDollar({ ...FULL_FACTS, life: { ...FULL_LIFE, changes: { ...MERGE, lines: { generated: MERGE.lines.generated } } } }), "0", "generated lines alone count none");
    assert.equal(perDollar({ ...FULL_FACTS, life: { ...FULL_LIFE, changes: undefined } }), DASH, "no merge changes");
  });

  it("labels a refill story, a cloud run and a session build, and none it cannot tell", () => {
    const file = { epic: null, model: "sonnet", effort: "high", size: 1, standing: true };
    assert.equal(doneRow({ ...BARE_FACTS, file }).label, "refill");
    assert.equal(doneRow({ ...BARE_FACTS, cloud: true }).label, "cloud");
    assert.equal(doneRow({ ...BARE_FACTS, life: { status: "done", spent: [{ step: "phase 1", usd: 1, sessionBuild: true }] } }).label, "session");
    assert.equal(doneRow(BARE_FACTS).label, null);
  });

  it("lists the steps in the order they ran, each entry matched to its run line by step and order, with the merge last", () => {
    const steps = doneSteps(FULL_LIFE.spent!, FULL_LINES);
    assert.deepEqual(steps.map((s) => [s.step, s.tag, s.usd, s.wallMs]), [
      ["phase 1", null, 10, 600_000],
      ["phase 1", null, 5, 300_000],
      ["retro", null, null, 60_000],
      ["rebase", null, 1, 30_000],
      ["rebase", "verify", 0.2, 20_000],
    ]);
    const lines = stepLines(doneRow(FULL_FACTS));
    assert.deepEqual(lines.map((l) => l.name), ["phase 1", "phase 1", "retro", "rebase", "rebase (verify)", "merge"]);
    const first = lines[0]!.parts.map((p) => p.text);
    assert.deepEqual(first, [formatPoints(calculatedPoints(10)), "3.0 window", "opus", "10m00s", "heavy 1m00s", "test 5s", "held 5m00s", "182k !", "10 files · +100 −5 ~3 · 4 commits"]);
    assert.match(lines[0]!.parts[7]!.title!, /worker: 90k/, "each agent type's peak in the peak's title");
    assert.ok(lines[1]!.parts.some((p) => p.text === "shared"), "a shared entry is marked");
    assert.deepEqual(lines[2]!.parts.map((p) => p.text), ["skipped: one phase, no incident", "1m00s"], "a skipped step's reason in place of its cost");
    assert.match(lines[3]!.parts.at(-1)!.title!, /commits it brought in from the main branch/, "a rebase's stats say they hold the main branch's commits");
    assert.deepEqual(lines[5]!.parts.map((p) => p.text), ["merge lock 3s"]);
  });

  it("puts a line no entry matched by its start, and an entry with no line in its place among the entries", () => {
    const spent = [{ step: "phase 1", usd: 1 }, { step: "gate", usd: 0.1 }, { step: "retro", usd: 0.5 }] as NonNullable<Done["spent"]>;
    const lines = [line("x", "phase 1", "2026-12-18T10:00:00.000Z"), line("x", "fix", "2026-12-18T10:10:00.000Z"), line("x", "retro", "2026-12-18T10:20:00.000Z")];
    assert.deepEqual(doneSteps(spent, lines).map((s) => s.step), ["phase 1", "gate", "fix", "retro"]);
  });
});

// ---- The route ----

const noGit: GitRun = (_cwd, ...args) => {
  throw new Error(`no git call expected, got git ${args.join(" ")}`);
};

let root: MainCheckout;
let ui: Awaited<ReturnType<typeof createRunnerUi>> | null = null;

/** A done story's file text. */
const storyText = (front: Record<string, unknown>): string => `---\n${JSON.stringify({ epic: null, after: [], related: [], size: 1, defer_until: null, ...front }, null, 2)}\n---\nA story.\n`;

/** A done record with `life` over a bare done one. */
const record = (life: Record<string, unknown> = {}): Record<string, unknown> => ({ life: { status: "done", ...life }, priority: null, skipRetro: false, created: SEED_AT, staged: {} });

/** A `done` (or `marked-done`) event for story `id` at minute `minute` of a day. */
const doneEvent = (seq: number, id: string, minute: number, kind = "done"): StoreEvent => ({
  seq,
  at: new Date(Date.UTC(2026, 11, 18, 0, minute)).toISOString(),
  by: kind === "done" ? "runner" : "user",
  subject: { kind: "story", id } as StoreEvent["subject"],
  command: kind === "done" ? { kind, id } : { kind, id, reason: "built by hand" },
});

const runsFile = (): string => join(root, "tmp", "state", "full-runs.jsonl");

/** The rows `/api/done` answers, checked against the API's schema. */
async function doneBody(): Promise<DoneBody> {
  const got = await sendTo(ui!.port, "GET", "/api/done");
  assert.equal(got.status, 200, got.text);
  return doneBodySchema.parse(JSON.parse(got.text));
}

describe("GET /api/done", () => {
  beforeEach(async () => {
    // A temp folder whose `.git` is an empty folder: no git repo, so a git call would fail.
    root = tempCheckout("runner-ui-done-");
    ui = await createRunnerUi({ root, runsRoot: root, port: 0, git: noGit, doctor: async () => [] });
  });
  afterEach(async () => {
    await ui?.close();
    ui = null;
    forgetStore(root);
    rmSync(root, { recursive: true, force: true });
  });

  it("lists the 20 stories most recently done, newest first, by their last done event, leaving out a story with none, and runs no git or other process", async () => {
    const stories: Record<string, unknown> = {};
    const events: StoreEvent[] = [];
    let seq = 0;
    // 23 done stories, done a minute apart in an order that is not their names'; `s05` done again later, by hand.
    for (let i = 0; i < 23; i++) {
      const id = `s${String(i).padStart(2, "0")}`;
      stories[id] = record();
      events.push(doneEvent(++seq, id, (i * 7) % 23));
    }
    events.push(doneEvent(++seq, "s05", 100, "marked-done"));
    // Done before the store began: no event.
    stories["old"] = record();
    // Done once, then reopened: its record is not done.
    stories["reopened"] = { ...record(), life: { status: "todo" } };
    events.push(doneEvent(++seq, "reopened", 200));
    seedDump(root, { stories, events });
    mkdirSync(join(root, DONE_STORIES_DIR), { recursive: true });
    writeFileSync(join(root, DONE_STORIES_DIR, "s05.md"), storyText({ epic: "workflow.md", model: "sonnet", effort: "high" }));
    const path = process.env["PATH"];
    // No process can start while the route answers: no program is on the PATH.
    process.env["PATH"] = "";
    let rows: DoneBody;
    try {
      rows = await doneBody();
    } finally {
      process.env["PATH"] = path;
    }
    assert.equal(rows.length, DONE_LIMIT);
    const minuteOf = (id: string): number => (Number(id.slice(1)) * 7) % 23;
    const expected = Object.keys(stories).filter((id) => /^s\d\d$/.test(id) && id !== "s05").sort((a, b) => minuteOf(b) - minuteOf(a));
    assert.deepEqual(rows.map((r) => r.id), ["s05", ...expected].slice(0, DONE_LIMIT));
    assert.ok(!rows.some((r) => r.id === "old" || r.id === "reopened"));
    const s05 = rows[0]!;
    assert.deepEqual([s05.merged, s05.epic, s05.model, s05.effort], [false, "workflow", "sonnet", "high"], "its last event, and its file's facts");
    assert.equal(rows[1]!.model, null, "a story with no file has no model");
  });

  it("joins a story's run lines, read again only when the file's size changes", async () => {
    seedDump(root, { stories: { full: record({ spent: [{ step: "phase 1", usd: 2 }] }) }, events: [doneEvent(1, "full", 1)] });
    mkdirSync(join(root, "tmp", "state"), { recursive: true });
    const first = line("full", "phase 1", "2026-12-18T10:00:00.000Z", { wall_ms: 1000 });
    writeFileSync(runsFile(), `${JSON.stringify(first)}\n`);
    assert.equal((await doneBody())[0]!.steps[0]!.wallMs, 1000);
    // The same size, another value: the lines read before are kept.
    writeFileSync(runsFile(), `${JSON.stringify({ ...first, wall_ms: 2000 })}\n`);
    assert.equal(readFileSync(runsFile(), "utf8").length, `${JSON.stringify(first)}\n`.length);
    assert.equal((await doneBody())[0]!.steps[0]!.wallMs, 1000);
    writeFileSync(runsFile(), `${JSON.stringify({ ...first, wall_ms: 30_000 })}\n`);
    assert.equal((await doneBody())[0]!.steps[0]!.wallMs, 30_000);
  });
});

describe("GET /api/done with a runsRoot", () => {
  it("takes the run-line figures from the runsRoot's full-runs.jsonl, not the server root's", async () => {
    const main = tempCheckout("runner-ui-done-main-");
    root = tempCheckout("runner-ui-done-wt-");
    try {
      seedDump(root, { stories: { full: record({ spent: [{ step: "phase 1", usd: 2 }] }) }, events: [doneEvent(1, "full", 1)] });
      mkdirSync(join(root, "tmp", "state"), { recursive: true });
      mkdirSync(join(main, "tmp", "state"), { recursive: true });
      writeFileSync(runsFile(), `${JSON.stringify(line("full", "phase 1", "2026-12-18T10:00:00.000Z", { wall_ms: 1000 }))}\n`);
      writeFileSync(join(main, "tmp", "state", "full-runs.jsonl"), `${JSON.stringify(line("full", "phase 1", "2026-12-18T10:00:00.000Z", { wall_ms: 7000 }))}\n`);
      ui = await createRunnerUi({ root, runsRoot: main, port: 0, git: noGit, doctor: async () => [] });
      assert.equal((await doneBody())[0]!.steps[0]!.wallMs, 7000);
    } finally {
      await ui?.close();
      ui = null;
      forgetStore(root);
      rmSync(root, { recursive: true, force: true });
      rmSync(main, { recursive: true, force: true });
    }
  });
});

// ---- The panel ----

/** What the stub `fetch` answers for `/api/done`; a story read answers story `id`'s file. */
let doneAnswer: DoneRow[] = [];
const pageFetch = (async (input: string | URL | Request) => {
  const url = new URL(String(input), "http://127.0.0.1/");
  const body = url.pathname === "/api/done" ? doneAnswer : url.pathname === "/api/story" ? { path: `docs/backlog/done/${url.searchParams.get("id")}.md`, front: { id: url.searchParams.get("id"), status: "done" }, body: "The story.", retro: null } : {};
  return new Response(JSON.stringify(body), { status: 200, headers: { "Content-Type": "application/json" } });
}) as typeof fetch;

// The page's modules are imported by URL, so the repo's typecheck (no DOM lib) does not follow them; the runner UI's own
// tsconfig checks them.
const page = (file: string): Promise<unknown> => import(new URL(`./runner-ui/${file}`, import.meta.url).href);
const { pollDone } = (await page("done-panel.ts")) as { pollDone: () => Promise<void> };
const { openStory } = (await page("story-viewer.ts")) as { openStory: (id: string | null) => void };
const doc = window.document;

// The console lines the polls log would only clutter the test output.
const quiet = { warn: console.warn, error: console.error, info: console.info };

/** The `fetch` each test found, put back after it. */
let foundFetch = globalThis.fetch;

/** The panel's story cards, by their story, and a card's head, which opens and closes its breakdown. */
type Node = ReturnType<typeof doc.querySelector>;
const cardOf = (id: string): Node => doc.querySelector(`#done article.done-item[data-story="${id}"]`);
const headOf = (id: string): Node => cardOf(id)?.querySelector(".done-head") ?? null;
const detailOf = (id: string): Node => cardOf(id)?.querySelector(".done-breakdown") ?? null;
const detailAfter = (id: string): boolean => detailOf(id) !== null;
const click = (node: Node): void => {
  assert.ok(node, "the element to click is drawn");
  node.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
};

describe("the Done panel", () => {
  beforeEach(() => {
    foundFetch = globalThis.fetch;
    globalThis.fetch = pageFetch;
    console.warn = console.error = console.info = () => {};
    doneAnswer = [doneRow(FULL_FACTS), doneRow(BARE_FACTS)];
  });
  afterEach(() => {
    globalThis.fetch = foundFetch;
    Object.assign(console, quiet);
  });

  it("draws a card per story: its id and copy button, badges and done time, a short summary line, and an Open button", async () => {
    await pollDone();
    const full = cardOf("full")!;
    assert.ok(!full.classList.contains("merged"), "a merged story's card has no edge of its own");
    assert.equal(full.querySelector(".done-story")!.textContent, "full");
    assert.deepEqual([...full.querySelectorAll(".done-head .badge")].map((b) => [b.textContent, b.className]), [["workflow", "badge kind-epic"], ["1 stop", "badge bad"], ["context", "badge warn"]]);
    assert.deepEqual([...full.querySelectorAll(".done-fact")].map((f) => f.textContent), [`${formatPoints(calculatedPoints(16))} (+1 unpriced)`, "took 1h 00m", "phases 1 / 2", "waits 1m08s", "held 5m00s", "L/$ 113"]);
    assert.equal(full.querySelector(".done-head .story-copy")!.getAttribute("title"), "Copy full", "a copy button beside its id");
    assert.equal(full.querySelector(".done-when button")!.textContent, "Open");
    assert.deepEqual([...cardOf("bare")!.querySelectorAll(".done-head .badge")], [], "no epic, no stops, no warning: no badges");
    assert.deepEqual([...cardOf("bare")!.querySelectorAll(".done-fact")].map((f) => f.textContent), [DASH, `took ${DASH}`, `phases ${DASH}`, `waits ${DASH}`, `held ${DASH}`, `L/$ ${DASH}`]);
  });

  it("expands a card on a click into its other facts (peak context among them), its lines by kind and its steps, keeps it open across a poll, and collapses it on a second click", async () => {
    await pollDone();
    assert.equal(detailAfter("full"), false);
    click(headOf("full"));
    assert.equal(detailAfter("full"), true);
    const detail = detailOf("full")!;
    assert.deepEqual([...detail.querySelectorAll(".done-details dt")].map((dt) => dt.textContent), ["Changes", "Model · effort", "Peak context"]);
    assert.deepEqual([...detail.querySelectorAll(".done-kinds tbody tr")].map((tr) => tr.textContent), ["code1,50030012", "generated328120"]);
    assert.deepEqual([...detail.querySelectorAll(".done-step")].map((s) => s.textContent), ["phase 1", "phase 1", "retro", "rebase", "rebase (verify)", "merge"]);
    click(headOf("bare"));
    assert.equal(detailOf("bare")!.querySelector(".done-steps")!.textContent, "no steps were recorded", "a story with no steps has one line, and no kinds table");
    // A poll with new figures redraws the panel; both cards stay open.
    doneAnswer = [{ ...doneRow(FULL_FACTS), stops: 2 }, doneRow(BARE_FACTS)];
    await pollDone();
    assert.ok([...cardOf("full")!.querySelectorAll(".badge")].some((b) => b.textContent === "2 stops"), "the poll redrew the card");
    assert.equal(detailAfter("full"), true);
    assert.equal(detailAfter("bare"), true);
    click(headOf("full"));
    assert.equal(detailAfter("full"), false);
    assert.equal(detailAfter("bare"), true);
  });

  it("opens the story in the Story pane from a card's Open button, without expanding or collapsing the card, and hides the panel until Close", async () => {
    await pollDone();
    const pane = doc.getElementById("story-part")!;
    assert.equal(pane.hasAttribute("hidden"), true, "no story open: no Story pane");
    const open = detailAfter("full");
    click(cardOf("full")!.querySelector(".done-when button"));
    assert.equal(detailAfter("full"), open);
    // The story viewer's read is under way; it lands on the next turn.
    await new Promise((resolve) => setTimeout(resolve, 10));
    assert.equal(doc.querySelector("#story h3")?.textContent, "full");
    assert.match(doc.querySelector("#story .story-path")?.textContent ?? "", /done\/full\.md$/);
    const panel = doc.getElementById("done-part")!;
    assert.equal(panel.hasAttribute("hidden"), true, "the Story pane takes the column while a story is open");
    assert.equal(pane.hasAttribute("hidden"), false, "the Story pane shows while a story is open");
    // Close calls `openStory(null)` (`page.ts`).
    openStory(null);
    assert.equal(panel.hasAttribute("hidden"), false, "Close brings the Done panel back");
    assert.equal(pane.hasAttribute("hidden"), true, "and hides the Story pane");
  });
});
