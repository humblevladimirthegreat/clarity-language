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
};

/** A story's cloud record, with whether its watcher is alive; `seen` is what the watcher last read from its branch. */
type CloudView = {
  id: string;
  session: string;
  url: string;
  fired: string;
  watcher: number | null;
  watching: boolean;
  seen?: { tip: string; status: string; phase: string | null; stop: string | null; at: string };
  stop?: string;
};

type RunnerStatus = {
  running: boolean;
  pid: number | null;
  started: string | null;
  stories: RunnerSlot[];
  /** Each held story that waits off a slot for another to merge. */
  held: RunnerSlot[];
  settings: Record<string, unknown> | null;
  settingsError: string | null;
  merged: string[];
  parallel: number;
  stops: ({ id: string } & Stop)[];
  canResume: boolean;
  cloud: CloudView[];
  load: { at: string; line: string; overloaded: string[] } | null;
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
  /** Ready but for its priority or its epic's, so the cloud launch may take it. */
  cloudReady: boolean;
  /** The story's cloud run: under way, stopped on its branch, or none. */
  cloud: "running" | "stopped" | null;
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

function when(iso: string | number | null): string {
  if (iso === null) return "none";
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? String(iso) : date.toLocaleString();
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

function serverAnswers(ok: boolean): void {
  banner.hidden = ok;
}

async function getJson<T>(path: string): Promise<T | null> {
  try {
    const response = await fetch(path, { cache: "no-store" });
    serverAnswers(true);
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    serverAnswers(false);
    return null;
  }
}

const answerBox = byId<HTMLDivElement>("answer");

function showAnswer(answer: Answer): void {
  answerBox.hidden = false;
  answerBox.className = `answer ${answer.ok ? "ok" : "refused"}`;
  answerBox.textContent = answer.message;
}

async function post(path: string, body: unknown): Promise<Answer> {
  let answer: Answer;
  try {
    const response = await fetch(`/api/control/${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    serverAnswers(true);
    const data = (await response.json().catch(() => null)) as Partial<Answer> | null;
    const message = typeof data?.message === "string" ? data.message : `HTTP ${response.status}`;
    answer = { ok: response.ok && data?.ok !== false, message };
  } catch (error) {
    serverAnswers(false);
    answer = { ok: false, message: `the server does not answer: ${error instanceof Error ? error.message : String(error)}` };
  }
  showAnswer(answer);
  void pollStatus();
  return answer;
}

// ---- Status ----

const statusBox = byId<HTMLDivElement>("status");
let lastStatus: RunnerStatus | null = null;

/**
 * The status panel: the runner's own rows, the cards (local slots, then each story in the cloud), then what this run
 * merged and stopped. The settings show in the controls, not here; only a settings file the parser refuses shows.
 */
function renderStatus(status: RunnerStatus): void {
  const rows: [string, Child | Child[]][] = [
    ["runner", status.running ? el("span", "running", "running") : el("span", "stopped", "not running")],
    ["pid", status.pid === null ? "none" : String(status.pid)],
    ["started", when(status.started)],
    ["load", loadEntry(status.load)],
  ];
  if (status.settingsError !== null) rows.push(["settings", el("span", "error", status.settingsError)]);
  const head = fields(rows);
  const cards = slotCards(status);
  for (const record of status.cloud) cards.append(cloudCard(record));
  const after: [string, Child | Child[]][] = [];
  after.push(["merged", status.merged.length === 0 ? el("span", "muted", "none this run") : status.merged.join(", ")]);
  const stops = el("ul");
  for (const stop of status.stops) stops.append(el("li", undefined, `${stop.id}: `, el("span", "warn", stopText(stop))));
  after.push(["stops", status.stops.length === 0 ? el("span", "muted", "none") : stops]);
  statusBox.replaceChildren(head, cards, fields(after));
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
 * What a cloud story is doing, from its stop and its branch's status as the watcher last read it: a word and the badge
 * tone it shows in, as `slotStep` gives a local one. A cloud session works from the moment it is fired, so every run
 * with no stop shows as live, before its first push and while it plans as well.
 */
function cloudStep(record: CloudView): [string, string | undefined] {
  if ((record.stop ?? record.seen?.stop ?? null) !== null) return ["stopped", "warn"];
  const status = record.seen?.status;
  switch (status) {
    case undefined:
    case "planned":
      return ["starting", "ok"];
    case "todo":
      return ["planning", "ok"];
    default:
      return [status, "ok"];
  }
}

/**
 * A card for one story in the cloud, shaped like a slot's card and labelled `cloud`: its id and what it is doing, then
 * its branch's status and phase, any stop, its session, when it was fired, and its watcher. A stopped one carries the
 * backlog's **Run again in cloud** button.
 */
function cloudCard(record: CloudView): HTMLElement {
  const [step, tone] = cloudStep(record);
  const stop = record.stop ?? record.seen?.stop ?? null;
  const rows: [string, Child | Child[]][] = [
    ["status", record.seen?.status ?? el("span", "muted", "branch not read yet")],
    ["phase", record.seen ? phaseText(record.seen.phase, false) : el("span", "muted", "none yet")],
  ];
  if (stop !== null) rows.push(["stop", el("span", "warn", stop)]);
  rows.push(["session", sessionLink(record.url)]);
  rows.push(["fired", when(record.fired)]);
  rows.push(["watcher", record.watching ? el("span", "running", "watching") : el("span", "warn", "not watching")]);
  // A stopped run offers the backlog row's Run again in cloud button, once the backlog has loaded.
  const story = stop !== null ? backlogStory(record.id) : null;
  const again = story ? cloudButton(story) : null;
  const card = el("div", `slot cloud${tone === "ok" ? " live" : tone === "warn" ? " waiting" : ""}`);
  card.append(el("div", "slot-head", el("span", "slot-label", "cloud"), storyIdCell(record.id, again), badge(step, tone)), fields(rows));
  return card;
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
 * labelled `off slot`.
 */
function slotCards(status: RunnerStatus): HTMLElement {
  const box = el("div", "slots");
  if (!status.running) return box;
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
  return box;
}

/** A card for a story under way: `label`, its id and what it is doing, then its epic, status, phase, stop and hold. */
function storyCard(slot: RunnerSlot, label: HTMLElement): HTMLElement {
  const [step, tone] = slotStep(slot);
  const rows: [string, Child | Child[]][] = [
    ["epic", slot.epic ?? el("span", "muted", "lone story")],
    ["status", slot.status ?? el("span", "muted", "unreadable")],
    ["phase", slotPhase(slot)],
  ];
  if (slot.stop) rows.push(["stop", el("span", "warn", stopText(slot.stop))]);
  if (slot.held) rows.push(["held", el("span", "warn", `for ${slot.held.by}: ${slot.held.paths.join(", ")}`)]);
  const card = el("div", `slot${tone === "ok" ? " live" : tone === "warn" ? " waiting" : ""}`);
  card.append(el("div", "slot-head", label, storyIdCell(slot.id), badge(step, tone)), fields(rows));
  return card;
}

/** The stories under way, one per slot, or none when the runner is not running. */
function runningSlots(status: RunnerStatus | null): RunnerSlot[] {
  return status?.running ? status.stories : [];
}

/** A story under way as the backlog shows it: in a local slot, or in the cloud with `status` and `phase` as its branch last read. */
type LiveStory = { id: string; status: string | null; phase: string | null; rest: boolean; cloud: boolean };

/**
 * Every story under way: the local runner's slots, then each story in the cloud with no stop, its watcher's or its
 * branch's. A cloud story runs whether or not the local runner does, so it reads **running** in the backlog either way.
 */
function liveStories(status: RunnerStatus | null): LiveStory[] {
  const local = runningSlots(status).map((s) => ({ id: s.id, status: s.status, phase: s.phase, rest: s.rest, cloud: false }));
  const cloud = (status?.cloud ?? [])
    .filter((r) => !r.stop && !r.seen?.stop)
    .map((r) => ({ id: r.id, status: r.seen?.status ?? null, phase: r.seen?.phase ?? null, rest: false, cloud: true }));
  return [...local, ...cloud];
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

/** One line for an epic's head: its story count, its stories' statuses and its spend. */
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
  return `${count} · ${statuses} · spend ${spend({ points, unmeasured })}`;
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
    const heads = ["story", ...(epic ? ["priority"] : []), "status", "size", "phase", "spend", "stop"];
    table.append(el("tr", undefined, ...heads.map((h) => el("th", undefined, h))));
    for (const story of item.stories) {
      // A story under way takes its status and phase from the runner's status, polled more often than the backlog; a
      // cloud story's are its branch's as the watcher last read them, none before the session's first push.
      const live = slots.find((slot) => slot.id === story.id) ?? null;
      const phase = el("td");
      phase.append(...(phaseText(live ? live.phase : story.phase, live ? live.rest : story.rest).filter(Boolean) as (Node | string)[]));
      const where = live?.cloud ? (live.status ? `in cloud, ${live.status}` : "in cloud") : live?.status;
      const status = live
        ? el("td", undefined, el("span", "running", "running"), el("span", "muted", ` (${where})`))
        : el("td", undefined, story.status);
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
 * The button that runs a story in the cloud: **Run in cloud** for a story with no cloud record that is ready but for
 * its priority, **Run again in cloud** for one whose cloud run stopped, and none while it runs there, when something
 * else blocks it, or when it is not marked cloud-safe. It confirms first, as Start does, and shows the launch's answer;
 * on success, the session's URL as a link.
 */
function cloudButton(story: BacklogStoryView): HTMLButtonElement | null {
  const again = story.cloud === "stopped";
  if (!story.cloudSafe || story.cloud === "running" || (story.cloud === null && !story.cloudReady)) return null;
  const text = again ? "Run again in cloud" : "Run in cloud";
  const button = el("button", "small cloud-run", text);
  button.type = "button";
  button.title = again ? `Run ${story.id} again in a cloud session` : `Run ${story.id} in a cloud session`;
  button.addEventListener("click", () => {
    if (!confirm(again ? `Run ${story.id} again in the cloud?` : `Run ${story.id} in the cloud?`)) return;
    button.disabled = true;
    void post("cloud", { id: story.id, again }).then(async (answer) => {
      button.disabled = false;
      if (!answer.ok) return;
      let url = /https?:\/\/\S+/.exec(answer.message)?.[0].replace(/[.,;)]+$/, "") ?? null;
      if (url === null) {
        await pollStatus();
        url = lastStatus?.cloud.find((record) => record.id === story.id)?.url ?? null;
      }
      if (url !== null) answerBox.append(el("div", undefined, "session: ", sessionLink(url)));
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
// An edit not yet written, or refused: the poll leaves the inputs as the user left them.
let formDirty = false;

function runKey(value: unknown): string {
  return typeof value === "number" ? String(value) : "";
}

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
  if (!formDirty) {
    ceilingInput.value = runKey(status.settings?.ceiling);
    plansInput.value = runKey(status.settings?.plans);
    parallelSelect.value = String(status.settings?.parallel ?? 1);
    skipRetroInput.checked = status.settings?.skipRetro === true;
  }
}

function numberOrNull(input: HTMLInputElement): number | null {
  const text = input.value.trim();
  return text === "" ? null : Number(text);
}

/** Writes the settings as the inputs hold them, at once: a refusal keeps the inputs as they are, beside its message. */
function applySettings(): void {
  const body = { ceiling: numberOrNull(ceilingInput), plans: numberOrNull(plansInput), skipRetro: skipRetroInput.checked, parallel: Number(parallelSelect.value) };
  void post("settings", body).then((answer) => {
    if (answer.ok) formDirty = false;
  });
}

for (const input of [ceilingInput, plansInput, parallelSelect, skipRetroInput]) {
  input.addEventListener("input", () => (formDirty = true));
  // A number applies on Enter or on leaving its input; the select and the checkbox as soon as they change.
  input.addEventListener("change", applySettings);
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

function every(ms: number, poll: () => Promise<void>): void {
  const tick = async (): Promise<void> => {
    await poll();
    setTimeout(() => void tick(), ms);
  };
  void tick();
}

every(STATUS_MS, pollStatus);
every(BACKLOG_MS, async () => {
  await Promise.all([pollBacklog(), pollLogs(), pollStory()]);
});
every(LOG_MS, pollLog);
