# summaries-data-homes: handoff

**Status:** IN PROGRESS, 2026-12-23, phase 1 done.
**Landable cut:** C2: D7 holds through it.

## Work map

609 noise-kind sentences are owned by `summaries.texts` of 67 grammar files, and each now says what it is `about`: 132 reading, 142 advice, 67 cue, 72 contrast, 26 pointer, 60 remark, 36 lexicon, 74 sound. The first five kinds are this story's; sound, and the lexicon sentences of `root-tails.md` and `tail-suffixes.md`, are `summaries-sound-lexicon`'s; a remark has no home and stays owned text.

- D1 readings from the row's reader note: C5, C8. The field is built.
- D2 memory cues from the inventories: C3, C8. The field is built.
- D3 advice field beside `prefer`: C4, C8. The field is built.
- D4 contrasts from a rejection row's `advice`: C6, C8. The render is built.
- D5 pointers dropped: C6, C8.
- D6 the review park answered: C7.
- D7 `--summaries` counts each home: C2. Holds.
- D8 the docs: C8. `grammar-tables.md#rows` states `choose` and the reader note; the table of which home each kind renders from sits in `#owned-text`, and `#rows` has to state it or lead there.
- D9 `engine-diff -- --diff` zero, `npm run build`: C8. Both passed at the end of phase 1.
- D10 `verify -- --since origin/main`: C8.

Clusters:

- C1 (D1, D2, D3, D4, D5): landable. Done: each noise sentence states its kind.
- C2 (D1, D2, D3, D4, D7): landable. Done: the fields, their checks, the renders and the counts.
- C3 (D2): not landable (a cue stands in its home and in the owned text until the review).
- C4 (D3): not landable (advice stands in both places until the review).
- C5 (D1): not landable (readings stand in both places until the review).
- C6 (D4, D5): not landable (contrasts stand in both places until the review).
- C7 (D6): not landable (the coverage report; the story parks on it).
- C8 (D1, D2, D3, D4, D5, D8, D9, D10): landable. The owned text goes, the pages are rendered, the docs.

## Done items that hold

- D7: `npm run grammar-rows -- --summaries` prints a count per home (all 0 until C8); `src/grammar/summary-homes.test.ts` covers the homes.

## Closed files

- `src/grammar/summary-homes.ts`
- `src/grammar/summary-homes.test.ts`
- `src/grammar/summary-text.ts`
- `src/grammar/registry.ts`
- `src/grammar/stamp.ts`
- `src/grammar/expand.ts`
- `scripts/grammar-sets.ts`

## Clusters left

1. C3 (D2): `src/grammar/forms/*.ts` (`cue` on members), `data/closed-words.csv`, `data/lexicon-overlays.csv`, then `home` on the 67 cue entries; `npm run grammar-sets -- --write` after a data edit, then `npm run cheat-sheet-blocks -- --write` and the flashcard tests.
2. C4 (D3): the grammar files with `about: "advice"` entries: a `choose` entry on the row, `home` on the sentence.
3. C5 (D1): the grammar files with `about: "reading"` entries: `reader.says` on the row, `home` on the sentence.
4. C6 (D4, D5): the grammar files with `about: "contrast"` and `about: "pointer"` entries: `home: "near ROW"` where a rejection row's `advice` says it, `home: "drop"` on a pointer.
5. C7 (D6): the coverage report under `tmp/`, by a mode of `scripts/grammar-rows.ts` or `scripts/lib/grammar-rows-own-text.ts`, then the park.
6. C8 (D1, D2, D3, D4, D5, D8, D9, D10): one script over the grammar files, the rendered stage pages, the stamps, `docs/meta/grammar-tables.md`.

## Open files

- `src/grammar/types.ts`: nothing left unless a home needs another field.
- `scripts/grammar-rows.ts`: the coverage report of C7 (`runSummaries`, line 499 on, has the loop over a page's sentences).
- `docs/meta/grammar-tables.md`: D8, in `#rows`.

## Facts

- **How a move works.** Fill the home, then write `home: "<name>"` on the noise entry. The sentence still renders, and the check lets the home wait outside the order list and fails a name that gives nothing. C8 removes the entry and puts the home's name in its place in the section's `order`. Several entries may name one home; C8 then keeps the first place only.
- **Names:** `reader ROW`, `choose ROW` (each with `#NAME` when the entry has a `name`, and ` (FILE)` when another file holds it), `cue SET.JOB+SET.JOB`, `near ROW`, `drop`. A member of a `members` group is named by its own id.
- **Shapes:** `reader: { prompt?, says: [{ anchor, says, name? }] }` (a row with a string note turns it into `prompt`); `choose: [{ anchor, name?, picks: [{ form, when }], unsure? }]`. A `form` keeps its `{data-form=…}` tags.
- **Words:** `choose` renders *When → form; when → form; unsure → form.* A table member's `cue` renders *Cue: `a` ≈ add.*, so `cue` holds what follows the ≈. A data member's renders *Cue: `ewem` = its mnemonic.*
- `near` has no anchor of its own: any section's order list may name it. A row id must be one rejection row with an `advice`.
- Reader notes and `choose` sit on construction rows and members only, not on word rules, families or pair exceptions.
- `src/grammar/data-cues.generated.ts` holds a data member's cue only where all its rows agree, and no site bundle may import it.
- `src/closed-words.test.ts` wants each `cue` of `data/closed-words.csv` word for word on its anchor page.
- The kinds were read off each sentence once, by one pass: change an `about` that proves wrong. Advice means it chooses between forms the parser accepts; an English phrase mapped to a form counts as advice.
- Some cue sentences are for a group and not a member (the digit table's consonants, the sakes in four groups, the arrow roots, the feeling labels): settle in C3 whether each gets a member's cue or becomes a remark.
- Four remarks are the second half of an example's English gloss, cut off at its question mark (`speech-moves.md#continue-x` twice, `sentence-linkers.md#sentence-linkers`, `for-a-sake.md#whose-stake`), and `stand-in-vowels.md#stand-in-back` has a fifth: they stay beside the sentence before them.
- To list the sentences of a kind with their owners: import `GRAMMAR_SOURCES` and `ownedSentences`, and filter on `about`.
- Approach check: preflight, several hundred moves of one recipe: kept, since the general change is the homes of C2, and what is left is content only the sentences can give.

## Decisions settled

- **Kinds on owned text** (autonomous, code shape): `about`, a closed list (`NOISE_KINDS`), so the map of which sentence goes where is in the grammar files.
- **The old text until the review** (autonomous, code shape): `home` marks what replaces a sentence, and nothing is deleted before the user has reviewed the report, as the story asks.
- **The summary readings stay out of the translation prompt** (review later, medium, ledger line `summaries-data-homes-1`): `reader` feeds that prompt, so its summary sentences sit in a part the prompt leaves out. The report of C7 should tell the user so, since the story names `reader` as the home without saying this.
