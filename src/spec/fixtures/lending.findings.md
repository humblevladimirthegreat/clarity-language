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

## SHOULD

| Id | English | Candidate reached for | Reason given |
|----|---------|-----------------------|--------------|
| R11 | Reminder emails should be short, so members understand them. | prescription for a named sake: `thowethem blegayaxeyel` | a human need (members' understanding) |
| R12 | Reminders should go out at 09:00. | soft act: `yom yal` | none |

No SHOULD sentence reached for the open restrictor `huam`; D1 uses `huam` as plain *usually*, a generalization, not a norm. Both sentences match the expected outcome (prescription where a human need is the reason, soft act otherwise). Two sentences are a small sample: the third candidate was never tempting here, which may say more about the system than about `huam`.

**Recommendation:** keep the expected split as the house style for SHOULD, and let a second pilot with non-human reasons (*should cache, for latency*) test whether those reach for the soft act or for `thahum` plus a soft act. Confidence: medium.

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
| due date | `aru` `-m` (*deadline*); `harum` as a time word | |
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

Counts: about 20 concepts from layer 1 (3 of them unpublished x-compounds, 2 stand-ins), 5 names, 3 spans.

**Proposed lexicon rows** (concepts the pilot needed and had no root for; none added):

- **member**: used in 35 sentences as `egayaxeye`. Options: publish `egayaxeye` as a compound; a new root with a concrete seed (a badge, a membership card). **Recommendation:** publish the compound, since group-x-person reads as the concept. Confidence: medium.
- **lost**: three sentences (L8, D4, F6). Options: promote *lost* from an alias to a sense on `oguvo`; a new root (a seed: an empty hook where a key hung). **Recommendation:** a new root, since *failure* and *lost* clash in one sentence. Confidence: low.
- **service** (software): one sentence. Options: a new root (a seed: a counter window); keep the clipboard stand-in. **Recommendation:** wait for a second pilot to count it. Confidence: medium.
- **librarian**: one sentence. **Recommendation:** no row; a compound (book-x-guard) or a name serves. Confidence: medium.
- **charge** (billing): one sentence (P14). **Recommendation:** wait for a second pilot. Confidence: low.

**Missed published forms** (a lexicon choice the fixture could still make): `analohaha` for *library* (G1), `ebayomara` for *fine* if *late fee* is read as a fine, and `aboro` (*calculation*, alias *compute*) for F12's *computes*. **Recommendation:** respell G1's predicate and the library name with `analohaha`, and F12 with `aboro`, in a follow-up; keep `aruxudere`, since a late fee is not a penalty for breaking a rule. Confidence: medium.

## Gaps tested

- **Data shape and cardinality:** L1 (`danalx grawal uel grazal`, more than five books), L6 (`bazurom grabahul`, fourteen days), D2 (312 loans), and the of-relation `om` in L3 (a member's ID), L9 and P15 (their own fees). Ranges and numerals read naturally and trip ok (L6, D2 single). The of-relation parses but does not trip (L3, L9: [Gaps found](#gaps-found), E). The pilot never states a bare cardinality (*a member has at most five loans*); L1 states it as a forbidden act. **Recommendation:** treat of-relations + ranges as the form, and add one bare cardinality sentence to the next pilot. Confidence: medium.
- **Defaults:** R5, `zunoxemunan degayaxeyel vunom hwovor xam zegayaxeyer dunomx vezohum hwozem.` (a convention, and the member's call to turn it off), beside R4 (`hwozem` alone). It parses with the meaning intended; its trip fails only on the compound resume (C). **Recommendation:** no missing form; a convention plus `hwozem` is the default. Confidence: medium.
- **Event triggers:** D6 and R7 use the hinge `thohem blarl …`. The restrictor's occasion clause `huxal blarl …` parses; `hal blarl …` is rejected (*hosted stand-in is `blarl` after a listed hinge*), and `hoxal` is rejected (a hooked join needs a time hook). The pilot cannot tell which the grammar intends: the hinge reads as *if*, the occasion clause as *whenever*. **Recommendation:** use `huxal blarl` for recurring triggers (*whenever a payment fails*) and `thohem` for a one-off condition, and ask the grammar owner to confirm. Confidence: low.
- **Rationale that is not a human need:** F1, `… thahum blarl zemunal gadurom.` (because email is fast) parses; its trip gap is the compound topic, not the hinge (B). Confirmed. Confidence: high.
- **SHOULD:** R11 and R12; see [SHOULD](#should).

## Gaps found

Realizer gaps first (`npm run -s realize -- view '<sentence>'` reproduces each), then the solver and the tools.

- **A. A name of several parts** (`thingLeaf`, `src/realize/terms.ts` 150). The realizer cannot spell an x-compound `-n` name. It blocks 35 sentences in the compound log, and 3 more where the name is the topic (L1, R1, P1: *a compound whose last part's ending changes its label*, at `topicLeaf`, `link-linker.ts` 41). With single-root names, 26 of those 38 trip ok. Reproduce: `npm run -s realize -- view 'zanaxohahan ganaxohahal.'`
- **B. A compound whose last part's ending changes its label** (`stemLeaf`, `terms.ts` 174). The compound `aruxudere` (late fee) is in 13 sentences; this is the first gap of 12 of them in the single log (D8, F1, F2, F3, F5, F7, F9, F10, F11, F12, P14, P15), and D7 stops earlier, at G. Reproduce: `npm run -s realize -- view 'zaruxuderem b+5% vabuhom.'`
- **C. No Ageben form for a resume or holder of a compound noun** (gap:noSpell). `zegayaxeyer` (`z-←group-x-person`) in D9, R5, R7, P1, P13; `blegayaxeyel` as a sake holder (`bl-group-x-person`) in R11 (6, single log). Reproduce: `npm run -s realize -- view 'zegayaxeyel aol bageral voguvom xan zegayaxeyer aol baral varal theyul.'`
- **D. A span as predicate** (*a predicate that is not one plain adjective*, `predicateUnit`, `terms.ts` 588): G3, G4. Reproduce: `npm run -s realize -- view 'zageran g<loans>.'`
- **E. The of-relation `om`** (*frame slot:newMember*, `clauseFrames`, `claim.ts` 172): L3, and L9 (with the join `u`, `joinSeries:u:kind`). Reproduce: `npm run -s realize -- view 'zanaxohahan danel om begayaxeyel vayebel hwovom blalazun.'`
- **F. A holder stance word between two framed nouns** (`frames-stance.ts` 332): D3. Reproduce: `npm run -s realize -- view 'zegayaxeyelx thebamalazun thalom dageramx vuravam.'`
- **G. `harum` as an until hinge with no time** (`timeHingeDetail`, `details-hinge.ts` 58): D7. Reproduce: `npm run -s realize -- view 'zegayaxeyel daruxuderem varal thewum blarl zegayaxeyer danal harum vewuhom hul.'`
- **H. A restrictor over a time word that is not a plain content word** (*unit:h that is not a plain content word*, `adverb`, `terms.ts` 369): R6. Reproduce: `npm run -s realize -- view 'zunoxemunan degayaxeyel vunom harum hal.'`
- **I. Trip different:** P11 realizes as `zegayaxeyelx thomal hadurom varal aol bageral.` and its reparse differs at `0.order.0.over.hosted.stem.0.0.sense`. Reproduce: `npm run -s realize -- view 'zegayaxeyelx aol bageral hadurom varal thomal.'`
- **J. Solver rows missing (noRow, no clash):** `writingSpan` (G3, G4), `overlay.ebem.th` (L7), `join.u` (L9), `overlay.ubom.th` (D1), `overlay.anam.th` (D5), `overlay.ewum.th` (D7), `slot:bar` (F3, F4), `overlay.aram.h` (F10), `overlay.elam.h` (F11), `clauseJoin` (R5, R10, P1, P13), `overlay.ohem.th` (R7), `token.force` (R8, R9, R12, P10, P14), `word.reading.sake` (R11), `overlay.elom.th` (R13), `overlay.uvum.h` (R14), `word.reading.restrictor` (P2, P3), `overlay.owar.h` (P7), `word.xFamily.ability` (P8, P9), `join.ua` (P12), `overlay.ubol.th` (P15). Ids are mapped from the solver's turn indexes. Reproduce: `node scripts/reading.mjs clashes src/spec/fixtures/lending.spec.ab`
- **K. `clashes` does not read the spec line format.** It parses the file line by line, so each `@ id` and `= English` line is a parse error (*skipped*, 132 lines), and it reports by turn index, not by id. Reproduce: as J.
