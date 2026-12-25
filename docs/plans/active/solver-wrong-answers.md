# Handoff: solver-wrong-answers

**Status:** IN PROGRESS, 2026-12-25, phase 7 done (C6).
**Landable cut:** C6: D2 and D5 hold through it; neither check marks a line as known.

## Work map

- D1 (every line of `solver-testing.md#known` answers as its *Should be*, is off the list with a page sentence, or is with the user): C1, C2, C3, C4, C5, C6, C8 and C9 done, so every line of the epic's table answers right; C10, the audit's last lines, is open. C7 takes the lines off the epic's table.
- D2 (neither check marks a line as known): holds since C8: `KNOWN` and `KNOWN_WORDS` are both empty.
- D3 (a word the solver cannot use is reported left out): each cluster, for its own words; holds for the words of C2, C3, C4, C5, C6, C8 and C9. Open.
- D4 (a solver test for each fix; `npm run sweep -- --diff` loses no right answer): holds for C1, C2, C3, C4, C5, C6, C8 and C9; C10 is left. Open.
- D5 (the full truth check prints no difference): holds since C2.
- D6 (`npm run build`): C7. Open.
- D7 (`npm run verify -- --since origin/main`): C7. Open.

Clusters:

- C1 (D1, D2, D5): landable. Done in phase 1: closed lists and *everyone*.
- C2 (D1, D2, D5): landable. Done in phase 2: the hooks between two phrases, `ul` and a name after a sentence, and the listed times of `hal` and `hual`, `hual ul` included.
- C3 (D1, D2, D3): landable. Done in phase 3: words that add to a claim (marks), hedges, likelihoods beside a channel, error bounds, and a person with their people.
- C4 (D1, D2, D3): landable. Done in phase 4: join endings and vowels, *nobody*, *not just*, and a denied list inside an *and* list.
- C5 (D1, D2, D3): landable. Done in phase 5: a hook that bounds *always* or *never*, a noun's join or a clause; *before that*; a word measured from a snapshot.
- C8 (D1, D2): landable. Done in phase 6: a stand-in's vowel is the kind of content, and `-rl` says the sentence is all of it.
- C9 (D1): landable. Done in phase 6: a rank among some (*first in the morning*) and a range's unsaid end do not answer for the bare number.
- C6 (D1, D3): landable. Done in phase 7: a word built with a reach, a part or a hook is a kind of its own; a rate; *always at nine*; a *maybe* on a channel's count; fault and *huwen* come off the list.
- C10 (D1, D3): landable. The audit's lines about short replies and people. About 60k by slices.
- C7 (D6, D7): landable. The epic's table, `solver.md`, the full checks. About 40k.

Forecast: C10, then C7: 9 in all, or 8 when one phase takes both.

## Done items that hold

- D2: `npm run word-test` in phase 7: 0 failures with `KNOWN_WORDS` empty; `KNOWN` has been empty since phase 2.
- D5: `npm run truth-check` at the end of phase 7: 7532 questions, 0 differences.

D1's lines of C1 to C6, C8 and C9, and their part of D4, hold too (`src/interpret/translate-built.test.ts`, `src/interpret/translate-stand-in.test.ts`, `src/interpret/match-ranges.test.ts`, `src/interpret/translate-closed.test.ts`, `src/interpret/translate-phrase-hooks.test.ts`, `src/interpret/translate-marks.test.ts`, `src/interpret/translate-unnamed.test.ts`, `src/interpret/translate-time-bound.test.ts`). At the end of phase 7: `npm run word-test` 0 failures, `npm run truth-check` 0 differences (75 gaps), `sweep -- --diff` loses no right answer, and the full `verify` passes.

## Closed files

- `src/interpret/translate-closed.ts`
- `src/interpret/translate-closed.test.ts`
- `src/truth-check/world.ts`
- `src/truth-check/rules.ts`
- `src/truth-check/known.ts`
- `src/interpret/translate-phrase-hooks.ts`
- `src/interpret/translate-phrase-hooks.test.ts`
- `src/grammar/hooks/in-clause.ts`
- `src/grammar/hooks/discourse.ts`
- `src/grammar/restrictors/core.ts`
- `src/interpret/translate-marks.test.ts`
- `src/interpret/solve-marks.ts`
- `src/interpret/translate-phase.ts`
- `src/interpret/translate-phase.test.ts`
- `src/interpret/translate-cause.ts`
- `src/interpret/translate-cause.test.ts`
- `src/interpret/translate-say.ts`
- `src/interpret/translate-dropped.ts`
- `src/interpret/translate-steps.ts`
- `src/interpret/translate-unnamed.ts`
- `src/interpret/translate-unnamed.test.ts`
- `src/interpret/translate-body.ts`
- `src/interpret/translate-conditions.ts`
- `src/interpret/word-test.ts`
- `src/interpret/word-test.test.ts`
- `src/grammar/knowing/channels.ts`
- `src/grammar/causation/core.ts`
- `src/grammar/residue/phase.ts`
- `src/grammar/every-program.ts`
- `src/interpret/translate-time-bound.test.ts`
- `src/interpret/translate-helpers.ts`
- `src/interpret/translate-stand-in.test.ts`
- `src/interpret/match-ranges.test.ts`
- `src/interpret/word-test-lists.ts`
- `src/interpret/translate-next-sentence.ts`
- `src/interpret/translate-result.ts`
- `src/interpret/translate-although.ts`
- `src/interpret/translate-marks.ts`
- `src/grammar/dependents/stand-in-vowels.ts`
- `src/grammar/dependents/hinges.ts`
- `src/grammar/fill-ask.ts`
- `src/interpret/match.ts`
- `src/interpret/value.ts`
- `src/interpret/built-kind.ts`
- `src/interpret/translate-numeric.ts`
- `src/interpret/numeric-kind.ts`
- `src/interpret/translate-built.test.ts`
- `src/interpret/translate-ability.test.ts`
- `src/grammar/predication/reach.ts`
- `src/grammar/roles/core.ts`

## Clusters left

1. C10 (D1, D3, D4): `src/interpret/translate-links.ts` (its `edge:polar` branch), `src/interpret/translate.ts` (`term`, `me`), and `src/interpret/reply-clause.ts`, `src/interpret/read-reply.ts` where the reading itself is wrong.
2. C7 (D6, D7): `docs/backlog/epics/solver-testing.md`, `docs/backlog/ideas/unassigned-audit/bugs-met.md`.

## Open files

- `docs/meta/solver.md`, `docs/meta/solver-jobs.md`: all of C1 to C6 and C8 is written. C10 adds only a rule of its own that a reader needs.
- `src/interpret/translate.ts`: C10 only, in `term` (its `case "speaker"`) and `me`. `src/interpret/translate-links.ts`: C10 only, in the `edge:polar` branch.

## Facts

- **C1's encoding** (`translate-closed.ts`). `closedLists(tr, reading, claim, ctx, verbs?)` writes, for a closed `a`, `e` or `ae` list in a `/z/`, `/d/` or `/b/` role with every member named, `holds(neg(T[X])) :- named(X), X!=m, on(Id).`; with a member no name tells apart, only `holds(only(T))`. `closedVerbs(tr)` runs in `finish()` and denies each other verb of the log. It writes nothing under a denial, a say word, MAY's choice, *respectively*, a hinge or a restrictor.
- `named(X)` holds of the names and literals of the log and of `else`, who stands for whoever the log does not name; `any(X)` adds the first mentions and all with a kind. Row 88 (`zual` with no kind) reads `any(X)`. `everyone(tr)` writes these facts only when a rule reads them. The act no one names is `elseact`; `namesElse(text)` keeps both out of a fill's answers.
- **The question side** (`solve-questions.ts`): `everyoneHits` holds a goal rule over `named` or `any` when it is held of each one; `settledList` answers a *pick one* list from its items; `bothRuledOut` answers *not both* when saying both items clashes. A new rule of a question's goal needs a branch in `ruleHits`, or the question stays *unknown* when it should be *yes*. An atom written around a claim, such as `residue(T)`, needs none: `shapeHits` matches it by shape.
- **The world of the truth check** has four people and four acts, three of them named at most (`NAMED`, `SIZE`).
- **C2's hooks between phrases** (`translate-phrase-hooks.ts`, row 99). `hookedClaims(tr, reading, frames, ctx)` gives the claims a sentence with `A HOOK B` makes; `framedReading` puts the first in `reading.claim`, and `claimReading` runs `body` once for each other, with `ctx.deny` for a denied one. `phraseHookOf(detail)` (`value.ts`) is the one reader of such a hook: `add`, `reword`, `instead`, `except`, or undefined for a name's `-n` hook and a same-role word. `detail()` never marks a hook that `bringsClaims` as written, so any place that writes one inside a term reports it `dropped`: beside a denial, MAY, a hinge, a restrictor, a universal or a say word, in a clause of a list, and in a sentence that is a term.
- `whole(T)`, `same(T)` and `several(T)`, beside a claim, are plain `holds` atoms, which `shapeHits` matches with no branch of its own.
- **C3's marks** (row 100, `translate-marks.ts`, `solver.md#marks`). A word that only adds to a claim writes `mark(Id, M) :- on(Id).` on its reading, and no term changes. `markRows(tr, reading, frames, ctx)` runs in `closeReading`; `Translation.marks` holds each reading's set. `marked(model, translation, question, hits)` (`solve-marks.ts`) drops a *yes* from a reading that lacks a mark of the question, in `follows`, `couldBe` and `fill`. The marks: `past`, `present`, `settled(W)`, `passing(W)`, `against(..)` around those, `mechanism`, `make(C)`, `degree(D)`, `mention(E)`, `with(P)`. To add one, add it to `marksOf`; the question side needs nothing. Use a mark when dropping the word leaves something still true, and a change of the term when it does not.
- **Two times never clash**: each generic clash rule ends in `not apart(P, P)` or `not apart(Q, P)`, and `timeRules(tr)` writes `apart` only when the log has both `past` and `present`. A claim with no time clashes with either.
- **Hedges** take something back, so they stay in the term: `hedgeOf(detail)` (`value.ts`) gives `almost`, `partly` (`waburom`), `bound` (`wruabal`) or `mention` (`glegol`), and `match()` refuses a hedged claim unless the question has the same hedge.
- `detailRange` (`translate-helpers.ts`) returns `{ values: [text, NumberValue][], range, text }`, and an error bound makes its count a range (`rng(v(4),v(6),oel)`).
- `exceptionsTo(tr, prior)` (`translate-links.ts`) lists the later sentences with an *except* hook on a reading. `exceptAnchor` uses it for `zazozonx vowurol. ul zazozor vowurol vul.`, which no longer clashes.
- A question with a channel or a restrictor and a blank (`yel zar thevum vowurol.`) is `beyond` in the fill job, so only `with(P)` reaches it there.
- The claim of `word-reach.md#reach-sizes` on degree words names `waburom` under `unanswered`, since *sort of strong* does not claim *strong*.
- `match.ts` (`takesFrom`): a claim with an `ul` or `el` hook never answers a question without that hook.
- `namesException` (`translate-links.ts`): a short sentence after `ul` whose verb is the sentence before's claims nothing.
- **Listed times** (row 15): the markers are `always(except(T, O))` and `never(except(T, O))`, T the claim without the times and O the times; a bare `always(T)` still holds the first for a question (`ruleHits`), and `brought` takes a goal's markers as what brings the clash rules that read them.
- `tr.beside` gives a phrase that a hook adds a place of its own, so two new nouns of one role get two constants.
- `zual ul zazozon vowurol.` (the hook inside the phrase) is left whole, reported `noRow`: an honest *unknown*, not on the epic's table.
- The sweep's one new miss, `zazozon veruvol el vowurol.` denied (`denied:unknown plain`, 13 to 14), is no lost answer: the sweep's denial, *doesn't run, walks instead*, does not deny the statement.
- The truth check's 123 gaps are questions the solver leaves *unknown* with a part reported, not differences.
- A new mark of the truth check goes in `KNOWN` of `src/truth-check/known.ts`, which is now empty; the check prints each change to make.
- **C4's encoding** (`translate-unnamed.ts`, `solver.md` under *Encoding* and *Marks*). `unnamedMember(term)` (`steps.ts`) is a join on `-r` that names nobody (`zar`) or is none of its items (`zazozon zur`), and `oneOf(term)` is *one of these*, an *or* list that needs one item. `unnamed` writes `ls(Id, P)`, `nobody` a closed *and* with no items, `notOnly` a denied list of one, `neg(only(T))`. `nestedDenial(list)` (`translate-body.ts`) gives the denied items of `gul … gal`.
- **A closing is asked only where it follows**: `marked(..., could)` (`solve-marks.ts`) passes `closed(P)` by for a *no* and for `couldBe`. Other marks are asked in all three. The marks C4 added: `closed(P)`, `phrase`, `rest`, `elsewhere`.
- **By cases**: `everyWorldHolds` (`solve-questions.ts`) answers a question with an `unnamedMember` when each world holds it by a hit of its own. No other question gets it.
- `zazozon el blohahal blur.` denies the place, by `hooks.md#extra-noun`: "somewhere else, not at the house". Beside a verb, `blur` denies nothing and is reported dropped.
- A blank's vowel is in its term, `blank(not)`, and `zar` is plain `blank`.
- **C5's encoding.** Row 38 (`boundMark`, `timeBound`, `translate-body.ts`): the marker `within(T, O)` in `always(..)` or `never(..)` brings the claim with the hook free on it. `ruleHits` (`solve-questions.ts`) lets a plain *always* or *never* hold it. `resumedDetails` (`translate-links.ts`) adds a detail to the claim's term and to the claim the pool keeps, as `beforeThat` does for `xuon`; it adds nothing to a claim whose `details` array is a copy, so a caller that copies them adds it itself.
- `boundMember(term)` (`steps.ts`) is *someone* in a hook's bound (`zexar blohahal`); its bound is the fact `detail(ls(..), D)`, and `sameBound` (`match.ts`) compares it. `zexal blohahal` and a list before a hooked join stay reported `dropped`.
- **Marks that ask the other way round**: `shifts(mark, plain)` (`translate-marks.ts`) keeps a statement's `asof(H)` or `would(H)` from a question that lacks it, in `marked`. Every other mark is asked by the question. `replaced(T)` is an ordinary one, which the clause list writes for `A xam el B`.
- **C8's encoding.** A clause term has `content` (`types.ts`), the job of its stand-in's vowel for an instruction, a question or something to avoid, and none for a statement; `contentKind(word)` (`steps.ts`) gives it, and `contentText` (`translate-speech-acts.ts`) writes `cl(V, T)`, `V` `o`, `e` or `u`. `match()` compares it. `heldOff(frame)` (`translate-conditions.ts`) is *unless*, *so that … not* and *even if … not*, whose marker holds `neg(..)`. A pinned stand-in writes the mark `closed(P)`, P the letters of the stand-ins down to it (`d`, `bl`, `dd` for one inside another).
- A denied `darl` sentence denies `darm` too, and clashes with it: a denial takes in the whole sentence, as C4 has it of lists.
- **C9** (`match.ts`): `detailMatch` keeps a rank with a `bl-` word, and a count with a range, from fitting a question with the bare number; `unsaidEnds` (`value.ts`) gives the number words a range between two of them leaves unsaid, and `detailsSubset` skips them.
- `src/grammar/claims-solved.test.ts` (35 s) asks the solver every claim of the grammar rows, and a changed rule can fail one: run it before the full `verify`.
- The verify's own logs: `verify -- --changed` takes about five minutes on a change under `src/interpret/`.
- `npm run word-test` runs in no `verify -- --changed`; run it after each change to the translator.
- `npm run grammar-rows -- --check` exits 1 on `topic.md#topic-return` alone, a stale claim stamp in the branch's baseline and not this story's (logged in the follow-ups). A changed claim needs an `Explore` reader with `effort: low` before `--confirm-claims`.
- A `sweep -- --diff` line `self … asserted:unknown` that rises is a sentence that no longer answers itself: the question's rule is not matched by the statement's.
- **C6's encoding** (row 101, `src/interpret/built-kind.ts`, `translate-numeric.ts`). `thingKind` writes a word by how it is built: `rc(V, K)` for a label's reach, `rw(P, V, K)` for a role word's part and reach, `bw(.., K)` for a hook prefix or an anchor, `px(B, K)` for a number; a verb so built is `act(rc(V, K), ..)`. `builtFits(query, target, pos)` is the one place that says which build of a root answers for another, on terms (`structural`) and on adjectives and adverbs (`builtDetailFits`).
- *Always* within a stretch (`haxual blozulul`) or at a clock time (`hual h_9`) writes `apart(Q, B)` (`boundedAlways`, `translate-body.ts`; `Translator.bounded`), so a plain denial does not clash with it. A question both answer reads *both*, as C3's two times do.
- `detail()` (`translate.ts`) throws `NoRow` for a frame it does not write, unless the frame is the detail's own word (a sake word on `/ɡ/`).
- A count per unit (`isRate`, `match.ts`) keeps the claim from answering a question with a count and no unit; `hrubal bleyel` (*each*) does not.
- **C6's two lines that come off the list**, for C7 to record. `zadurum gahul bludurum.` ? `zadurum gahum bludurum.` is *unknown* and rightly so: `gahul` on `/ɡ/` is the plain word of its root (*wall*), and fault is the hinge's ending alone, by `fault.md#fault`: "In Ageben you say both with the *because* [hinge](dependents.md#hinges), the word that links a reason to the main sentence, and you change only its ending". `zazozon gelazem huwen.` ? `zazozon gelazem.` is *yes*: `huwen` is an adverb, and `clause.md#adverbs-h` says of one "It describes the action whichever word it's next to", so it adds to the claim.
- **C10's lines.** After `yel zazozon vowurol.`, the replies `yuol tholezem.`, `yuol hanurul.`, `yuol thahum blerulal.`, `yuol thebam.`, `yuol thugem.` each clash with themselves. `fill-ask-jobs.md#short-replies`: a reply "says that sentence again without the words that were its speaker's own, then puts its own words in", a polar word is skipped, and `yel zodozel gelazem. yuol wamezem.` is *Is the dog big? No, slightly.* So with a word that narrows (`hanurul`) the *no* is about the question as asked; what *No, luckily* claims, no page read so far says, and that may be the user's. `theguyom.` (*hopefully*) as a reply answers *yes*, should be *unknown*: `feelings.md` has hope as "you want it, and it is still open". `azozon: yom vowurol.` / `alazun: thelom.` (*not yet*): *no* for everyone, should be *no* for Alazun alone. `azozon: zuwen vowurol.` / `alazun: zwuzer vezuvel.`: ? `zalazun vezuvel.` *yes* and ? `zazozon vezuvel.` *unknown*, the wrong way round, since `zwuzer` is whoever walked. `azozon: yel zawan vowurol.` / `alazun: vul.` leaves both *unknown*.
- More for C10, from phase 7's probes. `yel zawan vowurol.` / `vul.` with speakers denies the asker's walk, which is right, so it is off the list. In `yuol hanurul.` the reply's reading is the rebuilt claim (`zazozon vowurol hanurul`) with a `polar` link to the question, whose verdict denies the plain claim: the two rules clash. A reply that narrows (`hanurul`, `wamezem`) can keep its own claim and leave the verdict to the notes; one that only comments (`tholezem`, `thugem`) says nothing that settles which holds. `zwuzer` after `zuwen vowurol.`: `term` reads the pronoun through to the *I* and then calls `me(t, ctx)` with the reading of the pronoun, so *I* becomes its speaker; it needs the reading that said the *I* (`people`). `thelom` after `yom vowurol.`: the rebuilt claim has no `/z/`, so its denial is of everyone; the doer is the one the command addressed.
- Off the audit's list: `zazozon vowurol thomam thul.` ? `zazozon vowurol.` is *yes*, which `verb-and-stance-joins.md#stance-join-reach` allows: "Azozon walks, and not just maybe." So is `zazozon glegol d^@[odoze] varuyol.`, *unknown* since C3.
- Reported now, so off the audit's list: `welazem` after `wamezem`, `yul xazozon.`, `yel zar vowurol. zal.`, `yemel …`, `!vowurol`, `zazozon zalazun zal gavunam.`, `zual om bluwen …`, `henam blal`, `wal gonumul`, `thahur blar`, `wodetham`, `thalom thul`, `zanal weyomazozon …`. Not a wrong answer: `zazozon vowurol. zazozorn vezuvel.` (a parse error now), `zazozon zalazun zol wal gonumul.` (*unknown*), `yel zawan vowurol.` / `vul.` (both *unknown*), `zodozel gadahom blebuvum gradol.` ? `zodozel gradol.` (*unknown*).
- The epic's line `zazozon zalazun zam vowurol.` ? `zahelan zual vowurol.` had *yes* as its *Should be*, from the check's three-person world. The right answer is *unknown*, by `joins.md#and-lists-a`: "Open `-m` means there may be others". C7 takes it off with that sentence.

- Approach check: past the forecast: kept, since each phase fixed a different cause with an encoding of its own, and C8 and C6 are other causes again.
- `npm run sweep -- --diff --base HEAD` compares with the last commit, which shows what one cluster changed; without `--base` it shows the whole story.

## Decisions settled

- General fix or case by case (autonomous): one rule for each cause. C1's rule took 22 marks off.
- How many people a small world has (blocking, *Weaker checks*, accepted at high confidence; ledger line `solver-wrong-answers-1`, flagged): four of each, so one is always unnamed, as `solver.md#truth-check` says.
- A closed list with an unnamed member (autonomous, *Following the grammar*): it shuts out no named person, since *a dog* may be Azozon, and keeps its closing as `only(T)`.
- One mechanism for every word C3 fixes (autonomous): marks, not a term or a row for each word.
- The middle ending `-m` on WANT, PLAN, DECISION and a stage word writes no mark (autonomous, *Following the grammar*): `knowing.md#when-unsure` makes it the best guess of a speaker who is not sure, so a question on `-m` is answered by all three endings.
- A claim with no time does not answer a question with one, and still clashes with a denial of either time (autonomous, *Following the grammar*).
- The three *not just* lines (autonomous, *Combining readings*, high): the page settles them. `set-joins.md#and-or-and-denying-a-whole-list` says "When their own `val` or `vel` closes them first, `vul` denies what that inner list says", and `joins.md#standalone-phrase` says `val` on one item is *just* that item. So `zazozon vowurol val vul.` denies that he walks and does nothing else, and whether he walks is *unknown*. C4 carried it out; nothing goes to the user.
- Two plain claims do not answer a *respectively* question on closed lists (autonomous, *Following the grammar*): `zal … wubam dal` says *and nobody else*, by the *Endings on a join* box of `joins.md`, so the answer is *unknown*, and on `zam … dam` it is *yes*.
- *Never during the storm* denies the storm alone, and *always during the storm* says it happened then (autonomous, *Following the grammar*): `hooked-joins.md#hooked-joins-time` says the hook gives the stretch and the restrictor how often.
- A sentence after `xuon` is bounded by the time before the one it links to, and one after `xun` is not (autonomous, *Following the grammar*): the epic's table asks *no* for `xezem xun zazozor vowurol.` ? `zazozon vowurol.`, and the later act is how things stand.
- A real snapshot (`henam`) keeps the event claimed, and one nobody claims (`hunom`) does not (autonomous, *Following the grammar*): `as-of.md#as-of` says "it leaves the moment unclaimed".
- A stand-in on `-rl` closes its content as a closed list does (autonomous, *Following the grammar*): `stand-in-vowels.md#stand-in` says it "is the whole content", and `-rm` "only the gist or is not the only thing", so `darl` answers `darm` and not the other way round.
- A range on `-r` names neither of its ends (autonomous, *Following the grammar*): `ranges.md` says it "stands in for one member you are not naming".
- A word built on a root is a kind of its own, by one rule for reach, role words, hook prefixes and anchors (autonomous): six wrong answers and several the audit did not list had this one cause.
- Which reach answers for the plain label (autonomous, *Following the grammar*): `label-seams.md#reach-vowels` says "a label on `/ɡ/` is still *is ADJ*, and a verb is still the verb", so one scene, one relationship and a practiced role do. A type does on a verb alone ("the type is someone who does that act"), since `tha` "can still have exceptions". No pair of vowels does, and no noun, which only acts as the thing "on this occasion".
- A role word of a practice, or toward one person, answers the same word on `u` (autonomous, *Following the grammar*): `role-parts.md#reach` says "one act is enough for it, and it says nothing about how often".
- *Always* in a stretch of time does not clash with a plain denial (autonomous, *Following the grammar*): `restrictors.md#always-hual` says "the time the plain denial is about may be one the claim doesn't cover, and then both can be true".
