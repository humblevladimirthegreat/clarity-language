# Handoff: solver-truth-check

**Status:** IN PROGRESS, 2026-12-24, phase 1: preflight only, parked on two decisions before the first edit.
**Landable cut:** none (no cluster is built yet).

Builds `solver-testing.md#truth-check` and `#truth-rule`. No code, data or page has changed.

## Work map

- D1, the `truth` field, its type, the row check, the respelling and the type test: C1, open
- D2, a `truth` on the row of each target word: C3, open; the *except* rules wait for decision 1 and the *or* rules for decision 2
- D3, the command: C2, open
- D4, an `unknown` as a gap or a difference: C1, open
- D5, the import test: C1, open
- D6, a `truth` wrong on purpose is caught: C1, open
- D7, one sentence for each rule in `npm test`, and a kept result for each rule: C2, open
- D8, each difference on a line of `solver-testing.md#known`, and its mark: C3, open
- D9, the section of `docs/meta/solver.md`: C4, open
- D10, `npm run build`: C4, open
- D11, `npm run verify -- --since origin/main`: C4, open

Clusters:

- C1 (D1, D4, D5, D6): landable.
- C2 (D3, D7): landable.
- C3 (D2, D8): landable.
- C4 (D9, D10, D11): landable.

Forecast: C1 about 65k (`outline --cluster`), C2 about 50k, C3 about 70k by the row ranges below, C4 about 40k. That is two more phases after this one, so `size` 3 stands.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1, the type and the checker** (D1, D4, D5, D6).
   - `src/grammar/types.ts:854-1011`: `truth?: TruthRule[]` beside `solve` (line 990), with `Truth` and `TruthRule` before the row type.
   - `src/grammar/check.ts:101-205` and `src/grammar/check.ts:848-988`: a rule's quote is whole sentences, its filled pattern parses, and its pattern and its truth use the same gaps.
   - `src/lint/claim-sentences.ts:11-29`: `quoteProblem` already holds a claim's quote to whole sentences; let it take a cite so that both use it.
   - New: `src/truth-check/` (the small worlds, the count, the comparison) with its tests. A test under `src/retie/` shows a pattern respelled.
2. **C2, the command and the kept results** (D3, D7).
   - Models to follow: `scripts/claims.ts` (the command), `scripts/lib/claims-run.ts` (a key for each claim, kept passes, `parserKey`) and `src/grammar/claims-solved.test.ts` (asking the solver in a test).
   - New: `scripts/truth-check.ts`, its library under `scripts/lib/`, the `package.json` script, and the short test. It is no build job (`solver-testing.md#when`).
3. **C3, the rules and the known marks** (D2, D8). The rows, by line range:
   - `src/grammar/joins/lists.ts:43-104` *and*, *just*, *only*; `src/grammar/joins/lists.ts:106-125` *or*, exactly one; `src/grammar/joins/lists.ts:129-228` *not*, a denied list
   - `src/grammar/joins/structure.ts:463-480` *or*, at least one
   - `src/grammar/joins/clauses.ts:76-173` *every*; `src/grammar/joins/universals.ts:97-131` *no K*
   - `src/grammar/restrictors/core.ts:28-94` *only when*, *never*, *always*
   - `src/grammar/hooks/in-clause.ts:72-149` *instead* and *except* between two phrases; `src/grammar/hooks/discourse.ts:472-503` and `src/grammar/hooks/discourse.ts:526-555` the same at the front of a sentence
   - `docs/backlog/epics/solver-testing.md:98-145`: a line for each new difference
   - the sentence each decision adds to its page: `docs/grammar/beginner/hooks.md:166-209` for decision 1, `docs/grammar/beginner/joins.md:889-896` for decision 2
4. **C4, the docs and the landing** (D9, D10, D11). `docs/meta/solver.md` gets a section on the truth check after `#word-test`, `docs/meta/grammar-tables.md:7-85` names the field, and the story lands.

## Open files

None.

## Facts

**Read pages without their row blocks.** Each page's generated `grammar-rows` block prints its rows' `solve:` lines, so a raw read of a section shows the solver's encoding, which the story says not to read first. Use `npm run -s outline -- --prose PAGE#ID`. Phase 1 saw the `solve:` lines of `joinSeries.and`, `joinSeries.not`, `joinSeries.everythingBut` and `word.reading.restrictor` this way. The drafts below were written from the prose, so check those four rows' rules against their quotes once more before they go in.

**The one solver call.** `follows(log, question, { lexicon: tables, asker: "speaker" })` from `src/interpret/solve-questions.ts` returns an `Answer` with `verdict` (`yes`, `no`, `unknown`, `both`, `beyond`, `refused`) and `left`, the parts reported left out. So the checker needs no import of `translate*`. `buildLog` and `readQuestion` come from `src/interpret/log.ts`, `warmSolver` from `src/interpret/solve-warm.ts`.

**Gap spelling.** `{A}` and `{B}` for people (filled as `/z/` names), `{P}` and `{Q}` for acts (`/v/`), `{K}` for a kind (`/ɡ/`), `{T}` for an occasion (`/h/`). A capital in braces is the spelling `rewritableClass` (`src/retie/source.ts`) takes as Ageben, so `retie-docs` rewrites the pattern; `zA`, `{who}` and `{act}` are not rewritten. All 36 drafted patterns parse when filled with `zazozon`, `zalazun`, `vowurol`, `vozuyel`, `geyel`, `herulal`.

**The small world.** Three people, three acts, and two times (the occasion and another); the time a plain sentence is about is one of the two; each person is in the kind or not. A pattern names at most two people and two acts, so one of each is always unnamed. That stops *A and B walk* from counting as *everyone walks*. For each pair of sentences, only the facts that either truth reads need listing: at most about 12 yes-or-no facts.

**The type needs one more member** than `solver-testing.md#truth-rule` lists: who is in a kind, for `{A} {K}.`

**Drafted rules, from the pages.** *Plain* is the time a plain sentence is about.

| Row | Pattern | True when | Page |
|---|---|---|---|
| `joinSeries.and` | `{A} {B} zal {P}.` | A and B do P, and nobody else does | `joins.md#join-endings` |
| `joinSeries.and` | `{A} {P} {Q} val.` | A does P and Q, and no other act | `joins.md#join-endings` |
| `joinSeries.and` | `{A} {B} zam {P}.` | A and B do P; others are open | `joins.md#and-lists-a` |
| `joinSeries.and` | `{A} zal {P}.`, `{A} {P} val.` | *just*, *only*: A does P, and nobody else does (A does no other act) | `joins.md#standalone-phrase`, `restrictors.md#only-when-never-hal` |
| `joinSeries.and` | `zal {P}.` | nobody does P | `joins.md#standalone-phrase` |
| `joinSeries.orExactlyOne` | `{A} {B} zel {P}.`, `{A} {P} {Q} vel.` | exactly one of the two; the unlisted wait for decision 2 | `joins.md#choice-e`, `set-joins.md#and-or-and-denying-a-whole-list` |
| `joinSeries.andOr` | `{A} {P} {Q} vael.`, `{A} {B} zael {P}.` | at least one of the two; the unlisted wait for decision 2 | `set-joins.md#and-or-and-denying-a-whole-list` |
| `joinSeries.not` | `{A} {P} vul.`, `{A} zul {P}.` | A does not do P | `joins.md#negation-u` |
| `joinSeries.not` | `{A} {B} zul {P}.`, `{A} {P} {Q} vul.` | neither | `joins.md#negation-u` |
| `joinSeries.not` | `{A} {P} {Q} val vul.`, `{A} {B} zal zul {P}.` | not both | `set-joins.md#and-or-and-denying-a-whole-list` |
| `joinSeries.not` | `{A} {P} {Q} vel vul.` | both or neither | `set-joins.md#and-or-and-denying-a-whole-list` |
| `joinSeries.not` | `zual {K} zul {P}.` | some K does not do P | `universals-domains.md#not-every` |
| `scope.joinSeries.not.kind` | `zul {K} {P}.` | no K does P | `universals-domains.md#universals-domains-generics` |
| `joinSeries.everythingBut` | `zual {P}.` | everyone does P | `joins.md#everything-ua` |
| `joinSeries.everythingBut` | `zual {K} {P}.`, `zual {K} {P}. {A} {K}.` | every K does P (and A is a K) | `universals-domains.md#universals-domains-generics` |
| `joinSeries.everythingBut` | `{A} zual {P}.` | everyone but A does P; A waits for decision 1 | `joins.md#everything-ua` |
| `word.reading.restrictor` | `{A} {P} {T} hal.` | A does P at T and at no other time | `restrictors.md#only-when-never-hal` |
| `word.reading.restrictor` | `{A} {P} hal.` | at no time | `restrictors.md#only-when-never-hal` |
| `word.reading.restrictor` | `{A} {P} hual.` | at every time, the plain one too | `restrictors.md#always-hual` |
| `word.reading.restrictor` | `{A} {P} {T} hual.` | at every time but T; T is open | `restrictors.md#always-hual` |
| `hookJob.clause` | `{A} el {B} {P}.`, `{A} {P} el {Q}.` | *instead*: the second, and not the first | `hooks.md#instead-el` |
| `hook.replace` | `{A} {P}. el {B} {P}.` | B does P; whether A does is open | `hooks.md#discourse-hooks` |
| `hookJob.clause` | `zual ul {A} {P}.` | everyone else does P; A waits for decision 1 | `hooks.md#except-ul` |
| `hook.except` | `zual {P}. ul {A}.` | everyone else does P; A waits for decision 1 | `hooks.md#discourse-hooks` |

The checker itself also asks the plain `{A} {P}.` as a question.

**Differences seen in a first probe,** none reported left out: `zual vowurol.` answers `unknown` to `zazozon vowurol.`; `zazozon zal vowurol.` and `zazozon zalazun zal vowurol.` answer `unknown` to `zahelan vowurol.`; `zazozon vowurol val.` answers `unknown` to `zazozon vozuyel.`; `zazozon zual vowurol.` answers `unknown` to `zalazun vowurol.` These are not yet in the epic's table.

**Gaps seen:** `zual geyel zul vowurol.` and `zual ul zazozon vowurol.` are reported left out (`noRow joinSeries:everythingBut`). `zual geyel ul zazozon vowurol.` does not parse, so *every K except A* has only the form with the hook at the front of the next sentence.

Approach check: preflight: kept, each rule is a page's own sentence turned into data, and the one checker is the general change.

## Decisions settled

- **A closed *and* list shuts everyone else out** (autonomous, following the grammar, high). `joins.md#join-endings`: *Pinned -l: the claim is exact and the list is complete. `zazozon zalazun zal` is Azozon and Alazun, and nobody else.* So *Azozon and Alazun walk* and *Ahelan walks* clash.
- ***Instead* between two phrases denies the first** (autonomous, following the grammar, high). `hooks.md#instead-el`: *B, on the right, is what really belongs in that role.* The epic's table agrees.
- ***Instead* at the front of a sentence withdraws the claim before it and does not deny it** (autonomous, following the grammar, medium). `hooks.md#discourse-hooks`: *After `al` you stand behind both claims. After `el` the new claim replaces the old one.*
- **A bare *everyone* covers each person the talk names** (autonomous, following the grammar, medium). `hual` works like `zual` and covers *whatever time a plain sentence is about* (`restrictors.md#always-hual`).
- **A world may hold no member of a kind** (autonomous, code shape, medium). No page says that *every cat* claims there is a cat.
- **The `truth` type gets a member for who is in a kind** (autonomous, code shape, high).

## Decisions for the user

1. **Whether *except* denies the one it takes out.** After *everyone walks, except Azozon*, does Azozon not walk, or does the sentence not say? `hooks.md#except-ul` says only that the claim *holds for A with B taken out*. For times the pages do say: `restrictors.md#always-hual` has the excepted times *left out, not denied*, and *English except when often hints that he doesn't; in Ageben that is context*. The table in `solver-testing.md#known` expects `no` in four lines with `ul`. The solver's `yes` is wrong either way.
   - (a) Left open everywhere, as with `hual`: the right answer about Azozon is `unknown`. `hooks.md#except-ul` and `joins.md#everything-ua` each gain a sentence saying so, and the four lines of the table change to `unknown`.
   - (b) The hook `ul` denies him, and `zazozon zual` and `hual` leave him out. `hooks.md#except-ul` gains a sentence saying so.
   - (c) `ul` and `zazozon zual` both deny him, and only `hual` leaves its times open. Both pages gain a sentence.

   **Class:** blocking, Language goals.
   **Recommendation (medium):** (a). A learner keeps one rule for every *except*. The page's own example already denies Alazun in words when it means to: `zuvayal vowurol. ul zalazun vowurol vul.` The class was unclear, so it takes the stricter one: the story sends an open truth to the user, and the epic's table and the pages point different ways.
2. **Whether a closed *or* or *not* list speaks of people it does not name.** `joins.md#join-endings` says of every join that `-l` makes the list complete, but its only example is *and*. So take `zazozon zalazun zel vowurol.` (*either Azozon or Alazun walks*): does Ahelan not walk, or does the sentence not say?
   - (a) A closed *or* list (`zel`, `zael`) shuts everyone else out, as *and* does, and a denied list (`zul`) says nothing of the others.
   - (b) Only *and* shuts the others out: *or* and *not* say nothing of them.
   - (c) Every closed list speaks of the rest: `zel` shuts them out, and `zazozon zul vowurol.` also says that everyone else walks.

   **Class:** blocking, Language goals.
   **Recommendation (medium):** (a). What a closed list commits a speaker to is a theme of `purpose.md#open-and-closed-lists`, which says that its items are *the only ones in play*, so a false *either … or* shows up as a wrong claim. For *not*, `joins.md#negation-u` says the denial *reaches only the items in its list, and the rest of the sentence stands*. `joins.md#join-endings` gains an example with `zel`.
