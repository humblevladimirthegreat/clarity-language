/**
 * The number markers by job (number-markers.md#writing-preferred-shorthand): a written marker is a symbol, and its
 * spoken form is its job's member of `form.numberMarker` in the inventory the text is read with. A parsed stem holds
 * the written symbol whichever writing the word used, so the symbol is the marker's code: the engines read it, and
 * every spelling of a spoken marker goes through `spokenOfWritten` (code-table.ts says why no row holds them).
 */
import { invariant } from "../assert.js";
import { formOfJob, jobOfFormIn, type FormInventory } from "../forms/inventory.js";
import type { NUMBER_MARKER_FORMS } from "../grammar/forms/number-marker.js";
import { asSpelling } from "../forms/spelling.js";

/** A number marker's job: a member's job in `form.numberMarker`. */
export type NumberMarkerJob = (typeof NUMBER_MARKER_FORMS.members)[number]["job"];

/** Each written marker's job; `_#` writes a calendar date, a label with the calendar ordinal. */
const WRITTEN_MARKER_JOB: Readonly<Record<string, NumberMarkerJob>> = {
  "+": "plus",
  "-": "minus",
  "#": "rank",
  "#-": "rankFromEnd",
  _: "label",
  "_#": "labelRank",
  "_-": "negativeLabel",
  "+-": "errorBound",
};

/** A written marker's job (`#-` is `rankFromEnd`); undefined for a spoken marker or none. */
export function writtenMarkerJob(marker: string): NumberMarkerJob | undefined {
  return Object.hasOwn(WRITTEN_MARKER_JOB, marker) ? WRITTEN_MARKER_JOB[marker] : undefined;
}

/** A marker's job, written or spoken (`#-` and `ruo` are both `rankFromEnd`); undefined for no marker. */
export function markerJob(marker: string, inventory: FormInventory): NumberMarkerJob | undefined {
  return WRITTEN_MARKER_JOB[marker] ?? (jobOfFormIn(inventory, "form.numberMarker", asSpelling(marker)) as NumberMarkerJob | undefined);
}

/** A job's spoken marker (`rankFromEnd` → `ruo`). */
export function spokenMarker(job: NumberMarkerJob, inventory: FormInventory): string {
  return formOfJob(inventory, "form.numberMarker", job);
}

/** A written marker's spoken form (`#-` → `ruo`); throws on a symbol that is no written marker. */
export function spokenOfWritten(written: string, inventory: FormInventory): string {
  const job = WRITTEN_MARKER_JOB[written];
  invariant(job, `no number marker is written "${written}"`);
  return spokenMarker(job, inventory);
}
