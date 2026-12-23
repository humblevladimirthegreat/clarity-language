---
{
  "epic": "agent-ideas.md",
  "after": [],
  "related": [
    "summaries-flip"
  ],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language"
  ],
  "kind": "root-cause",
  "audit": "review"
}
---
Lets a placement key of `unassigned-reserved.md` name a page as well as a section, so a reservation row that gains a cite elsewhere on the same page no longer fails the build until someone adds a key.

**Ideas:**

- `reserved-placement-by-page.md`, *Place a reservation row by its cite's page, not its anchor*:

  > `PLACEMENT` puts each group of reservation rows under a heading of `unassigned-reserved.md` by the key `family|site`, where the site is the row's first cite anchor, else its `site`, else its decision's anchor. When a story gives a reservation row its first cite, or a cite under another section, the group has no key: `unassigned-rows --write` fails and the test above fails, and the fix each time is one more key that puts the group where it already was. Fixes of this shape:
  >
  > - `7bcef453f` placed `hookPlainLandmark` under *Hooks — in-clause* (site `design-decisions.md#D-22`);
  > - `d9495fd5b` placed `likenessDegreeClosed` under *Hosted relations*;
  > - `0edd3180e` placed `hookPlainLandmark` again, under the same heading, once it gained a cite under `hooks.md#extra-noun` while its summaries were judged;
  > - *prose-in-step-judge-advanced C10: place reserved.hookedJoin.lx under Hooked joins by its new first cite* placed `reserved.hookedJoin.lx` (2026-12-18), whose first cite, under `hooked-joins.md#hooked-joins-hooks`, moved it off its `site` key `hooks|hooked-joins.md#hooked-joins`; a page key `hooks|hooked-joins.md` would have held it.
  >
  > The judging stories for the Intermediate and Advanced bands add cites to many rows, so this will recur.

**State at the refill (2026-12-22):** holds. `PLACEMENT` is `src/grammar/render-reserved.ts:38-157`, `siteOf` line 194, `headingOf` line 252 (it tries `family|site`, then `family|*`) and `reservedBlocks` line 288. The failing test is `src/grammar/render-reserved.test.ts:132`, the failing command `scripts/unassigned-rows.ts:47`. The idea's `0edd3180e` is `4d13668e4` on `main`. 118 keys place 230 entries.

**Cases so far:** 15 commits added or replaced a key after the table was set up. A page key would have held 8 of them:

- held: `d9495fd5b`, `8e812212a`, `9382c825b`, `30d55416b`, `fbbc93d1c`, `4d13668e4`, `1a48811c1`, `8fe4dd184`
- not held, since the row moved to a page the family had no key for, or its site is a decision: `7bcef453f`, `da929d3d4`, `a6d8fa74f`, `1412dd525`, `7a7218781`, `889622efe`
- **misplaced with no failure**: `96c400ba2` (`dependents|sentence-linkers.md#past-a-period`), whose section goes under another heading than the rest of its page

`8fe4dd184`, `7a7218781` and `889622efe` came after the idea was written. Each case is one line, but it stops another story's build, and five of the commits exist only for it.

**Cases still open:** `summaries-flip` drops every cite whose quote lay in an agent summary, and the `summaries-rehome-*` stories add cites, so a row's first cite can change with either. `simplify-joins-front-joins` and `grammar-exceptions-audit` add rows.

**Open stories it would trim:** none is replaced; each of those would meet fewer missing keys.

## Open decisions

1. **The general change, or a key each time.** A row's heading depends on the exact section its first cite names.
   - (a) A key may name a page (`hooks|hooks.md`), which places every row of the family cited on that page; a key with a section still overrides it. One phase, once, and about 85 keys in place of 118.
   - (b) Carry on: one key a case, about one for every two stories that edit cites, each found by a failed build.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). The summary stories change many first cites in a row, so the cases come soon.

   **User decision (2026-12-23):** (a). The summary stories change many first cites in a row, so the cases come soon.

2. **Which pages take a page key.** The keys fall in 61 groups of a family and a page. In 49 of them every section goes under one heading; in 12 the sections go under different ones.
   - (a) Only a page whose sections all go under one heading; the 12 mixed pages, and `design-decisions.md`, keep a key per section, so a new section there still fails loudly.
   - (b) Every page, with section keys as overrides.
   - (c) No page keys, only a `family|*` default for every family.

   **Class:** autonomous, Code shape.
   **Recommendation (medium):** (a). `96c400ba2` shows what (b) would do: a row under the wrong heading of the page readers look spellings up in, with nothing failing. (c) does the same across a whole family.

   **User decision (2026-12-23):** (a). `96c400ba2` shows what (b) would do: a row under the wrong heading of the page readers look spellings up in, with nothing failing. (c) does the same across a whole family.

## The change

Written for the recommended picks.

1. Run `npm run engine-diff -- --save --reuse` first.
2. `headingOf` (`src/grammar/render-reserved.ts:252`) tries `family|site`, then `family|page` (the site before its `#`), then `family|*`. State the order in the comments on `PLACEMENT` (lines 32-37) and at the head of the file (lines 6-10).
3. Fold `PLACEMENT`: one page key for each of the 49 groups with one heading. Keep section keys for the mixed ones: `knowing|knowing.md`, `knowing|evidentiality.md`, `knowing|design-decisions.md`, `dependents|sentence-linkers.md`, `joins|universals-domains.md`, `hooks|hooked-joins.md`, `hooks|hook-compounds.md`, `predication|predication.md`, `predication|label-seams.md`, `questions|questions.md`, `spans|spans.md`, `intention|can-and-cant.md`. Under 2 (b), the mixed pages take a page key for their commonest heading.
4. Drop the 8 keys that place nothing today: `speech|speech-moves.md#turn-y`, `#interjections-reactions` and `#act-word-order`; `speech|firm-soft.md#firm-or-soft-act`; `speech|more-turn-words.md#doubled-act`; `compounds|conversation-length.md#conversation-length`; `hooks|design-decisions.md#D-22`; `predication|label-reach.md#identity-endings`. Check each again first.
5. Tests in `src/grammar/render-reserved.test.ts`: a page key places a row whose section has no key, a section key overrides it, and every key of `PLACEMENT` places at least one row.
6. The message of `scripts/unassigned-rows.ts:47` says that a key may name a page.

The generated page does not change.

**Files:** `src/grammar/render-reserved.ts`, `src/grammar/render-reserved.test.ts`, `scripts/unassigned-rows.ts`.

## Definition of Done

- `npm test -- src/grammar/render-reserved.test.ts`
- `npm run unassigned-rows -- --check` passes with `docs/meta/unassigned-reserved.md` unchanged
- `npm run engine-diff -- --diff`
- `npm run round-trip -- --check`
- `npm test`
- `npm run verify -- --changed`
