/**
 * The runner UI's page: the entry the server bundles with esbuild (`scripts/runner-ui.ts` serves it
 * as `/page.js`). Framework-free, coded against the server's JSON API only (the routes in its header):
 * it polls `/api/status` every 3 s and `/api/backlog` every 15 s (and `/api/live` every 3 s while the **Live log** part
 * is open), and writes through
 * `POST /api/control/*`, a priority input in the backlog included
 * (a poll waits while one has focus). The story viewer reads `/api/story` when a
 * story is opened and again with each backlog poll. The DOM is built with `textContent`, never
 * `innerHTML` from data, but for a story's Markdown body, which `marked` renders with its raw HTML
 * escaped and its links kept only for http(s). Every write sends JSON; a refusal shows the answer's
 * `message`, in the runner's own words, and a done write shows nothing but its effect.
 */
import { Marked } from "marked";
import { cancelAction, type CloudAction, cloudAction, cloudCardAction, cloudRows, cloudStep, type CloudValue, type CloudView, when } from "./cloud-view.ts";
import { buildHerePrompt, buildHereShown, hereRows, hereStage, type HereValue, type HereView, releaseAction, type ReleaseAction } from "./here-view.ts";
import { liveStories, type LiveWhere } from "./live-stories.ts";
import { refreshedInputs, SETTINGS_FIELDS, settingsBody, type SettingsField, type StopButton, stopPressed, stopWhen } from "./settings-form.ts";
import { areasMark, globalMark, reloadMark, stopAfterBody, stopAfterPressed, type StoryMark } from "./story-marks.ts";
import { epicSummary, itemReadiness, shownBlocks, stageAge, type CardText, statusCell, stopText, storyCardView, storyFactRows, unitsText } from "./stage-view.ts";
import { type StopKeys, stopAtLabel, stopNotes } from "../lib/runner-stops.ts";
import type { Stage } from "../lib/story-stage.ts";
import { type LiveSession, liveHead, turnLine } from "./live-log-view.ts";
import type {
  BacklogItemView,
  BacklogStoryView,
  BacklogView,
  Decision,
  DoctorLine,
  Park,
  ReplyBody as Answer,
  StatusBody,
  StatusSlot,
  StoryBody as StoryView,
} from "../lib/runner-api.ts";

// ---- The API's shapes (scripts/lib/runner-api.ts) ----

/** A slot as the page reads it: the API's slot, its park split by `statusOf` into the park and whose it is. */
type RunnerSlot = Omit<StatusSlot, "park"> & {
  /** The park the story waits on, its own or its epic's (`parkOn`); null with none. */
  park: Park | null;
  parkOn: "story" | "epic" | null;
};

/** A story in the cloud as the page reads it: its record, and its story's facts as a `RunnerSlot`. */
type CloudCard = CloudView & { story: RunnerSlot | null };

/** A claimed story as the page reads it: its claim, and its story's facts as a `RunnerSlot`. */
type HereCard = HereView & { story: RunnerSlot | null };

/** The runner's status as the page reads it, its slots, and the stories of its cloud records and claims, `RunnerSlot`s. */
type RunnerStatus = Omit<StatusBody, "stories" | "held" | "idle" | "cloud" | "here"> & { stories: RunnerSlot[]; held: RunnerSlot[]; idle: RunnerSlot[]; cloud: CloudCard[]; here: HereCard[] };

const STATUS_MS = 3000;
const BACKLOG_MS = 15000;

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

/** One piece of a card row's value as the page draws it: text in its tone's class, or plain text. */
function cardText(part: CardText): Child {
  return part.tone ? el("span", part.tone, part.text) : part.text;
}

/** The class a card or text takes for a stage's tone: `live` (`ok`), `waiting` (`warn`), or none. */
function toneClass(tone: Stage["tone"]): string {
  return tone === "ok" ? " live" : tone === "warn" ? " waiting" : tone === "bad" ? " halted" : "";
}

/** A stage's badge: its word in its tone, the file's status as its title. */
function stageBadge(stage: Stage): HTMLSpanElement {
  const span = badge(stage.word, stage.tone ?? undefined);
  span.title = stage.title;
  return span;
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
/** How long a write's answer shows before it hides. */
const ANSWER_MS = 10_000;
let answerTimer: ReturnType<typeof setTimeout> | undefined;

/**
 * Shows a refused write's answer for `ANSWER_MS`; a later refusal replaces it and starts the time again. A done write
 * shows nothing here: the controls, cards and backlog redraw with its effect.
 */
function showRefusal(answer: Answer): void {
  if (answer.ok) return;
  answerBox.hidden = false;
  answerBox.textContent = answer.message;
  clearTimeout(answerTimer);
  answerTimer = setTimeout(() => {
    answerBox.hidden = true;
  }, ANSWER_MS);
}

/**
 * Sends a write and shows its answer when it is a refusal. Every write is logged to the console: the body as it goes, then its answer (info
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
  showRefusal(answer);
  pollStatus().catch((error: unknown) => console.error(`${stamp()} the status poll after ${what} threw`, error));
  return answer;
}

// ---- Status ----

const statusBox = byId<HTMLDivElement>("status");
let lastStatus: RunnerStatus | null = null;

/**
 * The **Runner** panel: the runner's own rows, `status` (running or not) first, the `load` and `units` rows from the
 * last load sample, with a `code` row in orange after them while the runner's code is stale, a `backup` row in orange while `origin` lacks snapshots of the backlog's store, a `stop` row for the settings file's `stopAt` (`stopNotes`), the
 * doctor's lines (`doctorBlock`), the cards (local
 * slots, then each story in the cloud, then each story an interactive session has claimed, **Here**), then what this run merged. Each stop shows on its story's card. The settings, and the `stopAfter` mark, show in the
 * controls, not here; only a settings file the parser refuses shows. A parked story's card lists the park's decisions
 * (`parkPanel`).
 */
function renderStatus(status: RunnerStatus): void {
  // A poll leaves the panel as it is while an answer is being typed on a card; the box's blur draws it again.
  if (editingIn(statusBox)) return;
  const rows: [string, Child | Child[]][] = [
    ["status", status.running ? el("span", "running", "running") : el("span", "stopped", "not running")],
    ["pid", status.pid === null ? "none" : String(status.pid)],
    ["started", when(status.started)],
    ["load", loadEntry(status.load)],
    ["units", unitsEntry(status.load)],
    ["usage", usageEntry(status.usage, status.settings)],
  ];
  if (status.staleCode !== null) rows.push(["code", el("span", "warn", status.staleCode.line)]);
  const behind = status.backupBehind ?? 0;
  if (behind > 0) rows.push(["backup", el("span", "warn", `origin is ${behind} ${behind === 1 ? "snapshot" : "snapshots"} behind`)]);
  for (const note of statusStopNotes(status, "stopAt")) rows.push(["stop", el("span", "warn", note)]);
  if (status.settingsError !== null) rows.push(["settings", el("span", "error", status.settingsError)]);
  if (status.lockError !== null) rows.push(["lock", el("span", "error", status.lockError)]);
  const head = fields(rows);
  const cards = slotCards(status);
  for (const record of status.cloud) cards.append(cloudCard(record));
  for (const view of status.here) cards.append(hereCard(view));
  const merged = status.merged.length === 0 ? el("span", "muted", "none this run") : status.merged.join(", ");
  statusBox.replaceChildren(head, ...doctorBlock(status.doctor), cards, fields([["merged", merged]]));
}

/**
 * The backlog doctor's lines, above the cards: each mismatch, red for one the runner stops on and orange for a note,
 * with the command that settles it under it. Nothing when there are none.
 */
function doctorBlock(lines: readonly DoctorLine[]): HTMLElement[] {
  if (lines.length === 0) return [];
  const box = el("div", "doctor");
  for (const line of lines) {
    const problem = el("div", line.severity === "stop" ? "error" : "warn", `${line.check} ${line.subject}: ${line.problem}`);
    box.append(el("div", "doctor-line", problem, el("div", "muted", "fix: ", el("code", undefined, line.fix))));
  }
  return [box];
}

/** The status words for the settings file's `stopAt` or `stopAfter` (`key`), the time in local time (`today 18:00`). */
function statusStopNotes(status: RunnerStatus, key: keyof StopKeys): string[] {
  const settings = status.settings;
  const keys: StopKeys = {
    stopAt: key === "stopAt" && typeof settings?.["stopAt"] === "string" ? settings["stopAt"] : null,
    stopAfter: key === "stopAfter" && typeof settings?.["stopAfter"] === "string" ? settings["stopAfter"] : null,
  };
  const now = new Date();
  const underWay = status.stories.map((slot) => slot.id);
  return stopNotes(keys, { running: status.running, underWay, fired: status.stopAfterFired ?? null, now, stamp: (iso) => stopAtLabel(iso, now) });
}

/** An ISO time as local `HH:MM`, with the date before it when it is not today; the text itself when it does not parse. */
function clock(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const time = date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  return date.toDateString() === new Date().toDateString() ? time : `${date.toLocaleDateString([], { month: "short", day: "numeric" })} ${time}`;
}

/** The machine load row: the last sample's time and line, marked when a signal tripped; muted with no sample. */
function loadEntry(load: RunnerStatus["load"]): HTMLElement {
  if (load === null) return el("span", "muted", "no sample");
  return el("span", load.overloaded.length ? "overloaded" : undefined, `at ${clock(load.at)}: ${load.line}`);
}

/** The units row: how many unit worktrees have a process running, and their memory, as of the last load sample; muted with none. */
function unitsEntry(load: RunnerStatus["load"]): HTMLElement {
  if (load?.units == null) return el("span", "muted", "not sampled");
  return el("span", undefined, unitsText(load.units));
}

/**
 * The usage row: the newest reading's 7-day and 5-hour windows (`–` for one it lacks), then its time, muted. The 7-day
 * figure is orange once it reaches the settings file's `ceiling`, the window the ceiling is set in.
 */
function usageEntry(usage: RunnerStatus["usage"], settings: RunnerStatus["settings"]): Child[] {
  if (usage === null) return [el("span", "muted", "no reading")];
  const pct = (n: number | null): string => (n === null ? "–" : `${n}%`);
  const ceiling = typeof settings?.["ceiling"] === "number" ? settings["ceiling"] : null;
  const high = usage.sevenDay !== null && ceiling !== null && usage.sevenDay >= ceiling;
  const seven = el("span", high ? "warn" : undefined, `7d ${pct(usage.sevenDay)}`);
  if (high) seven.title = `At or past the ceiling, ${ceiling}%`;
  return [seven, ` · 5h ${pct(usage.fiveHour)} `, el("span", "muted", `at ${clock(usage.at)}`)];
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
 * A card for one story in the cloud, drawn as a slot's card (`storyCardOf`) under a `cloud` badge: its stage from its
 * branch (`cloudStep`), then the rows `cloudRows` gives: any stop, what a held launch waits for and since when, its
 * session, when it was fired, and its watcher. A held one carries **Cancel**, a stopped one the backlog's **Run again in
 * cloud** button.
 */
function cloudCard(record: CloudCard): HTMLElement {
  const rows = cloudRows(record).map(([name, value]): [string, Child] => [name, cloudValue(value)]);
  // A stopped run offers the backlog row's Run again in cloud button, once the backlog has loaded.
  const action = cloudCardAction(record);
  const story = action === "again" ? backlogStory(record.id) : null;
  const button = action === "cancel" ? actionButton(cancelAction(record.id)) : story ? cloudButton(story) : null;
  return storyCardOf({ head: whereBadge("cloud"), id: record.id, stage: cloudStep(record), story: record.story, buttons: [button], rows });
}

/**
 * A card for one story an interactive session has claimed, drawn as a slot's card (`storyCardOf`) under a `here`
 * badge: its stage from its claim (`hereStage`), then the rows `hereRows` gives: its sessions, when it was claimed,
 * its last activity (`stale` past the threshold), its branch's tip, `forced`, `stopped` and the doctor's `stop`. A
 * stale or stopped claim carries **Release**.
 */
function hereCard(view: HereCard): HTMLElement {
  const rows = hereRows(view, new Date()).map(([name, value]): [string, Child] => [name, hereValue(value)]);
  const action = releaseAction(view);
  return storyCardOf({ head: whereBadge("here"), id: view.id, stage: hereStage(view, view.story), story: view.story, buttons: [action && releaseButton(action)], rows });
}

/** What `storyCardOf` draws: the card's head before the id, its stage, its story's facts, its buttons and its own rows. */
type CardParts = { head: HTMLElement; id: string; stage: Stage; story: RunnerSlot | null; buttons: Child[]; rows: [string, Child | Child[]][] };

/**
 * Every story card, in a slot, off one, with none, in the cloud or claimed here: `head` (a slot's label, or the
 * `cloud` or `here` badge) and its id, which opens it, on one line; under them its buttons, its `reload` and `global`
 * marks and its areas; then its epic and Done items (`storyFactRows`), its stage badge as the `status` row with how
 * long it has been at that stage, and its own rows. Its edge takes its stage's tone, so a card reads the same wherever
 * its story runs.
 */
function storyCardOf(parts: CardParts): HTMLElement {
  const { story, stage } = parts;
  const [epic, ...facts] = story ? storyFactRows(story).map(([name, texts]): [string, Child[]] => [name, texts.map(cardText)]) : [];
  const card = el("div", `slot${toneClass(stage.tone)}`);
  card.append(
    el("div", "slot-head", parts.head, storyOpen(parts.id)),
    ...cardActions(...parts.buttons, ...(story ? [...storyMarks(story), areaBadge(story)] : [])),
    fields([...(epic ? [epic] : []), ["status", [stageBadge(stage), stageAgeText(story?.since ?? null)]], ...facts, ...parts.rows]),
  );
  return card;
}

/** The badge a card or a backlog row carries for a story that runs off the local runner: `cloud`, `here`, `cloud, held`. */
function whereBadge(where: Exclude<LiveWhere, "slot"> | string): HTMLSpanElement {
  const span = badge(where, "where");
  span.title = where === "here" ? "Claimed by an interactive session" : where === "cloud" ? "Runs in a cloud session" : "Held until the stories it waits for merge, then fired in a cloud session";
  return span;
}

/** One Here card value as the page draws it: text in its tone's class, or plain text. */
function hereValue(value: HereValue): Child {
  return value.tone ? el("span", value.tone, value.text) : value.text;
}

/** **Release** on a Here card: it confirms first, as Start does, and shows a refusal; the card goes with the next poll. */
function releaseButton(action: ReleaseAction): HTMLButtonElement {
  const button = el("button", "small", action.text);
  button.type = "button";
  button.title = action.title;
  button.addEventListener("click", () => {
    if (!confirm(action.confirm)) return;
    button.disabled = true;
    void post(action.path, action.body).then(() => {
      button.disabled = false;
      void pollBacklog();
    });
  });
  return button;
}

/**
 * **Build here** on a ready backlog story's row (`buildHereShown`): it copies the prompt that builds the story in an
 * editor session (`buildHerePrompt`) to the clipboard, since the page cannot open one; no write.
 */
function buildHereButton(story: BacklogStoryView, live: boolean): HTMLButtonElement | null {
  if (live || !buildHereShown(story, (lastStatus?.here ?? []).map((v) => v.id))) return null;
  const prompt = buildHerePrompt(story.id);
  const button = el("button", "small", "Build here");
  button.type = "button";
  button.title = `Copy “${prompt}” to the clipboard, for a new editor session`;
  button.addEventListener("click", () => {
    navigator.clipboard.writeText(prompt).then(
      () => {
        button.textContent = "Copied";
        setTimeout(() => (button.textContent = "Build here"), 2000);
      },
      (error: unknown) => showRefusal({ ok: false, message: `the clipboard refused the prompt: ${errorText(error)}` }),
    );
  });
  return button;
}

/** One cloud card value as the page draws it: a session link, text in its tone's class, or plain text. */
function cloudValue(value: CloudValue): Child {
  if (value.link) return sessionLink(value.text);
  return value.tone ? el("span", value.tone, value.text) : value.text;
}

/**
 * One card per slot while the runner runs: the slot's story, its stage, its epic, phase, stop and hold; a slot that
 * `parallel` allows and no story fills shows as free. After them, one card per held story that waits off a slot,
 * labelled `off slot`. Then, whether or not the runner runs, the card of the story it takes up next (`nextCard`), and
 * last one card per idle story, labelled `no slot`.
 */
function slotCards(status: RunnerStatus): HTMLElement {
  const box = el("div", "slots");
  const idle = (status.idle ?? []).map((s) => storyCard(s, el("span", "slot-label", "no slot"), true, status.running));
  const next = nextCard(status);
  if (!status.running) {
    box.append(...(next ? [next] : []), ...idle);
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
    box.append(storyCard(slot, label, false, true));
  }
  for (const held of status.held ?? []) box.append(storyCard(held, el("span", "slot-label", "off slot"), false, true));
  box.append(...(next ? [next] : []), ...idle);
  return box;
}

/**
 * The card of the story the runner takes up next once the stories under way finish (`BacklogView.nextUp`), from the
 * last backlog poll: `next` and its id, which opens it; its **Skip retro** and **Stop after** buttons and its marks;
 * then its epic, its priority and its size. None before the backlog loads, with no next story, or while the status
 * already shows it under way.
 */
function nextCard(status: RunnerStatus): HTMLElement | null {
  const id = lastBacklog?.nextUp ?? null;
  const carded = [...liveStories(status), ...(status.held ?? []), ...(status.idle ?? [])];
  if (id === null || carded.some((slot) => slot.id === id)) return null;
  const item = lastBacklog?.items.find((entry) => entry.stories.some((story) => story.id === id));
  const story = item?.stories.find((entry) => entry.id === id);
  if (!item || !story) return null;
  const epic = item.kind === "epic" ? item.name : el("span", "muted", "lone story");
  const priority = story.priority ?? item.priority;
  const card = el("div", "slot next-up");
  card.title = nextBadge().title;
  card.append(
    el("div", "slot-head", el("span", "slot-label", "next"), storyOpen(id)),
    ...cardActions(skipRetroButton(id, story.skipRetro, story.status), stopAfterButton(id, story.status), ...storyMarks(story), areaBadge(story)),
    fields([
      ["epic", epic],
      ["priority", priority === null ? el("span", "muted", "none") : String(priority)],
      ["size", story.size === null ? el("span", "muted", "none") : `~${story.size}`],
    ]),
  );
  return card;
}

/**
 * A card for a story under way in the runner's care (`storyCardOf`): `label` before its id; its **Skip retro** and
 * **Stop after** buttons; its stage (`storyCardView`; an `idle` one has no slot, and `running` says whether a runner
 * runs), then its park, stop and hold; last, the decisions of the park it waits on, its own or its epic's, to answer
 * there (`parkPanel`).
 */
function storyCard(slot: RunnerSlot, label: HTMLElement, idle: boolean, running: boolean): HTMLElement {
  const { stage, rows } = storyCardView(slot, idle, running);
  const own = rows.map(([name, parts]): [string, Child[]] => [name, parts.map(cardText)]);
  const card = storyCardOf({ head: label, id: slot.id, stage, story: slot, buttons: [skipRetroButton(slot.id, slot.skipRetro, slot.status), stopAfterButton(slot.id, slot.status)], rows: own });
  if (slot.park) card.append(parkPanel(slot.parkOn === "epic" && slot.epic !== null ? epicTarget(slot.epic) : slot.id, slot.park));
  return card;
}

/** How long a card's story has been at its stage, muted after the badge, with the time it entered it on hover; none with no time. */
function stageAgeText(since: string | null): HTMLElement | null {
  const age = stageAge(since, new Date());
  if (age === null || since === null) return null;
  const span = el("span", "muted stage-age", ` ${age}`);
  span.title = `at this stage since ${clock(since)}`;
  return span;
}

/**
 * **Resume** on a stopped story's row, not in the cloud (whose **Run again in cloud** resumes it): asks first, then clears
 * the stop as `npm run backlog -- resume <id>` does, so the runner takes the story up at its next pick.
 */
function resumeStoryButton(id: string, stopped: boolean, cloud: string | null): HTMLButtonElement | null {
  if (!stopped || cloud !== null) return null;
  const button = el("button", "small", "Resume");
  button.type = "button";
  button.title = `Clear ${id}'s stop, so the runner takes it up again at its next pick`;
  button.addEventListener("click", () => {
    if (!confirm(`Resume ${id}? Its stop is cleared, and the runner takes it up again at its next pick.`)) return;
    button.disabled = true;
    void post("resume-story", { id }).then(() => {
      button.disabled = false;
      void pollBacklog();
    });
  });
  return button;
}

/**
 * Story `id`'s **Skip retro** button, on its card, in its backlog row and in the story viewer, pressed while its
 * `skipRetro` is set (none for a `done` story): a press writes the other value through `POST /api/control/skip-retro`,
 * which sends the store a command and commits nothing, and shows the answer, a refusal (its retro already recorded) included.
 */
function skipRetroButton(id: string, on: boolean, status: string | null): HTMLButtonElement | null {
  if (status === "done") return null;
  const button = el("button", "small", "Skip retro");
  button.type = "button";
  press(button, on);
  button.title = on ? `${id} skips its retro and optimize; press to run them` : `Skip ${id}'s retro and optimize; refused once its retro is recorded`;
  button.addEventListener("click", () => {
    button.disabled = true;
    void post("skip-retro", { name: id, on: !on }).then(() => {
      button.disabled = false;
      void pollBacklog();
    });
  });
  return button;
}

/** What the backlog shows of the stories under way: their ids, statuses, phases, stops and holds, or null when none is. */
function runningKey(status: RunnerStatus | null): string | null {
  const live = liveStories(status);
  return live.length > 0 ? JSON.stringify(live.map((s) => [s.id, s.where, s.stage])) : null;
}

/** The status as the page reads it: each slot's park split into the park and whose it is (`parkOn`). */
function statusOf(api: StatusBody): RunnerStatus {
  const slot = ({ park, ...rest }: StatusSlot): RunnerSlot => ({ ...rest, park: park?.park ?? null, parkOn: park?.on ?? null });
  const withStory = <T extends { story: StatusSlot | null }>(entry: T): T & { story: RunnerSlot | null } => ({ ...entry, story: entry.story && slot(entry.story) });
  return { ...api, stories: api.stories.map(slot), held: api.held.map(slot), idle: api.idle.map(slot), cloud: api.cloud.map(withStory), here: api.here.map(withStory) };
}

async function pollStatus(): Promise<void> {
  const api = await getJson<StatusBody>("/api/status");
  if (!api) return;
  const status = statusOf(api);
  const runningBefore = runningKey(lastStatus);
  const markBefore = lastStatus?.settings?.["stopAfter"] ?? null;
  lastStatus = status;
  renderStatus(status);
  renderControls(status);
  // The backlog shows the story under way from this status: draw it again when that changes, not only on its own poll.
  // So does its Stop after buttons' pressed state, from the settings.
  const markMoved = (status.settings?.["stopAfter"] ?? null) !== markBefore;
  if ((runningKey(status) !== runningBefore || markMoved) && lastBacklog) renderBacklog(lastBacklog);
}

// ---- Parks ----

/** What is typed in each open decision's answer box, by `<target>#<n>`, so a redraw puts it back. */
const drafts = new Map<string, string>();

/** True while a text input in `box` has focus: a poll then leaves the box as it is, so it does not wipe what is being typed. */
function editingIn(box: HTMLElement): boolean {
  return document.activeElement instanceof HTMLInputElement && box.contains(document.activeElement);
}

/** Draws the cards and the backlog again from their last polls, once focus has left the box that held it. */
function redrawSoon(): void {
  setTimeout(() => {
    if (lastStatus) renderStatus(lastStatus);
    if (lastBacklog) renderBacklog(lastBacklog);
  });
}

/** An epic's `decide` target: its file name, with `.md`. */
function epicTarget(epic: string): string {
  return epic.endsWith(".md") ? epic : `${epic}.md`;
}

/**
 * A button that posts `decide` with the body `body` gives (none when it gives null), confirming `ask` first when given,
 * then calls `done` with whether it was done and polls the backlog. It keeps the focus where it was on a press, so the
 * answer box's blur does not redraw the card under the press.
 */
function decideButton(text: string, title: string, body: () => Record<string, unknown> | null, done: (ok: boolean) => void, ask?: string): HTMLButtonElement {
  const button = el("button", "small", text);
  button.type = "button";
  button.title = title;
  button.addEventListener("mousedown", (event) => event.preventDefault());
  button.addEventListener("click", () => {
    const sent = body();
    if (sent === null || (ask !== undefined && !confirm(ask))) return;
    button.disabled = true;
    void post("decide", sent).then((answer) => {
      button.disabled = false;
      done(answer.ok);
      void pollBacklog();
    });
  });
  return button;
}

/**
 * Decision `d` of `target`'s park: its text, its recommendation and confidence (or none), and its answer once given;
 * an open one has an answer box with **Answer** (Enter too), and **Accept recommendation** when it has one. Escape
 * clears the box.
 */
function decisionItem(target: string, d: Decision): HTMLLIElement {
  const item = el("li", d.answer ? "decision answered" : "decision", el("div", "decision-text", d.text));
  item.value = d.n;
  item.append(
    d.recommendation === null
      ? el("div", "decision-rec muted", "no recommendation")
      : el("div", "decision-rec", el("span", "muted", `recommendation${d.confidence === null ? "" : ` (${d.confidence})`}: `), d.recommendation),
  );
  if (d.answer) {
    item.append(el("div", "decision-answer", el("span", "muted", `${d.answer.accepted ? "accepted" : "answered"} ${clock(d.answer.at)}: `), d.answer.text));
    return item;
  }
  const key = `${target}#${d.n}`;
  const input = el("input", "decision-input");
  input.type = "text";
  input.placeholder = "Your answer";
  input.value = drafts.get(key) ?? "";
  input.addEventListener("input", () => (input.value ? drafts.set(key, input.value) : drafts.delete(key)));
  input.addEventListener("blur", redrawSoon);
  const answered = (ok: boolean): void => {
    if (!ok) return;
    drafts.delete(key);
    input.blur();
  };
  const answer = decideButton(
    "Answer",
    `Answer decision ${d.n} of ${target} with this text, written into its file and committed on main`,
    () => (input.value.trim() ? { target, n: d.n, answer: input.value } : null),
    answered,
  );
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") answer.click();
    if (event.key !== "Escape") return;
    input.value = "";
    drafts.delete(key);
    input.blur();
  });
  const row = el("div", "decision-form", input, answer);
  if (d.recommendation !== null) {
    row.append(decideButton("Accept recommendation", `Answer decision ${d.n} of ${target} with its recommendation, committed on main`, () => ({ target, n: d.n, accept: true }), answered));
  }
  item.append(row);
  return item;
}

/**
 * `target`'s park (a story's id or an epic's file name): who raised it and when, **Accept all** while a decision is
 * open (behind `confirm()`, and disabled, titled with why, while an open one has no recommendation), then each decision
 * (`decisionItem`). Each answer posts `decide`, which commits the file on `main` and records the answer.
 */
function parkPanel(target: string, park: Park): HTMLElement {
  const raised = park.by === "phase" ? `phase${park.phase === undefined ? "" : ` ${park.phase}`}` : "the planner";
  const head = el("div", "park-head", el("span", "warn", `parked by ${raised}`), el("span", "muted", ` at ${clock(park.at)}`));
  const open = park.decisions.filter((d) => d.answer === undefined);
  if (open.length > 0) {
    const bare = open.find((d) => d.recommendation === null);
    const all = decideButton(
      "Accept all",
      bare ? `Decision ${bare.n} has no recommendation: answer it first` : `Answer every open decision of ${target} with its recommendation, in one commit on main`,
      () => ({ target, all: true }),
      () => {},
      `Accept the recommendation of each open decision of ${target} (${open.map((d) => d.n).join(", ")})?`,
    );
    all.disabled = bare !== undefined;
    head.append(" ", all);
  }
  const list = el("ol", "decisions", ...park.decisions.map((d) => decisionItem(target, d)));
  return el("div", "park", head, list);
}

// ---- Backlog ----

const backlogBox = byId<HTMLDivElement>("backlog");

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

/** An item's readiness badge (`itemReadiness`): `no priority` plain, `not ready` orange; none for null. */
function readinessBadge(readiness: ReturnType<typeof itemReadiness>): HTMLSpanElement | null {
  if (readiness === null) return null;
  const span = badge(readiness, readiness === "not ready" ? "warn" : undefined);
  span.title =
    readiness === "not ready" ? "Has a priority, but every waiting story is blocked; the last line under each story says why" : "Has no priority, so the runner never picks it; set one to queue it";
  return span;
}

/** A story mark's badge, its title shown on hover. */
function markBadge(mark: StoryMark): HTMLSpanElement {
  const span = badge(mark.text);
  span.title = mark.title;
  return span;
}

/** The `next` badge of the story the runner takes up once the stories under way finish (`BacklogView.nextUp`). */
function nextBadge(): HTMLSpanElement {
  const span = badge("next", "next-up");
  span.title =
    "The story the runner takes up once the stories under way finish, counting the stories they unblock, as npm run backlog -- next names it; with a slot free now, the runner may start another sooner (npm run backlog -- next --slots)";
  return span;
}

/** A story's `reload` and `global` marks as badges; none for a story without either. Its areas go in `areaBadge`. */
function storyMarks(story: { reload: boolean; status: string | null; global: boolean }): HTMLSpanElement[] {
  return [reloadMark(story), globalMark(story)].filter((mark): mark is StoryMark => mark !== null).map(markBadge);
}

/** A story's areas mark as a badge (`areasMark`), set at the right end of its line; none for a story without one. */
function areaBadge(story: { areas: readonly string[]; global: boolean; status: string | null }): HTMLSpanElement | null {
  const mark = areasMark(story);
  if (mark === null) return null;
  const span = markBadge(mark);
  span.classList.add("area");
  return span;
}

/**
 * Story `id`'s **Stop after** button, for a story not `done` (none for a done one): pressed while the settings file's
 * `stopAfter` names it. A press posts `stop-after`, which marks the story (moving the mark off any other) or, on the
 * pressed button, clears it; the status poll that follows draws the cards and the backlog again, so every button shows
 * the mark where it now is.
 */
function stopAfterButton(id: string, status: string | null): HTMLButtonElement | null {
  if (status === "done") return null;
  const pressed = stopAfterPressed(id, lastStatus?.settings ?? null);
  const button = el("button", "small stop-after", "Stop after");
  button.type = "button";
  press(button, pressed);
  button.title = pressed
    ? `The runner stops after ${id}; press to clear the mark`
    : `Stop after ${id}: once it is under way no new story starts, and the runner exits when the slots are empty`;
  button.addEventListener("click", () => {
    button.disabled = true;
    // The status poll draws the backlog again when the mark moved.
    void post("stop-after", stopAfterBody(id, pressed)).then(() => {
      button.disabled = false;
      void pollStatus();
    });
  });
  return button;
}

/** The id of story `id`'s row in the backlog column. */
function storyRowId(id: string): string {
  return `story-row-${id}`;
}

/**
 * Standing epic `epic`'s refill controls on its head (`standing-epics.md#refill`): the **New refill** button, disabled and
 * titled with the reason while a new refill is refused; the open refill as an **open** link to its row; and the last
 * refill's outcome. A press posts `refill`, then polls the backlog, where the new story shows under **No priority**.
 */
function refillControls(epic: string, refill: NonNullable<BacklogItemView["refill"]>): Node[] {
  const button = el("button", "small refill", "New refill");
  button.type = "button";
  button.disabled = refill.refusal !== null;
  button.title = refill.refusal ?? `Write ${epic}'s refill story, with no priority, and commit it`;
  button.addEventListener("click", () => {
    button.disabled = true;
    void post("refill", { epic }).then(() => {
      button.disabled = false;
      void pollBacklog();
    });
  });
  const parts: Node[] = [button];
  if (refill.open !== null) {
    const id = refill.open;
    const link = el("a", "refill-open", `open ${id}`);
    link.href = `#${storyRowId(id)}`;
    link.title = `${id}, ${epic}'s open refill`;
    link.addEventListener("click", (event) => {
      // A row folded under **No priority** is not drawn: unfold the items with no priority first.
      if (document.getElementById(storyRowId(id)) !== null || !noPriorityShut) return;
      event.preventDefault();
      noPriorityShut = false;
      if (lastBacklog) renderBacklog(lastBacklog);
      document.getElementById(storyRowId(id))?.scrollIntoView({ block: "center" });
    });
    parts.push(link);
  }
  if (refill.last !== null) {
    parts.push(el("span", "muted", `last refill ${refill.last.at.slice(0, 10)}: ${refill.last.written} written, ${refill.last.auto} auto`));
  }
  return parts;
}

function renderBacklog(view: BacklogView): void {
  if (editingIn(backlogBox)) return;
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
    const underWay = item.stories.some((story) => slots.some((slot) => slot.id === story.id));
    const stopped = item.stories.some((story) => story.stop !== null);
    const parked = item.park !== null || item.stories.some((story) => story.park !== null);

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
      readinessBadge(itemReadiness(item)),
      underWay && badge("under way", "ok"),
      stopped && badge("stopped", "bad"),
      parked && badge("parked", "warn"),
    );
    if (item.refill) badges.append(...refillControls(item.name, item.refill));
    const label = el("label", "priority-label", "priority ", priorityInput(item.kind, item.name, item.priority));
    const head = el("div", "item-head", el("div", "item-title", title, badges), label);
    if (epic) head.append(el("div", "item-summary muted", epicSummary(item.stories, slots, item.spent)));
    // An epic's park holds every story of the epic: its decisions show on its head, folded or not.
    if (epic && item.park) head.append(parkPanel(item.name, item.park));

    const card = el("article", `item ${epic ? "epic" : "lone"}${shut ? " collapsed" : ""}${underWay ? " under-way-item" : ""}`, head);
    parts.push(card);
    if (shut) continue;
    if (item.stories.length === 0) {
      card.append(el("p", "muted item-empty", "No open stories."));
      continue;
    }
    // A story parked with no card (one parked before it is under way) answers its decisions in its row.
    const carded = new Set([...(lastStatus?.running ? lastStatus.stories : []), ...(lastStatus?.held ?? []), ...(lastStatus?.idle ?? [])].map((slot) => slot.id));
    const table = el("table");
    // Each story takes a line of its own for its status and id, across the table, then a line of these columns under it.
    const heads = ["", ...(epic ? ["priority"] : []), "size"];
    table.append(el("tr", undefined, ...heads.map((h) => el("th", undefined, h))));
    for (const story of item.stories) {
      // A story under way takes its status from the runner's status, polled more often than the backlog; a cloud
      // story's is its branch's as the watcher last read it. Its stage word gives its phase, `P2 of ~3`.
      const live = slots.find((slot) => slot.id === story.id) ?? null;
      // A story under way shows its stage word, titled with its file's status; any other its file's status. A held
      // cloud launch has not fired, so its story keeps its own status, with `in cloud, held` after it.
      // A waiting story, `todo` and nowhere else, shows no status word: the backlog is made of them.
      const cell = statusCell(story, live, story.cloud);
      const quiet = !live && cell.word === "todo" && cell.where === null;
      const word = !quiet && badge(cell.word, cell.tone ?? undefined);
      if (word && cell.title !== null) word.title = cell.title;
      const where = cell.where !== null && whereBadge(cell.where);
      // The story the runner takes up next once the stories under way finish (`nextUp`) has a `next` badge and a
      // yellow edge on each of its lines.
      const next = story.id === view.nextUp;
      const parts: Child[] = [word, word && where && " ", where];
      for (const mark of [next && nextBadge(), ...storyMarks(story)]) if (mark) parts.push(parts.some(Boolean) && " ", mark);
      const status = parts.some(Boolean) && el("span", "story-status", ...parts);
      // The shown story and a story under way are highlighted on each of their lines.
      const marks = [story.id === shownStory && "shown", live && "live", next && "next-up"].filter(Boolean);
      const line = (kind: string, ...cells: Child[]): HTMLTableRowElement => {
        const tr = el("tr", [kind, ...marks].join(" "), ...cells);
        if (live) tr.title = "under way";
        return tr;
      };
      // The status first, never wrapped, then the id, cut with `…` in what room is left.
      // The areas badge, if any, at the line's right end.
      const name = el("td", "story-name", el("span", "story-name-line", status, storyOpen(story.id), areaBadge(story)));
      name.colSpan = heads.length;
      const nameRow = line("story-name-row", name);
      // The anchor a standing epic's **open** link points at.
      nameRow.id = storyRowId(story.id);
      table.append(
        nameRow,
        line(
          "story-data-row",
          el("td", undefined, el("span", "story-actions-cell", cloudButton(story), buildHereButton(story, live !== null), resumeStoryButton(story.id, story.stop !== null, story.cloud), skipRetroButton(story.id, story.skipRetro, story.status), stopAfterButton(story.id, story.status))),
          epic && el("td", undefined, priorityInput("story", story.id, story.priority)),
          el("td", story.size === null ? "muted" : undefined, story.size === null ? "none" : `~${story.size}`),
        ),
      );
      // A third line, when there is one: a stopped story's stop, in red, in the place of the block line; else the
      // blocks of a story not ready.
      const blocks = story.ready ? [] : shownBlocks(story.blocks);
      const more = story.stop ? el("td", "bad", `stop: ${stopText(story.stop)}`) : blocks.length > 0 ? el("td", "blocks", blocks.join("\n")) : null;
      if (more) {
        more.colSpan = heads.length;
        table.append(line("story-data-row", more));
      }
      if (story.park && !carded.has(story.id)) {
        const cell = el("td", undefined, parkPanel(story.id, story.park));
        cell.colSpan = heads.length;
        table.append(line("story-data-row", cell));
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

/** A story id as the button that opens the story in the viewer, on one line, cut with `…` when it does not fit. */
function storyOpen(id: string): HTMLButtonElement {
  const open = el("button", "story-open", id);
  open.type = "button";
  open.title = `Open ${id} in the story viewer`;
  open.addEventListener("click", () => openStory(id));
  return open;
}

/** A card's line of buttons and marks under its head, to spread into the card; none when it has neither. */
function cardActions(...parts: Child[]): HTMLDivElement[] {
  return parts.some(Boolean) ? [el("div", "slot-actions", ...parts)] : [];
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
 * A cloud button for `action`. It confirms first, as Start does, and shows a refusal. A launch's session link, or what
 * a held launch waits for, shows on the story's cloud card.
 */
function actionButton(action: CloudAction): HTMLButtonElement {
  const button = el("button", "small cloud-run", action.text);
  button.type = "button";
  button.title = action.title;
  button.addEventListener("click", () => {
    if (!confirm(action.confirm)) return;
    button.disabled = true;
    void post(action.path, action.body).then(() => {
      button.disabled = false;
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

/**
 * The shown story's actions: its `reload` and `global` marks, its cloud button, its **Skip retro** button and its **Stop after**
 * button; drawn again
 * with each backlog render, since the backlog holds its state. None for a story not open in the backlog.
 */
let storyActions: HTMLDivElement | null = null;

function renderStoryActions(): void {
  if (!storyActions || !storyBox.contains(storyActions)) return;
  const story = shownStory === null ? null : backlogStory(shownStory);
  const button = story ? cloudButton(story) : null;
  const stopAfter = story ? stopAfterButton(story.id, story.status) : null;
  const noRetro = story ? skipRetroButton(story.id, story.skipRetro, story.status) : null;
  const actions: Node[] = story ? [...storyMarks(story), ...[button, noRetro, stopAfter].filter((b): b is HTMLButtonElement => b !== null)] : [];
  storyActions.replaceChildren(...actions);
  storyActions.hidden = actions.length === 0;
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

// ---- Controls ----

const form = byId<HTMLFormElement>("settings-form");
const ceilingInput = byId<HTMLInputElement>("ceiling");
const storiesInput = byId<HTMLInputElement>("stories");
const parallelSelect = byId<HTMLSelectElement>("parallel");
const minSizeInput = byId<HTMLInputElement>("min-size");
const skipRetroInput = byId<HTMLInputElement>("skip-retro");
const fableOverrideInput = byId<HTMLInputElement>("fable-override");
const haltOnParkInput = byId<HTMLInputElement>("halt-on-park");
const stopAtInput = byId<HTMLInputElement>("stop-at");
const stopAtShown = byId<HTMLSpanElement>("stop-at-label");
const startButton = byId<HTMLButtonElement>("start");
const resumeButton = byId<HTMLButtonElement>("resume");
const reloadButton = byId<HTMLButtonElement>("reload");
const stopButtons = [...document.querySelectorAll<HTMLButtonElement>("button[data-stop]")];
const stopAfterMark = byId<HTMLButtonElement>("stop-after-mark");
const settingsInputs: Record<SettingsField, HTMLInputElement | HTMLSelectElement> = {
  ceiling: ceilingInput,
  stories: storiesInput,
  parallel: parallelSelect,
  minSize: minSizeInput,
  skipRetro: skipRetroInput,
  fableOverride: fableOverrideInput,
  haltOnPark: haltOnParkInput,
  stopAt: stopAtInput,
};
// The fields typed into and not yet applied (until the input is left), and the fields applied with no answer yet: the
// poll leaves both as the user left them, and refreshes every other input.
const typing = new Set<SettingsField>();
const pending = new Set<SettingsField>();

function press(button: HTMLButtonElement, on: boolean): void {
  button.setAttribute("aria-pressed", String(on));
}

function renderControls(status: RunnerStatus): void {
  renderReloadCommand(status.reloadCommand);
  startButton.hidden = status.running;
  resumeButton.hidden = status.running || !status.canResume;
  for (const button of stopButtons) press(button, stopPressed(button.dataset["stop"] as StopButton, status.running, status.settings, status.stories.length));
  press(reloadButton, status.running && status.settings?.["reload"] === true);
  // The `stopAfter` mark, `stop after <id> (waiting)` or `stopping after <id>`: a press clears it.
  const stopAfter = typeof status.settings?.["stopAfter"] === "string" ? status.settings["stopAfter"] : null;
  const [note] = statusStopNotes(status, "stopAfter");
  stopAfterMark.hidden = stopAfter === null || note === undefined;
  stopAfterMark.textContent = note ?? "";
  stopAfterMark.dataset["story"] = stopAfter ?? "";
  stopAfterMark.title = stopAfter === null ? "" : `Press to clear the stop after ${stopAfter}, so new stories start again`;
  // Beside the time picker, the day and time its `stopAt` resolved to; empty while unset.
  const stopAt = status.settings?.["stopAt"];
  stopAtShown.textContent = typeof stopAt === "string" ? stopAtLabel(stopAt, new Date()) : "";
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
  // A number applies on Enter or on leaving its input; the select, the checkbox and the time picker as soon as they change. Leaving an
  // input typed back to its value (no change) ends the edit too, so the poll refreshes it again.
  input.addEventListener("change", () => applySettings(field));
  input.addEventListener("blur", () => typing.delete(field));
}

form.addEventListener("submit", (event) => event.preventDefault());

// Both stop buttons are toggles: pressed (the file's `stories` is 0 for Stop after step, the stories under way for Stop after
// story), a press clears the cap.
for (const button of stopButtons) {
  button.addEventListener("click", () => {
    const pressed = button.getAttribute("aria-pressed") === "true";
    void post("stop", { when: stopWhen(button.dataset["stop"] as StopButton, pressed) });
  });
}

reloadButton.addEventListener("click", () => void post("reload", { on: reloadButton.getAttribute("aria-pressed") !== "true" }));

// ---- Command at reload ----

const commandForm = byId<HTMLFormElement>("command-form");
const commandInput = byId<HTMLInputElement>("reload-command");
const commandWaiting = byId<HTMLDivElement>("command-waiting");
const commandText = byId<HTMLElement>("command-text");
const commandClear = byId<HTMLButtonElement>("command-clear");

/** The **At next reload** part: the waiting command with its **Clear** button, hidden while none waits. */
function renderReloadCommand(waiting: RunnerStatus["reloadCommand"]): void {
  commandWaiting.hidden = waiting === null;
  commandText.textContent = waiting?.command ?? "";
  commandText.title = waiting ? `set ${when(waiting.setAt)}` : "";
}

// Set replaces a waiting command; the input empties once the server has taken it.
commandForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const command = commandInput.value.trim();
  if (command === "") return;
  void post("reload-command", { command }).then((answer) => {
    if (answer.ok) commandInput.value = "";
  });
});

commandClear.addEventListener("click", () => void post("reload-command", { command: null }));

stopAfterMark.addEventListener("click", () => {
  const id = stopAfterMark.dataset["story"];
  if (id) void post("stop-after", stopAfterBody(id, true));
});

startButton.addEventListener("click", () => {
  if (lastStatus?.running) return;
  if (confirm("Start the runner?")) void post("start", {});
});

resumeButton.addEventListener("click", () => {
  if (lastStatus?.running || !lastStatus?.canResume) return;
  const ids = lastStatus.stops.map((stop) => stop.id).join(", ");
  if (confirm(`Resume the runner (stopped: ${ids})?`)) void post("resume", {});
});

// ---- Live log ----

const liveLog = byId<HTMLDetailsElement>("live-log");
const liveBox = byId<HTMLDivElement>("live");

/** The **Live log** part: each slot's open session, its head and then its last turns, newest at the bottom. */
function renderLive(sessions: LiveSession[]): void {
  // A list scrolled up off its bottom stays where it is; one at its bottom follows the newest turn.
  const kept = new Map<string, number | null>();
  for (const list of liveBox.querySelectorAll<HTMLOListElement>("ol[data-story]")) {
    const atBottom = list.scrollTop + list.clientHeight >= list.scrollHeight - 4;
    kept.set(list.dataset["story"]!, atBottom ? null : list.scrollTop);
  }
  liveBox.replaceChildren();
  if (sessions.length === 0) {
    const none = document.createElement("p");
    none.className = "muted";
    none.textContent = "No story in a slot.";
    liveBox.append(none);
    return;
  }
  for (const s of sessions) {
    const head = document.createElement("div");
    head.className = "live-head";
    head.textContent = liveHead(s);
    head.title = s.session ? `session ${s.session}` : "";
    const list = document.createElement("ol");
    list.className = "live-turns";
    list.dataset["story"] = s.id;
    for (const turn of s.turns) {
      const item = document.createElement("li");
      item.className = turn.error ? `${turn.kind} error` : turn.kind;
      item.textContent = turnLine(turn);
      list.append(item);
    }
    liveBox.append(head, list);
    list.scrollTop = kept.get(s.id) ?? list.scrollHeight;
  }
}

async function pollLive(): Promise<void> {
  if (!liveLog.open) return;
  const sessions = await getJson<LiveSession[]>("/api/live");
  if (sessions) renderLive(sessions);
}

liveLog.addEventListener("toggle", () => void pollLive());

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

console.info(`${stamp()} page loaded; polling status every ${STATUS_MS / 1000}s and the backlog every ${BACKLOG_MS / 1000}s`);
every("status", STATUS_MS, pollStatus);
every("live", STATUS_MS, pollLive);
every("backlog", BACKLOG_MS, async () => {
  await Promise.all([pollBacklog(), pollStory()]);
});
