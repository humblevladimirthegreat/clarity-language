/**
 * The runner UI's page: the entry the server bundles with esbuild (`scripts/runner-ui.ts` serves it
 * as `/page.js`). Framework-free, coded against the server's JSON API only (the routes in its header):
 * it polls `/api/status` every 3 s, `/api/backlog` and `/api/logs` every 15 s and the chosen log
 * every 2 s, and writes through `POST /api/control/*`, a priority input in the backlog included
 * (a poll waits while one has focus). The story viewer reads `/api/story` when a
 * story is opened and again with each backlog poll. The DOM is built with `textContent`, never
 * `innerHTML` from data, but for a story's Markdown body, which `marked` renders with its raw HTML
 * escaped and its links kept only for http(s). Every write sends JSON and shows the answer's
 * `message`, a refusal in the runner's own words.
 */
import { Marked } from "marked";
import {
  backlogWhere,
  cancelAction,
  type CloudAction,
  cloudAction,
  cloudCardAction,
  cloudRows,
  type CloudState,
  cloudStep,
  type CloudValue,
  type CloudView,
  launchNote,
  liveStories,
  when,
} from "./cloud-view.ts";
import { refreshedInputs, SETTINGS_FIELDS, settingsBody, type SettingsField } from "./settings-form.ts";
import { reloadMark, type StoryMark } from "./story-marks.ts";

// ---- The API's shapes ----

type Stop = { reason: string; parked: boolean };

type RunnerSlot = {
  id: string;
  epic: string | null;
  status: string | null;
  step: "audit" | "retro" | "optimize" | "merge" | null;
  phase: string | null;
  phases: string[];
  rest: boolean;
  stop: Stop | null;
  held: { by: string; paths: string[] } | null;
  /** Whether its front matter sets `"reload": true`. */
  reload: boolean;
};

type RunnerStatus = {
  running: boolean;
  pid: number | null;
  started: string | null;
  stories: RunnerSlot[];
  /** Each held story that waits off a slot for another to merge. */
  held: RunnerSlot[];
  /** Each story set down between steps with no stop recorded: no slot, hold or cloud record has it. */
  idle: RunnerSlot[];
  settings: Record<string, unknown> | null;
  settingsError: string | null;
  merged: string[];
  parallel: number;
  stops: ({ id: string } & Stop)[];
  canResume: boolean;
  cloud: CloudView[];
  load: { at: string; line: string; overloaded: string[] } | null;
  /** The stale-code note while the runner runs: a merge changed its code with no reload; null otherwise. */
  staleCode: { by: string; files: string[]; line: string } | null;
};

type BacklogStoryView = {
  id: string;
  status: string;
  priority: number | null;
  size: number | null;
  phase: string | null;
  rest: boolean;
  stop: Stop | null;
  ready: boolean;
  blocks: string[];
  spent: { points: number; unmeasured: number };
  /** Whether the story is marked cloud-safe, so the cloud launch may take it. */
  cloudSafe: boolean;
  /** Whether the story is marked to reload the runner after it merges. */
  reload: boolean;
  /** Ready but for its priority or its epic's, so the cloud launch may take it. */
  cloudReady: boolean;
  /** The story's cloud run: under way, stopped on its branch, held until the slot checks let it fire, or none. */
  cloud: CloudState;
  /** The slot check's reason a cloud launch would hold on now, or null when it would fire at once. */
  cloudBlock: string | null;
};

type BacklogItemView = {
  kind: "epic" | "story";
  name: string;
  priority: number | null;
  standing: boolean;
  refill: string | null;
  notReady: boolean;
  stories: BacklogStoryView[];
};

type BacklogView = { items: BacklogItemView[]; opportunities: string[] };

type LogEntry = { name: string; kind: "runner" | "optimize" | "conductor" | "cloud"; label: string; size: number; mtime: string | number };

type LogChunk = { text: string; from: number; size: number };

type Answer = { ok: boolean; message: string };

type StoryView = { path: string; front: Record<string, unknown>; body: string };

const STATUS_MS = 3000;
const BACKLOG_MS = 15000;
const LOG_MS = 2000;
/** The most lines the tail keeps; older lines are dropped from the front. */
const TAIL_LINES = 100;

// ---- DOM helpers ----

function byId<T extends HTMLElement>(id: string): T {
  const node = document.getElementById(id);
  if (!node) throw new Error(`missing #${id}`);
  return node as T;
}

type Child = Node | string | null | undefined | false;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, ...children: Child[]): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  for (const child of children) {
    if (child === null || child === undefined || child === false) continue;
    node.append(typeof child === "string" ? document.createTextNode(child) : child);
  }
  return node;
}

function fields(rows: [string, Child | Child[]][]): HTMLDListElement {
  const dl = el("dl", "fields");
  for (const [name, value] of rows) {
    const dd = el("dd");
    for (const child of Array.isArray(value) ? value : [value]) {
      if (child === null || child === undefined || child === false) continue;
      dd.append(typeof child === "string" ? document.createTextNode(child) : child);
    }
    dl.append(el("dt", undefined, name), dd);
  }
  return dl;
}

function bytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KiB`;
  return `${(n / 1024 / 1024).toFixed(1)} MiB`;
}

function spend(spent: { points: number; unmeasured: number }): string {
  const points = Number.isInteger(spent.points) ? String(spent.points) : spent.points.toFixed(1);
  return spent.unmeasured > 0 ? `${points} (+${spent.unmeasured} unmeasured)` : points;
}

function stopText(stop: Stop): string {
  return stop.parked ? `${stop.reason} (parked)` : stop.reason;
}

function phaseText(phase: string | null, rest: boolean): Child[] {
  return [phase ?? "none yet", rest && el("span", "rest", " (rest)")];
}

// ---- The server ----

const banner = byId<HTMLDivElement>("banner");

// The console log: the banner showing and hiding, and each API path's failure, logged once until the path answers
// again, so a poll that keeps failing the same way does not fill the console.

/** A console line's prefix: the local time and the page's name. */
function stamp(): string {
  return `${new Date().toLocaleTimeString("en-GB", { hour12: false })} [runner-ui]`;
}

function errorText(error: unknown): string {
  return error instanceof Error ? `${error.name}: ${error.message}` : String(error);
}

/** Whether the last request reached the server, as the banner shows it. */
let answering = true;

function serverAnswers(ok: boolean): void {
  banner.hidden = ok;
  if (ok === answering) return;
  answering = ok;
  if (ok) console.info(`${stamp()} the server answers again`);
  else console.error(`${stamp()} the server does not answer; the banner shows until it does`);
}

/** The last failure logged for each API path, without its query. */
const lastProblem = new Map<string, string>();

/** Logs `problem` for `path` when it differs from the last one logged, or that the path answers again when it is null. */
function report(path: string, problem: string | null): void {
  const key = path.split("?")[0]!;
  const before = lastProblem.get(key);
  if (problem === null) {
    if (before === undefined) return;
    lastProblem.delete(key);
    console.info(`${stamp()} ${key} answers again (it failed with: ${before})`);
    return;
  }
  lastProblem.set(key, problem);
  if (problem !== before) console.warn(`${stamp()} ${key}: ${problem}`);
}

async function getJson<T>(path: string): Promise<T | null> {
  let response: Response;
  try {
    response = await fetch(path, { cache: "no-store" });
  } catch (error) {
    serverAnswers(false);
    report(path, `the request failed: ${errorText(error)}`);
    return null;
  }
  serverAnswers(true);
  if (!response.ok) {
    const data = (await response.json().catch(() => null)) as { message?: unknown } | null;
    report(path, `HTTP ${response.status}${typeof data?.message === "string" ? `: ${data.message}` : ""}`);
    return null;
  }
  try {
    const body = (await response.json()) as T;
    report(path, null);
    return body;
  } catch (error) {
    serverAnswers(false);
    report(path, `HTTP ${response.status}, but the body did not read as JSON: ${errorText(error)}`);
    return null;
  }
}

const answerBox = byId<HTMLDivElement>("answer");

function showAnswer(answer: Answer): void {
  answerBox.hidden = false;
  answerBox.className = `answer ${answer.ok ? "ok" : "refused"}`;
  answerBox.textContent = answer.message;
}

/**
 * Sends a write and shows its answer. Every write is logged to the console: the body as it goes, then its answer (info
 * for a done write, a warning for a refusal or an answer that is not JSON, an error for no answer) with the time it took.
 */
async function post(path: string, body: unknown): Promise<Answer> {
  let answer: Answer;
  const what = `POST /api/control/${path}`;
  const text = JSON.stringify(body);
  const started = performance.now();
  const took = (): string => `${Math.round(performance.now() - started)}ms`;
  console.info(`${stamp()} ${what} sent: ${text}`);
  try {
    const response = await fetch(`/api/control/${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: text,
    });
    serverAnswers(true);
    const data = (await response.json().catch((error: unknown) => {
      console.warn(`${stamp()} ${what}: HTTP ${response.status}, but the body did not read as JSON: ${errorText(error)}`);
      return null;
    })) as Partial<Answer> | null;
    const message = typeof data?.message === "string" ? data.message : `HTTP ${response.status}`;
    answer = { ok: response.ok && data?.ok !== false, message };
    if (answer.ok) console.info(`${stamp()} ${what} done (HTTP ${response.status}, ${took()}): ${message}`);
    else console.warn(`${stamp()} ${what} refused (HTTP ${response.status}, ${took()}): ${message}`);
  } catch (error) {
    serverAnswers(false);
    answer = { ok: false, message: `the server does not answer: ${error instanceof Error ? error.message : String(error)}` };
    console.error(`${stamp()} ${what} failed after ${took()}: ${errorText(error)}`);
  }
  showAnswer(answer);
  pollStatus().catch((error: unknown) => console.error(`${stamp()} the status poll after ${what} threw`, error));
  return answer;
}

// ---- Status ----

const statusBox = byId<HTMLDivElement>("status");
let lastStatus: RunnerStatus | null = null;

/**
 * The status panel: the runner's own rows (with a `code` row in amber after the load while the runner's code is stale),
 * the cards (local slots, then each story in the cloud), then what this run merged. Each stop shows on its story's
 * card. The settings show in the controls, not here; only a settings file the parser refuses shows.
 */
function renderStatus(status: RunnerStatus): void {
  const rows: [string, Child | Child[]][] = [
    ["runner", status.running ? el("span", "running", "running") : el("span", "stopped", "not running")],
    ["pid", status.pid === null ? "none" : String(status.pid)],
    ["started", when(status.started)],
    ["load", loadEntry(status.load)],
  ];
  if (status.staleCode !== null) rows.push(["code", el("span", "warn", status.staleCode.line)]);
  if (status.settingsError !== null) rows.push(["settings", el("span", "error", status.settingsError)]);
  const head = fields(rows);
  const cards = slotCards(status);
  for (const record of status.cloud) cards.append(cloudCard(record));
  const merged = status.merged.length === 0 ? el("span", "muted", "none this run") : status.merged.join(", ");
  statusBox.replaceChildren(head, cards, fields([["merged", merged]]));
}

/** The machine load row: the last sample's time and line, marked when a signal tripped; muted with no sample. */
function loadEntry(load: RunnerStatus["load"]): HTMLElement {
  if (load === null) return el("span", "muted", "no sample");
  const date = new Date(load.at);
  const at = Number.isNaN(date.getTime()) ? load.at : date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  return el("span", load.overloaded.length ? "overloaded" : undefined, `at ${at}: ${load.line}`);
}

/** A link to a cloud session, opened in a new tab. */
function sessionLink(url: string): HTMLAnchorElement | HTMLSpanElement {
  if (safeUrl(url) === null) return el("span", "muted", url);
  const link = el("a", "session-link", url);
  link.href = url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  return link;
}

/**
 * A card for one story in the cloud, shaped like a slot's card and labelled `cloud`: its id and what it is doing, then
 * the rows `cloudRows` gives: its branch's status and phase, any stop, what a held launch waits for and since when, its
 * session, when it was fired, and its watcher. A held one carries **Cancel**, a stopped one the backlog's **Run again in
 * cloud** button.
 */
function cloudCard(record: CloudView): HTMLElement {
  const [step, tone] = cloudStep(record);
  const rows = cloudRows(record).map(([name, value]): [string, Child] => [name, cloudValue(value)]);
  // A stopped run offers the backlog row's Run again in cloud button, once the backlog has loaded.
  const action = cloudCardAction(record);
  const story = action === "again" ? backlogStory(record.id) : null;
  const button = action === "cancel" ? actionButton(cancelAction(record.id)) : story ? cloudButton(story) : null;
  const card = el("div", `slot cloud${tone === "ok" ? " live" : tone === "warn" ? " waiting" : ""}`);
  card.append(el("div", "slot-head", el("span", "slot-label", "cloud"), storyIdCell(record.id, button), badge(step, tone)), fields(rows));
  return card;
}

/** One cloud card value as the page draws it: a session link, text in its tone's class, or plain text. */
function cloudValue(value: CloudValue): Child {
  if (value.link) return sessionLink(value.text);
  return value.tone ? el("span", value.tone, value.text) : value.text;
}

/** The badge word for each step after a story's phases, which its file calls `merging` throughout. */
const END_STEP_WORDS: Record<NonNullable<RunnerSlot["step"]>, string> = { audit: "auditing", retro: "retro", optimize: "optimizing", merge: "merging" };

/**
 * What a slot's story is doing, from its file's status, its state and its lock step: a word and the badge tone it
 * shows in.
 */
function slotStep(slot: RunnerSlot): [string, string | undefined] {
  if (slot.stop) return [slot.stop.parked ? "parked" : "stopped", "warn"];
  if (slot.held) return ["held", "warn"];
  switch (slot.status) {
    case "todo":
      return ["planning", undefined];
    case "planned":
      return ["starting", undefined];
    case "running":
      return ["running", "ok"];
    case "merging":
      return [END_STEP_WORDS[slot.step ?? "merge"], "ok"];
    case null:
      return ["unreadable", "warn"];
    default:
      return [slot.status, undefined];
  }
}

/** A slot's phase with its place in the plan, `P2 (2 of 4)`, or none before the plan passes its check. */
function slotPhase(slot: RunnerSlot): Child[] {
  if (slot.phases.length === 0) return [el("span", "muted", slot.phase ?? "no plan yet"), slot.rest && el("span", "rest", " (rest)")];
  const at = slot.phase === null ? -1 : slot.phases.indexOf(slot.phase);
  const where = at < 0 ? ` of ${slot.phases.length}` : ` (${at + 1} of ${slot.phases.length})`;
  return [...phaseText(slot.phase, slot.rest), el("span", "muted", where)];
}

/**
 * One card per slot while the runner runs: the slot's story, what it is doing, its epic, phase, stop and hold; a slot
 * that `parallel` allows and no story fills shows as free. After them, one card per held story that waits off a slot,
 * labelled `off slot`. Last, whether or not the runner runs, one card per idle story, labelled `no slot`.
 */
function slotCards(status: RunnerStatus): HTMLElement {
  const box = el("div", "slots");
  const idle = (status.idle ?? []).map((s) => storyCard(s, el("span", "slot-label", "no slot"), idleStep(s, status.running)));
  if (!status.running) {
    box.append(...idle);
    return box;
  }
  const count = Math.max(status.parallel, status.stories.length);
  for (let i = 0; i < count; i++) {
    const slot = status.stories[i];
    const label = el("span", "slot-label", count > 1 ? `slot ${i + 1}` : "story");
    if (!slot) {
      box.append(el("div", "slot free", el("div", "slot-head", label, el("span", "muted", "free"))));
      continue;
    }
    box.append(storyCard(slot, label));
  }
  for (const held of status.held ?? []) box.append(storyCard(held, el("span", "slot-label", "off slot")));
  box.append(...idle);
  return box;
}

/**
 * An idle story's badge: the step it goes on at (`goes on at retro`, `goes on at P2`), and what takes it up: the next
 * launch while no runner runs; while one runs, it may still be stopping, or a slot may free for it.
 */
function idleStep(slot: RunnerSlot, running: boolean): [string, string | undefined] {
  const at = slot.step ?? slot.phase ?? "its first phase";
  return [`goes on at ${at}${running ? "" : " on the next launch"}`, "warn"];
}

/**
 * A card for a story under way: `label`, its id, what it is doing (`step`, else `slotStep`) and its `reload` mark, then
 * its epic, status, phase, stop and hold.
 */
function storyCard(slot: RunnerSlot, label: HTMLElement, badgeStep?: [string, string | undefined]): HTMLElement {
  const [step, tone] = badgeStep ?? slotStep(slot);
  const reload = reloadMark(slot);
  const rows: [string, Child | Child[]][] = [
    ["epic", slot.epic ?? el("span", "muted", "lone story")],
    ["status", slot.status ?? el("span", "muted", "unreadable")],
    ["phase", slotPhase(slot)],
  ];
  if (slot.stop) rows.push(["stop", el("span", "warn", stopText(slot.stop))]);
  if (slot.held) rows.push(["held", el("span", "warn", `for ${slot.held.by}: ${slot.held.paths.join(", ")}`)]);
  const card = el("div", `slot${tone === "ok" ? " live" : tone === "warn" ? " waiting" : ""}`);
  card.append(el("div", "slot-head", label, storyIdCell(slot.id), badge(step, tone), reload && markBadge(reload)), fields(rows));
  return card;
}

/** What the backlog shows of the stories under way: their ids, statuses and phases, or null when none is. */
function runningKey(status: RunnerStatus | null): string | null {
  const live = liveStories(status);
  return live.length > 0 ? JSON.stringify(live.map((s) => [s.id, s.status, s.phase, s.rest, s.cloud])) : null;
}

async function pollStatus(): Promise<void> {
  const status = await getJson<RunnerStatus>("/api/status");
  if (!status) return;
  const runningBefore = runningKey(lastStatus);
  lastStatus = status;
  renderStatus(status);
  renderControls(status);
  // The backlog shows the story under way from this status: draw it again when that changes, not only on its own poll.
  if (runningKey(status) !== runningBefore && lastBacklog) renderBacklog(lastBacklog);
}

// ---- Backlog ----

const backlogBox = byId<HTMLDivElement>("backlog");

/** True while a priority input in the backlog has focus: a poll then waits, so it does not wipe what is being typed. */
function editingPriority(): boolean {
  return document.activeElement instanceof HTMLInputElement && backlogBox.contains(document.activeElement);
}

/**
 * An input that sets the priority of story or epic `name` when it changes (Enter or leaving it): empty is none, which
 * makes the item not ready. Escape puts the saved value back.
 */
function priorityInput(kind: "story" | "epic", name: string, priority: number | null): HTMLInputElement {
  const input = el("input", "priority");
  input.type = "number";
  input.step = "any";
  // Empty, it shows `set` in a dashed warn border (style.css), the one mark of a missing priority on the page.
  input.placeholder = "set";
  input.value = priority === null ? "" : String(priority);
  input.title = `The priority of ${kind} ${name}, lower first; empty for none (not ready)`;
  input.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    input.value = priority === null ? "" : String(priority);
    input.blur();
  });
  // A poll skipped while this had focus is drawn once focus has left the backlog.
  input.addEventListener("blur", () => setTimeout(() => lastBacklog && renderBacklog(lastBacklog)));
  input.addEventListener("change", () => {
    const value = numberOrNull(input);
    if (value === priority) return;
    void post("priority", { kind, name, priority: value }).then(() => {
      input.blur();
      void pollBacklog();
    });
  });
  return input;
}

// ---- Collapsed epics ----

const COLLAPSED_KEY = "runner-ui.collapsed-epics";

/** The epics shown collapsed, by name; kept in localStorage so a reload keeps them. */
const collapsed = new Set<string>(readCollapsed());

function readCollapsed(): string[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(COLLAPSED_KEY) ?? "[]");
    return Array.isArray(saved) ? saved.filter((name): name is string => typeof name === "string") : [];
  } catch {
    return [];
  }
}

function saveCollapsed(): void {
  try {
    localStorage.setItem(COLLAPSED_KEY, JSON.stringify([...collapsed]));
  } catch {
    // Storage refused (private mode, quota): the state lasts only for this page.
  }
}

function setCollapsed(names: string[], shut: boolean): void {
  for (const name of names) {
    if (shut) collapsed.add(name);
    else collapsed.delete(name);
  }
  saveCollapsed();
  if (lastBacklog) renderBacklog(lastBacklog);
}

function epicNames(): string[] {
  return (lastBacklog?.items ?? []).filter((item) => item.kind === "epic").map((item) => item.name);
}

byId<HTMLButtonElement>("collapse-all").addEventListener("click", () => setCollapsed(epicNames(), true));
byId<HTMLButtonElement>("expand-all").addEventListener("click", () => setCollapsed(epicNames(), false));

// ---- Items with no priority ----

/** The blocks a missing priority gives (`PRIORITY_BLOCKS` in scripts/lib/backlog.ts): the input and the divider show them instead. */
const PRIORITY_BLOCKS: readonly string[] = ["no priority", "epic has no priority"];

const NO_PRIORITY_KEY = "runner-ui.no-priority-collapsed";

/** Whether the items with no priority are folded under their divider; kept in localStorage as the epics' state is. */
let noPriorityShut = readNoPriorityShut();

function readNoPriorityShut(): boolean {
  try {
    return localStorage.getItem(NO_PRIORITY_KEY) === "true";
  } catch {
    return false;
  }
}

/** The divider above the items with no priority, which `next` never picks: it folds or shows them all. */
function noPriorityDivider(count: number): HTMLElement {
  const toggle = el(
    "button",
    "toggle",
    el("span", "chevron", noPriorityShut ? "▸" : "▾"),
    el("span", undefined, `No priority · the runner never picks these (${count})`),
  );
  toggle.type = "button";
  toggle.title = noPriorityShut ? "Show the items with no priority" : "Fold the items with no priority";
  toggle.setAttribute("aria-expanded", String(!noPriorityShut));
  toggle.addEventListener("click", () => {
    noPriorityShut = !noPriorityShut;
    try {
      localStorage.setItem(NO_PRIORITY_KEY, String(noPriorityShut));
    } catch {
      // Storage refused: the state lasts only for this page.
    }
    if (lastBacklog) renderBacklog(lastBacklog);
  });
  return el("div", "no-priority-divider", toggle);
}

function badge(text: string, tone?: string): HTMLSpanElement {
  return el("span", tone ? `badge ${tone}` : "badge", text);
}

/** A story mark's badge, its title shown on hover. */
function markBadge(mark: StoryMark): HTMLSpanElement {
  const span = badge(mark.text);
  span.title = mark.title;
  return span;
}

/** One line for an epic's head: its story count, its total forecast phases, its stories' statuses and its spend. */
function epicSummary(stories: BacklogStoryView[], runningIds: string[]): string {
  if (stories.length === 0) return "no open stories";
  const byStatus = new Map<string, number>();
  for (const story of stories) {
    const status = runningIds.includes(story.id) ? "running" : story.status;
    byStatus.set(status, (byStatus.get(status) ?? 0) + 1);
  }
  const statuses = [...byStatus].map(([status, n]) => `${n} ${status}`).join(", ");
  const points = stories.reduce((sum, story) => sum + story.spent.points, 0);
  const unmeasured = stories.reduce((sum, story) => sum + story.spent.unmeasured, 0);
  const count = `${stories.length} stor${stories.length === 1 ? "y" : "ies"}`;
  // Each story's size is its forecast in phases; a story with none is counted apart, not as zero.
  const sized = stories.filter((story) => story.size !== null);
  const total = sized.reduce((sum, story) => sum + (story.size ?? 0), 0);
  const unsized = stories.length - sized.length;
  const phases = `${total} phase${total === 1 ? "" : "s"}${unsized ? ` (${unsized} unsized)` : ""}`;
  return `${count} · ${statuses} · ${phases} · spend ${spend({ points, unmeasured })}`;
}

function renderBacklog(view: BacklogView): void {
  if (editingPriority()) return;
  const parts: Node[] = [];
  if (view.items.length === 0) parts.push(el("p", "muted", "No open items."));
  const slots = liveStories(lastStatus);
  // The items with no priority come last (the server sorts them there), under a divider that collapses them.
  const unprioritized = view.items.filter((item) => item.priority === null).length;
  let divided = false;
  for (const item of view.items) {
    if (item.priority === null && !divided) {
      parts.push(noPriorityDivider(unprioritized));
      divided = true;
    }
    if (item.priority === null && noPriorityShut) continue;
    const epic = item.kind === "epic";
    const shut = epic && collapsed.has(item.name);
    const running = item.stories.some((story) => slots.some((slot) => slot.id === story.id));
    const stopped = item.stories.some((story) => story.stop !== null);

    const title: Node = epic
      ? (() => {
          const toggle = el("button", "toggle", el("span", "chevron", shut ? "▸" : "▾"), el("span", "item-name", item.name));
          toggle.type = "button";
          toggle.title = shut ? `Expand ${item.name}` : `Collapse ${item.name}`;
          toggle.setAttribute("aria-expanded", String(!shut));
          toggle.addEventListener("click", () => setCollapsed([item.name], !shut));
          return toggle;
        })()
      : el("span", "item-name", item.name);
    const badges = el(
      "span",
      "badges",
      badge(item.kind, epic ? "kind-epic" : "kind-story"),
      (item.notReady || item.priority === null) && badge("not ready", "warn"),
      item.standing && badge("standing"),
      item.refill && badge(`refill ${item.refill}`),
      running && badge("running", "ok"),
      stopped && badge("stopped", "warn"),
    );
    const label = el("label", "priority-label", "priority ", priorityInput(item.kind, item.name, item.priority));
    const head = el("div", "item-head", el("div", "item-title", title, badges), label);
    if (epic) head.append(el("div", "item-summary muted", epicSummary(item.stories, slots.map((slot) => slot.id))));

    const card = el("article", `item ${epic ? "epic" : "lone"}${shut ? " collapsed" : ""}${running ? " running-item" : ""}`, head);
    parts.push(card);
    if (shut) continue;
    if (item.stories.length === 0) {
      card.append(el("p", "muted item-empty", "No open stories."));
      continue;
    }
    const table = el("table");
    const heads = ["story", ...(epic ? ["priority"] : []), "status", "est. size", "phase", "spend", "stop"];
    table.append(el("tr", undefined, ...heads.map((h) => el("th", undefined, h))));
    for (const story of item.stories) {
      // A story under way takes its status and phase from the runner's status, polled more often than the backlog; a
      // cloud story's are its branch's as the watcher last read them, none before the session's first push.
      const live = slots.find((slot) => slot.id === story.id) ?? null;
      const phase = el("td");
      phase.append(...(phaseText(live ? live.phase : story.phase, live ? live.rest : story.rest).filter(Boolean) as (Node | string)[]));
      // A held cloud launch has not fired, so its story keeps its own status, with `in cloud, held` after it.
      const where = backlogWhere(live, story.cloud);
      const status = live
        ? el("td", undefined, el("span", "running", "running"), el("span", "muted", ` (${where})`))
        : el("td", undefined, story.status, where !== null && el("span", "muted", ` (${where})`));
      const reload = reloadMark(story);
      if (reload) status.append(" ", markBadge(reload));
      table.append(
        el(
          "tr",
          [story.id === shownStory && "shown", live && "live"].filter(Boolean).join(" ") || undefined,
          el("td", undefined, storyIdCell(story.id, cloudButton(story))),
          epic && el("td", undefined, priorityInput("story", story.id, story.priority)),
          status,
          el("td", story.size === null ? "muted" : undefined, story.size === null ? "none" : `${story.size} phase${story.size === 1 ? "" : "s"}`),
          phase,
          el("td", undefined, spend(story.spent)),
          el("td", "warn", story.stop ? stopText(story.stop) : ""),
        ),
      );
      const blocks = story.blocks.filter((block) => !PRIORITY_BLOCKS.includes(block));
      if (!story.ready && blocks.length > 0) {
        const cell = el("td", "blocks", blocks.join("\n"));
        cell.colSpan = heads.length;
        table.append(el("tr", undefined, cell));
      }
    }
    card.append(el("div", "item-body", table));
  }
  parts.push(el("h3", undefined, "Open opportunities"));
  if (view.opportunities.length === 0) parts.push(el("p", "muted", "none"));
  else {
    const list = el("ul");
    for (const line of view.opportunities) list.append(el("li", undefined, line));
    parts.push(list);
  }
  backlogBox.replaceChildren(...parts);
  renderStoryActions();
}

async function pollBacklog(): Promise<void> {
  const view = await getJson<BacklogView>("/api/backlog");
  if (!view) return;
  lastBacklog = view;
  renderBacklog(view);
  // A stopped cloud card's button comes from the backlog: draw the status again so it shows without waiting a poll.
  if (lastStatus) renderStatus(lastStatus);
}

// ---- Story viewer ----

const storyBox = byId<HTMLDivElement>("story");
const storyClose = byId<HTMLButtonElement>("story-close");
let shownStory: string | null = null;
/** The last story answer rendered, as JSON. */
let shownKey: string | null = null;
let lastBacklog: BacklogView | null = null;

/** Escapes text for HTML, for the Markdown renderer's raw-HTML and link overrides. */
function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

/** Only an absolute http(s) URL stays a link; a relative one names a repo file this server does not serve. */
function safeUrl(href: string): string | null {
  return /^https?:\/\//i.test(href) ? href : null;
}

const markdown = new Marked({
  gfm: true,
  renderer: {
    html({ text }) {
      return escapeHtml(text);
    },
    link({ href, title, tokens }) {
      const text = this.parser.parseInline(tokens);
      const url = safeUrl(href);
      if (url === null) return `<span class="muted" title="${escapeHtml(href)}">${text}</span>`;
      const titled = title ? ` title="${escapeHtml(title)}"` : "";
      return `<a href="${escapeHtml(url)}"${titled} target="_blank" rel="noopener noreferrer">${text}</a>`;
    },
    image({ href, text }) {
      return `<span class="muted" title="${escapeHtml(href)}">[image: ${escapeHtml(text)}]</span>`;
    },
  },
});

/** A story id with the button that opens the story in the viewer. */
function storyIdCell(id: string, ...after: Child[]): HTMLSpanElement {
  const open = el("button", "small", "open");
  open.type = "button";
  open.title = `Open ${id} in the story viewer`;
  open.addEventListener("click", () => openStory(id));
  return el("span", "story-id", id, open, ...after);
}

/**
 * The cloud button a backlog story carries, as `cloudAction` gives it: **Cancel** for a held launch, **Run in cloud**
 * or **Run again in cloud**, or none.
 */
function cloudButton(story: BacklogStoryView): HTMLButtonElement | null {
  const action = cloudAction(story);
  return action ? actionButton(action) : null;
}

/**
 * A cloud button for `action`. It confirms first, as Start does, and shows the answer. A launch then adds the session's
 * URL as a link, or what a held launch waits for, from its answer or else from the story's cloud record.
 */
function actionButton(action: CloudAction): HTMLButtonElement {
  const button = el("button", "small cloud-run", action.text);
  button.type = "button";
  button.title = action.title;
  button.addEventListener("click", () => {
    if (!confirm(action.confirm)) return;
    button.disabled = true;
    void post(action.path, action.body).then(async (answer) => {
      button.disabled = false;
      if (!answer.ok) return;
      if (action.path === "cloud") {
        let note = launchNote(answer.message);
        if (note === null) {
          await pollStatus();
          note = launchNote("", lastStatus?.cloud.find((record) => record.id === action.body.id));
        }
        if (note !== null) answerBox.append(el("div", undefined, ...("url" in note ? ["session: ", sessionLink(note.url)] : [note.held])));
      }
      void pollBacklog();
    });
  });
  return button;
}

/** The story with id `id` in the last backlog, or null when it is not open there. */
function backlogStory(id: string): BacklogStoryView | null {
  for (const item of lastBacklog?.items ?? []) {
    const story = item.stories.find((s) => s.id === id);
    if (story) return story;
  }
  return null;
}

function factValue(value: unknown): Child {
  if (value === null || value === undefined) return el("span", "muted", "none");
  if (Array.isArray(value)) return value.length === 0 ? el("span", "muted", "none") : value.map(String).join(", ");
  return typeof value === "string" ? value : JSON.stringify(value);
}

function renderStory(story: StoryView): void {
  const { id, ...front } = story.front;
  const rows: [string, Child][] = Object.entries(front).map(([key, value]) => [key, factValue(value)]);
  const body = el("div", "markdown");
  body.innerHTML = markdown.parse(story.body, { async: false });
  storyActions = el("div", "buttons story-actions");
  storyBox.replaceChildren(el("h3", undefined, String(id)), el("p", "story-path muted", story.path), storyActions, el("div", "story-facts", fields(rows)), body);
  renderStoryActions();
}

/** The shown story's actions, its cloud button; drawn again with each backlog render, since the backlog holds its state. */
let storyActions: HTMLDivElement | null = null;

function renderStoryActions(): void {
  if (!storyActions || !storyBox.contains(storyActions)) return;
  const story = shownStory === null ? null : backlogStory(shownStory);
  const button = story ? cloudButton(story) : null;
  storyActions.replaceChildren(...(button ? [button] : []));
  storyActions.hidden = button === null;
}

async function pollStory(): Promise<void> {
  const id = shownStory;
  if (id === null) return;
  const story = await getJson<StoryView>(`/api/story?id=${encodeURIComponent(id)}`);
  if (id !== shownStory) return;
  // Re-rendered only when the file changed, so a poll does not disturb the reader.
  const key = story ? JSON.stringify(story) : null;
  if (key !== null && key === shownKey) return;
  shownKey = key;
  if (story) renderStory(story);
  else storyBox.replaceChildren(el("p", "error", `Cannot read story ${id}.`));
}

function openStory(id: string | null): void {
  shownStory = id;
  shownKey = null;
  storyClose.hidden = id === null;
  if (lastBacklog) renderBacklog(lastBacklog);
  if (id === null) storyBox.replaceChildren(el("p", "muted", "Open a story from the backlog."));
  else {
    storyBox.replaceChildren(el("p", "muted", "Loading…"));
    byId<HTMLElement>("story-part").scrollTop = 0;
    void pollStory();
  }
}

storyClose.addEventListener("click", () => openStory(null));

// ---- Logs ----

const picker = byId<HTMLSelectElement>("log-picker");
const logInfo = byId<HTMLSpanElement>("log-info");
const tail = byId<HTMLPreElement>("log-tail");
let logName: string | null = null;
let logFrom = 0;

/** The last `count` lines of `text`, a final newline not counting as the start of another line. */
function lastLines(text: string, count: number): string {
  let cut = text.endsWith("\n") ? text.length - 1 : text.length;
  for (let k = 0; k < count; k++) {
    if (cut <= 0) return text;
    cut = text.lastIndexOf("\n", cut - 1);
    if (cut < 0) return text;
  }
  return text.slice(cut + 1);
}

function atEnd(): boolean {
  return tail.scrollTop + tail.clientHeight >= tail.scrollHeight - 4;
}

/** How the picker names each kind of log. */
const LOG_KINDS: Record<LogEntry["kind"], string> = {
  runner: "runner",
  optimize: "optimize",
  conductor: "conductor",
  cloud: "cloud watcher",
};

function renderLogs(logs: LogEntry[]): void {
  const keep = logName;
  const options = logs.map((log) => {
    const option = el("option", undefined, `${log.label} (${LOG_KINDS[log.kind] ?? log.kind}, ${bytes(log.size)}, ${when(log.mtime)})`);
    option.value = log.name;
    return option;
  });
  picker.replaceChildren(...options);
  const chosen = logs.find((log) => log.name === keep) ?? logs[0];
  if (chosen) picker.value = chosen.name;
  if ((chosen?.name ?? null) !== logName) chooseLog(chosen?.name ?? null);
}

function chooseLog(name: string | null): void {
  logName = name;
  logFrom = 0;
  tail.textContent = "";
  logInfo.textContent = name === null ? "no log" : "";
  void pollLog();
}

async function pollLogs(): Promise<void> {
  const logs = await getJson<LogEntry[]>("/api/logs");
  if (logs) renderLogs(logs);
}

async function pollLog(): Promise<void> {
  const name = logName;
  if (name === null) return;
  const from = logFrom;
  const chunk = await getJson<LogChunk>(`/api/log?name=${encodeURIComponent(name)}&from=${from}`);
  if (!chunk || name !== logName || from !== logFrom) return;
  const follow = atEnd();
  if (chunk.from !== from) tail.textContent = lastLines(chunk.text, TAIL_LINES);
  else if (chunk.text) tail.textContent = lastLines((tail.textContent ?? "") + chunk.text, TAIL_LINES);
  logFrom = chunk.size;
  logInfo.textContent = `${bytes(chunk.size)}${follow ? "" : ", scrolled up: not following"}`;
  if (follow) tail.scrollTop = tail.scrollHeight;
}

picker.addEventListener("change", () => chooseLog(picker.value || null));
tail.addEventListener("scroll", () => {
  if (atEnd() && logName !== null) logInfo.textContent = bytes(logFrom);
});

// ---- Controls ----

const form = byId<HTMLFormElement>("settings-form");
const ceilingInput = byId<HTMLInputElement>("ceiling");
const plansInput = byId<HTMLInputElement>("plans");
const parallelSelect = byId<HTMLSelectElement>("parallel");
const skipRetroInput = byId<HTMLInputElement>("skip-retro");
const startButton = byId<HTMLButtonElement>("start");
const resumeButton = byId<HTMLButtonElement>("resume");
const reloadButton = byId<HTMLButtonElement>("reload");
const stopButtons = [...document.querySelectorAll<HTMLButtonElement>("button[data-stop]")];
const settingsInputs: Record<SettingsField, HTMLInputElement | HTMLSelectElement> = {
  ceiling: ceilingInput,
  plans: plansInput,
  parallel: parallelSelect,
  skipRetro: skipRetroInput,
};
// The fields typed into and not yet applied (until the input is left), and the fields applied with no answer yet: the
// poll leaves both as the user left them, and refreshes every other input.
const typing = new Set<SettingsField>();
const pending = new Set<SettingsField>();

/** The stop the settings file asks of a running runner, as its button's `data-stop`; null for none. */
function stopSet(status: RunnerStatus): string | null {
  if (!status.running) return null;
  if (status.settings?.stop === true) return "now";
  const after = (status.settings?.stopAfter as { when?: unknown } | null | undefined)?.when;
  return after === "phase" || after === "plan" ? `after-${after}` : null;
}

function press(button: HTMLButtonElement, on: boolean): void {
  button.setAttribute("aria-pressed", String(on));
}

function renderControls(status: RunnerStatus): void {
  startButton.hidden = status.running;
  resumeButton.hidden = status.running || !status.canResume;
  const stop = stopSet(status);
  for (const button of stopButtons) press(button, button.dataset.stop === stop);
  press(reloadButton, status.running && status.settings?.reload === true);
  for (const [field, state] of refreshedInputs(status.settings, new Set([...typing, ...pending]))) {
    const input = settingsInputs[field];
    if (input instanceof HTMLInputElement && input.type === "checkbox") input.checked = state.checked;
    else input.value = state.value;
  }
}

function numberOrNull(input: HTMLInputElement): number | null {
  const text = input.value.trim();
  return text === "" ? null : Number(text);
}

/**
 * Writes the one field the user changed, as its input holds it, at once; the server keeps every other key. Once the
 * answer comes back the field is no longer being edited: the next poll shows the server's value, which after a
 * refusal puts the input back, while the refusal's message stays shown.
 */
function applySettings(field: SettingsField): void {
  const input = settingsInputs[field];
  const checked = input instanceof HTMLInputElement && input.checked;
  typing.delete(field);
  pending.add(field);
  void post("settings", settingsBody(field, { value: input.value, checked })).finally(() => pending.delete(field));
}

for (const field of SETTINGS_FIELDS) {
  const input = settingsInputs[field];
  input.addEventListener("input", () => typing.add(field));
  // A number applies on Enter or on leaving its input; the select and the checkbox as soon as they change. Leaving an
  // input typed back to its value (no change) ends the edit too, so the poll refreshes it again.
  input.addEventListener("change", () => applySettings(field));
  input.addEventListener("blur", () => typing.delete(field));
}

form.addEventListener("submit", (event) => event.preventDefault());

// Selecting a stop asks it in place of any other; selecting the one set takes it back.
for (const button of stopButtons) {
  button.addEventListener("click", () => {
    const set = button.getAttribute("aria-pressed") === "true";
    void post("stop", { when: set ? "clear" : button.dataset.stop });
  });
}

reloadButton.addEventListener("click", () => void post("reload", { on: reloadButton.getAttribute("aria-pressed") !== "true" }));

startButton.addEventListener("click", () => {
  if (lastStatus?.running) return;
  if (confirm("Start the runner?")) void post("start", {});
});

resumeButton.addEventListener("click", () => {
  if (lastStatus?.running || !lastStatus?.canResume) return;
  const ids = lastStatus.stops.map((stop) => stop.id).join(", ");
  if (confirm(`Resume the runner (stopped: ${ids})?`)) void post("resume", {});
});

// ---- Polling ----

/**
 * Runs `poll` now and `ms` after each run ends. A poll that throws (a render of an answer the page did not expect) is
 * logged with its stack and runs again on time, so one bad answer does not stop that poll for good.
 */
function every(name: string, ms: number, poll: () => Promise<void>): void {
  const tick = async (): Promise<void> => {
    try {
      await poll();
    } catch (error) {
      console.error(`${stamp()} the ${name} poll threw; it runs again in ${ms / 1000}s`, error);
    }
    setTimeout(() => void tick(), ms);
  };
  void tick();
}

console.info(`${stamp()} page loaded; polling status every ${STATUS_MS / 1000}s, the backlog every ${BACKLOG_MS / 1000}s, the log every ${LOG_MS / 1000}s`);
every("status", STATUS_MS, pollStatus);
every("backlog", BACKLOG_MS, async () => {
  await Promise.all([pollBacklog(), pollLogs(), pollStory()]);
});
every("log", LOG_MS, pollLog);
