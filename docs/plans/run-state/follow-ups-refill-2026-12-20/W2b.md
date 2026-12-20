# W2b: The language engine, interpreter half

## Groups

### The reader: a /ɡ/ word on a stand-in

**Kind:** `other`, **Tier:** `review` (reader output, a row witness under `src/grammar/`, an example on a `docs/grammar/` page), **Cloud:** yes, **After:** `solver-taught-rows` (edits `src/interpret/read-terms.ts`)

- 2026-12-18 (`grammar-follow-ups-2026-12-17`, phase 1): the reader sweep misses the `/ɡ/` word on `darl` in `zazozon vayebel darl gamahum zalazun vowurol.` (`gamahum` missing under `slot:adj`, `src/interpret/sweep.test.ts`'s coverage ratchet), so the sentence stays a plain witness of `word.reading.standIn` (`src/grammar/dependents/stand-ins.ts`) and is not an example on `dependents.md#dependent-clauses`, which says the `/ɡ/` word right after `darl` still describes it; once the reader reads it, the sentence can go on the page as a teaching witness.

**State at the refill:** holds. `node scripts/reading.mjs 'zazozon vayebel darl gamahum zalazun vowurol.'` prints the `d` clause `t:0.0/d` and no `gamahum` anywhere. The word is read and then dropped: the stand-in case of the term reader (`src/interpret/read-terms.ts:315-321`) returns `{ kind: "clause", reading: dependent }`, and `addDetails` (`read-terms.ts:380`) returns early for a `clause` term (line 381), so the `/ɡ/` detail never lands. The clause term type has no `details` (`src/interpret/types.ts:270`). The page says the rule at `docs/grammar/beginner/dependents.md:151` ("a `/ɡ/` word right after `darl` still describes it, as after any noun"). The sentence is a plain accept witness of `word.reading.standIn` (`src/grammar/dependents/stand-ins.ts:51`).

**The change.**
1. Give the clause term the optional details every other term has: `details?: Detail[]` on the `clause` member of `Term` (`src/interpret/types.ts:270`).
2. In `addDetails` (`src/interpret/read-terms.ts:380`), drop `term.kind === "clause"` from the early return on line 381, so a stand-in's `/ɡ/` word lands on its clause term as it would on a noun. Keep the `list` and `quote` exclusions.
3. Run `npx --no-install tsc --noEmit -p .` and fix each consumer that destructures a clause term and now meets `details` (the translator, `src/interpret/equal.ts`, the realizer), carrying the details through as they do for a `thing` term. Where the translator has no row for a detail on a clause, it leaves it `left`, as for any detail with no row; it does not drop it.
4. Make the witness at `src/grammar/dependents/stand-ins.ts:51` `{ text: "zazozon vayebel darl gamahum zalazun vowurol.", teach: true }`, and add the sentence as an example after the paragraph at `docs/grammar/beginner/dependents.md:151`, in the page's example shape (the sentence, its gloss line, and the English, both read off `node scripts/parse.mjs --llm-prompt` on the sentence).
5. Lower `slot:adj` in `src/interpret/coverage-ratchet.json` if `sweep.test.ts` reports it went down. Never raise it.

**Files:** `src/interpret/types.ts`, `src/interpret/read-terms.ts`, the consumers step 3 names, `src/grammar/dependents/stand-ins.ts`, `docs/grammar/beginner/dependents.md`, `src/interpret/coverage-ratchet.json`.

**Proof:**
- `node scripts/reading.mjs 'zazozon vayebel darl gamahum zalazun vowurol.'` shows `gamahum` on the `d` clause term
- `npm test -- src/interpret/sweep.test.ts src/interpret/read-clauses.test.ts`
- `npm run engine-diff -- --diff`

### The standing table

**Kind:** `other`, **Tier:** `review` (changes commitment and what stands), **Cloud:** yes, **After:** none

- 2026-12-19 (`agent-permissions-sets`, phase 1): `binder.everything` in `src/interpret/standing.ts:209` says a closed `zual` with items "leaves exceptions open: the claim is about a scope", while rows 88 and 89 now read a closed `zual` with items as leaving out exactly the listed items, and bare `zual` falls under that line too; bring the standing row in line with the solver rows, or say why the two differ.

**State at the refill:** holds. `binder.everything` (`src/interpret/standing.ts:209`) takes every `joinSeries:ua` binder that is neither `binder.every-kind` (line 207) nor `binder.hooked-every` (line 208, `hookedClosed` at line 104). It is `scoped`, and its `why` says a `zual` with items "leaves exceptions open". Solver rows 88 (`src/grammar/joins/clauses.ts:92`) and 89 (`src/grammar/joins/universals.ts:21`) read a closed `zual` as every member but its listed items (`X != x` per leftover), and `joins.md#everything-ua` (`docs/grammar/beginner/joins.md:591`) teaches *everything but* that item. The test pins only the open case (`["binder.everything", "zuam vowurol.", 0, ["scoped"], "no"]`, `src/interpret/standing.test.ts:154`).

**The change.** Bring the standing row in line with the solver rows. The other option, saying why the two differ, is wrong: the page and both rows agree that a closed `zual` holds of everything it does not list.
1. Before `binder.everything` (`standing.ts:209`), add `binder.everything-closed`: family `binder`, key `joinSeries:ua`, `when` the frame's hosted list has `series` `ua` and `ending` `l` and neither `binder.every-kind` nor `binder.hooked-every` takes it, `does: "transparent"`, anchors `["joins.md#everything-ua"]`, why "A closed `zual`, bare or with items, holds of everything but the items before it." Test the list the way `hookedClosed` (line 104) does.
2. Narrow `binder.everything` to the open `zuam` (`ending` `m`), with why "An open `zuam` leaves exceptions open: the claim is about a scope."
3. Add two cases after `standing.test.ts:154`: `["binder.everything-closed", "zual vowurol.", 0, [], "yes"]` and `["binder.everything-closed", "zazozon zual vowurol.", 0, [], "yes"]`.

**Files:** `src/interpret/standing.ts`, `src/interpret/standing.test.ts`.

**Proof:**
- `npm test -- src/interpret/standing.test.ts`
- `npm run engine-diff -- --diff`

### The log and the parser's calls

**Kind:** `other`, **Tier:** `review` (reader output and addressees), **Cloud:** yes, **After:** `rulings-replies-ability-restrictors`, `rulings-zone-stance-words` (both edit `src/parse/scope.ts`)

- 2026-12-19 (`agent-permissions-readback`, phase 1): the log gives a turn the call of another speaker's turn before it: after `Ahelan: yazozon zawan d<src/b.ts> varuyol hwuvam.`, the reading of `Policy: zazozon varuyol d<src/a.ts> hwuval.` holds a `call` frame for Azozon and the id `t:1.1`, as if it went on Ahelan's turn (`appendTurn` and `reread` in `src/interpret/log.ts`). Check it against what carries past a period (`sentence-linkers.md`): a call should not carry onto a turn by another speaker. `canonicalText` (`src/agent/permissions/canonical.ts`) drops a call from a line whose record says no *you*, so the text does not show it.

**State at the refill:** holds. Building the log of the two turns (`buildLog` in `src/interpret/log.ts:364`) gives the readings `t:0.0` and `t:0.1`, and both carry a `call` frame. The transcript puts Policy's bare body into Ahelan's utterance, since only a `/y/` word starts an utterance. `clauseScopes` (`src/parse/scope.ts:876`) then hands the utterance's edge frames, the call among them (`edgeFrames`, line 656; `edge:vocative` at line 663), to every body (the loop at line 889). `callsOf` (`log.ts:235`) and `addressed` (line 255) then read Policy's turn as said to Azozon. `sentence-linkers.md#past-a-period` (`docs/grammar/intermediate/sentence-linkers.md:95`) says a call reaches only its own turn. The speakers are known at that point: `resolve` gets `speakers` (`src/parse/resolve.ts:1009`) and passes them to `carriedFrames` (line 1058), which counts one sentence a body (`speakerAt`, `src/parse/carry.ts:167`), but not to `clauseScopes` (line 1056).

**The change.** Fix it where the call is handed out, in the parser's scope stage, so the reader, `callsOf` and `canonicalText` all follow. This covers only the call, as the item asks. The reading ids stay as they are: they name the parse's utterance and body, and the log maps them to turns by `sentences`.
1. Give `clauseScopes` (`scope.ts:876`) an optional `speakers?: readonly string[]` last parameter, and pass `speakers` to it from `resolve.ts:1056`.
2. In the body loop (`scope.ts:889`), count sentences as `carriedFrames` does (one per body, one per bodiless utterance). Leave the `edge:vocative` frames out of the edge a body takes when its speaker differs from the speaker of the utterance's first sentence. With no `speakers`, nothing changes.
3. Add a case beside the D16 tests in `src/interpret/log.test.ts` (line 132): the two turns of the item give Policy's reading no `call` frame, and Policy's entry is not addressed to Azozon by Ahelan's call.

**Files:** `src/parse/scope.ts`, `src/parse/resolve.ts`, `src/interpret/log.test.ts`.

**Proof:**
- `npm test -- src/interpret/log.test.ts src/parse/scope.test.ts`
- `npm run engine-diff -- --diff`

### Evidence: a dated offset is not a source

**Kind:** `other`, **Tier:** `review` (changes the structural search's labels), **Cloud:** yes, **After:** none

- 2026-12-20 (`search-core`, phase 1): `evidenceOf` in `src/interpret/evidence.ts` (`entry`, about line 104) gives a dated channel's offset as its `source`: in `zalazun thevum blazurom grubal bazozon varal.` the MEMORY entry's `source` is the `blazurom` term (*a day back*, dated-channel.md), so the structural search labels it *by memory from azurom*. A dated offset is not a source (evidentiality.md#source); `entry` should leave it out of `source`, or give it a field of its own.

**State at the refill:** holds. Over the worked example (`src/search/worked-example.test.ts:25`), sentence 1 is labelled `by memory from azurom`. `entry` (`src/interpret/evidence.ts:104`) sets `out.source = frame.hosted` (line 121) for any hosted term. Here the hosted term is `blazurom grubal`, a `thing` on `azuro` with an `amount` detail of `number` `-1`, marker `-`. `evidentiality.md#source` says a source is who or what you got the claim from. The dated channel page says an offset is a time measure in `/b/` after the channel, signed `-` or `+`. A date label (a `number` term with marker `_`, `channelDate` in `src/interpret/read.ts:256`) is also kept as the channel's hosted term, so it would be labelled a source the same way.

**The change.** Leave the offset out of `source`. Do not give it a field of its own: the date already reaches the claim (`channelDate`) and the carried frame (`offsetOf`, `src/parse/carry.ts:88`), and no consumer asks for it on `Evidence`.
1. In `entry` (`evidence.ts:121`), set `source` only when the hosted term is neither a date label (a `number` term whose stem marker is `_`, the test `channelDate` uses) nor an offset (a term with an `amount` detail whose `marker` is `-` or `+`). Probe a zero offset with `node scripts/reading.mjs` first; if it has no marker, count an `amount` detail on a time unit as the offset too.
2. Say so in the `source` comment of `Evidence` (`evidence.ts:27`), naming `dated-channel.md#counting-from-now`.
3. Add a case to `src/interpret/evidence.test.ts` with `zalazun thevum blazurom grubal bazozon varal.` (MEMORY, no `source`). Assert in `src/search/worked-example.test.ts` that sentence 1's labels are `["by memory"]`.

**Files:** `src/interpret/evidence.ts`, `src/interpret/evidence.test.ts`, `src/search/worked-example.test.ts`.

**Proof:**
- `npm test -- src/interpret/evidence.test.ts src/search/worked-example.test.ts`

### The solver's clingo call

**Kind:** `other`, **Tier:** `review`, **Cloud:** yes, **After:** none

- 2026-12-19 (`design-search-moves`, phase 2): `solve` in `src/interpret/solve-clingo.ts:75` maps every entry of `Call[0].Witnesses` to a witness, but under a core-guided or hierarchical `--opt-strategy` (`usc`, `bb,hier`) clingo-wasm also prints bound entries (`{ Time, Lower }`) with no `Value`, so `call` throws `w is not iterable` while caching: filter the entries that have a `Value`. No caller passes such a strategy yet.

**State at the refill:** holds. `solve` (`src/interpret/solve-clingo.ts:66`) types each `Call[0].Witnesses` entry as `{ Value: string[]; Costs?: number[] }` (line 71) and maps them all (`found.map((w) => w.Value)`, line 78). `call` (line 54) then copies each witness with `[...w]` (line 61) while caching. Nothing in `src/` or `scripts/` passes `--opt-strategy`.

**The change.**
1. Type the entries as `{ Value?: string[]; Costs?: number[] }` and keep only those with a `Value` (`const found = (result.Call?.[0]?.Witnesses ?? []).filter((w) => w.Value !== undefined)`, line 75), so `witnesses` and `costs` stay aligned.
2. Add a case to `src/interpret/solve.test.ts` that runs `call` on a small `#minimize` program with `["--opt-mode=optN", "--opt-strategy=usc"]`. It returns `ok` with the optimal witness and does not throw. If clingo-wasm under Node prints no bound entry for that program, use `bb,hier` and say so in the test's name.

**Files:** `src/interpret/solve-clingo.ts`, `src/interpret/solve.test.ts`.

**Proof:**
- `npm test -- src/interpret/solve.test.ts`

### Highlighting: a reply's join word draws no fence

**Kind:** `other`, **Tier:** `review` (changes the highlighting on every page), **Cloud:** yes, **After:** none

- 2026-12-20 (`highlight-pages`, phase 1): `listFence` in `src/highlight/annotate.ts` draws a verb fence across a period for a reply denial: on `fill-ask-jobs.md`, `zahelan vowurol vul. vul.` gets a depth-1 fence over `vowurol vul. vul` around the depth-0 `vowurol vul`, while `structure-highlighting.md#marks` says a join word standing for a clause draws nothing and no fence crosses a period. The reply's `vul.` should draw no fence of its own; `npm run highlight -- 'zahelan vowurol vul. vul.'` shows it.

**State at the refill:** holds. `npm run highlight -- 'zahelan vowurol vul. vul.'` prints `fence 1-3 "vowurol vul. vul" verb series u closed depth 1` around `fence 1-2 "vowurol vul" … depth 0`. The reply's reading (rebuilt by `src/interpret/read-reply.ts`) holds a verb list whose first member is the earlier sentence's `vowurol`. `listFence` (`src/highlight/annotate.ts:114`) draws a fence from that member to the reply's `vul` (line 129), across the period. `structure-highlighting.md#marks` (`docs/meta/structure-highlighting.md:29`) says no fence crosses a period, and a join word standing for a clause draws nothing. The test pins `xal.` as drawing nothing (`src/highlight/annotate.test.ts:58`).

**The change.** Draw a role or verb fence only within the reading that holds the join. That is the general form of the page's rule, and it needs no knowledge of replies.
1. In `annotate` (`annotate.ts:214`), walk each top reading on its own (`walkOwnText([readingPart(top)], …)` in place of the one walk at line 220), and hand `listFence` the word positions of that reading's own clause (`top.source.clause`, the words under it).
2. In `listFence`, return before the fence at line 129 when `first` is not one of those positions.
3. Add `["zahelan vowurol vul. vul.", [the one depth-0 fence over "vowurol vul"]]` beside line 58 of `annotate.test.ts`, in that table's shape.

**Files:** `src/highlight/annotate.ts`, `src/highlight/annotate.test.ts`.

**Proof:**
- `npm run highlight -- 'zahelan vowurol vul. vul.'` prints only the depth-0 fence `1-2`
- `npm test -- src/highlight/annotate.test.ts src/highlight/passage.test.ts`

### The session run

**Kind:** `other`, **Tier:** `review`, **Cloud:** yes, **After:** none

- 2026-12-19 (`engine-follow-ups-2026-12-17`, phase 1, leaf C5): `run` (`src/interpret/run.ts`) reports the message of an older rejection when `appendTurn` adds neither a rejection nor an entry for the turn; the new `rejection` and `anchor` fields are taken only from a rejection the turn added, but the message is not.

**State at the refill:** holds. In `run` (`src/interpret/run.ts:399-404`), `broken` (line 403) takes `rejection` and `anchor` only when the turn added a rejection. `error` (line 404) is `last?.error ?? "not logged"`, where `last` is the log's last rejection whether or not this turn added it.

**The change.**
1. At line 402, take `last` only when `log.rejected.length > session.log.rejected.length`, and build `broken` and `error` from that one value. The message then falls to `"not logged"` exactly when the turn added no rejection.
2. Add a case to `src/interpret/run.test.ts`: a session whose log already holds a rejection, then a turn that adds neither a rejection nor an entry (stub `appendTurn`'s outcome through the session's log, or use the empty-entry path the test file already has), gives the error `not logged`, with no `rejection` or `anchor`.

**Files:** `src/interpret/run.ts`, `src/interpret/run.test.ts`.

**Proof:**
- `npm test -- src/interpret/run.test.ts`

## Urgent

None. No item of this half is tagged urgent, and none meets the test: none makes a check pass that should fail, hides a failure, fails a check on main or blocks work. Item 50's throw has no caller yet.

## Dropped

- 2026-12-20 (`search-inspect`, phase 1): in the structural search's worked example, sentence 3 (`zazozon vudurul thohem blarl zozemon bazozor varal.`) gets the evidence label *by hearsay from azozon*, the REPORTED channel of sentence 2's `thebam blazozon`, both as one pasted turn and as one sentence a turn. Check against `sentence-linkers.md#past-a-period` whether a channel carries past that period; if not, the carry is in `evidenceOf` (`src/interpret/evidence.ts`) or the reader's carried frames.
Not a bug. `evidentiality.md#carry-forward` says a channel on your claim carries to your later statements with no channel, and covers everything they claim, inner sentences included. Its enders are a new channel, a written `yal`/`yam`/`yar`, `xavedam` and a goodbye. Sentence 3 has no channel, the same speaker says it, and nothing ends sentence 2's sourced REPORTED, so *by hearsay from azozon* is the grammar's reading. Alone, sentence 3 is `evidence not stated` (probed 2026-12-20).

## Ideas

### permission-sense-roots.md

- 2026-12-19 (agent-permissions-core phase 1): no published root has *read* as its concrete sense, so `ACTION_SENSES.read` in `src/agent/permissions/check.ts` takes the nearest, *eye* (`ayebe`, its verb *see*), by decision 10 of `agent-tool-permissions.md#open-decisions`; put a root for *read* (as words on a page) before the user, and move the read class onto it if one is added.
- 2026-12-19 (agent-permissions-core phase 1): no published root has *run a program* as its concrete sense, so `ACTION_SENSES.run` in `src/agent/permissions/check.ts` takes the nearest, *play-button* (`uyugo`, it begins the action), by decision 10 of `agent-tool-permissions.md#open-decisions`; put a root for *run a program* before the user, and move the run class onto it if one is added.
- 2026-12-19 (`agent-permissions-sets`, phase 1): no published root has *command* (a line a shell runs) as its concrete sense, so `KIND_SENSES.command` in `src/agent/permissions/check.ts` takes the nearest, *program* (`ebuyo`), by decision 10 of `agent-tool-permissions.md#open-decisions`; put a root for *command* before the user, and move the kind onto it if one is added.

### role-compound-set-reach.md

- 2026-12-19 (`agent-permissions-sets`, phase 1): row 89 (a set bounded by a role compound, `src/grammar/joins/universals.ts`) reaches only a fact with the compound's claim exactly (`zazozon dalazun vayebel.` is not under `zual gwudayebel`, nor a fact with a detail), and `zayan` is a new `we(N)` in each turn, so *everyone we know* reaches only facts of its own turn; a `fits`-style premise would widen both.

### frequency-binder-row.md

- 2026-12-19 (`realizer-follow-ups-2026-12-17`, phase 1): the solver has no rule for a binder list a detail hosts as its landmark: `zazozon herom blual gazurom vowurol.` (say-amounts.md:353) went from `no clash` to `left t:0.0 unused shared:kind` once `herom blual` reads as its list, and `zazozon vowurol hehugom blual.` leaves `join.ua: noRow` (`src/interpret/translate*.ts`). Its denied variant (`… vowurol vul.`) is `gap:noSpell joinSeries:ua` in the realizer, accepted in `src/round-trip/variant-ratchet-notes.tsv`.

### inspect-search-worker.md

- 2026-12-20 (`search-examples`, phase 1): the Inspect page's first search over the grammar's examples holds the main thread for several seconds (in Node about 4 s to read the 5,586 passages' logs, then 4 to 6 s a query, nearly all in `readQuestion` parsing each passage's window again with the query), and every later query costs the 4 to 6 s again. Running the search in a Web Worker would keep the page responsive, and asking each of the 4,195 distinct texts once, citing every place it stands, would cut a quarter of the time; both change only `PassageSearch.vue` and `src/search/passage.ts` (`docs/meta/structural-search.md#corpus`).

The Web Worker half needs a browser to check that the page stays responsive, so it is not cloud-safe. The half that asks each distinct text once is cloud-safe, with a Node test. The idea recommends splitting them.

## Clusters

`src/agent/permissions/check.ts`: items 5, 6, 13: shared cause, `permission-sense-roots.md` (in `docs/backlog/ideas/root-cause/`). Each entry of `ACTION_SENSES` and `KIND_SENSES` stands in the nearest root because the published lexicon has no roots for computer work (*read*, *run a program*, *command*), and the next class or kind will need one more.
