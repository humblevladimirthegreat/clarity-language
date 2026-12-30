# Handoff: the noun a hook describes, from the parse

**Status:** IN PROGRESS, 2026-12-30, phase 1 done (the map and the design; no code yet).
**Landable cut:** none (nothing is built yet).

**Files:** `src/parse/hook-jobs.ts`, `src/parse/types.ts`, `src/parse/scope.ts`, `src/parse/gloss-structure.ts`, `src/interpret/read-units.ts`, `src/interpret/reply-clause.ts`, `src/interpret/translate.ts`, `src/realize/terms-list.ts`, `src/realize/lists.ts`, `src/grammar/relations/core.ts`, `src/grammar/joins/structure.ts`, `docs/grammar/beginner/social-ties.md`, `docs/meta/glosses.md`, `docs/backlog/agent-decisions.tsv`, and the tests beside them

## Work map

- D1 (every idea is built or dropped): C1, C2. The one idea holds: all three sentences of its table still differ (probed 2026-12-30). `solver-unread-sentences-2026-12-28` settled the `om` after a rank's `/ɡ/` scale and on one item, and none of the three.
- D2 (the hook unit says what the hook describes; the reader, the gloss and the realizer read it; `sharedHookJoin` is gone): C1; the realizer in C2.
- D3 (each of the three sentences is a test: reading, gloss, and `zazozon vayebel dogozel om blahelan.` follows from the third): C1 the reading and the gloss, C2 what follows.
- D4 (decision 2 on `social-ties.md#genitive`, in its own commit with its ledger line): C3.
- D5 (`engine-diff -- --diff` changes only the sentences named): C3.
- D6 (`round-trip -- --check`): C2, again in C3.
- D7 (`npm run build`): C3.
- D8 (`npm test`): C3.
- D9 (`verify -- --changed`): C3.

- C1 (D1, D2, D3): landable. The parse's record, the reader, the gloss, a reply's rebuilt clause, their tests.
- C2 (D2, D3, D6): landable. What the realizer and the solver make of the new readings.
- C3 (D4, D5, D6, D7, D8, D9): landable. Decision 2 on its page with its row, the meta pages, the final checks, the landing.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D2, D3), about 50k by `outline --cluster`: `src/parse/hook-jobs.ts` (whole, 291 lines), `src/parse/types.ts:512-535`, `src/parse/scope.ts:527-582`, `src/parse/gloss-structure.ts:44-150`, `:160-243`, `:280-375`, `src/interpret/read-units.ts:378-410`, `:463-566`, `:642-659`, `src/interpret/reply-clause.ts:504-546`. Tests: `src/parse/morph-gloss.test.ts` (its table of genitive glosses is at 262-337), `src/interpret/read.test.ts`, `src/interpret/read-reply.test.ts` (whose replies, 183-197), a new `src/parse/hook-jobs.test.ts` for the record. The design is under **Facts**.
2. C2 (D1, D2, D3, D6): `src/realize/terms-list.ts:28-95`, `src/realize/lists.ts:185-215`, `src/realize/variants-genitive.test.ts` (its list at 30-40 takes the three sentences), `src/interpret/translate.ts` (`ranked`, and lines 1072 and 1252-1256) only where a sentence of D3 does not follow, `src/interpret/solve-taught-sentences.test.ts`.
3. C3 (D4, D5, D6, D7, D8, D9): `src/grammar/relations/core.ts:355-475`, `src/grammar/joins/structure.ts:268` and `:278` (the notes on a SHARED hook), `docs/grammar/beginner/social-ties.md:89` on (`#genitive`), `docs/meta/glosses.md` (*Phrase brackets*, only if a bracket rule there changes), the ledger, the landing.

## Open files

None.

## Facts

**What is there now**

- The parser sets `onLeft` on a genitive and on an extra-noun hook right after a `/b/` word (`assignHookJobs`). `onLeft` stays: `src/lint/word-order.ts`, `enforce-structure.ts` (`listHookNotLast`) and the reader's `values.onLeft` use it.
- `sharedHookJoin(before: Unit, job): LexWord | undefined` (`scope.ts:536`) has two callers besides itself: `read-units.ts` (`leftDetails`, `sharedHookList`) and `gloss-structure.ts` (`sharedHostNode`). `hostedListJoin(hosted: Hosted | undefined): LexWord | undefined` (`scope.ts:568`) is the join that closes a hosted list, and stays.
- A verb list's shared units (`VpCoord.parts[].sharedUnits`) get jobs, but `vpTerm` (`read-terms.ts:1050`) reads them with the outer clause, so `clause.units.indexOf(unit)` is -1 there: that is why the third sentence's `om` falls to the claim. An island and a verb item's units are read with their own list as the clause, and work.
- `sharedAfter` (`verb-items.ts`) puts a genitive pair in the shared units, but an extra-noun or in-clause hook after them stays a clause unit whose unit before is the `vp`.
- `engine-diff`'s `parse` kind records glosses, so a new field of the tree does not show there.
- `readParts` needs a reader for every field of a unit: a new field of the hook unit goes in the two tables of `read-units.ts` (`readHook`, whose `named` table all its jobs share, and `countedRange`).

**The design of the record** (settled, not built)

- On the hook unit in `types.ts`: `describes?: { kind: "noun" | "list"; at: number }`, `at` the word position of the noun's head or of the list's join word; absent when the pair is the clause's. It is a position and not a word, as `HUnit.closes` is, so the tree stays a tree: `wordsInTree`, `wordsUnder`, `accountTokens` and `edit` find words by shape and would meet a word twice.
- `assignHookJobs` sets it, right after `job` and `onLeft`, from the unit before the hook. By job:
  - `genitive`: the last list whose own phrase ends the unit, else the noun. In a noun phrase whose last part has a join: a list that the last shared word hosts (`hostedListJoin`, deepest first: look at the last `/ɡ/` word on the landmark before the landmark itself); else the landmark of a hooked join with nothing shared after it (`zexual blohahal om blazozon`); else the part's own join, whatever stands after it (a `/ɡ/` or `/h/` scale with or without a `bl-` word, a factor, a tag). With no join: a list that the item's last adjective hosts (never one inside an `adjCoord`), else the item's head. An `/h/` unit or a predicate: its hosted list, else `hosted.bound`. A `vp`: its last shared unit. An island: its last unit. A writing span: its word. An adjective list, or a predicate that hosts nothing: absent, and the pair stays the claim's as now.
  - `extraNoun`, never with `fromTo`: the last word of the unit before (past `/w/` words) is a list's join: that list, `onLeft` or not. Else, with `onLeft`, that last word, a noun.
  - `clause`: only when that last word is the join of a noun phrase in a role, never of a landmark list or a hosted one (`zodozel zogozel zal ul zebezel vowurol.` is SHARED today).
  - `discourse`, `resume`, `span`, `zone`, `stray`: absent.
  - At the front of a clause after a topic word: the topic word. The reader does not find it in the clause and leaves the pair on the claim, as now. `docs/backlog/follow-ups.md` (`solver-wrong-answers-follow-ups-2026-12-28`, phase 4) holds that case, and it is not this story's.
- **The reader** looks the word up in the clause by its position (`wordsUnder(clause.units)` of `tree-words.ts`), then `ctx.lists` for a list or `ctx.terms` for a noun. A list whose term is `kind: "thing"` (`zuan godozel om blazozon`) takes the pair in `details` when `onLeft`; a `kind: "list"` term in `sharedDetails` with `role: "distribute"`, and in its last part's `shared` when any part has one. No term with details: the claim, as now (a number landmark, which `details-place.ts` relies on).
- **A reply's rebuilt clause** (`reply-clause.ts`, the `closers` lines 523-545) moves word positions while it reads and may have swapped the noun, so the record is worked out again over the rebuilt clause with the same function and put back in `finally`. Export the function that marks one unit list, or one clause, from `hook-jobs.ts`.
- **The gloss** finds the bracket by the record: `Cursor` keeps a map from a word's position to the node of the phrase that word heads (`npPackage`, `subjectAndPredicate`'s subject, each item and the whole of `hostedSlot`, a verb's hosted `/b/`, `fences` with its tag, a hooked join's landmark, a written span). The pair goes into that node: at the end of its kids when it is an unlabelled group, else in a new group round it. Change the tree in place, so the other nodes keep their identity. A host inside a labelled group (`SCOPE`) wraps the labelled group. With no record and `onLeft`: the last node, as now. Then `sharedHookJoin`, `sharedHostNode`, `endsInLandmark`, `chain` and `kinds` go.
- An extra-noun hook SHARED after a `/z/` or `/d/` list keeps its bracket outside the list (`[z-dog | z-cat | z-and] | [at | bl-house]`), since it has no `onLeft`; no page says otherwise.

**What to compare with.** `tmp/scratch/hh2.txt` holds 49 sentences, `bash tmp/scratch/hh-show.sh tmp/scratch/hh2.txt` prints each with its gloss and each hook's place in the reading, and `tmp/scratch/hh2.before` is that print before any change. When `tmp/` is gone, these are the ones that change, with what they give now:

| Sentence | Now | Then |
|----------|-----|------|
| `zodozel zogozel zol hagamum om blahelan vowurol.` (`zaol` and `hral` too) | the claim's | the list's |
| `zazozon zalazun zoel gelazem hradol om blahelan.` | the claim's | the list's |
| `zazozon vowurol vayebel val dodozel dogozel dal om blahelan.` | the claim's | the list's |
| `zazozon vowurol vayebel val dodozel om blahelan.` | the claim's | the dog's |
| `zodozel zogozel zol hagamum blazozon om blahelan vowurol.` | Azozon's | the list's, as the gloss has it |
| `zexual blohahal godozel om blazozon vowurol.` | the claim's | the list's |
| `zodozel zogozel zal zwal om blahelan vowurol.` | the claim's | the list's |
| `zodozel zwal om blahelan vowurol.` | the claim's | the dog's |
| `zazozon vowurol hewem blalazun gelazem om blahelan.` | the claim's | Alazun's, as the gloss has it |
| `zazozon vowurol hewem blalazun gegunum blazozon om blahelan.` | Azozon's | Alazun's, as the gloss has it |
| `zazozon vowurol vayebel val dodozel gewem blogozel el blohahal.` | the gloss puts the pair in the verb list's bracket | in the cat's |
| `zexual blohahal om blazozon vowurol.` | the gloss puts the pair in the list's bracket | in the house's, where the reader has it |

- The `zwal` and `hewem` rows are no hook after a list or a verb list's object, which D5 allows. They have the same cause, and `social-ties.md#genitive` settles them (*the nearest noun before it, after that noun's `/ɡ/` words*). When one shows in the diff, say so in the report.
- The solver today: `zodozel zogozel zol hagamum om blahelan vowurol.` and `zazozon zalazun zoel gelazem hradol om blahelan.` leave `unused shared:scale` and `shared:equative`; no Done item asks for more.
- **The page of decision 2.** `social-ties.md` is a beginner page: an `/h/` scale (`sentence.sharedAfterJoin.hUnitRule`) and a factor are taught later, and a link to `list-structure.md` is a forward link, which the lint refuses. `zodozel zogozel zol garolem om blahelan.` (*Ahelan's dog is heavier than Ahelan's cat*) passes `parse.mjs --at social-ties.md#genitive`. So the sentence says that after a list's join word `om` belongs to every item, past any word there that the whole list shares, with that example; the `/h/` and factor sentences go in the row's `accept`. Row: `hookJob.genitive` (`src/grammar/relations/core.ts:365`), its `cite`, `agentText` and `accept`.

## Decisions settled

- The general change, not one kind of word at a time (the story's decision 1).
- `om` after a list's join word is every item's, whatever the letter of the words between (the story's decision 2, medium): C3 states it, with its ledger line.
- The record is a word position, as `closes` is (autonomous, Code shape): the reason is under **Facts**.
- `om` right after the landmark of a hooked join is the landmark's (autonomous, Stated by an owner): the landmark is the nearest noun (`social-ties.md#genitive`), and the reader has it so today.
