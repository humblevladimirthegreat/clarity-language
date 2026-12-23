// What a `/b/` right after a `/th/` or `/h/` word is (`HOSTED_KINDS`), and which kinds each job of a word's `hosted` takes
// (`JOB_KINDS`). The row `hostedJob` (knowing/core.ts) refuses a kind no job of the word takes (`enforceHosted`,
// src/parse/enforce-rows.ts), and its message names the kind and the jobs in this file's English.
import type { HostedJob, Slot } from "./types.js";

/** A kind of `/b/`: the slot that picks out the word, or, with `amountOn`, a word that slot picks out with such a number after it. */
export type HostedKindEntry = { slot: Slot; amountOn?: Slot; english: string };

/** The time units of an offset (measures-and-percent.md#stock-units): second, minute, hour, day, week, month, year. */
const TIME_UNITS: Slot = { roles: ["extraNoun"], endings: ["abstract"], roots: ["azero", "umuro", "ugoru", "azuro", "ogoro", "amalo", "ovuva"] };

/** The kinds of `/b/`, the first whose slot picks out the word: the two that say when, then the things. */
export const HOSTED_KINDS = {
  offset: { slot: { family: ["number"], body: { markers: ["ra", "ru"] } }, amountOn: TIME_UNITS, english: "an offset from now" },
  date: { slot: { family: ["number"], body: { markers: ["roe"] } }, english: "a date" },
  label: { slot: { family: ["number"], body: { markers: ["re"] } }, english: "a number label" },
  number: { slot: { family: ["number"] }, english: "a number" },
  count: { slot: { family: ["number"], body: { markers: ["ra", "ru"] } }, amountOn: { roles: ["extraNoun"] }, english: "a counted noun" },
  name: { slot: { endings: ["named"] }, english: "a name" },
  noun: { slot: {}, english: "a noun" },
} as const satisfies Record<string, HostedKindEntry>;
export type HostedKind = keyof typeof HOSTED_KINDS;

/** The kinds that name a thing: what every job but a time takes. */
const THINGS: readonly HostedKind[] = ["label", "number", "count", "name", "noun"];

/** Each job of a `/b/` (`HOSTED_JOBS`): the kinds it takes, and what the message calls it. */
export const JOB_KINDS: Readonly<Record<HostedJob, { kinds: readonly HostedKind[]; english: string }>> = {
  source: { kinds: THINGS, english: "a source" },
  offset: { kinds: ["offset"], english: "an offset from now" },
  laterOffset: { kinds: ["offset"], english: "a later offset from now" },
  date: { kinds: ["date"], english: "a date" },
  stake: { kinds: THINGS, english: "whose stake it is" },
  sayer: { kinds: THINGS, english: "who says it" },
  causer: { kinds: THINGS, english: "what causes it" },
  partner: { kinds: THINGS, english: "the thing or clause it relates to" },
  // A price may be a measure of time (`heham blugorum gradol`), spelled as an offset is.
  price: { kinds: ["offset", ...THINGS], english: "a price" },
  person: { kinds: THINGS, english: "the person it is done for" },
  model: { kinds: THINGS, english: "the thing it is like" },
  snapshot: { kinds: THINGS, english: "a snapshot" },
  landmark: { kinds: THINGS, english: "a landmark" },
};
