# Handoff: rulings-replies-and-stand-ins

**Status:** IN PROGRESS, 2026-12-31, phase 2 done and parked: C1 to C3 are built, C4 and C5 wait for three decisions of the user.
**Landable cut:** C3: the lines of C1, C2 and C3 in D1, D2 and D3 hold through it

## Work map

- D1 (every idea built or dropped): C1, C2 and C3 done; C4 and C5 open. `## Dropped` of the story holds the two lines phase 1 dropped.
- D2 (each sentence of the probe table is a test): open are the rows with `thobathel` and the one with `thomam` (C4). `glohevem blarm` is refused today and has no test yet (C5).
- D3 (no claim of the lines is pending, `claims` and `claims -- --solver` pass): both pass whole; two marks are left, both on `glohevem` (C5).
- D4 (own commit and ledger line): decision 2 done (`rulings-replies-and-stand-ins-1`); decisions 4, 5 and 6 in C4, `glohevem` in C5.
- D5 (`npm run engine-diff -- --diff`): C4, at its end.
- D6 (`npm run sweep -- --diff`): C4, at its end. After C3 it lost no answer; its one new line is `noRow reading:greeting`, the page's new example (a follow-up).
- D7 (`npm run round-trip -- --check`): C4, at its end.
- D8 (`npm run build`): C4, by the full `verify`.
- D9 (`npm test`): C4, by the full `verify`.
- D10 (`npm run verify -- --changed`): C4, by the full `verify`.

Clusters:

- C1 (D1, D2, D3): landable. Done.
- C2 (D1, D2, D3, D4: decisions 2 and 3): landable. Done.
- C3 (D1, D2, D3: *no, luckily* to a question with `zul`, `dul` or `bul`): landable. Done.
- C5 (D1, D2, D3, D4: `glohevem` before `blarm`): landable. Waits for decision 3 below.
- C4 (D1, D2, D4, D5, D6, D7, D8, D9, D10: decisions 4, 5 and 6 of the story): landable. Waits for decisions 1 and 2 below. Then the checks of the whole branch.

## Done items that hold

- none whole yet. Of D2, every row of the probe table but those of C4 and C5 is a witness, a claim or a test.

## Closed files

- `src/parse/enforce.ts`
- `src/parse/enforce-retired.ts`
- `src/parse/enforce-structure.ts`
- `src/parse/mark-context.ts`
- `src/parse/tokens.ts`
- `src/parse/types.ts`
- `src/parse/sentence-build.ts`
- `src/parse/grammar/modifier-rules.ts`
- `src/parse/construction-registry.test.ts`
- `src/parse/parse.test.ts`
- `src/interpret/read-terms.ts`
- `src/realize/acts.ts`
- `src/grammar/compounds.ts`
- `src/grammar/dependents/stand-ins.ts`
- `src/grammar/dependents/hinges.ts`
- `src/grammar/dependents/linkers.ts`
- `docs/grammar/beginner/dependents.md`
- `docs/grammar/intermediate/sentence-linkers.md`
- `docs/grammar/intermediate/conversation-length.md`
- `docs/grammar/advanced/stand-in-roles.md`

## Clusters left

In this order, both in one phase:

1. C5 (D1, D2, D3, D4). Under (a): `docs/grammar/intermediate/stand-in-vowels.md`, `src/grammar/dependents/stand-in-vowels.ts`, `docs/meta/design-decisions.md` (D-89), `data/lexicon-overlays.csv` (only if the gloss of `ohevem` has to name the exception), `src/parse/invalid-forms.test.ts`, `docs/backlog/agent-decisions.tsv`. Under (b): also the rule `blNoHost` in `src/grammar/clause/modifiers.ts` and its parser.
2. C4 (D1, D2, D4, D5, D6, D7, D8, D9, D10). Files: `src/interpret/reply-clause.ts`, `src/interpret/read-reply.ts`, `src/interpret/read-reply.test.ts`, `src/grammar/sakes/core.ts`, `src/grammar/fill-ask.ts`, `docs/grammar/beginner/fill-ask-jobs.md`, `docs/grammar/beginner/ought-for-a-sake.md`, `docs/backlog/agent-decisions.tsv`. When decision 1 is (b), only decision 5 and the checks are left.

## Open files

- `src/grammar/dependents/stand-in-vowels.ts`: the two `glohevem` claims on a `bl-` stand-in (lines 779 and 780) are `pending`. Under (a) they go or turn into `refused`, by `blNoHost`.
- `docs/grammar/intermediate/stand-in-vowels.md`, `#stand-in`: *`gohevem` right after it or `glohevem` right before it* (line 120 on) must except a `bl-` stand-in under (a), next to the sentence C1 added (*A hinge's stand-in takes the marker too: …*, line 128).
- `src/interpret/reply-clause.ts`, `src/interpret/read-reply.ts`: C3 is in; the carried *should* is left.
- `docs/grammar/beginner/fill-ask-jobs.md`, `#short-replies`, line 310: *The speaker's own words are the act word … and the `/th/` words* gains the exception of a *should* the question asks about.
- `src/grammar/fill-ask.ts`: `reading.shortReply` (line 40) states the carried *should* with C4.

## Facts

- **The reply reader:**
  - `src/interpret/reply-clause.ts`: `function carries(unit: Unit): boolean` (line 77, *not a `/th/` word*), `function denyVerb(build: Build, src: Clause, vul: LexWord | undefined): Clause[] | undefined` (line 312), `function affirmNoun(build: Build, clause: Clause, blanks: Ctx["blanks"]): boolean` (line 326, new: takes a noun's one denial off in the tree), `function rebuiltClause(build: Build, chain: readonly Clause[], lead: readonly Unit[], dependent: Clause["dependent"], hostWord: LexWord | undefined): Clause | undefined` (line 418), `export function replyReader(result: ParseResult, ctx: Ctx, read: ReadClause)` (line 464).
  - `src/interpret/read-reply.ts`: `function carries(frame: Frame, edge: Set<LexWord>): boolean` (line 85), `export const aboutOwnNo = (result: ParseResult, ui: number, bi: number, said: Reading): boolean` (line 517, new: a reply of `/th/` words right after its speaker's own *no*), `export function underNo(result: ParseResult, ui: number, bi: number, reading: Reading, said: Reading): OwnNo | undefined` (line 530).
  - A clause is rebuilt in the tree first (`replyReader`), and by splicing readings (`rebuildReplies`, read-reply.ts) only where the tree has no place, so what carries changes in both `carries`.
- **The *should* row.** In `src/grammar/sakes/core.ts` the sake family's variant `prescription` (`word: { stanceVowel: ["front"] }`, `traits: { layer: "claim" }`) is what is claimed and asked; the forms `lexReading:sake` (line 52) and `overlay:sake:stance` (line 55) say `inShortReply: "dropped"`.
- **The page on what is asked:** *The *should* is then what you ask about* (`ought-for-a-sake.md`, line 122).
- **A should beside a denial.** The solver has no row for it (`zazozon thawethem vowurol vul.`; follow-up of 2026-12-29 on `prescriptionOf` in `src/interpret/translate-sake.ts`). The `vul.` of decision 1 only needs *unknown* to `zazozon vowurol.`, by the probe table.
- **Claims.** A changed claim of `stand-in-vowels.md#stand-in` or `fill-ask-jobs.md#short-replies` needs the second reader once more: `npm run grammar-rows -- --claims --brief DIR PAGE#ID…`, then `--confirm-claims PAGE#ID…`.

## Decisions settled

- The story's decisions 1, 2, 3 and 5 as its `## Decisions settled` picks them, but for the `glohevem` line of decision 1. Decision 2 is in the ledger; decision 5 (MAY does not carry) is review later, and C4 gives it its commit and ledger line.
- Phase 1 had accepted decisions 4 and 6 and `glohevem` at high confidence, and had raised 6 from medium for it. Phase 2 took that back before anything was built on it: `agent-ideas.md#settled-decisions` keeps a blocking decision for the user at any confidence, the story's **Audit:** names these, and the priority the user gave the story answers none of them.
- `welazem` counts every compound, sake word, label word and restrictor on `/ɡ/` or `/h/` as a word it may describe, so `yel zazozon guzemel hual vowurol. wamezem.` is refused now, with two such words. Autonomous, Stated by an owner (`fill-ask-jobs.md#short-replies`).
- `hezem` before a rank or a code is refused by the same row as before a noun (`retiredDespiteHinge`, D-76). Autonomous, Following the design.
- A *no, luckily* after a sentence that denies two nouns, or a list of nouns, stays as it was read: it takes back no one denial. Autonomous, Following the design.
- The page's example of a bid that opens a sentence is `SELFxun zalazun vezuvel.`, since `er` is taught later; the probe table's sentence is the row's witness. Autonomous, Writing.

## Decisions for the user

1. **Whether a *should* carries into a short reply.** After `yel zazozon vowurol thobathel.` (*Should Azozon walk, for my health?*), the reply `hanurul.` now says that he does walk at night, and `vul.` that he doesn't walk: claims nobody made. This is the story's decision 4. It touches *sakes, gratitude and oughts* (`purpose.md#sakes-gratitude-and-oughts`).
   - (a) Yes, when the question asks about it: `hanurul.` is *he should walk at night*, and `vul.` is *he shouldn't*.
   - (b) No, as today: the reply drops the *should* with the other `/th/` words, and says that he walks at night.

   **Class:** blocking, Language goals.
   **Recommendation (high):** (a). The page says that the *should* is what such a question asks about, so a reply without it answers another question, and a learner who answers *At night* is heard to claim a walk.
2. **Whose sake a carried *should* serves.** It matters only if the *should* carries. `thobathel` with no `/b/` beside it is for the health of whoever says it. This is the story's decision 6.
   - (a) The asker's, as in the question: `vul.` is *he shouldn't, for your health*.
   - (b) The replier's, as a new `thobathel` would have it: `vul.` is *he shouldn't, for my health*.

   **Class:** blocking, Language goals.
   **Recommendation (medium):** (a). The reply takes up the words of the question, and *I* and *you* in it already keep the people they pointed to (`fill-ask-jobs.md#short-replies`). That sentence speaks of person words and not of a sake with no holder said, so (b) is still defensible.
3. **Whether `glohevem` goes before a `bl-` stand-in.** The page and D-89 of `design-decisions.md` let `glohevem` stand right before any `-rm` stand-in, but the parser refuses `zazozon vowurol hewem glohevem blarm zalazun vehohel.`, since no `bl-` noun takes a `gl-` word before it. An agent settled that rule, so it is no answer of yours to D-89. This is a line of the story's decision 1.
   - (a) The page and D-89 except a `bl-` stand-in, and the learner says `hewem blarm gohevem`, which parses.
   - (b) The parser takes `hewem glohevem blarm` too, and the rule on `bl-` nouns gets this one exception.

   **Class:** blocking, Contradiction.
   **Recommendation (high):** (a). `clause.md#extra-nouns` has the `bl-` word come right after its host, and `blarm gohevem` already says the same, so a learner loses no meaning and keeps one rule for `bl-` words.
