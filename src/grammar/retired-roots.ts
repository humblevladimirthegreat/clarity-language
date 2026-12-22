// The retired roots (grammar-tables.md#rows): a root whose old job moved to another letter or form, each
// with its own rejection id, the words it rejects and the message that says where the job went. A row of its family's
// file names it with `retired: true` and keeps its status, decision, advice, cite and witnesses; `expandRows`
// (expand.ts) writes the rest from here. Pure data, with no Node API: the parser's loaders are in the browser bundle.
import type { RetiredRoot } from "./types.js";

/** The retired roots by rejection id, which is also their row's id. */
export const RETIRED_ROOTS = {
  // src/grammar/joins/clauses.ts
  retiredSomeone: {
    slots: [{ endings: ["named"] }],
    message: "-n on the neutral root (umen, zumen) has no reading: someone is zeyel zar, or zwal when you will return to them (D-69)",
  },
  // src/grammar/knowing/say.ts
  retiredDeonticRoot: {
    slots: [{ roles: ["stance"], roots: ["olo", "egu", "ona"], notEndings: ["named"] }],
    message: "/th/ on the green, no-entry, or memo root is no stance: permission, a ban, and a requirement are say words on /h/ (`hwuvam`, `hwuvul`, `hwuvom`)",
  },
  // src/grammar/knowing/channels.ts
  retiredChannelRoot: {
    slots: [{ roles: ["stance"], notEndings: ["named"] }],
    message: "/th/ on the record or scroll root is not a channel: a record or document is REPORTED with the source in /b/, footage is LIVE or MEMORY with the device in /b/, a schedule is PLAN, and a tale is NOTIONAL",
  },
  // src/grammar/residue/phase.ts
  retiredNotYet: {
    slots: [{ roles: ["adverb"], root: "elo", notEndings: ["named"] }],
    message: "/h/ on the seedling root is not NOT YET: it waits on an expectation, which is in a mind, so NOT YET is a /th/ stance (`thelom`); someone else's expectation goes through a holder",
  },
  // src/grammar/dependents/hinges.ts
  retiredPurposeHinge: {
    slots: [{ roles: ["adverb"], root: "ova", endings: ["abstract"] }],
    message: "/h/ on the goal root is not the purpose hinge: an aim is in a mind, so so-that is `thovam`, the speaker's aim; someone else's aim goes through a holder",
  },
  // src/grammar/intention/core.ts
  retiredIntentionRoot: {
    slots: [{ roles: ["adverb"], root: "ago", notEndings: ["named"] }, { roles: ["adverb"], root: "oge", notEndings: ["named"] }],
    message: "/h/ on the map or check root is not an intention: PLAN and DECISION are /th/ stances (`thagom`, `thogem`), someone else's through a holder",
  },
} satisfies Readonly<Record<string, RetiredRoot>>;
