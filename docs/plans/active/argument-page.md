# Handoff: argument-page

**Status:** IN PROGRESS, 2026-12-24, phase 1 (preflight).
**Landable cut:** none (nothing is built yet).

## Work map

- D1 (own page in Tools, two names, either writes, loads alone): C3, open
- D2 (existing builder and `MindMap.vue`, the map's rules hold): C1 and C3, open
- D3 (hinge-held clauses start open, Inspect unchanged): C1 and C3, open
- D4 (clause and badge as target, mouse and keyboard, marker): C1 and C3, open
- D5 (one-word and `darth` replies, the offered text): C2 and C3, open
- D6 (a turn that does not parse is not sent): C3, open
- D7 (English helper beside the box): C3, open
- D8 (lists after each turn, what they hold): C3, open
- D9 (link after `#`, file when too long): C2 and C3, open
- D10 (what whoever has the link can do): C3, open
- D11 (what the page is for): C3, open
- D12 (`argument-map.md` owns targets and link): C2 and C3, open
- D13 (worked example by hand in a browser, two widths): C3, open
- D14 (build and verify pass): C3, open

Clusters:

- C1 (D2, D3, D4): landable. A badge carries its words, a clause its own words and whether a hinge holds it; a turn that needs the turns before it gets a map.
- C2 (D5, D9, D12): landable. `src/argument/`: the check on a reply, the link's text, the meta page.
- C3 (D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, D14): landable. The page and its components, checked in a browser.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D2, D3, D4): `src/mind-map/types.ts`, `src/mind-map/build.ts`, `src/mind-map/map.ts`, `src/mind-map/build.test.ts`, `src/mind-map/map.test.ts`, `docs/meta/mind-map.md`
2. C2 (D5, D9, D12): `src/argument/reply.ts` (new), `src/argument/link.ts` (new), their tests, `src/argument/browser.ts`, `docs/meta/argument-map.md`
3. C3 (D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, D14): `docs/grammar/argument-map.md` (new), `docs/grammar/.vitepress/components/ArgumentMap.vue` and its parts (new), `docs/grammar/.vitepress/components/MindMap.vue`, `docs/grammar/.vitepress/components/MindMapNode.vue`, `docs/grammar/.vitepress/components/MindMapOutline.vue`, `docs/grammar/.vitepress/components/EnglishHelper.vue`, `docs/grammar/.vitepress/composables/useMapKeys.ts`, `docs/grammar/.vitepress/lib/mind-map-layout.ts`, `docs/grammar/.vitepress/lib/mind-map-layout.test.ts`, `docs/grammar/.vitepress/config.ts`, `docs/grammar/.vitepress/tsconfig.json`, `docs/grammar/.vitepress/theme/index.ts`, `src/browser-entries.test.ts`, `docs/meta/argument-map.md`

## Open files

None.

## Facts

- `yaol.` does not parse alone, so its map is drawn from its log entry's readings (`listsOf(…).sides.log.entries`), its word positions less `entry.words.first`.
- `clauseWords` (`src/interpret/clause-words.ts`) gives a clause's words, and a quoted clause those of the clause that holds the quote; a `Stand`'s `words` are the same positions, so a target finds its claim by them.
- Playwright's Chromium is installed, for the check by hand.

## Decisions settled

- The page is `argument-map.md`, *Argument Map* in the sidebar's **Tools** (review later): the epic, the meta page and the command already use that name.
- A badge's own claim is the claim of the clause it stands on (autonomous): the offer needs a claim, and a badge has none.
- A part inside a quote stands for the clause that holds the quote (autonomous): the reader gives a quote's words no place in the turn, and what each person holds treats them the same way.
- The offered text is built from the clause's words and shown only when `sidesOf` reads it as the answer it claims to be (autonomous).
- No resize: the forecast is one to two phases against a size of 2.
