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
  it("declares the twelve piece positions, each a position of both orders", () => {
    assert.deepEqual(Object.keys(entries).sort(), Object.keys(expected).sort());
    for (const entry of Object.values(entries)) {
      const position = entry.keys[0] as keyof typeof BODY_POSITIONS;
      assert.ok(STATEMENT_ORDER.includes(position) && VERB_FIRST_ORDER.includes(position), position);
    }
  });

  for (const [name, [position, word]] of Object.entries(expected)) {
    it(`${name} fills ${position} from the context`, () => {
      const entry = entries[name as keyof typeof entries];
      assert.equal(entry.entry, "piece");
      assert.deepEqual(entry.keys, [position]);
      assert.deepEqual(entry.value(context), [word]);
    });
  }
});
