/**
 * The runner UI page's settings form, with no DOM: the body a change sends and the values a status poll puts back in
 * the inputs. A change sends only the field the user changed, so a key the runner moved meanwhile (a merge counts
 * `stories` down) is never written back stale; the server keeps every key the body leaves out. A poll refreshes every
 * input the user is not editing, and an edit stops counting as one once its answer comes back, so a refused edit is
 * put back to the server's value on the next poll while its refusal stays shown. `page.ts` reads and writes the
 * inputs; the tests import this module directly.
 */

/** The form's fields, each the settings key it writes. */
export const SETTINGS_FIELDS = ["ceiling", "stories", "parallel", "skipRetro", "retroMinUsd"] as const;
export type SettingsField = (typeof SETTINGS_FIELDS)[number];

/** What an input holds: its text (a number input or the select) and whether it is checked (the checkbox). */
export type InputState = { value: string; checked: boolean };

/** An input's text as a key: empty is null (no cap, or the default); any other text goes to the server's parser as a number. */
function numberOrNull(text: string): number | null {
  const trimmed = text.trim();
  return trimmed === "" ? null : Number(trimmed);
}

/** The body that writes `field` as its input holds it, and no other key. */
export function settingsBody(field: SettingsField, input: InputState): Record<string, number | boolean | null> {
  switch (field) {
    case "ceiling":
    case "stories":
    case "retroMinUsd":
      return { [field]: numberOrNull(input.value) };
    case "parallel":
      return { parallel: Number(input.value) };
    case "skipRetro":
      return { skipRetro: input.checked };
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

/** What `field`'s input shows for the server's `settings` (null when the file is missing or refused). */
function shown(field: SettingsField, settings: Record<string, unknown> | null): InputState {
  switch (field) {
    case "ceiling":
    case "stories":
    case "retroMinUsd":
      return { value: runKeyText(settings?.[field]), checked: false };
    case "parallel":
      return { value: String(settings?.parallel ?? 1), checked: false };
    case "skipRetro":
      return { value: "", checked: settings?.skipRetro === true };
    default: {
      const never: never = field;
      throw new Error(`unknown settings field ${String(never)}`);
    }
  }
}

/**
 * The inputs a status poll refreshes, each with what it shows for the server's `settings`: every field but those in
 * `editing` (typed into and not yet applied, or applied with no answer yet).
 */
export function refreshedInputs(settings: Record<string, unknown> | null, editing: ReadonlySet<SettingsField>): Map<SettingsField, InputState> {
  return new Map(SETTINGS_FIELDS.filter((field) => !editing.has(field)).map((field) => [field, shown(field, settings)]));
}

/** The two stop buttons, each by its `data-stop`: the `when` it posts to `/api/control/stop`. */
export type StopButton = "now" | "after-story";

/**
 * Whether a stop button shows as pressed, while a running runner's settings hold the `stories` it stands for, whatever
 * set it (a stop, the UI, a hand edit, the runner's own countdown): **Stop now** at 0, **Stop after story** at
 * `underWay`, the stories under way (the lock's, as `--stop after-story` counts them), when that is at least 1; with
 * none under way, a 0 is **Stop now**'s alone.
 */
export function stopPressed(button: StopButton, running: boolean, settings: Record<string, unknown> | null, underWay: number): boolean {
  if (!running) return false;
  return button === "now" ? settings?.stories === 0 : underWay > 0 && settings?.stories === underWay;
}

/** The `when` a press of a stop button posts: `clear` (no `stories` cap) for a pressed button, else the button's own. */
export function stopWhen(button: StopButton, pressed: boolean): "now" | "after-story" | "clear" {
  return pressed ? "clear" : button;
}
