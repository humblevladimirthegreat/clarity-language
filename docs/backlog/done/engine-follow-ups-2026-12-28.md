---
{
  "epic": "follow-ups.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null,
  "cloud": false,
  "areas": [
    "engine"
  ],
  "kind": "other",
  "audit": "review"
}
---
Fixes 25 follow-ups in the reader and the realizer, the grammar rows and their claims, the word endings that code writes by letter, the English helper, the guess test, and the plans, the wizard and the generic UI.

*Its items are quoted as they were found: phase 1 [checks each one](../../../.runner/node_modules/story-runner/docs/conducting.md#check-items) before its work map.*

It runs at `xhigh` for Part 2: `genericPlural` and the `holder` cell are grammar rows, and a wrong one passes every check.

It is not cloud-safe, since the guess test's items compare against the replies of a paid run, which are in no commit.

In Part 4, take the item on a ban over a kind first: if the ban is missed, a person's *don't* is not kept.

The open story `forms-trade-retie-gaps-8` edits `src/grammar/word-groups.ts` and `src/grammar/numeric-prefixes.ts`, which an item of Part 2 names. It has no priority, so this story does not wait on it, and the one built second rebases.

The idea `reader-reads-every-part.md` holds the parts of a word that the reader drops; Part 1 has only what that change would not settle.

Parts, in order: Part 1, The reader and the realizer; Part 2, Grammar rows and claims; Part 3, Forms, the English helper and the guess test; Part 4, Plans, the wizard and the generic UI.

## Part 1: The reader and the realizer

**Items:**

- 2026-12-25 (`no-silent-word-drops`, phase 1): the reader places some words twice (`doubled` in `coverage`, `src/interpret/coverage.ts`), which nothing reports: a blank or a join after a hook as a list's join and a new member (`zodozel om blar vowurol.`, `blar`); an *everything but* or rank join in a list or as a `/b/` as a list's join and a binder (`zazozon zuom zual`, `zual`; `zodozel grobawal blual vowurol.`, `blual`); a cite before a lone join (`zazozon d[?azozon] der vezuyol.`); and a named stand-in in a hook's phrase (`xual ul varn zazozon vowurol.`, `varn`).
- 2026-12-25 (`no-silent-word-drops`, phase 1): `readParse` throws on a lone `vul` reply after a claim that has a place beside its predicate (`gegobom zazozon el blohahal. vul.`, *2 predicates (predicate, place)*) or that has no verb and no predicate (`zazozon bozerom el blohahal. vul.`): the two `invariant` calls in `src/interpret/read-reply.ts` (lines 677 and 678). The parser accepts both texts, so the reader needs a reading for them, or a page a reason to refuse them.
- 2026-12-24 (`claims-match-sentences`, phase 2): the reader leaves a point-back hook unread after a landmark of `om`: after `zodozel om blohahal vezuvel. zogozel veruvol ur.`, the log says `unused hookJob:resume`, though `in-clause-hooks.md#hook-resume` counts the `bl-` word after any extra-noun hook as a landmark, and the same `ur` after `al blohahal` is read.
- 2026-12-25 (`forms-trade-ending-tests`, phase 1): the realizer spells no point-back hook between two numbers: `zodozel gragel ar grazal vowurol.` and `zazozon al blurahal g_3 ar g_5 vowurol.` read, and the round trip stops at `noSpell hookJob:resume` (6 variants of `ranges.md`, `open-ranges.md` and `say-amounts.md`). Either the reader should refuse the hook there or the realizer should write it.
- 2026-12-25 (`forms-trade-ending-tests`, phase 1): `zazozon vowurol. xul zalazun veruvol xel zahelan vezuvel.` reads, and the realizer has no rule for its `xul` (`noRule unit:linker`, a variant of joins.md:1022 with `xal`).
- 2026-12-26 (`grammar-exceptions-audit`, phase 3): the reader leaves the subject of a told-to instruction empty: in `zazozon vezuyol balazun dorl vehohel.` nobody sits, where `stand-in-vowels.md#stand-in` says the missing subject is the one told, Alazun (the user's decision 1 of `rulings-stand-ins.md`, 2026-12-16). Have the reader fill it when the three conditions of that section hold and leave it empty everywhere else, then move the `pending` summaries `one-control-rule` and `stand-in-is` of `src/grammar/dependents/stand-in-vowels.ts` onto the row that states it.

**Files:** `src/interpret/coverage.ts`, `src/interpret/read-reply.ts`, `src/grammar/dependents/stand-in-vowels.ts`

## Part 2: Grammar rows and claims

**Items:**

- 2026-12-24 (`claims-match-sentences`, phase 2): the parser takes `-x` on people in general as a topic (`xeyenx zalazun vezuyol.` parses, `zeyenx vowurol.` is refused by `genericPlural`), though `pronouns.md#generic-pronoun` says the generic pronoun takes no `-x`: the row `genericPlural` in `src/grammar/pronouns/resume.ts` looks at `/z/`, `/d/` and `/b/` only.
- 2026-12-25 (`claims-match-sentences`, phase 4): a claim's frame has one gap, which takes a whole word, so no claim can say that a root on one ending is the same root on another: `resume-sense.md#how-english-approximates-r` says every other closed root resumes with `-r`, and the solver answers *yes* for all 66 as nouns (`zowal vowurol. zowar vehohel.`, then `zowal vehohel.`), but the claim asks it of `thoher` alone and says so in an `untestable` part (`src/grammar/pronouns/resume.ts`). A frame that can put the fill's root in two places (`filled`, `src/grammar/claims.ts`) would try them all, and `claims-not-follow` of `prose-claims.md` adds kinds of claim there.
- 2026-12-25 (`solver-wrong-answers`, phase 3): the claims of `word-reach.md#reach-sizes` on *In the same way a `u` list join works on its list …* (`src/grammar/word-reach.ts`) say less than the sentence, by a fresh reader: none says that `/w/` detail words leave the adjective standing (the solver answers *yes* for `zazozon wadurom gelazem.` ? `zazozon gelazem.`), and the two on occasions and restrictors say only that the words parse. The sentence was stamped with that known, since only the `waburom` exception had changed.
- 2026-12-26 (`row-quotes-whole`, phase 1): about 280 `prose.noise` and `prose.pending` quotes in `src/grammar/` stop inside their sentence, so words added to the rest of a sentence judged to state no rule go unseen. `partQuote` (`src/grammar/cites.ts`) finds them and gives the whole sentence, and `verdictProblems` (`src/lint/grammar-absolutes.ts`) could call it as the row check does.
- 2026-12-26 (`grammar-exceptions-audit`, phase 3): the row blocks repeat a section once per cite on their `also cites` line (`hookJob.resume` lists `in-clause-hooks.md#hook-resume` ten times), so the line says nothing new and grows with each quoted sentence. Have `src/grammar/render.ts` (line 464) print each section once, and leave out the block's own section.
- 2026-12-26 (retro of `grammar-exceptions-audit.md`): the `holder` family's boundary cell for `grounds` in `src/grammar/knowing/holder.ts` (line 356) says `passes`, but `holder.md#what-the-holder-covers`, which it cites, says the grounds on the seam word are the one dependent sentence a holder leaves out. Phase 2 noted it and did not look into it, and its handoff is deleted. The solver answers as the page says. Check whether the cell means only the grounds on a second channel, which the page does give to the holder, and if so say that in the row; if not, correct the cell.
- 2026-12-27 (`claims-intermediate-first`, phase 1): what a claim can't say yet, so a sentence is claimed on words written out or is `untestable`. No slot field names how far a say word reaches (the vowel after `w` in `hwudam`), so `permission-consent.md` has thirty written out. `rootSpellings` in `src/grammar/claim-words.ts` gives a compound no `-ln` word, and the group `prefixedWord` finds no word unless the claim names a root. A claim takes no *unknown* beside a question or a command in what is said (`edge:force` counts as a part left out), so `polar-inventory.md` has two `pending` claims on an answer that is right.
- 2026-12-27 (`claims-advanced`, phase 2): four sentences say more than their claims, after the two rounds of readers. `hooked-joins.md#hooked-joins-hooks`: no claim shows that the `-m` relation is the same one loosened, only that it does not give the exact one; that waits for the first open question of `rulings-pending-claims.md`. `usually-vs-must.md`, *as on any list*: the claims try *and* and *and/or* lists of nouns, not `e` joins, nor lists of verbs or adjectives. `stand-in-roles.md#speech-act-verbs`, *Only a stand-in takes it*: no claim tries a join-vowel word in `-rn` on a letter other than `/v/`, `/z/`, `/d/` and `/b/` (`garn`, `harn`, `tharn`). `spans.md#loans`, *taken exactly as spelled*: no claim shows that one spelling in `<…>` is not another, capitals included.
- 2026-12-27 (`claims-advanced`, phase 2): three small things in the claims' own files. A claim has no field for the solver's `widen` switch, so *it names the kind* (`numeric-derivation.md#numeric-derivation-page`) stays `untestable`, though `src/interpret/ask.test.ts` holds the *yes*. The word groups `xCompound` and `compound` (`src/grammar/word-groups.ts`) pick the same words: move the two phrases of the first into the second, which a reader then compares again. And `reader.prompt` of `word.xFamily.numeric` (`src/grammar/numeric-prefixes.ts`) tells the translator that *the word is a kind of the stem*, which the page no longer says, since a quasi-friend is no friend.

**Files:** `src/grammar/pronouns/resume.ts`, `src/grammar/claims.ts`, `src/grammar/word-reach.ts`, `src/grammar/cites.ts`, `src/lint/grammar-absolutes.ts`, `src/grammar/render.ts`, `src/grammar/knowing/holder.ts`, `src/grammar/claim-words.ts`, `src/interpret/ask.test.ts`, `src/grammar/word-groups.ts`, `src/grammar/numeric-prefixes.ts`

## Part 3: Forms, the English helper and the guess test

**Items:**

- 2026-12-24 (`learner-follow-ups-2026-12-24`, phase 1): the English helper keeps a percent row's own number: for *30% of the cats sleep.* it shows the row *25% of the cats* with `zogozelx g+25%`, where `zogozelx g+30%` is meant, and beside it `gragemol`, a plain count of thirty. `numberCuePhrase` in `src/english-helper/analyze.ts` respells only a number spelled out in syllables (`numberWordPattern`), and `numberWord` there takes a percent for a count.
- 2026-12-24 (`form-guess-runs`, phase 1): the guess test's judge marks a reading down for a word outside the form (a verb the reader got wrong, another name), though the reader took the form as meant: 66 of 705 ideas in `docs/backlog/ideas/unassigned-audit/guess-results.md`. `TASK` in `scripts/lib/guess-test/judge.ts` asks it to compare whole sentences and never says that the form's own meaning decides.
- 2026-12-25 (`forms-trade-ending-tests`, phase 1): code outside `src/forms/` still writes a word ending by its letter in a template (`` `${root}n` ``, `` `${root.form}l` ``), so a trade of the endings leaves the old letter in what it builds: `src/learner-name.ts`, `src/name-respell.ts`, `src/closed-roots.ts` (line 179), `src/interpret/view.ts` (line 85), `src/english-helper/analyze.ts` (lines 270 to 280 and `numberWord`), `src/game/application.ts` (line 72), `src/retie/map.ts` (line 105), `scripts/retie-docs.ts` (line 129), `scripts/lib/design-search/gaps.ts` (line 158), `scripts/lib/guess-test/ask.ts` (line 92), `NameHelper.vue` and `NameChip.vue`. `onEnding` (`src/forms/closed-stems.ts`) writes a stem on an ending by its job. `npm run lint:form-literals` finds only a regular expression that lists endings.
- 2026-12-26 (`full-check-tests`, phase 1): `ORDERED` in `src/forms/word-diff.test.ts` lists by hand the choices of the word grammar whose order matters, as a rule and an index, and nothing says when the grammar moves one: `["plainContent", 1]` had come to mean the endings after a foreign payload, while the `(ClusterRoot / ContentRoot)` it was written for stood in `PlainRoot`, reversed by no test (that story added it). Reversing each of the grammar's 117 choices showed 28 more that `diffWordGrammars` sees and the list lacks, such as choice 0 of `CitedCompound`, `BracketedPayload`, `SquareChar`, `RoundChar`, `HookForm`, `tagWord` and `HookPrefix`, choice 1 of `NounEnding` and `WritingDigitlessExp`, and choices 3 to 6 of `joinMarker`. Take the cases from `drawnChoices` over every rule, with a list of the choices whose order does not matter, so that a new or moved choice fails until someone sorts it; the full check's `word-diff` runs them all, and `npm test` keeps its three.
- 2026-12-27 (`guess-test-taught-elsewhere`, phase 1): the guess test asks nobody about the possible idea `on …` (`16-hooks-in-clause-1.md`), since `holdsForm` in `scripts/lib/guess-test/ask.ts` takes the English word *on* in the summaries' prose for the form; in code marks they hold only the ending `…on`. Matching the text in code marks alone is no fix as it stands: a first try, pairing backticks over the whole text, missed some 20 taught forms that the summaries do hold or seem to (`zel`, `thomal`, `gahum`), so read the marks line by line and compare the taught forms withheld before and after.

**Files:** `src/english-helper/analyze.ts`, `docs/backlog/ideas/unassigned-audit/guess-results.md`, `scripts/lib/guess-test/judge.ts`, `src/forms/word-diff.test.ts`, `scripts/lib/guess-test/ask.ts`

## Part 4: Plans, the wizard and the generic UI

**Items:**

- 2026-12-26 (`plan-run`, phase 2): **urgent:** a ban over a kind may be missed for a set in the place of a command. The gate now asks about each of an *every* or a list as its own kind for `/d/` and `/b/` (`itemsFor` in `src/generic-ui/host.ts`), but `actsOf` there passes the landmark of the place as it was said, so *go to every room* may get past a ban on going to a room. This was read from the code and not tried. Try it with a policy, and if the ban is missed, put the kind in the landmark's place too, with a test beside *a rule about a kind of thing* in `src/plan/driver-world.test.ts`.
- 2026-12-26 (`plan-run`, phase 3): the words of a joined step repeat an object that the step says anew: in `yol dumewel velobal xan dumewel vewal balazun.` the second step's words are `dumewel dumewel vewal balazun`, since `wordsOf` in `src/plan/machine.ts` also takes the object shared from the first verb. The call is right; only the words that the end of a run shows for the part are wrong. Leave out a shared word that the step's own role replaces.
- 2026-12-27 (`planner-search`, phase 3): the plan writer tells two things of one kind apart by adjectives alone (`src/plan/write-plan.ts#namesFor`), so two like bells give `alike` even where one of them is held by the guard. *The bell that the guard holds* is a description that the host can already look up by a query ([a described role](../../meta/generic-ui.md#described)), when the gate allows it.
- 2026-12-27 (`planner-search`, phase 4): the wizard's game burns a thing to ash by the act after the one that lit it (`src/game/`, the state `ashes`), and no line of its descriptions says that time does so. A plan that lights a thing and then acts counts on it still burning: `zulol vavulul.` with the wood not existing is given as *burn it, then unmake it*. `src/game/planner-run.test.ts#BURNS_OUT` holds the one goal of its list that shows it. Either the rules say what a burning thing comes to, or the game leaves it burning while the plan goes on.
- 2026-12-27 (`planner-standing`, phase 4): a plan under a standing instruction takes minutes where the act that it asks for is one the goal itself takes, or needs a step first with each thing it may be: `make` for `zalazun dumewel vohurol.` with the policy `hwuvol zezuyon dar velobal thohem blarl zezuyon var.` was stopped after 15 minutes, and one with `hwuvol danal varuyol thohem blarl zezuyon dar vewal.` (the book is in the other room) after more than 6. `searched` in `src/plan/search.ts` lets one act stand for the others only where nothing else takes it (`onlyFor`), and its bound counts such an act as no call.

**Files:** `src/generic-ui/host.ts`, `src/plan/driver-world.test.ts`, `src/plan/machine.ts`, `src/plan/write-plan.ts`, `src/game/planner-run.test.ts`, `src/plan/search.ts`

## Dropped

- *2026-12-26 (`plan-run`, phase 2): **urgent:** a ban over a kind may be missed*: fixed before this story by `8b3d3a088`. Tried with a policy for a bare kind, *every*, a list and a set that a query found, and `src/plan/driver-world.test.ts` now holds each. A set found with no noun still passes, for want of a kind: sent on to `unknown-kinds-pass-the-gate.md`.
- *2026-12-27 (`planner-search`, phase 4): the wizard's game burns a thing to ash*: sent on to `what-a-burning-thing-comes-to.md`, since a rule line that can say it needs a cause of a new kind, and leaving the thing burning would have fire destroy nothing.
- *2026-12-27 (`claims-advanced`, phase 2): four sentences say more than their claims*, its part on `hooked-joins.md#hooked-joins-hooks`: whether the exact form says its looser twin is the first open question of `rulings-pending-claims.md`, which the user answers. The other three sentences are done.

## Definition of Done

- Part 1: every item is fixed, or listed under `## Dropped` with its reason
- Part 1: each fixed item's sentences are a test of its reading or its spelling
- Part 2: every item is fixed, or listed under `## Dropped` with its reason
- Part 2: each fix of a check or a claim's frame has a test that shows it
- Part 3: every item is fixed, or listed under `## Dropped` with its reason
- Part 3: each fix has a test that shows it, and no file the endings item names writes an ending by its letter
- Part 4: every item is fixed, or listed under `## Dropped` with its reason
- Part 4: each fix has a test that shows it, the ban over a kind with a policy
- `npm run engine-diff -- --diff` changes only what a fixed item names
- `npm run round-trip -- --check` and `npm run claims` pass
- `npm run build` and `npm test` pass
- `npm run verify -- --changed`
