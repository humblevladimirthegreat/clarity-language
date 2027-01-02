// What a `/b/` right after a `/th/` or `/h/` word, or a landmark lateral on `/ɡ/`, is (`HOSTED_KINDS`), and which kinds each job of a word's `hosted` takes
// (`JOB_KINDS`, `thing` for every kind that names a thing). The row `hostedJob` (knowing/core.ts) refuses a kind no job of
// the word takes (`enforceHosted`, src/parse/enforce-rows.ts), and its message names the kind and the jobs in this
// file's English.
import type { HostedJob, HostedJobEntry, HostedKindEntry } from "./types.js";

/** The kinds of `/b/`, the first that picks out the word: the two that say when, then the things. */
export const HOSTED_KINDS = {
  // The time units of an offset (measures-and-percent.md#stock-units): second, minute, hour, day, week, month, year.
  offset: { slot: { family: ["number"], body: { markers: ["ra", "ru"] } }, amountOn: { roles: ["extraNoun"], endings: ["abstract"], roots: ["azero", "umuro", "ugoru", "azuro", "ogoro", "amalo", "ovuva"] }, english: "an offset from now" },
  date: { slot: { family: ["number"], body: { markers: ["roe"] } }, english: "a date" },
  // `blrel`, *at some date or time* (dated-channel.md#counting-from-now): a date after MAY or NOTIONAL, a label anywhere else.
  openDate: { slot: { family: ["number"], body: { markers: ["re"], digits: { min: 0, max: 0 } } }, english: "a label with no digits", thing: true },
  label: { slot: { family: ["number"], body: { markers: ["re"] } }, english: "a number label", thing: true },
  number: { slot: { family: ["number"] }, english: "a number", thing: true },
  count: { slot: { family: ["number"], body: { markers: ["ra", "ru"] } }, amountOn: { roles: ["extraNoun"] }, english: "a counted noun", thing: true },
  name: { slot: { endings: ["named"] }, english: "a name", thing: true },
  noun: { slot: {}, english: "a noun", thing: true },
} satisfies Record<string, HostedKindEntry>;

/** Each job of a `/b/` (`HOSTED_JOBS`): the kinds it takes, and what the message calls it. */
export const JOB_KINDS = {
  source: { kinds: ["thing"], english: "a source" },
  offset: { kinds: ["offset"], english: "an offset from now" },
  laterOffset: { kinds: ["offset"], english: "a later offset from now" },
  date: { kinds: ["date"], english: "a date" },
  anyDate: { kinds: ["date", "openDate"], english: "a date" },
  stake: { kinds: ["thing"], english: "whose stake it is" },
  sayer: { kinds: ["thing"], english: "who says it" },
  causer: { kinds: ["thing"], english: "what causes it" },
  partner: { kinds: ["thing"], english: "the thing or clause it relates to" },
  // A price may be a measure of time (`heham blugorum gradol`), spelled as an offset is.
  price: { kinds: ["offset", "thing"], english: "a price" },
  person: { kinds: ["thing"], english: "the person it is done for" },
  model: { kinds: ["thing"], english: "the thing it is like" },
  snapshot: { kinds: ["thing"], english: "a snapshot" },
  landmark: { kinds: ["thing"], english: "a landmark" },
} satisfies Record<HostedJob, HostedJobEntry>;
