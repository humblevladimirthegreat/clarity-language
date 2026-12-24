/**
 * The runner UI page's controls: the settings inputs (the standing keys a run seldom changes folded
 * under **Show more**, **auto-reload** beside **Reload**), the stop, reload and stop-after buttons, **Pause all now**, Start and Resume, and the **At next
 * reload** commands, refreshed from each status poll; `page.ts` wires their events.
 */
import { statusStopNotes } from "./status-panel.ts";
import { byId, press } from "./dom.ts";
import { applyReadOnly, markWrites } from "./read-only.ts";
import { type RunnerStatus, post } from "./server.ts";
import { type SettingsField, stopPressed, type StopButton, refreshedInputs, settingsBody } from "./settings-form.ts";
import { when } from "./times.ts";

/** The settings form, its inputs, and the control buttons, by their ids in `index.html`. */
export const form = byId<HTMLFormElement>("settings-form");
const ceilingInput = byId<HTMLInputElement>("ceiling");
const storiesInput = byId<HTMLInputElement>("stories");
const parallelSelect = byId<HTMLSelectElement>("parallel");
const cloudCapInput = byId<HTMLInputElement>("cloud-cap");
const prioritizeSelect = byId<HTMLSelectElement>("prioritize");
const skipRetroInput = byId<HTMLInputElement>("skip-retro");
const transportSelect = byId<HTMLSelectElement>("transport");
const modelOverridesInput = byId<HTMLInputElement>("model-overrides");
const haltOnParkInput = byId<HTMLInputElement>("halt-on-park");
const autoReloadInput = byId<HTMLInputElement>("auto-reload");
const stopAtInput = byId<HTMLInputElement>("stop-at");
const phaseCapInput = byId<HTMLInputElement>("phase-cap");
const contextThresholdInput = byId<HTMLInputElement>("context-threshold");
export const startButton = byId<HTMLButtonElement>("start");
export const resumeButton = byId<HTMLButtonElement>("resume");
export const reloadButton = byId<HTMLButtonElement>("reload");
export const stopButtons = [...document.querySelectorAll<HTMLButtonElement>("button[data-stop]")];
export const stopAfterMark = byId<HTMLButtonElement>("stop-after-mark");
/** **Pause all now**: `parallel` 0, as `run-queue --parallel 0 --now` sets it (`page.ts` wires its press). */
export const pauseAllNowButton = byId<HTMLButtonElement>("pause-all-now");
/** The time picker's label, orange while `stopAt` is set, titled with its note as `stopNotes` words it (`stopping at today 18:00`). */
const stopAtLabel = byId<HTMLLabelElement>("stop-at-label");
/** The label's **stop at** words: a press while `stopAt` is set clears it (`page.ts`). */
export const stopAtWord = byId<HTMLSpanElement>("stop-at-word");
const STOP_AT_TITLE = stopAtLabel.title;

/** Each settings field's input, by its key in the settings. */
export const settingsInputs: Record<SettingsField, HTMLInputElement | HTMLSelectElement> = {
  ceiling: ceilingInput,
  stories: storiesInput,
  parallel: parallelSelect,
  prioritize: prioritizeSelect,
  skipRetro: skipRetroInput,
  transport: transportSelect,
  modelOverrides: modelOverridesInput,
  haltOnPark: haltOnParkInput,
  autoReload: autoReloadInput,
  stopAt: stopAtInput,
  phaseCap: phaseCapInput,
  contextThreshold: contextThresholdInput,
  cloudCap: cloudCapInput,
};

/**
 * The fields typed into and not yet applied (until the input is left), and below, the fields applied with no answer
 * yet: the poll leaves both as the user left them, and refreshes every other input.
 */
export const typing = new Set<SettingsField>();

const pending = new Set<SettingsField>();

/** The controls as the status gives them: each settings input not being edited, the stop and reload buttons' pressed state, Start and Resume, the `stopAt` label (orange while set), the `stopAfter` note, and the **At next reload** part. */
export function renderControls(status: RunnerStatus): void {
  renderReloadCommand(status.reloadCommand);
  renderWaitingCommands(status.waitingCommands);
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
  const [atNote] = statusStopNotes(status, "stopAt");
  stopAtLabel.classList.toggle("set", atNote !== undefined);
  stopAtLabel.title = atNote === undefined ? STOP_AT_TITLE : `${atNote}; press "stop at" to clear it`;
  for (const [field, state] of refreshedInputs(status.settings, new Set([...typing, ...pending]))) {
    const input = settingsInputs[field];
    if (input instanceof HTMLInputElement && input.type === "checkbox") input.checked = state.checked;
    else input.value = state.value;
  }
}

/** A number input's value: null when empty, else its number. */
export function numberOrNull(input: HTMLInputElement): number | null {
  const text = input.value.trim();
  return text === "" ? null : Number(text);
}

/**
 * Writes the one field the user changed, as its input holds it, at once; the server keeps every other key. Once the
 * answer comes back the field is no longer being edited: the next poll shows the server's value, which after a
 * refusal puts the input back, while the refusal's message stays shown.
 */
export function applySettings(field: SettingsField): void {
  const input = settingsInputs[field];
  const checked = input instanceof HTMLInputElement && input.checked;
  typing.delete(field);
  pending.add(field);
  void post("settings", settingsBody(field, { value: input.value, checked })).finally(() => pending.delete(field));
}

/** The **At next reload** part's form, input, waiting line and **Clear** button. */
export const commandForm = byId<HTMLFormElement>("command-form");
export const commandInput = byId<HTMLInputElement>("reload-command");
const commandWaiting = byId<HTMLDivElement>("command-waiting");
const commandText = byId<HTMLElement>("command-text");
export const commandClear = byId<HTMLButtonElement>("command-clear");

/** The commands set from the command line that wait for a reload; `page.ts` wires their **Take back** buttons. */
export const waitingList = byId<HTMLUListElement>("waiting-commands");

/** Who set a waiting command, when it runs and why, in the page's words. */
export function waitingNote(c: RunnerStatus["waitingCommands"][number]): string {
  return `${c.after === null ? "next reload" : `first reload after ${c.after} merges`}, set by ${c.session === null ? "the user" : `session ${c.session}`}: ${c.reason}`;
}

/** The commands waiting for a reload, each with its number, writer, story and reason, and a button that takes it back. */
function renderWaitingCommands(waiting: RunnerStatus["waitingCommands"]): void {
  waitingList.hidden = waiting.length === 0;
  waitingList.replaceChildren(
    ...waiting.map((c) => {
      const row = document.createElement("li");
      const text = document.createElement("code");
      text.textContent = c.command;
      const note = document.createElement("div");
      note.className = "muted";
      note.textContent = `${c.n}. ${waitingNote(c)}`;
      note.title = `set ${when(c.setAt)}`;
      const back = markWrites(document.createElement("button"));
      back.type = "button";
      back.className = "small";
      back.textContent = "Take back";
      back.title = "Take the command back before it runs";
      back.dataset["command"] = String(c.n);
      row.append(note, text, back);
      return row;
    }),
  );
  applyReadOnly();
}

/** The **At next reload** part: the waiting command with its **Clear** button, hidden while none waits. */
function renderReloadCommand(waiting: RunnerStatus["reloadCommand"]): void {
  commandWaiting.hidden = waiting === null;
  commandText.textContent = waiting?.command ?? "";
  commandText.title = waiting ? `set ${when(waiting.setAt)}` : "";
}
