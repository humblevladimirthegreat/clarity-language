/**
 * Closed words read by job: an act word (firm-soft.md#firm-or-soft-act, polar-inventory.md#the-six-polar-words), a `/y/`
 * word of `closed.turn`, `closed.stance` or `closed.polar`, an overlay word, a pronoun (`closed.pronoun`) or a discourse
 * or point-back hook, is found by its spelling in the given inventory, and its letters are read as the default inventory
 * spells its job. The grammar rows and the reader's frames name such a word by those default letters (its *code*), so a
 * trade that respells it changes no reading.
 */
import { invariant } from "../assert.js";
import { defaultFormInventory, type FormInventory, formOfJob, jobOfFormIn, membersByJob, perInventory } from "../forms/inventory.js";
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

/** An overlay sense form's code: the default spelling of its job, as its stem (a root or a join series) and its ending. */
export type OverlayCode = { stem: string; ending: Extract<Ending, "l" | "m" | "n" | "r"> };

/** The overlay set of an overlay row's kind (`join_relation` is `overlay.joinRelation`). */
export function overlaySetOf(kind: string): string {
  return `overlay.${kind.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase())}`;
}

/**
 * The code of an overlay row's sense form `senseForm` of kind `kind` in `inventory`: its job's default sense form, split
 * into stem and ending; undefined for a set the inventory does not hold, or a sense form its set does not.
 */
export function overlayWordCode(kind: string, senseForm: string, inventory: FormInventory): OverlayCode | undefined {
  const set = overlaySetOf(kind);
  if (!Object.hasOwn(inventory.sets, set)) return undefined;
  const job = jobOfFormIn(inventory, set, senseForm);
  if (job === undefined) return undefined;
  const form = formOfJob(defaultFormInventory(), set, job);
  const split = /^(.*[aeiou])([lmnr])$/.exec(form);
  invariant(split, () => `an overlay's default sense form is a stem and a one-letter ending: ${set} ${form}`);
  return { stem: split[1]!, ending: split[2] as OverlayCode["ending"] };
}

/** The key of an overlay row in `ClassifyTables.overlays`: its role letter and sense form. */
export function overlayKey(pos: string, senseForm: string): string {
  return `${pos}\0${senseForm}`;
}

/**
 * How `inventory` spells the overlay word on `pos` whose code (its job's default sense form) is `code`, when it spells
 * it otherwise and `overlays`, the overlay rows keyed by `overlayKey`, hold that spelling on `pos`; undefined for a code
 * the inventory spells as it is, as the default inventory spells every code. The realizer writes an overlay word the
 * reader read as its code this way (`spelledOverlayCode`, src/realize/words.ts).
 */
export function overlayCodeSpelling(pos: string, code: string, inventory: FormInventory, overlays: ReadonlyMap<string, unknown>): string | undefined {
  return overlayRespellings(inventory).get(code)?.find((form) => overlays.has(overlayKey(pos, form)));
}

/** Each overlay code that `inventory` spells otherwise, to its spellings, one per set that holds it. */
const overlayRespellings = perInventory((inventory): ReadonlyMap<string, readonly string[]> => {
  const out = new Map<string, string[]>();
  const defaults = defaultFormInventory();
  for (const set of Object.keys(inventory.sets)) {
    if (!set.startsWith("overlay.") || !Object.hasOwn(defaults.sets, set)) continue;
    for (const [job, code] of Object.entries(membersByJob(defaults, set))) {
      const form = formOfJob(inventory, set, job);
      if (form === code) continue;
      const forms = out.get(code) ?? [];
      forms.push(form);
      out.set(code, forms);
    }
  }
  return out;
});

/** A pronoun's code: the root, ending and plural `-x` of its job's default spelling (`uwenx` is `uwe`, `n`, plural). */
export type PronounCode = { root: string; ending: Extract<Ending, "m" | "n">; plural: boolean };

/**
 * The code of a pronoun spelled `form` (a one-root content word less its role letter: root, ending and any plural
 * `-x`) in `inventory`; undefined for a spelling `closed.pronoun` does not hold. A trade may give a job a spelling with
 * or without the plural `-x` (`uwen` → `uwenx`), so the code says whether the word is plural.
 */
export function pronounWordCode(form: string, inventory: FormInventory): PronounCode | undefined {
  const job = jobOfFormIn(inventory, "closed.pronoun", form);
  if (job === undefined) return undefined;
  const code = formOfJob(defaultFormInventory(), "closed.pronoun", job);
  const split = /^(.*[aeiou])([mn])(x?)$/.exec(code);
  invariant(split, () => `a pronoun's default spelling is a root, -m or -n, and an optional -x: ${code}`);
  return { root: split[1]!, ending: split[2] as PronounCode["ending"], plural: split[3] === "x" };
}

/**
 * How `inventory` spells the pronoun whose code (its job's default spelling, root and ending and any `-x`) is `code`,
 * when it spells it otherwise; undefined for a code no pronoun has, or one the inventory spells as it is. The realizer
 * writes a pronoun the reader read as its code this way (`leaf`, src/realize/words.ts).
 */
export function pronounCodeSpelling(code: string, inventory: FormInventory): string | undefined {
  const job = jobOfFormIn(defaultFormInventory(), "closed.pronoun", code);
  const form = job === undefined ? undefined : formOfJob(inventory, "closed.pronoun", job);
  return form === code ? undefined : form;
}

/**
 * The sets a hook's spelling can be a member of: the discourse hooks, the point-back hooks, the extra-noun grid (whose
 * named and stacked hooks no closed set holds) and the range hooks on `-r` (`oer`, `uar`, `uor`). Every other hook set
 * names these sets' members.
 */
export const HOOK_CODE_SETS = ["closed.discourseHook", "closed.pointBackHook", "parser.HOOK_EXTRA_NOUN", "parser.RANGE_MEMBER_CONSTRUCTIONS"] as const;

/**
 * The code of a hook spelled `form` in `inventory` (a hook word, or a hooked join's hook in its free form): its job's
 * default spelling, for a spelling `HOOK_CODE_SETS` hold; any other hook spelling is its own code.
 */
export function hookWordCode(form: string, inventory: FormInventory): string {
  for (const set of HOOK_CODE_SETS) {
    const job = jobOfFormIn(inventory, set, form);
    if (job !== undefined) return formOfJob(defaultFormInventory(), set, job);
  }
  return form;
}

/**
 * How `inventory` spells the hook whose code is `code` (a hook word, or a hooked join's hook in its free form): the
 * spelling of its job, for a code `HOOK_CODE_SETS` hold; any other code as it is. The realizer writes a hook the reader
 * read as its code this way.
 */
export function hookCodeSpelling(code: string, inventory: FormInventory): string {
  for (const set of HOOK_CODE_SETS) {
    const job = jobOfFormIn(defaultFormInventory(), set, code);
    if (job !== undefined) return formOfJob(inventory, set, job);
  }
  return code;
}

/**
 * The spellings in `inventory` of every hook a hooked join can be written with: each member of `HOOK_CODE_SETS` whose
 * code or spelling ends in **-l**, **-m** or **-r** (`HookedJoinHook`, word.peggy), in the sets' order.
 */
export function hookedJoinHookSpellings(inventory: FormInventory): string[] {
  const out = new Set<string>();
  for (const set of HOOK_CODE_SETS) {
    for (const [job, spelling] of Object.entries(membersByJob(inventory, set))) {
      if (/[lmr]$/.test(formOfJob(defaultFormInventory(), set, job)) || /[lmr]$/.test(spelling)) out.add(spelling);
    }
  }
  return [...out];
}

/**
 * The code of a bare restrictor spelled `form` (its series and ending) in `inventory`: the default spelling of its
 * `parser.TIME_JOINS` job (restrictors.md#restrictors), or `form` itself for a restrictor the set does not hold.
 */
export function timeJoinCode(form: string, inventory: FormInventory): string {
  const job = jobOfFormIn(inventory, "parser.TIME_JOINS", form);
  return job === undefined ? form : formOfJob(defaultFormInventory(), "parser.TIME_JOINS", job);
}

/** How `inventory` spells the bare restrictor whose code is `code` (`timeJoinCode`); any other code as it is. */
export function timeJoinCodeSpelling(code: string, inventory: FormInventory): string {
  const job = jobOfFormIn(defaultFormInventory(), "parser.TIME_JOINS", code);
  return job === undefined ? code : formOfJob(inventory, "parser.TIME_JOINS", job);
}

/**
 * How `inventory` spells the join series whose code is `code` (the default spelling of its `parser.JOIN_SERIES` job,
 * as the word parser gives a series, joins.md#join-type-vowel-series); any other code as it is. Every series set names
 * the join series' members, so their spellings move with them.
 */
export function seriesCodeSpelling(code: string, inventory: FormInventory): string {
  const job = jobOfFormIn(defaultFormInventory(), "parser.JOIN_SERIES", code);
  return job === undefined ? code : formOfJob(inventory, "parser.JOIN_SERIES", job);
}

/**
 * How `inventory` spells the word ending whose code is `code` (the default spelling of its
 * `parser.WORD_ENDING_CONSTRUCTIONS` job, as the word parser gives an ending, word-endings.md#concrete-l); any other
 * code as it is.
 */
export function endingCodeSpelling(code: string, inventory: FormInventory): string {
  const job = jobOfFormIn(defaultFormInventory(), "parser.WORD_ENDING_CONSTRUCTIONS", code);
  return job === undefined ? code : formOfJob(inventory, "parser.WORD_ENDING_CONSTRUCTIONS", job);
}

/**
 * A pronoun's (`closed.pronoun`) or an overlay sense form's spelling in `inventory` as a word writes it: the set holds
 * its word's ending as the code the word parser gives (`uwen` *speaker*, ending `n`; `ubom` *PATTERN*, ending `m`), so
 * the ending, and the plural `-x` after it, are written as the inventory spells that ending (`endingCodeSpelling`).
 */
export function endingWrittenForm(form: string, inventory: FormInventory): string {
  const split = /^(.*[aeiou])([lmnr])(x?)$/.exec(form);
  invariant(split, () => `a pronoun or overlay sense form is a stem, a one-letter ending and an optional -x: ${form}`);
  return split[1]! + endingCodeSpelling(split[2]!, inventory) + split[3]!;
}

/**
 * How `inventory` spells a join word's series and ending, after its role letter `pos`, from their codes: a bare
 * restrictor on `/h/` that `parser.TIME_JOINS` holds by its own spelling (`timeJoinCodeSpelling`), any other by its
 * series and its ending (`seriesCodeSpelling`, `endingCodeSpelling`).
 */
export function joinCodeSpelling(pos: string, series: string, ending: string, inventory: FormInventory): string {
  if (pos === "h" && jobOfFormIn(defaultFormInventory(), "parser.TIME_JOINS", series + ending) !== undefined) return timeJoinCodeSpelling(series + ending, inventory);
  return seriesCodeSpelling(series, inventory) + endingCodeSpelling(ending, inventory);
}

/** The inventory a code is read against: the default one, which spells every job as its code. */
export function codeInventory(): FormInventory {
  return defaultFormInventory();
}

/** Each spelling-keyed hook table, keyed by code, per inventory (`hookCodeKeyed`). */
const codeKeyedTables = perInventory(() => new WeakMap<object, Readonly<Record<string, string>>>());

/**
 * A table keyed by hook spelling in `inventory` (`extraNoun`, `hookInClause`), keyed by each spelling's code instead
 * (`hookWordCode`): the realizer reads a hook the reader gave as its code here, so a table a trade respells, and one an
 * inventory moves itself, both read as the inventory says.
 */
export function hookCodeKeyed(table: Readonly<Record<string, string>>, inventory: FormInventory): Readonly<Record<string, string>> {
  const tables = codeKeyedTables(inventory);
  let keyed = tables.get(table);
  if (!keyed) tables.set(table, (keyed = Object.fromEntries(Object.entries(table).map(([form, label]) => [hookWordCode(form, inventory), label]))));
  return keyed;
}
