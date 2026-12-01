# Grammar newcomer rewrite: explain for people, summarize for agents

**Status:** IN PROGRESS, 2026-11-24. P1 done 2026-11-24 (U1 to U5, A1, S1; commits 0f176a5c to dbe65d02): the newcomer tests and agent summaries are in [grammar-docs.md](../../meta/grammar-docs.md#newcomer), the agent-summary lint and `outline --summaries` are built, and the pilot pages [clause.md](../../grammar/beginner/clause.md), [knowing.md](../../grammar/beginner/knowing.md) and [how-you-feel.md](../../grammar/beginner/how-you-feel.md) are rewritten and are the model the digest names. M1 was dropped, because the user approved the pilot in advance. P2 done 2026-11-30 (B1, B2, B3, C1, S2; briefs commit 7b84947, last commit 9e0d8b9; full verify PASS): phonology.md, word-endings.md, no-subject.md and firm-soft.md are rewritten, the Claritish review is settled and `claritish-newcomer-rewrite.md` is deleted. The full verify failed twice on B1 first: its scoped check passed bare words (`odozel`, `agorol`, `ugorol`) cited in phonology.md before `#word-edges`, which the whole-corpus learning-order check rejects; the orchestrator removed four uses and the stage digest now warns. The commit 5cb1637b that the plan named as `<rev>` no longer exists (history was squashed), so each audit and style unit now takes `<rev>` from its brief: the briefs commit of the phase that rewrote its pages (7b84947 for P2's pages). Left from P2 for the user: the journal editor's *I'm going to* cue asks about a wish or a plan while intention.md lists intention and forecast (data unchanged); could-be.md `#forms` names a later lesson, which claritish-style.md's back-reference rule forbids outside the intro page; oughts-and-motives.md says *your advice* in the lead and *move* in a table row. Gaps from P2's writers are in `TODO.md` under *Grammar gaps*. P3 done 2026-11-30 (B4, B4b, B5, A3, S3; briefs commit ead6e3b, last commit 82448a8; full verify PASS): dependents.md, root-tails.md and pronouns.md are rewritten; A3 found no invented claim on P2's pages and fixed a tense mismatch in no-subject.md (translations are now present throughout) and two contradictions in phonology.md; S3 made 14 wording edits. P2 and P3 ran in one session because the user asked for two phases. P4 done 2026-12-01 (B6, B7, B8, A4, S4; briefs commit bdd261c, last commit c9c4c95; full verify PASS; run by a full-run phase executor): plurality.md, predication.md, left-bound-adjectives.md, label-seams.md and joins.md are rewritten; A4 found every claim B4, B4b and B5 flagged resting on its owner (`thahum` on because-and-iff.md#choosing-a-hinge) and fixed two lines in root-tails.md (the middle vowel now rests on what the page shows; a *differ only here* that overstated a minimal pair); S4 made 22 wording edits on the three P3 pages and changed no summary. P3's briefs commit ead6e3b was squashed away too, so A4 and S4 took c920cd3, the commit before P3's rewrite, as `<rev>`. Decided 2026-12-01 (agent, autonomous): plurality.md drops a prose line restating the `-lnx` table row, which repeated the row and leaned on `-ln`, taught later. Gaps from P4's writers are in `TODO.md` under *Grammar gaps*. P5 done 2026-12-01 (B10, B11, A5, S5; briefs commit 31f7a35, last commit 676093a; full verify PASS on the second run; run by a full-run phase executor): the first full verify failed the round-trip ratchet (`edge:interjection` 0 → 1) on B10's new example `y<Wow>.`, a realizer gap, so the orchestrator shows it inline in spans.md `#y-spans` as the old page did (gap in `TODO.md`); spans.md and fault.md are rewritten; A5 found four overstatements on joins.md and fixed them (the cleft *It isn't Azozon who walks* is now *Azozon isn't one who walks*; `zem` no longer claims *or none* from set-joins.md; the unsupported *a join in `-l` or `-m` with no items covers every member* is dropped; the single-item table intro now covers only the `a`, `e` and `o` rows) and one wording on label-seams.md; S5 made 28 wording edits on the five P4 pages and changed no summary. Left from P5 for the user: plurality.md's `-lnx` table row has no example or prose sentence (fails use-every-form; no earlier page teaches `-ln`); predication.md `#existence` draws a count distinction with no example pair; plurality.md's `#person-role-x` heading and two cheat-sheet rows use bold endings, and label-seams.md's cheat-sheet Use and Cue cells use figurative wording (table rows, left alone). Gaps from P5's writers are in `TODO.md` under *Grammar gaps*. Next: P6. Revised 2026-11-30 (user asked, after judging the pilot prose stilted): [tone](../../meta/doc-style.md#tone) now aims at a tutorial voice (read it aloud, contractions, connectives only where the link isn't obvious, deny only a likely misreading, add something after an example), [say it once](../../meta/doc-style.md#say-it-once) holds inside a section, the [newcomer tests](../../meta/grammar-docs.md#newcomer) are checks and the contrast says what to watch for before the pair, and the stage digest's Tone line carries a stilted and a better sample. The prose of the three pilot pages was redone to it, wording only, and they stay the model. P2's root-tails unit is now B4b, because P3 also had a B5. Held 2026-11-30 (user asked): the user runs this proposal on its own branch while `verbless-sentences.md` and `open-cell-readings.md` finish on theirs, so the pages those two still edit are held out of P2 to P28 and rewritten in a block, H1 to H5, once both are on this branch ([held units](#held-units)). Where a unit had other pages, it keeps its ID and the held page takes a `b` ID (B3b, B8b, B11b, B18b, I3b, I7b, I18b, I36b); B9, B17, I27, I31, X5 and X13 are held whole. `word-reach.md` was in no unit and is now I44, in H5. Decided 2026-11-30 (user): this proposal owns the style gate for those two proposals' grammar edits; they run no style unit unless they create a page. Recut 2026-11-30 (user asked): the plan follows the wave policy of [running with subagents](../../meta/procedures/proposals.md#running-with-subagents), step 9. Each phase is one wave of up to four units in worktrees plus a tail: three rewrite units and the audit of the previous phase's pages, then the style unit for those pages. That makes P2 to P34 where the plan had P2 to P18; unit IDs are unchanged except the audits and style units, which are now named for the phase they run in. Style units run on `fable`. Decided 2026-11-30 (user): every unit that writes teaching prose runs on `fable` too (the rewrite units, C1, T1 to T5); audits and the L tooling units stay on `opus`. Decided 2026-11-24 (user): the pilot is approved in advance. Decided 2026-11-24 (user): an inline overlay cue names the root's citation plus a short why, `(cue: same root as …: …)`, with no emoji scene; table **Cue** cells keep their scenes ([when to state a scene cue](../../meta/grammar-docs.md#when-to-state-a-scene-cue)); every rewrite applies it. Decided 2026-11-24 (user): later phases may be far off, so until L2 nothing (`AGENTS.md`, agent files, the stage checklist) tells an agent to rely on summaries; L2 makes the tooling hand them out. Decided 2026-11-24 (user): digests and unit briefs are tracked in git under `docs/proposals/run-state/grammar-newcomer-rewrite/`, not in the scratchpad, so the run can continue in another environment ([run state](#run-state)). Decided 2026-11-24 (user, all as recommended): the user's hand redo of could-be.md stays as it is; oughts-and-motives.md adds neither `blawan` nor `hual`; once every page has summaries, `outline` prints them by default on a grammar page, with a flag to leave them out. Decided 2026-11-24 (user): the Claritish review list (R1 of `claritish-newcomer-rewrite.md`) folds into this proposal as unit C1, and that proposal is deleted when C1 lands. The scope is tiered: stage pages and the recipe track get the full newcomer rewrite. The orientation pages, terminology and the tool pages get a tone pass plus agent summaries. The cheat sheets get a tone pass of their hand-written prose only. On stage pages, contrasts and near misses go inside the existing H3s, so headings, sittings, URLs and checkpoints stay as they are. Carried over from the Claritish run (decided 2026-11-21 and 2026-11-23): the prose is written for human comprehension first, in the voice of technical documentation per the [tone](../../meta/doc-style.md#tone) guidelines; there is no length cap, because the newcomer tests set the length; agents read each section's rules from a terse `<!-- Agent summary: … -->` comment; the agent-summary lint and the `outline` support were deferred to this proposal. Decided 2026-11-25 (user, all as recommended): summaries become what an agent reads for a section's rules, but not for editing the section, and the prose stays the authority. So L2 moves to a new last phase, together with F1, and gains L3 to L7 (now P33 and P34). Retie rewrites summaries. A lint ties each summary's forms to its section. The published agent files carry the summaries, as one `llms-summaries.txt` plus one file per section, not a zip or a directory. The English helper prompt includes the summaries of the sections it links. The Ageben → English prompt tries them only as a paid ablation variant. No generated summary file is committed. Decided 2026-11-25 (user, both as recommended): L7's spend is approved, both checks at about 20 items each. The summaries stay an eval variant of the Ageben → English prompt unless L7 shows a clear drop in misses; in that case the numbers go back to the user.

**Related:** every stage page under [`docs/grammar/beginner/`](../../grammar/beginner/), [`intermediate/`](../../grammar/intermediate/) and [`advanced/`](../../grammar/advanced/); the recipe track ([english.md](../../grammar/english.md) and the `say-*.md` pages); [purpose.md](../../grammar/purpose.md), [introduction.md](../../grammar/introduction.md), [terminology.md](../../grammar/terminology.md), the tool pages at the top of [`docs/grammar/`](../../grammar/), the [cheat sheets](../../grammar/cheat-sheets/) and the level reviews. Policy: [grammar-docs.md](../../meta/grammar-docs.md), [doc-style.md](../../meta/doc-style.md), [claritish-style.md](../../meta/claritish-style.md) (newcomer tests and agent summaries, the model for this run), [orientation-style.md](../../meta/orientation-style.md), [glosses.md](../../meta/glosses.md). Tooling: [`scripts/outline.ts`](../../../scripts/outline.ts), the build's lint steps, [AGENTS.md](../../../AGENTS.md); for P33 and P34 also [`src/retie/tokens.ts`](../../../src/retie/tokens.ts), [`src/lint/agent-summaries.ts`](../../../src/lint/agent-summaries.ts), [`scripts/lib/llms-txt.ts`](../../../scripts/lib/llms-txt.ts), [`src/english-helper/llm-prompt.ts`](../../../src/english-helper/llm-prompt.ts), [`src/parse/llm-examples.ts`](../../../src/parse/llm-examples.ts), [`scripts/llm-eval.ts`](../../../scripts/llm-eval.ts), [english-helper.md](../../meta/procedures/english-helper.md).

**Depends on:** none. The wave policy the plan follows (`npm run unit-worktree`, `npm run verify -- --changed`) is on main since 8b40a3d. `claritish-newcomer-rewrite.md` is closed (C1, P2).

**Design authority:** *none*. The rewrite adds, drops and respells no form. It adds no reading, rule, exception or default. Every rule the new prose states is already on the page or on the page that owns that subsystem.

## Implementation plan

At the end of each phase, and if the user says to stop partway, the orchestrator [consolidates this proposal](../../meta/procedures/proposals.md#consolidate) before the session ends.

The run uses subagents. Each page reads its own owning sections, which other pages share little of. Fact audits need a fresh context that wrote none of the prose, and so do style reviews.

**Phases.** P1 (done) wrote the policy, the tooling and the pilot. Every later phase is one wave ([running with subagents](../../meta/procedures/proposals.md#running-with-subagents), step 9): up to four units that start at once, each in its own worktree, then one tail unit in the main checkout after the merge. P2 to P31 rewrite the stage pages and the recipe track, three rewrite units to a wave (two where a unit is held). H1 to H5 rewrite the [held units](#held-units), at the latest between P32 and P33. P31 and P32 hold the tier-two pages. P33 and P34 hold the summaries tooling and the final gate. A phase takes about 20 orchestrator turns.

**The pipeline.** A rewrite, its fact audit and its style review depend on each other in that order, and a dependency is a phase cut. So the three steps of one batch of pages run in two phases, and each phase works on two batches at once:

- the wave holds the rewrite units of this phase's pages, and one audit unit for the pages the previous phase rewrote
- the tail is the style unit for those same previous-phase pages, so it reads them after the audit has merged

A batch is three rewrite units and at most six pages, so one audit and one style unit can each cover it ([running with subagents](../../meta/procedures/proposals.md#running-with-subagents), step 1). These per-batch style units stand in for one proposal-wide style gate, which would be far past the unit size. The Claritish run split its gate the same way.

**Why a wave's units share nothing.** Each rewrite unit edits only its own pages, and no page is in two units of a batch. The audit edits only the previous batch's pages. The batches below are cut so that no page is in two neighboring batches: the two halves of say-people-places.md (E3, E4) and of say-reasons.md (E6, E7) sit two batches apart, so one half's audit never runs beside the other half's rewrite. No page that `verbless-sentences.md` or `open-cell-readings.md` still edits outside Practice is in P2 to P32: those are the [held units](#held-units). A rewrite needs no other unit's output, because each page explains its own forms from its owning sections. No unit edits a registry file: the style tail alone edits the prose baseline, and the other units report gaps for the orchestrator to log. Units within a band are packed by page count, so a few run out of reading order (I4 and I5 before I3). That is safe for the same reason.

**What the pipeline costs.** An audit's report on a pattern of invention reaches the digest one phase later than it did when audits ran before the next rewrites: P4's writers start before A4 reports on P3. The orchestrator adds each audit's pattern to the digest at consolidation, and the audit after it checks the pages written in between for the same pattern.

**Standard units.** Most units below are one line. The line names the unit's pages, and the rest comes from these templates:

- **Rewrite unit:** `proposal-worker`, `model: fable`, `effort: high`. Rewrite the named pages per the stage digest. Works in its worktree. **May edit:** the named pages.
- **Audit unit** (**A***n*, in the wave of phase *n*): `proposal-worker` (fresh), `model: opus`, `effort: high`. Run the [audit brief](#audit-brief) on the pages the named units changed. Works in its worktree. **May edit:** those pages.
- **Style unit** (**S***n*, the tail of phase *n*): `style-editor` (fresh), `model: fable`, `effort: high`. Review the `npm run changed-sections -- <rev>` list for the named units' pages (`<rev>` is the briefs commit of the phase that rewrote them, from the Status line) against [doc-style.md](../../meta/doc-style.md) (including [tone](../../meta/doc-style.md#tone)) and [explaining for a newcomer](../../meta/grammar-docs.md#newcomer). Wording only. Works in the main checkout, after the merge. **May edit:** the named pages, the prose baseline.

<a id="run-state"></a>
**Run state.** The run may continue in a different environment, and neither the scratchpad nor `tmp/` travels with the repo. So the files the run carries from unit to unit are tracked in git, in `docs/proposals/run-state/grammar-newcomer-rewrite/`. For this run, that folder replaces the scratchpad that [running with subagents](../../meta/procedures/proposals.md#running-with-subagents), step 2, names for briefs.

- `stage-digest.txt` and `audit-digest.txt`: the two digests, and their only copy. Each phase's consolidation updates them. `stage-digest.txt` goes into every rewrite brief. `audit-digest.txt` goes into every audit brief: it is the stage digest with its Task, Newcomer and Tone lines replaced by audit lines.
- `build-brief.mjs`: `node docs/proposals/run-state/grammar-newcomer-rewrite/build-brief.mjs <ID> "<page> <page>" "<unit note>"` writes `briefs/<ID>.txt` for a rewrite unit from the stage digest. The brief names the unit's worktree, `tmp/worktrees/<ID>` under the main checkout, as an absolute path, with the path rules a wave unit follows. Audit and style briefs are short and written by hand, after the reports they cite (the P1 ones are in the git log under A1 and S1). An audit brief names its worktree the same way.
- `briefs/<unit-id>.txt`: each unit's brief, written before the unit starts. The orchestrator writes the whole wave's briefs and commits them in the main checkout before `npm run unit-worktree -- add`, which refuses a checkout with uncommitted changes. So every worktree holds its brief, and a unit cut off mid-run can be started again elsewhere from the same brief. Each phase's consolidation deletes the briefs of its finished units; the git log keeps them.
- Digests and briefs are `.txt`, so the build's Markdown checks skip them. Nothing links into the folder; name its files by path in backticks. F1 deletes the folder along with this proposal.

### Phases P2 to P31: stage pages and the recipe track

Each line is one phase. A unit with pages is a rewrite unit. Briefs commit of P5: 31f7a35 (the `<rev>` for A6 and S6). History has been squashed before: if a `<rev>` no longer exists, use the commit before the phase's first commit (`git log --oneline -- docs/grammar/beginner/<page>`).

**For A6's brief** (claims the P5 writers flagged; check each against its owner):

- fault.md: new `zazozon vudurul thomam thahul blarl zalazun vezuyol.` translated *It may be that Azozon left because Alazun spoke, and that Alazun was wrong to*, MAY covering the whole claim per clause.md#which-covers-which; the page itself only says MAY hedges the fault. Check the scope against the owner.
- fault.md: the rule *the act goes in the `bl-` word, not the person* is now the page's own (the old prose credited dependents.md#hinges, which does not state it); `thahul blalazun` parses, so "never" is a usage rule only. The sentence that a thing is fine in the `bl-` word (tied to `thahur blerulal`) is kept; no page says whether `thahul` + a thing noun is meaningful.
- fault.md: new `zazozon vudurul thahur blarl zalazun vezuyol.` completes the `-l`/`-m`/`-r` set.
- spans.md #loans: "`~` goes on a word you aren't sure of" (reworded from the `/y/` wording about names).
- spans.md #pos: "a cite as the verb = the action is saying those words" (from the translation and the table's "echo the act as wording"); "a loan word sits where a native word with its letter sits".
- spans.md #asides-th: new `zodozel gerulol vowurol th(zazozon vezuyol).` read as the whole sentence being what Azozon says.
- spans.md Practice E→A 6 answers `th(hugowul)`, while the H3 says a one-word comment takes a plain word; check which is right.

**For S6's brief:** labels already glossed as in P5's S5 brief (word ending, citation, concrete, abstract, published, name; syllable, IPA, opposites, pitch, home note, voiced, content word, root), plus scene and seam (label-seams.md), plus any spans.md and fault.md gloss. Reading order of the two pages: spans.md, then fault.md (check `docs/grammar/.vitepress/lib/reading-order.ts` before naming an order; S5's brief named one wrongly).

**P6.** Wave: **B12** [sakes.md](../../grammar/beginner/sakes.md), [ought-for-a-sake.md](../../grammar/beginner/ought-for-a-sake.md). **B13** [hooks.md](../../grammar/beginner/hooks.md), [extra-noun-hooks.md](../../grammar/beginner/extra-noun-hooks.md). **B14** [restrictors.md](../../grammar/beginner/restrictors.md). **A6** audits B10, B11. Tail: **S6**, style for B10, B11.

**P7.** Wave: **B15** [here-there.md](../../grammar/beginner/here-there.md), [already-still-yet.md](../../grammar/beginner/already-still-yet.md). **B16** [numbers.md](../../grammar/beginner/numbers.md), [digit-strings.md](../../grammar/beginner/digit-strings.md). **A7** audits B12, B13, B14. Tail: **S7**, style for B12, B13, B14.

**P8.** Wave: **B18** [social-ties.md](../../grammar/beginner/social-ties.md). **B19** [roles.md](../../grammar/beginner/roles.md). **B20** [compounds.md](../../grammar/beginner/compounds.md). **A8** audits B15, B16. Tail: **S8**, style for B15, B16.

**P9.** Wave: **B21** [intention.md](../../grammar/beginner/intention.md), [can-and-cant.md](../../grammar/beginner/can-and-cant.md). **B22** [thanks-and-sorry.md](../../grammar/beginner/thanks-and-sorry.md). **I1** [phonotactics.md](../../grammar/intermediate/phonotactics.md), [letter-names.md](../../grammar/intermediate/letter-names.md). **A9** audits B18, B19, B20. Tail: **S9**, style for B18, B19, B20.

**P10.** Wave: **I2** [proper-names.md](../../grammar/intermediate/proper-names.md), [place-name-roots.md](../../grammar/intermediate/place-name-roots.md), [conversation-length.md](../../grammar/intermediate/conversation-length.md). **I4** [more-turn-words.md](../../grammar/intermediate/more-turn-words.md), [speech-manner.md](../../grammar/intermediate/speech-manner.md). **I5** [tone-marks.md](../../grammar/intermediate/tone-marks.md). **A10** audits B21, B22, I1. Tail: **S10**, style for B21, B22, I1.

**P11.** Wave: **I3** [longer-chains.md](../../grammar/intermediate/longer-chains.md), [label-reach.md](../../grammar/intermediate/label-reach.md). **I6** [polar-inventory.md](../../grammar/intermediate/polar-inventory.md), [fill-ask-roles.md](../../grammar/intermediate/fill-ask-roles.md). **I8** [stand-in-vowels.md](../../grammar/intermediate/stand-in-vowels.md). **A11** audits I2, I4, I5. Tail: **S11**, style for I2, I4, I5.

**P12.** Wave: **I7** [more-hinges.md](../../grammar/intermediate/more-hinges.md). **I9** [topic.md](../../grammar/intermediate/topic.md). **I10** [resume-sense.md](../../grammar/intermediate/resume-sense.md). **A12** audits I3, I6, I8. Tail: **S12**, style for I3, I6, I8.

**P13.** Wave: **I11** [tag-pronouns.md](../../grammar/intermediate/tag-pronouns.md). **I12** [collectives.md](../../grammar/intermediate/collectives.md). **I13** [list-structure.md](../../grammar/intermediate/list-structure.md). **A13** audits I7, I9, I10. Tail: **S13**, style for I7, I9, I10.

**P14.** Wave: **I14** [rank-joins.md](../../grammar/intermediate/rank-joins.md), [set-joins.md](../../grammar/intermediate/set-joins.md). **I15** [universals-domains.md](../../grammar/intermediate/universals-domains.md). **I16** [verb-and-stance-joins.md](../../grammar/intermediate/verb-and-stance-joins.md). **A14** audits I11, I12, I13. Tail: **S14**, style for I11, I12, I13.

**P15.** Wave: **I17** [list-verbs.md](../../grammar/intermediate/list-verbs.md), [join-relations.md](../../grammar/intermediate/join-relations.md). **I18** [cause.md](../../grammar/intermediate/cause.md). **I19** [for-a-sake.md](../../grammar/intermediate/for-a-sake.md). **A15** audits I14, I15, I16. Tail: **S15**, style for I14, I15, I16.

**P16.** Wave: **I20** [feelings.md](../../grammar/intermediate/feelings.md). **I21** [permission-consent.md](../../grammar/intermediate/permission-consent.md). **I22** [try.md](../../grammar/intermediate/try.md). **A16** audits I17, I18, I19. Tail: **S16**, style for I17, I18, I19.

**P17.** Wave: **I23** [spans-as-words.md](../../grammar/intermediate/spans-as-words.md), [quote-contents.md](../../grammar/intermediate/quote-contents.md), [scope-islands.md](../../grammar/intermediate/scope-islands.md). **I24** [number-markers.md](../../grammar/intermediate/number-markers.md). **I25** [number-roles.md](../../grammar/intermediate/number-roles.md). **A17** audits I20, I21, I22. Tail: **S17**, style for I20, I21, I22.

**P18.** Wave: **I26** [digitless-exponents.md](../../grammar/intermediate/digitless-exponents.md). **I28** [holder.md](../../grammar/intermediate/holder.md). **A18** audits I23, I24, I25. Tail: **S18**, style for I23, I24, I25.

**P19.** Wave: **I29** [in-clause-hooks.md](../../grammar/intermediate/in-clause-hooks.md), [discourse-hooks.md](../../grammar/intermediate/discourse-hooks.md). **I30** [more-occasions.md](../../grammar/intermediate/more-occasions.md). **A19** audits I26, I28. Tail: **S19**, style for I26, I28.

**P20.** Wave: **I32** [abstract-landmarks.md](../../grammar/intermediate/abstract-landmarks.md), [locative-relations.md](../../grammar/intermediate/locative-relations.md). **I33** [viewpoint.md](../../grammar/intermediate/viewpoint.md). **I34** [role-parts.md](../../grammar/intermediate/role-parts.md). **A20** audits I29, I30. Tail: **S20**, style for I29, I30.

**P21.** Wave: **I35** [compound-families.md](../../grammar/intermediate/compound-families.md). **I36** [of-relations.md](../../grammar/intermediate/of-relations.md). **I37** [measures-and-percent.md](../../grammar/intermediate/measures-and-percent.md). **A21** audits I32, I33, I34. Tail: **S21**, style for I32, I33, I34.

**P22.** Wave: **I38** [comparative-arity.md](../../grammar/intermediate/comparative-arity.md), [vague-amounts.md](../../grammar/intermediate/vague-amounts.md). **I39** [bars.md](../../grammar/intermediate/bars.md). **I40** [residue-and-former.md](../../grammar/intermediate/residue-and-former.md), [contrary-to.md](../../grammar/intermediate/contrary-to.md). **A22** audits I35, I36, I37. Tail: **S22**, style for I35, I36, I37.

**P23.** Wave: **I41** [mirative.md](../../grammar/intermediate/mirative.md), [notional.md](../../grammar/intermediate/notional.md). **I42** [dated-channel.md](../../grammar/intermediate/dated-channel.md). **I43** [want-and-decide.md](../../grammar/intermediate/want-and-decide.md). **A23** audits I38, I39, I40. Tail: **S23**, style for I38, I39, I40.

**P24.** Wave: **X1** [as-of.md](../../grammar/advanced/as-of.md). **X2** [stance-bars.md](../../grammar/advanced/stance-bars.md), [universality.md](../../grammar/advanced/universality.md). **X3** [usually-vs-must.md](../../grammar/advanced/usually-vs-must.md). **A24** audits I41, I42, I43. Tail: **S24**, style for I41, I42, I43.

**P25.** Wave: **X4** [stacked-markers.md](../../grammar/advanced/stacked-markers.md), [initials.md](../../grammar/advanced/initials.md), [open-ranges.md](../../grammar/advanced/open-ranges.md). **X6** [generations.md](../../grammar/advanced/generations.md). **A25** audits X1, X2, X3. Tail: **S25**, style for X1, X2, X3.

**P26.** Wave: **X7** [numeric-derivation.md](../../grammar/advanced/numeric-derivation.md). **X8** [singability.md](../../grammar/advanced/singability.md). **X9** [hook-compounds.md](../../grammar/advanced/hook-compounds.md). **A26** audits X4, X6. Tail: **S26**, style for X4, X6.

**P27.** Wave: **X10** [tail-suffixes.md](../../grammar/advanced/tail-suffixes.md). **X11** [stand-in-roles.md](../../grammar/advanced/stand-in-roles.md), [nested-dependents.md](../../grammar/advanced/nested-dependents.md), [span-nesting.md](../../grammar/advanced/span-nesting.md). **X12** [join-limits.md](../../grammar/advanced/join-limits.md), [named-phrases.md](../../grammar/advanced/named-phrases.md). **A27** audits X7, X8, X9. Tail: **S27**, style for X7, X8, X9.

**P28.** Wave: **E1** [english.md](../../grammar/english.md). **E3** [say-people-places.md](../../grammar/say-people-places.md), first half. **A28** audits X10, X11, X12. Tail: **S28**, style for X10, X11, X12. Ends with the recall gate.

**P29.** Wave: **E2** [say-amounts.md](../../grammar/say-amounts.md). **E5** [say-questions.md](../../grammar/say-questions.md). **E6** [say-reasons.md](../../grammar/say-reasons.md), first half. **A29** audits E1, E3. Tail: **S29**, style for E1, E3. Ends with the recall gate.

**P30.** Wave: **E4** [say-people-places.md](../../grammar/say-people-places.md), second half. **E8** [say-tense.md](../../grammar/say-tense.md). **A30** audits E2, E5, E6. Tail: **S30**, style for E2, E5, E6. Ends with the recall gate.

**P31.** Wave: **E7** [say-reasons.md](../../grammar/say-reasons.md), second half. **T1**, **T2** (below). **A31** audits E4, E8. Tail: **S31**, style for E4, E8. Ends with the recall gate.

**Recipe units** (E1 to E8) follow the stage digest with three changes. Read the [recipe track](../../meta/grammar-docs.md#recipe-track) policy and not the stage-page sections. The axis is an English job, so a contrast shows two English sentences that call for different recipes. Examples may use any construction the recipe names, because recipe pages are outside stage order. E3 and E4 split say-people-places.md by its H2s into two halves of about equal size, and E6 and E7 split say-reasons.md the same way; each brief names its H2s. On a recipe page the summary lint counts every H3 outside Practice and See also as a teaching heading, and every H2 with no H3 under it, so each of those gets a summary. Every phase that merges a rewrite or an audit of a recipe page ends with the [recall gate](../../meta/procedures/english-helper.md#regression-net), `npm run english-helper-recall -- --check`, and its result goes on the Status line.

<a id="held-units"></a>
### Phases H1 to H5: held units

`verbless-sentences.md` and `open-cell-readings.md` run on other branches while this proposal runs on its own (held 2026-11-30, Status). The units below rewrite pages where one of those two still adds or changes teaching prose, so they wait. A rewrite done first would edit the same sections on two branches, and a section the other proposal added afterwards would arrive with no contrast, no near miss and no agent summary.

**When the block runs.** H1 to H5 run in order, as one block, at the first phase boundary after both proposals are finished and merged into this branch, and at the latest between P32 and P33, because L1 turns the summary lint on for every stage page. If either proposal is still unfinished when P32 ends, the orchestrator stops and reports. Before H1, the orchestrator rebuilds every held unit's brief, so each writer reads the page as the two proposals left it.

**The pipeline across the block.** Each H phase is an ordinary phase. Call the phase before the block P*k*. H1's wave carries the audit unit that P*k*+1 lists and H1's tail carries P*k*+1's style unit, both for P*k*'s pages. P*k*+1 then carries **AH6**, which audits H5's units, and its tail is **SH6**, style for H5's units. Between P32 and P33 that means H1 has no audit and its tail is S33 (style for T3), and P33's wave is L3, L5, L6 and AH6.

**H1.** Wave: **B3b** [speech-moves.md](../../grammar/beginner/speech-moves.md). **B8b** [clause-sequence.md](../../grammar/beginner/clause-sequence.md). **B9** [questions.md](../../grammar/beginner/questions.md), [fill-ask-jobs.md](../../grammar/beginner/fill-ask-jobs.md). The audit P*k*+1 lists. Tail: the style unit P*k*+1 lists.

**H2.** Wave: **B11b** [causation.md](../../grammar/beginner/causation.md). **B17** [comparatives.md](../../grammar/beginner/comparatives.md). **B18b** [relations.md](../../grammar/beginner/relations.md). **AH2** audits B3b, B8b, B9. Tail: **SH2**, style for B3b, B8b, B9.

**H3.** Wave: **I3b** [very-and-slightly.md](../../grammar/intermediate/very-and-slightly.md). **I7b** [sentence-linkers.md](../../grammar/intermediate/sentence-linkers.md). **I18b** [because-and-iff.md](../../grammar/intermediate/because-and-iff.md). **AH3** audits B11b, B17, B18b. Tail: **SH3**, style for B11b, B17, B18b.

**H4.** Wave: **I27** [evidentiality.md](../../grammar/intermediate/evidentiality.md). The longest stage page: if the writer stops at its turn cap, a fresh rewrite unit finishes it in the same worktree from the report's **left:** steps, before the merge. **I31** [ranges.md](../../grammar/intermediate/ranges.md). **I36b** [exactly-like.md](../../grammar/intermediate/exactly-like.md), [same-role-words.md](../../grammar/intermediate/same-role-words.md). **AH4** audits I3b, I7b, I18b. Tail: **SH4**, style for I3b, I7b, I18b.

**H5.** Wave: **X5** [special-values.md](../../grammar/advanced/special-values.md). **X13** [hooked-joins.md](../../grammar/advanced/hooked-joins.md). **I44** [word-reach.md](../../grammar/intermediate/word-reach.md). **AH5** audits I27, I31, I36b. Tail: **SH5**, style for I27, I31, I36b, and the leftover sections below.

**Why each is held.** Named by the other proposal's unit:

- B3b: open-cell U2 may teach `yul` + a citation there, and C1a tops up its Practice.
- B8b: open-cell U7 respells the *if and only if* root on it. It is held because P4 is close; the later U7 pages are under the gate below.
- B9: open-cell U2 and C1a on `questions.md`; verbless F2b-3 and C1 on `fill-ask-jobs.md`.
- B11b: open-cell U6b, U7 and C1b; verbless F2b-3.
- B17, B18b, I36b (`exactly-like.md`): open-cell U3b. I36b (`same-role-words.md`): open-cell U6b.
- I3b, I7b: verbless L2. I3b also verbless C2.
- I18b: open-cell U6a (a new section), U6b, U7, C1c.
- I27: verbless L2, open-cell U7. I31: open-cell U5, C1c. X5: open-cell U1, C2. X13: open-cell U4, C2.
- I44: `word-reach.md` was in no unit. Verbless L2 checks it, so it sits here.

**Not held.** `predication.md` (B7), `polar-inventory.md` (I6) and the level reviews (T5) are edited by the other two only inside `### Practice`, which a rewrite leaves alone, so the two branches merge section by section.

<a id="respelling-gate"></a>
**The respelling gate.** Open-cell U7 also respells the root on `collectives.md` (I12, P13), `usually-vs-must.md` (X3, P24), `numeric-derivation.md` (X7, P26), `say-people-places.md` (E3, E4), `say-reasons.md` (E6, E7) and five cheat sheets (T5). The retie runs on the other branch, so it would miss any example or agent summary this run adds with the old spelling. Before the wave of a phase that holds one of those units, the orchestrator checks that U7 is on this branch. If it is not, that unit joins the block: the orchestrator adds it to an H phase with fewer than three rewrite units, or as H6, and notes it on the Status line.

<a id="style-ownership"></a>
**Style for the other two proposals' edits.** This proposal owns it (decided 2026-11-30, Status): neither proposal runs a style unit unless it creates a page. A page rewritten after their edits arrive needs nothing more, because a rewrite changes every teaching section and the page's S unit reviews all of them. That covers the held units and every page rewritten after the merge. What is left is a section one of the two changed on a page whose S unit had already run. Before H5's tail, the orchestrator lists those from the diff of the two merges (`npm run changed-sections -- <the commit before the first merge>`, less the pages rewritten since) and adds them to SH5's brief.

### Phases P31 and P32: tier-two pages

T1 and T2 ride in P31's wave. **P32.** Wave: **T3**, **T4**, **T5**, and **A32**, which audits E7. Tail: **S32**, style for E7, T1 and T2. Ends with the recall gate. The tier-two units take the tone guidelines only, so they get a style unit and no audit. T3's style unit is the tail of P33, and T4's and T5's is the tail of P34. No two of these units share a page.

**T1 Orientation.** `proposal-worker`, `model: fable`, `effort: high`. Apply the tone guidelines and [orientation-style.md](../../meta/orientation-style.md) to [purpose.md](../../grammar/purpose.md) and [introduction.md](../../grammar/introduction.md). Add agent summaries per U1's placement. Wording only, and no section is added or dropped.
**May edit:** those two pages.

**T2 Terminology.** `proposal-worker`, `model: fable`, `effort: medium`. As T1 for [terminology.md](../../grammar/terminology.md), with doc-style.md in place of orientation-style.md. English names stay as they are.
**May edit:** that page.

**T3 Tool pages.** `proposal-worker`, `model: fable`, `effort: medium`. As T2 for [index.md](../../grammar/index.md), [wizard.md](../../grammar/wizard.md), [inspect.md](../../grammar/inspect.md), [lexicon.md](../../grammar/lexicon.md), [pegs.md](../../grammar/pegs.md) and [pitch-practice.md](../../grammar/pitch-practice.md). Interface steps follow [interface instructions](../../meta/doc-style.md#interface-instructions).
**May edit:** those pages.

**T4 Tool pages, long.** `proposal-worker`, `model: fable`, `effort: medium`. As T3 for [finger-code.md](../../grammar/finger-code.md) and [flashcards.md](../../grammar/flashcards.md).
**May edit:** those pages.

**T5 Cheat sheets and level reviews.** `proposal-worker`, `model: fable`, `effort: medium`. Apply the tone pass to the hand-written prose of every page under [`cheat-sheets/`](../../grammar/cheat-sheets/) and to the leads of the three level reviews. Text between `<!-- generated -->` markers stays as it is. These pages get no agent summaries. List the prose lines with a script that skips generated blocks and tables, and read only those.
**May edit:** those pages.

### Phases P33 and P34: summaries for agents, final gate

By P33 every stage page, recipe page and Claritish lesson has summaries, the held units included (H1 to H5 end before P33). Until now nothing has told an agent to rely on them (decided 2026-11-24, on the Status line). These two phases make the tooling hand them out, and keep them in step once agents trust them. Every L unit is tooling, so no stage digest applies: the orchestrator writes each brief by hand from the unit's paragraph.

**P33.** First **L1** (below). Wave: **L3**, **L5**, **L6**. Tail: **S33**, style for T3. When the held block runs right before P33, the wave adds AH6 and the tail is SH6, because H1 carried S33 ([held units](#held-units)). Ends with the recall gate, because L6 edits `src/english-helper/`. The three units share no file: L3 edits `src/retie/`, L5 the published agent files and the summary lint, L6 the prompt code.

**P34.** Wave: **L2**, **L4**, **L7**. Tail: **S34**, style for T4 and T5. Then the orchestrator applies L4's two reported lines and the `AGENTS.md` and agent-file lines L2 reported, runs the recall gate, and runs **F1**. The cut between the two phases follows the dependencies: L7 measures L6, L4 and L5 both edit `src/lint/agent-summaries.ts`, and L2 and L5 both edit the *Agent summaries* section of grammar-docs.md. Inside P34 the three units share no file once L4 reports its two doc lines instead of editing them. The `AGENTS.md` lines go in last, after L3 and L4 have landed, so no agent is told to rely on summaries that retie cannot fix and the build cannot check.

**L1 Lint on.** *Orchestrator*, at the start of P33, before the baseline and the worktrees. Turn on the agent-summary lint's coverage check for every stage page, recipe page and Claritish lesson (add `"stage"`, `"recipe"` and `"lesson"` to `COVERAGE_REQUIRED` in `src/lint/agent-summaries.ts`), so that a new page cannot ship without summaries. If a page fails, it missed a summary: send it back to the unit that wrote it (or a fresh rewrite unit). Never add a page to an exemption list. In [grammar-docs.md](../../meta/grammar-docs.md), make the stage-checklist line about summaries unconditional, and cut the sentence in *Agent summaries* that says not every page has them.
**May edit:** the lint's page-kind setting, `docs/meta/grammar-docs.md` (those two sentences).

**L2 Summaries for agents.** `proposal-worker`, `model: opus`, `effort: medium`.

- `outline` prints each heading's summary by default on a grammar page, with a flag to leave them out (decided 2026-11-24, Status).
- Add a way to dump the summaries of several pages in one call: a directory, a band, or a list of pages, in reading order (`docs/grammar/.vitepress/lib/reading-order.ts`), each heading with its `page.md#id`. An agent can then read the rules of a whole subsystem without its prose. Also add `--through PAGE`: every stage page's summaries in reading order, up to and including PAGE. A checkpoint writer or a brief then gets what has been taught by that point without reading later pages. The dump is how summaries are handed out. No generated summary file is committed, because it would be a second copy to go stale (decided 2026-11-25).
- Tests for all three. The [agent summaries](../../meta/grammar-docs.md#agent-summaries) section says how to get them, and what a summary is not for:
  - editing a section: read the prose being changed, and update its summary in the same edit
  - design authority: when a summary and its prose disagree, the prose wins, and a parser change is checked against the prose
  - a question the summary does not settle: open the prose
- In [interpreter.md](../../meta/interpreter.md#classification-table), the step that classifies a construction from its owning grammar section reads that section's summary first. In [read-ageben.md](../../meta/procedures/read-ageben.md), *Finding a form from an English cue* adds searching the summary dump.
- Report these lines as exact old and new text:
  - The `AGENTS.md` line. The orchestrator adds it to *Large output* in Tooling notes: *On a grammar page, `outline` prints each teaching heading's agent summary (spell the command as L2 built it); read those before the prose, and open the prose only when a summary does not settle the question. To edit a section, read its prose; the prose is the authority.*
  - The same step in the *list headings first* rule of each agent file that restates it (`proposal-worker`, `style-editor`, `checkpoint-writer`, `phase-executor`).
  - For `checkpoint-writer`: read `--through` its last page to learn what has been taught.
  - For `style-editor`: a section's summary is the meaning a wording edit keeps, so after the edit the summary is still true of the prose.

**May edit:** `scripts/outline.ts` and its test, any new script and its test, `scripts/page-readers.ts` (`WHOLE_SITE`, when a new script names a grammar path), `package.json` (a script entry), `docs/meta/grammar-docs.md` (the *Agent summaries* section), `docs/meta/doc-style.md` (the command table in *What the build checks*), `docs/meta/interpreter.md` (that classification step), `docs/meta/procedures/read-ageben.md` (that section). The orchestrator edits `AGENTS.md` and `.claude/agents/`.

**L3 Retie summaries.** `proposal-worker`, `model: opus`, `effort: medium`. The Markdown tokenizer in `src/retie/tokens.ts` copies every HTML comment unchanged, so `retie-docs` never respells a form inside an agent summary. The summary lint parse-checks those forms, so after a retie the build fails on each one and it is fixed by hand. Make retie treat the body of an `<!-- Agent summary: … -->` comment as prose: its code spans and names are retied with the same checks and review items as the page's prose. Every other comment stays untouched. Tests: a summary's form is respelled, and the same form in a plain comment is not. [retie.md](../../meta/procedures/retie.md) says that summaries are retied.
**May edit:** `src/retie/` (the files the change needs and their tests), `scripts/retie-docs.ts`, `docs/meta/procedures/retie.md`.

**L4 Summary forms in their section.** `proposal-worker`, `model: opus`, `effort: medium`. Once agents read summaries instead of prose, a summary that has fallen out of step with its section is an error nobody sees. Add a check to the agent-summary lint: each backticked span in a summary also appears in its section's body. The body runs from the heading to the next heading of the same or higher level, so a subheading's body counts. The span may appear in a code span, a table cell or an example line.
- Measure first. Run the check on every page and report the misses, grouped by kind, with a few examples of each. The orchestrator decides which kinds the rule allows; this is tooling, so it is an agent decision. It then continues the same worker in its worktree with that decision.
- Each miss that remains is a summary to rewrite to match its section, never a section to change.
- Report two lines as exact old and new text, and edit neither file, because L2 edits both in the same wave: the *Keep it in step* bullet in [grammar-docs.md](../../meta/grammar-docs.md#agent-summaries), which names the check, and the line in [what the build checks](../../meta/doc-style.md#what-the-build-checks) that lists it. The orchestrator applies them after the merge.

**May edit:** `src/lint/agent-summaries.ts` and its test, `scripts/lint-agent-summaries.ts`, summary lines (only those) on pages under `docs/grammar/`.

**L5 Summaries in the published agent files.** `proposal-worker`, `model: opus`, `effort: medium`. `cleanPageMarkdown` in `scripts/lib/llms-txt.ts` removes every HTML comment, so `llms-full.txt`, the section files and the per-page `.md` copies carry no summaries.
- Keep each summary in the per-page copy as a `> Rules: …` line under its heading, with links made absolute as in the prose. The full file and the section files reuse those copies.
- Add `llms-summaries.txt`: every page that has summaries, in reading order, with each heading, its summary and its section URL. Also add `llms/<section>-summaries.txt` for each section that has summaries. Do not add a zip or a directory: agents that read the web through a fetch tool cannot open an archive, and a static site has no directory listing (decided 2026-11-25).
- `llms.txt` lists the summaries file before the per-page lists, as each section's rules, with a note to open the page for examples and explanation.
- Summaries are now published, so the summary lint rejects a link to an editor-only page (`docs/meta/`, `docs/proposals/`) inside one. None has such a link today.
- Update `llmsDevPath` for the new paths, the tests in `scripts/lib/llms-txt.test.ts`, and, if it lists files by name, `scripts/publish-docs-extras.mjs`. The *Agent summaries* section says the published agent files carry them.

**May edit:** `scripts/lib/llms-txt.ts` and its test, `scripts/publish-docs-extras.mjs`, `src/lint/agent-summaries.ts` and its test, `docs/meta/grammar-docs.md` (that sentence).

**L6 Summaries in the English helper prompt.** `proposal-worker`, `model: opus`, `effort: high`. The [oracle ablations](../../meta/procedures/english-helper.md#oracle-ablations) found two kinds of failure. Drafts miss closed forms that the prompt never spells, and they put a construction's words in the wrong order. Summaries state each section's forms, defaults and placement.
- Add an `anchor → summary` map to the prompt context. It is a field on `PromptContext` in `src/parse/llm-prompt.ts`, filled in `loadPromptContext` (`src/parse/llm-examples.ts`, whose cache already rebuilds on `docs/grammar` changes). `docs/grammar/.vitepress/lib/llm-context.data.ts` carries it to the Inspect page's Copy Helper Prompt. The grep for this plan found that the agent bundle (`scripts/lib/agent-bundle.ts`) builds no helper prompt, so it needs no change.
- `buildHelperPrompt` adds the summaries of the sections the analysis links (`promptLinks`), in link order, with a cap on their total size. Set the cap from the recall report, not by guessing.
- Measure for free: run `npm run english-helper-recall` before and after. *Reference word in the prompt* should rise, and `-- --check` passes. Write the baseline with `-- --write-baseline` when the numbers improve. Pin the new section with a test in `src/english-helper/llm-prompt.test.ts`. [english-helper.md](../../meta/procedures/english-helper.md) says the prompt holds the summaries.

**May edit:** `src/english-helper/llm-prompt.ts` and its test, `src/parse/llm-prompt.ts` (the type), `src/parse/llm-examples.ts`, `docs/grammar/.vitepress/lib/llm-context.data.ts`, `docs/grammar/.vitepress/components/EnglishHelper.vue` (only if it passes context fields one by one), the recall baseline, `docs/meta/procedures/english-helper.md`.

**L7 Paid checks.** `proposal-worker`, `model: opus`, `effort: medium`. The spend is approved for both checks at about 20 items each (decided 2026-11-25, Status). Start small, reuse stored results, and report the cost of each run. A worktree gets only `tmp/cache/` and the top-level `tmp/state/*.json`, so before launching L7 the orchestrator copies the stored eval results (`tmp/state/llm-eval/` and the English helper eval results) into L7's worktree, and copies the new results back after the merge.
- **English helper:** run `npm run english-helper-eval -- --only …` on the 20 items of the 2026-11-13 ablation, then `--compare` with the stored plain and oracle results. Add the column to that table in english-helper.md, with what it shows.
- **Ageben → English:** add `--variant summaries` to `scripts/llm-eval.ts`. Each construction in the input that has no reader note also gets the summary of its teaching section (`constructionAnchors`). The variant keeps its own results. Run it on about 20 items that missed in a stored run in `tmp/state/llm-eval/` (`--only`), or, if no stored run exists, run the plain prompt and the variant on the same 20 items. The variant stays off by default (decided 2026-11-25, Status). Report the miss rates and how much the summaries would add to `tools/ageben.mjs`. The orchestrator puts both results on the Status line. If the variant clearly cuts misses, the orchestrator takes the numbers to the user before switching anything on.

**May edit:** `scripts/llm-eval.ts`, `src/parse/llm-prompt.ts` (the variant's option only), `docs/meta/procedures/english-helper.md` (the ablation table and its notes).

**F1 Final gate.** *Orchestrator.* A full `npm run verify` against an empty baseline. Then delete this proposal and `docs/proposals/run-state/grammar-newcomer-rewrite/`, and commit.

### Digests
<a id="audit-brief"></a>

The stage digest and the audit digest are files in the [run-state](#run-state) folder: `stage-digest.txt` and `audit-digest.txt`.

### Gates and commits

Each phase runs in this order ([commits](../../meta/procedures/proposals.md#commits)):

1. `npm run verify -- --baseline`, then write and commit the wave's briefs, then `npm run unit-worktree -- add <ID>…` and launch the whole wave in one message.
2. Each unit checks itself with `npm run verify -- --changed --allow-generate` in its worktree, and never runs the full `verify`. As each reports, the orchestrator commits it in its worktree, staging only its **May edit** files. The message is `grammar-newcomer-rewrite <ID>: … [skip-cd]`, with the co-author line. An audit that changed nothing makes no commit.
3. After the last report: `npm run unit-worktree -- merge <ID>…`, then `npm run cheat-sheet-blocks -- --write` committed alone if it changes anything, then the orchestrator's own edits (gaps logged to `TODO.md`, L4's lines in P34).
4. The tail style unit, in the main checkout, committed if it changed something.
5. One full `npm run verify -- --allow-generate`. A failure goes to the unit whose pages the error names. Phases that touch a recipe page or `src/english-helper/` then run the recall gate.
6. `npm run unit-worktree -- remove <ID>…`, then the commit of the consolidated proposal and digests.

That comes to about six commits in each phase, and about 230 still to come. `AGENTS.md` changes once, at the end of P34, and F1 checks that no **Owns** line has gone stale (none should, since no heading moves).

## Open decisions

None.

## Background

### Problem

The grammar pages are terse. A reader who already knows the language can follow them. A newcomer, though, meets distinctions that are stated once and never shown, near misses that are denied but not explained, and long lists with no shape to learn them by. The same pages serve agents, which need the rules quickly and cheaply, so the prose has stayed compressed for both readers. The Claritish track tried another approach: explanation written for people, with a terse comment for agents under each heading. The user judged it a success.

### Goals

- Every stage page and recipe page explains its forms well enough that a newcomer can use them after one read. Contrasts are shown, near misses explained, and defaults and omissions stated.
- Every user-facing page reads like technical documentation, per the [tone](../../meta/doc-style.md#tone) guidelines.
- Agents get each teaching section's rules from one comment under its heading, through `outline --summaries`, without reading the explanation. A lint keeps summaries present and well formed, and checks their forms against the section's own forms. Retie respells them.
- The tools that hand out the grammar carry the summaries: the multi-page dump, the published agent files and the English helper prompt.
- The Claritish review is settled and its proposal closed.

### Non-goals

- New forms, readings, rules or defaults. Where explaining needs a point no page states, it is left out and logged.
- New headings, peeled sittings, changed ids or URLs, sidebar or unit changes. Pages grow, but `units.md` cuts units by file size, so any recut stays with that proposal.
- New checkpoints, or rewritten ones. A Practice item changes only when the new prose makes it wrong.
- Generated cheat-sheet tables, data files, interface strings under `src/` (the journal editor, the wizard), and meta notes beyond the policy and tooling above.
- The Claritish lessons, beyond C1.
