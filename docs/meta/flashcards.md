# Flashcards (editors)

Editors only. How the Anki packs are generated, keyed, checked and published. The learner pages are [Flashcards](../grammar/flashcards.md) for the Ageben packs and [Claritish flashcards](../grammar/claritish/flashcards.md) for the Claritish pack; the Claritish page's policy is the **Flashcards** paragraph of [the tools](claritish-style.md#tools).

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

[`data/closed-words.csv`](../../data/closed-words.csv) (`form,english,kind,anchor,cue,job`, read by [`src/closed-words.ts`](../../src/closed-words.ts)) holds closed words with a fixed English reading: pronouns, linkers, polar words, stance words and turn words. `english` marks the gloss words with `*…*`. `cue` is the memory hook, Markdown inline text copied word for word from the anchor's page; a soft or for-now form reuses its firm form's cue. `job`, which the header may leave off, is the camelCase job id the reader gives the word (discourse hooks). `retie-docs` relinks the anchors but does not rewrite the forms.

## Keys and release tags {#keys}

An `.apkg` import matches notes by GUID only, so a GUID never comes from row order: an edit to a gloss line, alias, mnemonic, example, `core` cell or deck keeps the note and its review history, and a respelling makes a new note.

- **Ageben GUID** (`noteGuid`): a hash of the source, the note's key and the gloss. An overlay note's gloss is its rows' distinct glosses, sorted and joined with ` / `, so a row that takes another row's old spelling in a retie gets a new note.
- **Claritish GUID:** a hash of the section id and the form.
- **Release id** (`releaseId`): a hash of the notes without tags (and, for Claritish, the decks), so it changes only when content changes, never from a timestamp.
- **Tags:** every note carries `ageben::release::<id>` or `claritish::release::<id>`; kind, PoS and stage tags read `ageben::overlay::<kind>`, `ageben::closed::<kind>`, `ageben::pos::<pos>` and `ageben::stage::<band>`. After importing a new release, the learner deletes `deck:Ageben* -tag:ageben::release::<id>` (or `deck:Claritish* -tag:claritish::release::<id>`), which clears the notes of respelled, reglossed and dropped forms.

## Claritish notes {#claritish-notes}

Card text comes only from the [Claritish cheat sheet](../grammar/claritish/cheat-sheet.md), so a sheet edit reaches the cards with no code change; a new sheet section with tables needs a rule in `sheetPlaces`.

- **Keyword line:** the back of a note whose form is in a row of `data/claritish-keywords.csv`, or is an ending variant of one, gains a *sounds like* line with the keyword and the scene. Like any content change it changes the release id. What a keyword must be: [sounds-like keywords](claritish-style.md#sounds-like).
- **Merging:** one note per distinct form. A form in two places gets one meaning per place, and its section id (and so its GUID) is that of its first place.
- **Lesson of a note:** every form's sheet link names the lesson that teaches it.

### Ending scales {#ending-scales}

Once a learner knows a scale's three endings, a second row's `-l` and `-r` cards only drill its stem again, so each scale's endings get notes once, on the row that first teaches it (`rowPlaces`); every other row gets one note, for its `-m` form, with its `-l` / `-r` forms on that back. A row whose endings read in a way the scale does not predict goes in a table of its own on the sheet, so it is the first row of its scale: its headers are bare `-l` / `-m` / `-r`, the first header cell names what the ending grades, and its cells give the readings.

## Ageben notes {#ageben-notes}

- **Ending notes** (`src/flashcards-endings.ts`): the scale note at `sakes.md#beginner-practice`, and one ending note per `SCALE_ENDING_KINDS` kind at the kind's first `-l` / `-r` checkpoint. Those kinds' `-l` / `-r` forms get no word note; lexical endings keep theirs.
- **Overlay word notes and their examples** (`src/flashcards-overlays.ts`, `src/flashcards-examples.ts`): one note per sense form at the first checkpoint that drills it, with the form's rows at that checkpoint folded in (where their definitions differ, the note lists them per slot). A later checkpoint that teaches the form a new slot makes a slot note. A row's example is the shortest sentence or phrase span in the anchor section whose parse uses the overlay in the row's slot, else the shortest from the rest of the anchor's page before the checkpoint.
- **Set notes** (`src/flashcards-sets.ts`): one cloze note per set of three or more word notes of a kind first taught at one checkpoint, with `-m` forms only where the kind has an ending note. It has one blank per member, each followed by its English, and sorts after its members.

## Import check {#import-check}

[`scripts/flashcards-check.py`](../../scripts/flashcards-check.py) imports every built pack into a throwaway collection with Anki's backend, as a learner's import does, and fails on anything a learner would hit; its header lists what it checks.

When `.venv` has no `anki` (Amplify installs only `requirements-publish.txt`), `npm run flashcards` skips the check with a `warning:` line if no flashcard code (`src/flashcards*`, `scripts/flashcards*`, `requirements*.txt`) changed since the merge base with `origin/main`, and fails otherwise: data edits change the notes but not how packs import.

## Publishing {#publishing}

`docs:publish` ([`scripts/publish-docs-extras.mjs`](../../scripts/publish-docs-extras.mjs)) packages the same packs into `/grammar/flashcards/` without the import check; a failed packaging step fails the deploy. The learner pages hold no hand-written data: their counts, checkpoints and release tags come from `src/`.
