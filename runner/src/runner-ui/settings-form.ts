/**
 * The runner UI page's settings form, with no DOM: the body a change sends and the values a status poll puts back in
 * the inputs. A change sends only the field the user changed, so a key the runner moved meanwhile (a merge counts
 * `stories` down) is never written back stale; the server keeps every key the body leaves out. A poll refreshes every
 * input the user is not editing, and an edit stops counting as one once its answer comes back, so a refused edit is
 * put back to the server's value on the next poll while its refusal stays shown. `controls.ts` reads and writes the
 * inputs; the tests import this module directly.
 */

import { nextTimeOfDay } from "../lib/runner-stops.ts";

/** The form's fields, each the settings key it writes. */
export const SETTINGS_FIELDS = ["ceiling", "stories", "parallel", "prioritize", "skipRetro", "transport", "modelOverrides", "haltOnPark", "autoReload", "stopAt", "phaseCap", "contextThreshold", "cloudCap"] as const;
export type SettingsField = (typeof SETTINGS_FIELDS)[number];

/** What an input holds: its text (a number input or a select) and whether it is checked (the checkbox). */
export type InputState = { value: string; checked: boolean };

/** An input's text as a key: empty is null (no cap, or the default); any other text goes to the server's parser as a number. */
function numberOrNull(text: string): number | null {
  const trimmed = text.trim();
  return trimmed === "" ? null : Number(trimmed);
}

/**
 * The body that writes `field` as its input holds it, and no other key. The time picker's `HH:MM` is written as the
 * next moment that time of day comes round after `now`, in the browser's local time, as an ISO timestamp; an emptied
 * picker clears `stopAt`, and a text that is no time goes to the server's parser as given, which names it.
 */
export function settingsBody(field: SettingsField, input: InputState, now = new Date()): Record<string, number | boolean | string | null> {
  switch (field) {
    case "ceiling":
    case "stories":
    case "phaseCap":
    case "contextThreshold":
      return { [field]: numberOrNull(input.value) };
    case "parallel":
      return { parallel: Number(input.value) };
    case "cloudCap":
      // An emptied input clears it, which reads as 0; any other text goes to the server's parser as a number.
      return { cloudCap: numberOrNull(input.value) };
    case "prioritize":
      // The select's empty option is plain priority order; any other value goes to the server's parser as given.
      return { prioritize: input.value === "" ? null : input.value };
    case "skipRetro":
      return { skipRetro: input.checked };
    case "transport":
      // The select's options are `process` and `session`; any other value goes to the server's parser as given.
      return { transport: input.value };
    case "modelOverrides":
      // The field's `FROM=TO` pairs as typed; the server parses each, refuses a bad one, and reads an empty field as none.
      return { modelOverrides: input.value.trim() === "" ? null : input.value };
    case "haltOnPark":
    case "autoReload":
      return { [field]: input.checked };
    case "stopAt": {
      const text = input.value.trim();
      return { stopAt: text === "" ? null : (nextTimeOfDay(text, now)?.toISOString() ?? text) };
    }
    default: {
      const never: never = field;
      throw new Error(`unknown settings field ${String(never)}`);
    }
  }
}

/** A number key as its input shows it: a number as its text, anything else (null, unset) as empty. */
function runKeyText(value: unknown): string {
  return typeof value === "number" ? String(value) : "";
}

/**
 * A `modelOverrides` key as its field shows it: its `FROM=TO` pairs in order, separated by spaces, as the settings
 * module's `modelOverridesText` words them (the page cannot import that module, which reads files); empty for none.
 */
function overridesText(value: unknown): string {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return "";
  return Object.entries(value)
    .map(([from, to]) => `${from}=${String(to)}`)
    .join(" ");
}

const two = (n: number): string => String(n).padStart(2, "0");

/** A `stopAt` key as the time picker shows it: its local `HH:MM` while it is set and has not passed by `now`, else empty. */
function stopAtText(value: unknown, now: Date): string {
  if (typeof value !== "string") return "";
  const at = new Date(value);
  if (Number.isNaN(at.getTime()) || at.getTime() <= now.getTime()) return "";
  return `${two(at.getHours())}:${two(at.getMinutes())}`;
}

/** What `field`'s input shows for the server's `settings` (null when the file is missing or refused). */
function shown(field: SettingsField, settings: Record<string, unknown> | null, now: Date): InputState {
  switch (field) {
    case "ceiling":
    case "stories":
    case "phaseCap":
    case "contextThreshold":
      return { value: runKeyText(settings?.[field]), checked: false };
    case "parallel":
      return { value: String(settings?.["parallel"] ?? 1), checked: false };
    case "cloudCap":
      // Null or missing reads as 0, which launches nothing into the cloud.
      return { value: String(typeof settings?.["cloudCap"] === "number" ? settings["cloudCap"] : 0), checked: false };
    case "prioritize":
      return { value: typeof settings?.["prioritize"] === "string" ? settings["prioritize"] : "", checked: false };
    case "skipRetro":
      return { value: "", checked: settings?.["skipRetro"] === true };
    case "transport":
      // Unset is the default, `session`: the settings module's `DEFAULT_TRANSPORT`, which the page cannot import, since that module reads files.
      return { value: typeof settings?.["transport"] === "string" ? settings["transport"] : "session", checked: false };
    case "modelOverrides":
      return { value: overridesText(settings?.["modelOverrides"]), checked: false };
    case "haltOnPark":
    case "autoReload":
      return { value: "", checked: settings?.[field] === true };
    case "stopAt":
      return { value: stopAtText(settings?.["stopAt"], now), checked: false };
    default: {
      const never: never = field;
      throw new Error(`unknown settings field ${String(never)}`);
    }
  }
}

/**
 * The inputs a status poll refreshes, each with what it shows for the server's `settings`: every field but those in
 * `editing` (typed into and not yet applied, or applied with no answer yet). The time picker shows a `stopAt` that has
 * not passed by `now`, and is empty once it has.
 */
export function refreshedInputs(settings: Record<string, unknown> | null, editing: ReadonlySet<SettingsField>, now = new Date()): Map<SettingsField, InputState> {
  return new Map(SETTINGS_FIELDS.filter((field) => !editing.has(field)).map((field) => [field, shown(field, settings, now)]));
}

/** The two stop buttons, each by its `data-stop`: the `when` it posts to `/api/control/stop`. */
export type StopButton = "now" | "after-story";

/**
 * Whether a stop button shows as pressed, while a running runner's settings hold the `stories` it stands for, whatever
 * set it (a stop, the UI, a hand edit, the runner's own countdown): **Stop after step** at 0, **Stop after story** at
 * `underWay`, the stories under way (the lock's, as `--stop after-story` counts them), when that is at least 1; with
 * none under way, a 0 is **Stop after step**'s alone.
 */
export function stopPressed(button: StopButton, running: boolean, settings: Record<string, unknown> | null, underWay: number): boolean {
  if (!running) return false;
  return button === "now" ? settings?.["stories"] === 0 : underWay > 0 && settings?.["stories"] === underWay;
}

/** The `when` a press of a stop button posts: `clear` (no `stories` cap) for a pressed button, else the button's own. */
export function stopWhen(button: StopButton, pressed: boolean): "now" | "after-story" | "clear" {
  return pressed ? "clear" : button;
}
