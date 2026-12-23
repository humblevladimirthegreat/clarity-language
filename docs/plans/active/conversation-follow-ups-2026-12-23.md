# Handoff: conversation-follow-ups-2026-12-23

**Status:** `IN PROGRESS` (2026-12-23, phase 1 done)

**Landable cut:** C2: D3, D4 and D7 hold through it.

## Work map

- D1 (`run-ask.test.ts`: a reply reaches the step that asked, whatever follows it): C3, open.
- D2 (`reply.test.ts`: *I* and *you* swapped in the kept words): C3, open.
- D3 (`run.test.ts`: two new nouns run): C2, holds.
- D4 (`src/generic-ui/loop.test.ts`: *is the book at the house?* calls the query): C2, holds.
- D5 (`two-applications`, `described`, `engine` and `standing` tests pass with no edit): C3, open (they pass after C2; C3 changes the loop under them).
- D6 (`engine-diff -- --diff` shows no difference; `round-trip -- --check`): C3, open, not run yet.
- D7 (`log`, `solve-rounds`, `cli`, `ask` and `run` tests): C1, holds.
- D8 (Part 2's `engine-diff -- --diff`): C3, open, not run yet.
- D9 (Part 2's `round-trip -- --check`): C3, open, not run yet.
- D10 (`verify -- --changed`): C3, open.

Clusters:

- C1 (D7): landable. Part 2, the links of a question and who asks it. Committed.
- C2 (D3, D4): landable. Part 1 step 5, two new nouns. Committed.
- C3 (D1, D2, D5, D6, D8, D9, D10): landable. Part 1 steps 1 to 4, 6 and 7, and the story's checks.

## Done items that hold

- D3: phase 1, `run.test.ts` (*a clause join whose clauses each mention a new noun*, and the `COMMAND_OK` binder row with two nouns; one with a number is still in `COMMAND_BEYOND`).
- D4: phase 1, `src/generic-ui/loop.test.ts`.
- D7: phase 1, the five test files.

## Closed files

- `src/interpret/log.ts`
- `src/interpret/cli.ts`
- `src/interpret/cli-args.ts`
- `src/interpret/log.test.ts`
- `src/interpret/cli.test.ts`
- `src/interpret/solve-rounds.test.ts`
- `src/interpret/host.ts`

## Clusters left

1. C3 (D1, D2, D5, D6, D8, D9, D10): `src/interpret/run.ts`, `src/interpret/reply.ts`, `src/interpret/evaluate.ts` (the question's draft, and a lazily given line), `src/interpret/standing-orders.ts` (one line, see *Facts*), `src/interpret/run-ask.test.ts`, `src/interpret/reply.test.ts`, `src/interpret/run.test.ts`, `src/generic-ui/loop.test.ts`, `docs/meta/interpreter-hosts.md` (**A statement that asks**, line 18, and **Resuming**, line 20). Then `npm run engine-diff -- --diff` and `npm run round-trip -- --check`, for both parts at once. Nothing of it is started in the tree.

## Open files

- `src/interpret/run.test.ts`: a held answer that does not spell (step 6), beside the other `holds` cases.
- `src/generic-ui/loop.test.ts`: a described file picked in an earlier clause with another verb. `src/generic-ui/described.test.ts` has the fixtures (`stubApplications` of `src/generic-ui/test-apps.ts`, the `GAVE` sentence, a reply `d<plan>.`).

## Facts

Probed (all true today):

- A reply's own words are in `carriedOf(reply)?.said.reading.claim`: `deboral gerulol.` gives `roles.object` and one predicate; `gerulol.` gives no role and one predicate; `hadurom.` gives no role, no predicate and one `unit:adverb` detail; `el blahelan.` gives no role and one place detail. This holds after a clause join too, and after the loop's own `yel velobal dar.`
- `yol` does not reach the next sentence of its turn: in `yol bazozon varal. vowurol.` the second sentence is a statement, also when `yaol.` comes between. So a split does not change the force of a bare sentence.
- `segmentUtterance(text, tables.inventory)` gives one `punct` segment per end mark, with no position, and `word` segments with `start`, an offset into the text; a quote `d[ … ]` is one word. So the text can be cut before the first word after the k-th end mark, when the count of end marks equals the count of the turn's sentences; otherwise do not split.
- The game's log has a window of 16 (`WINDOW`, `src/game/host.ts`), so reading ids shift between turns. `replyTo` compares a polar link's `to` with ids of an earlier read; compare with the readings of the entry right before the reply in the log the reply was read in.
- The game does not change `session.log` inside a turn: `record` (`src/game/engine.ts`) adds its lines after `run` returns, and holds them while `session.pending` is set. It puts `referents` on the log's last entry.
- `evaluate` is called only from `command` in `run.ts` and from standing orders; it writes the question in `segment()`, `firstReply("whichOne", …)` for the loop's own and `askReply` for a host's.
- Glosses of persons: `z-speaker`, `bl-speaker`, `z-listener-x`, `bl-speaker-x`; a quote is `d-CITE[z-speaker | v-walk]`.

Design worked out for C3 (not built, so check it as you go):

- **Stretches.** Let a turn in progress be a list of stretches, each logged as a turn of its own: its text, its readings, whether it is a reply, and, when logged, the log before it, the log after it and its `at`. `Pending` then holds the stretches so far, the place that asked (stretch and sentence), and the rest still to be logged. One loop over the sentences from a place serves telling and dispatch, and skips replies.
- **Split.** When a sentence asks and something follows it, append its text up to that sentence to the log *before* the stretch. If that does not parse or gives another number of sentences, do not split, and go on as today with the readings already read. A turn that is not in the log (a refused statement, a `grounds` condition) is never split.
- **A told statement and a command in one turn.** Statements are told before any command runs, so a command before the statement can ask after that statement's reply is in the log (`yol bubogal varal. zubogal vowurol.`). The rest is then the statement and its reply, logged again after the command's reply.
- **Drop.** With a rest waiting, log it, then read the new turn as a fresh one. If that one does not parse, put back the log, `at` and `pending`. A dropped told statement keeps its whole turn out of the log, as today.
- **Referents.** `Turn.referred` is keyed by term object, and reading the rest again makes new terms. Carry each referent over by its word's position in its log entry (check that the raw word is the same), and give the noun in the reply the entity picked, since a later `deborar` now resumes the reply's noun. Without this, `yol velobal deborar. yol vehohel deborar.` asks twice.
- **Fail closed.** Run `beyondBefore` on the rest when it is read again; on any part beyond, or another force, use the first readings.
- **Standing orders.** `dueOrders` (`src/interpret/standing-orders.ts:191`) skips orders with `entry.at === given`; the rest of a turn gets a later `at` in the same run, so skip every `at` from `given` on.
- **Question.** Put the step's verb leaf after the act leaf when sentences follow and the gloss has no verb leaf, and fall back to the gloss as it is when that does not spell.
- **Persons.** Swap before the answer goes in, keep the `-x` (*you all* and *I and others* are each other's answer), and leave what is inside `CITE[…]` alone.

## Decisions settled

- **Which links to map (autonomous, code shape).** `readQuestion` maps every link of the question whose `to` names a re-read sentence, nested readings included, and before the supposition link is made, which already names the log's reading.
- **Which binders may ride together (autonomous, following `joins.md#new-member-in-a-command`).** A new noun passes when every binder on the command is a plain new noun: one thing, with no number.
