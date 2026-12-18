// The anaphor table (grammar-tables.md#rows): what every row of one anaphor kind shares, keyed by resolve's kind. A row
// names its kind and side (`anaphor: { kind, side }`), stays in its own family's file, and `writeTraitRows` (expand.ts)
// writes from its kind's entry the fields stated here, so the bound and unbound rows of a kind cannot drift apart.
// Pure, with no Node API: the parser's loaders are in the browser bundle.
import type { AnaphorKind } from "../parse/types.js";
import type { AnaphorEntry } from "./types.js";

/**
 * Each anaphor kind's shared fields. A kind with no `dependsOn` is bound at the word (the pointer's and the group's
 * rows are shape `word`); one with no `unbound` has no row of its own for an anaphor with nothing to point back to
 * (the landmark's `hookedJoinUnbound` names no binding, so it stays as written). A field one row of a kind states and
 * the others do not (`pointerUnbound`'s and `tagUnbound`'s `dependsOn`) stays written on that row.
 */
export const ANAPHORS = {
  content: { dependsOn: "antecedent", unbound: "open" },
  number: { dependsOn: "antecedent", unbound: "rejected" },
  role: { dependsOn: "antecedent", unbound: "open" },
  pointer: { unbound: "rejected" },
  tag: { dependsOn: "antecedent", unbound: "rejected" },
  topic: { dependsOn: "antecedent", unbound: "rejected" },
  landmark: { dependsOn: "antecedent" },
  asOf: { dependsOn: "antecedent", unbound: "rejected" },
  group: {},
} as const satisfies Record<AnaphorKind, AnaphorEntry>;
