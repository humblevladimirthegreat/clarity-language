/** The body piece entries (body-frames.ts, body-details.ts, body-links.ts): each relays its value off the context. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { BodyContext } from "./body-order.js";
import { BODY_POSITIONS, STATEMENT_ORDER, VERB_FIRST_ORDER } from "./body-order.js";
import * as frames from "./body-frames.js";
import * as details from "./body-details.js";
import * as links from "./body-links.js";

const placed = { lead: ["lead"], before: ["before"], after: ["after"], attached: new Map(), hinges: ["time"], named: new Set<string>() };
const context = {
  slots: { restrictors: ["restrictor"], zones: ["zone"], stanceList: ["list"] },
  said: { resumes: ["resume"] },
  early: ["early"],
  late: ["late"],
  hinges: ["hinge"],
  says: ["say"],
  details: placed,
} as unknown as BodyContext;

const expected: Record<string, [string, string]> = {
  EARLY_PIECE: ["early", "early"],
  LATE_PIECE: ["late", "late"],
  RESTRICTORS_PIECE: ["restrictors", "restrictor"],
  HINGES_PIECE: ["hinges", "hinge"],
  SAYS_PIECE: ["says", "say"],
  ZONES_PIECE: ["zones", "zone"],
  STANCE_LIST_PIECE: ["stanceList", "list"],
  DETAILS_LEAD_PIECE: ["detailsLead", "lead"],
  DETAILS_BEFORE_PIECE: ["detailsBefore", "before"],
  DETAILS_AFTER_PIECE: ["detailsAfter", "after"],
  DETAIL_HINGES_PIECE: ["detailHinges", "time"],
  RESUMES_PIECE: ["resumes", "resume"],
};

describe("body piece entries", () => {
  const entries = { ...frames, ...details, ...links };
  it("each fills its position, one of both orders, from the context", () => {
    const actual = Object.fromEntries(Object.entries(entries).map(([name, entry]) => [name, [...entry.keys, ...entry.value(context)]]));
    assert.deepEqual(actual, expected);
    for (const [position] of Object.values(expected)) {
      assert.ok(STATEMENT_ORDER.includes(position as keyof typeof BODY_POSITIONS) && VERB_FIRST_ORDER.includes(position as keyof typeof BODY_POSITIONS), position);
    }
  });
});
