# Grammar gaps, verbless replies and the depiction relation

**Status:** IN PROGRESS, 2026-12-01; phases 1 to 4 done; phase 5 is next. Merged on 2026-12-01 from four ideas: `grammar-gaps.md` (this file), `verbless-sentences.md`, `depiction-relation.md` and `open-cell-readings.md`. The last had nothing left (its leftovers are `reading-realizer.md` U16b and U17b). The three others are deleted, and their content is in this file. **User decisions** (all 2026-12-01). *From grammar-gaps:* (D2) realizer items go to `reading-realizer.md`. (D3) default items go to `unsure-defaults.md`. (D4) forward references are triaged as in the [rule digest](#rule-digest). (D5) the agent-settle rule. (D6) the audit ran before planning ([Audit findings](#audit-findings)). (D7) this proposal owns the rewrite's two open decisions (the one-noun reply and `gebem gahum`). (D8) only a ruling that adds a reading or allows a new form gets a checkpoint item. (D9) this work closes before `grammar-newcomer-rewrite.md` continues, and the rewrite logs no new gaps meanwhile; this supersedes D1. (D10) every audit recommendation is accepted, except the 14 under [Rulings U1 to U14](#decisions-for-the-user). (D11) those 14 are accepted as the research pass revised them: U1 1 (with 3 as its reason), U2 1, U3 1, U4 1, U5 2, U6 1, U7 1 (just before comparatives.md), U8 1′, U9 2 + 3, U10 1, U11 1, U12 2, U13 2, U14 2, plus the pass's three new findings. *From verbless-sentences:* a reply with nothing before it gets no **Fix it** item on `fill-ask-jobs.md`. A lone `vul.` after a sentence carries that sentence in with a denial. The verbless-list branch of `fragment()` in [`translate-helpers.ts`](../../../src/interpret/translate-helpers.ts) stays. A lone `vul.` after a verbless claim denies the claim's predicate alone (V1). *At this merge, under "accept all recommendations":* depiction Q1, a dedicated root; Q2, an of-relation. The verbless redesign's seven *Decided by agent* entries (2026-11-30 to 2026-12-01: taught standalone verbless bodies are not short replies; a sentence-final `/ɡ/` after a closed list is the predicate; a lone clause join keeps its standalone reading; a reply tied to a blank is `reading.blankAnswer`; a lone `/w/` reply whose host is a `/th/` word brings that word in; a hinge or hook whose stand-in clause is the whole body is a short reply (`shortReplyNoSentence`); a reply to an asked `/w/` restrictor is that word alone) are accepted as they landed. *Later on 2026-12-01:* depiction Q3, *what a work is about* gets a separate relation, written up as the idea `subject-matter-relation.md`; depiction covers only what a work shows. **Decided by agent:** 2026-12-01, `sequenceSeries` also rejects `xuen`, `xaon` and `xoen` between clauses, beside the ruled `xon` / `xuan`: unassigned-reserved.md lists the five as one open entry, the ruling's reason (a parse with no meaning teaches one) holds for each, and the entry stays open (high, not flagged; code in `60798331`); 2026-12-01, every plain `/ɡ/` right after a lone `zar` or `bar` attaches to it, as after `dar`, since the parser treats the three alike and a `dar`-only rule would be arbitrary (medium, not flagged; `7bdc93e2`). **Phase 1** (2026-12-01): 1a to 1d landed (`33609298`, `60798331`, `2e076c24`, `0a060a23`, `6db7feb1`, `bd2fbf03`). Settled by the orchestrator, autonomous, and folded into 2a, 2b and 2d: the closed `… gal` classifier (medium), citation ties only on `/z/`, `/d/` and number blanks (high), `rebuiltGradable` following citation answers (medium); the `xen` row, in no phase-1 unit, goes to 2d. **Phase 2** (2026-12-01): 2a to 2d landed (`1b5b5c07`, `d2d7afec`, `512ded19`, `a3c825e5`, `2239ada2`, `87abfcd5`, `28a17b4b`, `554d6422`, `673d6454`, `610db1aa`). V3 was skipped and is now a blocking open decision. The orchestrator settled these as autonomous: `--at` on a lone word counts only what the lint counts, instead of rehoming bare citations, since rehoming fails the lint's taught-at-home check (medium); in a stem role compound, only the last root takes its verb sense (medium); `predicateAfterVerb` is anchored at the heading id `#property-is-adj`, because `#classification-property` is not a heading (high). **Phase 3** (2026-12-01): 3a to 3d landed (`5f3927e2`, `d5dd19de`, `8651b3da`, `d3866d18`, `e185b629`, `eb142a60`, `79e2ae25`), with no decide commits. Its first executor was cut off before the gate; the resumed run's full verify failed on 3a's reader change in three tests, fixed as 3a-fix (`2a43a968`, `2d774db4`, `7225e38d`). Settled by the orchestrator, autonomous: R4b-3's clash partner is `zul gugalal vuzuvem.`, since a bare `zul gugalal.` after bc7 is now a short reply that carries bc7's hinge predicate (medium). **Phase 4** (2026-12-01): 4a to 4d landed (`0b6980fc`, `3f702101`, `4d492657`, `61f1350c`, `38b5046e`, `d7aa97f0`, `ac6ed83e`), plus one decide commit (`7bdc93e2`). Settled by the orchestrator, autonomous: a leading `/h/` with a `gul` kind predicate parses (`hual zazozon godozel gul.`), following the grammar (medium); list-structure.md Pick one 2's wrong option is the valid shared-hook sentence `zahelan degodel dededel dal om bahelar vozedal.`, not *not a sentence*, because the Pick one lint needs both options to parse (medium). 4b: phonotactics.md states `ru` with no form, since `grugel` is taught later; proper-names.md Practice 2 became `zebahel galazun.`; `zrebu'ul` left phonotactics.md, and number-markers.md#letter-codes already covers it. The orchestrator added the grammar sentences the 4d rows named (want-and-decide.md#endings-changeability, tone-marks.md#showing-your-tone). Not applied, since `?` is never required: `?zar` in the stacked questions of say-questions.md and review-intermediate.md. **Gaps found in phase 1 (D9, for the user):** a solver question that uses a pronoun (`? zodozer …`) is always `unknown`, since each reading has its own pronoun id; a question that asks a whole-list denial is `unknown` even when the log holds the same sentence; a range blank (`aor`) takes a citation reply that the reader does not rebuild. *Phase 2:* the solver has no row for a sake frame (`noRow lexReading:sake`); say-reasons.md:170 and :178 still fail round-trip on a clause term; the round-trip ratchet already stood above its stored values for about 25 keys before phase 2 (such as `unit:linker`, `slot:newMember`, `lexReading:standIn`), and nobody has accepted or lowered them; after phase 4, about 30 keys stand above (such as `claim` 116 → 144, `slot:newMember` 130 → 180, `unit:linker` 43 → 72). **Style base rev:** `97441608`.

**Related:** the grammar pages each unit names, [unassigned-reserved.md](../../meta/unassigned-reserved.md), [design-decisions.md](../../meta/design-decisions.md), [interpreter.md](../../meta/interpreter.md), [solver.md](../../meta/solver.md), [realizer.md](../../meta/realizer.md), [read-ageben.md](../../meta/procedures/read-ageben.md), [lexicon.md](../../meta/procedures/lexicon.md), [drill-generation.md](../../meta/procedures/drill-generation.md), [restructure-sittings.md](../../meta/procedures/restructure-sittings.md), [`data/lexicon-published.csv`](../../../data/lexicon-published.csv), [`data/lexicon-overlays.csv`](../../../data/lexicon-overlays.csv), `src/parse/`, `src/interpret/`, `src/realize/`. Earlier run state: `docs/proposals/run-state/verbless-sentences-redesign/`, `docs/proposals/run-state/verbless-sentences/`, `docs/proposals/run-state/open-cell-readings/`.

**Depends on:** none. **Order:** runs before `grammar-newcomer-rewrite.md` resumes (D9). `reading-realizer.md` and `unsure-defaults.md` hold the items moved out under D2 and D3; neither has to land first.

**Design authority:** exactly the forms and readings still listed under [What changes](#what-changes) (the rows phases 1 to 4 landed are on their grammar pages): the rejections, the forms newly read as sentences or accepted, the readings table, one new of-relation with three new roots, and very-and-slightly.md moving to Beginner. Agent-settled rows in [Audit findings](#audit-findings) state what the parser and the other pages already say; they change no reading.

## Design

### What changes
<a id="what-changes"></a>

The full reason for each change is in its audit row, or under [Rulings U1 to U14](#decisions-for-the-user). The unit that makes each change is in brackets.

**Readings:**

| Form | Reading | Page | Unit |
|------|---------|------|------|
| `A xun B` | A, and after it B does not happen: a second way to say `A xan B vul` (U2); the reader carries the denial | clause-sequence.md | 5c |
| `derl` + a blank, under any act | `derl` owns the blank: `zazozon vanam derl zar vowurol.` *Azozon knows who walks*; *whether anyone* is `derl zer` (U10) | fill-ask-roles.md | 5c |
| `dugowur` (adjective `-r` noun) | always *that quality*; *the quiet one* is `dar` + `gugowur` (U11) | resume-sense.md | 5b |
| plain `-r` after a collective verb | resumes the action only; collective stays open, and `-rx` keeps it (U12) | collectives.md | 5b |
| `zayam` | the noun *co-participation* only; collectives.md drops the clause | collectives.md | 5b |
| `wohalal` | comparatives.md says *far* / *much*; very-and-slightly.md's *extremely* is sized to a gap | comparatives.md, very-and-slightly.md | 5a |

**New relation:** a depiction of-relation on `/ɡ/` and `/h/`, from the dedicated root `ovova` ([depiction](#depiction-relation)) [6d]. The root landed in 2c.

**Band move:** very-and-slightly.md moves into Beginner *Counting and comparing*, just before comparatives.md. Its short-reply paragraph and three Practice items move to fill-ask-jobs.md#short-replies, and comparatives.md writes *slightly more* with `wamezem` (U7) [5a].

### Verbless reply items
<a id="verbless-reply-items"></a>

From `verbless-sentences.md`. The redesign is owned by [predication.md](../../grammar/beginner/predication.md), [fill-ask-jobs.md § short replies](../../grammar/beginner/fill-ask-jobs.md#short-replies), [interpreter.md](../../meta/interpreter.md) (Reader rules 9), [realizer.md](../../meta/realizer.md), [solver.md](../../meta/solver.md) and [design-decisions.md](../../meta/design-decisions.md) (D-79 to D-81). V1, V2 and V4 landed in phase 1 (`read-reply.ts`, `cli.ts`, `src/realize/replies.ts`). V3 is a blocking open decision ([open decisions](#open-decisions)).

### Depiction relation
<a id="depiction-relation"></a>

From `depiction-relation.md` (idea 2026-11-23, out of the consent question settled as D-78). Ageben has no way to say who or what a picture shows. The only camera in the grammar is an evidence channel (`thevum blugewel`, *remembered from a photo*), which says how you know a scene, not what an object shows. The gap shows most in consent: *I posted the photo of us, and Alazun said yes* is `zuwen dugewel vobohal hwevam blalazun`, but nothing says Alazun is in the photo. English *her photo* is also ambiguous between the photo she keeps (`om`) and the photo that shows her.

**Design (Q1, Q2 decided):** a new of-relation, hosted like the others: an overlay on `/ɡ/` right after the noun, with the depicted thing in a `bl-` word, and on `/h/` for what an act depicts (*Azozon paints, depicting Alazun*). It comes from a **dedicated root** whose abstract sense is *depiction* (what an image or model shows), with a concrete seed such as a framed portrait. `gewem` (likeness) is a comparison of two things and does not fit, and `ugewe` (camera) fits *recording* better than *depicting*. It stays a noun relation and changes nothing about who a say word names: a depicted person is a `bl-` word inside the photo's phrase, so under D-78 their yes is still `hwevam bl-X`.

> `zuwen dugewel gREL blayan vobohal hwevam blalazun.` (REL: the new relation word)
>
> "I posted the photo of us, and Alazun said yes."

Of-relations are overlay rows in `data/lexicon-overlays.csv` (kind `of_relation`, `g` and `h`), classified per kind in [`classes.ts`](../../../src/interpret/classes.ts) (`overlay:of_relation:g` / `:h`), so the new rows need no new classification row. The solver may need a translation row for the new overlay key.

## Plan

The run uses subagents, one wave per phase, in seven phases. At the end of each phase, and whenever the user says to stop partway, the orchestrator [consolidates this proposal](../../meta/procedures/proposals.md#consolidate) before the session ends.

**Why these cuts.** Code lands before the prose that cites it, and checkpoint items come last, once their pages are settled (D8). Each phase holds at most one unit that edits `src/parse/` and at most one that edits `src/interpret/`; a unit that needs both directories is the only code unit in its wave (3a, 4a). Each registry file is on at most one unit's **May edit** list per wave. Any other unit that needs a registry change reports it as exact old and new text, and the orchestrator applies it after the merge. Registry files are `unassigned-reserved.md`, `design-decisions.md`, `interpreter.md`, `solver.md`, `realizer.md`, the drill allowlist in drill-generation.md, the level reviews, cheat-sheet hand rows, `reading-order.ts`, the lexicon CSVs, `scripts/lib/test-doc-reads.json`, `AGENTS.md` and `.claude/`. Phases 6 and 7 are checkpoint phases with their own digest, plus 6d, which needs phase 5's roots and the overlay data.

**Probes the orchestrator runs before briefing** (one `reading.mjs probe` file per phase, results pasted into the briefs, [step 16](../../meta/procedures/proposals.md#running-with-subagents)): phase 5, G4c's `dar` example on a topic noun.

### Rule digest
<a id="rule-digest"></a>

Copied into every brief, with the brief's own items, files and worktree path.

> - The language is **Ageben**. Write only current forms and current English names.
> - **Check forms** in one batched call: `node scripts/parse.mjs --check-lexicon '<a>' '<b>' … --at <page>#<id>` (a gloss or an error per input; `--at` flags constructions taught later). Use `--llm-prompt` only to work out what a sentence means. Reader shapes: one `node scripts/reading.mjs probe FILE` (cases split by `---`), rerun only what surprised you, and never add `--program` to a batch. Count examples with `node scripts/find.mjs`, never grep.
> - **Roots** come from the lexicon or `npm run convert-word`; never spell one by hand.
> - **A parser change ships with its grammar edit** on the owning page. A newly rejected spelling goes in `unassigned-reserved.md`; a reason beyond *no reading yet* also goes in `design-decisions.md`. A new construction id gets a row in the [classification table](../../meta/interpreter.md#classification-table).
> - **Registry files** (`unassigned-reserved.md`, `design-decisions.md`, `interpreter.md`, `solver.md`, `realizer.md`, the drill allowlist, level reviews, cheat-sheet hand rows, `reading-order.ts`, lexicon CSVs, `scripts/lib/test-doc-reads.json`, `AGENTS.md`, `.claude/`): edit one only if your **May edit** names it. Otherwise report the exact old and new text. Report new or edited test files; the orchestrator records them. Never edit a `<!-- generated -->` block.
> - **Forward references (D4)**, in this order: (a) rewrite the example with earlier forms; (b) put the example on the later of the two pages it combines, and the earlier page drops its promise; (c) a move is the user's.
> - **Grammar prose:** follow the [doc-style checklist](../../meta/doc-style.md#checklist), the [house cast](../../meta/grammar-docs.md#house-cast) and [marking Ageben](../../meta/grammar-docs.md#marking-ageben). Stage pages never link forward or into `say-*.md`. Write `*a* / *b*`. No omissible leading assertion turn. When a section's rule changes, update its `<!-- Agent summary -->`. Before reshaping a table or rewording Practice, read the page's read-by block. When you change an existing Practice item, keep its count and kind.
> - **Read slices:** `npm run -s outline -- FILE` first, then the line ranges you edit. Never read a whole long page.
> - **Code:** match the surrounding style; no prettier. A source file stays under about 800 lines (1500 warns); split with `npm run move-decl`. Scripted edits go in a file under `tmp/scratch/`, never `node -e` or a heredoc.
> - **Worktree:** start every Bash command with `cd <wt> && `, and give every Read, Edit and Write path as `<wt>/…`.
> - **Check:** `npm run verify -- --changed` (add `--allow-generate` if your brief says so), plus `npm test -- FILE` for code you changed, each in its own Bash call. Never run a full `verify`, `npm run build` or a bare `npm test`. A failure that names only a registry change you are reporting is expected; say so.
> - **Decisions:** settle none your brief does not settle. Write it up (problem, options, **Recommendation:** with (high), (medium) or (low)), skip the item, and go on.
> - **Stop and report** instead of working around it, when: a premise of the item no longer holds; later items would need a different design or order; skipping would leave a broken state; or a file you need is not on your list.
> - At about 25 tool calls, check what is left. If it is small, finish the item, even past 25 calls. If a significant amount is left (more than a few edits, or pages you have not read yet), stop at a clean point, leave the tree green, and report: done, left (as steps), files touched.
> - **Report** (about 150 words; no narration, no file list): done (one line); forms, ids or glosses a later unit needs; files touched (count); registry edits (exact old/new); tests to record; `AGENTS.md` / `.claude/` lines; the `verify` line; skipped, with the write-up; lexicon choices; **left:**; **inefficient:**.

### Gates

- **Unit:** its scoped check, `npm run verify -- --changed` (`--allow-generate` for 5a and the checkpoint units), plus `npm test -- FILE` for code.
- **Phase:** at the start, `npm run verify -- --baseline`, then `npm run unit-worktree -- add <ID>…`. After the last merge, in order: `npm run cheat-sheet-blocks -- --write`; the reported registry edits; `npm run test-doc-reads -- --write FILE…` for the reported tests; `npm run round-trip -- --lower`; the [rebase onto `main`](../../meta/procedures/proposals.md#rebase-before-the-final-check); one full `npm run verify -- --allow-generate` against the baseline.
- **Final** (phase 7): a full `npm run verify` against an empty baseline, once no **generate** row is left. It runs the build and the tests, so nothing else runs after it.
- **Recall gate:** none. No unit edits `say-*.md`, `english.md` or `src/english-helper/`; a unit that finds it must do so stops and reports.
- **Style:** no style gate in this run (Non-goals). Each prose brief names the doc-style checklist.

### Commits

One commit per unit (26), made in its worktree on its scoped check, staging only its **May edit** files: `grammar-gaps.md <ID>: <name> [skip-cd]` and the co-author line. Each phase adds, when they change anything, the cheat-sheet blocks alone, the registry edits, the test-doc-reads record, and the round-trip ratchet, then the consolidated proposal (7). A review-later decision gets its own commit, *`grammar-gaps.md`: decide <topic> (agent, <confidence>)*. Expect about 33 commits plus up to 28 tool and registry commits.

### Phase 5: very-and-slightly to Beginner, resume and collectives, `derl` and `xun`

5a edits the moved page, comparatives.md, fill-ask-jobs.md and the band registries; 5b edits two pages; 5c is the wave's only code unit, with one page. 5a needs 4a's comparatives.md and 1b's fill-ask-jobs.md; 5b needs 2a's glosses and 4a's `dar` rule.

**From phases 1 to 4** (input for later units):
- **Parser.** It rejects a plain `/ɡ/` ahead of every noun in a clause with a verb (`predicateBeforeNoun`). It rejects every `/x/` clause `-n` except `xan`, `xen`, `xun`, `xaen`, `xuon` (`sequenceSeries`), and the `/x/` `-rl` / `-rm` stand-ins (`standInClause`); these rows are in `src/parse/invalid-forms.test.ts`. A closing `gal` / `gam` after `/ɡ/` adjectives is traced as `sentence.gCoordPart.gJoinClose` (`closingGJoins` in `construction-trace.ts`), homed at joins.md, with the U1 example `zodozel gonumul gelazem gal vowurol.` `[z-dog | [g-angry | g-big | g-and]] | v-walk`; `zodozel gar` stays `standaloneJoin`. Citation ties are only on `/z/`, `/d/` and number blanks, and `rebuiltGradable` follows citation answers. `predicateAfterVerb` is anchored at predication.md#property-is-adj. `parse.mjs --at` counts only `token.*` / `word.*` ids for a lone word, as the lint does (`src/parse/cli.ts`).
- **Glosses.** A resume copies the antecedent's stem gloss with no marking after the stem, then adds its own: `vozuyer` → `v-←sing`, `vozuyerx` → `v-←sing-x`, `zazozor` after `zazozonx` → `z-←Azozon`, `dodozerx` → `d-←dog-x`. A pinned `-rl` / `-rm` with no antecedent glosses the root's pinned sense (`zodozerm` → `z-←loyalty`). In a role compound, the last stem root takes its verb sense: `zwudayebel` → `z-episode-patient-see`, and on role-parts.md `-theft` became `-steal`. `regloss-docs --write` updated the doc gloss lines. Special values with a mantissa gloss as numbers (`g+3e` → `g-+-e-3.short`).
- **Reader, solver, realizer.** The reader handles a verbless claim's predicate after a lone `vul.` (`deny()`, `read-reply.ts`), a `/w/` reply's host across clause-join members, and citation replies to `zar` / `dar`. A `bl-` word after a feeling word whose urge is not `a` / `ae` / `ue` is the urge landmark (`takesParty()` in `read-context.ts`; the realizer keeps its own copy, `sakeTakesParty` in `frames-sake.ts`). An `-ln` noun is a fresh referent the name applies to. A plain `/ɡ/` on a named thing writes `holds(isa(N,K))` (`namedAdjectives()`, `translate.ts`). The identity predicate keeps its `bl-` word in `kind()` (`identityWord` in `src/realize/terms.ts`). `yaol` / `yuol` answer a negative question body (`negativeBody()`, `translate-helpers.ts`). New solver tests go in `src/interpret/solve-claims.test.ts`, because `solve.test.ts` and `read.ts` are at the 1500-line ceiling.
- **Roots (2c)**, `core` empty (`egero` and `urono` are now on proper-names.md):
  - `ovova` (🎎 figurines; `-m` depiction), for 6d: `govovam` / `hovovam`. Every of-relation host is a three-letter root, and placement gives three letters only to overlay-backed rows. So when 6d adds the overlay rows, it clears the 🎎 row's size and onset, reruns `npm run convert-word -- --lexicon --only 🎎`, and reties per lexicon.md and retie.md. No page uses `ovova` yet.
- **Pages (2d).** These pages are settled: polar-inventory.md, sentence-linkers.md, topic.md, more-hinges.md, clause-sequence.md (`xen` is the fallback: *failing that* / *otherwise*), and try.md#fallback. 7a's readings use more-hinges.md's `zazozon welazem gadamul hahom blezuvel.` and `zazozon vowurol hahom blarl zalazun veruvol.`.
- **Phase 3, reader (3a).** In a verbless body, a noun followed by bare `/ɡ/` words (then only `/h/` words) takes the last `/ɡ/` as its predicate; the earlier ones describe the noun. `markPredicateAdj` (`src/parse/sentence-build.ts`) marks the last one; `predicateAdjs()` (`src/parse/ast-walk.ts`) adds a stacked `/ɡ/` hinge lead, so `zerulal gebem gahum blugalal.` reads one predicate with `blugalal` shared; `itemTerm` in `read.ts` uses it. The parse tree and glosses did not change (`zodozel gonumul gelazem.` still glosses `[z-dog | g-angry | g-big]` and reads *an angry dog is big*). `read.ts` is at 1497 lines: move a helper out with `npm run move-decl` before adding to it. 3a-fix: `nounHinge` (`translate-helpers.ts`) reads the hinge-pair predicate as row 13 on the kinds; the realizer (`src/realize/claim.ts`) brackets a verbless single-thing subject's own `/ɡ/` words with the predicate (`[z-dog | g-angry | g-big]`), so `zanal godethur guwathal.` and `… gal.` round-trip. A hinge predicate (`zerulal gahum blugalal.`) still does not realize (*a predicate that is not one plain adjective*), as before phase 3.
- **Phase 3, pages.** predication.md states the last-`/ɡ/` rule with `zodozel gonumul gelazem.` and `zazozon godozel gelazem.` *Azozon the dog is big*; the `… gal` contrast is prose only there, since `gal` comes later (6a puts a `gal` contrast item on joins.md). sakes.md writes `zanal godethur guwathal gal.` and `zanal gegunum blazozon.`; because-and-iff.md's table and prose make `gebem gahum` one hinge predicate. spans.md's aside example is `zazozon vowurol th(zemem gelazem).` (span-nesting.md and glosses.md still nest `th(hugowul)`, which is fine). proper-names.md's span fence is written only (`@`), at the summary, the table and the old :233. compounds.md#two-roots-one-word now holds the noun-in-stem `x` rule (`zwuzodozexowurol veruvol.`, `zwozodozexowurol`), and roles.md#role-compounds shows the verb-sense rule with `zwuzayebel` *someone who sees* (`zwudayebel` stays at #the-undergoer-d). social-ties.md links pronouns.md#resume-r. intention.md states the `/h/` map-root rejection with no form; how-you-feel.md states the `bl-` word after an `a` feeling word in prose only, because `reading.feelingStake` is homed at feelings.md#feeling-whose-stake.
- **Phase 4, parser (4a).** `gul hual` on a kind word parses: `zazozon godozel gul hual.` → `z-Azozon | [g-dog | g-not] | h-always`, and the reader takes `hual` as an occasion frame over `gul(godozel)`, as with `hal`. New rejections, in `src/parse/invalid-forms.test.ts`: `looseIdentityNoLabel` (bare `zalazun gorem.`), `tieDegree` (a `/w/` word between a tie and its adjective, D-83) and `listHookNotLast` (D-84). `foldBlankAdjs` (`src/parse/sentence-build.ts`) attaches every plain `/ɡ/` right after a lone `zar` / `dar` / `bar` to it: `zalazun dar godozer gubulel vayebel.` → `z-Alazun | [d-something | g-←dog | g-black] | v-see`, read as `shared distribute` on `dar()`. After a join with items, only one `/ɡ/` is still shared (`zalazun dodozel dar godozer gubulel vayebel.` → `… | g-black` outside). resume-sense.md states the `dar` rule; comparatives.md#equatives has the tie near miss; list-structure.md#respectively says either list.
- **Phase 4, pages (4b, 4c).** proper-names.md has the `aon` example and the `egero` / `urono` examples. evidentiality.md#hand-depth has `zalazun thanam throdol vudurul.` (DEDUCED + `th#2`), and INTUITION takes no `th#N` (prose only). more-turn-words.md puts `?` on the fill-ask word (`yel yal ?zar dubogal vabuvul.`).

**5a Move very-and-slightly.md into Beginner.**
Agent `proposal-worker`, `model: opus`, effort `high`.
Follow [restructure-sittings.md](../../meta/procedures/restructure-sittings.md). Items: U7 option 1 (`git mv` into `beginner/`, place it just before comparatives.md in *Counting and comparing*, move its short-reply paragraph and three Practice items to fill-ask-jobs.md#short-replies, and move its allowlist row to the Beginner path); comparatives.md, *a form for slightly more* (with `wamezem`), *does name order matter in a tie*, and the `wohalal` orchestrator check (comparatives.md says *far* / *much*); very-and-slightly.md, *order of the five degree words*, *no degree word = strength unstated*, *where `haburom` may stand* (*kind of angry* is already answered). Run `npm run page-refs -- very-and-slightly.md` first; a link that breaks is fixed by the tools, never by hand.
**May edit:** [very-and-slightly.md](../../grammar/intermediate/very-and-slightly.md) (moved), [comparatives.md](../../grammar/beginner/comparatives.md), [fill-ask-jobs.md](../../grammar/beginner/fill-ask-jobs.md), `docs/grammar/.vitepress/lib/reading-order.ts`, the drill allowlist, the level reviews, [learning-levels.md](../../meta/learning-levels.md), and the files `move-heading` rewrites.

**5b Resume and collectives.**
Agent `proposal-worker`, `model: fable`, effort `high`.
Items (G4c rows): resume-sense.md, U11 option 1, the `/w/`, `/y/` and `/x/` resume examples, *`dar` + `/ɡ/` resume where a pointer reaches the noun* (with the orchestrator's topic-noun probe), and *Practice Pick one 2* (accepted 2); collectives.md, *`zayam`* (1: drop the clause), U12 option 2 (state that plain `-r` leaves *together* open and `-rx` keeps it), *character trait + `hual`*.
**May edit:** [resume-sense.md](../../grammar/intermediate/resume-sense.md), [collectives.md](../../grammar/intermediate/collectives.md).

**5c Reader: `derl` blanks and `xun`.**
Agent `proposal-worker`, `model: opus`, effort `high`.
Items: U10 option 1 (the reader gives `derl` its blank under any act; fill-ask-roles.md writes the reported-question sentence and *whether anyone* with `derl zer`); U2's reader bug (`A xun B` reads as `A xan B vul`).
**May edit:** `src/interpret/`, `src/realize/` and their tests, [fill-ask-roles.md](../../grammar/intermediate/fill-ask-roles.md), `interpreter.md`, `realizer.md`, `solver.md`.

### Phase 6: checkpoints I, the depiction relation

The checkpoint units each edit only their sittings' Practice sections and report allowlist rows. 6d edits of-relations.md and permission-consent.md, which no checkpoint unit in this wave touches.

The checkpoint brief, for every checkpoint unit: follow [drill-generation.md](../../meta/procedures/drill-generation.md) (Execute, Recycle) as a **top-up**. Add at least one item for each reading the brief names, in a direction and kind the sitting is short of, and keep each section's counts within the procedure's limits. The orchestrator rebuilds the pack (`node scripts/checkpoint-pack.mjs`) right before each launch.

**6a Checkpoints: predication, joins, relations.**
Agent `checkpoint-writer`, `model: opus`, effort `high`.
Readings: predication.md, the verbless last-`/ɡ/` predicate; joins.md, the closed list `… gal` (U1: the same claim as the bare row, the qualities taken as one list; `gam` adds *and possibly more*; 2a's example); relations.md, U4.
**May edit:** the Practice sections of [predication.md](../../grammar/beginner/predication.md), [joins.md](../../grammar/beginner/joins.md), [relations.md](../../grammar/beginner/relations.md).

**6b Checkpoints: roles, compounds, label seams.**
Agent `checkpoint-writer`, `model: opus`, effort `high`.
Readings: roles.md, `-r` with no matching event and `zwudayebel`; compounds.md, U5; label-seams.md, U6.
**May edit:** the Practice sections of [roles.md](../../grammar/beginner/roles.md), [compounds.md](../../grammar/beginner/compounds.md), [label-seams.md](../../grammar/beginner/label-seams.md).

**6c Checkpoints: ability, short replies, names.**
Agent `checkpoint-writer`, `model: opus`, effort `high`.
Readings: can-and-cant.md, `hodaxol` over a multi-root activity; fill-ask-jobs.md, V1 and the letter-keeping one-noun reply; proper-names.md, a two-vowel hook + `-n`.
**May edit:** the Practice sections of [can-and-cant.md](../../grammar/beginner/can-and-cant.md), [fill-ask-jobs.md](../../grammar/beginner/fill-ask-jobs.md), [proper-names.md](../../grammar/intermediate/proper-names.md).

**6d The depiction relation.**
Agent `proposal-worker`, `model: fable`, effort `high`.
Items: add the depiction overlay rows (`g` and `h`, kind `of_relation`, on 2c's root) to `data/lexicon-overlays.csv`, anchored at a new H3 or row on [of-relations.md](../../grammar/intermediate/of-relations.md); teach it there beside *part of* and *made of*, with *a photo of us*, a `/h/` example (*paints, depicting Alazun*), and the *her photo* contrast with `om`; give [permission-consent.md](../../grammar/intermediate/permission-consent.md#consent) the consent example from [depiction](#depiction-relation). If the solver leaves the new key as `noRule`, add its translation row and the solver test. Check that `npm run sweep -- --diff` shows no new left reading beyond the new key's.
**May edit:** `data/lexicon-overlays.csv`, [of-relations.md](../../grammar/intermediate/of-relations.md) (not its Practice), [permission-consent.md](../../grammar/intermediate/permission-consent.md), `src/interpret/` and its tests, `solver.md`, `interpreter.md`.

### Phase 7: checkpoints II and closing

Three checkpoint units on disjoint sittings, using the checkpoint brief of phase 6.

**7a Checkpoints: label reach, fill-ask roles, hinges.**
Agent `checkpoint-writer`, `model: opus`, effort `high`.
Readings: label-reach.md, U8 1′, any `/w/` degree word before a kind word, and `gorem … gul`; fill-ask-roles.md, U10; more-hinges.md, `hahom` with no degree word and `hahom` + a `bl-` event noun.
**May edit:** the Practice sections of [label-reach.md](../../grammar/intermediate/label-reach.md), [fill-ask-roles.md](../../grammar/intermediate/fill-ask-roles.md), [more-hinges.md](../../grammar/intermediate/more-hinges.md).

**7b Checkpoints: resume, list structure, because.**
Agent `checkpoint-writer`, `model: opus`, effort `high`.
Readings: resume-sense.md, `/ɡ/` words after `dar`; list-structure.md, `wubam` on either list; because-and-iff.md, U13.
**May edit:** the Practice sections of [resume-sense.md](../../grammar/intermediate/resume-sense.md), [list-structure.md](../../grammar/intermediate/list-structure.md), [because-and-iff.md](../../grammar/intermediate/because-and-iff.md).

**7c Checkpoints: evidentiality, of-relations.**
Agent `checkpoint-writer`, `model: opus`, effort `high`.
Readings: evidentiality.md, U14; of-relations.md, the depiction relation (new word).
**May edit:** the Practice sections of [evidentiality.md](../../grammar/intermediate/evidentiality.md), [of-relations.md](../../grammar/intermediate/of-relations.md).

### Closing
<a id="closing"></a>

After phase 7's gate, the orchestrator:

1. Checks that every audit row and V1 to V4 is done, skipped with a write-up, or already answered.
2. Adds one item to `grammar-newcomer-rewrite.md`'s plan: a `style-editor` review (`model: fable`, effort `high`) of `npm run changed-sections -- <style base rev>`, to run once that rewrite is done.
3. Deletes this file with `git rm`, since the grammar pages, meta notes and data now own every result ([folder and links](../../meta/procedures/proposals.md#folder-and-links)), and tells the user that `grammar-newcomer-rewrite.md` may resume (D9).

## Open decisions
<a id="open-decisions"></a>

Depiction Q3 was decided on 2026-12-01 (Status line).

**V3: what a trailing stand-in with nothing after it reads as (blocking, 2026-12-01, phase 2).** The plan said `zazozon vowurol. herom blarl.` is a stand-in that hosts a pronoun, and asked the reader to link it to the pronoun's antecedent and the solver to add the `overlay:clause_hinge:*:while` row. Its premise does not hold. The parse gives `blarl` no antecedent, and no anaphor is listed. joins.md:284 says a clause-final stand-in points to the **next** sentence, and stand-in-vowels.md teaches a back-pointing stand-in as a *Fix it* error (`darth` is the right form). Also, the `/h/` `while` hinge is a detail, not a frame, so even `zazozon vowurol herom blarl. zalazun vehohel.` gets no link to the next sentence (`hostedTerm` in `read.ts` links only frame hinges). Options: (a) give a clause-final `blarl` on a `/h/` hinge the same next-sentence link the frame hinges get, and add the `while` row. V3's own example, with no next sentence, then stays unread. (b) Read a stand-in with no following sentence as pointing back, which contradicts stand-in-vowels.md. (c) Reject a hinge stand-in with no sentence after it, which restricts the language. Blocking: (b) contradicts a grammar page, and (c) restricts the language. **Recommendation:** (medium) (a), and leave the trailing form as it is until the user rules on (c). No later phase builds on V3.

## Background

### Problem

While rewriting pages for newcomers, the writers of `grammar-newcomer-rewrite.md` logged points no grammar page states: a reading the docs never fix, two pages that disagree, an example that cannot be written yet, a parser answer no page reports. An audit split them into about 150 rows ([Audit findings](#audit-findings)). A learner who reaches one of these points finds no answer, or two answers.

Three reply shapes still read the way they did before the verbless-sentences redesign, so the tools disagree with the grammar on them, and the `reading` printout flattens a whole-list denial ([V1 to V4](#verbless-reply-items)).

Ageben has no way to say who or what a picture shows (*a photo of us*, *a drawing of the house*), and in consent sentences nothing says why a depicted person's yes matters ([depiction](#depiction-relation)).

### Goals

- Every audit row is resolved where its verdict or ruling says: a statement, an example, a fix, or a parser or reader change with its grammar edit.
- The reader, solver and printout agree with the grammar on the four verbless reply shapes.
- *A photo of X* has a form: an of-relation with its own root.
- Each ruling that adds a reading or allows a form gets a checkpoint item (D8), and so does the depiction relation.
- The tree ends green, with nothing left on a **generate** row.

### Non-goals

- Realizer items (`reading-realizer.md`, D2) and *which form when unsure* items (`unsure-defaults.md`, D3).
- The style review of this work's prose. It waits until `grammar-newcomer-rewrite.md` is done ([closing](#closing)); each prose unit self-checks against the [doc-style checklist](../../meta/doc-style.md#checklist).
- *A book about X*: a separate relation, in `subject-matter-relation.md` (depiction Q3). 6d teaches depiction only for what an image, model, recording or imitation shows, and says nothing about *about*.
- Logging new gaps while this runs (D9). A gap found mid-run is written up in the unit's report and goes to the user at the phase's end.

## Audit findings
<a id="audit-findings"></a>

Run 2026-12-01, read-only, in eight units by reading order (G1, G1b, G2, G3, G4, G4b, G4c, G5); G1, G4 and G5 hit the tool-call cap and their remaining lines went to G1b, G4b and G4c, or a second pass. Each unit's rows are below as written, under its own heading. Every line of the *Gaps* list that seeded the audit has a row (the list was dropped at the merge, 2026-12-01); a line's *Left* or *partial* note in G1 or G4 is covered by the unit named there.

**Totals** (approximate, from the units' reports): about 150 rows. Already answered about 15, agent-settled about 70, needs user 46 (32 accepted under D10, 14 in [Decisions for the user](#decisions-for-the-user)), small fixes confirmed about 30 (several new), already fixed 3 (the phonology.md opening, `edge:force`, speech-manner.md's `!`). No row moved to `reading-realizer.md` or `unsure-defaults.md`.

### Orchestrator checks

- comparatives.md / very-and-slightly.md, `wohalal` (G2, new): comparatives.md:77 says *much*, very-and-slightly.md:26 says *extremely*. It feeds G4's degree-order row and the D4 (c) move; settle the two together.
- G4c's rewrite of the `dar` example on a topic noun was not probed; phase 5 probes it in the batch for 5b.

### Accepted rulings

User, 2026-12-01 (D10): every recommendation in the audit is accepted, the agent-settled rows and the orchestrator checks above included, except the 14 rulings in [Decisions for the user](#decisions-for-the-user) at the end of this page. A *needs user* row in a unit's findings below is decided as its recommendation says unless it is listed there. The accepted rulings:

| Unit | Item | Accepted |
|------|------|----------|
| G1b | clause-sequence.md: `xen` *or maybe* | 1 |
| G2 | comparatives.md / very-and-slightly.md: `wohalal` *(new)* | comparatives.md says *far* / *much*, the *extremely* degree word sized to a gap |
| G4b | sentence-linkers.md / speech-moves.md: `zawan` after a call | 1 |
| G4b | more-hinges.md: `hahom` with no degree word | 1 |
| G4b | more-hinges.md: `hahom` with a `bl-` noun | 1, with `blezuvel` |
| G4b | more-hinges.md: whose aim `govam` names | 1 |
| G4c | topic.md / sentence-linkers.md: *only* a linker keeps the act *(new)* | 2: drop *only* |
| G4c | resume-sense.md: Practice *Pick one* 2 | 2 |
| G4c | collectives.md: `zayam` | 1 |

### G1: phonology, word-endings, clause, no-subject, dependents, root-tails, pronouns (partial); Claritish four, plurality, predication, left-bound-adjectives, joins, questions / fill-ask-jobs, clause-sequence (Claritish four, questions / fill-ask-jobs and clause-sequence went to G1b; the rest is under G1 (continued))

### G1b: Claritish four (wants-and-plans, decisions-and-tries, feelings, tone-marks), questions / fill-ask-jobs, clause-sequence

Probes: `tmp/scratch/grammar-gaps-audit/G1b-forms.txt` (parse.mjs), `G1b-reading-lines.txt` (reading.mjs).

#### clause-sequence.md: what `xun` denies
- **Anchor:** clause-sequence.md#clause-sequence (:60-66)
- **Kind:** Ruling
- **Evidence:** only the table's *and then not…*, the gloss `x-and-then-not` and the example "Azozon sits, and then they do not walk". list-verbs.md:36 `xun` / `vun` "undo / refuse". reading.mjs on `zazozon vehohel xun zazozor vowurol.` shows `clauses list xun(…)` with m1 as a plain positive claim (`claim verb vowurol`), so the reader models no denial.
- **Verdict:** *needs user*. Options:
  1. `A xun B` = A, and after it B does not happen. This is a second way to say `zazozon vehohel xan zazozor vowurol vul.`
  2. `A xun B` = B was the expected next step after A, and it did not come. The *undo* reading claims the expectation too.
  3. `A xun B` denies only the order: B did not follow A, and may have come first. This overlaps `xuon` *before that* (verb-and-stance-joins.md:136).
  **Recommendation:** (low) option 1. It parallels the `u` set join, which excludes its item, and adds no hidden claim. To settle it, decide whether `A xun B` and `A xan B vul` should differ at all. Whatever the ruling, the reader needs the denial on m1 (log it with the plan).

### G2: spans.md, causation.md, sakes.md, fault.md, restrictors.md, here-there.md, already-still-yet.md, comparatives.md, numbers.md / digit-strings.md

Probe forms: `tmp/scratch/grammar-gaps-audit/G2-forms.txt` (one `parse.mjs --check-lexicon` batch), plus `--at` checks and one `reading.mjs` batch.

#### comparatives.md: a form for *slightly more*
- **Anchor:** comparatives.md#degree
- **Kind:** Forward reference (D4)
- **Evidence:** `zazozon zalazun zol wamezem gamahum.` → `[… | z-rank/more | [w-small | g-challenge]]`, and it passes `--at comparatives.md#degree` (no learning-order line: the `/w/` slot is clause.md#adjective-detail-w). The section already uses `wohalal`, which is also one of very-and-slightly.md's five degree words.
- **Verdict:** D4 recorded only; (c) is G4's.
- **D4:** (a) Write `zazozon zalazun zol wamezem gamahum.` *Azozon is slightly more challenging than Alazun*, with `wamezem` introduced as `wohalal` is: "built on the root for *small*; before a quality it means *slightly*". This is no new form, and the same treatment the page already gives `wohalal`. (b) very-and-slightly.md#grading-a-quality takes the example after its degree-word table. comparatives.md's Degree heading becomes *much* only, :77 drops "and *slightly more*", and the Agent summary drops *slightly more*.

#### comparatives.md: does name order matter in a tie?
- **Anchor:** comparatives.md#equatives
- **Kind:** State
- **Evidence:** `zalazun zazozon zoel gamahum.` → `[z-Alazun | z-Azozon | z-equal-rank | g-challenge]`, the same shape as the forward order. The page says only "the two have the quality to the same degree" (:93); the name order carries the ranking only for `zol` (:31). D-44.
- **Verdict:** *agent-settled*. After the first tie example: "A tie ranks no one, so the order of the names doesn't matter: `zalazun zazozon zoel gamahum.` says the same."

### G4: tests line, tone-marks.md (Fix it), phonotactics.md, proper-names.md, longer-chains.md, very-and-slightly.md, label-reach.md, more-turn-words.md, speech-manner.md (shared line) (the lines under **Left** went to G4b and G4c)

Stopped at the tool-call cap. Rows below cover the small fixes and the pages from phonotactics.md through more-turn-words.md, plus D4 (c). polar-inventory.md through list-structure.md are not audited (see **Left**).

#### very-and-slightly.md: order of the five degree words
- **Anchor:** very-and-slightly.md#grading-a-quality (table lines 23–29)
- **Kind:** State
- **Evidence:** the glosses fix the order: `wamezem` *slightly* < `wadowem` *fairly* < `welazem` *very* < `wohalal` *extremely*. `wahuram` *completely* (cue: "a hundred is the whole") is the full extent, not a stronger *very*. The parser has no ordering answer.
- **Verdict:** agent-settled. Reorder the table rows weakest to strongest and add one sentence: "From weakest to strongest: `wamezem`, `wadowem`, `welazem`, `wohalal`; `wahuram` says the quality holds in full." Confirm with the user if *wahuram as the top of the same scale* is wanted instead.

#### very-and-slightly.md: no degree word = strength unstated
- **Anchor:** very-and-slightly.md#grading-a-quality
- **Kind:** State
- **Evidence:** comparatives.md#degree: "Without `wohalal` … doesn't say by how much". clause.md#adjective-detail-w gives `/w/` as optional detail. No page gives a default strength.
- **Verdict:** agent-settled. "With no degree word, the adjective says the quality holds and leaves how strongly unstated, as English *angry* does." This matches comparatives.md.

#### very-and-slightly.md: where `haburom` may stand
- **Anchor:** very-and-slightly.md#grading-the-action
- **Kind:** State
- **Evidence:** clause.md's `/h/` summary: an adverb goes anywhere, and moving it changes nothing. Probes: `zazozon vowurol haburom.` → `z-Azozon | v-walk | h-kind-of`; `haburom zazozon vowurol.` → `h-kind-of | z-Azozon | v-walk`.
- **Verdict:** agent-settled. "Like any adverb, `haburom` may stand anywhere in the sentence: `zazozon vowurol haburom.` means the same as `zazozon haburom vowurol.`"

#### very-and-slightly.md: *kind of angry* near miss
- **Anchor:** very-and-slightly.md#grading-the-action
- **Kind:** State
- **Evidence:** now stated at very-and-slightly.md:119 ("*kind of angry* … grades a quality, so in Ageben it's a `/w/` degree word such as `wamezem` … or `wadowem`") and in the section's summary.
- **Verdict:** already answered: drop.

#### very-and-slightly.md: move the page earlier (D4 (c))
- **Anchor:** reading order (`reading-order.ts`): the page is the 2nd sitting of intermediate *Fuller sentences*; comparatives.md is in beginner *Counting and comparing*.
- **Kind:** Forward reference
- **Evidence:** I ran `parse.mjs --at` over all 30 page sentences:
  - At `beginner/left-bound-adjectives` (end of *Pointing and describing*), only the 5 short-reply sentences are flagged (`reading.shortReply` → fill-ask-jobs.md#short-replies, last beginner unit): lines 83, 194, 202, 245 and the inline `yel zodozel gelazem. wamezem.` (line 81).
  - At `beginner/clause`, `yel` (speech-moves) and resume `zodozer` (pronouns#resume-r) are also flagged.
  - Prerequisites:
    - `/w/` before an adjective and `welazem`: clause.md#adjective-detail-w
    - `/h/` adverbs `hadurom` and their free position: clause.md
    - `yel`: speech-moves.md
    - `-r` resume: pronouns.md
    - short replies: fill-ask-jobs.md#short-replies
  - `haburom` and the five `/w/` words need nothing else. comparatives.md#degree already uses `wohalal` (teaching it as *much*) and promises *slightly* in its heading.
- **Verdict:** needs user. Options:
  1. Move the page to beginner *Counting and comparing*, right before comparatives.md (after numbers.md). Move the short-reply paragraph (lines 81–87) and its 3 Practice items to fill-ask-jobs.md#short-replies, where both features are known. comparatives.md#degree can then use `wamezem` for *slightly more* and drop its in-place teaching of `wohalal`.
  2. Same, but at the end of *Pointing and describing* (after left-bound-adjectives.md), the earliest point with no forward reference once short replies move.
  3. Keep the page where it is and apply D4 (b): comparatives.md drops *slightly* from its heading, and *slightly more* goes on very-and-slightly.md.
  4. Split: the five-word table joins clause.md#adjective-detail-w (beginner), and `haburom` stays on an intermediate page.

  **Recommendation:** (medium) option 1. It is the latest point that removes comparatives.md's forward promise, keeps degree words next to their first comparative use, and needs only the short-reply paragraph moved. Option 2 is equally clean if the user wants degree words with the other describing words. A short page in the beginner band is also needed.
- **D4:** (c): prerequisites as listed. Moving it needs `git mv` to `docs/grammar/beginner/`, the reading-order entry, and link fixes. The Practice heading id (`intermediate-practice`) and the frontmatter `band` change with it.

### G4b: polar-inventory.md, fill-ask-roles.md, sentence-linkers.md (two lines), more-hinges.md, stand-in-vowels.md

The read.test.ts title fix is in G4.md (confirmed there).

#### fill-ask-roles.md: reported question (`derl` + blank under a statement)
- **Anchor:** fill-ask-roles.md#blank-in-dependent (last paragraph); questions.md#embedded-whether
- **Kind:** Conflict (page against parser)
- **Evidence:** `zazozon vanam derl zar vowurol.` → `… d-whether-clause | z-something | v-walk`. reading.mjs: `frame binder slot:newMember "zar"`, `z list zar()` (an indefinite *someone*), whereas under `yel` the same `zar` is `z blank zar`. The page says "Under a statement, `derl` plus a blank is a reported question". questions.md#embedded-whether shows only the yes/no case. The docs have no example.
- **Verdict:** needs user.
  1. `derl` owns its blank in a statement too: `zazozon vanam derl zar vowurol.` = *Azozon knows who walks*. This is a reader change (`zar` under `derl` is a blank whatever the outer act) plus an example on fill-ask-roles.md#blank-in-dependent. Cost: *whether someone walks* under `derl` loses `zar` and needs another form.
  2. The parser stands: in a statement `derl zar` is *whether someone walks*. fill-ask-roles.md drops the reported-question sentence, and a reported *who* has no form yet.
  **Recommendation:** (medium) option 1. `derl` is question-like and already owns the blank under `yel`, so reading it the same way under a statement makes one rule. It settles if a designer accepts losing `derl zar` = *whether someone …*, or names that form.

### G4c: topic.md, resume-sense.md, tag-pronouns.md, collectives.md, list-structure.md

Probe inputs: `tmp/scratch/grammar-gaps-audit/g4c/forms.txt` (one `parse.mjs --check-lexicon` batch), plus one `reading.mjs` batch and two small follow-ups.

#### resume-sense.md: `dugowur`, *the quiet one* or *that quality*
- **Anchor:** resume-sense.md, *Cross-role recast* (line 138; heading has no id)
- **Kind:** Ruling
- **Evidence:** `zazozon gugowul. zalazun dugowur vayebel.` → `d-←quiet`; `dugowurl` and `dugowurm` both → `d-←quiet`. `dugowul` → `d-quiet`, but `dugowum` → `d-volume`, so the root's `-m` sense is *volume*, not *quietness*, and a pin cannot pick *that quality*. On the same page, the verb → noun recast is "the doing not the doer" (summary line 92).
- **Verdict:** *needs user*
  1. Plain `dugowur` is always *that quality* (the property as an entity), like verb → noun (*that action*, not the doer). For *the quiet one*, use a role pointer or the name.
  2. Plain `dugowur` is always *the quiet one* (the bearer), and *that quality* has no recast.
  3. Both, and context decides (what the page says now). No pin helps, because `-rm` reaches the root's own `-m` sense (*volume*).
  **Recommendation:** (medium) option 1, because it matches the verb → noun recast on the same page and leaves *the quiet one* to forms that already name the bearer. A designer's call on whether *the quiet one* needs a recast of its own would settle it.

#### resume-sense.md: no `/w/` resume example
- **Anchor:** resume-sense.md#how-english-approximates-r
- **Kind:** Example (blocked by a small fix)
- **Evidence:** `zazozon welazem gelazem. zalazun welazer gugowul.` → `z-Azozon | [w-very | g-big] . z-Alazun | [w-←big | g-quiet]`. The reader puts `welazer` in the degree slot of `gugowul`, which is right, but the gloss reads `w-←big` where it should read `w-←very`. very-and-slightly.md comes before resume-sense.md, so `welazem` is already taught.
- **Verdict:** *agent-settled* once the gloss is fixed: `zazozon welazem gelazem. zalazun welazer gugowul.` *Azozon is very big. Alazun is that quiet (very quiet) too.* The small fix is a row below.

#### resume-sense.md: no `/y/` vocative or interjection resume example
- **Anchor:** resume-sense.md#how-english-approximates-r
- **Kind:** Example
- **Evidence:** `yazozon zawan vehohel. yazozor zawan vowurol.` → `y-Azozon | z-listener | v-sit . y-←Azozon | z-listener | v-walk`; `yemel. yemer.` → `y-surprise . y-←surprise`. Both forms are taught before this page (speech-moves.md).
- **Verdict:** *agent-settled*: `yazozon zawan vehohel. yazozor zawan vowurol.` *Azozon, you sit. Azozon (again), you walk.*; `yemel. yemer.` *Wow! Wow again!*

#### resume-sense.md: no `/x/` resume example
- **Anchor:** resume-sense.md#how-english-approximates-r
- **Kind:** Example
- **Evidence:** `zalazun veruvol. xezem zazozon vehohel. xezer zahelan vowurol.` → `… x-however | z-Azozon | v-sit . x-←however | z-Ahelan | v-walk`. The row's English, *and so / likewise*, does not fit a resumed *however*, but the row's Use column, "same linker again", does. Note also that the topic return `xazozor` (topic.md) is the same pattern on an `/x/` noun.
- **Verdict:** *agent-settled*: `zalazun veruvol. xezem zazozon vehohel. xezer zahelan vowurol.` *Alazun runs. However, Azozon sits. Ahelan, however, walks.* Change the row's English to *that linker again* (*however* again, *so* again), since *likewise* is a different relation.

#### resume-sense.md: `dar` + `/ɡ/` resume where a pointer reaches the noun
- **Anchor:** resume-sense.md, *Cross-role recast* (lines 140–156)
- **Kind:** State
- **Evidence:** The page's own `dar` example (line 150, `zazozon dodozel gerulol vayebel. zalazun dar godozer gubulel vayebel.`) uses a dog that a pointer reaches: `dwudel gubulel` works in the same sentence (pronouns.md#a-new-one, line 296). pronouns.md#a-new-one's summary also says writing it out says the same as `dwudel`. The parser accepts both. Line 148 says what to use where no pointer reaches; it does not forbid `dar` elsewhere.
- **Verdict:** *agent-settled*: "`dar` with a `/ɡ/` resume works for any noun; where a pointer reaches the noun, `dwudel` (pointer + `-l`) is the shorter way." Also move the `dar` example onto a noun no pointer reaches (a topic: `xodozel zazozon dar godozer gubulel vayebel.` would need a probe), or keep it and add that sentence. This depends on the `dar` attachment row below; until that is settled, `gubulel` is not read as describing `dar`.

#### resume-sense.md: Practice *Pick one* 2 picks `dar` for a teapot a pointer reaches (A13)
- **Anchor:** resume-sense.md#intermediate-practice (Pick one 2, lines 275–282)
- **Kind:** Conflict
- **Evidence:** the answer, `zalazun dedodal gobulol velobal. zazozon dar gedodar gubulel velobal.`, has the same shape as the line 150 example. The pointer form `zalazun dedodal gobulol velobal. zazozon dwudel gubulel velobal.` → `[d-←episode-patient.same.new | g-black]`, which parses and attaches `gubulel` correctly. The `dar` answer's gloss (line 280) puts `g-black` outside the `dar` bracket.
- **Verdict:** *needs user* (it hangs on the `dar` attachment row)
  1. Keep the `dar` answer. It is right under the `dar` + `/ɡ/` state row, but only after the attachment row is fixed.
  2. Make `dwudel gubulel` the answer, and let the wrong option stay `dedodar gubulel`.
  3. Move the item onto a noun no pointer reaches, so `dar` is the only *one* form.
  **Recommendation:** (medium) option 2, because the page teaches `dwudel` first for a noun a pointer reaches, and that answer reads correctly today.

#### tag-pronouns.md: dropped *Tags do not measure how much person is in*
- **Anchor:** tag-pronouns.md#naming-with-a-tag
- **Kind:** State
- **Evidence:** tag-pronouns.md says what `-m` on a tag is (a share, A's part in the latest event: summary line 19, lines 135–143), and no page says a tag measures an amount.
- **Verdict:** *already answered*: the `-m` share definition says what a tag with `-m` means, and nothing asserts the claim the old line denied. Drop the item.

#### collectives.md: `zayam`
- **Anchor:** collectives.md, *Addressing several people* (line 254; heading has no id)
- **Kind:** Conflict
- **Evidence:** `zayam vowurolx.` → `z-co-participation | v-walk-x`; `zayan vowurolx.` → `z-interlocutors`. `ayam` is the published `-m` sense of `aya`, *co-participation* (data/lexicon-published.csv:141). No page teaches `-m` on a special pronoun as *soft*: grep finds `zayam` only on collectives.md, and pronouns.md teaches pointer `-m` as a share.
- **Verdict:** *needs user*
  1. Drop the `zayam` clause from collectives.md: `zayam` is the noun *co-participation*, as the lexicon has it.
  2. Teach `-m` on `aya` (or on every special pronoun) as a soft, hedged *we*. This is a new reading: a gloss/reader change, a pronouns.md edit, and a decision on the lexicon's `ayam`.
  **Recommendation:** (high) option 1, because no page or the parser backs the soft reading, and `ayam` already has a published sense.

#### collectives.md: does plain `-r` after a collective verb stay collective? *(new)*
- **Anchor:** collectives.md#verbs-v
- **Kind:** Ruling
- **Evidence:** `zazozon vozuyelx. zalazun vozuyer.` → `v-←sing-x`: the gloss carries the antecedent's `-x`, which makes `-rx` look redundant. The page says only that `-rx` resumes a collective.
- **Verdict:** *needs user*
  1. Plain `-r` resumes the whole act, collective included; `-rx` says the same thing explicitly.
  2. Plain `-r` resumes the action only, so collective or not is left open; `-rx` keeps it collective.
  **Recommendation:** (medium) option 2, because `-x` on a verb is its own marking and a resume carries the stem. A designer's view on whether a resume copies endings would settle it.

#### collectives.md: character trait + `hual`
- **Anchor:** collectives.md#adjectives-g (line 223)
- **Kind:** Example
- **Evidence:** `zazozon gugowul hual.` → `[z-Azozon | g-quiet] | h-always`. The reader takes `hual` as the *always* restrictor, which restrictors.md#always-hual (a beginner page, earlier) teaches.
- **Verdict:** *agent-settled*: `zazozon gugowul hual.` *Azozon is always quiet* (a trait of hers), with plain `gugowul` and no `-x`.

## Rulings U1 to U14 (D11)
<a id="decisions-for-the-user"></a>

These 14 rulings are kept for the user under D10. Each one adds or changes a meaning when the alternatives are real, rests on a low-confidence call about meaning, has two units recommending opposite options, or is a D4 (c) move. The evidence is in the unit's row above. A second research pass on 2026-12-01 checked each recommendation against the pages its row named and probed the forms it cites; each **Research:** line says what that pass found, and the recommendation after it replaces the unit's.

**Decided (D11, 2026-12-01):** the user accepted every recommendation below, as revised: U1 option 1 (with 3 as its reason), U2 1, U3 1, U4 1, U5 2, U6 1, U7 1, U8 1′, U9 2 + 3, U10 1, U11 1, U12 2, U13 2, U14 2. The three new findings at the end are accepted as recommended: in a verbless body the last `/ɡ/` word is the predicate, the `gul hual` parser fix goes in U8's unit, and the resume gloss is a small fix after U12.

**U2. clause-sequence.md: what `xun` denies (G1b).** (1) `A xun B` = A, and after it B does not happen: a second way to say `A xan B vul`. (2) B was the expected next step after A, and it did not come: the sentence claims the expectation too. (3) Only the order is denied: B did not follow A, and may have come first, which overlaps `xuon`. **Research:** the *parallels the `u` set join* reason does not hold: `xul` denies both clauses (*neither*), and `xun` asserts A. The stronger reason is that expectations already have their own words: `uom` *contrary to* with a channel or plan (contrary-to.md:84), `thezem` *although*, MIRATIVE `themem` (mirative.md), and `thelom` *not yet*. Option 2 would put a second expectation claim inside a join, where none of those can grade or own it. The table, the gloss `x-and-then-not` and the page's example all state option 1 already, and a second way to say `A xan B vul` is no cost. **Recommendation:** (medium) option 1. Whatever the ruling, the reader must carry the denial (a reader bug, logged with the plan).

**U7. very-and-slightly.md: move the page earlier (D4 (c)) (G4, G2).** (1) Move it into beginner *Counting and comparing*, just before comparatives.md. Its short-reply paragraph and three Practice items move to fill-ask-jobs.md#short-replies, and comparatives.md uses `wamezem` for *slightly more*. (2) The same, but at the end of *Pointing and describing*, with the other describing words. (3) Keep it where it is. comparatives.md drops *slightly* from its heading, and *slightly more* goes on very-and-slightly.md. (4) Split it: the five-word table joins clause.md#adjective-detail-w, and `haburom` stays on an intermediate page. G2 also found D4 (a): `zazozon zalazun zol wamezem gamahum.` passes the learning-order check at comparatives.md#degree, so comparatives.md could introduce `wamezem` in place, as it already does `wohalal`, with no move. **Research:** the page passes learning-levels.md's Beginner gate. Corpus: *very*, *a bit* and *completely* are first-conversation English, and `welazem` is already Beginner. Usable: one slot already taught, five words. Slice: the table alone. The same doc says to prefer the earlier band when a later one "would leave Beginner examples unwritable", which is comparatives.md's *slightly more*. Option (a) teaches one word in place and leaves the other four in Intermediate against that gate. No Beginner page between left-bound-adjectives.md and numbers.md uses a degree word in its English (only spans.md and hooks.md, as loan or aside examples), so options 1 and 2 cost the same edits. **Recommendation:** (medium-high) move it into Beginner. Option 1 keeps the words next to their first use; option 2 puts them with the other describing words. Choosing between the two is a matter of taste.

**U10. fill-ask-roles.md: a reported question (`derl` + blank in a statement) (G4b).** (1) `derl` owns its blank in a statement too: `zazozon vanam derl zar vowurol.` = *Azozon knows who walks* (a reader change). The cost is that *whether someone walks* under `derl` loses `zar` and needs another form. (2) The parser stands: in a statement, `derl zar` is *whether someone walks*. fill-ask-roles.md drops the reported-question sentence, and a reported *who* has no form yet. **Research:** the page's reason does not depend on the outer act: "`derl` (*whether*) is itself question-like, so its blank belongs to it" (fill-ask-roles.md:94). The cost is smaller than the row says. *Whether anyone walks* is `derl zer vowurol` (`zer` *anyone*, which parses as `z-anything` under `derl` and `z-any` under `yel`), the same form a yes/no question already uses, because `zar` under `yel` is already a blank. **Recommendation:** (medium-high) option 1, one rule for `derl` under any act.

**U11. resume-sense.md: does `dugowur` mean *the quiet one* or *that quality* (G4c)?** (1) Always *that quality*, like verb → noun (*that action*, not the doer); *the quiet one* uses a role pointer or the name. (2) Always *the quiet one*, and *that quality* has no recast. (3) Both, and context decides, as the page says now. No pin helps, because `-rm` reaches the root's own `-m` sense. **Research:** every other recast on the page's table names the antecedent itself in a new role, and verb → noun says "the doing, not the doer". *The quiet one* already has a form on the same page, its *English one* rule: `dar` plus the resume on `/ɡ/` (`zalazun dar gugowur vayebel.` parses as `[d-something | g-←quiet]`, *sees one that is quiet*). So option 1 loses no meaning. **Recommendation:** (medium-high) option 1.

**U12. collectives.md: does plain `-r` after a collective verb stay collective (G4c, new)?** (1) Plain `-r` resumes the whole act, collective included, and `-rx` says so explicitly. (2) Plain `-r` resumes only the action, leaving collective or not open, and `-rx` keeps it collective. **Research:** a plain resume does not copy marking after the stem. can-and-cant.md:55: "A plain resume (`vowuror`) would drop the *can*", and *so can I* writes the `x` + vowel again (`vowuroxar`). Collective `-x` is the same kind of marking, and with no verb `-x` the page already leaves *together or separately* open (collectives.md:69). The glosses disagree today: `vozuyer` glosses `v-←sing-x` and `vozuyerx` `v-←sing-x-x` (a gloss small fix whatever the ruling). **Recommendation:** (medium-high) option 2.

**Found in the research pass (new):**

- *Gloss:* a plain `-r` resume of a collective verb carries the antecedent's `-x` in its gloss, and `-rx` doubles it (U12). **Recommendation:** a small fix after the U12 ruling. Under option 2, `vozuyer` glosses `v-←sing` and `vozuyerx` glosses `v-←sing-x`.
