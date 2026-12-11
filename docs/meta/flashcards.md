# Flashcards (editors)

Editors only. How the Anki packs are generated, keyed, checked and published. The learner pages are [Flashcards](../grammar/flashcards.md) for the Ageben packs and [Claritish flashcards](../grammar/claritish/flashcards.md) for the Claritish pack; the Claritish page's policy is the **Flashcards** paragraph of [Claritish track](claritish-style.md#claritish-track).

## Purpose and limits {#purpose}

`npm run flashcards` ([`scripts/flashcards.ts`](../../scripts/flashcards.ts), run by `npm run build`; `npm run flashcards -- --help` lists its flags) builds the three band packs, the `ageben-everything` lookup pack and the Claritish pack into `tmp/out/flashcards/`, then runs the [import check](#import-check). Card text comes only from the `data/` CSVs, checked page examples and the Claritish cheat sheet: the generator never types a form or a meaning, and nothing adds or rewrites a sense. Output is deterministic, with no timestamp or random id in a note, GUID, deck id or release id, and nothing generated is committed.

## Decks and unlocking {#packs}

- **Deck ids** (`deckId`) hash the full deck name as `ageben-deck/<name>`, Claritish decks included, into genanki's range [2^30, 2^31), so renaming a deck makes a new deck.
- **Import order:** the Ageben packs overlap, and a note in two packs is one note in Anki that keeps the new-card position of the pack imported first, so the learner page says to import the band packs before Everything.
- **Suspended:** every card of the four Ageben packs ships suspended: the pack JSON says so with a top-level `"suspend": true`, and the packager sets `suspend` on each card. Claritish ships unsuspended.
- **Checkpoint tag:** each note a checkpoint first drills carries `ageben::cp::<page>::<band>` (page without `.md`; a page has at most one checkpoint per band), and on reaching the checkpoint the learner unsuspends `deck:Ageben* tag:<tag>`.
- **Load:** no checkpoint adds more than 45 new cards (`src/flashcards.test.ts`).

## Note types {#note-types}

[`scripts/flashcards-package.py`](../../scripts/flashcards-package.py) owns the note types and packages with `genanki`. The pack JSON's `model` names the default note type and `fields` its field order; a note of another type names it in its own `model`, and `modelFields` gives that type's field order (`packJson`). The packager stops on an unknown model or a field list that does not match.

- Never change a model id: Anki would treat it as a new note type.
- Claritish and Ageben notes never share a note type.
- No two production fronts give the same glosses (`src/flashcards.test.ts`).

## Digit and letter names {#sound-names}

[`data/sound-names.csv`](../../data/sound-names.csv) owns the digit syllables and the letter names, with the checkpoint that unlocks each group; [`src/flashcards-names.ts`](../../src/flashcards-names.ts) builds one Ageben set note per group. `src/sound-names.test.ts` holds the CSV equal to the tables of `numbers.md` and `letter-names.md`, so change a table and the CSV together.

## Letters {#letters}

[`src/flashcards-letters.ts`](../../src/flashcards-letters.ts) writes the letter lines of a card back: where each letter of a root, compound, closed word or overlay word comes from. It reads only data and grammar pages, never CMU; a root's English first consonant comes from its [onset](procedures/lexicon.md#onset) cell. The wording of kinds, jobs and sizes comes from the tables on [root tails](../grammar/beginner/root-tails.md#root-tails), the role letters from the [consonants cheat sheet](../grammar/cheat-sheets/consonants.md#role-letters), and the act, polar, join, sake-stance and ability vowels from a table in the file that quotes the vowels cheat sheet: change a page's wording and the file together.

## Closed words {#closed-words}

[`data/closed-words.csv`](../../data/closed-words.csv) (`form,english,kind,anchor,cue,job`, read by [`src/closed-words.ts`](../../src/closed-words.ts)) holds closed words with a fixed English reading: pronouns, linkers, polar words, stance words and turn words. `english` marks the gloss words with `*…*`. `cue` is the memory hook, Markdown inline text copied word for word from the anchor's page; a soft or for-now form reuses its firm form's cue. `job`, which the header may leave off, is the camelCase job id the reader gives the word (discourse hooks). `src/closed-words.test.ts` fails on a form that does not parse, a form not spelled in its anchor section, and a cue the page does not contain; `retie-docs` relinks the anchors but does not rewrite the forms.

## Keys and release tags {#keys}

An `.apkg` import matches notes by GUID only, so a GUID never comes from row order: an edit to a gloss line, alias, mnemonic, example, `core` cell or deck keeps the note and its review history, and a respelling makes a new note.

- **Ageben GUID** (`noteGuid`): the first 12 characters of a base64url SHA-256 over `ageben/v2`, the source, the note's key and the gloss. An overlay note's gloss is its rows' distinct glosses, sorted and joined with ` / `, so a row that takes another row's old spelling in a retie gets a new note.
- **Claritish GUID:** the same 12 characters over `claritish/<section id>/<form>`.
- **Ageben release id** (`releaseId`): the first 8 hex of a SHA-256 over the notes (source, GUID, fields, `core`) sorted by GUID, without tags or decks. **Claritish release id:** the same over the decks (name, id) and their notes (GUID, fields), without tags. Each changes only when content changes, never from a timestamp.
- **Tags:** every note carries `ageben::release::<id>` or `claritish::release::<id>`; kind, PoS and stage tags read `ageben::overlay::<kind>`, `ageben::closed::<kind>`, `ageben::pos::<pos>` and `ageben::stage::<band>`. After importing a new release, the learner deletes `deck:Ageben* -tag:ageben::release::<id>` (or `deck:Claritish* -tag:claritish::release::<id>`), which clears the notes of respelled, reglossed and dropped forms.

## Claritish notes {#claritish-notes}

Card text comes only from the [Claritish cheat sheet](../grammar/claritish/cheat-sheet.md), read through [`sheet.ts`](../../src/claritish-editor/sheet.ts) and [`cheat-sheet-tables.ts`](../../src/lint/cheat-sheet-tables.ts), so a sheet edit reaches the cards with no code change. A sheet section with tables and no rule in `sheetPlaces` throws, so a new section needs a rule there.

- **Keyword line:** the back of a note whose form is in a row of `data/claritish-keywords.csv`, or is an ending variant of one, gains a muted line, *sounds like* the keyword in italics, a colon, and the scene, read through `src/claritish-keywords.ts`. Like any content change it changes the release id. What a keyword must be: [sounds-like keywords](claritish-style.md#sounds-like).
- **Merging:** one note per distinct form. A form in two places gets one meaning per place, and its section id (and so its GUID) is that of its first place.
- **Lesson of a note:** the build throws on a sheet link to a page that is not a lesson and on a form in no lesson, and `src/flashcards-claritish.test.ts` fails on a lesson page that lacks its note's form.

### Ending scales {#ending-scales}

Once a learner knows a scale's three endings, a second row's `-l` and `-r` cards only drill its stem again, so each scale's endings get notes once, on the row that first teaches it (`rowPlaces`); every other row gets one note, for its `-m` form, with its `-l` / `-r` forms on that back. A row whose endings read in a way the scale does not predict goes in a table of its own on the sheet, so it is the first row of its scale: its headers are bare `-l` / `-m` / `-r`, the first header cell names what the ending grades, and its cells give the readings.

## Import check {#import-check}

[`scripts/flashcards-check.py`](../../scripts/flashcards-check.py) imports every built pack into a throwaway collection with Anki's backend, with *Import any learning progress* on as the learner page says, and fails unless: the note types arrive, nothing conflicts and overlapping Ageben packs share notes; cards arrive suspended exactly where the pack JSON says `suspend`; new cards follow pack order; every card renders a question and an answer, and a cloze card a blank; each checkpoint tag's unlock search finds exactly the notes that carry it; a second import adds nothing and keeps the state of cards the learner unsuspended or reviewed; and, for Claritish and for the Ageben packs together, a build with one note dropped makes the release search find exactly that note.

When `.venv` has no `anki` (Amplify installs only `requirements-publish.txt`), `npm run flashcards` skips the check with a `warning:` line if no flashcard code (`src/flashcards*`, `scripts/flashcards*`, `requirements*.txt`) changed since the merge base with `origin/main`, and fails otherwise: data edits change the notes but not how packs import.

## Publishing {#publishing}

`docs:publish` runs [`scripts/publish-docs-extras.mjs`](../../scripts/publish-docs-extras.mjs), which packages the same packs from the same `src/` calls into `/grammar/flashcards/` without the import check; a failed packaging step fails the deploy. The learner pages hold no hand-written data: [`flashcards.data.ts`](../grammar/.vitepress/lib/flashcards.data.ts) and [`claritish-flashcards.data.ts`](../grammar/.vitepress/lib/claritish-flashcards.data.ts) build their counts, checkpoints and release tags from `src/`.
