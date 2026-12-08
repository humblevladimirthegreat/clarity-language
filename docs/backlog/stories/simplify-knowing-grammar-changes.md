---
{
  "status": "todo",
  "epic": "simplify-knowing.md",
  "priority": 3,
  "after": [
    "simplify-knowing-scope-restatements"
  ],
  "related": [],
  "size": 2,
  "defer_until": null,
  "cloud": true
}
---
Carry out the user's rulings on the epic's decisions D1 to D5, each stated on its **Decided** line (`simplify-knowing.md#open-decisions`, `simplify-knowing.md#grammar-changes`). Each ruling lands with its grammar-page edit and its rows in `src/grammar/knowing/`, `src/grammar/residue/`, `src/grammar/intention/`:

- **D1 (a):** `intermediate/want-and-decide.md#decision-revisability` (and `beginner/intention.md` if it states an order) teaches the intention stack as earlier-covers-later, with the reverse readings (DECISION over PLAN *I've firmly decided to plan*, PLAN over WANT *I plan to want*). No parser change.
- **D2 (a):** `intermediate/dated-channel.md#now` teaches LIVE under the one time rule (zero has no sign, so `thugem` with a zero offset is a redundant *right now*); the `channelOffsetSign` message under `src/parse/` drops *LIVE takes no offset*. No acceptance change.
- **D3 (b):** `advanced/universality.md` (renamed by D5) names MIRATIVE among the words that stay on their own letter, with D-35's reason, and says `wemem` before an adjective is a degree word (*tired to an unexpected degree*), the fact reading being `themem` on the clause; `intermediate/mirative.md`'s `wemem` paragraph cites it. D-35 unchanged.
- **D4 (a), hope only:** `intermediate/contrary-to.md#contrary-to-stance` teaches `uom theguyom` *against my hopes* beside `uom thalom`; a solver row on the zone writes it as the plan row does (`npm run solve-rows`, `docs/meta/solver.md#translation-table`); the `zoneKind` check under `src/parse/` keeps `theguyom` and rejects every other speaker attitude after `uom`, its message naming hope; `docs/meta/unassigned-reserved.md` marks the others **open**; the *Contrary to a stance* note in `docs/meta/design-decisions.md` names hope.
- **D5 (a):** `git mv` `docs/grammar/advanced/universality.md` to `mood-on-one-adjective.md`, a redirect per `docs/meta/site-redirects.md`, and every inbound link (`npm run page-refs -- universality.md`).

Batch the `docs/meta/design-decisions.md` and `docs/meta/unassigned-reserved.md` edits at the end of the story.

**Definition of Done:** each settled decision is on its grammar page, the parser and rows agree with it; `npm run verify -- --changed` passes; `npm run build` clean.
