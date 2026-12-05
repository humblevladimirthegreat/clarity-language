# Rulings for the speech moves and the dependents

**Status:** IDEA, 2026-12-05. The differences that `grammar-tables-speech-dependents.md` logged and left alone, gathered for the proposal that rules them, as `grammar-tables-clause-rulings.md` does for the batch before it. None is settled.
**Related:** the batch's run-state folder, deleted with the plan (`git show C^:docs/plans/run-state/grammar-tables-speech-dependents/FILE`, where C is `git log --diff-filter=D -1 --format=%h -- docs/plans/run-state/grammar-tables-speech-dependents`; the **Differences** of `S1.md` to `S4.md`, `R1.md` to `R8.md` and `E1.md` to `E4.md`), `grammar-tables-later-batches.md` (*Left by the speech moves and dependents batch*, which lists the rules still in code and the fields they need), [grammar tables](../../meta/grammar-tables.md), `src/grammar/speech/`, `src/grammar/dependents/`, [unassigned-reserved.md](../../meta/unassigned-reserved.md).

## Problem

The batch moved the speech moves and the dependents onto rows with the engines' output unchanged (`engine-diff` 0 and `sweep` unchanged in every phase), so it ruled nothing. Where a page and an engine differ, the row follows the engine. The differences below wait for a ruling before a row, a page or an engine changes.

Repro lines run `node scripts/parse.mjs` (a form and its gloss or error) or `node scripts/reading.mjs`.

## Sketch

By page and H3.

### speech-moves.md

1. **Reactions** (`#interjections-reactions`). A reaction's turn word and its `/ɡ/` package read `edge:vocative`, the call's key (`classes.ts`, the `leftEdge.turnWord` pattern). `node scripts/parse.mjs --constructions 'yemel gelazem.'` lists `sentence.turnWord.gPackage` and `sentence.leftEdge.turnWord` beside `sentence.turnWord.Interjection`. The rows state `edge:vocative`, as the engine gives it.

### more-turn-words.md

2. **Describing a turn word** (`#describe-turn-word`). The page teaches *A call takes none: the person you call is not more or less called.*, but the hand entry, and so the row `turnWordModifier`, is *open*. `node scripts/parse.mjs --check-lexicon 'welazem yalazun.'` → `ERROR yalazun: /w/ goes before a reaction, not a call; … — more-turn-words.md#describe-turn-word`. The same id also carries a second rule, no `gl-`, `/ɡ/` or `/w/` on a number cheer or a span: `'yrawagel gelazem.'` gives the same message.
3. **Stacked questions** (`#stacked-questions`). The page says `yol yel vabuvul dubogal zawan.` and `yol yel ? vabuvul dubogal zawan.` are *the same request*; `node scripts/reading.mjs` gives the second `(attitude edge:tone "" mark ? rest)` on every claim term.

### tone-marks.md

4. **Showing your tone** (`#showing-your-tone`). The page: *their order doesn't matter: `?!` and `!?` sound the same.* `node scripts/reading.mjs '?!zalazun dodozel vayebel.' '!?zalazun dodozel vayebel.'` prints `mark ?!` and `mark !?`.

### dependents.md

5. **Dependent clauses** (`#dependent-clauses`). *`darl` never goes on the noun* has no rejection id of its own: `node scripts/parse.mjs 'zazozon vayebel dodozel darl zodozel veruvol.'` → `ERROR dodozel darl: two nouns of one role, or two verbs, in one clause close with a join word … — joins.md#right-close`.
6. **Because, although** (`#hinges`). Solver row 59 makes a `bl-` noun after `thezem` the obstacle; with a proper name the reader leaves it: `node scripts/reading.mjs probe` on `zazozon vowurol thezem blalazun.` → `left t:0.0 noRow overlay:clause_hinge:th`, while `zazozon vowurol thezem blozulul.` is not left.
7. **So that** (`#so-that`). D-64's entry names *a letterless same-role `ovam`* under `retiredPurposeHinge`; the parser rejects `zazozon ovam vowurol.` with a bare-word error (`questions.md#fill-ask`), not that id. The part stays a hand entry.
8. **Practice** (`#beginner-practice`). Fix it sentence 1 (*Alazun peeks despite a guard.*) is marked `<!-- lint: error -->` but parses: `node scripts/parse.mjs 'zalazun vebumol thezem barl zagayul.'` → `z-Alazun | v-peek | th-although | b-that-clause | z-guard` (`barl` as a `/b/` stand-in after a bare `thezem`, so `standInHost` does not run). Fix it 2 (`zazozon balazun darl vezuyol zagayul veruvol.`) fails with the short-reply error, not a stand-in id.

### sentence-linkers.md

9. **Sentence linkers** (`#sentence-linkers`). `unassigned-reserved.md` § *Sentence linkers* says firm `-l` on *meanwhile*, *next*, *by the way* is rejected; the parser reads each as a topic word: `node scripts/parse.mjs 'zalazun veruvol. xugorol zazozon vowurol.' 'zalazun veruvol. xevewol zazozon vowurol.' 'zalazun veruvol. xavedal zazozon vowurol.'` → `… . x-clock | z-Azozon | v-walk`, `x-film`, `x-fries`. The hand entry stays.

### stand-in-vowels.md

10. **Stand-in vowels** (`#stand-in`), dropped inner `/z/`. The page allows it only after `dorl` / `durl` in the outer `/d/` with one plain `/b/`, the subject being that `/b/`. The parser accepts it everywhere and the reading leaves the subject empty: `node scripts/parse.mjs --check-lexicon 'zazozon vezuyol balazun darl vehohel.' 'zazozon valom dorl vehohel.' 'zazozon vowurol thahum blarl vehohel.'` all parse; `reading.mjs probe` on `zazozon vezuyol balazun dorl vehohel.` → `holds(ezuyo(z(azozo),d(cl(ehohe)),b(alazu)))`.
11. **Stand-in vowels**, `thohem blurl`. The page: the sentence after `blurl` is the condition that must not hold. `reading.mjs probe --program` gives `zazozon vowurol thohem blarl zalazun vezuvel.` and `… thohem blurl …` the same program (`fits(c("t:0.0"),ezuve(z(alazu)))`, no `neg`).
12. **Stand-in vowels**, `/y/` and `/x/` spellings. The hand entry reserves them (*open*); the parser accepts them: `node scripts/parse.mjs --check-lexicon yarl yarth yarn xarth xarn xurth` → `y-statement` ×3, `x-none` ×2, `x-no`.
13. **Stand-in vowels**, `-x` on a stand-in. The hand entry names no rejection; the parser rejects it with the joins id: `node scripts/parse.mjs --check-lexicon darlx` → `ERROR darlx: a join takes -x after -r on /z/ /d/ /b/ … — joins.md#unspecified-member-r-phrase` (`joinPlural`).
14. **Stand-in vowels**, `gohevem` after `-rl`. It raises `unpickedEnding` (`knowing.md#when-unsure`), not `unpickedStandIn`: `node scripts/parse.mjs --check-lexicon 'zazozon vezuyol darl gohevem zalazun vehohel.'`.
15. **Pointing back** (`#stand-in-back`). `standInRole` anchors `#stand-in`, but the sentence it enforces (*Stand-ins fill `/z/` `/d/` `/b/` only; …*) is in `#stand-in-back`. That sentence does not name `/v/`, and the parser reads `varl` `varm` as `v-that-clause` / `v-that-clause.open` and `varth` as `v-and` (`--check-lexicon varl varm varth`); possibly no difference, since `/v/` has the named `-rn` verbs.

### stand-in-roles.md

16. **Verbs that name a speech act** (`#speech-act-verbs`). A named stand-in verb has no solver row: `node scripts/reading.mjs probe` on `zazozon varn zalazun vehohel.` → `left t:0.0 noRow slot:dependent`, an empty program.

### unassigned-reserved.md § Turn words

17. The D-43 entry's spellings (`yohumal bazozon.`, `yalazun bazozon.`) fail with `shortReplyNoSentence` (`fill-ask-jobs.md#short-replies`), not a turn-word rule; `welazem yel` fails with `turnMidSentence`, not a `/w/` rule; D-59's third act word (`yul yul yul vowurol.`) fails with a parse error that carries no rejection id.

## Open questions

Each difference above is one: does the page or the engine change? None is ruled here.
