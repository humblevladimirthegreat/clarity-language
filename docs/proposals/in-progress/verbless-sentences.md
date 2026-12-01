# Verbless sentences: follow-ups after the shipped redesign

**Status:** IN PROGRESS, 2026-12-01. Phase 1 under way (base `0a82fd1`). **User decisions:** 2026-12-01, the user accepted both recommendations of the idea: a reply with nothing before it gets no **Fix it** item on `fill-ask-jobs.md` (`causation.md` Fix it 3 keeps drilling the rejection), and a lone `vul.` after a sentence carries that sentence in with a denial ([design § 5c](#5c-a-lone-vul-after-a-sentence)). No open decision is left. Next: *Carry out phase 1 of `verbless-sentences.md`*.

**Background:** the verbless-sentences redesign shipped in five phases (2026-11-26 to 2026-12-01; phase 5 `944f129` to `34524ae`): existence takes `vuzuvem`, a subject plus a predicate is a claim, and every other verbless body is a short reply (D1 to D15, N1 to N8, O1, O2, settled by the user 2026-11-26 and 2026-11-30). [predication.md](../../grammar/beginner/predication.md), [fill-ask-jobs.md § short replies](../../grammar/beginner/fill-ask-jobs.md#short-replies), [interpreter.md](../../meta/interpreter.md) (Reader rules 9), [realizer.md](../../meta/realizer.md) and [design-decisions.md](../../meta/design-decisions.md) (D-79 to D-81) own it now. Final gate: round trip `ok` 706 → 1074 against the run-start save. That run's state now sits in `docs/proposals/run-state/verbless-sentences-redesign/`, moved there 2026-12-01 so that a run of this plan starts with an empty `run-state/verbless-sentences/`.

**Decided by agent during the redesign** (awaiting the user's review; none flagged): 2026-11-30, verbless bodies the grammar teaches as sentences of their own are not short replies (`predication.md` § 1, *Taught standalone forms*), medium; 2026-11-30, a sentence-final `/ɡ/` after a closed list in a verbless body is the predicate, high; 2026-11-30, a lone clause join keeps its taught standalone reading, medium; 2026-11-30, a verbless reply that `fillAnswers` ties to a blank is `reading.blankAnswer`, homed at `questions.md#fill-ask`, medium (these four are inside `a26c021`); 2026-11-30, a lone `/w/` reply whose host is a `/th/` word brings that word into the reply, medium, `dbb5a58`; 2026-12-01, a hinge or hook whose stand-in clause is the whole body (`thahum blarl zazozon vehohel.` *Because Azozon sits.*, `ul barl zalazun vezuvel.`) is a short reply, so with nothing before it is rejected (`shortReplyNoSentence`), as D10 lists *Because of X.* among the replies, medium (inside the F2b-3 commit `9b31fe9`; earlier F2b-3 workers had accepted it).

**Related:** [fill-ask-jobs.md](../../grammar/beginner/fill-ask-jobs.md), [interpreter.md § reader rules](../../meta/interpreter.md), [realizer.md § gaps](../../meta/realizer.md#gaps), [solver.md](../../meta/solver.md), [`translate.ts`](../../../src/interpret/translate.ts), [`translate-helpers.ts`](../../../src/interpret/translate-helpers.ts), [`enforce-structure.ts`](../../../src/parse/enforce-structure.ts), [`read.ts`](../../../src/interpret/read.ts), [`read-reply.ts`](../../../src/interpret/read-reply.ts), [`src/realize/`](../../../src/realize/).

**Depends on:** none. **Order:** none.

**Design authority:** one reading. A lone `vul.` after a sentence reads as a short reply: the sentence before, carried in as any short reply carries it, with its verb denied ([§ 5c](#5c-a-lone-vul-after-a-sentence)). `vul.` with no sentence before keeps its current reading. Everything else in this plan carries out what the grammar pages already say: solver coverage, a parser message, dead code, the parser's `/w/` host count, and reader marks the realizer needs.

## Findings

Each finding was probed on 2026-12-01 against the tree at `6eafd5d` (one `parse.mjs` batch, one `reading.mjs probe` file).

### 1. The solver drops what a reply said

After a sentence, the replies `herom blarl.`, `huxal blarl.` and `zarx ar.` read, but translate leaves a part of each `unused`, so the solver drops what the reply said:

| Log | `left` |
|-----|--------|
| `zazozon vowurol.` then `herom blarl.` | `t:0.1 unused lexReading:standIn` |
| `zazozon vowurol.` then `huxal blarl.` | `t:0.1 unused slot:grounds` |
| `zazozon vowurol.` then `zarx ar.` | `t:0.1 unused hookJob:resume` |

**Fix:** give translate the reply's own parts the way it takes a full clause's, through the rebuilt reading.

### 2. Dead code in `fragment()`

The verbless-list branch of `fragment()` ([`translate-helpers.ts`](../../../src/interpret/translate-helpers.ts), the last three lines of the function, about line 247; its doc comment's *R4c decision 5* sentence) can no longer be reached: a verbless list with nothing before is now rejected, and one after a sentence is a short reply, which the reader rebuilds with the verb before. **Fix:** confirm with `npm run sweep -- --texts fragment` that no example still reaches it, then delete the branch and its comment sentence. If an example does reach it, the premise is wrong: stop and report.

### 3. The parser prints a stand-in twice

`thahum blarl zazozon vehohel.` fails with `ERROR thahum blarl blarl zazozon vehohel: a body with no verb …`. `clauseText` ([`enforce-structure.ts`](../../../src/parse/enforce-structure.ts), about line 659) collects words with `visitClause`, which visits the hinge's stand-in once as hosted and once as the dependent's. **Fix:** print each word once (dedupe by word object, or by `at`).

### 4. The parser's `/w/` host count treats a clause join as one part

[fill-ask-jobs.md § short replies](../../grammar/beginner/fill-ask-jobs.md#short-replies) says a lone `/w/` reply grades *the one `/ɡ/`, `/h/` or `/th/` word in the sentence before*, and a reply after another reply builds on the same rebuilt sentence. Reader rule 9 ([interpreter.md](../../meta/interpreter.md), *Reader rules*) adds that, with no blank, a reply applies to the last main clause of a clause join (D8 of the redesign).

`rebuiltGradable` in `enforce-structure.ts` keys each clause unit that is not a role, verb or predicate as `<tag>:<i>`, so a clause join's members fall into one part, and a later reply's role, verb or predicate never replaces anything inside them. A chain of replies that starts at a clause join can then leave two hosts where the reader, which applies each reply to the join's last member, finds one. **Fix:** in `gradableParts`, key each join member's parts apart; key the last member's (through nested joins, as `lastMain` in `read-reply.ts` walks them) the way a plain clause's are keyed, so that a later reply replaces in the last member as the reader does. The words of the earlier members still count as candidate hosts. This follows the page's text and D8; it adds no reading.

Shapes to probe (all parse today):

- `zazozon vowurol hadurom xam zalazun veruvol. welazem.` grades `hadurom` (the one gradable word in the sentence before); keep it so.
- `zazozon vowurol xam zalazun veruvol hadurom. hal. welazem.`
- `zazozon vowurol hadurom xam zalazun veruvol. hal. welazem.`
- `zazozon vowurol xam zalazun veruvol. hadurom. welazem.`

The unit builds the failing chain (a reply that replaces a gradable word in the last member, then a `/w/` reply) from these, and the test asserts the host `wReplyHost` returns matches the word the reader grades.

### 5. Reader marks the realizer needs

[realizer.md § gaps](../../meta/realizer.md#gaps) lists three reply shapes that cannot round-trip:

#### 5a. The asked restrictor is not marked as the blank

In `yel har zahelan vowurol. hal.` ([fill-ask-jobs.md](../../grammar/beginner/fill-ask-jobs.md#when), lines 41 to 54) and `yel war guzemel zazozon. wal.` (line 181), the parser glosses the asked `har` as `h-when` and `war` as `w-when`, but the reading holds a plain restrictor frame (series `a`, ending `r`), the same as `har` *sometimes*, so the realizer writes `h-sometimes` after the verb.

**Fix, reader:** mark the asked restrictor frame as the fill-ask's blank in its `values` (the sketch named `values.ask`; every current reader of `values.ask` filters on `family === "force"`: `translate-helpers.ts:137`, `solve.ts:359, 484, 659`, `ask.ts:33`, `log.ts:250`, `probe.ts:10`, `run.ts:223`, so the key is free on a restrictor frame; the unit confirms with one grep). The realizer's view copies `values` whole ([`meaning.ts`](../../../src/realize/meaning.ts), `MeaningFrame.values`), so the mark reaches `src/realize/` with no view change.

**Fix, realizer:** write a frame with that mark with `fillAskGloss` ([`gloss-inverse.ts`](../../../src/parse/gloss-inverse.ts), already imported by `terms.ts`), first in the body.

#### 5b. A reply that reads by a stand-in

`yel zazozon vowurol ul bar. ul barl zalazun vezuvel.` ([hooks.md](../../grammar/beginner/hooks.md), line 251) answers with a clause whose `ul barl` stands in for the asked place. Its `standIn` link has no realizer rule, so the line is a `noRule` gap. **Fix, realizer only:** write the stand-in link as its hook plus the `-l` copy of the blank, as a new one on `-l` is written.

#### 5c. A lone `vul` after a sentence

The reader reads `vul.` in `zazozon vowurol. vul.` as a verb term of its own (`claim verb list vul()`), with no part of the sentence before. The user settled on 2026-12-01 that it carries the sentence in, as D4 already carries a denial into a reply:

- **Reading.** After a sentence, a body that is `vul` alone is a short reply: the reader rebuilds the sentence before (Reader rule 9: carries, does not carry, replaces), and denies its verb. `zazozon vowurol. vul.` is *Azozon walks.* *Azozon doesn't.* After a question, it answers it: `yel zazozon vowurol. vul.` is *Does Azozon walk?* *Azozon doesn't.*
- **A sentence that already denies.** The reply's `vul` replaces the carried one, as a reply's verb replaces the verb, so the reading stays denied: `zazozon vowurol vul. vul.` is *Azozon doesn't walk.* *Azozon doesn't.* (agreement), never a double denial. Class: *combining readings*, autonomous; settled here so the reader unit has it in its brief.
- **A verbless claim before.** The denial goes on the claim (`zodozel gelazem. vul.`: *The dog is big.* *It isn't.*), as a `vul` in the claim would. The unit probes this first; if the reader has no denied verbless claim to build, it skips this case and writes it up.
- **Nothing before.** Unchanged: `vul.` keeps its current reading. The parser accepts it as now.
- **Grammar.** One short paragraph with one example in [fill-ask-jobs.md § short replies](../../grammar/beginner/fill-ask-jobs.md#short-replies), after the paragraph that says a denial with `vul` carries over. No new construction id is expected (the reading is `reading.shortReply`); if the unit adds one, it adds its classification row.
- **Realizer** (phase 2): writes the reply as the denial alone, `vul.`.

### 6. Practice

The `fill-ask-jobs.md` checkpoint has no **Fix it** item for a reply with nothing before it (`gelazem.`), and its decision items are at their cap (3). Settled by the user 2026-12-01: no change. `causation.md` Fix it 3 already drills the rejection, and the cap keeps the Beginner checkpoint short.

## Implementation plan

Two phases, each one wave run through subagents ([step 9](../../meta/procedures/proposals.md#running-with-subagents)). At the end of each phase, and if the user says to stop partway, the orchestrator [consolidates the proposal](../../meta/procedures/proposals.md#consolidate) before the session ends.

| Phase | Wave | Tail | Needs |
|-------|------|------|-------|
| P1 | U1 (reader marks), U2 (parser) | none | nothing |
| P2 | U3 (translate), U4 (realizer) | S1 (style gate) | U1 landed: U4 reads its marks; U3 sweeps the new `vul` reply |

**Why the cut.** U4 writes from U1's two reader marks (5a, 5c), and U3's sweep should see the lone `vul` reply U1 adds, so both start after P1. U2 needs nothing from U1, and U3 nothing from U4, so each phase is one wave.

### Registry files

These are shared, so no worker writes them; workers report what they need, and the orchestrator applies it after the merge:

- `scripts/lib/test-doc-reads.json`: workers name each test file they add or edit; the orchestrator runs `npm run test-doc-reads -- --write FILE…` once for all of them.
- the round-trip ratchet: `npm run round-trip -- --lower`, by the orchestrator.
- `docs/meta/interpreter.md` in P1: U1 owns it; U2 reports any Reader rule 9 wording it needs as exact old and new text, which the orchestrator applies after the merge.
- `AGENTS.md` and `.claude/`: workers report exact old and new text. None is expected.

### Gates

- At the start of each phase, the orchestrator:
  - saves `npm run verify -- --baseline`
  - notes the phase-start commit (for P1, also the proposal's base: the commit before P1's first, which S1's `changed-sections` reads)
  - writes the rule digest below, with that sha, to the scratchpad
  - runs `npm run unit-worktree -- add <ID>…` for the wave, which copies the baseline into each worktree
- Before writing a code unit's brief, the orchestrator runs `npm run -s deps -- --importers FILE` on each file the unit will edit and `grep -rl` on each symbol it changes across `src/parse/grammar/`, `src/lint/` and the tests, and adds what they show ([step 2](../../meta/procedures/proposals.md#running-with-subagents)). In P2 it repeats the 5a grep for `values.ask` and adds the file that now sets the mark.
- Each unit ends with its scoped check, `npm run verify -- --changed`, plus `npm test -- FILE` for each test file it changed, run in its worktree. No unit runs the full `verify`, `npm run build` or a full `npm test`.
- The orchestrator commits each unit in its worktree as its worker reports, staging only the files on its **May edit** list, then merges it with `npm run unit-worktree -- merge <ID>`.
- After the last merge, in this order:
  1. `npm run cheat-sheet-blocks -- --write`, committed alone ([fence automated rewrites](../../meta/procedures/proposals.md#fence-automated-rewrites)); no commit when it changes nothing (none is expected)
  2. the registry edits above, committed together
  3. `npm run round-trip -- --lower`, committed with the registry edits when it changes the ratchet
  4. the tail unit (P2 only)
  5. one full `npm run verify` against the phase's baseline
- Then `npm run unit-worktree -- remove <ID>…`.
- No `grammar-check`: no unit changes `sentence-grammar.ts` or `markContext`. No recall gate: no unit edits `say-*.md`, `english.md` or `src/english-helper/`.
- **The final gate** is a full `npm run verify` against an empty baseline at the end of P2, after S1. It replaces P2's phase verify.

### Phase 1: reader marks, parser fixes

About 14 orchestrator turns: two units at four turns each, the merge, the registry edits, the round trip, and the full verify.

**Why one wave.** U1 edits the reader (`src/interpret/read*.ts`), `fill-ask-jobs.md` and `interpreter.md`; U2 edits `src/parse/` only. The reader imports `wReplyHost` from `enforce-structure.ts`, and U2 keeps its signature and return type, so neither needs the other's output. No file is on both lists.

**U1 Reader marks: the asked restrictor and a lone `vul`.** `proposal-worker`, `model: opus`, effort `high`.
- Carries out the reader half of [§ 5a](#5a-the-asked-restrictor-is-not-marked-as-the-blank): marks the asked `har` / `war` restrictor frame as the blank. Adds a `read.test.ts` case for each of `yel har zahelan vowurol.` and `yel war guzemel zazozon.`, and one that `har` *sometimes* (`yel zahelan vowurol har.`) carries no mark.
- Carries out [§ 5c](#5c-a-lone-vul-after-a-sentence) in the reader (`read-reply.ts`, and where the reader decides that a body is a reply): the reading after a sentence, after a question, after a denied sentence, after a verbless claim, and unchanged with nothing before. Probes the five shapes in one `reading.mjs probe` file before and after. Tests in `read-reply.test.ts`.
- Writes the § 5c paragraph and example in `fill-ask-jobs.md` § short replies; checks the example with `node scripts/parse.mjs --check-lexicon --at fill-ask-jobs.md#short-replies '…'`; checks the prose against the [checklist](../../meta/doc-style.md#checklist).
- Updates Reader rule 9 in `interpreter.md` (the lone `vul` reply, and the restrictor mark among what a fill-ask question marks), and adds a classification row only if it adds a construction id.
- `read.ts` is at 1472 lines, near the 1500-line ceiling: if the change would pass it, the unit first moves a declaration group out with `npm run move-decl` into a new file under `src/interpret/` (measure with `npm run deps`).
- Reports the mark's key and value (U4 reads it), the `vul` reading's shape in a `reading.mjs` dump of `zazozon vowurol. vul.`, and the test files it changed.
- **May edit:** `src/interpret/read.ts`, `src/interpret/read-reply.ts`, a new file under `src/interpret/` for a `move-decl` split, `src/interpret/read.test.ts`, `src/interpret/read-reply.test.ts`, `src/interpret/classes.ts` (only for a new id), `docs/grammar/beginner/fill-ask-jobs.md` (§ short replies only), `docs/meta/interpreter.md`.

**U2 Parser: the stand-in message and the `/w/` host count.** `proposal-worker`, `model: opus`, effort `high`.
- [§ 3](#3-the-parser-prints-a-stand-in-twice): `clauseText` prints each word once. A test asserts the `shortReplyNoSentence` detail for `thahum blarl zazozon vehohel.` is `thahum blarl zazozon vehohel`.
- [§ 4](#4-the-parsers-w-host-count-treats-a-clause-join-as-one-part): `gradableParts` / `rebuiltGradable` key join members apart, the last member's parts as a plain clause's. Probes the four shapes in § 4 with `parse.mjs` and the same set with `reading.mjs` before and after, builds the failing chain from them, and tests it. A shape that changes from accepted to rejected, or back, is a change to what the parser accepts: it must follow the page's text (*the one word in the sentence before*); if it does not, stop and report.
- Reports any Reader rule 9 wording it needs (the sentence on chains of replies) as exact old and new text, and the test files it changed.
- **May edit:** `src/parse/` (its tests included).

**Commits:** U1, U2, the registry edits (with the ratchet when it moves), and the consolidated proposal: three or four.

### Phase 2: translate, realizer, style gate

About 18 orchestrator turns: two units, the merge, the registry edits, the round trip, the style tail, and the final verify.

**Why one wave.** U3 edits `src/interpret/translate*.ts` and `solver.md`; U4 edits `src/realize/`, `gloss-inverse.ts` and `realizer.md`. Both read U1's output, which has landed; neither reads the other's. No file is on both lists.

**U3 Translate: replies' own parts, and dead code.** `proposal-worker`, `model: opus`, effort `high`.
- Saves `npm run sweep -- --save` first.
- [§ 1](#1-the-solver-drops-what-a-reply-said): translate takes a reply's own parts through the rebuilt reading. The probe file holds the three logs of § 1, and two more: `zazozon vowurol.` then `vul.`, and `zazozon vowurol vul.` then `vul.` (U1's reading). Each ends with no `unused` and no `left`, or a `left` the unit names a reason for. Tests in `translate.test.ts`.
- [§ 2](#2-dead-code-in-fragment): confirms with `npm run sweep -- --texts fragment` and deletes the branch, or stops and reports.
- Ends with `npm run sweep -- --diff` and puts its lines in the report: `unused` counts should only fall.
- Updates `solver.md` where it names `fragment` or the reply rows.
- **May edit:** `src/interpret/translate.ts`, `src/interpret/translate-*.ts`, `src/interpret/translate.test.ts`, `docs/meta/solver.md`.

**U4 Realizer: the three reply rows.** `proposal-worker`, `model: opus`, effort `high`.
- Before the brief, the orchestrator runs `npm run realize -- spell` (or `view`) on the five doc lines below and pastes the result into the brief ([step 16](../../meta/procedures/proposals.md#running-with-subagents)).
- [§ 5a](#5a-the-asked-restrictor-is-not-marked-as-the-blank): a restrictor frame with U1's mark is written with `fillAskGloss`, first in the body. Targets: `fill-ask-jobs.md` lines 41 to 54 and 181.
- [§ 5b](#5b-a-reply-that-reads-by-a-stand-in): the stand-in link spells as its hook plus the `-l` copy of the blank. Target: `hooks.md` line 251.
- [§ 5c](#5c-a-lone-vul-after-a-sentence): a lone `vul` reply spells as `vul.`. Target: U1's example on `fill-ask-jobs.md`.
- Removes the three bullets from `realizer.md` § gaps and records each new row where `realizer.md` keeps its canonical choices.
- Runs `npm run round-trip` once and reports which target lines now pass; the orchestrator lowers the ratchet.
- **May edit:** `src/realize/` (its tests included), `src/parse/gloss-inverse.ts`, `docs/meta/realizer.md`.

**S1 Style gate (tail).** `style-editor`, `model: fable`, effort `high`. Reviews the `npm run changed-sections -- <base>` list, where `<base>` is the commit before P1's first. Expected: `fill-ask-jobs.md` § short replies. Runs after the merge, in the main checkout.
- **May edit:** the sections on that list.

**Commits:** U3, U4, the registry edits (with the ratchet), S1 when it changes anything, and the consolidated proposal: four or five.

### Rule digest (copied into every brief)

- The language is **Ageben**. Grammar pages show only the current language.
- **Phase-start sha:** `<sha>`. The `verify` baseline was saved there.
- **Worktree:** yours is `<wt>` (an absolute path). Start every Bash command with `cd <wt> && ` and put `<wt>/` on every Read, Edit and Write path. Never touch the main checkout.
- **Parser and grammar:** a change to what the parser accepts or how it reads a form lands with the grammar edit that teaches it, and an interpreter classification row for each new construction id (`npm run class-row -- KEY`). A change that follows what a page already says needs no new prose.
- **Registry files:** never write `scripts/lib/test-doc-reads.json`, the round-trip ratchet, or (outside U1) `docs/meta/interpreter.md`. Name the test files you add or edit, and give any `interpreter.md` change as exact old and new text.
- **Tests:** run them with `npm test -- FILE`, never a bare `tsx --test` or `npx vitest`. Never loosen a test to get green.
- **Code:** run `.ts` with `npx --no-install tsx`. Keep files under about 800 lines where you can, and never past the 1,500-line ceiling; measure with `npm run deps`, move with `npm run move-decl`. Never run `prettier`.
- **Ageben:** check forms with `node scripts/parse.mjs --check-lexicon '<a>' '<b>' …` in one batched call, with `--at <page>#<id>` for a stage page. Use `--llm-prompt` only to work out what a sentence means. Search examples with `node scripts/find.mjs`, never grep. Put every reading probe in one `reading.mjs probe` file (cases separated by `---`), run it once, and re-probe only what surprised you; no `--program` on a batch.
- **Grammar prose:** follow the [checklist](../../meta/doc-style.md#checklist). No forward links on stage pages. Never link to a file under `docs/proposals/`. Never edit text between `<!-- generated -->` markers, and never run `cheat-sheet-blocks --write`.
- **Reading:** list headings first, then read only the line ranges you need. When a result says *Output too large*, grep or slice the saved file.
- **Scratch files** go in `<wt>/tmp/scratch/`. Write a script that edits files with the Write tool and run it.
- **Verify:** end with `npm run verify -- --changed`, each long check in its own Bash call. Never run the full `verify`, `npm run build`, a full `npm test`, or `npm run grammar-check`. When the check reports a new error, read only that line of `tmp/logs/verify-last.log`. A job under *baseline only* is not yours to check.
- **Never commit**, and never edit `AGENTS.md` or `.claude/`. Report the change as exact old and new text.
- **Stop and report**, without working around it, when a premise no longer holds, later units would need a different design or order, or skipping would leave a broken state. Stop the same way when a needed file is outside the brief's lists.
- **Decisions:** settle none the brief does not hand you. Write it up with a **Recommendation:** and a confidence, and skip the item.
- At about 25 tool calls, check what is left. If it is small, finish the item, even past 25 calls. If a significant amount is left (more than a few edits, or pages you have not read yet), stop at a clean point, leave the tree green, and report: done, left (as steps), files touched. Stop at the first item boundary past 40 calls in any case.
- **Report**, about 150 words, in fixed fields:
  - done, in one line
  - forms, glosses, construction ids, and mark keys added
  - test files added or edited (for `test-doc-reads`)
  - `interpreter.md` or `AGENTS.md` changes as old and new text
  - the `verify` line, and for U3 the `sweep --diff` lines, for U4 the round-trip target lines
  - skips, with reasons
  - decision write-ups
  - **left:**
  - **inefficient:**

### Commits

Each commit message starts with `verbless-sentences.md` and the unit ID (or *registry*, or the tool's command for a fenced rewrite), then `[skip-cd]`, then the co-author line. A decision commit is named *`verbless-sentences.md`: decide <topic> (agent, <confidence>)*. Only the orchestrator commits, staging only the unit's **May edit** files. Expected: seven to nine in all.

## Open decisions

None. The two the idea raised were settled by the user on 2026-12-01 (see Status). The case of a lone `vul` after a sentence that already denies is settled in [§ 5c](#5c-a-lone-vul-after-a-sentence) as an autonomous *combining readings* decision.

## Background

### Problem

The redesign left small gaps that no plan covered: replies the solver drops (§ 1), dead code (§ 2), a parser message that repeats a word (§ 3), a parser host count that disagrees with the reader after a clause join (§ 4), three reply shapes the realizer cannot write for lack of a reader mark (§ 5), and a Practice item (§ 6).

### Goals

- Every short reply the grammar teaches translates with no `unused` part, and the three realizer gaps of § 5 round-trip.
- The parser and the reader agree on a `/w/` reply's host.
- A lone `vul.` after a sentence has a reading, taught on the page.

### Non-goals

- No change to what a reply with nothing before it means or whether it is rejected, `vul.` included.
- No new Practice item ([§ 6](#6-practice)).
- The solver's `noRow edge:force` for a logged fill-ask question (seen in the § 5 probes) is a separate gap, not this plan's.
