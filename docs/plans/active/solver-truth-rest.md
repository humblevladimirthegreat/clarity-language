# solver-truth-rest: the handoff

**Status:** IN PROGRESS, 2026-12-25, phase 2 done.

**Landable cut:** C8: D2 and D4 hold through it, and every line has a rule or a reason.

## Work map

`npm run solve-rows` lists 101 lines. Each now has a `truth` or a reason: `npm run grammar-rows -- --check` counts 180 rules and no line with neither. What is left is the differences those rules show, and the pairs.

- D1 (a `truth` or a reason on every line, and the row check fails a row with neither): every line has one (D1a to D1f, C2 to C7); C13 turns the check on.
- D2 (a reason says what is not true or false of a small world): holds, C2 to C7.
- D3 (the full run, pairs included, prints no difference that is not fixed, a story or a question): C9 to C13.
- D4 (`docs/meta/solver.md#adding-a-row` and `docs/meta/grammar-tables.md`): holds, C1.
- D5 (`npm run build`): C13.
- D6 (`npm run verify -- --since origin/main`): C13.

Clusters:

- C1 (D4): landable, done.
- C2 (D1a, D2): landable, done.
- C3 (D1b, D2): landable, done.
- C4 (D1c, D2): landable, done.
- C5 (D1d, D2): landable, done.
- C6 (D1e, D2): landable, done.
- C7 (D1f, D2): landable, done.
- C8 (D3): landable, done. What a question asks (`asks`), facts that are acts, two page sentences.
- C9 (D3): landable. Phase words, *used to*, imagined scenes.
- C10 (D3): landable. Motives, holders, hedged links.
- C11 (D3): landable. Conditions, definitions, *whereas*, linkers.
- C12 (D3): landable. Exceptions, role compounds, lists, acts on `/ɡ/`, counts.
- C13 (D1, D3, D5, D6): landable. The pairs, the marks and stories, the check turned on, the epic's text, the landing.

## Done items that hold

- D2: C2 to C7, the `noTruth` entries of the rows.
- D4: C1, `docs/meta/solver.md` and `docs/meta/grammar-tables.md`.

## Closed files

- `src/truth-check/truth.ts`
- `src/truth-check/world.ts`
- `src/truth-check/rules.ts`
- `src/truth-check/compare.ts`
- `src/truth-check/truth-check.test.ts`
- `src/truth-check/facts.ts`
- `src/grammar/types.ts`
- `src/grammar/stamp.ts`
- `src/grammar/every-program.ts`
- `src/grammar/restrictors/core.ts`
- `scripts/truth-check.ts`
- `scripts/lib/truth-check-run.ts`
- `docs/meta/solver.md`
- `docs/meta/grammar-tables.md`
- `docs/grammar/beginner/can-and-cant.md`
- `docs/grammar/intermediate/rank-joins.md`

## Clusters left

1,074 differences are left without the pairs, listed under C9 to C12 by cause, each with its shortest line (`statement ? question`: solver / count) and how many it covers. C9 to C12 change the solver in different files, so they are leaves at once (`worker`, a strong model at high effort). A leaf fixes what the page settles, with a test in `src/interpret/translate-*.test.ts`; it changes a truth only where the page says otherwise, and reports what a comment gives as the user's decision, or what is not small. The places named are guesses from reading, not traced. Each cause left goes to C13 as a story or a question.

1. C9 (D3). `src/grammar/residue/phase.ts` (row `overlay.already.adverb`, its `rules` and `table.program`, which say the opposite today), `src/interpret/translate-phase.ts`, `src/interpret/translate-climate.ts`, `src/interpret/log.ts`.
   - *No longer* denies nothing now, 222: `zazozon vowurol huvum. ? zazozon vowurol.` unknown / no, and `zazozon vowurol. ? zazozon vowurol huvum.` unknown / no. A later *no longer walks* must still stand beside an earlier *walks*, with no clash. Fixing it takes its mark off (`src/truth-check/known.ts`) and its line out of the epic.
   - *Already* after a plain claim, 132: `zazozon vowurol. ? zazozon vowurol havem.` unknown / yes. *Still* after *always*, 1: `zazozon vowurol hual. ? zazozon vowurol hawum.` unknown / yes. A goal rule such as ability's `holds(able(open, T)) :- holds(T), abl(T)` would do.
   - *Always used to* beside *never*, 2: `zazozon vowurol hal. ? zazozon vowurol hual helam.` unknown / no.
   - An imagined scene asked bare, 3: `zazozon vowurol theyum. ? zazozon vowurol theyum.` unknown / yes; with `yel` it is yes (`suppositionLink` links only a reading with a question word).
2. C10 (D3). `src/interpret/translate-sake.ts`, `src/interpret/solve-questions.ts`, `src/interpret/translate-links.ts`.
   - A motive asked, 263 and 2 under a holder: `zazozon vowurol. ? zazozon vowurol thawethom.` unknown / yes (`for-a-sake.md#whose-stake`: "a question or a command asks only about the act").
   - A holder's view asked with MAY, 4: `zazozon vowurol theyomalazun. ? zazozon vowurol thomamalazun.` unknown / yes. A holder's imagined scene asked of itself, 1.
   - A hedged link asked of itself, 2 (`questionMay` takes a MAY right before a hinge as the whole question's).
   - *Respectively* matched without its subjects, 5: `zazozon zalazun zam vowurol vozuyel wubam vam. ? zazozon zahelan zam vowurol vozuyel wubam vam.` yes / unknown.
   - A question with a dropped part answered yes, 6: `zual vowurol. ? zazozon gan vowurol.` yes / unknown.
   - An open exception solved as a closed one, 60: `zual vowurol. um zazozon vowurol vul. ? zalazun vowurol.` yes / unknown (`excepted` in `translate-links.ts`; `discourse-hooks.md#discourse`: "`um …` gives one exception among others").
3. C11 (D3). `src/interpret/translate-facts.ts`, `src/interpret/translate-conditions.ts`.
   - A conditional never matched with the same one said the other way round, 6: `zazozon vowurol thohem blarl zalazun vozuyel. ? zalazun vozuyel thebem blarl zazozon vowurol.` unknown / yes (`conditionalPairs`).
   - A definition does not give the general claim, 1: `zual geyel gebayol thewum blarl zeyer vozuyel. ? zual gebayol vozuyel.`
   - *Whereas* asked after its two facts, 30: `zazozon vowurol xan zalazun vozuyel. ? zazozon vowurol hezem blarl zalazun vozuyel.` unknown / yes ("sets two facts side by side and expects nothing either way").
   - *Because* and *result* asked after `xahom`, 7: unknown / yes. The rules take the two for one link (`reason`); where the pages tell them apart, the rule is what to change.
4. C12 (D3). `src/interpret/translate-numeric.ts`, `src/interpret/translate-reciprocal.ts`, `src/interpret/translate-body.ts`, and the rows they serve.
   - An act on `/ɡ/` does not give the act, 54: `zalazun gowurol. ? zalazun vowurol.` unknown / yes (`predication.md#in-progress`: "*Is walking* tells you that Azozon walks").
   - A compound resumed on `-r`, 53: `zazozon vowurol. zwuzowuror vozuyel. ? zazozon vozuyel.` unknown / yes.
   - A role compound as what is said of someone, 52: `zual gwedanam blazozon vowurol. zalazun gwedanam blazozon. ? zalazun vowurol.` unknown / yes. *Everyone* asked of a narrower set, 2: `zual vowurol. ? zexual blohahal vowurol.` unknown / yes.
   - An act with a reach beside a closed list, 8, and *can* after it, 20: `zazozon vowurothul. ? zazozon vowurol hodaxal.` unknown / yes.
   - Two counted members not told apart, 4; an unsaid doer and *nobody*, 3; `hewul` gives `hewum`, 2; `abam` and `alam` as converses, 2; the top of a scale and a ranking of two, 8: `zazozon zol gamahum. ? zalazun zol gamahum.` unknown / no.
   - *Two walk* gives *there are two*, 1: `zebayolx gradol vowurol. ? zebayolx gradol vuzuvem.` yes / unknown.
5. C13 (D1, D3, D5, D6). `src/truth-check/pairs.ts`, `src/truth-check/known.ts`, `src/truth-check/row-check.ts`, `scripts/grammar-rows.ts`, `docs/backlog/epics/solver-testing.md`.
   - Settle or ask first: an aside's own content is dropped, 74 (`yal zazozon vowurol th(zalazun vozuyel). ? zalazun vozuyel.` unknown / yes; `spans.md#asides-th` says "with none it's a statement", and `dropAsides` drops it on purpose); whether *every K* says there is a K, 26 (`zual vowurol. ? zebayol vowurol.` yes / unknown, no page says); the speaker told apart from a named person, 15 (`zal vowurol. ? zayam vowurol.` unknown / no) and what `zayam` asks; a compound's head kind, 2, which the solver gives only with `widen` on (`src/truth-check/ask.ts` could ask with it).
   - Then the pairs: 46,925 sentences, never yet run with the new rules. The plain part alone asks 205,320 questions in 510 s with `--jobs 8`, so settle which pairs stay in (the new rules with a few chosen ones, say) before running them.
   - Then a story in the epic with one reproduction line and no priority for each cause left, and its mark; the user's questions into the idea `what-a-closed-list-and-instead-reach.md` or one like it; `neither` made findings of the row check beside `truthsWrong`, with a test; what the rules showed, in the epic; the landing.

## Open files

- `src/truth-check/known.ts`: one mark, *no longer* said (81 and 7 cases, counted before the last rule was added); C9 takes it off.
- `src/truth-check/pairs.ts`: C13. `phraseOf` takes a phrase only from `{A} {P} …` or `… {P}.`; a pair that does an act phrase to someone is left out (`saysTo`).
- `src/truth-check/row-check.ts`: C13 turns `neither` into findings.

## Facts

- **A rule** is `{ cite, says, line?, truth, asks? }` in a row's `truth`; a reason is `{ why, line? }` in `noTruth`. `asks: { truth, cite }` is what the sentence asks as a question where a page says it is less than, or other than, what it claims. It stands on the channels, the remarks (`themem`, `uom`) and *can*.
- **An act fact** (`act: true` in `FACTS`: says, states, denies, orders, seesStatement, knowsWho, knowsWhether) is also an act of its person, so a closed list of acts shuts it out.
- **Verbs have no tense**, so a claim marked `thevum` or `blrul` is at the plain time, and no rule puts it at `earlier`.
- **Grouping a log:** `npx --no-install tsx tmp/scratch/group.ts tmp/logs/truth-check.txt 60` groups its new differences by rule, the biggest first. `tmp/scratch/recount.ts` recounts the rules against kept answers. `tmp/scratch/ruled.ts` prints every row with a rule, for `--rows`. `tmp/scratch/leaf/brief.md` is the brief the rule leaves had. All are untracked, in this worktree.
- **A leaf's check:** `npm run truth-check -- --rows ID…` for one or two rows, under 180 s; more go to the background. Copy `tmp/cache/truth-check.json` into its worktree, though any change to a `solve` or to `src/interpret/` asks everything again.
- **Beyond the listed causes,** the pages leave open, with no rule written: `{A} {P} han {B:bl}.` (does the company act too), `hodaxul` and an earlier time, `zwuz…l` on a stated time, `thruwul`, `yuol` after a claim, and whether *while* runs both ways.

## Decisions settled

- **A line, not a row, holds the truth or the reason** (autonomous, code shape). A row may give several lines of the table, so a rule names its own.
- **What is no act is a named fact** (autonomous, code shape). A plan, a view or a reason is something a world can hold or not.
- **A condition holds in each way things may be** (autonomous, following the grammar). `causation.md#if` claims neither side.
- **A channel in a question asks what the answer rests on, so its yes or no is the claim's** (autonomous, following the grammar). `evidentiality.md#forecast`: the listener "answers with that channel or names a different one". LIVE and MEMORY keep their whole claim, since `word-reach.md#layer` says `thugem` "asks whether the listener can see".
- **A plain sentence may be about the past** (autonomous, following the grammar). `knowing.md#live-vs-memory`: "Verbs have no past or future form".
- **Doing it answers *can they?* with yes** (autonomous, pages and tools in line). The solver does so by the user's decisions of 2026-12-14; `can-and-cant.md#ability` now says it.
- **`zuel` rules its items out** (autonomous, pages and tools in line). The solver does so by decision D7; `rank-joins.md#invert-u-stacks` now says it.
- **Six leaves wrote the rules, and the solver's faults go by file to four more** (autonomous, general fix or case by case). The causes are different faults in different places, not cases of one recipe.
