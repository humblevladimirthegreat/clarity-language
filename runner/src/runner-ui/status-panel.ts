/**
 * The runner UI page's **Runner** panel: the runner's own rows, the doctor's lines and the cards (`cards.ts`), drawn
 * from each `/api/status` poll, which holds the last status (`lastStatus`) the other parts read.
 */
import type { DoctorLine, StatusBody, StatusSlot } from "../lib/runner-api.ts";
import { machineRunnerText } from "../lib/machine-runner-text.ts";
import { stopText } from "../lib/machine-stops.ts";
import { type StopKeys, stopNotes, stopAtLabel } from "../lib/runner-stops.ts";
import { lastBacklog, renderBacklog } from "./backlog-panel.ts";
import { editingIn } from "./parks.ts";
import { slotCards, cloudCard, sessionBuildCard } from "./cards.ts";
import { cloudHead } from "./cloud-view.ts";
import { renderControls } from "./controls.ts";
import { byId, type Child, el, fields } from "./dom.ts";
import { placeLiveScroll } from "./live-log-panel.ts";
import { liveStories } from "./live-stories.ts";
import { type RunnerStatus, type RunnerSlot, getJson, post, showStatusProblem } from "./server.ts";
import { reloadText, unitsText } from "./stage-view.ts";
import { ADVICE_HEADS, type AdviceRowView, adviceLines } from "./advice-view.ts";
import { elapsed, when } from "./times.ts";
import { applyReadOnly, markWrites, setReadOnly } from "./read-only.ts";

const statusBox = byId<HTMLDivElement>("status");

/** The last status polled, null before the first answer; the cards, the backlog and the controls read it. */
export let lastStatus: RunnerStatus | null = null;

/**
 * The **Runner** panel: the runner's own rows, `usage` first, then `status` (running or not), a `machine` row in orange for each stop of the machine or the runner with a story under way (`load.machineStops`), an `idle` row naming why
 * the runner idles with no story in its slots while it does (`idleReason`), the `load` and `units` rows from the
 * last load sample, an `other runner` row for each other runner on the machine (`otherRunners`), the `parallel`, `measured` (with its table and the line of the samples with no story under way) and `heavy slots` rows of the advice on `parallel` (`adviceRows`), with a `code` row in orange after them while the runner's code is stale, a `backup` row in orange while `origin` lacks events of the backlog's store past the backup's limits, a `reload` row naming who asked for a pending reload and why, the
 * `cloud` rows of the cloud's head (`cloudHead`: its count against `cloudCap`, and in orange why the runner's cloud launches stopped) while `cloudCap` is above 0, a story in the cloud is the runner's launch or the launches stopped, the
 * doctor's lines (`doctorBlock`), the cards (local
 * slots, then each story in the cloud, then each story a session build has claimed, **Session**), then what this run merged. Each stop shows on its story's card. The settings, the `stopAt` note and the `stopAfter` mark show in the
 * controls, not here. A parked story's card lists the park's decisions
 * (`parkPanel`).
 */
export function renderStatus(status: RunnerStatus): void {
  // A poll leaves the panel as it is while an answer is being typed on a card; the box's blur draws it again.
  if (editingIn(statusBox)) return;
  const rows: [string | null, Child | Child[]][] = [
    ["usage", usageEntry(status.usage, status.settings)],
    ["status", status.running ? el("span", "running", "running") : el("span", "stopped", "not running")],
    ...(status.load?.machineStops ?? []).map((stop): [string, Child] => ["machine", el("span", "warn", stopText(stop, when(stop.from), elapsed(stop.from, stop.to === null ? new Date() : new Date(stop.to)) ?? "?"))]),
    ...(status.idleReason === null ? [] : [["idle", status.idleReason] as [string, Child]]),
    ["pid", status.pid === null ? "none" : String(status.pid)],
    ["started", when(status.started)],
    ["load", loadEntry(status.load)],
    ["units", unitsEntry(status.load)],
    ...status.otherRunners.map((r): [string, Child] => ["other runner", machineRunnerText(r, r.started === null ? null : when(r.started))]),
    ...adviceRows(status.load, status.parallel),
  ];
  const guard = status.load?.guard ?? null;
  // From the mark on when **Measure from now** set one, as the advice reads (`recentGuardStops`).
  const guardSince = status.load?.advice.since ?? null;
  if (guard !== null) rows.push(["guard", el("span", "warn", `memory guard: ${guard.stops} ${guard.stops === 1 ? "stop" : "stops"} (${guard.reasons}) ${guardSince === null ? "in the last 24 h" : `since ${when(guardSince)}`}, the last at ${when(guard.last)}`)]);
  if (status.staleCode !== null) rows.push(["code", el("span", "warn", status.staleCode.line)]);
  const lag = status.backupBehind;
  if (lag !== null) rows.push(["backup", el("span", "warn", `origin lacks ${lag.events} ${lag.events === 1 ? "event" : "events"}, the oldest from ${when(lag.oldest)}`)]);
  if (status.reload !== null) rows.push(["reload", el("span", "warn", reloadText(status.reload))]);
  if (status.lockError !== null) rows.push(["lock", el("span", "error", status.lockError)]);
  const cloud = cloudHead(status);
  if (cloud !== null) rows.push(["cloud", cloud.count], ...(cloud.stop === null ? [] : [["cloud", el("span", "warn", cloud.stop)] as [string, Child]]));
  const head = fields(rows);
  const cards = slotCards(status);
  for (const record of status.cloud) cards.append(cloudCard(record));
  for (const view of status.sessionBuilds) cards.append(sessionBuildCard(view));
  const merged = status.merged.length === 0 ? el("span", "muted", "none this run") : status.merged.join(", ");
  statusBox.replaceChildren(head, ...doctorBlock(status.doctor), cards, fields([["merged", merged]]));
  placeLiveScroll();
  applyReadOnly();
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

/** The status words for the settings' `stopAt` or `stopAfter` (`key`), the time in local time (`today 18:00`). */
export function statusStopNotes(status: RunnerStatus, key: keyof StopKeys): string[] {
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
export function clock(iso: string): string {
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

/**
 * The advice on `parallel` from the last day of load samples and heavy runs, or from the mark: the verdict (orange
 * for `lower`, green for `raise`), the window with its "Measure from now" button (and "Last 24h", which clears a mark),
 * under it a table of each number of stories under way (`adviceTable`) and, muted, the samples taken with no story
 * under way (`idleLine`), and the heavy slots' line: how busy they are at
 * the current `parallel`, and the heavy runs' waits at the current `HEAVY_SLOTS` (orange when a heavy run gave up or
 * timed out, or an OOM kill happened). None with no load sample.
 */
function adviceRows(load: RunnerStatus["load"], parallel: number): [string | null, Child[]][] {
  if (load === null) return [];
  const { since, verdict, line, rows, idleLine, heavyLine, failures } = load.advice;
  const tone = verdict === "lower" ? "warn" : verdict === "raise" ? "running" : undefined;
  const window = since === null ? el("span", "muted", "last 24h") : el("span", undefined, `since ${when(since)} (${elapsed(since, new Date()) ?? "?"})`);
  const buttons = [markButton("Measure from now", "Read the advice from now on, leaving the earlier samples out; no log line is removed", true)];
  if (since !== null) buttons.push(markButton("Last 24h", "Clear the mark: read the advice from the last 24 hours again", false));
  return [
    ["parallel", [el("span", tone, line)]],
    ["measured", [window, " ", ...buttons]],
    [null, [adviceTable(rows, parallel)]],
    [null, [el("span", "muted", idleLine)]],
    ["heavy slots", [el("span", failures ? "warn" : undefined, heavyLine)]],
  ];
}

/** The advice's table (`adviceLines`): a line per number of stories under way, the current `parallel` highlighted. */
function adviceTable(rows: readonly AdviceRowView[], parallel: number): HTMLTableElement {
  const head = el("tr", undefined, ...ADVICE_HEADS.map(([text, title]) => {
    const th = el("th", undefined, text);
    th.title = title;
    return th;
  }));
  const body = adviceLines(rows, parallel).map((line) => {
    const tr = el("tr", line.current ? "current" : undefined, ...line.cells.map((cell) => el("td", undefined, cell)));
    if (line.current) tr.title = "The current parallel";
    return tr;
  });
  return el("table", "advice-table", el("thead", undefined, head), el("tbody", undefined, ...body));
}

/** A small button that sets the advice's mark to now (`on`) or clears it. */
function markButton(text: string, title: string, on: boolean): HTMLButtonElement {
  const button = markWrites(el("button", "small", text));
  button.type = "button";
  button.title = title;
  button.addEventListener("click", () => void post("advice-mark", { on }));
  return button;
}

/** The units row: how many unit worktrees have a process running, and their memory, as of the last load sample; muted with none. */
function unitsEntry(load: RunnerStatus["load"]): HTMLElement {
  if (load?.units == null) return el("span", "muted", "not sampled");
  return el("span", undefined, unitsText(load.units));
}

/**
 * The usage row: the newest reading's 7-day and 5-hour windows (`–` for one it lacks), the 7-day points used since
 * 06:00 local time (`today`), then its time, muted. The 7-day figure is orange once it reaches the settings' `ceiling`,
 * the window the ceiling is set in.
 */
function usageEntry(usage: RunnerStatus["usage"], settings: RunnerStatus["settings"]): Child[] {
  if (usage === null) return [el("span", "muted", "no reading")];
  const pct = (n: number | null): string => (n === null ? "–" : `${n}%`);
  const ceiling = typeof settings?.["ceiling"] === "number" ? settings["ceiling"] : null;
  const high = usage.sevenDay !== null && ceiling !== null && usage.sevenDay >= ceiling;
  const seven = el("span", high ? "warn" : undefined, `7d ${pct(usage.sevenDay)}`);
  if (high) seven.title = `At or past the ceiling, ${ceiling}%`;
  const today = el("span", undefined, `today +${usage.today === null ? "–" : usage.today}`);
  today.title = "7-day points used since 06:00 local time";
  return [seven, ` · 5h ${pct(usage.fiveHour)} · `, today, " ", el("span", "muted", `at ${clock(usage.at)}`)];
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
  return { ...api, stories: api.stories.map(slot), idle: api.idle.map(slot), cloud: api.cloud.map(withStory), sessionBuilds: api.sessionBuilds.map(withStory) };
}

/** The settings the backlog's buttons show as pressed: **Stop after**, **Next** and **Focus**, as one key to compare. */
function markKey(status: RunnerStatus | null): string {
  const settings = status?.settings;
  return JSON.stringify([settings?.["stopAfter"] ?? null, settings?.["forceNext"] ?? null, settings?.["focusEpic"] ?? null]);
}

/**
 * Polls `/api/status`, sets the read-only mode it says (`setReadOnly`), draws the panel and the controls, and the backlog again when the stories under way or the
 * stop-after, next or focus mark changed. A failure keeps the last status, and the banner says why: no answer, or the error status.
 */
export async function pollStatus(): Promise<void> {
  const got = await getJson<StatusBody>("/api/status");
  showStatusProblem(got.ok || !got.answered ? null : got.problem);
  if (!got.ok) return;
  const status = statusOf(got.body);
  const runningBefore = runningKey(lastStatus);
  const marksBefore = markKey(lastStatus);
  lastStatus = status;
  setReadOnly(status.readOnly);
  renderStatus(status);
  renderControls(status);
  // The backlog shows the story under way from this status: draw it again when that changes, not only on its own poll.
  // So does the pressed state of its Stop after, Next and Focus buttons, from the settings.
  if ((runningKey(status) !== runningBefore || markKey(status) !== marksBefore) && lastBacklog) renderBacklog(lastBacklog);
}
