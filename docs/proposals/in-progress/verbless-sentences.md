# Verbless sentences: existence takes a verb, the rest reply

**Status:** IN PROGRESS, 2026-11-30. Phases 1 and 2 done (full run); phase 3 split at 90 minutes after F2b-W: F2b-K, F2b-0, F2b (part), F2b-2 (part) and F2b-W done; next is the rest of phase 3 (F3a, F4a, L2). The user stopped the full run there on 2026-11-30, squashed its commits into one and rebased it onto main at `cabc963` (reading-realizer phases 5 to 11), so the commit hashes below and in the run-state reports name the history before the squash; resume with *Continue the full run of `verbless-sentences.md`* once `parallel-unit-worktrees.md`'s policy is on main. `shortReplyNoSentence` is deferred to phase 5 (unit F2b-3, after F4b-1): with it on, 64 tests failed (test inputs, realizer phrases with a period, game input, round-trip ratchet 712 → 616). Phase 3 commits: F2b-K `8ad598a`, F2b-0 `bb72389`, F2b `d8f1271`, F2b-2 `6f2e27a`, F2b-W `1566289`; the cheat-sheet output was empty (no commit). Ratchet after phase 3: `ok` 713; new keys `lexReading:restrictor:w` 1 and `slot:w` 1 (lone `/w/` reply, F4b-2). The user settled the design decisions on 2026-11-26 and D15 on 2026-11-30 (see [Decisions](#decisions)). Phase 1 commits: R0 `1d7f5ad` through R6 `b50dcdb` (see git log). Phase 2 commits: L1 `c984e7f`, `c469989` (regloss-docs), `b18f552`; F1a+F1b+F2a+F2a-2+P2C `0a3b102`; the cheat-sheet output was empty (no commit). Round trip after phase 2: `ok` 707 → 712 against the phase-start save, ratchet stored `ok` 705 → 712; keys `answer:answer`, `edge:force`, `edge:polar`, `lexReading:restrictor`, `unit:h`, `unit:linker` rose on short-reply and blank-answer readings the realizer cannot spell yet (F4b-2). Recall gate after phase 1: `english-helper-recall -- --check` fails, 4 metrics past tolerance; every sentence it lists is a *there is* answer that now uses `vuzuvem`, which the helper does not suggest yet. F4a owns the fix. **Decided by agent:** 2026-11-30, verbless bodies the grammar teaches as sentences of their own are not short replies: a `/ɡ/` predicate before its subject (`gamahum zarl zazozon vowurol.`, `yel gar zodozel.`) and `/h/` words before a lone-noun claim are claims; an all-`/th/` body holding a feeling or sake word (with stance and `bl-` partners), a lone `/x/` topic word, a reaction word with hook + `/b/` (`yahumal ol bazozon.`), and `yul` commands are kept (§ 1), medium, not flagged, `8ad598a`; 2026-11-30, a sentence-final `/ɡ/` after a closed list in a verbless body is the predicate (§ 1; `list-structure.md` Practice `zoledel zagedal zal gerulol.`, `zegodel zededel zoel gelazem.`), high, not flagged, `48f04b0`; 2026-11-30, a lone clause join (`xal.`, `xam.`) keeps its taught standalone reading and is not a short reply (§ 1 table), medium, not flagged, `2055f61`. 2026-11-30, a verbless reply that `fillAnswers` ties to the blank of the question before is its own construction, `reading.blankAnswer`, homed at `questions.md#fill-ask` where blank answers are taught, not `reading.shortReply` (homed later, at `fill-ask-jobs.md#short-replies`, so `questions.md` and the early `fill-ask-jobs.md` examples would break learning order), medium, not flagged, `0a3b102` (shares the F1+F2a commit: the tree is green only with it). On 2026-11-30 the user had the old phase 2 split into phases 2 to 4; the old phase 3 is now phase 5. Later that day the user had the rest of the plan rewritten as waves of parallel worktree units (the policy from `parallel-unit-worktrees.md`): the rest of phase 3 is F3a, F4a, L2; phase 4 is F3b, F4b-1, C1; phase 5 is F4b-2, F2b-3, C2 and the tail S1. On 2026-11-30 the user dropped the style gate: S1 runs only if the run creates a new page, and then on that page alone, because a separate style proposal is about to cover the whole grammar.

**Related:** [predication.md](../../grammar/beginner/predication.md), [questions.md](../../grammar/beginner/questions.md), [fill-ask-jobs.md](../../grammar/beginner/fill-ask-jobs.md), [restrictors.md](../../grammar/beginner/restrictors.md), [no-subject.md](../../grammar/beginner/no-subject.md), [clause.md § extra detail on an adjective](../../grammar/beginner/clause.md#adjective-detail-w), [hooks.md](../../grammar/beginner/hooks.md), [causation.md](../../grammar/beginner/causation.md), [how-you-feel.md](../../grammar/beginner/how-you-feel.md), [thanks-and-sorry.md](../../grammar/beginner/thanks-and-sorry.md), [social-ties.md](../../grammar/beginner/social-ties.md), [universals-domains.md](../../grammar/intermediate/universals-domains.md), [very-and-slightly.md](../../grammar/intermediate/very-and-slightly.md), [polar-inventory.md § confirming a negative](../../grammar/intermediate/polar-inventory.md#confirming-a-negative), [resume-sense.md](../../grammar/intermediate/resume-sense.md), [sentence-linkers.md § what carries past a period](../../grammar/intermediate/sentence-linkers.md#past-a-period), [evidentiality.md](../../grammar/intermediate/evidentiality.md), [cheat-sheets/word-shape-clause.md](../../grammar/cheat-sheets/word-shape-clause.md), [terminology.md](../../grammar/terminology.md), [design-decisions.md](../../meta/design-decisions.md) (D-65, the feelings note), [unassigned-reserved.md](../../meta/unassigned-reserved.md), [interpreter.md § classification table](../../meta/interpreter.md#classification-table), [grammar-docs.md § marking Ageben](../../meta/grammar-docs.md#marking-ageben), [`lexicon-published.csv`](../../../data/lexicon-published.csv) (root `uzuve`), [`construction-trace.ts`](../../../src/parse/construction-trace.ts) (`isExistence`, `isUnsaidEvent`), [`constructions.ts`](../../../src/parse/constructions.ts), [`enforce.ts`](../../../src/parse/enforce.ts) (`wNoHost`), [`resolve.ts`](../../../src/parse/resolve.ts) (`fillAnswers`), [`discourse-slots.ts`](../../../src/parse/discourse-slots.ts), [`llm-prompt.ts`](../../../src/parse/llm-prompt.ts), [`read-context.ts`](../../../src/interpret/read-context.ts), [`classes.ts`](../../../src/interpret/classes.ts), [`translate-conditions.ts`](../../../src/interpret/translate-conditions.ts), [`claim.ts`](../../../src/realize/claim.ts), [`detectors.ts`](../../../src/english-helper/detectors.ts).

**Depends on:** none. **Order:** phase 1 (done) rewrote examples across 77 files.

**Design authority:** changes these readings:
- **Existence** takes the verb `vuzuvem`. This is the abstract *presence* sense of `uzuve` *stand*, so `zodozel vuzuvem.` is *There is a dog*. A noun or noun list with no verb and no predicate no longer says that the thing exists.
- **A subject plus a predicate with no verb** is one claim shape, whatever the noun's ending. The predicate is a `/ɡ/` word, IDENTITY with its `bl-` partner, or a place hook with its `/b/`. The split in `predication.md#existence`, where a new noun plus `/ɡ/` meant *there is a G Z*, is retired. A new noun still brings its thing in, as it does in any clause. A number or amount on a subject is a property of that set. To count what exists, use `vuzuvem`.
- **A short reply** is any other body with no verb. It reaches back to the sentence before. Three kinds of body are not short replies: a lone feeling or sake word (D10, D11), a bare citation (a greeting or a one-noun answer), and a body under a command word with no command before it (D9). A short reply with nothing to reach back to is not well formed.
- **The lone object** (`dodozel.`, `zazozon dalazun.`) has no reading of its own any more. It is a short reply.
- **A lone `/w/` word** is accepted when it is a whole body and is read as a short reply (D6). `wNoHost` still rejects a `/w/` with no host inside a clause.
- **New rejections:** a short reply with nothing before it; a lone `/w/` reply with no single host (D6); a blank answer whose letter does not match the blank (D7). Nouns and a feeling word with no verb (`feelingNounNoVerb`, O1).

## Design

### 1. Claim shapes with no verb

| Body with no verb | Reads as | Example |
|---|---|---|
| Subject + `/ɡ/` predicate | a property, kind, in-progress or amount claim | `zazozon gamahum.` *Azozon is challenging*; `zodozel gelazem.` *A dog is big* |
| Subject + IDENTITY + `bl-` | identity | `zagayul gorel blazozon.` |
| Subject + place hook + `/b/` (N5) | where it is | `zodozel al bohahal.` *A dog is in a house* |
| A lone feeling or sake word (D10, D11) | unchanged: a sentence about you | `thawetham.`, `thudathumum.` |
| A bare citation | unchanged: a greeting, or a one-noun answer | `azozon.` |
| Under a command word, with no command before | unchanged: the act is unsaid, the listener does it (D9) | `yol hadurom.` *Hurry!*; `yol gugowul.` *Be quiet!* |
| Subject + intention adverb, with no clause in the sentence before (D15) | unchanged: the taught bare *can't*; after a clause it is a short reply | `zazozon hodaxol.` *Azozon can't right now* |
| A lone clause join, with no clause in it (agent, review later) | unchanged: the taught standalone clause join; its body is an empty clause list, not a verbless body | `xal.` *Nothing happened*; `xam.` *Nothing happened, as far as I know* (`verb-and-stance-joins.md`) |
| Anything else | a **short reply** (§ 3) | `hal.`, `welazem.`, `dodozel.`, `balazun.`, `gelazem.` |

- The predicate test uses the reader's claim: a `pred`, an IDENTITY pair, or a place detail (`hookJob` place). A `/ɡ/` that is a fence's shared kind (`zul godozel`) is not a predicate. Neither is a genitive `om` pair (`zodozel om buwen`).
- **A `/ɡ/` after a closed list (agent, review later).** In a body with no verb, a `/ɡ/` that ends the sentence right after a list's join word is the predicate, as with two sets compared (N4): `zoledel zagedal zal gerulol.` *The lollipop and the candy are both red*; `zegodel zededel zoel gelazem.` *The cake is as big as the doughnut*. The parser still brackets it as SHARED; F2's predicate test counts it. In a phrase (no period) or before a verb it stays SHARED: `zodozel zogozel zal gamahum` *a challenging dog and a challenging cat*.
- **Taught standalone forms (agent, review later).** A `/ɡ/` predicate before its subject is still a claim (`gamahum zarl zazozon vowurol.`, `yel gar zodozel.`), as are `/h/` words before one. Kept, like a lone feeling word: an all-`/th/` body holding a feeling or sake word (`thomam thobathumum.`), a lone topic word (`xazozon.`), a reaction with hook + `/b/` (`yahumal ol bazozon.`), and `yul` commands (D9).
- A new noun on `-l`, `-m` or `-ln` still brings in a new member, as it does in any clause (`newMember` binder). So *a dog is big* still entails that a dog exists, and the solver must keep that entailment (F4).
- **Counts and amounts (N4).** A number or amount on a subject is a property of that set: `zogozerx gragel.` *The cats number three*. *There are three cats* is `zogozelx gragel vuzuvem.`. Two sets compared with no verb stay a property claim when the English reads that way (*Cats are fewer than dogs*). When the English is about how many exist, add `vuzuvem`.
- **Noun-outcome hinges** (`causation.md`: `zerulal gohem blugalal.`) keep their form and reading: a subject plus a `/ɡ/` hinge is a predicate. The prose stops calling it existence: *a new noun brings rain in, and the hinge says when*. The gloss *There is rain if there are clouds* stays.

### 2. Existence (`vuzuvem`)

- `vuzuvem` is `v` + `uzuve` *stand* + abstract `-m`, whose sense is *presence* (the lexicon's aliases already list *existence; attendance*). It covers *there is / there are*, *exists*, and *is here*.
- Examples:
  - `zodozel vuzuvem.` *There is a dog.*
  - `yel zodozel vuzuvem.` *Is there a dog?*
  - `zul godozel vuzuvem.` *There is no dog.*
  - `zodozel om buwen vuzuvem.` *My dog is here.*
  - `zalazun vuzuvem thudathumum.` *Something is off now that Alazun is here, and I want to get away* (N7).
- The lexicon unit adds the English reading (an `english_by_pos` entry for the verb on `-m`), following [lexicon.md](../../meta/procedures/lexicon.md).
- `predication.md#existence` keeps its id and is retitled *Existence (`vuzuvem`)*, so the 17 inbound links stay valid. Each linking sentence is checked against the new reading.

### 3. Short replies

**Which sentence a short reply reaches back to (D2).**
- The sentence right before it, whoever said it. This is the window sentence linkers and polar words use (`sentenceBefore` in `discourse-slots.ts`). A goodbye ends it, and a quote blocks it.
- A sentence with no clause is skipped: a call, a polar word, an interjection. So in `yel zahelan vowurol. yuol. hur.`, the `hur.` reaches back to the question.
- If the sentence before was itself a short reply, the new one reuses the clause that reply rebuilt. A chain keeps building on the same clause.

**What carries over (D3, D4).**
- The verb, the nouns, the `/h/` words, and a verb denial (`vul`) carry over.
- Person pointers keep the people they pointed to. If A says `zuwen vowurol.` and B replies `hal.`, B means *You never walk*.
- The earlier sentence's `/th/` words and its act word do not carry over. The reply's own act word applies: `yel hanurul.` after a statement is the echo question *At night?*.
- A carried denial stays inside the reply's words. After `yel zahelan vowurol vul.`, the reply `har.` means *Sometimes (she doesn't)*. To say *sometimes she does*, restate the body: `yuol. zahelan vowurol har.`. This matches how `yaol` / `yuol` treat a negative question.

**How the reply's words combine with the rebuilt clause (D5, N6).** A word for something the clause holds only once replaces it:
- a restrictor replaces the restrictor (`zahelan vowurol hal.`, then `har.`, is a correction);
- a degree word replaces the degree on its host;
- a blank filler replaces the blank;
- a `/ɡ/` predicate replaces the predicate (`zodozer gelazem.`, then `gamezem.`);
- a noun in a role the clause already fills replaces that noun (*Azozon sees a dog.* `zazozon dodozel vayebel.`, then `dogozel.` *(No,) a cat.*).

Everything else is added, and covers the whole rebuilt clause as if it were said first in it:
- a noun in an empty role (`zazozon varuyol.`, then `balazun.` *For Alazun.*);
- `/h/` words (`hadurom.` *Quickly.*);
- `/th/` stance words (`thomam.` *Maybe.*).

*Too* is the resumed verb, which is already taught: `zazozon vowuror.` *Azozon does too* (`resume-sense.md`).

**Which clause the reply applies to (D8).** A blank's filler goes wherever the blank is, including inside a dependent, as it does today. With no blank, the reply applies to the last main clause.

**A lone `/w/` reply (D6).** It grades, in this order:
1. the blank's host (`yel war guzemel zazozon.`, then `wal.`);
2. the claim's predicate adjective, in a claim with no verb;
3. the one gradable (`/ɡ/`, `/h/` or `/th/`) word in the rebuilt clause.

With no host, or with two or more candidates, the reply is rejected (`wReplyHostless`). The learner then writes the host: `welazem gelazem.`

**Letters (D7, D12).** A blank answer keeps its blank's letter. `hanurul.` after a `war` blank is rejected (`replyLetterMismatch`), and the message names the right letter. After a `var` blank, a lone verb fills it (`yel var zazozon. vowurol.` *Walks.*). A `/b/` blank takes a lettered `/b/` reply.

**Commands (D9).** Under a command word, a reply reuses the clause before only when that sentence was a command. Otherwise it keeps the unsaid-act reading.

**`/th/` words (D10, D11).** Stance words take part as replies: MAY, channels, certainty, wants and plans, and reasons with `bl-`. That gives *Maybe.*, *So I hear.* and *Because of X.* Feeling words and sake words do not take part: a lone feeling or sake word keeps its taught reading as a sentence about you, and thanks is unchanged. A body with nouns and a feeling word but no verb is rejected (`feelingNounNoVerb`, O1); the message points to `zalazun vuzuvem thudathumum.`

**Examples the teaching section uses.** All of these parse today except the `/w/` replies.

| Pair | Reads |
|---|---|
| `yel har zahelan vowurol. hanurul.` | *When does Ahelan walk?* *At night.* |
| `yel har zahelan vowurol. hal.` | *… Never.* (also `hual.` *Always.*, `huam.` *Usually.*, `har.` *Sometimes.*) |
| `yel zahelan vowurol. har.` | *Does Ahelan walk?* *Sometimes.* |
| `yel zodozel gelazem. thomam.` | *Is the dog big?* *Maybe.* |
| `yel zodozel gelazem. welazem.` | *… Very.* (`wamezem.` *Slightly.*) |
| `yel war guzemel zazozon. wal.` | *When is Azozon sleepy?* *Never.* |
| `zazozon vowurol. hadurom.` | *Azozon walks. Quickly.* |
| `yel zahelan vowurol. yuol. hur.` | *… No. Some other time.* |

**Writing examples.** A short reply is checked in context, so a reply example sits in the same code span as the sentence it reaches back to. Today, `fill-ask-jobs.md#what-kind` shows `> gelazem.` in a blockquote of its own; it moves into one span with its question. `<!-- lint: fragment -->` is not used for replies: its sample context cannot supply the blank.

### 4. Where it is taught

- **`predication.md`:**
  - the claim-shape rule in § 1;
  - *Existence (`vuzuvem`)* (§ 2);
  - the *Something happened (a lone object)* section is removed (done); its two inbound links in `questions.md` were dropped, since `questions.md` comes before `fill-ask-jobs.md` and a link to `#short-replies` would be a forward link.
- **`fill-ask-jobs.md`:** a new H3, *Short replies* (`#short-replies`), at the end of the teaching sections, before Practice. It covers the rule, the three contexts, replace or add, the `/h/`, `/w/` and MAY examples, and the D4 *Compare with*.
  - It sits there because it comes after restrictors, questions and MAY in the reading order, so it needs no forward links.
  - The *When?* section gains its answer examples, and a `var` reply goes in `questions.md`.
  - If the sitting grows past the limit, *Short replies* becomes its own beginner page right after *Fill-ask jobs* in the sidebar (`short-replies.md`, O2), keeping the same id.
- **`questions.md:102`** and **`:160`:** blank replies of several nouns are short replies, and the `/b/` blank case is added.
- **One line each, on pages later in the reading order:** `very-and-slightly.md` (*Very.* / *Slightly.* as replies) and `evidentiality.md` (a lone channel as a reply).
- **Prose that names existence** is reworded: `hooks.md:220`, `causation.md:27`, `universals-domains.md:62`, `how-you-feel.md:281`, `social-ties.md:61`, the `word-shape-clause` cheat sheet rows, and the Existence link in `say-reasons.md`.
- **`terminology.md`:** *short reply*.
- **`design-decisions.md`:** D-65's rationale changes, because a lettered reply is now a short reply rather than existence or a lone object. The feelings note on *a noun before a lone feeling* changes to the `vuzuvem` form. New entries record the D7 and D6 rejections and the reason a short reply needs a sentence before it.
- **`unassigned-reserved.md`:** entries for the new rejections. The lone `/b/` with nothing before it is listed as open.

## Implementation plan

Five phases, run through subagents; phases 1 and 2 are done, and phase 3 up to F2b-W. From the rest of phase 3 on, each phase is one wave: its units run at once, each in its own worktree, per [running with subagents](../../meta/procedures/proposals.md#running-with-subagents) step 9 (the user had the rest of the plan rewritten this way on 2026-11-30). At the end of each phase, and if the user says to stop partway, the orchestrator [consolidates the proposal](../../meta/procedures/proposals.md#consolidate) before the session ends.

**Order and why.** Phase 1 rewrites the examples into forms that are valid, and mean the same, under both the old rules and the new ones: add `vuzuvem`, drop the period on phrases, merge each reply into its question's span. That keeps the tree green before the parser changes. Phases 2 to 4 change the rules: teaching and parser readings, then rejections and the reader, then the solver, realizer and tools. Phase 5 adds Practice and the last rejection.

A unit that needs another's output starts the next phase, so the remaining units fall into three waves by their dependencies:
- F3b builds on F3a's reader, in the same files, so it comes a phase later.
- F4b splits in two. F4b-1 (existence with `vuzuvem`, phrases with no period) needs no reader work; F4b-2 (short replies) needs F3b's readings.
- F2b-3 needs F4b-1's phrases with no period.
- C2 needs L2's line on `very-and-slightly.md`, and shares the drill allowlist with C1, so the two run in different phases.
- C1's `gelazem.` **Fix it** item needs `shortReplyNoSentence`, so it moves into F2b-3; the rest of C1 needs only the rejections phase 3 landed.
- There is no style gate unless the run creates a new page (see **Style** below). If it does, S1 reads only that page, as the last phase's tail.

**Sizing.** Each remaining phase is one wave of three units plus the merge: about 20 orchestrator turns and under an hour, since the units run at once. A brief caps its worker at about 40 tool calls (phase 2's F2a ran 86). A worker that reaches the cap with a significant amount left stops at a clean point, and the orchestrator briefs a follow-on worker in the same worktree (`F3a-2`) before that unit merges. Phase 3's briefs missed files the work needed (`src/parse/grammar/`, `src/lint/`, tests), so before each brief the orchestrator greps for the names the unit changes and adds the files they reach, provided no other unit of the wave lists them; when one does, the two units go in different phases.

**Gates.**
- **At the start of each phase**, the orchestrator saves `npm run verify -- --baseline` and `npm run round-trip -- --save`, notes the phase-start commit, writes the rule digest below, with that commit's sha, to the scratchpad, and then runs `npm run unit-worktree -- add <ID>…` for the wave. That copies both saves into each worktree.
- **Each unit** ends in its worktree with `npm run verify -- --changed --allow-generate`, plus `npm test -- FILE` for each test file of code it changed, and never runs the full `verify`. It also runs `npm run round-trip -- --diff` there and pastes the output into its report. The orchestrator commits it in its worktree, staging only its **May edit** files and no generated output, and merges it with `npm run unit-worktree -- merge <ID>`.
- **F2b-3** also runs `npm run grammar-check`.
- **After the last merge**, in this order: `npm run cheat-sheet-blocks -- --write`, committed alone ([fence automated rewrites](../../meta/procedures/proposals.md#fence-automated-rewrites)); the ratchet edit below, committed alone; the tail unit, if the phase has one; the one full `npm run verify -- --allow-generate` of the phase; then `npm run unit-worktree -- remove <ID>…`. A failure in the full `verify` goes to the unit whose **May edit** list holds the file it names.
- **Recall gate:** F4a edits `src/english-helper/`, so phase 3 (rest) ends with `npm run english-helper-recall -- --check` after its full `verify`, and the result goes on the Status line. It must pass again by then (phase 1's result is on the Status line).
- **The final gate** is a full `npm run verify` against an empty baseline at the end of phase 5. It also needs `npm run round-trip -- --diff` against the run-start save (copy it to `tmp/state/round-trip.json` first) to show no unexplained changes. The Status line names the net `ok` change and any keys added.

**Round-trip ratchet.** The ratchet test (`src/round-trip/round-trip.test.ts`, [round trip](../../meta/realizer.md#round-trip)) runs inside `npm test`, so inside every `verify`. `src/round-trip/round-trip-ratchet.json` stores `ok` and the failed-trip count for each part key. The test fails when `ok` falls below the stored value, or when a part key that isn't in the file has failures; a rise on a key already in the file passes. The corpus is every doc example under `docs/grammar/`, de-duplicated by gloss, so removing, merging or re-glossing an `ok` example lowers `ok` with no regression. `npm run round-trip -- --lower` only raises `ok` and only lowers existing keys, so it cannot record those drops.
- **Phase start:** next to the verify baseline, run `npm run round-trip -- --save` (it writes `tmp/state/round-trip.json`). Never save a verify baseline while the ratchet test fails. If main has moved since the last phase start, merge it first. On a conflict in `round-trip-ratchet.json`, take main's side, rerun `--diff` against the save, and re-apply only the explained changes below.
- **Run-start save:** `docs/proposals/run-state/verbless-sentences/verbless-sentences-round-trip-start.json` (moved there when the run stopped; copy it to `tmp/state/round-trip.json` when a phase-1 save is needed), taken at `d29da30` (`ok` 706, `unit:linker` 43 over the stored 42, both from main). After phase 1, `ok` is 707 (stored 705).
- **After the merge.** The ratchet file is a registry file, so no unit edits it. The orchestrator checks every change `npm run round-trip -- --diff` shows on the merged wave, with `npm run round-trip -- --texts KEY` or `--detail KEY` for the examples, and uses the diffs pasted in the unit reports to tell which unit made each. The diff runs from the phase-start save.
  - **Explained:** the unit removed, merged or re-glossed the example; a new key comes from a construction F2a or F2b added; or the realizer can't spell the trip yet because the reading is new (until F4b-2). The orchestrator edits the ratchet with a script in `tmp/scratch/` that loads the JSON, sets `ok` to the current count from `npm run round-trip -- --ratchet`, adds each new key at its current count, and writes it back with the same 2-space format. It commits the ratchet alone, after the cheat-sheet output, and names each change and its unit in the commit body (`ok 713 → 705: F2b-3 5 rejected inputs, F4b-2 3 replies spelled`).
  - **Unexplained:** an example whose text the unit didn't change, or an E or P rewrite that was `ok` and now fails. It goes back to the unit that owns it (F3a or F3b reader, F4b-1 or F4b-2 realizer) as a fix before the full `verify`. Never lower the ratchet for it.
  - **A `skipped:project` count that rose:** [stop and alert](../../meta/procedures/proposals.md#stop-and-alert). That is `project` throwing, not a realizer gap.
- **Expected hits.** F3: possible new part keys for short replies, `ok` trips turning `different` or a gap, or `skipped:project` if `project` throws on a new reading shape.

**Style.** Writers of grammar prose self-check against the [checklist](../../meta/doc-style.md#checklist). No style unit runs on the sections this proposal changed: the user settled on 2026-11-30 that a separate style proposal is about to cover the whole grammar. The one exception is a new page. If the run creates one (`short-replies.md`, O2), phase 5 ends with a `style-editor` unit, S1, over that page only.

**Decisions.** The user settled them all ([Decisions](#decisions)); the agent settled two more in phase 1 (Status line, § 1).

### Phase 3 (rest): the reader, the solver, the last lines

About 20 orchestrator turns. Phase-start work for the rest: save `npm run verify -- --baseline` and `npm run round-trip -- --save`, then add the worktrees.

**Built so far (input for every unit).**
- Construction ids: `reading.shortReply` (`fill-ask-jobs.md#short-replies`), `reading.blankAnswer` (`questions.md#fill-ask`; `form: "sameRole"` answers from `fillAnswers`; a lone `/w/` run counts as letter `w`), `reading.existence` (a clause whose verb is `vuzuvem`). A lone `/w/` run (`wal.`, `yel wal.`) parses as a `sentence.fragment` with `BodyClause.wReply: LexWord[]` and an empty clause; `readWReply` in `src/interpret/read.ts` places its words (a restrictor as a frame of the reply, a degree as a detail of the reply's empty claim), not yet on a D6 host.
- Helpers at the end of `src/parse/resolve.ts`: `verblessKind` (`"claim" | "kept" | "shortReply"`), `isVerblessClaim`, `sentenceBeforeReply` (the D2 window). `enforceVerbless` in `src/parse/enforce-structure.ts` throws `feelingNounNoVerb` and `wReplyHostless`; `fillAnswers` throws `replyLetterMismatch` (D-79). `wReplyHostless` is D-80; the parser checks that a D6 host exists but does not record it.
- A short reply with nothing before still parses with no reading id (`shortReplyNoSentence` is phase 5's F2b-3).

**Wave:** F3a, F4a, L2. **Why they share nothing:** F3a edits the reader (`src/interpret/read.ts`, `read-context.ts`, the reader cell of `discourse-slots.ts`); F4a edits the solver, the English helper, the LLM prompt and the `reader` fields of `constructions.ts`; L2 edits four intermediate pages. None needs another's output: F4a's solver work is `vuzuvem` existence, which phase 2 built, not short replies, and L2's lines teach rules § 3 and § 4 settle.

**F3a Reader: rebuilding the clause.** `proposal-worker`, `model: opus`, effort `high`.
- Builds the short-reply reading in `src/interpret/`: it rebuilds the clause before per D2 (the window and chains), D3 (what carries over), D5 (replace or add) and D8 (where a blank's filler goes), and puts the reply's words in.
- Before briefing, the orchestrator runs one `reading.mjs probe` over the § 3 table, a chain, and a noun correction, and pastes the result into the brief.
- Adds reader tests for those cases.
- **May edit:** `src/interpret/read.ts`, `src/interpret/read-context.ts`, the reader's tests and their fixtures (not the solver's, which are F4a's), `src/parse/discourse-slots.ts` (the reader cell).

**F4a Solver, helper, prompt.** `proposal-worker`, `model: opus`, effort `high`.
- **Solver.** A `vuzuvem` clause on a new noun gets the existence encoding, so `yel zodozel vuzuvem.` is answered *yes* after `zodozel gelazem.`. A *no K* fence with `vuzuvem` denies it. A new noun in a verbless claim still entails that its thing exists (§ 1).
- **English helper.** Its *there is* detector names `vuzuvem` (R5 changed the suggested label; F4a checks the rest of the detector). The helper must also suggest the `vuzuvem` root for *there is / there are*, which brings `english-helper-recall -- --check` back within tolerance (see the Status line); never rewrite its baseline to pass (`--write-baseline` is a weaker check, a blocking decision).
- **LLM prompt.** Gains a line saying that a body with no verb and no subject–predicate pair continues the sentence before. The `reader` notes in `constructions.ts` change to match.
- **May edit:** `src/interpret/translate*.ts`, `src/interpret/solve.ts`, `src/interpret/equal.ts`, `src/interpret/ask.ts`, `src/english-helper/detectors.ts`, `src/parse/llm-prompt.ts`, `src/parse/constructions.ts` (the `reader` fields), the solver, translation, helper and prompt tests and their fixtures (not the reader's, which are F3a's), `docs/meta/solver.md`.

**L2 Remaining lines.** `proposal-worker`, `model: opus`, effort `high`.
- Adds the one line each to `very-and-slightly.md` and `evidentiality.md` (§ 4). The `very-and-slightly.md` line also teaches the D5 rule that a degree word replaces the degree on its host (F1b left it out of `#short-replies`, where degree words are not yet taught).
- Adds a sentence to the *What carries past a period* table in `sentence-linkers.md`, saying a short reply reads the sentence before.
- Checks that `word-reach.md` mentions nothing these changes broke.
- **May edit:** `very-and-slightly.md`, `evidentiality.md`, `sentence-linkers.md`, `word-reach.md`.

Order: the wave; then the cheat-sheet output, the ratchet edit, the full `verify`, and the recall gate.

**Commits:** F3a, F4a, L2, the cheat-sheet output, the ratchet, and the consolidated proposal: about six.

### Phase 4: denials and hosts, existence in the realizer, beginner Practice

About 20 orchestrator turns.

**Wave:** F3b, F4b-1, C1. **Why they share nothing:** F3b edits the reader files, `enforce-structure.ts` and `types.ts` (the D6 host only) and `interpreter.md`; F4b-1 edits `src/realize/` and `realizer.md`; C1 edits the Practice sections of `predication.md` and `fill-ask-jobs.md`, `review.md` and the drill allowlist. F3b needs F3a (phase 3); F4b-1 needs no reader work; C1 checks forms the parser already accepts or rejects (phase 3).

**F3b Reader: denials, `/w/` hosts, commands.** `proposal-worker`, `model: opus`, effort `high`.
- Adds D4 (a verb denial carries over), D6 (the host order for a lone `/w/` reply: move `readWReply`'s words onto the host the parser's `wReplyHostless` check finds, recording it in the parse if needed) and D9 (a command reply reuses only a command), and keeps the standalone readings of D15, the lone clause join, and the kept kinds decided in F2b-K.
- Before briefing, the orchestrator runs one `reading.mjs probe` over the D4 pair, a reply that skips a polar word, a command reply, and the lone `/w/` replies, and pastes the result into the brief.
- Adds reader tests, and updates the `interpreter.md` reader notes and the `sentenceBefore` row.
- **May edit:** the F3a files, `src/parse/enforce-structure.ts` and `src/parse/types.ts` (recording the D6 host only), and `docs/meta/interpreter.md`.

**F4b-1 Realizer: existence and phrases.** `proposal-worker`, `model: opus`, effort `high`.
- **Realizer.** Spells existence with `vuzuvem`, and never spells a verbless noun sentence as a claim.
- **Phrases.** A reading that is a phrase (no end mark) is spelled with no period, so F2b-3 can turn on `shortReplyNoSentence` (see F2b-3).
- **Layout.** Reading-realizer's phases 5 to 11 reached main (`cabc963`) and rebuilt `src/realize/`, so build on that layout, not on the old `claim.ts`. Before briefing, the orchestrator lists `src/realize/` with `npm run -s outline -- src/realize --exports`, names the files that spell existence and end marks, and probes 5 to 10 existence and count samples with `npm run realize -- spell`.
- Each canonical choice goes into [realizer.md § canonical choices](../../meta/realizer.md#canonical-choices) with its grammar anchor.
- **May edit:** the `src/realize/` files the brief names, their tests and fixtures, `docs/meta/realizer.md` (canonical choices).

**C1 Beginner Practice.** `checkpoint-writer`, `model: opus`, effort `high`.
- Tops up the checkpoints on `predication.md` (existence with `vuzuvem`; a subject plus a predicate with a new noun; phase 2 added one coverage item each on `predication.md`, `questions.md` and `fill-ask-jobs.md`: `yel zebayol vuzuvem.`, the `questions.md` #2 blank answer `zahelan zalazun zal.`, and `yel zodozel vezuvel. thomam.`; `uzuve` is now a new core word of `predication.md`) and `fill-ask-jobs.md` (each short-reply context).
- One **Fix it** item: `hanurul.` after a `war` blank (`replyLetterMismatch`). The `gelazem.` item, with nothing before it, is F2b-3's, since it needs `shortReplyNoSentence`.
- One or two items for the beginner level review.
- The orchestrator rebuilds the pack with `node scripts/checkpoint-pack.mjs` right before the unit.
- **May edit:** the `### Practice` sections of those sittings, `docs/grammar/beginner/review.md`, the drill allowlist.

Order: the wave; then the cheat-sheet output, the ratchet edit, and the full `verify`.

**Commits:** F3b, F4b-1, C1, the cheat-sheet output, the ratchet, and the consolidated proposal: about six.

### Phase 5: short replies in the realizer, the last rejection, intermediate Practice

About 25 orchestrator turns.

**Wave:** F4b-2, F2b-3, C2, then the tail S1 only if the run created a new page. **Why they share nothing:** F4b-2 edits `src/realize/` and `realizer.md`; F2b-3 edits the parser, the tests its rejection breaks outside `src/realize/`, `causation.md`, `fill-ask-jobs.md`, `unassigned-reserved.md`, `design-decisions.md`, the game's input handling and `plant.ts`; C2 edits the Practice sections of `very-and-slightly.md` and `polar-inventory.md`, `review-intermediate.md` and the drill allowlist. F4b-2 needs F3b and F4b-1 (phase 4); F2b-3 needs F4b-1's phrases with no period; C2 needs L2's line on `very-and-slightly.md` (phase 3).

**F4b-2 Realizer: short replies.** `proposal-worker`, `model: opus`, effort `high`.
- Realizes short replies and blank answers, on the readings F3a and F3b built, with the smallest edit that works in the `src/realize/` layout F4b-1 used. Each canonical choice goes into [realizer.md § canonical choices](../../meta/realizer.md#canonical-choices) with its grammar anchor.
- Every short-reply reading F4b-2 leaves unrealized goes under [realizer.md § gaps](../../meta/realizer.md#gaps), naming the key and one example, so the reading-realizer units for answers and replies pick it up. That includes the lone `/w/` keys `lexReading:restrictor:w` and `slot:w` from phase 3.
- Before briefing, the orchestrator runs `npm run round-trip -- --texts KEY` on the keys the Status line says rose on short replies and blank answers, and pastes one example per key into the brief.
- At the rebase onto main's realizer (reading-realizer phases 5 to 11), `answer:answer` rose 0 → 7, recorded under `accepted` in the ratchet: the question-and-reply spans at `fill-ask-jobs.md:41-54` and `:181` and `hooks.md:251`, whose question the realizer spells as `yen … har`, which does not parse. `--texts` matches only a trip's first gap key, so the orchestrator lists them with a probe over `roundTrip()` that keeps trips whose `partKeys` hold the key.
- **May edit:** the `src/realize/` files the brief names, their tests and fixtures, `docs/meta/realizer.md` (canonical choices and gaps).

**F2b-3 Parser: `shortReplyNoSentence`.** `proposal-worker`, `model: opus`, effort `high`. Runs after F4b-1, because the realizer must stop spelling phrases with a period first.
- Applies the saved patch `docs/proposals/run-state/verbless-sentences/f2b2-shortReplyNoSentence.patch` (the throw in `enforceVerbless` when `verblessKind` gives `"shortReply"` and `sentenceBeforeReply` finds nothing; its `constructions.ts` entry anchored at `fill-ask-jobs.md#short-replies`; tests; `causation.md:221` as a *Fix it* item marked `<!-- lint: error -->`, settled, autonomous; the short-replies sentence; the `unassigned-reserved.md` entry with the lone `/b/` open; a `design-decisions.md` entry, which the patch numbers D-80 and must be renumbered, since D-80 is now `wReplyHostless`).
- Fixes what the rejection broke at `6f2e27a`: about 37 parser tests (`invalid-forms.test.ts` and others whose "valid" inputs are verbless sentences with nothing before, such as `ul barl zalazun vezuvel.`, `zalazun gorel { bazozon balazun bal }.`), `src/find/query.test.ts` (`zagebexugomal.`, `guoxuvuvul.`, `zexual blohahal.`), `src/game/engine.test.ts` (the player input `yel el bar zanar` turned into a confused card), and tests in `english-helper/plant`, `llm-prompt`, `interpret/run`, `solve`, `reply`, `accounting`, `cli`, `inspect`, `retie-tokens`: give each input its sentence before, or drop the period of a phrase (N8). The round-trip corpus fell 712 → 616 because the realizer put a period after phrases (`zragel oel zrazal`, `zuwedaxubudal`, `thezem thohem blarl`); F4b-1 spells a phrase with no period, so that by F2b-3 the drop is gone. The game's input handling may need the same (a typed phrase is not a sentence).
- Adds the `fill-ask-jobs.md` checkpoint's **Fix it** item `gelazem.` with nothing before it (moved here from C1, since it needs the rejection). If an item needs a drill allowlist row, it reports the row, and the orchestrator adds it after the merge (C2 is the wave's allowlist writer).
- A realizer test the rejection breaks is F4b-2's: report the fix as exact old and new text instead of editing it.
- **May edit:** the patch's files, `fill-ask-jobs.md` (the short-replies sentence and that Practice item), the failing tests and fixtures, `src/game/` input handling (only for the period), `src/english-helper/plant.ts`.

**C2 Intermediate Practice.** `checkpoint-writer`, `model: opus`, effort `high`.
- Tops up `very-and-slightly.md` (*Very.* as a reply) and `polar-inventory.md` (the D4 negative-question item).
- **May edit:** those Practice sections, `review-intermediate.md`, the drill allowlist.

**S1 Style gate (tail, only for a new page).** `style-editor`, `model: fable`, effort `high`. It runs only if the run created a new page (`short-replies.md`, O2), and reviews that page alone, after the merge, in the main checkout. With no new page, no style unit runs: the whole-grammar style proposal covers the changed sections.

Order: the wave; then the cheat-sheet output, the ratchet edit, S1 if a new page exists, and the final gate.

**Commits:** F4b-2, F2b-3, C2, the cheat-sheet output, the ratchet, S1 if it runs, and the consolidated proposal, which is then deleted or moved per [folder and links](../../meta/procedures/proposals.md#folder-and-links): six or seven.

### Rule digest (copied into every brief)

- The language is **Ageben**. Grammar pages show only the current language.
- **Phase-start sha:** `<sha>`. The `verify` baseline was saved there.
- **The rule (settled):**
  - A body with no verb is a claim only as a subject plus a predicate: a `/ɡ/` word, IDENTITY + `bl-`, or a place hook + `/b/`. This holds whatever the noun's ending.
  - Existence is `vuzuvem` (`zodozel vuzuvem.`). A count of what exists uses it (`zogozelx gragel vuzuvem.`).
  - Every other verbless body is a short reply that reaches back to the sentence before. The exceptions are a lone feeling or sake word, a bare citation, and a command with no command before it.
  - A short reply with nothing before it is not well formed.
- **Parser and grammar:** a change to what the parser accepts or how it reads a form lands with the grammar edit that teaches it, and with an interpreter classification row for each new construction id (`npm run class-row -- KEY`).
- **Tests:** change a test only where it expects a reading this proposal retires. Run tests with `npm test` (`npm test -- FILE`), never a bare `tsx --test` or `npx vitest`.
- **Code:** run `.ts` with `npx --no-install tsx`. Keep files under the size limit; measure with `npm run deps`, move with `npm run move-decl`. Never run `prettier`. After a grammar-rule change, `npm run grammar-check` must pass.
- **Ageben:** check forms with `node scripts/parse.mjs --check-lexicon '<a>' '<b>' …` in one batched call, with `--at <page>#<id>` for a stage page. Use `--llm-prompt` only to work out what a sentence means. Search examples with `node scripts/find.mjs`, never grep. Batch probes in one `reading.mjs probe` file. Root spellings come from `npm run convert-word`, never by hand.
- **Morph lines:** every changed example's morph line is updated to match the parse.
- **Grammar prose:** follow the [checklist](../../meta/doc-style.md#checklist). No forward links on stage pages. Never link to a file under `docs/proposals/`. Find links into a page with `npm run page-refs`. Never edit text between `<!-- generated -->` markers.
- **Reading:** list headings first, then read only the line ranges you need. When a result says *Output too large*, grep or slice the saved file.
- **Scratch files** go in `tmp/scratch/`. A script that edits files is written with the Write tool and run from there.
- **Worktree:** you work in the worktree `<wt>` the brief names. Start every Bash command with `cd <wt> && `, and give every Read, Edit and Write path as `<wt>/…`.
- **Verify:** end with `npm run verify -- --changed --allow-generate`, plus `npm test -- FILE` for each test file of code you changed. Never run the full `verify`. When it reports a new error, read only that line of `<wt>/tmp/logs/verify-last.log`.
- **Round-trip ratchet:** a failure of the round-trip ratchet test alone is not a stop. Finish the unit, run `npm run round-trip -- --diff`, and paste its output into the report. Don't edit `src/round-trip/round-trip-ratchet.json` or `src/realize/` beyond your list.
- **Never commit**, and never edit `AGENTS.md` or `.claude/`. Report any change they need as exact old and new text.
- **Stop and report**, without working around it, when a premise no longer holds, when later units would need a different design or order, or when skipping would leave a broken state. Stop the same way when a needed file is outside the brief's list.
- **Decisions:** settle none that the brief does not hand you. Write it up with a **Recommendation:** and a confidence, and skip the item.
- At about 40 tool calls, check what is left. If it is small, finish the item, even past 40 calls. If a significant amount is left (more than a few edits, or pages you have not read yet), stop at a clean point, leave the tree green, and report: done, left (as steps), files touched.
- **Report**, about 150 words, in fixed fields:
  - done, in one line
  - forms, glosses and construction ids added
  - `AGENTS.md` lines to change
  - the `verify` line
  - skips, with reasons
  - decision write-ups
  - **left:**
  - **inefficient:**

### Commits

Each commit message starts with `verbless-sentences.md` and the unit ID, then `[skip-cd]`, then the co-author line. Only the orchestrator commits. From the rest of phase 3 on, it commits each unit in its worktree, staging only the unit's **May edit** files and never generated output, then merges it with `npm run unit-worktree -- merge <ID>`; the cheat-sheet output and the ratchet edit are committed alone after the last merge. F1a, F1b and F2a share one commit. The expected totals are under each phase.

## Open decisions
<a id="open-decisions"></a>

None.

## Decisions
<a id="decisions"></a>

Settled by the user, 2026-11-26. Each reading is written into the design section named.

- **D1** Adopt short replies in three contexts: blank answer, yes/no answer, afterthought or correction (§ 3). The redesign below extends them to nouns.
- **D2** The window is the sentence before, whoever said it. Sentences with no clause are skipped, and a chain reuses the clause the previous reply rebuilt (§ 3).
- **D3** Content carries over, including the people pointers point to. `/th/` words and the act word do not (§ 3).
- **D4** A verb denial carries over, with a *Compare with* for English speakers (§ 3).
- **D5** Words for something the clause holds once replace it. Everything else is added and covers the whole rebuilt clause (§ 3).
- **D6** The host order for a lone `/w/` reply; otherwise `wReplyHostless` (§ 3).
- **D7** A blank answer with the wrong letter is rejected (`replyLetterMismatch`), and the message names the right letter (§ 3).
- **D8** A blank's filler goes wherever the blank is; otherwise the reply applies to the last main clause (§ 3).
- **D9** A command reply reuses only a command; otherwise the act is unsaid (§ 1, § 3).
- **D10** Feeling words keep their lone reading (§ 3). A correction recorded with it: `thuwathal` is a sake word (thanks), not a feeling word.
- **D11** Sake words keep their lone reading. Thanks is unchanged (§ 3).
- **D12** A `var` blank takes a lone verb reply, and a `/b/` blank a lettered `/b/` reply (§ 3, § 4).
- **D13, D14** Dropped as rare forms. A lone `/b/` and a lone `/ɡ/` are short replies, and with nothing before them they are not well formed.
- **D15** The bare *can't* (subject + intention adverb, no verb) reads as D9 reads commands: a short reply when the sentence before has a clause, otherwise the taught reading (`can-and-cant.md#ability-fallback`, `#intention-adverbs`). Settled by the user, 2026-11-30, option C of the phase 1 stop (§ 1, F1, F2).
- **N1** Only existence takes a verb. Property, kind and identity claims stay verbless (§ 1).
- **N2** The existence verb is `vuzuvem` (§ 2, L1).
- **N3** A subject plus `/ɡ/` is a property claim whatever the noun's ending (§ 1).
- **N4** A number or amount on a subject is a property of that set. A count of what exists uses `vuzuvem` (§ 1).
- **N5** A place hook with its `/b/` after a subject is a predicate (§ 1).
- **N6** A noun reply replaces a filled role and adds to an empty one. *Too* is the resumed verb (§ 3).
- **N7** A noun before a lone feeling takes `vuzuvem` (§ 2).
- **N8** Phrase examples drop the period; real claims get a verb (phase 1).
- **Placement and name:** *Short replies* goes at the end of `fill-ask-jobs.md`'s teaching sections, with one line each on `very-and-slightly.md` and `evidentiality.md`. The English name is *short reply* (§ 4).
- **O1** Nouns plus a feeling word with no verb are rejected (`feelingNounNoVerb`), pointing to the `vuzuvem` form (§ 3, F2).
- **O2** If `fill-ask-jobs.md` passes the sitting limit, *Short replies* gets its own beginner page right after *Fill-ask jobs* (§ 4, F1).

## Background

### Problem

1. **Sentences of only an `/h/` word have no taught meaning, and sentences of only a `/w/` word are rejected.** `hal.`, `hadurom.` and `thomam.` parse, but no page says what they mean. The reader treats each as a claim with no verb, which gives *an unsaid event happened at no time* for `hal.`. `wal.` and `welazem.` fail `wNoHost`. This blocks a taught question: `fill-ask-jobs.md#when` teaches `yel war guzemel zazozon.` (*When is Azozon sleepy?*), but its natural answers, `wanurul.` and `wal.`, do not parse. No page shows an answer to a `har` or `war` question, and no page shows a short answer like *Never.*, *Sometimes.*, *Very.* or *Maybe.*
2. **The verbless readings that exist are rarely what a speaker means.** *There is a dog* (`zodozel.`), *something happened to a dog* (`dodozel.`) and *something is big* (`gelazem.` outside an answer) are rare sentences. The same short shapes are exactly what English uses for replies, afterthoughts and corrections.
3. **The docs' own English disagrees with the existence rule.** In the blockquoted examples with `reading.existence`, a new noun plus `/ɡ/` is glossed as a property claim 58 times (*The book is less clear than advertised*) and as *there is* 28 times. The other 63 are phrases or feeling sentences, and 303 hits have no blockquote gloss. The people writing examples did not use the split, and learners will not either.
4. **Gaps in blank replies.** `questions.md:102` gives existence as the reply for a `/z/` blank and a lone object for a `/d/` blank, but says nothing about `/b/`. No page shows a reply to a `var` question.

**What existence actually does in the docs.** 760 example hits in 77 files. Its main real job is counting and amounts: *There are three cats*, *There are few trumpets*, *There is more tea than the rules allow*. Every one of these takes one more word under this proposal, and all of the rewritten forms parse today:
- `zogozelx gragel vuzuvem.`
- `zul godozel vuzuvem.`
- `zerulal vuzuvem thohem blugalal.`
- `zodozel zogozel zal vuzuvem.`

### Goals

- A one-word `/h/`, `/w/` or `/th/` sentence has a sensible meaning in every context where English uses it: as a blank answer, as a yes/no answer, and as an afterthought or correction.
- Existence has one spelling, with a verb. A subject plus a predicate has one reading. No verbless sentence keeps a rare reading of its own.
- The *when?* question can be answered, the *what happened?* question shows its answer, and the `/b/` blank reply is taught.
- Tools agree with the grammar: parser, reader, solver (an existence claim follows from a property claim on a new noun), realizer, English helper and LLM prompt.

### Non-goals

- **Definiteness glosses.** Many examples gloss a new `-l` noun with English *the* (*The ship is water-powered*, `zahaval gaoxowulal.`). That is a separate question about `-l` against `-r`, and this proposal leaves those glosses alone. It could be logged as an idea of its own.
- **A copula.** Property, kind and identity claims stay verbless (N1).
- **The open bare restrictors** (`hel`, `hul`, `hol`, …, `unassigned-reserved.md:104`). They still compete with standalone joins.
- **A lone sentence linker** (`xezem.`) stays open.
- **Gift tags and dedications** (*For Azozon.*). A lone `/b/` with nothing before it is not well formed (D13 is dropped as a rare form).
