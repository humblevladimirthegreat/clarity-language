# Verbless sentences: follow-ups after the shipped redesign

**Status:** IN PROGRESS. Phase 1 done 2026-12-01 (`6e10313` to `957ad60`; base, the commit before P1's first: `0a82fd1`): the reader marks the asked restrictor and reads a lone `vul` after a sentence as a short reply; the parser prints a stand-in once and keys clause-join members apart in its `/w/` host count. **User decisions:** 2026-12-01, the user accepted both recommendations of the idea: a reply with nothing before it gets no **Fix it** item on `fill-ask-jobs.md` (`causation.md` Fix it 3 keeps drilling the rejection), and a lone `vul.` after a sentence carries that sentence in with a denial. No open decision is left. **Deferred, unplanned** (found in P1; no phase covers them): a lone `vul` after a verbless claim (`zodozel gelazem. vul.`) keeps its old `vul()` reading, because the reader has no denied verbless claim to build (`zodozel gelazem vul.` reads `vul()` with `gelazem` on the subject); and after a clause join whose gradable word is in an earlier member (`zazozon vowurol hadurom xam zalazun veruvol. welazem.`), the parser's host is `hadurom` but the reader, which rebuilds only the last member, puts `welazem` over the whole clause (as before P1). Next: *Carry out phase 2 of `verbless-sentences.md`*.

**Background:** the verbless-sentences redesign shipped in five phases (2026-11-26 to 2026-12-01; phase 5 `944f129` to `34524ae`): existence takes `vuzuvem`, a subject plus a predicate is a claim, and every other verbless body is a short reply (D1 to D15, N1 to N8, O1, O2, settled by the user 2026-11-26 and 2026-11-30). [predication.md](../../grammar/beginner/predication.md), [fill-ask-jobs.md § short replies](../../grammar/beginner/fill-ask-jobs.md#short-replies), [interpreter.md](../../meta/interpreter.md) (Reader rules 9), [realizer.md](../../meta/realizer.md) and [design-decisions.md](../../meta/design-decisions.md) (D-79 to D-81) own it now. Final gate: round trip `ok` 706 → 1074 against the run-start save. That run's state now sits in `docs/proposals/run-state/verbless-sentences-redesign/`, moved there 2026-12-01 so that a run of this plan starts with an empty `run-state/verbless-sentences/`.

**Decided by agent during the redesign** (awaiting the user's review; none flagged): 2026-11-30, verbless bodies the grammar teaches as sentences of their own are not short replies (`predication.md` § 1, *Taught standalone forms*), medium; 2026-11-30, a sentence-final `/ɡ/` after a closed list in a verbless body is the predicate, high; 2026-11-30, a lone clause join keeps its taught standalone reading, medium; 2026-11-30, a verbless reply that `fillAnswers` ties to a blank is `reading.blankAnswer`, homed at `questions.md#fill-ask`, medium (these four are inside `a26c021`); 2026-11-30, a lone `/w/` reply whose host is a `/th/` word brings that word into the reply, medium, `dbb5a58`; 2026-12-01, a hinge or hook whose stand-in clause is the whole body (`thahum blarl zazozon vehohel.` *Because Azozon sits.*, `ul barl zalazun vezuvel.`) is a short reply, so with nothing before it is rejected (`shortReplyNoSentence`), as D10 lists *Because of X.* among the replies, medium (inside the F2b-3 commit `9b31fe9`; earlier F2b-3 workers had accepted it).

**Related:** [fill-ask-jobs.md](../../grammar/beginner/fill-ask-jobs.md), [interpreter.md § reader rules](../../meta/interpreter.md), [realizer.md § gaps](../../meta/realizer.md#gaps), [solver.md](../../meta/solver.md), [`translate.ts`](../../../src/interpret/translate.ts), [`translate-helpers.ts`](../../../src/interpret/translate-helpers.ts), [`src/realize/`](../../../src/realize/).

**Depends on:** none. **Order:** none.

**Design authority:** one reading, now on [fill-ask-jobs.md § short replies](../../grammar/beginner/fill-ask-jobs.md#short-replies) and Reader rule 9: a lone `vul.` after a sentence reads as a short reply, the sentence before carried in with its verb denied. Everything left carries out what the pages already say: solver coverage, dead code, and realizer rows for the reader's marks.

## Findings

### 1. The solver drops what a reply said

After a sentence, the replies `herom blarl.`, `huxal blarl.` and `zarx ar.` read, but translate leaves a part of each `unused`, so the solver drops what the reply said (probed 2026-12-01 at `6eafd5d`):

| Log | `left` |
|-----|--------|
| `zazozon vowurol.` then `herom blarl.` | `t:0.1 unused lexReading:standIn` |
| `zazozon vowurol.` then `huxal blarl.` | `t:0.1 unused slot:grounds` |
| `zazozon vowurol.` then `zarx ar.` | `t:0.1 unused hookJob:resume` |

**Fix:** give translate the reply's own parts the way it takes a full clause's, through the rebuilt reading.

### 2. Dead code in `fragment()`

The verbless-list branch of `fragment()` ([`translate-helpers.ts`](../../../src/interpret/translate-helpers.ts), the last three lines of the function, about line 247; its doc comment's *R4c decision 5* sentence) can no longer be reached: a verbless list with nothing before is now rejected, and one after a sentence is a short reply, which the reader rebuilds with the verb before. **Fix:** confirm with `npm run sweep -- --texts fragment` that no example still reaches it, then delete the branch and its comment sentence. If an example does reach it, the premise is wrong: stop and report.

### 3. Realizer rows for the reader's marks

[realizer.md § gaps](../../meta/realizer.md#gaps) lists three reply shapes that cannot round-trip. Phase 1 built the reader half of 5a and 5c.

#### 3a. The asked restrictor

The reader now marks an asked restrictor frame (`lexReading:restrictor`, `har`, `war`, `her`, `hor` under a fill-ask question) with `values.ask`, the ask kind: `"fillAsk"`, or `"rhetorical"` for a rhetorical question's gaps. `markAsked` in `read.ts` sets it, on frames whose word is in `AskRecord.gaps`. Every other reader of `values.ask` filters on `family === "force"`. A sentence-final `har` under a question is asked too (`yel zahelan vowurol har.`, as `fill-ask-jobs.md#when` teaches *When?*), so it is marked.

**Stopgap in place:** `restrictorPieces` in [`frames-occasion.ts`](../../../src/realize/frames-occasion.ts) ignores `ask` (a commented `void ask`), so a marked restrictor is written as an unasked one, as before the mark. Without it, `yel her zawan havem vowurol.` (`say-tense.md:221`) fell from `ok` to `noRule edge:force: a restrictor with its own parts`, and the ratchet's `ok` fell 1074 → 1073.

**Fix, realizer:** replace the stopgap: a restrictor frame with the mark is written with `fillAskGloss` ([`gloss-inverse.ts`](../../../src/parse/gloss-inverse.ts), already imported by `terms.ts`), first in the body.

#### 3b. A reply that reads by a stand-in

`yel zazozon vowurol ul bar. ul barl zalazun vezuvel.` ([hooks.md](../../grammar/beginner/hooks.md), line 251) answers with a clause whose `ul barl` stands in for the asked place. Its `standIn` link has no realizer rule, so the line is a `noRule` gap. **Fix, realizer only:** write the stand-in link as its hook plus the `-l` copy of the blank, as a new one on `-l` is written.

#### 3c. A lone `vul` after a sentence

The reader reads `zazozon vowurol. vul.` as a short reply: `t:0.1` is `claim verb list vul(vowurol) | z zazozon (named)`, a list that holds the reply's join, values and polarity frame. In `zazozon vowurol vul. vul.` it keeps the carried members and swaps in the reply's `vul` (agreement). After a question it reads the same, with no force frame. The solver now finds a clash in `zazozon vowurol. vul.` (`clash t:0.0 t:0.1 atom owuro(z(azozo))`), as a sentence and its denial should. **Fix, realizer:** write the reply as the denial alone, `vul.`. Target: `yel zahelan vowurol. vul.` (`fill-ask-jobs.md:199`), now a `different claim` trip.

#### 3d. The construction trace

`construction-trace.ts` (`src/parse/`) does not trace a lone `vul` reply as `reading.shortReply`. **Fix:** trace it as it traces the other short replies.

## Implementation plan

One phase left, one wave run through subagents ([step 9](../../meta/procedures/proposals.md#running-with-subagents)). At the end of the phase the orchestrator [consolidates the proposal](../../meta/procedures/proposals.md#consolidate).

| Phase | Wave | Tail | Needs |
|-------|------|------|-------|
| P2 | U3 (translate), U4 (realizer) | S1 (style gate) | P1, landed |

### Registry files

These are shared, so no worker writes them; workers report what they need, and the orchestrator applies it after the merge:

- `scripts/lib/test-doc-reads.json`: workers name each test file they add or edit; the orchestrator runs `npm run test-doc-reads -- --write FILE…` once for all of them.
- the round-trip ratchet: `npm run round-trip -- --lower`, by the orchestrator. After P1 the stored ratchet is unchanged (`ok` 1074), while these keys stand above it because asked-restrictor trips now get further (noParse or noSpell to `noRule edge:force`): `anaphor:pointer` 5 (4), `claim` 112 (110), `edge:force` 32 (25), `lexReading:restrictor` 11 (7), `lexReading:standIn` 92 (84), `overlay:clause_hinge:*:after` 4 (3), `overlay:clause_hinge:*:while` 3 (2), `overlay:clause_hinge:th` 56 (51), `slot:th` 6 (5), `unit:h` 13 (12). The ratchet test fails only on a fall in `ok` or a new failure on a key at 0, so these pass; U4's rows should bring them down. A key still above its stored count after U4 is lowered only with `--accept KEY --reason TEXT` when its trips got further and no `ok` trip failed.
- `AGENTS.md` and `.claude/`: workers report exact old and new text. None is expected.

### Gates

- At the start of the phase, the orchestrator saves `npm run verify -- --baseline`, notes the phase-start commit, writes the rule digest below with that sha to the scratchpad, and runs `npm run unit-worktree -- add U3 U4`.
- Before writing a code unit's brief, the orchestrator runs `npm run -s deps -- --importers FILE` on each file the unit will edit and `grep -rl` on each symbol it changes across `src/parse/grammar/`, `src/lint/` and the tests, and adds what they show ([step 2](../../meta/procedures/proposals.md#running-with-subagents)). It repeats `grep -rn 'values.ask' src` and adds what now reads or sets the mark (`read.ts` `markAsked`; `frames-occasion.ts`).
- Each unit ends with its scoped check, `npm run verify -- --changed`, plus `npm test -- FILE` for each test file it changed, run in its worktree. No unit runs the full `verify`, `npm run build` or a full `npm test`.
- The orchestrator commits each unit in its worktree as its worker reports, staging only the files on its **May edit** list, then merges it with `npm run unit-worktree -- merge <ID>`.
- After the last merge, in this order: `npm run cheat-sheet-blocks -- --write`, committed alone (no commit when it changes nothing); the registry edits, committed together; `npm run round-trip -- --lower`, committed with them; the tail unit S1.
- Then `npm run unit-worktree -- remove <ID>…`.
- No `grammar-check`: no unit changes `sentence-grammar.ts` or `markContext`. No recall gate: no unit edits `say-*.md`, `english.md` or `src/english-helper/`.
- **The final gate** is a full `npm run verify` against an empty baseline, after S1. It replaces the phase verify.

### Phase 2: translate, realizer, style gate

About 18 orchestrator turns: two units, the merge, the registry edits, the round trip, the style tail, and the final verify.

**Why one wave.** U3 edits `src/interpret/translate*.ts`, `construction-trace.ts` and `solver.md`; U4 edits `src/realize/`, `gloss-inverse.ts` and `realizer.md`. Both read P1's output, which has landed; neither reads the other's. No file is on both lists.

**U3 Translate: replies' own parts, dead code, the trace.** `proposal-worker`, `model: opus`, effort `high`.
- Saves `npm run sweep -- --save` first.
- [§ 1](#1-the-solver-drops-what-a-reply-said): translate takes a reply's own parts through the rebuilt reading. The probe file holds the three logs of § 1, and two more: `zazozon vowurol.` then `vul.`, and `zazozon vowurol vul.` then `vul.` (§ 3c gives their reading; the first is a clash by design). Each ends with no `unused` and no `left`, or a `left` the unit names a reason for. Tests in `translate.test.ts`.
- [§ 2](#2-dead-code-in-fragment): confirms with `npm run sweep -- --texts fragment` and deletes the branch, or stops and reports.
- [§ 3d](#3d-the-construction-trace): traces a lone `vul` reply as `reading.shortReply`; checks with `node scripts/find.mjs` that `yel zahelan vowurol. vul.` is listed under it.
- Ends with `npm run sweep -- --diff` and puts its lines in the report: `unused` counts should only fall.
- Updates `solver.md` where it names `fragment` or the reply rows.
- **May edit:** `src/interpret/translate.ts`, `src/interpret/translate-*.ts`, `src/interpret/translate.test.ts`, `src/parse/construction-trace.ts` and its test, `docs/meta/solver.md`.

**U4 Realizer: the three reply rows.** `proposal-worker`, `model: opus`, effort `high`.
- Before the brief, the orchestrator runs `npm run realize -- spell` (or `view`) on the target lines below and pastes the result into the brief ([step 16](../../meta/procedures/proposals.md#running-with-subagents)).
- [§ 3a](#3a-the-asked-restrictor): replaces the stopgap in `frames-occasion.ts`; a restrictor frame with `values.ask` is written with `fillAskGloss`, first in the body. Targets: `fill-ask-jobs.md` lines 41 to 54 and 181, `more-occasions.md:100`, and `say-tense.md:221`, which must stay `ok`.
- [§ 3b](#3b-a-reply-that-reads-by-a-stand-in): the stand-in link spells as its hook plus the `-l` copy of the blank. Target: `hooks.md` line 251.
- [§ 3c](#3c-a-lone-vul-after-a-sentence): a lone `vul` reply spells as `vul.`. Target: `fill-ask-jobs.md:199`.
- Removes the three bullets from `realizer.md` § gaps and records each new row where `realizer.md` keeps its canonical choices.
- Runs `npm run round-trip` once and reports which target lines now pass and the keys of the registry note above; the orchestrator lowers the ratchet.
- **May edit:** `src/realize/` (its tests included), `src/parse/gloss-inverse.ts`, `docs/meta/realizer.md`.

**S1 Style gate (tail).** `style-editor`, `model: fable`, effort `high`. Reviews the `npm run changed-sections -- 0a82fd1` list (the commit before P1's first). Expected: `fill-ask-jobs.md` § short replies (P1 added the lone `vul` paragraph and example). Runs after the merge, in the main checkout.
- **May edit:** the sections on that list.

**Commits:** U3, U4, the registry edits (with the ratchet), S1 when it changes anything, and the consolidated proposal: four or five.

### Rule digest (copied into every brief)

- The language is **Ageben**. Grammar pages show only the current language.
- **Phase-start sha:** `<sha>`. The `verify` baseline was saved there.
- **Worktree:** yours is `<wt>` (an absolute path). Start every Bash command with `cd <wt> && ` and put `<wt>/` on every Read, Edit and Write path. Never touch the main checkout.
- **Parser and grammar:** a change to what the parser accepts or how it reads a form lands with the grammar edit that teaches it, and an interpreter classification row for each new construction id (`npm run class-row -- KEY`). A change that follows what a page already says needs no new prose.
- **Registry files:** never write `scripts/lib/test-doc-reads.json`, the round-trip ratchet, or `docs/meta/interpreter.md`. Name the test files you add or edit, and give any `interpreter.md` change as exact old and new text.
- **Tests:** run them with `npm test -- FILE`, never a bare `tsx --test` or `npx vitest`. Never loosen a test to get green.
- **Code:** run `.ts` with `npx --no-install tsx`. Keep files under about 800 lines where you can, and never past the 1,500-line ceiling; measure with `npm run deps`, move with `npm run move-decl`. Never run `prettier`.
- **Ageben:** check forms with `node scripts/parse.mjs --check-lexicon '<a>' '<b>' …` in one batched call, with `--at <page>#<id>` for a stage page. Use `--llm-prompt` only to work out what a sentence means. Search examples with `node scripts/find.mjs`, never grep. Put every reading probe in one `reading.mjs probe` file (cases separated by `---`), run it once, and re-probe only what surprised you; no `--program` on a batch.
- **Grammar prose:** follow the checklist (`docs/meta/doc-style.md` § Checklist). No forward links on stage pages. Never link to a file under `docs/proposals/`. Never edit text between `<!-- generated -->` markers, and never run `cheat-sheet-blocks --write`.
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

Each commit message starts with `verbless-sentences.md` and the unit ID (or *registry*, or the tool's command for a fenced rewrite), then `[skip-cd]`, then the co-author line. A decision commit is named *`verbless-sentences.md`: decide <topic> (agent, <confidence>)*. Only the orchestrator commits, staging only the unit's **May edit** files.

## Open decisions

None.

## Background

### Problem

The redesign left small gaps that no plan covered: replies the solver drops (§ 1), dead code (§ 2), and three reply shapes the realizer cannot write (§ 3). Phase 1 fixed the parser's stand-in message and its `/w/` host count after a clause join, and built the reader marks § 3 needs.

### Goals

- Every short reply the grammar teaches translates with no `unused` part, and the three realizer gaps of § 3 round-trip.
- A lone `vul.` after a sentence has a reading, taught on the page (done in P1), and round-trips.

### Non-goals

- No change to what a reply with nothing before it means or whether it is rejected, `vul.` included.
- No new Practice item: the `fill-ask-jobs.md` checkpoint's decision items are at their cap (3), and `causation.md` Fix it 3 already drills the rejection (the user, 2026-12-01).
- The solver's `noRow edge:force` for a logged fill-ask question (seen in the P1 probes) is a separate gap, not this plan's.
