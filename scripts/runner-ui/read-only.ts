/**
 * The runner UI page's read-only mode, as the last `/api/status` gives it (`readOnly`, set by `runner-ui --read-only`):
 * its banner shows, and every control whose action writes is disabled. Each such control carries the `data-writes` mark
 * (`markWrites` for a drawn one, the attribute itself in `index.html`); `applyReadOnly` disables every marked control on
 * the page after each draw, keeping its own `disabled` state in `data-locked`, which a status that turns `readOnly` false
 * puts back. Controls that only read (opening a story, folds, filters) carry no mark and keep working; `post` refuses a
 * write at once while the mode holds (`server.ts`).
 */
import { byId } from "./dom.ts";

/** The mark of a control whose action writes. */
const WRITES = "data-writes";

/** The mark of a write control the mode disabled, holding its own `disabled` state, `"true"` or `"false"`. */
const LOCKED = "data-locked";

const banner = byId<HTMLDivElement>("read-only-banner");

let readOnly = false;

/** Whether the last status said the server runs read-only. */
export function isReadOnly(): boolean {
  return readOnly;
}

/** Marks `control` as one whose action writes, so the read-only mode disables it; returns it. */
export function markWrites<T extends HTMLElement>(control: T): T {
  control.setAttribute(WRITES, "");
  return control;
}

/** The write controls on the page: buttons, inputs and selects carrying the mark. */
function writeControls(selector: string): (HTMLButtonElement | HTMLInputElement | HTMLSelectElement)[] {
  return [...document.querySelectorAll<HTMLButtonElement | HTMLInputElement | HTMLSelectElement>(selector)];
}

/**
 * Disables every write control on the page while the mode holds, keeping each one's own state; a control a draw
 * enabled again in place is disabled again. Nothing while the mode does not hold. Each draw of write controls calls it.
 */
export function applyReadOnly(): void {
  if (!readOnly) return;
  for (const control of writeControls(`[${WRITES}]`)) {
    if (!control.hasAttribute(LOCKED) || !control.disabled) control.setAttribute(LOCKED, String(control.disabled));
    control.disabled = true;
  }
}

/** Sets the mode from a status's `readOnly`: shows or hides the banner, and disables the write controls or gives back their own state. */
export function setReadOnly(on: boolean): void {
  readOnly = on;
  banner.hidden = !on;
  if (on) return applyReadOnly();
  for (const control of writeControls(`[${LOCKED}]`)) {
    control.disabled = control.getAttribute(LOCKED) === "true";
    control.removeAttribute(LOCKED);
  }
}
