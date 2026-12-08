---
{
  "status": "todo",
  "epic": "follow-ups.md",
  "priority": null,
  "after": [],
  "related": [
    "devcontainer-browser-libs"
  ],
  "size": 1,
  "defer_until": null,
  "kind": "grammar",
  "audit": "review"
}
---
Run the browser checks that recent stories could not run in the dev container: the print lint on four cheat sheets, with their `<PageBreak />` markers moved until it passes, and a search on the lexicon page.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-07 (`ending-grades-principle.md` P2): "`npm run lint:cheat-sheet-print -- --only consonants` cannot run in the dev container (Chromium lacks the system library `libnspr4.so`), so the `<PageBreak />` markers of the rewritten [consonants cheat sheet](../../grammar/cheat-sheets/consonants.md) were placed by judgment (before `### Ending traits` and before `## Other jobs`). Run the print lint where Chromium runs and move the markers until it passes."
- 2026-12-07 (`simplify-numbers-grid.md` P1): "`npm run lint:cheat-sheet-print -- --only numbers` did not run (Chromium starts without `libnspr4.so` on this machine); C1 added a `<PageBreak />` before the value-class table in `cheat-sheets/numbers.md#special` by guess. Run the print check where Chromium starts and move the breaks until it passes."
- 2026-12-08 (`lexicon-search-index-split.md` P1): "once this story has merged, open the lexicon page in a browser and search for `water` and `🔥`: the page now imports the index from `src/lexicon-index.ts` through the new `@lexicon-index` alias, and Chromium does not start in the dev container, so no screen check ran."
- 2026-12-08 (`scope-traits-glossary.md` P3, CS): "`npm run lint:cheat-sheet-print -- --only word-reach` did not run (Chromium starts without `libnspr4.so` and `libdbus-1` on this machine); CS added a `<PageBreak />` before the Order heading of `cheat-sheets/word-reach.md` by guess, and the page after the new traits table may be half empty. Run the print check where Chromium starts and move the markers."
- 2026-12-08 (`vowel-series-principle.md` P1): "`npm run lint:cheat-sheet-print -- --only vowels` did not run (Chromium starts without `libnspr4.so` on this machine); V1 placed the `<PageBreak />` after the series table in `cheat-sheets/vowels.md#scales` by judgement. Run the print check where Chromium starts and move the breaks until it passes."

**State at the refill (2026-12-08):** all stand. The dev container still lacks `libnspr4`, `libnss3` and `libdbus-1` (`ldconfig -p` finds none), so Chromium does not start; Playwright's `chromium-1248` is installed. The sheets carry their guessed markers (`docs/grammar/cheat-sheets/consonants.md` 2, `numbers.md` 13, `word-reach.md` 4, `vowels.md` 4). The lexicon story has merged: `docs/grammar/lexicon.md` uses `LexiconSearch.vue`, which imports `@lexicon-index` (`src/lexicon-index.ts`).

**The change.**

1. Start Chromium. When the `devcontainer-browser-libs` story has landed and the container is rebuilt, nothing is needed. Until then, use the workaround the 2026-12-07 `mind-map-view.md` P4 run used: `apt-get download` the missing libraries' packages (`libnspr4`, `libnss3`, `libdbus-1-3` and whatever `ldd` on the Chromium binary still reports `not found`) into a folder under `tmp/scratch/`, unpack them with `dpkg -x`, and run each check with `LD_LIBRARY_PATH` set to the unpacked `usr/lib/x86_64-linux-gnu`. Never install them system-wide from the run.
2. For each of `consonants`, `numbers`, `word-reach` and `vowels`: run `npm run lint:cheat-sheet-print -- --only <sheet>`, and move, add or remove that sheet's `<PageBreak />` markers until it passes, keeping a table whole and a heading with the text under it. Change no other text on the sheet. For `word-reach`, check the page after the traits table is not left half empty (`--calibrate` writes each sheet's PDF under `tmp/out/cheat-sheet-print/` to look at).
3. Lexicon search: with the site served (`npm run dev`, or the server the print lint starts), open the lexicon page in Playwright's Chromium (a scratch script under `tmp/scratch/`), type `water`, then `🔥`, into the search box, and record the number of result rows for each and the first result's text. Each should list at least one entry. If either shows none or throws in the console, stop and report it: the fix is in the search code, outside this story.

**Files:** `docs/grammar/cheat-sheets/consonants.md`, `numbers.md`, `word-reach.md`, `vowels.md` (the `<PageBreak />` lines only).

**Definition of Done:** `npm run lint:cheat-sheet-print -- --only consonants`, `--only numbers`, `--only word-reach` and `--only vowels` each pass (with the `LD_LIBRARY_PATH` workaround if the container is not rebuilt); the report gives the lexicon search's result counts for `water` and `🔥` (each at least 1, no console error); `npm run build` passes; `git diff` on the sheets shows only `<PageBreak />` lines. Not cloud: it needs Chromium in the dev container.
