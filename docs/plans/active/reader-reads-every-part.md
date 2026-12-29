# The reader reads every part a word holds: handoff

**Status:** IN PROGRESS, 2026-12-29, phase 1 done.
**Landable cut:** C1: D7 holds through it, and items 2, 4 and 5 of D1 and D2.

## Work map

- D1 (every idea built or dropped): C2. Items 2 and 5 are built (C1) and item 4 is under the story's `## Dropped`; items 1, 3, 6 and 7 are open.
- D2 (each sentence of the seven items is a test): C2. Items 2, 4 and 5 are tests in `src/interpret/read-parts.test.ts`; items 1, 3, 6 and 7 are open.
- D3 (a field added to a unit's type fails the type check): C2. The mechanism and the units of `read-terms.ts` are done, the units of `read-units.ts` and `read.ts` are open.
- D4 (the question of decision 2 is an idea): C2. Open.
- D5 (`engine-diff -- --diff`): C3. Open; it gave 0 differences after C1.
- D6 (`sweep -- --diff`): C3. Open.
- D7 (`round-trip -- --check`): C3. Open; to be run again after C2.
- D8 (`npm test`): C3. Open.
- D9 (`verify -- --changed`): C2, C3. Open.

Clusters:

- C1 (D1, D2, D3): landable. Done: `src/interpret/read-parts.ts` and the readers of `read-terms.ts`.
- C2 (D1, D2, D3, D4, D9): landable. The readers of `read-units.ts` and `read.ts` by the same table; a reply of `/w/` words to an asked `/w/` restrictor on a stance; the idea of decision 2.
- C3 (D5, D6, D7, D8, D9): landable. The corpus diffs and landing.

## Done items that hold

None whole. C1's part of D1, D2 and D3 is shown by `src/interpret/read-parts.test.ts`.

## Closed files

- `src/interpret/read-parts.ts`
- `src/interpret/read-terms.ts`
- `src/interpret/types.ts`
- `src/interpret/coverage.ts`
- `src/interpret/cli.ts`
- `src/interpret/inspect-notes.ts`
- `src/interpret/topic-stretches.ts`
- `src/parse/scope.ts`
- `src/parse/resolve.ts`
- `src/parse/tree-words.ts`
- `src/realize/meaning.ts`
- `src/realize/terms-quote.ts`
- `docs/meta/interpreter.md`

## Clusters left

1. C2 (D1, D2, D3, D4, D9), about 35k tokens to read:
   - `src/interpret/read-units.ts`: `readStanceList` (71), `readH` (91), `readHook` (366), `countedRange` (551).
   - `src/interpret/read.ts`: `readClause` (240), `edgeDetails` (307), `edgeLinks` (359), `readWReply` (373), the body loop of `readParse` (424 to 457).
   - `src/interpret/reply-clause.ts` (360 to 380, 455 to 490) and `src/interpret/read-reply.ts` (565 to 640, 770 to 789), for item 7.
   - `src/interpret/translate-dropped.ts`: `frame` and the last loop of `droppedParts`, which look at a frame's details and at the details of a `unit:linker` link only.
   - `src/interpret/coverage.test.ts`: its test on line 35 uses `yel har blazozon zahelan vowurol.` with the reason `dropped`, which item 3 makes `noRow`; it needs a word that is truly dropped, made by hand as the test above it does.
   - `src/interpret/read-parts.test.ts`: the sentences of items 1, 3, 6 and 7.
   - a new idea under `docs/backlog/ideas/agent-created/` (D4).
2. C3 (D5, D6, D7, D8, D9): `docs/backlog/stories/reader-reads-every-part.md` and landing.

## Open files

- `src/interpret/read-units.ts`: every place that reads an `HUnit` or a hook unit gets a `PartReaders` table.
  - `readH` (91): the aside, stance list, asked `/th/` join, asked `har`, occasion, no-row, frame, link and detail branches each read `modifiers` and `hosted` or say `noMeaning(here)`. Item 3 is the asked `har` branch (119 to 127): the `/w/` words before it are details of the `har` detail, by `modifier`, and a name in its `/b/` is `noMeaning`, since a name is no time (*Time after a restrictor*, `docs/grammar/beginner/restrictors.md`).
  - `readHook` (366): the `discourse`, `resume`, `zone` and `undefined` jobs never read `unit.modifiers` (item 1). `modifier(w, here, holder)` fills a holder detail; its details and frames go on the contrary frame for a zone (`frameDetails`, line 48, does this for a frame) and on the link's `details` for the other two. A zone's own `modifiers` cannot be written: the parser refuses `uom wamezem thagom`.
  - `countedRange` (551): item 6. It keeps only `own.details` of the second end; `own.hosted` and `own.frames` are lost. No page gives the second end of a range a `/b/` (*Number ranges*, `docs/grammar/intermediate/ranges.md`), so check the page before choosing between a detail and `noMeaning`.
- `src/interpret/read.ts`:
  - `edgeLinks` (359): item 1 at the front. `left.hookModifiers` is one flat list for all the opening hooks (`wur al wamezem er …`), so each word goes to the first hook after it, by `at`. `src/parse/gloss-structure.ts` line 394 splits it that way.
  - A first hook of a later clause (`… xal wur al zalazun vezuvel.`) is a `discourse` hook unit in `readHook`, and its `wur` is dropped there too.
  - `LeftEdge`, `TurnWordMods`, `BodyClause` and `Clause` get a table where they are read.

## Facts

- The declarations C2 calls:
  - `read-parts.ts`: `type PartReaders<U> = { [K in keyof U]-?: (part: NonNullable<U[K]>) => void }`; `readParts<U extends object>(unit: U, readers: PartReaders<U>): void` (runs the readers in the table's order); `noMeaning(here: Here): (part: unknown) => void`; `readBy(_by: string): (part: unknown) => void`.
  - `read-terms.ts`: `modifier(word: LexWord, here: Here, into: Detail): void`; `addDetails(term: Term, details: Detail[]): void` (on a list, the words are SHARED); `hostedTerm(hosted: Hosted, here: Here, clause: Clause, frame?: Frame, hinge?: string): Term` (with `undefined` in, `undefined` out); `adjDetail(pkg: AdjectivePackage, here: Here, clause: Clause): Detail`.
  - `read-context.ts`: `detailOf(key: string, word: LexWord, kind: string, tables): Detail`; `unpick(holder: Detail, frames?: Frame[]): void`; `Link.details?: Detail[]`, which `coverage` counts as places.
  - `tree-words.ts`: `wordsUnder(value: unknown): LexWord[]`.
- Table idiom: a unit's parts are read into local variables by closures, then put together; see `npTerm` and `vpTerm`.
- `kindReference` and `barTerm`'s holder already name every field, with `noMeaning` for a holder's `modifiers` and `hosted`.
- The realizer throws `noRule` on a cite with a word on it (`a cite with a word on it`), as it does on a literal. No doc example has one.
- The solver leaves out a whole reading with any `unread` entry, a `dropped` one too (`src/interpret/translate.ts`), so these sentences answer *unknown* and never a wrong *yes*. A detail no row writes is reported alone, and the reading stays (`src/interpret/translate-dropped.ts`).
- Item 7: `yel war guzemel zazozon. wal.` and `yel war hahunom vowurol zazozon. wal.` read right; only an asked `war` or `wer` before a `/th/` word fails (`yel war thubom …`, `yel wer thubom …`), since the reply's full sentence leaves out the question's `/th/` words as the speaker's own (`fill-ask-jobs.md#short-replies`: "The speaker's own words are the act word … and the `/th/` words"). The reply's `/w/` word then has no word to stand on. What it should say is open: the stance back with the reply's word on it, or a `noRow` on the word. The page says that a `/w/` reply "describes one word of the sentence before", so the first follows it.
- Probe files: `tmp/scratch/items.txt` and `items2.txt` hold the seven sentences and 47 variants; read them with `node scripts/reading.mjs --file FILE`.
- Item 2's sentence with `galam` is refused by the parser now (`galam` is a hinge there); the test uses `gamezem`.

## Decisions settled

- **The general change or case by case** (the story's 1, autonomous): (a), one table per unit type that must name every field.
- **What a `/w/` word before a hook grades** (the story's 2, autonomous, *Following the design*): (a), a detail of the hook, for which the solver has no row. The premise that no page says so is wrong: `in-clause-hooks.md#hook-w` says "a hook takes one the same way a `/ɡ/` or `/h/` word does", on a front hook too (`welazem al zazozon vowurol`). What the graded hook claims, for the solver, is the question the idea takes, with the sentences of item 1.
- **What a place does with a part it has no meaning for** (the story's 3, autonomous): (a), a `noRow` on each word of the part, by `noMeaning`.
- **The words after a hosted join on `-r`** (autonomous, *Following the design*): SHARED, as after `zar` in a role (`joins.md#unspecified-member-r-phrase`, `list-structure.md#a-word-for-the-whole-list`), as `dd2a984b4` settled for `-l` and `-m`. An asked one (`blar` under a question) stays the blank with the words as its details.
