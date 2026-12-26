# Rulings on lists, *before* and *instead*

**Status:** IN PROGRESS (2026-12-26, phase 1 done: decisions 1, 2, 3 and 5).
**Landable cut:** C1: the parts of D1, D2, D3, D4 and D6 for decisions 1, 2, 3 and 5 hold through it; no whole Done item yet.

## Work map

- D1 (every idea is built or dropped): decisions 1, 2, 3 and 5 are built; 4 in C2, 6 in C3. All of the ideas' points hold, none dropped.
- D2 (each decision in a sentence on its page, its row holds the reading): 1, 2, 3 and 5 hold; 4 in C2, 6 in C3.
- D3 (each row of the probe table is a test): the rows marked 1, 2, 3 and 5 are in `src/interpret/translate-closed.test.ts`; the rows marked 4 in C2, 6 in C3.
- D4 (`npm run truth-check` passes, none of the sentences of decisions 1 to 5 a question of reach): the default run had 0 differences and 0 questions of reach on C1 before its last fixes of `translate-reading.ts` and `translate-phrase-hooks.ts`, which count and report a replaced list and were not followed by a new default run. It also draws a sample: asked by name, `zazozon abam zalazun vowurol hruwul.` is still a question of reach. C2 settles it and runs the check again.
- D5 (`realize -- view` writes decision 6's sentence back): C3.
- D6 (each decision has its own commit and ledger line): lines 1 to 4 are in the ledger; 4 in C2, 6 in C3.
- D7 (`npm run engine-diff -- --diff`): after C3.
- D8 (`npm run round-trip -- --check`): after C3.
- D9 (`npm run build`): after C3.
- D10 (`npm test`): after C3.
- D11 (`npm run verify -- --changed`): each cluster's check; C1's passed as `verify -- --since` its first commit.

- C1 (D1, D2, D3, D4, D6): landable. Done.
- C2 (D1, D2, D3, D4, D6, D11): landable. Decision 4.
- C3 (D1, D2, D3, D5, D6, D7, D8, D9, D10, D11): landable. Decision 6, then the end of the story.

Forecast: two phases, the story's size. C2 is about 60k, C3 about 40k, then the closing checks.

## Done items that hold

None whole; the map says which parts hold.

## Closed files

- `docs/grammar/beginner/joins.md`
- `docs/grammar/beginner/hooks.md`
- `docs/grammar/intermediate/verb-and-stance-joins.md`
- `docs/grammar/english.md`
- `src/grammar/joins/lists.ts`
- `src/grammar/hooks/in-clause.ts`
- `src/grammar/hooks/core.ts`
- `src/interpret/translate-closed.test.ts`
- `src/interpret/translate-phase.ts`
- `src/interpret/translate-reading.ts`
- `src/interpret/translate-phrase-hooks.ts`

## Clusters left

- C2 (D1, D2, D3, D4, D6, D11): decision 4. `docs/grammar/intermediate/same-role-words.md` (`#same-role-words`), `src/grammar/relations/same-role.ts:64-125` (row `token.sameRole`), `src/interpret/translate.ts:905-945`, `src/interpret/translate-members.ts:95-265`, `src/interpret/translate-members.test.ts`, `src/truth-check/pairs.ts` (`inside`), `src/truth-check/pairs.test.ts`.
- C3 (D1, D2, D3, D5, D6, D7, D8, D9, D10, D11): decision 6. `docs/grammar/intermediate/list-structure.md:128-200`, `src/grammar/joins/structure.ts:251-306` (row `shared.distribute`), `src/parse/scope.ts:505-550` (`sharedHookJoin`), a reader test and a realizer test; then the end of the story.

## Open files

- `src/truth-check/pairs.ts`: `inside()`, a branch for a same-role word's two members under *not yet*, *almost* and a denial (C2). The branch for *instead* at its top (`isOneSentence(outer.rule.says)`) is the model.
- `src/truth-check/pairs.test.ts`: a test beside `*instead* replaces every item of an and-list …` (C2). `only(pair, ...asked)` gives the one right answer to each question.
- `src/interpret/translate.ts`: line 934, `memberClaimsOf` is not asked under `ctx.deny` (C2).
- `docs/grammar/intermediate/list-structure.md`: `#a-word-for-the-whole-list`, a sentence with the example `zodozel zogozel zal gegunum blazozon om blahelan vowurol.` after the `gegunum` pair (C3). `#respectively` is done.
- `src/grammar/joins/structure.ts`: row `shared.distribute`, a cite, an `agentText` and the example as an `accept` (C3). `#respectively`'s text is done.

## Facts

- **Decision 4, the solver today.** Under *not yet* the program has only `holds(neg(T))` and `holds(notyet(T))`, where T is the claim with its `dt("lexReading:sameRole","abam",…)`; *almost* writes B's claim and A's own without the word through `memberClaimRows` (row 76) and `marginRows` (row 94). `ctx.deny` is set for *not yet* and *no longer* (`lapsed`, `src/interpret/translate-phase.ts`).
- `export function memberClaimsOf(claim: Claim): MemberClaims | undefined`, `export function memberClaimRows(tr: Translator, reading: Reading, found: MemberClaims, source: string, ctx: Ctx, { one, set }: MemberClaimOf = {}): void`, `export type MemberClaim = { claim: Claim; word?: { detail: Detail; a: Term }; member?: { term: Term; part: string } }`, all in `src/interpret/translate-members.ts`. `poolClaim(tr, reading, text, claim, sign)` pools a claim, `-1` for a denied one.
- **Never and a denial beside *before*, not built, for C2 to settle.** `joins.md#negation-u` says that a denial "reaches only the items in its list, and the rest of the sentence stands", and after the verb "it denies the walking", which the two share: decision 4's sentence fits it, so `vul` would answer *no* to both. `restrictors.md#only-when-never-hal` says that with bare `hal` "there's no time when the claim holds", the claim being the two in that order: its own page says otherwise, so *never* stays *unknown*. *No longer* (`huvum`) is on the page of *not yet* and has the same `ctx.deny`.
- **Where the sentence of decision 4 can show an example.** `already-still-yet.md` comes before `same-role-words.md` in the reading order, and `special-values.md` (`hruwul`) after it: `thelom` can be shown, `hruwul` cannot.
- **Between two verbs** (`zazozon vowurol abam vozuyel thelom.`) both acts are *unknown* today, and the pair check agrees. The two share the stance there, so the sentence of decision 4 is about them too.
- **Truth rules.** `GAPS` has two people and two acts; `zuwen` (`S`) can stand for a third person. A rule with several closed lists in it made 12 questions the solver can't answer, so the rules of decisions 1 and 3 say no more than their sentence. A pattern that is a rule leaves the pairs.
- **Decision 6.** `export function sharedHookJoin(before: Unit, job: Extract<Unit, { kind: "hook" }>["job"]): LexWord | undefined` (`src/parse/scope.ts:519`) lets a genitive past the list's `/ɡ/` words only (`pastAdjectives`: every word after the join is `ROLE.adjective` or `ROLE.nextDescriber`), so the `bl-` word of `gegunum` stops it. Its callers are `src/interpret/read-units.ts:318` and `:468`, and `src/parse/gloss-structure.ts:285`. The gloss already puts `[used-by | bl-Ahelan]` on the list; the reader puts it on Azozon, and the realizer gives `gap:noSpell`. A plain `/ɡ/` after the pair stays the `bl-` noun's (`list-structure.md`, *A plain `/ɡ/` after that SHARED pair describes its `/b/`*).
- **An agent summary sentence** on a stage page needs its place in the page's `order` list (`src/grammar/**`, `[summary]`), or `grammar-rows -- --check` fails.
- `node_modules` of this worktree is its own install, since the shared one lacked `xstate`; the baseline `tmp/state/verify-baseline.json` was built after it, with the harness record.

## Decisions settled

- Decisions 1, 2, 3 and 5 of the story, review later, by its picks (ledger lines `rulings-lists-before-instead-1` to `-4`).
- Decision 5's sentence covers a denial (`vul`), *never* and *no longer* beside *instead* too, autonomous (combining readings): the story says that the solver already answers so.
- *Not yet* over a list in the place *instead* gives (`zazozon el zalazun zam vowurol thelom.`) has no row, as over any list, autonomous: the solver said that Alazun walks.
