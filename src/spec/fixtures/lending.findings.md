# Book lending pilot: findings

What writing `lending.spec.ab` (66 sentences, from `lending.en.md`) found. Every sentence parses (`node scripts/parse.mjs --check-lexicon`, exit 0). Trip verdicts come from `npm run -s realize -- view` over all sentences, run twice:

- **compound log** (`tmp/logs/scratch/lending-view.log`): the fixture as written, with the x-compound project names. 14 ok, 49 gap:noRule, 2 gap:noSpell, 1 different.
- **single log** (`tmp/logs/scratch/lending-view-single.log`): a scratch copy with single-root stand-in names (`zohahan`, `zageran`, `zemunan`, `zugowan` for Anaxohahan, Anaxageran, Unoxemunan, Araxugowan), to see the gaps the names hide. 40 ok, 19 gap:noRule, 6 gap:noSpell, 1 different.

Each verdict below names its log. The solver (`node scripts/reading.mjs clashes src/spec/fixtures/lending.spec.ab`) finds no clash.

## Workarounds

One entry per sentence that needed a workaround. *Trip* is the single log's verdict, then the compound log's where it differs.

| Id | English | Ageben used | Nearest form the grammar lacks | Trip |
|----|---------|-------------|--------------------------------|------|
| G3 | In code, Anaxageran is the table `<loans>`. | `zanaxageran g<loans>.` (a loan adjective) | identity with a span: `zanaxageran gorel b<loans>.` is rejected as a short reply, and so is `bl<loans>` | single: gap:noRule, *a predicate that is not one plain adjective*; compound: gap:noRule, *a name of several parts* |
| G4 | Unoxemunan is the reminder mailer, the job `<send_reminder>`. | `zunoxemunan g<send_reminder>.` | as G3 | as G3 |
| G5 | Araxugowan is the payment account service. | `zaraxugowan gugowal.` (clipboard, alias *accountability*) | a root for *service* in the software sense (`eboda` plate / service is waiting at table) | single: ok; compound: gap:noRule, *a name of several parts* |
| G6 | Alazun is the head librarian. | `zalazun gagayul.` (guard) | a root for *librarian* | ok in both |
| L8 | The library never lends a lost book. | `danal goguvom` (book, failure) | a root sense *lost*: on `oguvo` it is an alias only, and `goguvom` glosses as *failure* | single: ok; compound: gap:noRule, *a name of several parts* |
| D4 | Some book is lost, judging by the clues. | `zanal goguvom vuzuvem theyom.` | as L8 | ok in both |
| F6 | The library excludes lost books. | `danal goguvom vuan` | as L8 | single: ok; compound: gap:noRule, *a name of several parts* |
| R7 | When a member's payment fails, Unoxemunan emails the member. | `… thohem blarl zegayaxeyer varaxol.` (the member can't pay right now) | a word pairing for *the payment fails*: `zegayaxeyer varal voguvom` is rejected as two verbs | single: gap:noSpell, `z-←group-x-person` (see [Gaps found](#gaps-found), C); compound: gap:noRule, *a name of several parts* |
| R10 | Unoxemunan reads Anaxageran, then writes the email, then sends it. | the full `-n` name in each clause | a resume of an x-compound name: `zunoxemunor`, `zanaxageror` read as compounds, not resumes | single: ok; compound: gap:noRule, *a name of several parts* |
| P14 | When does Araxugowan charge the late fee? | `yel har zaraxugowan daruxuderem varal.` (*pay*) | a verb for *charge* (billing); `erazu` is *charge* as in a rhinoceros's | single: gap:noRule, *a compound whose last part's ending changes its label*; compound: gap:noRule, *a name of several parts* |

Not workarounds, but worth a reviewer's eye: P14's Ageben says *pay*, so it reads "When does Araxugowan pay the late fee?"; F12's *computes* is written `varuyol` (*write*), though a root exists (see [Vocabulary](#vocabulary)).

### Classes

The gap audit (A1) gives each workaround, and each solver `noRow` the pilot left, one class: *parser bug*, *reader gap* (a field or a kind the IR needs that the readings or a shared answer do not give), *solver gap* (the reading carries it; the solver has no row), *grammar gap* (no taught form; a write-up under [Proposed decisions](#proposed-decisions)), or *convention* (a taught form or a lexicon choice settles it).

| Id | Class | What settles it, or the reproduction |
|----|-------|--------------------------------------|
| G3, G4 | grammar gap, plus a parser bug in the message | No page teaches a span after a `bl-` host; [decision 1](#proposed-decisions). The message is wrong: `node scripts/parse.mjs 'zanaxageran gorel bl<loans>.'` says *a bl- word … needs one there*, though `gorel` is right before it (`zalazun gorel blazozon.` parses). `bl[azozon]` and `bl@<loans>` give the same message. |
| G5, G6, P14 | convention (lexicon) | a stand-in root until a row lands; [decision 4](#proposed-decisions) |
| L8, D4, F6 | convention (lexicon) | as G5; *lost* is decision 4's |
| R7 | grammar gap | no taught form for *X fails to V*; [decision 2](#proposed-decisions). `node scripts/parse.mjs 'zegayaxeyer varal voguvom.'` is rejected as two verbs. |
| R10 | convention | not a gap: a resume repeats the name's stem plus `-r`, so `zunoxemunar` (not `zunoxemunor`). `zunoxemunan danaxageran vayebel xan zunoxemunar demunal varuyol xan zunoxemunar dwuder voboham.` reads both as resumes (`z-←Uno-x-Emunan`). The fixture can respell R10 in a follow-up. |
| R11 | reader gap (`statementKind`) | the reading carries the prescription (`lexReading:sake`, `stanceVowel: front`), but no kind row reads it, so the IR files *should be short* as `fact`. The grammar says the act *ought to happen, not that it is happening* (`ought-for-a-sake.md`). Reproduce: `npm run -s reading -- --json 'zunoxemunan demunal gamezem varuyol thowethem blegayaxeyel.'`, then the IR's `kind` for R11. |
| R5 | reader gap (`statementKind`) | both joined clauses carry `wordFamily:say` (`hwovor`, `hwozem`), but the top reading has no frames, only `clauses list xam(…)`, so the IR files R5 as `fact` where L4 (`hwovor` alone) is `requirement`. Reproduce: `npm run -s reading -- 'zunoxemunan degayaxeyel vunom hwovor xam zegayaxeyer dunomx vezohum hwozem.'` |
| [Gaps found](#gaps-found), J | solver gap | each `noRow` there is a reading the solver has no row for, not a reader gap: `writingSpan`, `overlay.onlyIf.stance` (`thebem`), `join.not`, `overlay.pattern.stance` (`thubom`), `overlay.deduced.stance` (`thanam`), `overlay.iff.stance` (`thewum`), `slot:bar`, `overlay.residue.adverb`, `overlay.former.adverb`, `clauseJoin`, `overlay.if.stance`, `token.force`, `word.reading.sake`, `overlay.notYet.stance`, `overlay.noLonger.adverb`, `word.reading.restrictor`, `overlay.attemptTrial.adverb`, `word.xFamily.ability`, `join.everythingBut`, `overlay.patternStrong.stance`. Besides those: `overlay:clause_hinge:stance: unused` at D9, and `carry:channel: unused` at D6, D8, F1, F2, R1 to R4, R6 and P11. Reproduce: `node scripts/reading.mjs clashes src/spec/fixtures/lending.spec.ab` |

### Spot check

Ten `= English` lines checked against one batched `node scripts/parse.mjs --llm-prompt` call (L1, L9, D3, D7, R6, R11, P2, P11, P15, F10). L1, D3, R11, P2 and P15 match. The mismatches:

| Id | English | What the Ageben says | Fix (parses) |
|----|---------|----------------------|--------------|
| L9 | No member may see another member's loans. | *No member is forbidden to see a member's loans*: `zul` opens before `hwovul` and covers it, so the ban is denied, and *another* is missing | `zual gegayaxeyel dageram om blegayaxeyel dur vayebel hwovul.` (every member is forbidden; `dur` *another*) |
| D7 | A member pays a late fee if and only if they do not return the book by the due date. | `harum` is the hinge *until* with no time after it, and `hul` a restrictor; the due date is not in the sentence | `… thewum blarl zegayaxeyer danal habam blarum vewuhom vul.` (*before the deadline*, then *not*) |
| R6 | Unoxemunan reminds a member only on the due date. | `harum hal` glosses *until, only when*: again no due date | `zunoxemunan degayaxeyel vunom herom blarum hal.` (*only at the deadline*) |
| F10 | Late fees paid before the change still count. | `haram` is RESIDUE: *the late fee has been paid, and that still stands*; *before the change* is missing | none tried: the change needs naming first |
| P11 | Members may pay faster by card: find out before building. | `thomal` (MAY, find out) carries *find out*; *before building* is not in the sentence | drop *before building* from the English, or add a `habam` clause |

The [Vocabulary](#vocabulary) row that reads `harum` as a time word is the source of D7 and R6: `harum` is the hinge *until* (`say-reasons.md`, the cue table); *on the due date* is `herom blarum`, *by the due date* `habam blarum`.

## SHOULD

| Id | English | Candidate reached for | Reason given |
|----|---------|-----------------------|--------------|
| R11 | Reminder emails should be short, so members understand them. | prescription for a named sake: `thowethem blegayaxeyel` | a human need (members' understanding) |
| R12 | Reminders should go out at 09:00. | soft act: `yom yal` | none |

No SHOULD sentence reached for the open restrictor `huam`; D1 uses `huam` as plain *usually*, a generalization, not a norm. Both sentences match the expected outcome (prescription where a human need is the reason, soft act otherwise). Two sentences are a small sample: the third candidate was never tempting here, which may say more about the system than about `huam`.

The two candidates land in different IR kinds: R12 is `norm`, R11 is `fact` (a reader gap, see [Classes](#classes)). The write-up is [decision 3](#proposed-decisions).

## Vocabulary

Each noun, by layer.

**Layer 1, lexicon roots and compounds** (published unless marked):

| Concept | Form | Note |
|---------|------|------|
| book | `ana` (`danal`) | `anam` is *knowledge*, so book stays on `-l` |
| library | `anaxohaha` (unpublished x-compound, book-x-house) | the published compound is `analohaha` (*library*); the fixture missed it |
| ledger | `ena` | |
| loan | `agera` `-m` (*credit*) | alias *loan* |
| credit card | `agera` `-l` | |
| due date | `aru` `-m` (*deadline*) | the fixture also wrote `harum` as if it were *on the due date*; it is the hinge *until* (see [Spot check](#spot-check)) |
| fee | `udere` (glosses *cost*) | |
| late fee | `aruxudere` (unpublished x-compound, deadline-x-cost) | the published compound `ebayomara` is *fine* (a penalty for breaking a rule) |
| money, cash, debt | `ara` | alias *payment* |
| reminder | `uno` `-m` | |
| email | `emuna` | |
| phone | `ovewe` | |
| ID | `ane` | |
| member | `egayaxeye` (unpublished x-compound, group-x-person) | no root for *member* |
| person | `eye` | |
| day, night, weekend | `bazurom`, `hanurul`, `heyaham` | |
| service, account | `ugowa` (*clipboard*, alias *accountability*) | stand-in, see G5 |
| librarian | `agayu` (*guard*) | stand-in, see G6 |
| verbs | `vewuhom` return, `voboham` send, `vuravam` extend, `vubowam` reserve, `vageral` lend, `varal` pay, `varuyol` write, `vayebel` see, `vunom` remind, `vezohum` cancel / turn off | *borrow*, *charge* (billing) and *compute* were not written with their own root |

**Layer 2, project `-n` names (5):** Anaxohahan (the library), Anaxageran (the loan ledger), Unoxemunan (the reminder mailer), Araxugowan (the payment service), Alazun (the head librarian). Four are x-compounds; they appear in 41 of the 66 sentences, and they block the realizer in 38 (see [Gaps found](#gaps-found), A).

**Layer 3, opaque spans (3):** `<loans>` (G3), `<send_reminder>` (G4), `<charge_fee>` (P10).

Counts (A1, from the gloss of every sentence): layer 1, 35 content stems on `z`, `d`, `b`, `g` and `v` words, plus the time words; 3 of them unpublished x-compounds (*member*, *late fee*, *library*) and 2 stand-ins (*clipboard*, *guard*). Layer 2, 5 names. Layer 3, 3 spans. The proposed lexicon rows are [decision 4](#proposed-decisions).

**Missed published forms** (a lexicon choice the fixture could still make): `analohaha` for *library* (G1), `ebayomara` for *fine* if *late fee* is read as a fine, and `aboro` (*calculation*, alias *compute*) for F12's *computes*. **Recommendation:** respell G1's predicate and the library name with `analohaha`, and F12 with `aboro`, in a follow-up; keep `aruxudere`, since a late fee is not a penalty for breaking a rule. Confidence: medium.

## Gaps tested

- **Data shape and cardinality:** L1 (`danalx grawal uel grazal`, more than five books), L6 (`bazurom grabahul`, fourteen days), D2 (312 loans), and the of-relation `om` in L3 (a member's ID), L9 and P15 (their own fees). Ranges and numerals read naturally and trip ok (L6, D2 single). The of-relation parses but does not trip (L3, L9: [Gaps found](#gaps-found), E). The pilot never states a bare cardinality (*a member has at most five loans*); L1 states it as a forbidden act. **Recommendation:** treat of-relations + ranges as the form, and add one bare cardinality sentence to the next pilot. Confidence: medium.
- **Defaults:** R5, `zunoxemunan degayaxeyel vunom hwovor xam zegayaxeyer dunomx vezohum hwozem.` (a convention, and the member's call to turn it off), beside R4 (`hwozem` alone). It parses with the meaning intended; its trip fails only on the compound resume (C). **Recommendation:** no missing form; a convention plus `hwozem` is the default. Confidence: medium.
- **Event triggers:** D6 and R7 use the hinge `thohem blarl …`. The restrictor's occasion clause `huxal blarl …` parses; `hal blarl …` is rejected (*hosted stand-in is `blarl` after a listed hinge*), and `hoxal` is rejected (a hooked join needs a time hook). **Corrected by A1:** `huxal blarl` is not an occasion clause: it is the hooked join *never since* (`hooked-joins.md`, a sentence as the time bound), so it would make R7 *never since the member could not pay*. No decision is needed; the grammar already gives the forms, and the convention is:
  - a condition that is enough for the action: the hinge `thohem blarl` (D6, R7 as written);
  - a recurring trigger, *whenever S*: the restrictor `hual` before the time hinge `herom blarl` (*while*, *when*): `zunoxemunan begayaxeyel demunal voboham hual herom blarl zegayaxeyer varaxol.` glosses `h-always | [h-while | bl-that-clause]`;
  - a one-time *when S*: `herom blarl` alone (`zanalohahan begayaxeyel dunom voboham herom blarl zegayaxeyel dageram vuravam.`).

  Pick `thohem` when the event is the reason the action happens, `hual herom` when only the timing ties them.
- **Rationale that is not a human need:** F1, `… thahum blarl zemunal gadurom.` (because email is fast) parses; its trip gap is the compound topic, not the hinge (B). Confirmed. Confidence: high.
- **SHOULD:** R11 and R12; see [SHOULD](#should).

## Gaps found

Realizer gaps first (`npm run -s realize -- view '<sentence>'` reproduces each), then the solver and the tools.

- **A. A name of several parts** (`thingLeaf`, `src/realize/terms.ts` 150). The realizer cannot spell an x-compound `-n` name. It blocks 35 sentences in the compound log, and 3 more where the name is the topic (L1, R1, P1: *a compound whose last part's ending changes its label*, at `topicLeaf`, `link-linker.ts` 41). With single-root names, 26 of those 38 trip ok. Reproduce: `npm run -s realize -- view 'zanalohahan ganaxohahal.'`
- **B. A compound whose last part's ending changes its label** (`stemLeaf`, `terms.ts` 174). The compound `aruxudere` (late fee) is in 13 sentences; this is the first gap of 12 of them in the single log (D8, F1, F2, F3, F5, F7, F9, F10, F11, F12, P14, P15), and D7 stops earlier, at G. Reproduce: `npm run -s realize -- view 'zaruxuderem b+5% vabuhom.'`
- **C. No Ageben form for a resume or holder of a compound noun** (gap:noSpell). `zegayaxeyer` (`z-←group-x-person`) in D9, R5, R7, P1, P13; `blegayaxeyel` as a sake holder (`bl-group-x-person`) in R11 (6, single log). Reproduce: `npm run -s realize -- view 'zegayaxeyel aol blageral voguvom xan zegayaxeyer aol blaral varal theyul.'`
- **D. A span as predicate** (*a predicate that is not one plain adjective*, `predicateUnit`, `terms.ts` 588): G3, G4. Reproduce: `npm run -s realize -- view 'zageran g<loans>.'`
- **E. The of-relation `om`** (*frame slot:newMember*, `clauseFrames`, `claim.ts` 172): L3, and L9 (with the join `u`, `joinSeries:not:kind`). Reproduce: `npm run -s realize -- view 'zanalohahan danel om blegayaxeyel vayebel hwovom blalazun.'`
- **F. A holder stance word between two framed nouns** (`frames-stance.ts` 332): D3. Reproduce: `npm run -s realize -- view 'zegayaxeyelx thebamalazun thalom dageramx vuravam.'`
- **G. `harum` as an until hinge with no time** (`timeHingeDetail`, `details-hinge.ts` 58): D7. Reproduce: `npm run -s realize -- view 'zegayaxeyel daruxuderem varal thewum blarl zegayaxeyer danal harum vewuhom hul.'`
- **H. A restrictor over a time word that is not a plain content word** (*unit:adverb that is not a plain content word*, `adverb`, `terms.ts` 369): R6. Reproduce: `npm run -s realize -- view 'zunoxemunan degayaxeyel vunom harum hal.'`
- **I. Trip different:** P11 realizes as `zegayaxeyelx thomal hadurom varal aol blageral.` and its reparse differs at `0.order.0.over.hosted.stem.0.0.sense`. Reproduce: `npm run -s realize -- view 'zegayaxeyelx aol blageral hadurom varal thomal.'`
- **J. Solver rows missing (noRow, no clash):** `writingSpan` (G3, G4), `overlay.onlyIf.stance` (L7), `join.not` (L9), `overlay.pattern.stance` (D1), `overlay.deduced.stance` (D5), `overlay.iff.stance` (D7), `slot:bar` (F3, F4), `overlay.residue.adverb` (F10), `overlay.former.adverb` (F11), `clauseJoin` (R5, R10, P1, P13), `overlay.if.stance` (R7), `token.force` (R8, R9, R12, P10, P14), `word.reading.sake` (R11), `overlay.notYet.stance` (R13), `overlay.noLonger.adverb` (R14), `word.reading.restrictor` (P2, P3), `overlay.attemptTrial.adverb` (P7), `word.xFamily.ability` (P8, P9), `join.everythingBut` (P12), `overlay.patternStrong.stance` (P15). Ids are mapped from the solver's turn indexes. Reproduce: `node scripts/reading.mjs clashes src/spec/fixtures/lending.spec.ab`
- **K. `clashes` does not read the spec line format.** It parses the file line by line, so each `@ id` and `= English` line is a parse error (*skipped*, 132 lines), and it reports by turn index, not by id. Reproduce: as J.

## Proposed decisions

From the gap audit (A1). Each option is weighed against the feature criteria (goals, common problem, easy to use, avoids shame, reminders where needed). Every Ageben form below parses (`node scripts/parse.mjs --check-lexicon`). Conventions the grammar already settles are not here: event triggers ([Gaps tested](#gaps-tested)), defaults, the resume `zunoxemunar` and the due date as `herom blarum` / `habam blarum` ([Classes](#classes), [Spot check](#spot-check)).

1. **A span after a `bl-` host** (G3, G4). *Anaxageran is the table `<loans>`* is an identity, whose second label goes on `bl-` after `gorel` (`zalazun gorel blazozon.`). The parser rejects a span there (`gorel bl<loans>`, `gorel bl@<loans>`, and a cite, `gorel bl[azozon]`), and no page teaches it. The fixture wrote `g<loans>`, a loan adjective (*is loans-ish*), which says a quality, not *the same thing*.
   - (a) Let a span stand wherever a `bl-` word does (`zanaxageran gorel bl<loans>.`), as the spans page already says *a span fills any role a word can*. Common problem: a spec names code objects in nearly every glossary line. Easy: no new rule to learn, the learner's guess becomes right. Cost: a parser change and a spans-page row.
   - (b) Convention, no change: the code name as a named `/ɡ/` label, `zanaxageran g@<loans>.` (`g-NAME.OPAQUE`), read as *goes by the name `loans`*. Easy, but it is *named*, not *is the same one*, so a check that compares identities misses it.
   - (c) Keep the loan adjective `g<loans>`. Wrong meaning; fails *helps with goals* (a precise claim reads as a vague one).

   **Recommendation:** **(medium)** (a), with (b) as the convention until it lands: one rule the learner already expects, and the meaning a glossary needs. Class: review later (new learning), since a parser and grammar-page change follow. Fix the parser's message in the same change ([Classes](#classes), G3).

2. **A failed act as a trigger** (R7, *when a member's payment fails*). No page teaches *X fails to V*: `zegayaxeyer varal voguvom` is two verbs, and `zaram om blegayaxeyer voguvom` reads *the member's debt fails*.
   - (a) The ability gap: `… thohem blarl zegayaxeyer varaxol.` (*the member can't pay right now*). Easy and taught, but it says inability, not a failed try.
   - (b) The try with its fallback: `zegayaxeyel howam varal xen zunoxemunan begayaxeyer demunal voboham.` (*a member tries to pay; failing that, Unoxemunan emails them*). Taught (`try.md`, failing that), keeps the attempt apart from its outcome, which the rationality goal favors.
   - (c) The tool fails: `… thohem blarl zegayaxeyer aol bageral voguvom.` (*the member fails with the card*), as P13 does. Right when the instrument is what fails.
   - (d) A new form: `voguvom` taking the failed act as its object. New learning for a meaning (b) and (c) already cover.

   **Recommendation:** **(medium)** (b) for a failed act and (c) when the tool fails, as the house convention; no new form. (a) stays for a known inability. Class: autonomous (writing), review later only if (d) is chosen.

3. **SHOULD** (R11, R12; see [SHOULD](#should)). R11 reached for the prescription for a named sake (`thowethem blegayaxeyel`, members' understanding), R12 for the soft act (`yom yal`, no reason given); nothing reached for `huam`, which D1 shows reads as *usually*.
   - (a) The expected split: a prescription when a human need is the reason, the soft act otherwise; a non-human reason (cost, latency) goes on the soft act as `thahum blarl …`, as F1 confirms. Reminders where needed: the prescription names whose good the advice serves, the compassion nudge in the one place it belongs. Cost: the writer picks an ending (`-l` invited, `-m` unasked, `-r` tryout), one extra choice per SHOULD.
   - (b) The soft act always, the reason as a sake motive: `yom yal zunoxemunan demunal gamezem varuyol thowethom blegayaxeyel.` One form for every SHOULD, and the IR already files it as `norm`. Loses the *advice, not yet done* reading the prescription gives.
   - (c) The open restrictor `huam`: a generalization (*as a rule, it is so*), not a norm; fails *helps with goals*, since it states a wish as a pattern.

   **Recommendation:** **(medium)** (a). It needs the reader gap in [Classes](#classes) (R11) fixed first, or the checks take every prescribed SHOULD as a stated fact; the kind row's choice (`norm`, or a kind of its own for advice) is the interpreter owner's. Class: autonomous (writing, a house convention); the kind row is autonomous (following the grammar: *the sentence says it ought to happen, not that it is happening*).

4. **Lexicon rows** for each concept the pilot needed more than once and had no published root for. Vocabulary by layer: layer 1, 35 content stems (3 unpublished x-compounds, 2 stand-ins); layer 2, 5 names; layer 3, 3 spans ([Vocabulary](#vocabulary)).

   | English concept | Concrete seed | Uses in the pilot | Now written |
   |-----------------|---------------|-------------------|-------------|
   | member (of a club or service) | a membership card on a lanyard | 38 words in 35 sentences | `egayaxeye` (group-x-person); the published `gobom` + `bl-` (*part of*) works but is a phrase: `zeyel gobom blanaxohahan danal vageral.` |
   | late fee | a stamped overdue slip tucked in a book | 14 words in 13 sentences | `aruxudere` (deadline-x-cost); the published `ebayomara` is a fine for breaking a rule |
   | lost (no longer found) | an empty hook where a key hung | 3 (L8, D4, F6) | `goguvom` (*failure*); *lost* is only an alias on `oguvo` |

   Not rows: *library* is published (`analohaha`), *compute* is published (`aboro`, F12 should use it), and *loan*, *payment*, *deadline* are aliases or senses that read right. *Service*, *librarian* and *charge* (billing) came up once each; a second pilot should count them.

   **Recommendation:** **(medium)** add *member* as a root from its seed, since a spec about people uses it in almost every rule and the compound is two concepts where readers expect one; publish *late fee* as a dictionary compound (spelling from `npm run convert-word`); add *lost* as its own root **(low)**, since three uses in one pilot is thin, and a second pilot would settle it. Class: autonomous (lexicon detail), each through the lexicon procedure.

## Pilot run

The four `spec` commands run once each on the pilot (W1). The summary, `lending-summary.spec.ab`, is an implementer's read-back in its own ids (`s1` to `s31`): it keeps 31 of the pilot's rules word for word, but for F1 and F2 (their reasons dropped) and R10 (the mailer's name resumed as `zunoxemunar`), and leaves out the glossary, the evidence notes and the planning sentences. Every summary sentence parses (`node scripts/parse.mjs --check-lexicon -` over its sentences, exit 0).

**Check** (`npm run -s spec -- check src/spec/fixtures/lending.spec.ab`, exit 1): 66 sentences, not ready to implement. Findings 2 fail, 11 warn, 95 note:

| Check | fail | warn | note |
|-------|------|------|------|
| incomplete | | 1 | 51 |
| question | 2 | | |
| left | | | 42 |
| openList | | | 1 |
| noChannel | | 9 | |
| sketch | | | 1 |
| assumedConsent | | 1 | |

**Trip verdicts** (`npm run -s spec -- render src/spec/fixtures/lending.spec.ab`, exit 0; `tmp/out/spec-render-lending.html`, the `round trip:` lines): 14 ok, 49 gap:noRule, 2 gap:noSpell, 1 different, the compound log's counts above. The page shows all 108 findings inline.

**Prompt** (`npm run -s spec -- prompt src/spec/fixtures/lending.spec.ab`, exit 0): `tmp/out/spec-prompt-lending.md`, 14,274 lines (about 383 kB): the IR of 66 records, then 109 note and warning lines under 63 ids (a finding about several sentences shows under each); the 2 fails are left out. Its size is almost all the IR's meaning views; a reviewer of the prompt reads the notes, not the JSON.

**Read-back** (`npm run -s spec -- readback src/spec/fixtures/lending.spec.ab src/spec/fixtures/lending-summary.spec.ab`, exit 0; full output `tmp/logs/spec-readback-lending-summary.txt`): pairs 31 (21 differ), missing 35, extra 0, conflicts 0, clashes within one side 0, left by the solver 66.

- **Wrong pairs, 4.** Pairing takes the first unpaired summary sentence whose claim matches, in spec order, and reads only the claim, so an earlier spec sentence with the same claim takes the copy meant for a later one: D1 ~ `s10` (D9's copy), R2 ~ `s21` (R6's), R3 ~ `s23` (R9's), P4 ~ `s28` (P5's). D9, R6, R9 and P5 are then *missing* though the summary states them word for word. So of the 35 missing, 31 are the sentences the summary leaves out and 4 are these.
- **Identical text that differs, 14 of the 21.** Every pair but the `same` ones carries `missing frame stance overlay:evidential:stance` and `sentence 0 differs in order`: in the pilot's log a sentence takes the evidential an earlier turn carries (the solver's `carry:channel`, 21 of the 66 *left*), and the summary's sentences, in another order, do not. For 13 of the 14 that is the whole diff; P1 ~ `s26` also differs in its `edge:force` frame and its claim. The 10 `same` pairs are the 8 Loans rules, R12 and P15. The other 7 differing pairs are the 4 wrong pairs above and F1, F2 and R10, which differ as written (a dropped hinge, a dropped sake, a resumed name).
- So the counts do not yet say *faithful*: a reviewer reads the pairs, not the totals. Whether pairing should prefer an identical claim with identical frames, and whether a carried evidential should count in a pair's diff, is a decision for the read-back's owner.
