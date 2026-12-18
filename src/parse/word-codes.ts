/**
 * Act words read by job (firm-soft.md#firm-or-soft-act, polar-inventory.md#the-six-polar-words): a `/y/` word of
 * `closed.turn`, `closed.stance` or `closed.polar` is found by its spelling in the given inventory, and its letters are
 * read as the default inventory spells its job. The grammar rows and the reader's frames name an act by those default
 * letters (its *code*: a series of vowels and an ending), so a trade that respells an act word changes no reading.
 */
import { invariant } from "../assert.js";
import { defaultFormInventory, type FormInventory, formOfJob, jobOfFormIn } from "../forms/inventory.js";
import type { Ending } from "./types.js";

/** The sets an act word's spelling can be a member of: act words, stance words and polar words. */
export const ACT_WORD_SETS = ["closed.turn", "closed.stance", "closed.polar"] as const;

/** An act word's set and job. */
export type ActWordJob = { set: (typeof ACT_WORD_SETS)[number]; job: string };

/** An act word's code: its vowels and its ending as the default inventory spells its job (`yem` is `e`, `m`). */
export type ActWordCode = { series: string; ending: Extract<Ending, "l" | "m" | "r"> };

/** The set and job of an act word's spelling in `inventory`; undefined for a spelling none of the three sets holds. */
export function actWordJob(form: string, inventory: FormInventory): ActWordJob | undefined {
  for (const set of ACT_WORD_SETS) {
    const job = jobOfFormIn(inventory, set, form);
    if (job !== undefined) return { set, job };
  }
  return undefined;
}

/** A default spelling, `y`, its vowels and a one-letter ending, as a code. */
function codeOf(form: string): ActWordCode {
  const ending = form.slice(-1);
  invariant(ending === "l" || ending === "m" || ending === "r", () => `an act word's default spelling ends in -l, -m or -r: ${form}`);
  return { series: form.slice(1, -1), ending };
}

/** The code of an act word spelled `form` in `inventory`; undefined for a spelling none of the three sets holds. */
export function actWordCode(form: string, inventory: FormInventory): ActWordCode | undefined {
  const found = actWordJob(form, inventory);
  return found && codeOf(formOfJob(defaultFormInventory(), found.set, found.job));
}

/** The set and job an act word's code names; undefined for a code no act word has. */
export function actCodeJob(series: string, ending: string): ActWordJob | undefined {
  return actWordJob(`y${series}${ending}`, defaultFormInventory());
}

/** How `inventory` spells the act word whose code is `series` and `ending`; undefined for a code no act word has. */
export function actCodeForm(series: string, ending: string, inventory: FormInventory): string | undefined {
  const found = actCodeJob(series, ending);
  return found && formOfJob(inventory, found.set, found.job);
}
