# Scope traits: the badge rollout

**Status:** READY, 2026-12-08, planned by the run queue. *Decided by agent:* 2026-12-08, no badge under `evidentiality.md#carry-forward`, named in `BADGE_SKIP` with its reason; every other row and form anchor gets one (Open decisions 1; high, not flagged).

**Epic:** `scope-traits.md` (the badges part, story `scope-traits-badges.md`: the plain-words badge under every heading that teaches a scope-taking word, as a fenced automated rewrite; the trial's wording notes from the epic's Status line; the check that reports a badge missing or stale; the rule in `docs/meta/grammar-docs.md` that badge blocks are generated).

**Related:** [grammar-tables.md § Tools](../../meta/grammar-tables.md), [grammar-docs.md § Agent summaries](../../meta/grammar-docs.md#agent-summaries), [clause § which covers which](../../grammar/beginner/clause.md#which-covers-which), [evidentiality § carry forward](../../grammar/intermediate/evidentiality.md#carry-forward), `src/grammar/trait-badge.ts`, `scripts/grammar-rows.ts`.

**Depends on:** nothing unlanded (`ending-grades-principle` and `vowel-series-principle` are done).

## Implementation plan

One phase: three units in their own worktrees ([step 9](../../meta/procedures/conducting.md#running-with-subagents)), then the merge, the steps in [after the merge](#after-the-merge), and the style tail. At the end of the phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends.

### Fixed for every unit

- **The design** is `scope-traits.md#badges`. The badge renders from the rows (`src/grammar/`), never from hand text; a page never edits a badge region by hand.
- **Which headings** (surveyed 2026-12-08 over `GRAMMAR_FILES`, `src/grammar/index.ts`:80). A heading carries a badge when it is the `anchor` of a family row (`FamilyRow.anchor`, `src/grammar/types.ts`:865; 21 rows), of a member row (`MemberRow.anchor`, :850; 14 rows), or of a form (`forms[].anchor`, :887; 69 forms, 68 non-empty, `lexReading:unknown` is empty). That is 28 row anchors and 21 more form anchors, 49 headings on 35 pages, all stage pages, all resolving through `headingLines` (`src/grammar/render.ts`). One heading is left out: `evidentiality.md#carry-forward`, which the members `force.greeting`, `intention.aim` and `attitude.speaker-attitude` cite for their carry, not as the section that teaches the word ([Open decisions](#open-decisions) 1). So 48 badges.
- **What a heading's badge says.** Each word at a heading has traits: a family row its own; a member row its effective traits (`effectiveTraits`, `src/grammar/traits.ts`); a form those of the member it ties to (a member's `member` overlay kind, `MemberRow.member`, :844, such as every `evidential:*` form → `channel`; or a member's `keys`, :845), else its family's. A form whose `reach` (`FrameReach`, `src/parse/scope.ts`:47) is not `clause` takes reach `operand` for `adjective`, `noun` and `list`, `word` for `word`, `span` for `nested`, and order `none` (the epic's restatement 2, `scope-traits.md#restatements`; agreement rule 2 of `src/grammar/traits.test.ts`:47–60). A heading with several words shows only the traits they all share, key by key; a heading where they share none gets no badge, and the render names it ([Open decisions](#open-decisions) 2). Headings whose words differ today: `universality.md#mood-on-one-adjective` (stance, channel, residue, notional `/w/` forms), `rank-joins.md#invert-u-stacks` (binder, polarity), `verb-and-stance-joins.md#standalone-stance-joins` (stance, polarity) and `sakes.md#word-shape` (sake and its feeling member). `already-still-yet.md#stage-of-change`, `causation.md#if`, `causation.md#only-if` and `spans.md#writing` hold several words with the same traits.
- **The labels** (the trial's style review, on the epic's Status line). Layer *act* reads as the glossary defines it (`clause.md` line 361: *makes the sentence a statement, a question or another act*), layer *ground* as *backs or frames the claim* (line 363), so it fits the holder and NOTIONAL as well as a channel. Carry *frame* defines at `evidentiality.md#carry-forward` (lines 580–707, Intermediate, before every page with a frame-carry row: evidentiality, holder, notional), no longer `word-reach.md#past-the-period`, so it links on those pages. Owner *view* stays off the badge. The glossary's owner line is brought in line with the rows (D1 item 2).
- **The interface the units share.** `pageBadges(files)` keeps its signature and returns `Map<page, Badge[]>` (`Badge` is `{ anchor, lines }`); the hand list `BADGE_HEADINGS` gives way to `badgeHeadings(files)`, derived as above, and an exported `BADGE_SKIP: readonly { anchor: string; why: string }[]` holding the one left-out heading. R1 reads only `pageBadges`, `placeBadges`, `stripBadges`, `BADGE_START` and `BADGE_END`.

### Phases

- **Phase 1, the rollout.** Units: G1, R1, D1. Tail: S1.
  - Ownership: G1 holds the badge code, its test, `scripts/page-readers.ts` and the 35 badge pages (written only by the render tool); R1 holds `scripts/grammar-rows.ts`, `scripts/lib/changed-scope.ts` and their tests; D1 holds `docs/meta/grammar-docs.md`, `docs/meta/grammar-tables.md` and `docs/grammar/beginner/clause.md`, which carries no badge. No file is on two lists.
  - None needs another's output: R1 reads the badge API fixed above, which exists today; D1 documents this plan's rules, not G1's code. S1 runs after the merge and reads the rendered badges.

No unit edits `say-*.md`, `english.md` or `src/english-helper/`, so no recall check runs (paused). No unit touches the engine, `src/realize/`, `src/interpret/` or `src/grammar/joins/`, and no unit adds an Ageben example, so no `engine-diff` or round-trip check runs.

### Units

Every brief's **Reserved** list holds the files the other units of the wave may edit, and the conductor's files: `AGENTS.md`, `scripts/lib/test-doc-reads.json`, every `*.generated.ts`, and every generated block (`<!-- grammar-rows … -->`, `<!-- generated: … -->`, `<!-- read-by … -->`), except the badge regions G1's render writes.

**G1 The badge on every scope-taking heading** (phase 1). One unit by need: the derivation, its test and the page rewrite it renders depend on each other.
Agent `worker`, `model: opus`, effort `high`. Procedure: `docs/meta/grammar-tables.md` (*Tools*, *Changing a family with rows*); `docs/meta/code-layout.md` (*Limits*); [fence automated rewrites](../../meta/procedures/conducting.md#fence-automated-rewrites).
(1) In `src/grammar/trait-badge.ts`, replace the trial list `BADGE_HEADINGS` (lines 24–29) with `badgeHeadings(files)` and `BADGE_SKIP`, per [fixed for every unit](#fixed-for-every-unit): every family, member and form anchor but the skipped one; each word's traits (member override, the form's member by `member` or `keys`, the form's reach and order); the traits shared by all words at a heading; no badge where none is shared. `pageBadges` keeps its signature and renders from it. Fix the labels in `LABELS` (lines 41–90): act and ground from the glossary's words (lines 66 and 68), carry *frame*'s definition `evidentiality.md#carry-forward` (line 77). Update the header comment. In `src/grammar/trait-badge.test.ts`, update the three trial expectations (lines 14–34) to the new labels, and add tests: the heading count (48) and that `evidentiality.md#carry-forward` is skipped; a form-only heading (`knowing.md#may`); a channel form heading taking the channel's traits (`knowing.md#live-vs-memory`); a `/w/` form heading taking reach operand and order none (`restrictors.md#on-the-following-adjective-w`); a mixed heading showing only the shared traits (`universality.md#mood-on-one-adjective`); the frame value linked on `holder.md`. Run `npm test -- src/grammar/trait-badge.test.ts`.
(2) Run `npm run grammar-rows -- --render --write` (every page) and stop before anything else so the conductor can commit item (1) alone first: report the count of pages written, and check with `git diff --stat` that only badge regions changed, on the 35 pages of the **May edit** line. Then `npm run -s lint:forward-links` (`--from PAGE#ID --to PAGE#ID` for one link) and `npm run -s lint:prose`; a finding goes in the report, never a hand edit to a badge. Update the `src/grammar/trait-badge.ts` comment in `scripts/page-readers.ts` (lines 113–115): the badge headings come from the rows, and `BADGE_SKIP` names one anchor. Run `npm run verify -- --changed`.
**May edit:** `src/grammar/trait-badge.ts`, `src/grammar/trait-badge.test.ts`, `scripts/page-readers.ts`, `docs/grammar/beginner/joins.md`, `docs/grammar/beginner/knowing.md`, `docs/grammar/beginner/already-still-yet.md`, `docs/grammar/beginner/causation.md`, `docs/grammar/beginner/speech-moves.md`, `docs/grammar/beginner/spans.md`, `docs/grammar/beginner/sakes.md`, `docs/grammar/beginner/restrictors.md`, `docs/grammar/beginner/intention.md`, `docs/grammar/beginner/can-and-cant.md`, `docs/grammar/beginner/how-you-feel.md`, `docs/grammar/beginner/dependents.md`, `docs/grammar/beginner/questions.md`, `docs/grammar/beginner/word-endings.md`, `docs/grammar/intermediate/holder.md`, `docs/grammar/intermediate/permission-consent.md`, `docs/grammar/intermediate/residue-and-former.md`, `docs/grammar/intermediate/notional.md`, `docs/grammar/intermediate/contrary-to.md`, `docs/grammar/intermediate/mirative.md`, `docs/grammar/intermediate/bars.md`, `docs/grammar/intermediate/feelings.md`, `docs/grammar/intermediate/evidentiality.md`, `docs/grammar/intermediate/more-turn-words.md`, `docs/grammar/intermediate/because-and-iff.md`, `docs/grammar/intermediate/want-and-decide.md`, `docs/grammar/intermediate/try.md`, `docs/grammar/intermediate/universals-domains.md`, `docs/grammar/intermediate/rank-joins.md`, `docs/grammar/intermediate/tone-marks.md`, `docs/grammar/intermediate/cause.md`, `docs/grammar/intermediate/verb-and-stance-joins.md`, `docs/grammar/intermediate/number-roles.md`, `docs/grammar/intermediate/for-a-sake.md`, `docs/grammar/advanced/universality.md`.

**R1 The render check names a missing badge** (phase 1).
Agent `worker`, `model: opus`, effort `medium`. Procedure: `docs/meta/grammar-tables.md` (*Tools*); `docs/meta/code-layout.md` (*Limits*).
(1) In `scripts/grammar-rows.ts` `runRender` (lines 287–343), tell a missing badge from a stale one: a badge `pageBadges` gives whose heading's section holds no badge region is missing; a region that differs, or one under a heading with no badge, is stale. Without `--write`, print one line per page and kind, `  PAGE: N trait badge(s) missing` and the existing `  PAGE: grammar-rows blocks or trait badges are stale`, and end the summary line with the missing count (`, 0 missing` when up to date). The lost-badge message (lines 331–333) names `BADGE_SKIP` and the rows' anchors in `src/grammar/` in place of `BADGE_HEADINGS`. Add tests in `scripts/grammar-rows.test.ts` beside lines 18–38, on a page text in memory: a missing badge and a stale one each give their own line.
(2) In `scripts/lib/changed-scope.ts`, `ROWS_STALE_KEY` (line 231) still matches *grammar-rows blocks are stale*, which `runRender` no longer prints: make it match the stale line and the missing line, so `regeneratedRowBlockKeys` (248–261) explains both, and add a case to `scripts/lib/changed-scope.test.ts`. Run `npm test -- scripts/grammar-rows.test.ts scripts/lib/changed-scope.test.ts` and `npm run verify -- --changed`.
**May edit:** `scripts/grammar-rows.ts`, `scripts/grammar-rows.test.ts`, `scripts/lib/changed-scope.ts`, `scripts/lib/changed-scope.test.ts`.

**D1 The notes and the glossary's owner line** (phase 1).
Agent `worker`, `model: opus`, effort `medium`. Procedure: `docs/meta/doc-style.md` (wording); `docs/meta/grammar-docs.md` (*Agent summaries*, *Read-by blocks*).
(1) In `docs/meta/grammar-docs.md`, add a short section **Trait badges** (`<a id="trait-badges"></a>`) after § *Agent summaries* (257–280): the line under each heading that teaches a scope-taking word is generated from the rows by `npm run grammar-rows -- --render --write`, sits after the agent summary and the row block, is never edited by hand, and a page fix goes into the rows or the labels in `src/grammar/trait-badge.ts`; the build fails on a badge missing or stale. In `docs/meta/grammar-tables.md` § *Tools*, update the tool row (line 240) and the badge paragraph (line 251) from the trial to the rollout, per [fixed for every unit](#fixed-for-every-unit): which headings, the skipped one, a form's traits, the shared traits at a heading, the missing count, and carry *frame*'s definition.
(2) In `docs/grammar/beginner/clause.md` § *Which covers which*, the owner line (368) makes *the words in the table's third row* speaker-owned, but of that row (336) only the word that gives your own feeling is, by its rows: the contrary word follows a whose-view word (`contrary-to.md` line 201, *A plan or a channel after `uom` is yours, unless a holder word names someone else's*), and the surprise and whose-good words are owner *view* on their family rows (mirative, sake). Bring line 368 in line: speaker is the speech-act word and a word that gives only your own feeling; and if row 336's *Stays yours* then reads as ownership, say that it stays outside what a question asks. Settled by owner ([Open decisions](#open-decisions) 4). Read 330–370 only. Run `npm run verify -- --changed`.
**May edit:** `docs/meta/grammar-docs.md`, `docs/meta/grammar-tables.md`, `docs/grammar/beginner/clause.md`.

**S1 Style review of the badges and the glossary line** (phase 1, tail).
Agent `style-editor`, `model: fable`, effort `high`. Procedure: `docs/meta/doc-style.md` (*Tone*, *What the build checks*).
(1) Review the badge lines as a learner reads them under their headings, from the `npm run changed-sections -- <rev>` list (`<rev>` the commit before the phase's first): plain words, no jargon the page has not taught, the same words for the same value everywhere, and the edited owner line in `clause.md` § *Which covers which*. Fix badge wording only in the labels of `src/grammar/trait-badge.ts` and the expected text in `src/grammar/trait-badge.test.ts`, then rerun `npm run grammar-rows -- --render --write` and `npm test -- src/grammar/trait-badge.test.ts`; report the label change and the rewrite separately so the conductor fences the rewrite.
(2) Hand-fix prose, outside the badge regions, only where a section's lead now reads wrong beside its badge (a sentence that contradicts or repeats it word for word). A badge that contradicts its section's teaching is a row matter: report it with the heading, never edit it.
**May edit:** `src/grammar/trait-badge.ts`, `src/grammar/trait-badge.test.ts`, `docs/grammar/beginner/clause.md`, and the 35 pages on G1's **May edit** line.

### After the merge

Each item that writes is a fenced commit of its own ([fence automated rewrites](../../meta/procedures/conducting.md#fence-automated-rewrites)).

1. Merge G1, R1, D1. G1 is two commits: its code, then its render (`npm run grammar-rows -- --render --write`).
2. `npm run grammar-rows -- --render --write`, expected to write nothing; then `npm run grammar-rows -- --render`, which must print `up to date` and `0 missing`.
3. `npm run page-readers -- --write` if the build or `page-readers` reports the trait-badge entry stale; `npm run test-doc-reads -- --write` for each new or edited test file that reads a doc.
4. `npm run grammar-rows -- --check` and `npm run -s lint:forward-links` (nothing new).
5. The tail S1, its label commit and its fenced rewrite.
6. One full `npm run verify` against the phase's baseline: the final check, standing for `npm test` and a clean `npm run build`.

### Rule digest (pasted into every brief)

> - The design is the epic's badge (`scope-traits.md#badges`); which headings carry one, what a badge says and the labels are fixed in the plan's opening list. Never change a row's traits, anchor or forms: a badge that reads wrong under its heading is reported, not fixed in the rows.
> - Never edit inside a generated block (`<!-- grammar-rows … -->`, `<!-- generated: … -->`, `<!-- read-by … -->`, `<!-- trait-badge … -->`) by hand. Badge regions come only from `npm run grammar-rows -- --render --write`.
> - Show only the current language. Stage pages never link forward (`npm run -s lint:forward-links`, `--from PAGE#ID --to PAGE#ID` for one link). Never put a trait value in a code span: the build parses code spans as Ageben.
> - Read slices: `npm run -s outline -- <file>` first, then the line ranges your item names.
> - Scripted edits and probes go in a file under `tmp/scratch/`, never inline.
> - Check with `npm run verify -- --changed` and `npm test -- FILE` for a test you wrote or changed; never the full verify, `npm run build` or `npm test`. Read only new error lines from `tmp/logs/verify-last.log`. A stale generated block on a page you did not edit is expected; report it.
> - Stop and report, without working around, when: a premise here no longer holds (a count, a line, a name); later units would need a different design or order; skipping would leave later units on a broken state; or enough is skipped that the goals can't be met.
> - At about 25 tool calls, check what is left. If it is small, finish the item, even past 25 calls. If a significant amount is left, stop at a clean point, leave the tree green, and report: done, left (as steps), files touched.
> - Stop at the first clean point past 40 tool calls whatever is left, and report **left**.
> - Do not commit. Report in these fields, about 150 words: **done** (one line), **files touched** (count), **edited beyond the brief**, **badges** (G1: headings badged, skipped, with no shared trait), **expected errors** (each with what clears it), **verify** line, **skips** with reasons, **left**, **inefficient**.
>
> *Reserved:* the files on the other units' **May edit** lines, `AGENTS.md`, `scripts/lib/test-doc-reads.json`, every `*.generated.ts` and every generated block but the badge regions G1's render writes.

### Checks

- **At the start of the phase:** `npm run verify -- --baseline`, then `npm run unit-worktree -- add G1 R1 D1`.
- **Each unit:** its scoped check, `npm run verify -- --changed`, before its commit, and the tests its items name.
- **After the merge:** the steps in [after the merge](#after-the-merge).
- **The story's Definition of Done:**
  - Every scope-taking heading has its badge, and `npm run grammar-rows -- --render` reports it up to date with 0 missing.
  - `npm run -s lint:forward-links` reports nothing new.
  - The full `npm run verify` passes against the baseline.

### Commits

The conductor commits each unit in its own worktree after its scoped check, then merges it with `unit-worktree merge`. About nine: G1's code, G1's render (fenced), R1, D1, the read-by or test-doc-reads record if any, S1's labels, S1's rewrite (fenced), S1's prose fixes, and the landing (the consolidation and the epic's Status line, *plan `scope-traits-badges.md` landed <date>*). Messages start `scope-traits-badges G1:` and so on (`scope-traits-badges phase 1:` for the landing), then the co-author line.

## Open decisions

1. **The heading left out.**
   - `evidentiality.md#carry-forward` (*Carrying a channel forward*) is the anchor of three members of three families (`force.greeting`, `intention.aim`, `attitude.speaker-attitude`), cited for how they carry, while each word is taught elsewhere. Their traits share only order *text*, so a badge there would describe none of them and would sit under the channel's carry.
   - **Recommendation:** no badge there, named in `BADGE_SKIP` with its reason; every other row and form anchor gets one. A later change that adds a heading to `BADGE_SKIP` names its reason the same way.
   - Class: review later (it sets what the new check counts as missing; the stricter class, since the class is unclear).
   - **Decided (agent, high):** the recommendation.
2. **A heading with several words, and a form's own reach.**
   - Four headings hold words with different traits ([fixed for every unit](#fixed-for-every-unit)), and `/w/` and `/ɡ/` forms sit under families whose reach is `clause`, so the family's reach would be wrong under their headings.
   - **Recommendation:** a form takes its own reach (`operand` for adjective, noun and list, `span` for nested) and order `none`, as the epic's restatement 2 reads; a heading shows the traits all its words share, and none where they share nothing.
   - Class: autonomous (following the grammar; code shape).
3. **The trial's labels.**
   - The trial's style review left layer *act* and *ground* and carry *frame*'s link for this story.
   - **Recommendation:** act and ground in the glossary's own words, so ground fits the holder and NOTIONAL; *frame* defined at `evidentiality.md#carry-forward`, which teaches it before every page with a frame-carry row. S1 settles the final wording.
   - Class: autonomous (writing).
4. **The glossary's owner line.**
   - **Settled by owner:** `contrary-to.md` line 201, *A plan or a channel after `uom` is yours, unless a holder word names someone else's*. `clause.md` line 368 names the whole third table row speaker-owned; only the word that gives your own feeling is.
   - Class: autonomous (stated by an owner).
5. **The stance family's badge under a page title.**
   - The stance family's anchor is `knowing.md#knowing`, the page's H1, so its badge sits under the title.
   - **Recommendation:** keep it there; a row's anchor is not this story's to move.
   - Class: autonomous.
