# Rulings for predication, questions and fill-ask

**Status:** IDEA, 2026-12-05. The differences that `grammar-tables-predication-questions.md` logged and left alone, gathered for the proposal that rules them, as `grammar-tables-compounds-pronouns-rulings.md` does for the batch before it. None is settled.
**Related:** the batch's run-state folder, deleted with the plan (`git show C^:docs/plans/run-state/grammar-tables-predication-questions/FILE`, where C is `git log --diff-filter=D -1 --format=%h -- docs/plans/run-state/grammar-tables-predication-questions`; the **Differences** of `S1.md` to `S3.md`, `R1.md` to `R5.md`, `E1.md`, `E2.md` and `E4.md`), `grammar-tables-later-batches.md` (*Left by the predication, questions and fill-ask batch*, which lists the rules still in code and the fields they need), [grammar tables](../../meta/grammar-tables.md), `src/grammar/predication/`, `src/grammar/questions/`, `src/grammar/fill-ask.ts`, [unassigned-reserved.md](../../meta/unassigned-reserved.md).

## Problem

The batch moved predication, the questions and the fill-ask roles onto rows with the engines' output unchanged (`engine-diff` 0 and `sweep` unchanged in every phase), so it ruled nothing. Where a page and an engine differ, the row follows the engine. The differences below wait for a ruling before a row, a page or an engine changes.

Repro lines run `node scripts/parse.mjs` (a form and its gloss or error) or `node scripts/reading.mjs`.

## Sketch

By page and H3.

### predication.md

1. **Identity** (`#identity`), *`-x` on `gorel`*. The hand entry is *open*, but the parser accepts the form, so `reserved.identityPlural` has no reject witness. `node scripts/parse.mjs --check-lexicon 'zalazun gorelx blazozon.'` → `z-Alazun | [g-IDENTITY-x | bl-Azozon]`.
2. **Identity**, *`goren` / `gorer` as identity* (closed, D-33). Both parse, with other readings, so no spelling can be a reject witness of `reserved.identityEnding`. `node scripts/parse.mjs --check-lexicon 'zalazun goren blazozon.' 'zalazun gorer blazozon.'` → `z-Alazun | [g-Oren | bl-Azozon]` and `z-Alazun | [g-←coin | bl-Azozon]`.
3. **Identity**, *a `/z/` or `/d/` as the second label*. No id of its own: the forms raise other families' ids, so `reserved.identityLabelLetter` carries `noWord` as a stand-in. `node scripts/parse.mjs 'zalazun gorel zazozon.' 'zalazun gorel dazozon.'` → `joinlessRun` and `shortReplyNoSentence`.
4. **Identity**, the hosted `/b/` after `gorel`. `sentence.gPackage.B` is homed on `predication.md#identity` (`constructions.ts`), while its class key `slot:hosted` has its hand anchor on `clause.md#extra-nouns` (`classes.ts`, the `gPackage.[BG]` pattern). The row cites the key's anchor first. `node scripts/parse.mjs --constructions 'zalazun gorel blazozon.'` lists `sentence.gPackage.B`.

### questions.md

5. **Polar particle** (`#polar-particle`), the topic-only question. D-31 closes it, but the parser accepts it, so `reserved.topicOnlyQuestion` has no reject witness and no rejection id. `node scripts/parse.mjs --check-lexicon 'yel xazozon.'` → `y-question | x-Azozon`.
6. **Polar particle**, D-31's throwaway *And you?*. `yel zazozon zam.` fails as a first sentence and parses after one, so the row's advice puts it after a sentence. `node scripts/parse.mjs 'yel zazozon zam.' 'zalazun vowurol. yel zazozon zam.'` → `shortReplyNoSentence`, then a gloss.
7. **Fill-ask** (`#fill-ask`), *leave no join `-r` in the answer*. The parser accepts the answer with `-r` (`prose.pending`). `node scripts/parse.mjs --check-lexicon 'yel zar vowurol. zar.'` → `y-question | z-wh | v-walk . z-something`.
8. **Fill-ask**, the one-noun citation answer. The page reads it as the answer; the construction trace reads it as a greeting, and only the reader's `fillAnswers` links it (`answer:answer`). `reading.blankAnswer` fires on lettered short replies only. `node scripts/parse.mjs --constructions 'yel zar vowurol. azozon.'` lists `reading.greeting` and no `reading.blankAnswer`.
9. **Fill-all** (`#fill-all`), *put all the blanks first*. A blank after a known word is accepted (`prose.pending`). `node scripts/parse.mjs --check-lexicon 'yel zazozon dar vayebel.'` → `y-question | z-Azozon | d-wh | v-see`.

### polar-inventory.md

10. **Check-backs** (`#check-backs`), the act word. The page teaches a check-back as `yel` or `yem` and a polar word; the grammar's `leftEdgeTag` takes any act word, and `checkBackBody`'s message names `yel`. `node scripts/parse.mjs --check-lexicon 'yal yaol.'` → `y-statement | y-yes`; `'yal yaol zazozon vowurol.'` → `checkBackBody`.

### fill-ask-jobs.md

11. **What kind?** (`#what-kind`), line 22: *only a one-noun answer to `zar` or `dar` may be written as a citation with no letter*. A citation reply after other blanks is accepted, read as a greeting that answers nothing (`resolve.ts` fills no `/b/` blank from a citation). `node scripts/parse.mjs --constructions 'yel bar zahelan vowurol. azozon.' 'yel gar zodozel. azozon.'` → a gloss for both, with `reading.greeting`.
12. **Short replies** (`#short-replies`), lines 227 and 229: a lone `vul` as a reply. The parser reads it as a standalone `/v/` join, and the reply rule sits in the reader and realizer (`replies.ts`), not under `reading.shortReply`. `node scripts/parse.mjs --check-lexicon --constructions 'zodozer gelazem. vul.'` lists `reading.join` and `reading.ordinary`; `'zahelan vowurol vul. vul.'` lists `reading.shortReply` as well.
13. **Short replies**, line 179, the quote half (*a quote is someone else's words, so a reply never reaches past either*). `sentenceBeforeReply` (`resolve.ts`) stops only at a goodbye; the quote half has no witness and was not probed.
14. **Short replies**, D-80's advice *the host is written after it (`wal guzemel.`)*. The example is rejected as a first sentence and right only as a reply. `node scripts/parse.mjs 'wal guzemel.'` → `shortReplyNoSentence`.
15. **Fix it** (`#beginner-fix-it`), item 1, `yol bar zalazun vezuvel.` marked `<!-- lint: error -->`. The parser accepts it: the error is the act word and the missing place hook, meaning errors no row names. `node scripts/parse.mjs --check-lexicon 'yol bar zalazun vezuvel.'` → `y-command | b-something | z-Alazun | v-sleep`.

### Seen, not this batch's

16. `constructions.ts`'s summary of `reading.bareQuestion` says `yol. / yom.`; the trace (`construction-trace.ts`) and the page give `yel.` / `yem.`. A stale summary: `node scripts/parse.mjs --constructions 'yel.'` lists `reading.bareQuestion`.

## Open questions

Each difference above is one: does the page or the engine change? None is ruled here.
