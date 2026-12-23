# W2e: what a genitive hook and a `/w/` word belong to, and a label test (follow-ups-refill-2026-12-23)

## Groups

### What a genitive hook and a `/w/` restrictor's neighbour belong to

- **Kind:** `other`. **Tier:** `review`. **Cloud:** safe. **After:** none. **Areas:** language, engine. **Effort:** `high`.

- 2026-12-23 (`realizer-new-member-walk`, phase 1): the realizer writes a genitive hook in another bracket than the parser's gloss, so the text fails as `gap:noSpell`, *gloss does not round-trip*, with a name or a new member as the owner: a chain of two (`zodozel om blazozon om blalazun vowurol.`: the parser glosses the hooks side by side, the realizer nests them), one after a hosted list's join (`zazozon vowurol el blodozel blogozel bal om blazozon.`: the view puts it on the last member, the gloss after the join), and one on a join with no items (`zal godozel om blazozon vowurol.`: the view puts it on the claim, the gloss in the subject's bracket). Settle from `social-ties.md#genitive` which noun each hook belongs to, then bring the reader (`src/interpret/`), the gloss and `termHook` (`src/realize/terms.ts`) in line.
- 2026-12-23 (`realizer-short-reply-said-parts`, phase 1): the realizer writes a `/w/` restrictor before a degree word in the other order, which reads differently: `zodozel wal welazem guzemel vowurol.` comes back as `zodozel welazem wal guzemel vowurol.` (verdict `different`), and so does the reply `zodozel guzemel vowurol. wal welazem.` The adjective's writer (`src/realize/terms.ts`) always puts its degree words before its restrictor, and the view keeps the two in separate lists (`details`, `frames`) with no order between them. Find what the reader tells apart, and keep it in the view.

**State at the refill:**

- Item 61 holds, all three forms. The chain (`zodozel om blazozon om blalazun vowurol.`) and the hosted list (`zazozon vowurol el blodozel blogozel bal om blazozon.`) give `gap:noSpell`; the join with no items (`zal godozel om blazozon vowurol.`) gives `gap:noRule`, *claim detail hookJob:genitive*, not `noSpell` as the item says. More forms of the same faults fail: a chain with an adjective (`zodozel om blazozon gelazem om blalazun vowurol.`) or after a list; `zual godozel om blazozon vowurol.`; a list hosted by a relation word (`zazozon hedam bledavol blezahol bal om blazozon vehohel.`); an extra-noun hook after a hosted list's join (`zazozon vowurol el blodozel blogozel bal el blohahal.`). The faults:
  - `attachLeft` (`src/parse/gloss-structure.ts:215`) puts each pair in the bracket of the last node, so a second pair stands beside the first. The reader (`leftDetails`, `src/interpret/read.ts:332`) and the realizer nest it.
  - `sharedHookList` (`src/interpret/read.ts:472`) looks only at lists in a claim role, and only when the hook is the very next word after the join. A hosted list's hook so falls to the last member (`leftDetails`), and one after `godozel` falls to the claim.
  - The reading is wrong too, not only the spelling. `node scripts/reading.mjs probe` today: after `zual godozel om blazozon vowurol.`, `yel zodozel om blalazun vowurol.` is **yes**; after the hosted list, `yel zazozon vowurol el blodozel om blazozon.` is **unknown**.
- Item 67 holds: both texts give `trip: different`. The two orders mean different things, and in a clause the view already tells them apart: in `welazem wal guzemel` the degree is a detail of the restrictor's frame, in `wal welazem guzemel` of the adjective (`modifier`, `src/interpret/read-terms.ts:416`). Only the writer loses it. In a reply of `/w/` words alone the reader loses it: `readWReply` (`src/interpret/read.ts:989`) reads each word with a holder of its own, so `welazem wal.` and `wal welazem.` have the same said view, and `werulal wal.` gives `gap:noSpell` because its occasion is not found.

**Which word each belongs to, as the pages settle it:**

- A chain nests: `om` "belongs to the nearest noun before it (after that noun's `/ɡ/` words)" (`social-ties.md#genitive`), so in `zodozel om blazozon om blalazun` Alazun uses Azozon. The view is right, the gloss wrong.
- After a join, a hosted list's too, the hook is SHARED, each item's: "A hook right after the join word is SHARED, like an adjective there, and belongs to every item", and a list as the second noun of a relation word or hinge "reads as it does in a role" (`list-structure.md#a-word-for-the-whole-list`). The gloss is right, the view wrong.
- After a join with no items it names the range, with the kind before it: "With no items, it names the range that the join covers" (the same section, rule 2, where a SHARED word is "a `/ɡ/` word, or a hook and its `/b/`"). `zal godozel om blazozon` is *no dog of Azozon's*. It is never the claim's: `om` goes with a noun (`social-ties.md#genitive`). `zual om blazozon` already reads so. The gloss is right, the view wrong.
- After a list's SHARED adjective (`zodozel zogozel zal gamahum om blahelan vowurol.`) no page says which noun `om` belongs to, so this story leaves that form as it is: it fails to round-trip today and goes on doing so, and the last assertion of the test at `src/interpret/read-audit.test.ts:262` stays. The choice is the user's, in the idea `genitive-after-shared-adjective.md`.
- "Before a restrictor (`/h/` or `/w/`) it grades the restrictor as it grades an adverb" (`very-and-slightly.md#grading-a-quality`, row `restrictor.degree`), and a degree word "grades the word right after it". So `welazem wal guzemel` is *never, very much so* and `wal welazem guzemel` is *never very sleepy*.

**The change.** All of it was tried together on a scratch copy: every form above came back `trip: ok`, `round-trip -- --check` held (ok 2474 → 2474), and of 17 test files near the change one assertion failed, the one the scratch copy also changed for a list's SHARED adjective, which this story leaves alone.

1. `src/parse/gloss-structure.ts`: in `unitListNodes` (276), keep the node of the hook pair just emitted and the unit index right after it. When the next unit is an `onLeft` pair at that index, `attachLeft` (215) puts it inside the landmark (last kid) of that pair, however deep the pair sits, by walking the last kids down to that very node. Compare by node identity, not by shape: `[z-dog | [g-like | bl-cat] | [used-by | bl-Azozon]]` must stay as it is. Any unit between the two pairs ends the chain.
2. `src/interpret/read.ts`, `sharedHookList`: take the unit and its clause. Find the join from the unit before the hook: the last part's join of a noun phrase, or the bound join of a word's hosted list. It is the hook's list when the hook is the very next word after that join, or, for a `genitive` job on a join with no items, when only that part's `shared` words (its kind and adjectives) stand between. On a join with items, an adjective between the two leaves the reading as it is now. Then look for the list term with that join among the claim's roles and predicate and, through `hosted`, list members and details, every term under them and under the claim's details (the unit before has already been read and placed there). Update the doc comment.
3. In `readHook` (435-438), when the list's `parts` carry `shared`, add the detail to the last part's `shared` as well as to `sharedDetails`; else `listGloss` stops at *a list whose SHARED words are not all on a part* (`src/realize/lists.ts:236`). The assertion at `src/interpret/read-audit.test.ts:274-276` does not change.
4. `src/realize/lists.ts:275-278` and `src/realize/terms-list.ts:76`: on a landmark list (`style.landmark`), write a SHARED extra-noun hook inside the list's bracket, not after it, and allow its `onLeft` there, as the parser glosses it (`[at | [bl-dog | bl-cat | b-and | [at | bl-house]]]`). Without this, step 2 turns the `el` form's `noSpell` into a `noRule`.
5. `src/realize/terms.ts:286` (`plainWord`): write `...restrictor` before `...degrees`. The restrictor's own degree words come from its frame (`restrictorOnAdjective`, 342). Reword that function's comment (338), which says the adjective's other `/w/` words go before the occasions.
6. `src/interpret/read.ts:989` (`readWReply`): one holder for all the words, its frames and details pushed once after the loop, so `modifier` sees the word before, as in a clause.
7. `src/realize/frames-occasion.ts`, for a `lexReading:restrictor:nextDescriber` frame, which stands in a clause only in such a reply: in `restrictorPieces` (58) return its degree words and leaf as separate pieces, with no bracket (the parser glosses the reply `w-very | w-never`), and write its occasions with `degreeLeaf`, not `occasionWord` (an `/h/` adverb's writer); in `occasionFrame` (105) push it to `slots.early`, since `loneDegree` (`src/realize/details-adverb.ts:42`) writes the adjective's degree word in `before`, ahead of `restrictors`. Line 115 then has no use.
8. Tests. In `src/parse/morph-gloss.test.ts`, the chain's gloss, with and without an adjective on the middle noun, and the `gewem blogozel om blazozon` gloss unchanged. In `src/interpret/read-audit.test.ts`, the hosted list, the relation word's list, and `zal` / `zual godozel om blazozon` as SHARED. In `src/realize/variants-genitive.test.ts`, every genitive form of *State at the refill* comes back as written. In `src/realize/terms-list.test.ts`, the `bal el blohahal` form. In `src/realize/replies.test.ts`, `zodozel guzemel vowurol.` with `wal welazem.`, `welazem wal.`, `werulal wal.` and `werulal wal welazem.`. In `src/realize/frames-occasion.test.ts`, `wal welazem guzemel`, `welazem wal guzemel` and `werulal wal welazem guzemel`.

Leave the solver as it is. It has no row for a kind with a further detail (`universalBody`, `src/interpret/translate-body.ts:79`, returns `noRow` when `instance.details` is not empty), so after step 2 `zual` / `zul` + kind + `om` is left as `noRow` and its questions answer `unknown`. That takes away the wrong *yes* above, and with it two right answers (*yes* to `yel zodozel om blazozon vowurol.` after `zual`, *no* to `yel zogozel om blazozon vowurol.` after `zul gogozel om blazozon vowurol.`). A row for it is work of its own, best after `solver-universal-set-step`, which reshapes that function; record it as a follow-up.

**Files:** `src/parse/gloss-structure.ts`, `src/parse/morph-gloss.test.ts`, `src/interpret/read.ts`, `src/interpret/read-audit.test.ts`, `src/realize/lists.ts`, `src/realize/terms-list.ts`, `src/realize/terms-list.test.ts`, `src/realize/terms.ts`, `src/realize/frames-occasion.ts`, `src/realize/frames-occasion.test.ts`, `src/realize/variants-genitive.test.ts`, `src/realize/replies.test.ts`

**Proof:**

- `npm test -- FILE` for each test file above, and for `src/interpret/read-degree.test.ts`, `src/interpret/read-reply.test.ts`, `src/interpret/solve-replies.test.ts`, `src/interpret/match.test.ts` and `src/interpret/translate.test.ts`, unchanged
- `npm run -s realize -- view` on the texts of *State at the refill*: `trip: ok` on each
- `node scripts/reading.mjs probe FILE`: after `zazozon vowurol el blodozel blogozel bal om blazozon.`, both `yel zazozon vowurol el blodozel om blazozon.` and the same with `blogozel` are `yes`; after `zual godozel om blazozon vowurol.`, `yel zodozel om blalazun vowurol.` is `unknown`; after `zodozel om blazozon om blalazun vowurol.`, `yel zodozel om blalazun vowurol.` stays `unknown`
- `npm run engine-diff -- --diff`: differences only in texts with a hook pair right after another pair (gloss), a hook right after a list's join, or after the kind of a join with no items (reading), or a `/w/` restrictor with another `/w/` word (reading of a reply, realization)
- `npm run round-trip -- --check`

### A test for a stance join's label

- **Kind:** `other`. **Tier:** `review`. **Cloud:** safe. **After:** none. **Areas:** engine. **Effort:** `medium`.

- 2026-12-23 (retro of forms-opaque-codes.md): no test covers the label of a stance join in `src/interpret/labels.ts` (the `stance` case, through `standaloneJoinGloss`): it was looked up by letters with a job, so it always came back empty until phase 2 of the story fixed it. Add a case to `src/interpret/labels.test.ts` that reads a stance join's label from its series job.

**State at the refill:**

- Item 49 holds: the `stance` case of `fromValues` (`src/interpret/labels.ts:86-89`) ends in `standaloneJoinGloss(v["series"])`, and the two stance cases of `src/interpret/labels.test.ts` (*reported*, *likelihood*) return before that line. Run today, `zazozon vowurol thuel.` reads one stance frame, `joinSeries:anythingBut:standalone` with `series` `anythingBut`, and its label is `anything goes`.

**The change.**

1. In `src/interpret/labels.test.ts`, in the `cases` of *one frame of every family that reads from a sentence*, after the `likelihood` line, add `["zazozon vowurol thuel.", "stance", "anything goes", "joinSeries:anythingBut:standalone"],`. A lookup that comes back empty gives `stance`, so the case fails on the old fault. Use `thuel`, not another vowel: its label is also what `verb-and-stance-joins.md#standalone-stance-joins` says it means. The labels of `thal` (*none*), `thel` (*no options*) and `thual` (*everything*) are the noun join's readings, not the page's, and a test should not pin them.

**Files:** `src/interpret/labels.test.ts`

**Proof:**

- `npm test -- src/interpret/labels.test.ts` passes, and fails on the new case when line 89 of `labels.ts` is made to return `undefined`

## Urgent

None.

## Dropped

None.

## Ideas

None.

## Clusters

None.
