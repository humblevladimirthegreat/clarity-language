/**
 * The runner UI's page: the entry the server bundles with esbuild (`runner/src/runner-ui.ts` serves it
 * as `/page.js`). Framework-free, coded against the server's JSON API only (the routes in its header):
 * it polls `/api/status` every 3 s and `/api/backlog` and `/api/done` every 15 s (and `/api/live` every 3 s while a slot card's
 * **Live log** fold is open), and writes through
 * `POST /api/control/*`, a priority input in the backlog included
 * (a poll waits while one has focus). The story viewer reads `/api/story` when a
 * story is opened and again with each backlog poll. The DOM is built with `textContent`, never
 * `innerHTML` from data, but for a story's Markdown body, which `marked` renders with its raw HTML
 * escaped and its links kept only for http(s). Every write sends JSON; a refusal shows the answer's
 * `message`, in the runner's own words, and a done write shows nothing but its effect.
 *
 * This file wires the page's fixed elements to their events and starts the polls; nothing imports it. Each part is a
 * module of its own: `server.ts` (reads and writes), `status-panel.ts` and `cards.ts` (the **Runner** panel and every
 * story card), `backlog-panel.ts`, `parks.ts`, `story-viewer.ts`, `done-panel.ts` (the **Done** panel under the Story
 * pane), `controls.ts`, `live-log-panel.ts` and `read-only.ts` (the read-only mode's banner and disabled write controls), over
 * `dom.ts`; the `*-view.ts`, `card-row.ts`, `live-stories.ts`, `post-action.ts` and `times.ts` helpers hold no DOM.
 */
import { SETTINGS_FIELDS, type StopButton, stopWhen } from "./settings-form.ts";
import { stopAfterBody } from "./story-marks.ts";
import { byId } from "./dom.ts";
import { setCollapsed, itemNames, pollBacklog } from "./backlog-panel.ts";
import { storyClose, openStory, pollStory } from "./story-viewer.ts";
import { pollDone } from "./done-panel.ts";
import { lastStatus, pollStatus } from "./status-panel.ts";
import { settingsInputs, typing, applySettings, form, stopButtons, reloadButton, pauseAllNowButton, commandForm, commandInput, waitingList, commandClear, stopAfterMark, stopAtWord, startButton, resumeButton } from "./controls.ts";
import { pollLive } from "./live-log-panel.ts";
import { post, stamp } from "./server.ts";

// ---- Backlog ----

byId<HTMLButtonElement>("collapse-all").addEventListener("click", () => setCollapsed(itemNames(), true));
byId<HTMLButtonElement>("expand-all").addEventListener("click", () => setCollapsed(itemNames(), false));

// ---- Story viewer ----

storyClose.addEventListener("click", () => openStory(null));

// ---- Controls ----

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

// **Pause all now** posts the server's `pause-all-now`, which asks the end at once only of a live runner. It confirms
// first, and the answer shows as every write's does.
pauseAllNowButton.addEventListener("click", () => {
  if (confirm("Pause all now? parallel goes to 0, and the steps of the stories in the slots end at once: each gives up its slot idle, its work kept, with no pause mark. Raise parallel to carry them on.")) void post("pause-all-now", {});
});

// ---- Command at reload ----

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

waitingList.addEventListener("click", (event) => {
  const n = event.target instanceof HTMLButtonElement ? event.target.dataset["command"] : undefined;
  if (n !== undefined) void post("reload-command-remove", { n: Number(n) });
});

stopAfterMark.addEventListener("click", () => {
  const id = stopAfterMark.dataset["story"];
  if (id) void post("stop-after", stopAfterBody(id, true));
});

// The orange **stop at** words clear a set `stopAt`; while it is unset they focus the picker, as a label does.
stopAtWord.addEventListener("click", (event) => {
  if (!stopAtWord.parentElement?.classList.contains("set")) return;
  event.preventDefault();
  settingsInputs.stopAt.value = "";
  applySettings("stopAt");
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

// ---- Polling ----

const STATUS_MS = 3000;
const BACKLOG_MS = 15000;

/**
 * Runs `poll` now and `ms` after each run ends. A poll that throws (a render of an answer the page did not expect) is
 * logged with its stack and runs again on time, so one bad answer does not stop that poll for good.
 */
function every(name: string, ms: number, poll: () => Promise<void>): void {
  const tick = async (): Promise<void> => {
    try {
      await poll();
    } catch (error) { // fallback: a page showing a user what it lacks: logged with its stack, and the poll runs again on time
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
  await Promise.all([pollBacklog(), pollStory(), pollDone()]);
});
