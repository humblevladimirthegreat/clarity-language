# A bounded evaluator: running commands the grammar composes

**Status:** READY, 2026-12-07; planned by the run queue. P1 done 2026-12-07 (E1, F1, G1 to G4; relaunched after a machine restart stopped the first try, its workers' partial edits reused). P2 done 2026-12-07 (E2, W1, N1, and the `AGENTS.md` row edit; `engine-diff -- --diff` 0 differences, record saved; full verify PASS, 0 new). P3 done 2026-12-07 (S1, in two workers after the first reached its context cap; W2, N2; `engine-diff -- --diff` 0 differences, record saved; full verify PASS, 0 new). Next: P4. Open decision 3 settled by the conductor (autonomous), option (a), and E1 built it: `run` does not tell a sentence a command's hinge `grounds` link names, and a turn that also has another statement to tell is `beyond` with the hinge named.
**Decided by agent:** 2026-12-07, the loop logs a turn that holds a command, so standing orders and their withdrawals are in the log `inForce` reads (open decision 4, option a, or b if a plain command would answer a question; S1 built a), medium, not flagged, 0ddbd840c. 2026-12-07, a fired time-hinge order is recorded as spent on the session, beside the last trigger answers, and skipped from then on (open decision 2, option a), medium, not flagged, 482919ed6. 2026-12-07, a standing order is placed by `inForce` through a `riders` option, and a later *don't* of the same act ends it whatever its occasions (open decision 1, option a), medium, not flagged. 2026-12-07, a command under *no longer* is placed with the phase frame under its force edge (the reader orders `edge:force` outermost), so `yol huvum vowurol.` withdraws `yol vowurol.` with or without riders; before, no command under *no longer* withdrew anything (F1's `moveOf`, one `over` test, in F1's commit 3f301241f, with its test), medium, not flagged.
**Epic:** `bounded-evaluator.md` (all of it).
**Related:** [interpreter.md](../../meta/interpreter.md) ([the loop](../../meta/interpreter.md#the-loop), [pass-through list](../../meta/interpreter.md#pass-through-list), [the default verdict](../../meta/interpreter.md#the-default-verdict), [the log](../../meta/interpreter.md#the-log), [in force](../../meta/interpreter.md#in-force), [links](../../meta/interpreter.md#links)), [wizard-game.md](../../meta/wizard-game.md); code [`run.ts`](../../../src/interpret/run.ts), [`host.ts`](../../../src/interpret/host.ts), [`in-force.ts`](../../../src/interpret/in-force.ts), [`reply.ts`](../../../src/interpret/reply.ts), [`ask.ts`](../../../src/interpret/ask.ts), [`standing.ts`](../../../src/interpret/standing.ts), the wizard's [engine](../../../src/game/engine.ts) and [host](../../../src/game/host.ts).
**Depends on:** none; `shared-interpretation.md` is done.

## Implementation plan

The design is the epic's: the units build `bounded-evaluator.md#the-walk`, `bounded-evaluator.md#where-it-sits` and `bounded-evaluator.md#standing-orders`, under decisions 1 to 10 (`bounded-evaluator.md#decisions`). No form changes and the parser's accept / reject behavior does not change (`bounded-evaluator.md#design-authority`). The readings, the parser and `src/interpret/read*.ts` are not edited: a field the evaluator needs and the reading lacks is a reader finding, reported, never a local walker.

Four phases, each forecast at 1 point of the 7-day window (`realizer-reads-rows.md`'s phases cost +0 to +1 point and 16 to 36 minutes each). P1 lays the evaluator core, `inForce`'s placement of a standing order, and every run meaning on its grammar page. P2 adds the rest of the walk and the wizard's composed commands. P3 adds standing orders. P4 adds cascades, the wizard's lasting enchantments, and the end. Each phase also has a notes unit that writes the meta note for the phase before it, from that phase's run-state files.

At the end of each phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends, and deletes each finished phase's bullet from *Phases*.

Each code unit writes what later units need to `docs/plans/run-state/bounded-evaluator/<unit-id>.md`: the exported names and signatures, the shapes of `steps` and `firings`, the `COMPOSES` rows it added, and its reader findings, each with its sentence. Later units are briefed from their item text, the [findings](#findings) and those files (`npm run brief -- … --notes DIR`), never from another unit's report or diff.

From the last runs: the conductor builds a phase's briefs after `npm run unit-worktree -- add`; one suite run per phase, the full verify's `test` job; a failure the phase's baseline already holds is not this run's; `npm run -s deps -- --importers` runs once over all the files a phase edits, not once per file; a worker that stops with several subjects left gets one continuation per subject, all in one message; no agent ends its turn while a call of its own runs in the background.

### Findings

Surveyed on the tree at `4573465fc`. Line numbers are where the plan was written; a unit reads the slice named, not the file.

#### The loop and the host

- `run.ts`: `beyondBefore(reading, host)` at 153 collects `unread` and `unordered` over `allReadings` (155 to 158) and `host.accepts` (159). For a command or prohibition it adds a `frame` part for each frame of `commandFrames` (119) that `passThrough` does not hold (165), a `clauses` part named *clause join* for any `reading.claim.clauses` (167), then `verb` (169), `handler` (170) and `refer` (171) parts. `commandFrames` gathers a detail's `frames` only, never a detail itself (123 to 129).
- `command(reading, force, text, session)` at 180 is synchronous and returns `ReadingResult | BeyondPart[]`. It calls the handler with `prohibition: force === "prohibition"` (200; the field at `host.ts` 80). `host.refer` (192) giving `kind: "several"` is *which one?* (`firstReply("whichOne", [whichOneDraft(role)], …)`, outcome `refused`, 193 to 195); `none` is refused with no reply (197).
- `question(reading, text, session)` at 240 is async: `ask(...)` (242; `ask.ts` 166), `host.holds(claim, boundOf(...))` (243; `boundOf` at 228, private), then the awaited `host.verdict` or `defaultVerdict` on line 244; the yes / no / cannotSay replies at 249 to 251. `defaultVerdict(question, matches, held)` is exported at 209 and uses `plain` (`standing.ts` 333). There is no shared yes / no helper: `question()` runs the sequence inline.
- `run(text, session)` at 280 is async: `beyondBefore` over every reading up front (290 to 291), statements and `said` readings to `told` first (306 to 312), then each reading in turn (319 to 328), a question awaited, anything else `command(...)`; a late `BeyondPart[]` returns `beyond` (332). `forceOf` at 108; `SERIES_FORCE` at 99 (`o` command, `u` prohibition: the reading has no prohibition flag, only the series). `createSession` at 84.
- `TurnResult` (72 to 81): `outcome`, `error?`, `beyond`, `readings`, `effects`, `replies`. `Outcome` (41) is `"parse" | "beyond" | "refused" | "ok"`; `BeyondPart.kind` at 52; `ReadingResult` at 59 to 70.
- `host.ts`: `Host` (106 to 137) has `referent?` (112), `refer?(term, ctx)` (114) returning `Referent` (19: `one | several{entities} | none`), `holds?(claim, bound)` (116), `handler?(root)` (118), `told?` (123), `verdict?(question, matches, held): Verdict | Promise<Verdict>` (128), `accepts?` (130), `window?`, `switches?`, `lexicon?`. `ask` is a free function, not a member. `PassThroughRow` (168 to 176): `family`, `key?`, `when?(frame, all)`, `anchors` (such as `"joins.md#new-member-in-a-command"`), `why`. `PASS_THROUGH` at 197 to 232; `passThrough()` at 235. `Session<E>` at 140: `{ host, tables, log, speaker, at }`.
- `run.test.ts` (649 lines): the anchor test *the pass-through list cites a grammar section on every row and holds none of these families* at 415 (pattern `/^[a-z-]+\.md#[a-z-]+$/` at 416; 415 to 417 assert no `FRAMED` family is on `PASS_THROUGH`). `FRAMED` hinge row at 376, `y-command | v-sit | [th-if | bl-that-clause] | z-Abodun | v-departure`, tested at 381. *… under a condition it is still beyond* at 395, input at 408, `y-command | v-sit | th-physical-met-for-a-while | [th-if | bl-that-clause] | z-Abodun | v-departure`, expects a `frame` part of family `hinge` and none of `sake`. `STILL_BEYOND` at 440 to 446 (a universal `y-command | v-open | [d-everything | g-box]`, an `-r` join, a numbered noun, an and-list, two first-mention nouns), test names from the template at 448. The loop probe is the file's last `describe`, 488 to 649: `COMMAND_OK` (to 500) and `COMMAND_BEYOND` (502 to 520), its hinge row at 507 `y-command | v-walk | [th-if | bl-rain]` (a hosted-noun condition, which stays `beyond`), its occasion row at 516 (`h-always`); the hinge question row at 578. No test asserts the `clauses` part.

#### Reading shapes

Print a reading with `node scripts/reading.mjs [--json] '<text>' …` (one call per batch; `--file F` for one input per line). Types in `src/interpret/types.ts`: `Reading` (13: `frames`, `order`, `unordered`, `stanceLists?`, `claim`, `links`, `unread`), `Claim` (73: `verb?`, `roles`, `predicate`, `details`, `clauses?: Term`), `Frame` (83: … `content?`, `hosted?` 99, `occasions?: Detail[]` 111), the list term (about 209: `join?`, `members`, `values`, `parts`, `sharedDetails?` 231), the pronoun term (167: `bind?: AnaphorBind` 171, `antecedent?: Term` 172), `Reading.links` (32), `Link` (`to` 285, `frame` 294). All of these parse with nothing unread.

- **If / only if on a command.** `yol vowurol thohem blarl zalazun vehohel.` gives `frame force edge:force "yol"`, `frame hinge overlay:clause_hinge:th "thohem" hosted clause t:0.0/d`, order `edge:force > overlay:clause_hinge:th`, `link standIn "blarl" -> t:0.0/d`, and the condition as the nested reading `t:0.0/d`. The condition is the hinge frame's `hosted` clause term (`{ kind: "clause", reading }`), not `content` (set only for islands and dependents, `read.ts` 498, 729). Only if (`thebem`) has the same shape. When `blarl` closes the sentence and the next one is the condition (`yol vowurol thohem blarl. zerulal vuzuvem.`), the hinge's `hosted` is the pronoun and a `Link { kind: "grounds", key: "slot:grounds", frame: <the hinge frame>, to: "t:1.0" }` names the next sentence (`read-terms.ts` 254 to 264): open decision 3, settled on the Status line. A hosted-noun condition (`yol vowurol thohem blerulal.`) has the same hinge frame with `hosted` a thing, and no grounds link.
- **Time hinge.** `yol vowurol herom blarl zazozon vehohel.` has no hinge frame: it is a `claim.details` entry of kind `time`, key `overlay:clause_hinge:*:while`, `hosted` the clause `t:0.0/d`, plus the `standIn` link. Since `commandFrames` gathers only a detail's frames, the loop may run this command at once today.
- **Clause joins.** `xan`, `xen`, `xam`, `xun`, `xel` all give `claim.clauses`, a list term whose members are `{ kind: "clause", reading }` (ids `t:0.0/m0`, `/m1`); the join word is `clauses.join` and each `parts[i].join`, its series and ending in `clauses.values` (`clauseListValues`, `read-clauses.ts` 16); built at `read.ts` 516 to 519 (`clauseGroups`, `read-clauses.ts` 55: a change of join word closes the earlier clauses as one group). The outer claim has no verb; each member reading repeats the `yol` force frame. `xun` (`isThenNot`, `read-clauses.ts` 6) is rewritten to series `a`, and `denyThenNot` (29) gives the second member a verb that is a list with values `{ series: u, ending: l }` (*`vul`*) and a wordless `joinSeries:u` frame.
- **Closed every.** `zogozel zual gogozel vehohel.` gives `frame binder joinSeries:ua "zual"`, its `hosted` the list term (`hostOnJoin`, `read-terms.ts` 453), which also fills the claim's role. The leftovers are the list's `members` (bare `zual gogozel`: `members: []`); the kind is the list's `sharedDetails` adjective detail with `shared.role: "kind"` and a `shared:kind` link (461 to 466). A bare noun's binder is `slot:newMember`, already on `PASS_THROUGH`.
- **And-list in one role.** `zazozon zalazun zal vehohelx.` puts a list term (`join` `zal`, `members`, `parts`) in `claim.roles.z`. The reader marks no list collective: acting together is the verb's `-x`, `values.plural: "x"` on the verb's thing term; with plain `vehohel` the list is the same.
- **Pointing back.** All in `Reading.links`. Resume `zazozor`: `anaphor:content`, antecedent `zazozon`. Role pointer `zwazer`: `anaphor:pointer`, `values` hold `part` / `pointer` / `reach`. Stand-in back `dorth`: `Link standInBack lexReading:standInBack`, `to` the previous sentence (`read-terms.ts` 181 to 182). Bound tag: `Link tag slot:tag` at `zwal`; in `zual gogozel zwal vehohel thohem blarl. zwar vuzuvem.` the later `zwar` is `anaphor:tag` with the `zual` list term as antecedent. `AnaphorBind` at `src/parse/types.ts` 509 (`kind` 507: `content | number | role | pointer | tag | topic | landmark`; `each?` 523, not seen in `--json` for the `zwar` example).
- **Standing forms.** `yol vowurol hual.` (and `huam`): `frame occasion lexReading:restrictor "hual"`, order `edge:force > lexReading:restrictor`, the ending in `values`. Listed occasions (`yol vowurol herulal hal.`, `ham`, `yol vowurol herulal hozulal hael.`): the same frame with `occasions` set, pointing at `claim.details` entries of kind `adverb`, key `unit:h`, which stay on the claim (`read.ts` 111 to 120; `occasionOf` 248). If under `hual` (`yol vowurol hual thohem blarl zazozon vehohel.`): the restrictor frame and the hinge frame, order `lexReading:restrictor > overlay:clause_hinge:th`. No longer (`yol huvum vowurol.`, `yul huvum vowurol.`): `frame phase overlay:phasal:h "huvum"`, order `edge:force > overlay:phasal:h`. Prohibition `yul vowurol.`: the same force frame, `values.series: "u"`.

#### In force and the session

- `in-force.ts`: `inForceReport(log, pick: (reading, entry) => boolean, options: InForceOptions = {})` at 195 returns `{ inForce, withdrawn, unplaced }` (180 to 189); `inForce` at 211 returns its `inForce`. `InForceOptions` (172) has one field, `referent?`. `Withdrawal` (178): `{ reading, turn, by, byTurn, form }`, `WithdrawalForm = "opposite" | "noLonger"` (26). An unplaced reading is also in force, since nothing withdraws it (200, 205).
- `WITHDRAWALS` (37 to 68; row type 33 to 35): move `edge:force` (field `series`, opposite `[o, u]`, anchor `speech-moves.md#speech-act-statement-question-command`); move `wordFamily:say`; two `noLonger` rows on `overlay:phasal:h` (`no-longer`, `no-longer.lasting`), anchors `already-still-yet.md#stage-of-change` and `permission-consent.md#say-precedence`.
- `moveOf` places a reading whose frames, riders aside, are one move frame, or a no-longer phase frame with it ([from P1](#from-p1)); with no `riders` a standing order is still `unplaced`.
- `log.ts`: `Turn` (29) `{ speaker, at, text }`; `LogEntry` (45) adds `sentences?`, `readings`, `addressees?` (`Addressed` 43). An entry holds no outcome. The log is `Log` (63). `who-knows-what.md`'s plan edits the `Turn` type; no unit here edits `log.ts`.

#### Replies and the game

- `reply.ts`: `Draft` (23) `{ gloss, english }`; `ReplyShape` (25) `"yes" | "no" | "cannotSay" | "fillFragment" | "fillClause" | "whichOne" | "why" | "clash" | "giveUp" | "handler"`; `Reply` (28). `spell(draft, tables, opts)` (60) runs `glossToAgeben`, `closed()` (46), `checkLine` (35, one parse tree or undefined); `firstReply(shape, drafts, tables, opts)` (73). Draft makers from 81 (`whichOneDraft(role)` 92, `cannotSayDraft` 87). No switch over shapes is exhaustive, so a new shape is a union member, a `…Draft` maker in the *Shapes* section, its `firstReply` call, and a test under *shared shapes* (`reply.test.ts` 26) that asserts `spell(...)`, as *which one? …* does at 54 to 59.
- `src/game/engine.ts`: `perform` (254) awaits `run(text, session)` (257); `parse` gives a `confused` line (258), `beyond` a `beyond` line from `BEYOND` (60) and the parts (262 to 263); each reply with a `gloss` is spoken by the addressee (`speak`, 267 to 268); `refused` gives `refuse(...)` (270 to 272), `several` mapped to *Which one? There is more than one.* `Engine.turn` returns `Promise<TurnResult>` (54). Game `Line` kinds at `src/game/types.ts` 86 to 101, its `Outcome` at 73, `Entity.state: EntityState[]` at 14 to 18 and 28.
- `src/game/host.ts`: the host's members are returned at 468 to 504: `refer` 469, `holds` 399 (reads `state` through `truth` 244, 253 to 254, `STATE_ADJECTIVES` 25, `DOER_STATES` 22), `handler` 487, `told` 494, `verdict` 498, `accepts` 449; no `referent`. `asReferent` (178 to 181) maps an ambiguous match to `several`.
- `engine.test.ts` 104, *grammar the engine cannot read yet is beyond the game*: `spell("[z-dog | z-cat | z-and] | v-sleep")`, a statement, stays `beyond`.
- `docs/meta/wizard-game.md` (31 lines): *What the engine reads from the docs* 7 to 16, *Writing game content* 17 to 24, *Checks* 25 to 31.

#### Grammar pages

P1 (G1 to G4) wrote the run meanings, for ST to review: `beginner/causation.md` `#if` and `#only-if`; `beginner/clause-sequence.md#clause-sequence`; `beginner/joins.md` `#and-lists-a`, `#new-member-in-a-command` (in `#everything-ua`) and `#clause-joins` (the acting-together exception is left to `intermediate/collectives.md`, which `joins.md` may not link); `beginner/restrictors.md`, the `hual` section and *Listed occasions*; `beginner/already-still-yet.md#stage-of-change` (`yol huvum vowurol.` after `yol vowurol hual.`, since `yol huvum vowurol hual.` realizes as `yol vowurol hual huvum.` and fails its round trip); `intermediate/more-occasions.md#occasions-vs-a-dependent-when`. A beginner page never links forward.

#### From P1

E1's and F1's run-state files (`docs/plans/run-state/bounded-evaluator/E1.md`, `F1.md`) give the exported names, the `steps` entry shape, the `COMPOSES` row and the `Riders` type. Besides them:

- **Reader findings (E1), for E2:** in `yol vowurol thohem blarl zalazun vehohel xen varal.` the condition clause takes the `xen` inside it, so a condition on a backup's first member has to come as the next sentence; `xan` with three members comes out flat in `claim.clauses.members`, though `reading.mjs` prints it nested (the walk handles both).
- **Time hinges, for S1:** E1 found `yol vowurol herom blarl zazozon vehohel.` ran at once before P1; it is now `beyond` with a `detail` part named. The other time-hinge details (`:before`, `:after`, `:until`, `:as`, `:by`) are probably still run at once on a command: S1 checks them and keeps each one it does not build `beyond`, its part named.
- **In force, for S1:** `moveOf` now also places a command under *no longer* (the phase frame under the force edge), with or without riders, and a no-longer reading is itself listed `unplaced`; in `Riders.frame`, `all` is every frame of the reading, the force frame included (unlike `PassThroughRow.when`'s).
- **Refused roles (E1):** a role that refers to several or none refuses its node and adds no step entry, since no handler is called.

#### From P2

E2's run-state file (`docs/plans/run-state/bounded-evaluator/E2.md`) gives the new API (`PlanNode` kind `each`, `JoinRun` `thenNot`, `EvaluateOptions.referred`, paths with `e<i>` segments), the three new `COMPOSES` rows and its reader findings. Besides them:

- **For S2 (E2's finding):** `stepRefusedDraft` (`reply.ts`) returns nothing for a refused `xun` prohibition step (its verb is a list), and under *every* or an and-list it names the whole list, not the member.
- **The game (W1):** `perform` speaks an interpreter reply the game voice cannot spell with the interpreter's own spelled line; a command with outcome `ok`, no steps and no replies is narrated as a false condition. `accepts` no longer names a command's clause join.

#### From P3

S1's run-state file (`docs/plans/run-state/bounded-evaluator/S1.md`) gives `standing-orders.ts` (`Trigger`, `triggerOf`, `isStanding`, `withdraws`, `standingOrders`, `checkStanding`), the `Firing` shape and `TurnResult.firings`, `Session.standing` (`last`, `spent`), the `COMPOSES` standing rows and `COMPOSES_DETAILS`, the trigger rules (the `except` reading of `hual` with occasions included) and what stays `beyond`. Besides it:

- **For S2:** `checkStanding` runs one round per turn, after the turn's own sentences; an order given in a turn is first checked after the next turn. A refused firing leaves the turn's outcome as it was, and the order stays in force.
- **For N3 (open decision 4, option a):** `run` now logs every turn it runs (not `parse` or `beyond`), commands, prohibitions and questions included, and advances `session.at`, except a turn `told` refuses and a turn with a sentence a command asks as its condition; a logged command answers no question (`run.test.ts`). *The log* says so, beside the sentence on standing orders.
- **For W3 (W2's changes):** the game host's `accepts` lets a closed *every* and an and-list through in a command only; `refer` gives a universal's set (`several` / `one` / `none`); the game's handler takes the `d` and `b` entities the evaluator referred (`command`, `doVerb`), falling back to resolving them itself. `compose.test.ts` has a helper that adds books to a test's own world.

#### Meta notes

- `docs/meta/interpreter.md` (998 lines): *Links* 62 to 92; *The log* 562 to 569; *In force* 642 to 645; *The host* 661 to 678; *The loop* 679 to 733: dispatch table 684 to 690 (the command row at 690), *A turn, in order* 692 to 697 (step 2 at 695 puts a clause join `beyond`), outcomes 699, *Pass-through list* 701 to 715, *The default verdict* 716 to 723, *What the loop probe settled* 724 to 733 (728 lists the hinge among `beyond` commands). `who-knows-what.md`'s plan adds a *Knowledge views* section after *Matching* (ends 613) and edits no part of *The loop*.
- `AGENTS.md` 94: the `interpreter.md` row, ending *… host contract, the loop and its pass-through list, which tools read readings and which the parse.*

### Phases

- **P4 Cascades, lasting enchantments, the end.** Units: S2, W3, N3. Tail: ST. S2 edits `standing-orders.ts` and the replies, W3 `src/game/` and `wizard-game.md`, N3 `interpreter.md`. W3 shows S2's replies through the engine's generic reply line and S1's `firings` from S1's run-state file; N3 writes from S1's run-state file and S2's item text; so none needs another's output. ST reviews the grammar prose P1 changed. *After the merge and the tail*, the conductor does [the end](#the-end). This is the last phase.

### Units

**S2 Cascades.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [the loop](../../meta/interpreter.md#the-loop).
(1) The *Cascades* bullet of `bounded-evaluator.md#standing-orders` (decision 6), from S1's run-state file: rounds of firings within a turn until none fires; a stop before a repeated (order, referents) pair with a `standingLoop` reply naming the orders in the cycle; `MAX_FIRINGS = 32` per turn, a const no host changes, with a `firingCap` reply; both replies as `ReplyShape` members and drafts in `reply.ts` that `spell` checks, with tests under *shared shapes*. Steps already run stay done. Tests in `standing-orders.test.ts`: two orders that chain (the second fires in the same turn); a toggle pair stopped as a loop, with the steps before the stop kept; an order that creates a new referent each firing stopped by the cap; one order firing for three referents, not a loop.
**May edit:** `src/interpret/standing-orders.ts`, `src/interpret/standing-orders.test.ts`, `src/interpret/reply.ts`, `src/interpret/reply.test.ts`.

**W3 Wizard: lasting enchantments.**
Agent `worker`, `model: opus`, effort `medium`. No procedure; [wizard-game.md](../../meta/wizard-game.md).
(1) From S1's run-state file: the engine shows a turn's `firings` as game lines, and their replies through its generic reply line (`engine.ts` 267 to 268), so S2's new replies need no code of their own. Tests in `compose.test.ts`: a standing order given to a character fires when the world changes on a later turn; one withdrawn does not; a refused firing step shows its reply. Add a paragraph to `wizard-game.md` on standing orders in the game.
**May edit:** `src/game/engine.ts`, `src/game/types.ts`, `src/game/host.ts`, `src/game/compose.test.ts`, `docs/meta/wizard-game.md`.

**N3 Meta note: standing orders and cascades.**
Agent `worker`, `model: opus`, effort `medium`. No procedure; [interpreter.md](../../meta/interpreter.md), [doc style](../../meta/doc-style.md).
(1) From S1's run-state file and S2's item text: a *Standing orders* part of *Composing commands* in `docs/meta/interpreter.md`: the forms, the trigger rule, where the last answer lives, that a trigger is asked through the verdict, firings, a spent time-hinge order, withdrawal as `inForce`'s two forms with the `riders` option (pointing to *In force* rather than restating it), and cascades with the loop stop and the cap (why the cap guarantees the end and the loop stop gives the reply, decision 6, `bounded-evaluator.md#decisions`). In *The log* (562 to 569), one sentence: the standing orders are the logged commands `inForce` picks.
**May edit:** `docs/meta/interpreter.md`.

**ST Style tail.**
Agent `style-editor`, `model: fable`, effort `high`. Procedure: none; [doc style](../../meta/doc-style.md).
(1) Review the `npm run changed-sections -- <rev>` list, where `<rev>` is the commit before this plan's first: the run meanings G1 to G4 added.
**May edit:** `docs/grammar/beginner/causation.md`, `docs/grammar/beginner/clause-sequence.md`, `docs/grammar/beginner/joins.md`, `docs/grammar/beginner/restrictors.md`, `docs/grammar/beginner/already-still-yet.md`, `docs/grammar/intermediate/more-occasions.md` (the listed sections only).

### Rule digest

> **The evaluator.** Only commands are evaluated, and nothing composes a prohibition (`bounded-evaluator.md#non-goals`). The evaluator calls only `refer`, the yes / no question path (`ask`, `holds`, the host's verdict or the default verdict) and `handler`; `plan` calls only `refer`. The verdict may be a promise, so `evaluate` and the standing-order check are async where they ask a condition; `plan` stays synchronous. A framed match is the verdict's to decide, never the evaluator's. The orders in force and both withdrawals are `inForce`'s (`in-force.ts`); add no withdrawal rule of your own.
>
> - Never change a form, what the parser accepts, or a reading: no edit under `src/parse/` or to `src/interpret/read*.ts`. The evaluator reads `claim.clauses`, a frame's `hosted` and `occasions`, `claim.details` and `links`, never the parse tree. A missing field or link is a reader finding: write it in your run-state file with its sentence and go on.
> - `COMPOSES` is a const beside `PASS_THROUGH` in `host.ts`; every row cites its grammar section as `page.md#id`. No host widens it; `accepts` only narrows.
> - Bounded: no recursion, a loop only over a set fixed when the command starts, firings capped per turn. A `beyond` is found before anything runs and never runs a backup. Each handler call goes through the host alone. Steps already run stay done.
> - Replies are morph-gloss drafts that `reply.ts` spells and checks; never write an Ageben string by hand.
> - Grammar units: say what a command means, never the evaluator, the loop or a host. State only the readings your item names; never touch a generated block or a Practice section. Check forms with `node scripts/parse.mjs --check-lexicon '<a>' '<b>' … --at <page>#<id>` in one call, and `npm run -s lint:forward-links` on your pages. Run `npm run round-trip -- --check` once before the report; it writes nothing.
> - Probe readings with `node scripts/reading.mjs '<a>' '<b>' …` in one call; the [findings](#findings) already hold the shapes, so probe only what they leave open.
> - Read slices: `npm run -s outline -- <file>` first, then the ranges your item names. Source files: about 800 lines soft, a 1500-line ceiling that warns ([code layout](../../meta/code-layout.md)); split with `npm run move-decl`.
> - A scripted edit is a script file under `tmp/scratch/`, never a heredoc or `node -e`. A `.ts` probe that imports from `src/` is a file under `tmp/scratch/` with relative imports, run with `npx --no-install tsx`.
> - Verify with `npm run verify -- --changed` at the end, plus `npm test -- FILE` for each test file you changed, each in the foreground; read only new error lines from `tmp/logs/verify-last.log`. Never run a full `verify`, `npm run build` or a bare `npm test`. Never end your turn while a call of yours runs in the background.
> - A code unit's run-state file is `docs/plans/run-state/bounded-evaluator/<unit-id>.md`: what it changed, the exported names and signatures, the shapes later units read, and its reader findings.
> - Stop and report, without working around, when a premise here no longer holds, when later units would need a different design or order, or when skipping would leave them on a broken state.
> - Do not commit. Report in at most 15 lines: done, files touched, the verify line, the round-trip line if run, reader findings, anything edited beyond the brief, skips with reasons, left.
>
> At 40 tool calls the call hook reports your context. Under 100k, go on with the items whose files you have read, and stop at the first item boundary once it passes 100k or when the next item needs files you have not read. When you stop, leave the tree green and report: done, **left:** (as steps), **read:** (the file ranges you read and what you found there), files touched.
>
> *Reserved:* `docs/meta/interpreter.md` (but for N1 to N3), `AGENTS.md`, `.claude/`, `src/parse/`, `src/interpret/read*.ts`, `src/interpret/log.ts`, every `*.generated.ts`, `package.json`, `data/`, `scripts/lib/test-doc-reads.json`, `scripts/page-readers.ts`, the round-trip ratchets under `src/round-trip/`, this plan, the epic, and every file on another unit's **May edit** line.

### Checks
<a id="checks"></a>

- **Unit:** `npm run verify -- --changed` in its worktree and `npm test -- FILE` for each test file it changed; a grammar unit also `npm run -s lint:forward-links` and `npm run round-trip -- --check`.
- **Phase**, before the units: `npm run verify -- --baseline` and `npm run engine-diff -- --save` on HEAD. After the merge and the regenerations: `npm run engine-diff -- --diff` at 0 (no reading changes); in P1, `npm run round-trip -- --check` (G1 to G4 add examples); a new test that reads a doc recorded with `npm run test-doc-reads -- --write FILE…`; the [rebase onto `main`](../../meta/procedures/conducting.md#rebasing-onto-main); then one full `npm run verify` against the phase's baseline, whose `test` job is the phase's one suite run.
- **Final:** P4's full `npm run verify`, passing against an empty baseline; neither `npm run build` nor `npm test` runs after it.
- **None of:** the recall check (no unit edits `say-*.md`, `english.md` or `src/english-helper/`; and it is paused), checkpoint work.

### The end
<a id="the-end"></a>

In P4, after S2, W3 and N3 merge and ST has run: the plan lands ([consolidate](../../meta/procedures/conducting.md#consolidate)). The epic's Status line gains *plan `bounded-evaluator.md` landed* with the date and the *Decided by agent* entries the user has not reviewed; nothing of the epic is left unplanned, so it is done with this story ([definition of done](../../meta/procedures/planning.md#definition-of-done)) and deleted, since `interpreter.md` and the grammar pages now hold its rules. The plan and its run-state folder are deleted.

### Commits

- Before the units of each phase, in one commit: the conductor's notes and the run-state setup.
- One commit for each unit after its scoped check: `bounded-evaluator <unit-id>: <what>`, then the co-author line. Only the conductor commits.
- Each of `page-readers -- --write` and `cheat-sheet-blocks -- --write` alone, in a phase where it changes a file ([fence automated rewrites](../../meta/procedures/conducting.md#fence-automated-rewrites)); a `test-doc-reads -- --write` alone.
- P2: N1's `AGENTS.md` row edit, by the conductor, in one commit.
- Each phase's consolidation: `bounded-evaluator phase <N>: consolidate`. P4's landing: `bounded-evaluator: end`.

## Open decisions

Of the conductor's classes, each logged per [open decisions](../../meta/procedures/conducting.md#open-decisions). Decisions 1, 2 and 3 are settled (Status line); 2 was review later, since later units build on it.

2. **A time-hinge order once it has fired.** Settled by the conductor, review later: (a), a fired once-order is recorded as spent on the session, beside the last trigger answers, and skipped from then on (Status line).
4. **Logging a standing command.** Found at P3's start: `run` appends a turn to the log only when it holds a statement (`isTold`, `run.ts` 121 and 366), so a command, a prohibition and a command under *no longer* are never logged, against the epic's *Given* ("the log already holds every turn's readings, commands included"), and `inForce` over the log would see no order. Options: (a) the loop logs every turn it runs (not `parse` or `beyond`), commands and prohibitions included; (b) it logs only a turn that holds a standing command or a withdrawal form (a prohibition, a command under *no longer*); (c) standing orders live on the session. Settled by the conductor, review later (later units build on it): (a), or (b) when logging a plain command would let a question be answered from it; S1 reports which, and its run-state file says so.
