# agent-ideas-refill-2026-12-19 S: the stories

23 idea files read in `docs/backlog/ideas/agent-created/`; the stale check is `R1.md` to `R3.md` and `R5.md` to `R7.md` (no `R4.md`: a code comment in `src/grammar/intention/ability.ts` cites an older `R4.md`, which the meta-docs lint would then read as this one) beside this file. Three ideas were split by case between stories, since their cases fall in different subsystems and files; each story quotes the cases it took verbatim, with the idea's opening. Ranked best first.

## Written

### decisions-fork-point-and-merge

- `baseline-variants-at-fork.md`
- `failures-inherited-from-main.md`
- `test-doc-reads-at-merge.md`
- `driver-owner-hands-own-clusters.md`

### rulings-time-on-stance-words

- `signed-offset-on-other-words.md` (its speaker-attitude row is fixed by `92cca7b2e`; the other six words hold)
- `page-rulings-2026-12-18.md`, case 1
- `engine-readings-awaiting-rulings.md`, item 3

### recall-write-gate-decision

- `recall-baseline-write-gate.md`

### solver-taught-rows

- `solver-rows-taught-readings.md` (its own-role speech-act verb already gives the act term; only a probe is left)

### parent-lock-wait-count

- `parent-lock-waits.md`

### rulings-knowing-channels

- `page-rulings-2026-12-18.md`, cases 3 and 4
- `knowing-rows-rulings.md`

### rulings-placement-and-cites

- `hosted-h-relations-usual-place.md`
- `page-rulings-2026-12-18.md`, cases 5 and 6

### rulings-bare-acts-and-questions

- `act-words-with-no-body.md`
- `engine-readings-awaiting-rulings.md`, item 5

### rulings-replies-ability-restrictors

- `engine-readings-awaiting-rulings.md`, items 1, 2 and 6

### rulings-zone-stance-words

- `zone-channel-hosted-words.md`
- `engine-readings-awaiting-rulings.md`, item 4

### decisions-agent-context

- `lookup-chain-detection.md`
- `worker-context-cap.md`

### design-search-spend-measure

- `design-search-spend-estimate.md`

## Stale

None. One case of a written idea is stale and went to no story: `page-rulings-2026-12-18.md` case 2 (*whether a `y` pointer may name its own turn*) used the wrong word. `dwoyer` glosses `d-←role-move.same`, not a turn pointer; the page's *this very turn* is `dwuyor`, stated at `role-parts.md#content-of-the-event` (line 365, since 2026-12-02 or earlier: "`dwuyer` is the latest turn, `dwuyar` the one before it, `dwuyor` this very turn, and `dwuyur` whatever was said."), and it reads as its own turn (`R2.md`).

## Root cause

None. The shared causes the stale check found are each settled inside one story: a time in a stance word's `/b/` (`rulings-time-on-stance-words`), a page's place against a row's `preferSlot` (`rulings-placement-and-cites`), the zone frame holding only its stance word (`rulings-zone-stance-words`), and what `main` fails at the fork point (`decisions-fork-point-and-merge`).

## Left

- `solver-readings-to-rule.md`, `member-claims-beyond-own-term.md`, `sentence-terms-for-denied-and-joined-clauses.md`, `self-answer-as-the-speaker.md`, `unsaid-part-terms.md`: each still holds (`R3.md`, `R7.md`) and edits `src/interpret/translate.ts`, which `solver-taught-rows` (ranked above them, as solver rows for readings the pages teach) edits; two stories never edit one file. The next refill takes them, and the 12-story cap is full.
- `helper-summaries-effect.md`: named by the open story `recall-baseline.md`, so step 1 dropped it.
