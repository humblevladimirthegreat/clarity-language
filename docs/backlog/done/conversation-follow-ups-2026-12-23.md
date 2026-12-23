---
{
  "epic": "follow-ups.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine"
  ],
  "kind": "other",
  "audit": "review"
}
---
Fixes seven follow-ups in how a conversation goes on: a short reply that does not reach the sentence that asked, an answer that keeps the asker's *I* and *you*, a command or question with two new nouns, and a question whose links or speaker the log loses.

Parts, in order: Part 1, The loop: short replies and new nouns; Part 2, A question asked against the log.

To check in review: with two nouns said for the first time, each asks for any one such thing by itself, since `joins.md#new-member-in-a-command` says it of each noun.

## Part 1: The loop: short replies and new nouns

**Group:** **Kind:** `other`. **Tier:** `review`. **Cloud:** safe. **After:** none. **Areas:** engine. **Effort:** `high`.

**Items:**

- 2026-12-22 (`generic-ui-resolution`, phase 1): a short reply to the loop's own *which one?* cannot resume a step of a clause join, found by reading the code and not by a failing run: after `yol danal vobohal bahelan xan davonar vobohal balazun.`, `d<plan>.` reads as the last clause alone, with no clause join, so `replyTerm` (`src/interpret/run.ts`) finds no member at the step's place and the command is dropped. A question with its own `pick` is not affected; the generic UI's `pickFrom` (`src/generic-ui/host.ts`) falls back to the reply's last clause.
- 2026-12-22 (`wizard-talk`, phase 1): the loop's *which one?* can't be answered when the sentence that asked is not the last of its turn (`yol velobal deborar. yol vehohel.`): a short reply reaches only the sentence right before it (fill-ask-jobs.md#short-replies), so `replyTo` in `src/interpret/run.ts` finds another verb and drops the command. Read the reply after the sentence that asked, for a command and for a told statement.
- 2026-12-23 (`wizard-log`, phase 2): a fill answer said as a whole clause keeps the asker's persons: `fillClauseDraft` (`src/interpret/reply.ts`) puts the answer into the question's own words, so asked `yel zuwen deborar vewal bar.` (*whom did I give the bell to?*) a character says `zuwen deborar vewal buwen.`, *I gave the bell to me*. Swap *I* and *you* in the words kept from the question.
- 2026-12-22 (`generic-ui-mcp`, phase 1): a command whose joined clauses each mention a new noun is `beyond` (`yol dubogal vohel xan dumewel velobal.`, *open the box and take the magnifier*), since the reader puts both `slot:newMember` binders on the second clause and `loneNewMember` (`src/interpret/host.ts`) passes only a lone one; with one new noun, or a resumed one, the same join runs. Decide from `joins.md#new-member-in-a-command` whether each clause's own noun may pass by itself, since the two choices do not depend on each other.
- 2026-12-23 (`wizard-place-query`, phase 1): a question with two nouns said for the first time reaches no query of the generic UI: *is the book at the house?* (`yel zanal el blohahal.`) gets *I can't say* and calls nothing, where the same question about a name (`yel zalazun el blohahal.`) is answered. `queriesOf` (`src/generic-ui/host.ts`) holds a question's frames to the rows for commands, and `loneNewMember` (`src/interpret/host.ts`) passes a new noun only when it is the only one.

**State at the refill:**

- Item 42 holds, and by a failing run now. With a host whose bare *bell* refers to two bells and *red bell* to one, after `zuwen deboral vayebel.` the command `yol dubogar vohel xan deborar velobal.` asks `yel dar.`, and `deboral gerulol.` gives `dropped`. The same when the first clause asks. `replyTerm` (`src/interpret/run.ts:439`) looks for the step at its place among `members(reply)` (line 445), and the reply has no clause join.
- Item 50 holds: `yol velobal deborar. yol vehohel.`, then `deboral gerulol.`, drops the command, since line 446 compares the reply's verb with the step's. Two worse cases of it: after `yol velobal deborar. yel zar vowurol.` the reply is a parse error (`replyLetterMismatch`), so the question can never be answered in short; and when the later sentence has the asker's verb, the reply is taken, but the log holds it as the later sentence with the word put in. A told statement does the same (`zuwen velobal deborar. zazozon vowurol.`). The loop's own `yel dar.` is also checked after the whole turn, so it reads as a question about the last sentence.
- Item 54 holds: `fillClauseDraft` (`src/interpret/reply.ts:349`) for `yel zuwen deborar vewal bar.` with the answer `b-speaker` gives `z-speaker | d-←bell | v-give | b-speaker`. The generic UI shows it too: `yel dar zalazun vewal buwen.` (*what does Alazun give me?*) is answered `d<notes> zalazun vewal buwen.`, *Alazun gives me notes*, by the host.
- Item 44 holds: `yol dubogal vohel xan dumewel velobal.` is `beyond` with `binder:slot:newMember` twice; `yol dubogar vohel xan dumewel velobal.` runs. One clause with two new nouns is `beyond` too (`yol dubogal vewal bohoyol.`).
- Item 64 holds: `yel zanal el blohahal.` gets `zuwen vanam vul.` and calls nothing; `yel zalazun el blohahal.` calls the tool.
- Items 42 and 50 share one fix: both read the reply against the wrong clause, and the reader already records the reply's own words. `carriedOf(reading)?.said.reading` (`src/interpret/reply-record.ts:41`) gives `object: bell` with *red* as its predicate in every case above that parses, whatever sentence the words were put into.
- Items 44 and 64 share one fix: with `loneNewMember` (`src/interpret/host.ts:280`) changed in memory as step 5 says, `yol danal vobohal bahelan xan dodozel vobohal balazun.` runs its first step and asks *which one?* in its second, and `yel zanal el blohahal.` calls the tool and answers `yaol.`

**The change.**

1. (Items 42, 50) In `src/interpret/run.ts`, take a reply's answer from its own words. Write one function that gives the step's clause with the reply's words in place: the step's reading, with each role, the predicate and the first place detail that `carriedOf(reply)?.said.reading.claim` has put over the step's own. `replyTerm` reads the asked role (or the landmark) from it, with its adjective rule as it is, and no longer looks for a place in the clause join or compares verbs: `isShortReply` (line 422) already says that the turn has no verb of its own. `replyTo` (line 459) gives the same clause to `question.pick`, so `pickFrom` and `askApplication` (`src/generic-ui/host.ts:370`, `:209`) work for an earlier clause with no edit. A reply with no word in the asked role and no adjective answers nothing (`hadurom.`), so a noun that the sentence carries is never taken for the answer.
2. (Item 50) Split the turn where it asks, in `run.ts`. When a command (`dispatch`, line 395) or a told statement (`tellFrom`, line 377) asks and sentences follow it, the log keeps the turn's text up to the end of the sentence that asked, and the rest waits on `Pending`. The reply is then read and logged right after that sentence, so every reply path (`isShortReply`, the polar link of *may I?*, the log's own reading) is right as it stands. Once the command is over, the rest is logged as the same speaker's turn and dispatched, its statements not told twice; when the command is dropped, the rest is logged and not run, as today. Cut the text by the sentence's last word: `LexWord.at` less the entry's `words.first` counts the segments of `segmentUtterance` (`wordCount`, `src/interpret/log.ts`). Reason for the split over reading the reply aside: the log is read again as one text, so a reply left after the last sentence would be logged as a change to that sentence, a standing order included. Sentences of the rest get new reading ids, so read them again after the reply; do not keep the old ones.
3. (Item 50) Say the question about the sentence that asked. Pass the cut text as `before`, and when sentences follow the asker, put the step's verb in the question (`yel velobal dar.`, which reads after the turn; `stepRefusedDraft`, `src/interpret/reply.ts:147`, shows how to write the verb's leaf). A short reply reaches the sentence right before it, whoever said it (`fill-ask-jobs.md#short-replies`), and that is then this question.
4. (Item 54) In `fillClauseDraft`, swap the speaker's and the listener's leaves in what is kept from the question, in both branches (a role blank, a where blank), before the answer's leaf goes in: the labels are `specialPronoun()[pronounRoot("speaker")]` and `[pronounRoot("listener")]`, under any front (`bl-` after *of* included). The answer's own leaf is the answerer's and stays. *We* stays.
5. (Items 44, 64) In `src/interpret/host.ts`, let a new noun pass when every other binder on the command is a plain new noun too: `loneNewMember` keeps its test of the noun (one thing, no number) and asks the same of each other binder instead of refusing any. Rename it, and its comment. `joins.md#new-member-in-a-command` settles it: *a noun you mention for the first time asks the listener to act on one such thing, whichever one they pick*, said of each noun, and two first mentions commute (`docs/meta/interpreter.md:197`), so their order says nothing. A new noun beside `zual` stays as it is. `queriesOf` (`src/generic-ui/host.ts:573`), `ask.ts:64` and `narrow.ts:80` read the same row and need no edit.
6. (Part of item 47, which the group *The gate and the queries of the generic UI* (story `permissions-follow-ups-2026-12-23`, Part 1) quotes: it is here because this group owns the file.) In `question` (`src/interpret/run.ts:558`), when no fill draft spells, as for the value `a>b.txt`, push the answer's English alone with the shape `fillFragment` and no `ageben`, as `askReply` and `cascadeStopReply` (`src/interpret/reply.ts:188`, `:182`) do, in place of *I can't say*.
7. Bring `docs/meta/interpreter-hosts.md#the-host` up to date in **Resuming** and **A statement that asks** (the split, and what of the reply is read).
8. Tests. `run-ask.test.ts`: the join cases of item 42 (first clause and last), the three later sentences of item 50 (another verb, a question, a standing order, which must not change), a told statement with a sentence after it, `hadurom.` as no answer, a *yes* to *may I?* asked before the last sentence. `reply.test.ts`: the two person cases. `run.test.ts`: two new nouns in a join and in one clause, and one with a number still beyond; a held answer that does not spell. A new `src/generic-ui/loop.test.ts`: item 64's question, a described file picked in an earlier clause with another verb.

**Files:** `src/interpret/run.ts`, `src/interpret/reply.ts`, `src/interpret/host.ts`, `src/interpret/run-ask.test.ts`, `src/interpret/reply.test.ts`, `src/interpret/run.test.ts`, `src/generic-ui/loop.test.ts` (new), `docs/meta/interpreter-hosts.md`

## Part 2: A question asked against the log

**Group:** **Kind:** `other`. **Tier:** `review`. **Cloud:** safe. **After:** none. **Areas:** engine. **Effort:** `high`.

**Items:**

- 2026-12-22 (`engine-follow-ups-2026-12-22`, phase 2): `reading.mjs solve FILE --question` (`solveCommand` in `src/interpret/cli.ts`, its `follows` / `couldBe` / `fill` call) and `engine-diff`'s solve job (`scripts/engine-diff.ts`, a lone question with no `asker`) ask with no `SolveOptions.asker`, so a question's *I* there is no turn's speaker and `? zuwen vowurol.` after `zuwen vowurol.` answers *unknown*, where `reading.mjs probe` and the self-answer check answer *yes*. Give `solve` an asker (the file's last speaker, or an `--as` flag as `ask` has).
- 2026-12-22 (`rulings-solver-terms`, phase 1): a question that itself holds a stand-in pointing back has no row: after `zalazun vehohel. zazozon vezuyol darth.`, `? zazozon vezuyol darth.` is `beyond`, left `unused lexReading:standInBack` (`node scripts/reading.mjs probe`). The likely cause, not checked: `readQuestion` (`src/interpret/log.ts`) parses the log again under the text id `q`, so the link's `to` names a reading id the translator's `byId` does not hold. Map such a `to` back to the log's reading, with a case in `src/interpret/solve-rounds.test.ts`.

**State at the refill:**

- Item 20 holds for `solve`: on a file holding `zuwen vowurol.`, `node scripts/reading.mjs solve FILE 'yel zuwen vowurol.'` gives `verdict unknown`; the probe answers *yes*. The question is an argument, not a `--question` flag. `solveCommand` (`src/interpret/cli.ts:491`) builds its `SolveOptions` with no `asker`.
- Item 20's second half needs no change: `engine-diff`'s solve job (`scripts/engine-diff.ts:304`) asks each question on an empty log (`turns: []`), where no turn has a speaker for the question's *I* to match.
- Item 36 holds, and its likely cause is the cause: in `reading.mjs probe`, `zalazun vehohel. zazozon vezuyol darth.` then `? yel zazozon vezuyol darth.` is `beyond`, `left ?q:1.0 unused lexReading:standInBack`. `readQuestion` (`src/interpret/log.ts:342`) reads the log's window again under the text id `q`, so the link's `to` is `q:0.0`, which `Translator.byId` lacks (`src/interpret/translate.ts:343`). A hinge on `blarth` is `beyond` for the same reason (`yel zazozon vowurol thahum blarth.`).
- The item's own example is no *yes* once fixed, and must not be made one. `darth` is the last statement (`stand-in-vowels.md#stand-in-back`), and by the time of the question that is `zazozon vezuyol darth.` itself, so the right answer there is *unknown*. After `zalazun vehohel. zazozon vezuyol darth. zalazun vehohel.` it is *yes*.
- Tried on a scratch copy, with the links mapped: `unknown` for the item's example, `yes because t:0.1` for the three-sentence log and `yes because t:0.0` after `zazozon vezuyol darl zalazun vehohel. zalazun vehohel.`; `log`, `solve-rounds`, `ask`, `solve`, `cli`, `run`, `view` and `reply` tests passed.

**The change.**

1. (Item 36) In `readQuestion`, before the readings are made normal, point every link of the question's readings (nested ones too, `allReadings`) whose `to` names a sentence of the re-read window at the log's own reading of it. The window's sentence number comes from the `index` the function has; the context entry's `sentences.first` (`sentencesOf`) gives its number in the log's parse, and the log reading whose source has that number (`sentenceIndex(log.parse)`) gives the id. Keep what follows the sentence in the id (`/d`, `/m0`). A `to` inside the question stays. Map every kind of link and not only `standInBack`, since each names a reading the solver looks up in `byId` or `wraps`. A sentence outside the log's own parse window has no reading: leave its `to` as it is.
2. (Item 36) Tests in `src/interpret/solve-rounds.test.ts`, beside the back stand-in cases (line 659): the three logs above with their answers, `yel zahelan vezuyol darth.` *unknown* after the second, and one with a `window` that drops the first turn, since the sentence numbers then differ. One in `src/interpret/log.test.ts`: the link's `to` is the log's id.
3. (Item 20) In `solveCommand`, set `asker` in the question's options to `flags.as`, else the last entry's speaker (`log.entries.at(-1)?.speaker`), as the probe's question has the speaker of the line before it. `clashes` and `stands` take no asker. Add the flag `as` to the `solve` command in `src/interpret/cli-args.ts:98` (`value: "PARTY"`, *who asks: a speaker key; default the file's last speaker*).
4. (Item 20) Test in `src/interpret/cli.test.ts` (*reading CLI: solve, clashes and stands*, line 173): a file where `Bo:` says `zuwen vowurol.` and `Cy:` says `zuwen vayebel.` answers `yel zuwen vayebel.` *yes* and `yel zuwen vowurol.` *unknown*, and with `--as Bo` the other way round.

**Files:** `src/interpret/log.ts`, `src/interpret/cli.ts`, `src/interpret/cli-args.ts`, `src/interpret/solve-rounds.test.ts`, `src/interpret/log.test.ts`, `src/interpret/cli.test.ts`.

## Definition of Done

- Part 1: `npm test -- src/interpret/run-ask.test.ts` a reply reaches the step that asked, whatever follows it
- Part 1: `npm test -- src/interpret/reply.test.ts` *I* and *you* are swapped in the kept words
- Part 1: `npm test -- src/interpret/run.test.ts` two new nouns run
- Part 1: `npm test -- src/generic-ui/loop.test.ts` *is the book at the house?* calls the query
- Part 1: `npm test -- src/generic-ui/two-applications.test.ts`, `npm test -- src/generic-ui/described.test.ts`, `npm test -- src/game/engine.test.ts` and `npm test -- src/interpret/standing.test.ts` pass with no edit
- Part 1: `npm run engine-diff -- --diff` shows no difference in parses or readings; `npm run round-trip -- --check`
- Part 2: `npm test -- src/interpret/log.test.ts src/interpret/solve-rounds.test.ts src/interpret/cli.test.ts src/interpret/ask.test.ts src/interpret/run.test.ts`
- Part 2: `npm run engine-diff -- --diff` (expected: no difference; its questions are asked on an empty log)
- Part 2: `npm run round-trip -- --check`
- `npm run verify -- --changed`
