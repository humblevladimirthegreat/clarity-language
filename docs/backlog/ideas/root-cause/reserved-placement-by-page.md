# Place a reservation row by its cite's page, not its anchor

**Status:** IDEA (2026-12-17). Written by phase 2 of story `prose-in-step-judge-beginner.md` under [same fix again](../../../meta/procedures/conducting.md#same-fix-again).

**Related:** [`src/grammar/render-reserved.ts`](../../../../src/grammar/render-reserved.ts) (`PLACEMENT`, `headingOf`, `reservedBlocks`), [`src/grammar/render-reserved.test.ts`](../../../../src/grammar/render-reserved.test.ts) (*places every reservation row of the grammar files*), [`scripts/unassigned-rows.ts`](../../../../scripts/unassigned-rows.ts), [unassigned-reserved.md](../../../meta/unassigned-reserved.md).

## Problem

`PLACEMENT` puts each group of reservation rows under a heading of `unassigned-reserved.md` by the key `family|site`, where the site is the row's first cite anchor, else its `site`, else its decision's anchor. When a story gives a reservation row its first cite, or a cite under another section, the group has no key: `unassigned-rows --write` fails and the test above fails, and the fix each time is one more key that puts the group where it already was. Fixes of this shape:

- `7bcef453f` placed `hookPlainLandmark` under *Hooks — in-clause* (site `design-decisions.md#D-22`);
- `d9495fd5b` placed `likenessDegreeClosed` under *Hosted relations*;
- `0edd3180e` placed `hookPlainLandmark` again, under the same heading, once it gained a cite under `hooks.md#extra-noun` while its summaries were judged;
- *prose-in-step-judge-advanced C10: place reserved.hookedJoin.lx under Hooked joins by its new first cite* placed `reserved.hookedJoin.lx` (2026-12-18), whose first cite, under `hooked-joins.md#hooked-joins-hooks`, moved it off its `site` key `hooks|hooked-joins.md#hooked-joins`; a page key `hooks|hooked-joins.md` would have held it.

The judging stories for the Intermediate and Advanced bands add cites to many rows, so this will recur.

## Sketch

Let a key name a page as well as an anchor: `hooks|hooks.md` places every group of the `hooks` family whose site is on `hooks.md`, and an anchor key (`hooks|hooks.md#since`) still overrides it. Then a new cite under a known page lands without a new key, and a row moves heading only when its site moves to a page the family has no key for.

## Open questions

1. **Page keys, or a family default.** (a) page keys as above; (b) a `family|*` key for every family, which already exists as a form but places a moved row silently anywhere in the family. **Recommendation:** (a), medium: a row that moves to another page is worth a failure, one that moves within a page is not.
