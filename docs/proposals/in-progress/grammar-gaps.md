# Grammar gaps, verbless replies and the depiction relation

**Status:** IN PROGRESS, 2026-12-01; phase 1 under way. Merged on 2026-12-01 from four ideas: `grammar-gaps.md` (this file), `verbless-sentences.md`, `depiction-relation.md` and `open-cell-readings.md`. The last had nothing left (its leftovers are `reading-realizer.md` U16b and U17b). The three others are deleted, and their content is in this file. **User decisions** (all 2026-12-01). *From grammar-gaps:* (D2) realizer items go to `reading-realizer.md`. (D3) default items go to `unsure-defaults.md`. (D4) forward references are triaged as in the [rule digest](#rule-digest). (D5) the agent-settle rule. (D6) the audit ran before planning ([Audit findings](#audit-findings)). (D7) this proposal owns the rewrite's two open decisions (the one-noun reply and `gebem gahum`). (D8) only a ruling that adds a reading or allows a new form gets a checkpoint item. (D9) this work closes before `grammar-newcomer-rewrite.md` continues, and the rewrite logs no new gaps meanwhile; this supersedes D1. (D10) every audit recommendation is accepted, except the 14 under [Rulings U1 to U14](#decisions-for-the-user). (D11) those 14 are accepted as the research pass revised them: U1 1 (with 3 as its reason), U2 1, U3 1, U4 1, U5 2, U6 1, U7 1 (just before comparatives.md), U8 1′, U9 2 + 3, U10 1, U11 1, U12 2, U13 2, U14 2, plus the pass's three new findings. *From verbless-sentences:* a reply with nothing before it gets no **Fix it** item on `fill-ask-jobs.md`. A lone `vul.` after a sentence carries that sentence in with a denial. The verbless-list branch of `fragment()` in [`translate-helpers.ts`](../../../src/interpret/translate-helpers.ts) stays. A lone `vul.` after a verbless claim denies the claim's predicate alone (V1). *At this merge, under "accept all recommendations":* depiction Q1, a dedicated root; Q2, an of-relation. The verbless redesign's seven *Decided by agent* entries (2026-11-30 to 2026-12-01: taught standalone verbless bodies are not short replies; a sentence-final `/ɡ/` after a closed list is the predicate; a lone clause join keeps its standalone reading; a reply tied to a blank is `reading.blankAnswer`; a lone `/w/` reply whose host is a `/th/` word brings that word in; a hinge or hook whose stand-in clause is the whole body is a short reply (`shortReplyNoSentence`); a reply to an asked `/w/` restrictor is that word alone) are accepted as they landed. *Later on 2026-12-01:* depiction Q3, *what a work is about* gets a separate relation, written up as the idea `subject-matter-relation.md`; depiction covers only what a work shows. **Decided by agent:** 2026-12-01, `sequenceSeries` also rejects `xuen`, `xaon` and `xoen` between clauses, beside the ruled `xon` / `xuan`: unassigned-reserved.md lists the five as one open entry, the ruling's reason (a parse with no meaning teaches one) holds for each, and the entry stays open (high, not flagged; code in `60798331`). **Style base rev:** `97441608`.

**Related:** the grammar pages each unit names, [unassigned-reserved.md](../../meta/unassigned-reserved.md), [design-decisions.md](../../meta/design-decisions.md), [interpreter.md](../../meta/interpreter.md), [solver.md](../../meta/solver.md), [realizer.md](../../meta/realizer.md), [read-ageben.md](../../meta/procedures/read-ageben.md), [lexicon.md](../../meta/procedures/lexicon.md), [drill-generation.md](../../meta/procedures/drill-generation.md), [restructure-sittings.md](../../meta/procedures/restructure-sittings.md), [`data/lexicon-published.csv`](../../../data/lexicon-published.csv), [`data/lexicon-overlays.csv`](../../../data/lexicon-overlays.csv), `src/parse/`, `src/interpret/`, `src/realize/`. Earlier run state: `docs/proposals/run-state/verbless-sentences-redesign/`, `docs/proposals/run-state/verbless-sentences/`, `docs/proposals/run-state/open-cell-readings/`.

**Depends on:** none. **Order:** runs before `grammar-newcomer-rewrite.md` resumes (D9). `reading-realizer.md` and `unsure-defaults.md` hold the items moved out under D2 and D3; neither has to land first.

**Design authority:** exactly the forms and readings listed under [What changes](#what-changes): six new rejections, three forms newly read as sentences or accepted, the readings table, one new of-relation with three new roots, and very-and-slightly.md moving to Beginner. Agent-settled rows in [Audit findings](#audit-findings) state what the parser and the other pages already say; they change no reading.

## Problem

While rewriting pages for newcomers, the writers of `grammar-newcomer-rewrite.md` logged points no grammar page states: a reading the docs never fix, two pages that disagree, an example that cannot be written yet, a parser answer no page reports. An audit split them into about 150 rows ([Audit findings](#audit-findings)). A learner who reaches one of these points finds no answer, or two answers.

Three reply shapes still read the way they did before the verbless-sentences redesign, so the tools disagree with the grammar on them, and the `reading` printout flattens a whole-list denial ([V1 to V4](#verbless-reply-items)).

Ageben has no way to say who or what a picture shows (*a photo of us*, *a drawing of the house*), and in consent sentences nothing says why a depicted person's yes matters ([depiction](#depiction-relation)).

## Goals

- Every audit row is resolved where its verdict or ruling says: a statement, an example, a fix, or a parser or reader change with its grammar edit.
- The reader, solver and printout agree with the grammar on the four verbless reply shapes.
- *A photo of X* has a form: an of-relation with its own root.
- Each ruling that adds a reading or allows a form gets a checkpoint item (D8), and so does the depiction relation.
- The tree ends green, with nothing left on a **generate** row.

## Non-goals

- Realizer items (`reading-realizer.md`, D2) and *which form when unsure* items (`unsure-defaults.md`, D3).
- The style review of this work's prose. It waits until `grammar-newcomer-rewrite.md` is done ([closing](#closing)); each prose unit self-checks against the [doc-style checklist](../../meta/doc-style.md#checklist).
- *A book about X*: a separate relation, in `subject-matter-relation.md` (depiction Q3). 6d teaches depiction only for what an image, model, recording or imitation shows, and says nothing about *about*.
- Logging new gaps while this runs (D9). A gap found mid-run is written up in the unit's report and goes to the user at the phase's end.

## Design

### What changes
<a id="what-changes"></a>

The full reason for each change is in its audit row, or under [Rulings U1 to U14](#decisions-for-the-user). The unit that makes each change is in brackets.

**Rejected** (parser error, `unassigned-reserved.md`, near miss on the page):

- a plain `/ɡ/` word at the start of a sentence, with no noun before it (`gonumul zodozel vowurol.`); use `glonumul` (left-bound-adjectives.md) [1a]
- `xon` / `xuan` between clauses; the error points to clause-sequence.md#clause-sequence, and the entry stays *open* [1a]
- an `/x/` stand-in (`xarl`, `xorl`, `xerl`, `xurl` and the `-rm` forms), with a design-decisions.md entry giving the reason stand-in-vowels.md states [1a]
- a `/w/` word between a tie and its adjective (U3), with a design-decisions.md entry [4a]
- a hook after a list item that is not the last, with a design-decisions.md entry (list-structure.md) [4a]
- a bare `gorem` with no `bl-` word (label-reach.md) [4a]

**Newly accepted or read as a sentence:**

- `gul hual` on a kind word, in the order hedge, kind, `gul`, `hual`, as on a verb (`zazozon waburom godozel gul hual.`); `gul hual` is a second way to say `hal` (U8 1′) [4a]
- `wubam` before the `a` join word of either list (list-structure.md) [4a]
- `gebem gahum` after a noun as the predicate; `gebem` right before `gahum` is part of one hinge and shares its `bl-` partner (U13) [3a]

**Readings:**

| Form | Reading | Page | Unit |
|------|---------|------|------|
| verbless noun + two or more bare `/ɡ/` words | the last `/ɡ/` word is the predicate; earlier ones describe the noun (`zodozel gonumul gelazem.` *an angry dog is big*; *a dog is angry and big* is `… gal.`); sakes.md's `zanal godethur guwathal.` gains `gal` | predication.md, sakes.md | 3a |
| a lone `vul.` after a verbless claim | denies the claim's `/ɡ/` predicate (`zodozer gelazem. vul.` = `zodozer gelazem gul.`) (V1) | fill-ask-jobs.md | 1b |
| a closed adjective list `… gal` | the same claim as the bare row, the qualities taken as one list; `gam` adds *(and possibly more)* (U1) | joins.md | 1d |
| `A xun B` | A, and after it B does not happen: a second way to say `A xan B vul` (U2); the reader carries the denial | clause-sequence.md | 5c |
| `ganem` on any noun | the noun stands or acts for B (U4) | relations.md | 3c |
| a hand-built `x` spelling of a listed pair | the literal pairing, not the familiar kind (U5) | compounds.md | 3c |
| a reach vowel on a `/z/`, `/d/`, `/b/` or `/h/` content word | how far the noun's label, the event or the manner holds (U6) | label-seams.md | 3d |
| any `/w/` degree word before a kind word | grades how well the kind fits | label-reach.md | 4a |
| `gorem … gul` | *not basically the same* | label-reach.md | 4a |
| `?` after stacked act words | follows the sound: rhetorical stacks gain `?`; a fill-ask body takes it on the fill-ask word (`yel yal ?zar …`) (U9) | more-turn-words.md | 4b |
| `derl` + a blank, under any act | `derl` owns the blank: `zazozon vanam derl zar vowurol.` *Azozon knows who walks*; *whether anyone* is `derl zer` (U10) | fill-ask-roles.md | 5c |
| `dugowur` (adjective `-r` noun) | always *that quality*; *the quiet one* is `dar` + `gugowur` (U11) | resume-sense.md | 5b |
| plain `-r` after a collective verb | resumes the action only; collective stays open, and `-rx` keeps it (U12) | collectives.md | 5b, gloss 2a |
| DEDUCED + `th#N` | premises known only from reports; INTUITION takes no `th#N` (U14) | evidentiality.md | 4c |
| a one-noun reply | a citation answers a who/what blank on `/z/` or `/d/`; a reply that keeps its letter is also right after any blank | questions.md, fill-ask-jobs.md | 1b |
| no `/z/` | claims nothing about who acted, so it also fits *I don't know who* | no-subject.md | 1c |
| `-r` role word with no matching event | an event the listener is assumed to know | roles.md | 3c |
| `zwudayebel` | *someone seen*: a role compound's stem takes the root's verb sense | roles.md | 3c, gloss 2a |
| `hodaxol` + a multi-root activity | one construction for both `#ability-fallback` uses | can-and-cant.md | 3d |
| `thahul` + a thing noun | parses; a self-defeating usage, stated as such | fault.md | 3b |
| *always except when it rains* | claims nothing about the excepted times | restrictors.md | 3b |
| `zawan` after a period-closed call | the one called, until the next call | sentence-linkers.md | 2d |
| a sentence linker | keeps the act (*only* dropped) | sentence-linkers.md | 2d |
| `hahom` with no degree word | a plain result in the same sentence | more-hinges.md | 2d |
| `hahom` + a `bl-` event noun | names the result event (`hahom blezuvel`) | more-hinges.md | 2d |
| `govam` | the thing's purpose, held by no one's mind | more-hinges.md | 2d |
| a two-vowel hook + `-n` (`aon`) | names the phrase, as `en` does | proper-names.md | 4b |
| `zazozon gazabanan.` | the `-m` / `-n` contrast moves to proper-names.md#countries-traditions | predication.md, proper-names.md | 4b |
| a stance word inside a dependent | belongs to the inner sentence's content | word-reach.md | 4c |
| `dar` + a `/ɡ/` resume, then more `/ɡ/` words | every `/ɡ/` right after `dar` attaches to `dar` | resume-sense.md | 4a |
| `zayam` | the noun *co-participation* only; collectives.md drops the clause | collectives.md | 5b |
| `wohalal` | comparatives.md says *far* / *much*; very-and-slightly.md's *extremely* is sized to a gap | comparatives.md, very-and-slightly.md | 5a |

**New relation and roots:** a depiction of-relation on `/ɡ/` and `/h/`, from a dedicated root ([depiction](#depiction-relation)) [2c, 6d]; a named-scale root and a named-standard root for proper-names.md's `/w/` + `-n` and `/h/` + `-n` examples [2c, 4b].

**Band move:** very-and-slightly.md moves into Beginner *Counting and comparing*, just before comparatives.md. Its short-reply paragraph and three Practice items move to fill-ask-jobs.md#short-replies, and comparatives.md writes *slightly more* with `wamezem` (U7) [5a].

### Verbless reply items
<a id="verbless-reply-items"></a>

From `verbless-sentences.md`. The redesign is owned by [predication.md](../../grammar/beginner/predication.md), [fill-ask-jobs.md § short replies](../../grammar/beginner/fill-ask-jobs.md#short-replies), [interpreter.md](../../meta/interpreter.md) (Reader rules 9), [realizer.md](../../meta/realizer.md), [solver.md](../../meta/solver.md) and [design-decisions.md](../../meta/design-decisions.md) (D-79 to D-81). V1 and V4 were probed on 2026-12-01; V2 and V3 are from the follow-up run's notes and have not been probed.

- **V1. A lone `vul` after a verbless claim** (`zodozel gelazem. vul.`) keeps its old `vul()` reading. Give the reader a denied verbless claim: the carried-in claim with its predicate wrapped in the reply's `u` list, through the same `deny()` in [`read-reply.ts`](../../../src/interpret/read-reply.ts) that wraps a verb. A carried `gul` is the one the reply's `vul` replaces (agreement), and a joined predicate is wrapped whole, as `zahelan vowurol veruvol val. vul.` reads `vul(list val(vowurol, veruvol))`. The solver's program must match the written form: `zodozer gelazem. vul.` as `zodozer gelazem gul.`, `zodozer gelazem gul. vul.` the same, and `zalazun gorel blazozon. vul.` as `zalazun gorel blazozon gul.` (the `/ɡ/` word with its `bl-` word is the one item). The realizer writes it back as `vul.` after the claim. **Grammar edit:** fill-ask-jobs.md#short-replies and its agent summary say a lone `vul` is the sentence before "with its verb denied"; add that after a claim it denies the `/ɡ/` word, with an example such as `zodozer gelazem. vul.` (*The dog is big.* *It isn't.*). Why the predicate alone: the reader already builds the verbal case as a `u` list on the verb, and a denial of a whole clause has no written form.
- **V2. A `/w/` reply after a clause join whose gradable word sits in an earlier member** (`zazozon vowurol hadurom xam zalazun veruvol. welazem.`): the reader puts `welazem` over the whole clause, and the parser and reader disagree on the host. Make the reader's `/w/` host search walk the join's members the way the parser's host count does, counting across **all** members: when two members each hold a gradable word, D-80 rejects the reply (`wReplyHostless`), and the reader must not pick one.
- **V3. A stand-in that hosts a pronoun** (`zazozon vowurol. herom blarl.`) is a `noRule overlay:clause_hinge:*:while` gap in the solver: its link has no `to`. Let the link take the pronoun's antecedent as its `to`, then add the solver row for the `while` hinge, classified from the section that teaches it (the coverage test enforces the row).
- **V4. The `reading` printout flattens a whole-list denial.** `zodozer gelazem gamahum gal gul.` (*not both*) prints as `pred list gul(gelazem, gamahum)`, the same as `zodozer gelazem gamahum gul.` (*neither*). The reader and solver are right (`notall(...)` against two `neg(...)` facts); only `formatTerm` in [`cli.ts`](../../../src/interpret/cli.ts) (case `"list"`) is wrong. Print a list by its `parts`, so a whole-list denial shows as `gul(list gal(gelazem, gamahum))`. V1 builds this shape, so V4 lands with it.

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

**Probes the orchestrator runs before briefing** (one `reading.mjs probe` file per phase, results pasted into the briefs, [step 16](../../meta/procedures/proposals.md#running-with-subagents)): phase 1, V1's and the one-noun reply's shapes; phase 3, the verbless noun + two `/ɡ/` corpus (`find.mjs`) and the G3 rows its unit notes flag; phase 4, `gul hual` and `aon` after `en`; phase 5, G4c's `dar` example on a topic noun.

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

### Phase 1: first parser rejections, short replies, Beginner statements

The wave's files are disjoint: 1a edits `src/parse/` and three pages, 1b edits `src/interpret/` and `src/realize/` and two other pages, and 1c and 1d edit six and two other pages. No unit reads another's output.

**1a Parser rejections I.**
Agent `proposal-worker`, `model: opus`, effort `high`.
Items, with the audit row named by its heading: *left-bound-adjectives.md: a plain `/ɡ/` word at the start of a sentence* (accepted 1: reject it; near miss with `glonumul`); *clause-sequence.md: parser accepts `xon` / `xuan` between clauses* (accepted 1: reject, error to `#clause-sequence`, entry stays open); *stand-in-vowels.md: Stand-ins are not joins gives no reason* (accepted 1: reject the `/x/` stand-ins; the page states the reason, and design-decisions.md records it); *clause-sequence.md: `-n` on join vowels other than `xan`* (agent-settled statement); *clause-sequence.md: what `xun` denies* (U2 1: confirm the table, gloss and example state it; the reader fix is 5c's). Each rejection gets a test, and any existing example or Practice item that used a rejected form is rewritten.
**May edit:** `src/parse/` and its tests, [left-bound-adjectives.md](../../grammar/beginner/left-bound-adjectives.md), [clause-sequence.md](../../grammar/beginner/clause-sequence.md), [stand-in-vowels.md](../../grammar/intermediate/stand-in-vowels.md), `unassigned-reserved.md`, `design-decisions.md`.

**1b Reader: short replies.**
Agent `proposal-worker`, `model: opus`, effort `high`.
Items: V4, then V1 (with the fill-ask-jobs.md edit and the realizer write-back), then V2; *questions.md / fill-ask-jobs.md: one-noun reply that keeps its letter* (accepted option 4: questions.md scopes the citation to who/what blanks on `/z/` and `/d/`; fill-ask-jobs.md accepts the letter-keeping reply after any blank and drops *answers nothing*; the reader reads both); *fill-ask-jobs.md: why `hewem` takes `blar` while hooks take `bar`* (agent-settled). The brief carries the orchestrator's probe of V1 and the one-noun reply.
**May edit:** `src/interpret/`, `src/realize/` and their tests, [fill-ask-jobs.md](../../grammar/beginner/fill-ask-jobs.md), [questions.md](../../grammar/beginner/questions.md), `interpreter.md`, `realizer.md`, `solver.md`.

**1c Beginner statements I.**
Agent `proposal-worker`, `model: fable`, effort `high`.
Items (G1 rows): phonology.md, *no letters p, k, s, f*, *consonant table is in alphabet order*, *a consonant inside a word … vs place-name clusters*; word-endings.md, *`-m` on a root with no published abstract*; clause.md, *a plain sentence with no `/th/` word* and *whether a name … takes part*; no-subject.md, *leaving out `/z/`* (accepted 1, stated); dependents.md, *a stance word alone does not fill `blarl`* (with exceptions per (b)) and *time-sense since* (D4 (b): hooks.md comes later, so dependents.md drops its promise or names hooks without a link, since stage pages never link forward); causation.md, *the whether swap test* (the statement goes on dependents.md, and causation.md links to it); root-tails.md, both rows.
**May edit:** [phonology.md](../../grammar/beginner/phonology.md), [word-endings.md](../../grammar/beginner/word-endings.md), [clause.md](../../grammar/beginner/clause.md), [no-subject.md](../../grammar/beginner/no-subject.md), [dependents.md](../../grammar/beginner/dependents.md), [causation.md](../../grammar/beginner/causation.md), [root-tails.md](../../grammar/beginner/root-tails.md).

**1d Pronouns and joins.**
Agent `proposal-worker`, `model: fable`, effort `high`.
Items: pronouns.md, *what `wu` adds (finished)*; joins.md, U1 (with option 3 as its reason: `gal` is the fence that nesting and `wubam` need), *why a group has to come last, and the `-n` on `xan`* (D4 (a), `xal`). (*A `-l` or `-m` join with no items* is already answered and needs no edit.)
**May edit:** [pronouns.md](../../grammar/beginner/pronouns.md), [joins.md](../../grammar/beginner/joins.md).

### Phase 2: glosses and small parser fixes, solver fixes, new roots, linkers and hinges

2a edits `src/parse/` and gloss lines on five pages, 2b edits `src/interpret/`, 2c edits the published lexicon, and 2d edits four pages that none of the others touch.

**2a Parser small fixes and glosses.**
Agent `proposal-worker`, `model: opus`, effort `high`.
Items: *predication.md: `/ɡ/`-after-verb error links to #classification*; *parser: `hookStandIn` comment*; *word-endings.md: `--at word-endings.md#abstract-m` flags bare citations* (home the bare-citation constructions at `#concrete-l`); *Small fix: special-values.md `g+3e` / `g#3e` glosses*; resume glosses: *`zodozerm vowurol.` glosses `z-←dog`*, *`/w/` resume glosses the root's `/ɡ/` sense*, *`-rx` on `/v/` and `/ɡ/` glosses a doubled `-x`*, and the U12 gloss (a plain resume copies no marking after the stem: `vozuyer` → `v-←sing`, `vozuyerx` → `v-←sing-x`); the plurality.md orchestrator check (by the same rule, `zazozor` after `zazozonx` glosses `z-←Azozon`); *roles.md: no `-l` undergoer of see* (the gloss half: `zwudayebel` → *someone seen*).
**May edit:** `src/parse/` and its tests; the gloss lines the morph-gloss lint flags on [resume-sense.md](../../grammar/intermediate/resume-sense.md), [collectives.md](../../grammar/intermediate/collectives.md), [roles.md](../../grammar/beginner/roles.md), [plurality.md](../../grammar/beginner/plurality.md), [special-values.md](../../grammar/advanced/special-values.md), glosses only.

**2b Solver and reader fixes.**
Agent `proposal-worker`, `model: opus`, effort `high`.
Items: V3; *Small fix: Solver A11, `-ln` name*; *Solver A12, tired Azozon before the verb*; *Solver A12, negative question answers*; *reader: `thewathumum blalazun.`* (a `bl-` word after an `e`, `o` or `u` feeling word is the urge landmark); *Small fix: read.test.ts title*; restrictors.md *always except* (accepted 1): confirm the solver claims nothing about the excepted times, and fix it if it does.
**May edit:** `src/interpret/` and its tests, `interpreter.md`, `solver.md`.

**2c New roots.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
Follow [lexicon.md](../../meta/procedures/lexicon.md) (adding a root, seeds, `core`). Coin three roots with `npm run convert-word`: the depiction root (abstract `-m` sense *depiction*, what an image or model shows, with a concrete seed such as a framed portrait, per [emoji seed policy](../../meta/procedures/lexicon.md#seeds-concrete-senses-and-pictographs)); a named-scale root (*Scoville*-like) and a named-standard root, for proper-names.md's `/w/` + `-n` and `/h/` + `-n` examples. Lexicon choices are autonomous; report each with its spelling. No overlay rows yet (6d adds them with the section their anchor names).
**May edit:** `data/lexicon-published.csv`, and any file `convert-word` or the lexicon procedure writes for a new row.

**2d Linkers, hinges and polar words.**
Agent `proposal-worker`, `model: fable`, effort `high`.
Items (G4b, G4c rows): polar-inventory.md, all three rows; sentence-linkers.md, *a topic word's `-l` / `-m` / `-n`*, *`-r` on a linker*, *`yaol` with a goodbye*, *a period-closed call and `zawan`* (accepted 1); topic.md / sentence-linkers.md, *only a linker keeps the act* (accepted 2: drop *only*, no forward link); topic.md, *a topic word keeps the prior speech act* (the example); more-hinges.md, *`hahom` with no degree word* (1), *`xahom` against `hahom blarl`*, *`hahom` with a `bl-` noun* (1, with `blezuvel`), *whose aim `govam` names* (1).
**May edit:** [polar-inventory.md](../../grammar/intermediate/polar-inventory.md), [sentence-linkers.md](../../grammar/intermediate/sentence-linkers.md), [topic.md](../../grammar/intermediate/topic.md), [more-hinges.md](../../grammar/intermediate/more-hinges.md).

### Phase 3: verbless predicates, Beginner statements II

3a is the wave's only code unit and may edit both code directories; 3b to 3d edit disjoint pages, none of them 3a's.

**3a Reader: verbless predicates and `gebem gahum`.**
Agent `proposal-worker`, `model: opus`, effort `high`.
Items: the research-pass finding *reader, verbless noun + two `/ɡ/` words* (the last `/ɡ/` word is the predicate; predication.md states it beside its rule that a `/ɡ/` word inside a longer sentence describes its noun, with the bare row against `… gal`); sakes.md:176 becomes `zanal godethur guwathal gal.`; U13 option 2 with the one-hinge statement (because-and-iff.md's table and its line 81 prose); *sakes.md: an example of `gegunum`* (`gegunum` plus a `bl-` word, with `zanal gegunum blazozon.`). The brief lists every docs example of a verbless noun + two bare `/ɡ/` words that the orchestrator's `find.mjs` run found, with the reading each now gets; an example whose meaning changes is rewritten.
**May edit:** `src/interpret/`, `src/parse/`, `src/realize/` and their tests; [predication.md](../../grammar/beginner/predication.md), [sakes.md](../../grammar/beginner/sakes.md), [because-and-iff.md](../../grammar/intermediate/because-and-iff.md), and the pages the brief lists from the `find.mjs` run; `interpreter.md`, `realizer.md`, `solver.md`, `unassigned-reserved.md`, `design-decisions.md`.

**3b Beginner statements II.**
Agent `proposal-worker`, `model: fable`, effort `high`.
Items (G2 rows): spans.md, all four (the `th(hugowul)` row by accepted 1, which settles the `th(…)` / `h(…)` row; *said aloud* is already answered, but the row's new conflict, the speech claim for `@`, is dropped from proper-names.md:233 per the accepted G2 row); fault.md, both (`thahul` by accepted 2); restrictors.md, both (*always except* by accepted 1); here-there.md, both; already-still-yet.md; digit-strings.md, all four (D4 (b) for the `-r` and shorthand rows puts the example on the later page the row names, and the `herom` row's small fix writes *a `bl-` word*).
**May edit:** [spans.md](../../grammar/beginner/spans.md), [fault.md](../../grammar/beginner/fault.md), [restrictors.md](../../grammar/beginner/restrictors.md), [here-there.md](../../grammar/beginner/here-there.md), [already-still-yet.md](../../grammar/beginner/already-still-yet.md), [digit-strings.md](../../grammar/beginner/digit-strings.md), [proper-names.md](../../grammar/intermediate/proper-names.md) (line 233 only), and the later page each D4 (b) row names, which the orchestrator writes into the brief and which must not be on 3a, 3c or 3d's list.

**3c Relations, roles, compounds, social ties.**
Agent `proposal-worker`, `model: fable`, effort `high`.
Items (G3 rows): relations.md, all four (U4 for `ganem`; *as if* by D4 (b) to the later page); roles.md, all six (*`-r` with no matching event* 1; *`-l` undergoer of see* 1, the prose half, since 2a fixed the gloss); compounds.md, all four (U5 option 2 with the reason in its Fix it; *no `-n` or `-r` join* 1: drop the sentence; `zezalal` → `zerulalogobal`); social-ties.md, all four. The brief carries the orchestrator's probe of the forms the G3 rows' unit notes flag.
**May edit:** [relations.md](../../grammar/beginner/relations.md), [roles.md](../../grammar/beginner/roles.md), [compounds.md](../../grammar/beginner/compounds.md), [social-ties.md](../../grammar/beginner/social-ties.md), and the later pages the D4 (b) rows name (from the brief, not on 3a, 3b or 3d's list).

**3d Seams, intention, ability, firm and soft, feelings.**
Agent `proposal-worker`, `model: fable`, effort `high`.
Items (G3 rows): label-seams.md (U6); intention.md, *the `/h/` map-root rejection is not taught*; can-and-cant.md, *`#ability-fallback`'s two uses* (1, `hodaxol`); firm-soft.md, *whether `yam` and MAY combine*; questions.md / firm-soft.md, *what `yael` answers* (D4 (b)); how-you-feel.md, all three (the third is already answered).
**May edit:** [label-seams.md](../../grammar/beginner/label-seams.md), [intention.md](../../grammar/beginner/intention.md), [can-and-cant.md](../../grammar/beginner/can-and-cant.md), [firm-soft.md](../../grammar/beginner/firm-soft.md), [how-you-feel.md](../../grammar/beginner/how-you-feel.md), [questions.md](../../grammar/beginner/questions.md) (the `yael` promise only).

### Phase 4: parser rejections II, Intermediate and Advanced statements, Claritish

4a is the wave's only code unit. 4b, 4c and 4d edit disjoint pages, and none of them is on 4a's list. 4b needs 2c's roots and 3a's predication.md, both landed.

**4a Parser II: label reach, ties, lists, `dar`.**
Agent `proposal-worker`, `model: opus`, effort `high`.
Items: label-reach.md, U8 1′ (the `gul hual` parser fix and the order hedge, kind, `gul`, `hual`), *which `/w/` words hedge a kind word* (1), *`gorem` with `gul`, or with no `bl-` word* (1 and b: reject bare `gorem`); comparatives.md, U3 (reject; design-decisions.md entry); list-structure.md, *a hook after a non-final list item* (1: reject; Pick one 2's wrong option becomes *not a sentence*) and *`wubam` on the earlier list* (1: the table's Where row says either list); resume-sense.md, *a second `/ɡ/` after `dar` + `/ɡ/` resume* (1: the parser and reader attach every `/ɡ/` right after `dar` to `dar`; the page states it).
**May edit:** `src/parse/`, `src/interpret/` and their tests; [label-reach.md](../../grammar/intermediate/label-reach.md), [comparatives.md](../../grammar/beginner/comparatives.md), [list-structure.md](../../grammar/intermediate/list-structure.md), [resume-sense.md](../../grammar/intermediate/resume-sense.md) (that statement only); `interpreter.md`, `unassigned-reserved.md`, `design-decisions.md`.

**4b Phonotactics, names, chains, turn words.**
Agent `proposal-worker`, `model: fable`, effort `high`.
Items (G4 rows): phonotactics.md, all three; proper-names.md, *extra-noun `-n` in the hook row* (1, with an `aon` example; its English names the phrase as a title), *no `/w/` + `-n` or `/h/` + `-n` example* (1, with 2c's roots), *`zebahel gazozon.` doubles as a Practice answer*; predication.md, *what `zazozon gazabanan.` means* (accepted 3: predication.md drops the `-n` contrast and changes the Pick one's wrong option; proper-names.md#countries-traditions takes `gazabanan` beside `gazabanam`); longer-chains.md; more-turn-words.md, *Compare-with names `!`* and U9 (2 + 3); *Small fix: tone-marks.md Fix it wording* (the grammar page).
**May edit:** [phonotactics.md](../../grammar/intermediate/phonotactics.md), [proper-names.md](../../grammar/intermediate/proper-names.md), [predication.md](../../grammar/beginner/predication.md), [longer-chains.md](../../grammar/intermediate/longer-chains.md), [more-turn-words.md](../../grammar/intermediate/more-turn-words.md), [tone-marks.md](../../grammar/intermediate/tone-marks.md).

**4c Knowing, ranges, reach, special values.**
Agent `proposal-worker`, `model: fable`, effort `high`.
Items (G5 rows): evidentiality.md, U14 option 2 and both example rows; ranges.md, all three (the `oen` example's English names the range as a title, per the orchestrator check); word-reach.md, *doubting the inner sentence of a dependent* (1), *a channel in a question*, *Small fix: word-reach.md holder row* (the holder-versus-none row is already answered); special-values.md, *`vrawal` / `vramowal`*; *Small fix: hook-compounds.md syllable italics*; *Small fix: hooked-joins.md Fix it 1*.
**May edit:** [evidentiality.md](../../grammar/intermediate/evidentiality.md), [ranges.md](../../grammar/intermediate/ranges.md), [word-reach.md](../../grammar/intermediate/word-reach.md), [special-values.md](../../grammar/advanced/special-values.md), [hook-compounds.md](../../grammar/advanced/hook-compounds.md), [hooked-joins.md](../../grammar/advanced/hooked-joins.md).

**4d Claritish lessons.**
Agent `proposal-worker`, `model: fable`, effort `high`.
Follow [claritish-style.md](../../meta/claritish-style.md) and [claritish-editor-data.md](../../meta/claritish-editor-data.md). Items (G1b rows): *wants-and-plans.md: what PLAN (and WANT) means in a question*; *decisions-and-tries.md: drop-in … for now / for good* (accepted 3); *feelings.md: an English strength word*; *tone-marks.md: leave the mark off …; the laughing cue* (accepted 2: a written laugh or wink is English's makeshift tone mark, so `%` replaces it; words that state the tone need no mark). Each needs no grammar-page ruling beyond what its row states; the lesson teaches it.
**May edit:** [wants-and-plans.md](../../grammar/claritish/wants-and-plans.md), [decisions-and-tries.md](../../grammar/claritish/decisions-and-tries.md), [feelings.md](../../grammar/claritish/feelings.md), [claritish/tone-marks.md](../../grammar/claritish/tone-marks.md), `data/claritish-triggers.csv`.

### Phase 5: very-and-slightly to Beginner, resume and collectives, `derl` and `xun`

5a edits the moved page, comparatives.md, fill-ask-jobs.md and the band registries; 5b edits two pages; 5c is the wave's only code unit, with one page. 5a needs 4a's comparatives.md and 1b's fill-ask-jobs.md; 5b needs 2a's glosses and 4a's `dar` rule.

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
Readings: predication.md, the verbless last-`/ɡ/` predicate; joins.md, U1; relations.md, U4.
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

None. Depiction Q3 was decided on 2026-12-01 (Status line).

## Audit findings
<a id="audit-findings"></a>

Run 2026-12-01, read-only, in eight units by reading order (G1, G1b, G2, G3, G4, G4b, G4c, G5); G1, G4 and G5 hit the tool-call cap and their remaining lines went to G1b, G4b and G4c, or a second pass. Each unit's rows are below as written, under its own heading. Every line of the *Gaps* list that seeded the audit has a row (the list was dropped at the merge, 2026-12-01); a line's *Left* or *partial* note in G1 or G4 is covered by the unit named there.

**Totals** (approximate, from the units' reports): about 150 rows. Already answered about 15, agent-settled about 70, needs user 46 (32 accepted under D10, 14 in [Decisions for the user](#decisions-for-the-user)), small fixes confirmed about 30 (several new), already fixed 3 (the phonology.md opening, `edge:force`, speech-manner.md's `!`). No row moved to `reading-realizer.md` or `unsure-defaults.md`.

### Orchestrator checks

- more-hinges.md, `hahom` with a `bl-` noun (G4b): the unit's `bluzuvul` is not a root. *Sleep* is `ezuve`, and `zazozon welazem gadamul hahom blezuvel.` parses as `[z-Azozon | [w-very | g-tired]] | [h-so-result | bl-sleep]`. Use `blezuvel` in option 1.
- proper-names.md, extra-noun `-n` (G4): `zazozon vehohel aon bovuvam.` parses as `z-Azozon | NAME[v-sit | using | b-year]`, so a two-vowel hook in `-n` names the phrase as `en` does. That supports option 1.
- ranges.md, `oen` (G5): the parse is `NAME[z-Azozon | through | z-Ahelan] | v-walk`, a named phrase. The row's English (*group*) is the unit's own reading; when the example is written, its English names the range as a title, per proper-names.md#titled-phrases, and does not add *group*.
- comparatives.md / very-and-slightly.md, `wohalal` (G2, new): comparatives.md:77 says *much*, very-and-slightly.md:26 says *extremely*. It feeds G4's degree-order row and the D4 (c) move; settle the two together.
- plurality.md (G1): after `zazozonx`, plain `zazozor` glosses `z-←Azozon-x`, while plurality.md:37 says it means Azozon alone. G1 rules the item *already answered* and reads the gloss as naming the earlier word; when the plan is written, check whether the gloss needs a small fix.
- G4c's rewrite of the `dar` example on a topic noun, and the G3 rows its unit notes flag, were not probed; the plan probes them in the batch for their unit.

### Accepted rulings

User, 2026-12-01 (D10): every recommendation in the audit is accepted, the agent-settled rows and the orchestrator checks above included, except the 14 rulings in [Decisions for the user](#decisions-for-the-user) at the end of this page. A *needs user* row in a unit's findings below is decided as its recommendation says unless it is listed there. The accepted rulings:

| Unit | Item | Accepted |
|------|------|----------|
| G1 | no-subject.md: leaving out `/z/` when you don't know who acted | 1: covers both |
| G1 | predication.md: `zazozon gazabanan.` | 3: move the `-m` / `-n` contrast to proper-names.md |
| G1 | left-bound-adjectives.md: a plain `/ɡ/` word first in a sentence | 1: no reading, parser rejects |
| G1b | decisions-and-tries.md: drop-in beside *for now* / *for good* | 3 |
| G1b | tone-marks.md: mark left off when the words show the tone; the *laughing* cue | 2 |
| G1b | questions.md / fill-ask-jobs.md: one-noun reply (moved from the rewrite) | 4: option 1 plus the letter-keeping reply after any blank |
| G1b | clause-sequence.md: `xen` *or maybe* | 1 |
| G1b | clause-sequence.md: parser accepts `xon` / `xuan` *(new)* | 1: reject |
| G2 | spans.md: `th(hugowul)` against plain `hugowul` | 1: replace the one-word example |
| G2 | fault.md: `thahul` with a thing noun | 2: a usage rule |
| G2 | restrictors.md: *always except* and the excepted times | 1: no claim about them |
| G2 | proper-names.md:233: a span's `@` said as `-n` *(new)* | drop the speech claim |
| G2 | comparatives.md / very-and-slightly.md: `wohalal` *(new)* | comparatives.md says *far* / *much*, the *extremely* degree word sized to a gap |
| G3 | roles.md: `-r` with no matching event | 1 |
| G3 | roles.md: no `-l` undergoer of *see* (`zwudayebel`) | 1 |
| G3 | compounds.md: no `-n` / `-r` join example | 1 |
| G3 | can-and-cant.md: `#ability-fallback` uses (`hodaxol`) | 1 |
| G4 | proper-names.md: extra-noun `-n` in the hook row | 1 |
| G4 | proper-names.md: `/w/` + `-n`, `/h/` + `-n` examples (needs lexicon roots) | 1 |
| G4 | label-reach.md: which `/w/` words hedge a kind word | 1 |
| G4 | label-reach.md: `gorem` with `gul`, or with no `bl-` word | 1 and b |
| G4b | sentence-linkers.md / speech-moves.md: `zawan` after a call | 1 |
| G4b | more-hinges.md: `hahom` with no degree word | 1 |
| G4b | more-hinges.md: `hahom` with a `bl-` noun | 1, with `blezuvel` |
| G4b | more-hinges.md: whose aim `govam` names | 1 |
| G4b | stand-in-vowels.md: parser accepts `xarl` | 1: no reading, with a reason |
| G4c | topic.md / sentence-linkers.md: *only* a linker keeps the act *(new)* | 2: drop *only* |
| G4c | resume-sense.md: Practice *Pick one* 2 | 2 |
| G4c | resume-sense.md: second `/ɡ/` after a `dar` + `/ɡ/` resume *(new)* | 1 |
| G4c | collectives.md: `zayam` | 1 |
| G4c | list-structure.md: a hook after a non-final item | 1 |
| G4c | list-structure.md: `wubam` on the earlier list | 1 |
| G5 | word-reach.md: a stance word inside a dependent | 1 |


### G1: phonology, word-endings, clause, no-subject, dependents, root-tails, pronouns (partial); Claritish four, plurality, predication, left-bound-adjectives, joins, questions / fill-ask-jobs, clause-sequence (Claritish four, questions / fill-ask-jobs and clause-sequence went to G1b; the rest is under G1 (continued))

#### phonology.md: lead says each letter has one pronunciation (small fix)
- **Anchor:** phonology.md#phonology
- **Kind:** Small fix
- **Evidence:** phonology.md:13 now reads "Each letter sounds the same every time, except that many consonants have a voiced and an unvoiced version, and the two count as the same letter."
- **Verdict:** *already fixed*.

#### phonology.md: no letters *p*, *k*, *s*, *f*
- **Anchor:** phonology.md#consonants
- **Kind:** State
- **Evidence:** phonology.md:85 says "think of *p*, *t*, *k*, *s* and *f* as other ways to say `b`, `d`, `g`, `z` and `v`", which implies but never says the letters are absent; :91 states only "Ageben has no `t`".
- **Verdict:** *agent-settled*: open :85 with "Ageben has no letters *p*, *t*, *k*, *s* or *f*:" before "English writes most of their unvoiced sounds with other letters", and let :91 keep only the `th` point. (Consistent with the 14-letter table and the parser's alphabet.)

#### phonology.md: consonant table is in alphabet order
- **Anchor:** phonology.md#consonants
- **Kind:** State
- **Evidence:** only the editor comment at phonology.md:66; letter-names.md:29 ("The first table is in alphabetical order. The ten letters that begin a digit syllable come first …") teaches the order, later.
- **Verdict:** *agent-settled*: after the table, add "The table is in alphabet order: the ten letters that start a digit come first, then `th`, `w`, `y`, `x` ([letter names](/letter-names#letter-names) gives the whole alphabet)." A pointer, not a forward-reference example.

#### phonology.md: *a consonant inside a word always starts a syllable* vs place-name clusters *(new)*
- **Anchor:** phonology.md#word-edges
- **Kind:** Small fix
- **Evidence:** phonology.md:98 "A consonant inside a word always starts a syllable and never closes one"; place-name-roots.md:16 says a country root may keep an English consonant cluster (`avranza`, `omoldova`, `avganazdana` in data/lexicon-published.csv). `zavranzan vowurol.` → z-Avranzan | v-walk.
- **Verdict:** *agent-settled*: scope :98 to "inside an ordinary word", with "(a place name may keep a cluster from English: [place-name roots](/place-name-roots))".

#### word-endings.md: `-m` on a root with no published abstract
- **Anchor:** word-endings.md#abstract-m
- **Kind:** State
- **Evidence:** `ovemem` and `zovemem vowurol.` → *not in the lexicon* (`oveme` *face* has an empty abstract); src/parse/classify.ts:776 `missingAbstractSense` makes it an unknown word; docs/meta/glosses.md:325 "**-m** on a root with no abstract sense" has no morph line; lexicon.md:174 fills a compound's abstract only when it carries over. No page says otherwise.
- **Verdict:** *agent-settled*: after "Many roots also have one abstract sense", add "A root with no published abstract has no `-m` word: `ovemem` is no more a word than a root missing from the lexicon." (`ovemel` *face* as the contrast; `ovemem` is quoted as a non-word, so it needs the page's bad-form markup.)

#### word-endings.md: `--at word-endings.md#abstract-m` flags bare citations (tooling small fix)
- **Anchor:** word-endings.md#abstract-m
- **Kind:** Small fix
- **Evidence:** still present: `parse.mjs --check-lexicon --at word-endings.md#abstract-m 'azozom'` prints three `learning-order` lines (`sentence.document.sentence`, `sentence.npPackage.Citation`, `sentence.sentence.fragment` → `word-endings.md#greeting`).
- **Verdict:** confirmed; fix: home the bare-citation constructions at `word-endings.md#concrete-l` (where the first citation is taught) and keep only the period-closed greeting at `#greeting`.

#### clause.md: a plain sentence with no `/th/` word states the claim as so
- **Anchor:** clause.md#stance-th
- **Kind:** State
- **Evidence:** claritish/could-be.md:69 "Without the drop-in, a sentence says that something is so"; firm-soft.md:39 calls `zazozon vowurol.` a plain statement; clause.md:156 says only "The claim is still `zodozel vowurol.`, *a dog walks*". No page disagrees.
- **Verdict:** *agent-settled*: at clause.md:156 add "With no stance word, the sentence states the claim as so: `zodozel vowurol.` says a dog walks, with no doubt or other stance on it."

#### clause.md: whether a name, like a new noun, takes part in which word covers which
- **Anchor:** clause.md#which-covers-which
- **Kind:** State (read *adjective* in the gap line as *stance word*: the section names no adjective rule; flag if the logger meant something else)
- **Evidence:** `thevemem zazozon vowurol.` and `zazozon thevemem vowurol.` both read one claim with z `zazozon (named)` and no frame pair; clause.md:189 limits the rule to "a noun that brings someone or something new into the talk".
- **Verdict:** *agent-settled*: after :197 add "A name doesn't bring anyone new in, so it takes no part: `zazozon thevemem vowurol.` and `thevemem zazozon vowurol.` say the same."

#### no-subject.md: whether leaving out `/z/` also covers not knowing who acted
- **Anchor:** no-subject.md#no-subject
- **Kind:** Ruling
- **Evidence:** no-subject.md:14 "the sentence says nothing about who did it"; `dazozon vayebel.` reads with no z party. english.md:237 gives *someone, I don't know who* as `zar`, then `zuwen vanam vul derl zar.` (joins.md#unspecified-member-r-phrase, later).
- **Verdict:** *needs user*. Options: (1) it covers both: leaving out `/z/` claims nothing about who acted, so it fits whether or not you know; saying you don't know is a second sentence, taught later; (2) it means only *I won't say*, and not knowing needs `zar`; (3) it means *unknown*, so a speaker who knows must name them. **Recommendation:** (high) option 1: it is what "says nothing" already means, and it needs no reader change. If chosen, write "It fits whether or not you know who did it."

#### dependents.md: example for *a stance word alone does not fill `blarl`*
- **Anchor:** dependents.md#hinges (line 165)
- **Kind:** Example, plus a State for the exceptions
- **Evidence:** `zazozon vozuyel thahum blarl thevemem.` → ERROR "a stance word alone fills it only as a lone feeling, thanks, or sorry — dependents.md#dependent-clauses". The page names no exceptions, and its link points to #dependent-clauses, not #hinges.
- **Verdict:** *agent-settled*: add the error example as a near miss after :165 ("`thevemem` alone doesn't fill `blarl`; give it a verb"). For the exceptions, (b): feelings, thanks and sorry come later, so the page should not promise them. Small fix with it: the error's anchor should be `dependents.md#hinges`, where :165 states the rule.

#### dependents.md: time-sense *since*
- **Anchor:** hooks.md#since
- **Kind:** Forward reference
- **Evidence:** hooks.md#since: `zazozon vehohel ul bozulul.` *has been sitting since the thunderstorm*, `ul barl` for a clause; english.md:114-115. `zazozon vowurol ul bozulul.` → z-Azozon | v-walk | [from | b-storm]. dependents.md:226 gives only *since* = *because*.
- **Verdict:** *already answered* at hooks.md#since. **D4:** (b) it belongs on hooks.md, which already has it; dependents.md:226 needs only "time *since* comes with [hooks](/hooks#since)."

#### root-tails.md: example roots for the feeling and action directions; *along a standing `o`*
- **Anchor:** root-tails.md#root-tails (line 77)
- **Kind:** Example
- **Evidence:** lexicon mind rows: `azama` smile (*goodwill*), `olama` love; `ozemo` salute (*respect*), `uzamo` starstruck (*awe*); `ureme` relief (*calm*). Doing rows: `ubuva` party, `eguva` game; `eruvo` run, `azuvo` swim; `aguve` cartwheel, `uzuve` stand. `ozemol` → salute, `ubuval` → party, `aguvel` → cartwheel. lexicon.md:116 says "toward a standing or what comes next".
- **Verdict:** *agent-settled*: rewrite :77's feeling clause as "toward others `a` (`azama` *smile*), toward someone's standing or what comes next `o` (`ozemo` *salute*), inward `e` (`ureme` *relief*)" and the action clause as "with others `a` (`ubuva` *party*), along a course `o` (`eruvo` *run*), once on the spot `e` (`aguve` *cartwheel*)".

#### root-tails.md: a tail-less country name; why whale and horse take their job vowels
- **Anchor:** root-tails.md#root-tails (line 61)
- **Kind:** Example (country); State (whale, horse)
- **Evidence:** `azabanan` → Azabanan (*Japan*, root `azabana`, `named`, no shape column). The page no longer cites a whale or horse root: "whale" is only an English word in the size table (:84), and horse is gone. `owaza` (holds) and `ohazo` (order) have no mnemonic giving the reason.
- **Verdict:** country: *agent-settled*: after :61 add "`azabanan` *Japan* ends in `na`, but that isn't a titles tail: it's the sound of *Japan*." Whale and horse: *already answered*: :61 says the tail is a memory aid only, and neither root is on the page, so drop the sub-item.

#### pronouns.md: what `wu` adds beyond its table cell (partial)
- **Anchor:** pronouns.md#role-pointers (table at :108)
- **Kind:** State
- **Evidence:** cell: "The `u` after `w` is this episode: the latest act is enough"; role-parts.md#reach: the vowel after `w` is a label reach vowel (`u` this episode, `o` practiced role, `e` pair, `a` type), and roles.md uses `zwu…` role compounds (later).
- **Verdict:** *agent-settled* (not fully checked against roles.md): add to the cell "(other vowels after `w` reach further; [role parts](/role-parts#reach))". The page needs no more, since every role pointer uses `wu`.

**Unit notes:** I stopped at the tool-call cap. Not audited: the four Claritish lessons; plurality.md (`-r` after `-nx`); predication.md (`zazozon gazabanan.`, which parses as `z-Azozon | g-Azabanan`, but its reading is unread, against proper-names.md#countries-traditions, where `gazabanam` is *Japanese*); the predication `parser:` small fix about the `/ɡ/` link to #classification; left-bound-adjectives.md (`gonumul zodozel vowurol.` parses as `g-angry | z-dog | v-walk`, reading unread); joins.md (three items); clause-sequence.md (three items); and the questions.md / fill-ask-jobs.md one-noun reply Conflict. The pronouns row needs checking against roles.md. New gap: the phonology.md#word-edges cluster row above.

### G1 (continued): pronouns finish, plurality, predication, left-bound-adjectives, joins

#### pronouns.md: what `wu` adds (finished)
- **Anchor:** pronouns.md#role-pointers
- **Kind:** State
- **Evidence:** roles.md:71 (summary) and roles.md:99 teach the slot after `w` as the reach vowel (`u` this episode, `o` practiced role: `zwuzeduyol` / `zwozeduyol`), and role-parts.md#reach adds `e`, `a` and pairs. Role-pointer glosses read `episode-agent` (`zwuzer` → `z-←episode-agent.same`), the same `u` as `zwuzeduyol` → `z-episode-agent-teach`. Nothing contradicts the table cell.
- **Verdict:** *agent-settled*: add to the `wu` cell: "the same `u` as in role words (roles.md#one-time-or-a-practice), where other vowels reach further; a role pointer always uses `u`." Since roles.md comes later, this is a pointer only, with no example.

#### plurality.md: plain `-r` after a `-nx` group
- **Anchor:** plurality.md#associative
- **Kind:** State
- **Evidence:** plurality.md:37 "Plain `zazozor` is Azozon alone"; :51 "The earlier word can be the group `zazozonx` or plain `zazozon`. With `-rx` you mean the earlier group". `zazozonx vowurol. zazozor vehohel.` → `z-Azozon-x | v-walk . z-←Azozon-x | v-sit`.
- **Verdict:** *already answered* at :37 and :51. The gloss `z-←Azozon-x` names the earlier word, so it can look like the group (see Unit notes).

#### predication.md: what `zazozon gazabanan.` means
- **Anchor:** predication.md#classification-property (:46, and Pick one 1 at :351)
- **Kind:** Ruling
- **Evidence:** the reader gives `pred gazabanan (named)`. proper-names.md:45 reads `/ɡ/` + `-n` as "this named style, brand, family, or category". predication.md:46 and :358 say only "`-n` names the country itself", and Pick one 1 uses `zalazun gazabanan.` as the wrong option without saying what it means.
- **Verdict:** *needs user*. Options: (1) it reads as proper-names.md:45 does: *Azozon falls under the named category Japan*, stated on predication.md as the `-m` / `-n` contrast; (2) a country root on `/ɡ/` + `-n` has no reading (add to unassigned-reserved.md); (3) under D4 (b), predication.md drops the `-n` contrast and gives the Pick one a different wrong option, and proper-names.md#countries-traditions takes `gazabanan` beside `gazabanam`. **Recommendation:** (medium) option 3: the beginner page needs only *belonging takes `-m`*, and `/ɡ/` + `-n` is taught on proper-names.md.

#### predication.md: `/ɡ/`-after-verb error links to #classification (parser small fix)
- **Anchor:** predication.md#classification-property
- **Kind:** Small fix
- **Evidence:** still present: src/parse/constructions.ts:906 `predicateAfterVerb: { anchor: "predication.md#classification", …`. The rule is taught at predication.md:38, inside the Property section (`<a id="classification-property">`, :19).
- **Verdict:** confirmed; fix: change the anchor to `predication.md#classification-property`.

#### left-bound-adjectives.md: a plain `/ɡ/` word at the start of a sentence
- **Anchor:** left-bound-adjectives.md#left-bound-adjectives
- **Kind:** Ruling
- **Evidence:** `gonumul zodozel vowurol.` → `g-angry | z-dog | v-walk` (flat, no bracket). The reader gives `claim verb vowurol | z zodozel | pred gonumul`, a predicate adjective beside a verb. predication.md:38 says a `/ɡ/` word after the verb has no depictive reading. clause.md#adjectives-ɡ says a `/ɡ/` word follows its noun, and left-bound-adjectives.md says the `l` is what makes it describe the next noun.
- **Verdict:** *needs user*. Options: (1) no reading: a `/ɡ/` word with no noun before it is rejected (parser change, entry in unassigned-reserved.md, near miss on this page: use `glonumul`); (2) it describes the next noun, the same as `gl-`; (3) it is a depictive (*the dog walks angry*). **Recommendation:** (high) option 1: (2) makes the `l` pointless, (3) contradicts predication.md:38, and the reader's current answer matches no page.

#### joins.md: a closed adjective list (`… gal`) against a bare row
- **Anchor:** joins.md#and-lists (the `/ɡ/` row of :458)
- **Kind:** Ruling
- **Evidence:** `zodozel gonumul gelazem gal vowurol.` → `[z-dog | [g-angry | g-big | g-and]] | v-walk`, and the reader gives `unit:gCoord … list gal(…)`. The bare row `zodozel gonumul gelazem vowurol.` → `[z-dog | g-angry | g-big]`. joins.md:42 says "Closed `-l` … means these are the only items", and single-item `zal` reads *just X* (:142).
- **Verdict:** *needs user*. Options: (1) same claim as the bare row, with the qualities taken as one unit (a second way to say it); (2) closed means exhaustive: *a dog that is just angry and big*, by analogy with single-item *just X*; (3) `gal` only groups the adjectives so that a join or `/w/` word can apply to them all. **Recommendation:** (low) option 2: it follows the closed-ending rule at :42 with nothing added. To settle it, check how set-joins.md and verb-and-stance-joins.md read a closed `/ɡ/` or `/v/` list.

#### joins.md: why a group has to come last, and the `-n` on `xan`
- **Anchor:** joins.md#clause-joins-x (:505-511)
- **Kind:** Forward reference, plus State
- **Evidence:** :505 says a group goes on the left; a set join's order doesn't matter, "When the group has to come last …", with no reason given. The example uses `xan` (`x-and-then`, clause-sequence.md, later). `zazozon vowurol. xal zalazun veruvol xel zahelan vezuvel.` → `… . x-and | [z-Alazun | v-run | x-or-exactly-one | z-Ahelan | v-sleep]`.
- **Verdict:** *agent-settled*. Why: "the group has to come last when order matters, as with a rank join `o`, where the earlier item outranks the later." **D4:** (a) use `xal` in the example: `zazozon vowurol. xal zalazun veruvol xel zahelan vezuvel.` *Azozon walks. And Alazun runs or Ahelan sleeps.* The `-n` question then leaves this page.

#### joins.md: a `-l` or `-m` join with no items
- **Anchor:** joins.md (How many items, :130-193; summary anchor `#single-item-phrase`)
- **Kind:** State
- **Evidence:** :139 table "Standalone (0) | `zam` | *nothing, as far as I know*"; :164 "`dal` is *nothing* … `bal` is *nobody*"; :181 open `dam` *nothing, as far as I know*; :519 `xal.` *nothing happened*. Nothing on the page says *covers every member*.
- **Verdict:** *already answered*: an `a` join with no items covers nothing (`-l`) or nothing as far as you know (`-m`); A5 was right to drop *covers every member*. The other vowels' standalone forms (`zar`, `zual`) are taught in their own sections.

**Unit notes (continued):** Possible small fix: after `zazozonx`, the gloss of plain `zazozor` is `z-←Azozon-x`, which names the earlier word and suggests the group, while plurality.md:37 says Azozon alone. Check whether the gloss should read `z-←Azozon`. Counted as no verdict. G1b owns the Claritish lessons, clause-sequence.md and the one-noun reply Conflict.

### G1b: Claritish four (wants-and-plans, decisions-and-tries, feelings, tone-marks), questions / fill-ask-jobs, clause-sequence

Probes: `tmp/scratch/grammar-gaps-audit/G1b-forms.txt` (parse.mjs), `G1b-reading-lines.txt` (reading.mjs).

#### wants-and-plans.md: what PLAN (and WANT) means in a question
- **Anchor:** grammar: intention.md#plan-predict (already rules, :41) and want-and-decide.md#whose-intention (:157); lesson: wants-and-plans.md#whose
- **Kind:** State
- **Evidence:** `yel zawan vowurol thagom.` → y-question | z-listener | v-walk | th-plan-itinerary; `… thalom.` → th-WANT-unstated; `… thogem.` → th-DECISION-modifiable. intention.md:41 "In a question, PLAN asks about the listener's plan"; want-and-decide.md:157 "In a question, a bare WANT, PLAN, or DECISION asks about the listener's mind, with no holder". Claritish asks with an English question (tone-marks.md:83). No page disagrees.
- **Verdict:** *agent-settled*: grammar needs nothing. The lesson's #whose gets a closing sentence: "In a question, the word asks about the other person's want or plan: *Are you moving in the spring `thagom`?* asks whether they plan to, and *Do you go back to school `thalol`?* whether they have long wanted to." The same sentence for a decision goes in decisions-and-tries.md#whose (want-and-decide.md:157 covers DECISION too), e.g. *Are you selling the car `thogel`?*

#### decisions-and-tries.md: drop-in when the English already says *for now* / *for good*
- **Anchor:** grammar: want-and-decide.md#endings-changeability; lesson: decisions-and-tries.md#forms (the leave-out paragraph, :32)
- **Kind:** Ruling
- **Evidence:** the lesson table (:25) glosses the endings with the same English (*for good* / *for now*); practice :116 and :128 give the ending only as a parenthetical cue, never in the English. The track's precedents point both ways: allowed-required-agreed.md:34 leaves the drop-in out when the English already names the source; oughts-and-motives.md:41 keeps the drop-in and lets the English *should* go. want-and-decide.md:95 says nothing about a duration phrase. English *for good* often grades the act, not a decision (*he left for good*, *the shop closed for good*), so the English alone does not say that anyone decided.
- **Verdict:** *needs user*. Options:
  1. Keep the drop-in and let the English go: *We're selling the car `thogel`* (as with *should*).
  2. Keep the English and leave the drop-in out (as with a named source).
  3. Both may stand, and the English may go. The lesson says *for good* alone does not say it was your decision, so the drop-in still adds that.
  **Recommendation:** (medium) option 3. *for good* / *for now* can grade the act or be a forecast, so the drop-in is never redundant, and a second way is no cost. Grammar first, in #endings-changeability: "The ending says how final the decision is, not how long the act lasts." The lesson then shows *I'm quitting for good `thogel`* beside *I'm quitting `thogel`*.

#### feelings.md: an English strength word (*a little*) beside a feeling word
- **Anchor:** grammar: intermediate/feelings.md#feeling-strength (already rules, :134); lesson: claritish/feelings.md#long-or-strong
- **Kind:** State
- **Evidence:** grammar :134 "put a degree word on `/w/` right before the feeling word … With no degree word, strength is unstated". The Claritish track has no degree drop-in. The lesson's own example keeps the strength word (feelings.md:146 *I've been a little irritated all week `thunathumuol`*, and :145 *furious*). claritish-style.md:163 "The emotion word stays in the sentence."
- **Verdict:** *agent-settled*: after the #long-or-strong pair, add "The feeling word has no part for strength, so say how strong the feeling is in English: keep *a little*, *so* or *furious* in the sentence beside the drop-in." There is nothing to add on the grammar page.

#### tone-marks.md: leave the mark off when the words make the tone plain; the *laughing* cue
- **Anchor:** grammar: intermediate/tone-marks.md#showing-your-tone (Cue column, :24-30); lesson: claritish/tone-marks.md#forms (:30)
- **Kind:** Ruling (with a data conflict)
- **Evidence:** lesson :30 "a mark is never required" but names no place to leave it out, which claritish-style.md#forms requires ("Every lesson marks at least one place the drop-in is unnecessary"). data/claritish-triggers.csv:44 `laughing` (lol, haha, jk, *just kidding*, 😉 …) offers a mark with `drop_cue=yes`, which by claritish-editor-data.md:20 means "the lesson's examples leave the English cue out". No lesson example does. Grammar: the `!` row lets the words say which feeling it is.
- **Verdict:** *needs user*. Options:
  1. Leave the mark off when the words already say the tone. The laughing cue drops *jk* / *just kidding* and offers nothing on them.
  2. A written laugh or wink (*lol*, *jk*, 😉) is English's own makeshift tone mark, so `%` replaces it, as the editor already does. Ordinary words that state the tone (*I'm only teasing*) need no mark, and that is the lesson's leave-out place.
  3. A mark and words may both stand, with no leave-out rule. The laughing cue sets `drop_cue=no`.
  **Recommendation:** (medium) option 2. It matches the editor data as it is and supplies the leave-out place the style rule asks for. Grammar first, in #showing-your-tone: "A mark adds nothing when the words already say the tone; it is never required."

#### questions.md / fill-ask-jobs.md: one-noun reply that keeps its letter (`zazozon.` after `zar`)
- **Anchor:** questions.md#fill-ask (:106, :160); fill-ask-jobs.md#what-kind (:22), the *where* section (:76), and the short-reply section (:197)
- **Kind:** Conflict
- **Evidence:** four sources disagree.
  - questions.md:106: a one-noun reply is a citation.
  - fill-ask-jobs.md:22: "only a one-noun answer is written as a citation". :197: "A noun without its `/b/` … answers nothing".
  - ranges.md:123 accepts both: "a citation (`… yal alazun.`), or the noun with its letter (`… yal zalazun.`)".
  - reading.mjs links an answer for both forms after every blank:
    - `yel zar vowurol. zazozon.` → answer, z filled with verb carried.
    - `… azozon.` → greeting + answer link, verb `-`.
    - `yel zazozon dar vayebel. dogozel.` → d filled, verb carried.
    - `… ogozel.` → answer link, but the citation lands as **z** with verb `-`.
    - `yel el bar zahelan vowurol. ohahal.` → answer link, which contradicts :197.
  - find.mjs `reading.blankAnswer`: 23 examples. Only ranges.md:123 is a one-noun letter-keeping reply; the rest are multi-noun, `/g/`, `/h/` or hook replies.
- **Verdict:** *needs user*. Options as in the gap line:
  1. The citation covers only who/what blanks on `/z/` and `/d/`; every other blank's reply keeps its letter.
  2. Both forms are accepted everywhere.
  3. A citation everywhere.
  4. Option 1, plus a letter-keeping one-noun reply accepted after any blank. This is what ranges.md:123 already says for `/z/`.
  **Recommendation:** (medium) option 4. It keeps ranges.md:123 true, and fill-ask-jobs.md:197 needs only rewording: "a noun after `bar` keeps its `/b/`; an `/h/` word after `bar` answers nothing". A `/b/` or hook citation loses which role it fills, and the reader already misplaces a bare citation after `dar` as `z`. Whatever the ruling, that misplacement is a reader bug to log.

#### clause-sequence.md: what `xen` means beyond *or maybe* / *failing that*
- **Anchor:** clause-sequence.md#clause-sequence (:52-58)
- **Kind:** Forward reference (b), plus a Ruling on *or maybe*
- **Evidence:** `zazozon vowurol xen zazozor veruvol.` → x-or-else; the reader shows a bare `clauses list xen` and claims no meaning. try.md#fallback:57 "The backup comes into play only if the attempt before it fails, so exactly one of them ends up holding". say-reasons.md:38 *otherwise / or else (failing that)* → `xen`. list-verbs.md:35 `xen` "one / choose". Every `xen` example (try.md ×6, clause-sequence.md) is a fallback; none is an unranked *or maybe*.
- **Verdict:**
  - *Agent-settled* for the rule (D4 (b) reversed: the rule needs no later form, so it moves earlier). After the clause-sequence `xen` example, add: "The later clause comes into play only if the one before it fails, so exactly one of them holds, and the first is the one you prefer." try.md#fallback keeps its try examples and points back.
  - *Needs user* on *or maybe*. Options:
    1. Drop *or maybe* from the table, the summary and terminology.md:941. Then `xen` is only *failing that* / *otherwise*.
    2. Keep *or maybe* as another English for the same fallback.
    3. *or maybe* names an unranked either-or, which `xel` (exactly one) already says.

    **Recommendation:** (medium) option 1. *or maybe* invites the unranked reading that `xel` owns, and no example uses it.

#### clause-sequence.md: what `xun` denies
- **Anchor:** clause-sequence.md#clause-sequence (:60-66)
- **Kind:** Ruling
- **Evidence:** only the table's *and then not…*, the gloss `x-and-then-not` and the example "Azozon sits, and then they do not walk". list-verbs.md:36 `xun` / `vun` "undo / refuse". reading.mjs on `zazozon vehohel xun zazozor vowurol.` shows `clauses list xun(…)` with m1 as a plain positive claim (`claim verb vowurol`), so the reader models no denial.
- **Verdict:** *needs user*. Options:
  1. `A xun B` = A, and after it B does not happen. This is a second way to say `zazozon vehohel xan zazozor vowurol vul.`
  2. `A xun B` = B was the expected next step after A, and it did not come. The *undo* reading claims the expectation too.
  3. `A xun B` denies only the order: B did not follow A, and may have come first. This overlaps `xuon` *before that* (verb-and-stance-joins.md:136).
  **Recommendation:** (low) option 1. It parallels the `u` set join, which excludes its item, and adds no hidden claim. To settle it, decide whether `A xun B` and `A xan B vul` should differ at all. Whatever the ruling, the reader needs the denial on m1 (log it with the plan).

#### clause-sequence.md: `-n` on join vowels other than `xan`
- **Anchor:** clause-sequence.md#clause-sequence (the table intro, :43)
- **Kind:** State
- **Evidence:**
  - Parse results:
    - `xen` → or-else; `xun` → and-then-not.
    - `xaen` → x-and-or-else; `xuon` → x-and-before-that (taught on verb-and-stance-joins.md:136).
    - `xon` → x-rank/more.named; `xuan` → x-everything-but.named.
    - `xin` → parse error (no `i`).
    - `zan` / `zen` → NAME[…]: on a noun join, `-n` is a name.
  - unassigned-reserved.md:118 lists `xuan`, `xuen`, `xon`, `xaon`, `xoen` as open, with no guessable reading.
- **Verdict:** *agent-settled*: after the table, add "Only these three one-vowel joins take the sequence `-n`, and two two-vowel ones come later. On a join that is not a clause join, `-n` is the name ending, as in `zazozon zalazun zan` used as a name." The parser and unassigned-reserved.md agree that nothing else has a sequence reading.

#### clause-sequence.md: parser accepts `xon` / `xuan` between clauses *(new)*
- **Anchor:** clause-sequence.md#clause-sequence; unassigned-reserved.md:118
- **Kind:** Ruling (a parser change, the D5 test fails)
- **Evidence:** `zazozon vehohel xon zazozor vowurol.` parses (x-rank/more.named), and reading.mjs gives a plain `clauses list xon(…)`. `xuan` does the same (everything-but.named). unassigned-reserved.md:118 says these spellings have no reading.
- **Verdict:** *needs user*. Options:
  1. Reject them, with an error pointing to clause-sequence.md#clause-sequence (status stays *open* in unassigned-reserved.md).
  2. Leave them parsing as they do until a reading is chosen.
  **Recommendation:** (medium) option 1. A sentence that parses with a `.named` gloss and no meaning teaches a reader that it means something.

**Unit notes:** Every Claritish ruling is either already on its grammar page (PLAN in a question, feeling strength) or comes down to a leave-out rule in the lesson (decisions, tone marks). The track has no shared rule for when English already says what a drop-in says: allowed-required-agreed drops the drop-in, while oughts-and-motives and the editor's `drop_cue` drop the English. One line in claritish-style.md#forms could settle both lessons at once. The reader puts a bare citation after `dar` in `z` and does not deny the second clause of `xun`: two reader bugs to log with the plan, whatever the rulings. Probes not run: the Claritish example sentences, which are English and are not parsed.

### G2: spans.md, causation.md, sakes.md, fault.md, restrictors.md, here-there.md, already-still-yet.md, comparatives.md, numbers.md / digit-strings.md

Probe forms: `tmp/scratch/grammar-gaps-audit/G2-forms.txt` (one `parse.mjs --check-lexicon` batch), plus `--at` checks and one `reading.mjs` batch.

#### spans.md: cite vs opaque under `/y/`
- **Anchor:** spans.md#y-spans
- **Kind:** State (forward reference to spans-as-words.md, settled with (a))
- **Evidence:** `y[azozon].` → `y-CITE[Azozon]`; `y@[azozon alazun].` → `y-NAME.CITE[Azozon | Alazun]`; both pass `--at spans.md#y-spans`. spans-as-words.md:20 (later): "Use `[…]` when the inside is Ageben, and `<…>` when it is foreign", with "the same topic and `/y/` rules". spans.md:133/135 say only "a foreign name / a foreign word", which fits `<…>` only.
- **Verdict:** *agent-settled*. Add to #y-spans: "Use a cite when the name or word is Ageben (`y@[azozon alazun].` calls someone whose name is the phrase *Azozon Alazun*), and an opaque span when it is foreign." The lead's "foreign name / foreign word" becomes "a name or word of several words, or a foreign one".
- **D4:** (a): the rule needs only the cite / opaque split already taught on this page.

#### spans.md: `th(…)` vs `h(…)` in one sentence
- **Anchor:** spans.md#asides-th
- **Kind:** State (depends on the next row)
- **Evidence:** `zazozon vowurol h(hugowul).` → `h-ASIDE[h-quiet]`; `th(hugowul)` → `th-ASIDE[h-quiet]`. The reader gives both as a detached aside (`detail aside … claim verb -`), so the reader draws no line between them. The page's first `th(…)` example, *Azozon walks (quietly)*, is itself a detail of the action, which blurs spans.md:238 ("`h(…)` … about the action itself, where `th(…)` is about your claim").
- **Verdict:** *agent-settled once the next row takes option 1*: "`h(…)` adds a side detail of the action (how, where, when), as an adverb would; `th(…)` adds a remark about the whole claim (what goes with it, why you say it)." With `th(hugowul)` kept (option 2 below), the sentence cannot be written cleanly.

#### spans.md: `th(hugowul)` vs plain `hugowul`
- **Anchor:** spans.md#asides-th (example at :172, Practice E→A 6 at :387–392, rule at :246)
- **Kind:** Conflict (page against itself)
- **Evidence:** spans.md:172 opens the section with `zazozon vowurol th(hugowul).`; :246 says "A one-word comment with nothing to package needs no aside. Write a plain word…: `zazozon vowurol hugowul.`". Reader: the aside's content sits outside the claim, while plain `hugowul` is a detail of the claim. `zazozon vowurol th(al babahal).` parses (`th-ASIDE[in | b-bank]`).
- **Verdict:** *needs user*.
  1. Replace the first example and Practice E→A 6 with a fragment of more than one word, or a clause (`th(zalazun vezuvel)` already follows), and keep :246 as is.
  2. Keep `th(hugowul)` and state what it adds: a one-word aside is a side remark outside the claim, so `zazozon vowurol hugowul.` claims the quiet walking and `th(hugowul)` only remarks on it; :246 becomes "needs no aside unless you mean it as a side remark".
  **Recommendation:** (medium) option 1. It removes the only example whose aside reads as a detail of the action, which also lets the previous row be written.

#### spans.md: how a span is said aloud
- **Anchor:** spans.md (lead, :20)
- **Kind:** State
- **Evidence:** spans.md:20 "A span exists only in writing: there's no spoken word for its opening or closing bracket"; spans-as-words.md#written-only (:18): "You say the words inside it, and say its marks as words"; design-decisions.md:230 "A span is written only".
- **Verdict:** *already answered*, by spans.md:20 and spans-as-words.md#written-only. Drop the item, but see the (new) conflict under Unit notes.

#### causation.md: *X is enough* near miss
- **Anchor:** causation.md#if (Compare with)
- **Kind:** Forward reference
- **Evidence:** the near miss and its `joins.md#single-item-phrase` link were cut in af3c5d8c (commit note: "the X-is-enough near miss is cut"). set-joins.md:62 owns `…ael` *X is enough* / *X'll do*, with a practice item (:138).
- **Verdict:** *already answered*: D4 (b) already applied; set-joins.md teaches it. Drop.

#### causation.md: the *whether* swap test has no owning page
- **Anchor:** dependents.md#dependent-clauses
- **Kind:** State
- **Evidence:** the test is stated only on causation.md:92; dependents.md (the `derl` home, earlier) teaches `derl` at :62–76 with no mention of English *if* = *whether*. `zalazun vayebel derl zazozon vowurol.` is the page's own example.
- **Verdict:** *agent-settled*. After the `derl` pair on dependents.md: "English sometimes says *if* for *whether* (*Azozon sees if Alazun walks*). If *whether* fits in its place with the same meaning, use `derl`." causation.md:92 keeps its test and links to it.

#### sakes.md: an example of `gegunum`
- **Anchor:** sakes.md#personal-possession (:248)
- **Kind:** Small fix and Example
- **Evidence:** sakes.md:248 says "`gegunum` plus `/b/`". `zanal gegunum bazozon.` → short-reply error; `zanal gegunum blazozon.` → `z-book | [g-ownership | bl-Azozon]`, and `zalazun danal gegunum blazozon vayebel.` parses. Both pass `--at sakes.md` with no learning-order line. social-ties.md:94 (prose) and the parser use the `bl-` word; social-ties.md:91 (table) says `/b/` (another unit's conflict).
- **Verdict:** *agent-settled*. Fix :248 to "`gegunum` plus a `bl-` word" and add `zanal gegunum blazozon.` *The book is Azozon's (Azozon owns it).* This depends on the social-ties.md table being fixed the same way, which is the other unit's item.
- **D4:** (a): the `bl-` pair is already taught (dependents.md#hinges); only the root is new.

#### fault.md: do `-l` / `-m` / `-r` sit on the settled-to-passing scale?
- **Anchor:** fault.md#fault
- **Kind:** State
- **Evidence:** knowing.md:78 says "many later endings reuse it", not all. design-decisions.md:264 names the two as different kinds of `-r`: "a settled-to-passing grade, or the *because* share". fault.md's `-r` is a share, not a passing grade.
- **Verdict:** *agent-settled* (medium). Add after the table: "These three endings are the hinge's own set, not the settled-to-passing scale you met on MAY: `-l` adds fault, `-m` is the plain cause, `-r` is one share."

#### fault.md: `thahul` with a thing noun in the `bl-` word
- **Anchor:** fault.md#fault
- **Kind:** Ruling
- **Evidence:** `zazozon vudurul thahul blerulal.` → `[th-because.fault | bl-rain]`; `thahul blalazun` → `[th-because.fault | bl-Alazun]`. The reader frames it as an ordinary hinge. The page's "never `thahul blalazun`" (:59) and "The rain can be a noun there because there's no person in it to blame" are usage text, and fault needs "whoever acted could have done otherwise".
- **Verdict:** *needs user*.
  1. No reading: the parser rejects `thahul` with a `bl-` noun that names no act (person or thing). Adds to unassigned-reserved.md, with a design-decisions.md reason (fault belongs to an act).
  2. Keep it parsing. The page states the claim: a thing noun after `thahul` claims a broken rule nobody could have avoided, so it is self-defeating; use `-m` or `-r`. This stays a usage rule.
  3. Read it as the fault of whatever act the noun stands for (*the rain* = someone's leaving the window open). This adds a reading.
  **Recommendation:** (low) option 2. Option 1 needs the parser to tell act nouns (`blobuvul`) from thing nouns, which no rule does yet. What would settle it is whether such a lexical split exists or is wanted.

#### restrictors.md: does *always except when it rains* entail not walking in the rain?
- **Anchor:** restrictors.md#always-hual (:83–91)
- **Kind:** Ruling
- **Evidence:** `zazozon vowurol herulal hual.` → `h-always-except`. restrictors.md:83 "the rainy times are now the ones the claim leaves out"; :91 shows only compatibility with a plain denial. The solver has no row: `translate-conditions.ts:56` returns `noRow` for a restrictor with occasions.
- **Verdict:** *needs user*.
  1. No claim about the excepted times: they are left out, so walking in the rain is neither claimed nor denied.
  2. The excepted times are denied: `herulal hual` = walks at every time but rainy ones, and never when it rains (the mirror of `hal`).
  **Recommendation:** (medium) option 1. It matches the page's "leaves out" and :91, and keeps `hal` / `hual` as one closed-list pattern. The English implicature is then context, as with `ham`.

#### restrictors.md: `huam` with listed exceptions
- **Anchor:** restrictors.md#always-hual
- **Kind:** Example
- **Evidence:** `zazozon vowurol herulal huam.` → `h-always-except.open`. Table :254 "every time minus listed exceptions"; :280 "open `huam`, which leaves room for exceptions you haven't listed".
- **Verdict:** *agent-settled*. Add after the `hual` exception example: `zazozon vowurol herulal huam.` *As a rule Azozon walks, except when it rains* (rain is one exception, and there may be others).

#### here-there.md: does position separate *this* from *here*?
- **Anchor:** here-there.md#deixis (:70)
- **Kind:** State
- **Evidence:** `zodozel em buwen vehohel.`, `zodozel vehohel em buwen.` and `em buwen zodozel vehohel.` all parse. The reader gives each the same clause-level `detail place hookJob:extraNoun em of speaker buwen`. D-44: word order carries no meaning.
- **Verdict:** *agent-settled*. After "the one phrase is both": "Where the phrase stands doesn't change this: `zodozel vehohel em buwen.` says the same as `zodozel em buwen vehohel.`."

#### here-there.md: `el ber` *anywhere* only in a Fix it note
- **Anchor:** here-there.md#place-indefinites (table :22–25)
- **Kind:** Example
- **Evidence:** `zazozon vehohel el ber.` → `[at | b-anything]`, passes `--at here-there.md#place-indefinites`; `yel zazozon vehohel el ber.` → `b-any`. english.md:171 lists it, and `zer` is taught on joins.md (earlier). It parallels `her` *anytime* (restrictors.md:115).
- **Verdict:** *agent-settled*. Add the table row `el ber`: *anywhere* (any one place will do; under `yel`, *anywhere?*), plus the example `zazozon vehohel el ber.` *Azozon will sit anywhere.* (any place will do).

#### already-still-yet.md: `huvul` *never again* vs `hal` *never*
- **Anchor:** already-still-yet.md#ever-never
- **Kind:** State
- **Evidence:** `zazozon huvul vowurol.` → `h-no-longer.lasting`; `zazozon vowurol hal.` → `h-never`. `huvum` = the state has stopped (:18), so it holds before the change. `hal` = no time the claim holds (restrictors.md:38).
- **Verdict:** *agent-settled*. Add a Compare with: "`zazozon huvul vowurol.` (*never again*) says Azozon walked until a change and won't again; `zazozon vowurol hal.` (*never*) says there's no time Azozon walks, before or after."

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

#### comparatives.md: can a `/w/` word go with a tie?
- **Anchor:** comparatives.md#equatives
- **Kind:** Ruling
- **Evidence:** `zazozon zalazun zoel wohalal gamahum.` and `zoem wamezem` parse (`[w-ocean | g-challenge]`). With `zol`, the `/w/` word is the size of the gap (:77); a tie has no gap, and :123 says a tie claims neither has the quality.
- **Verdict:** *needs user*.
  1. No reading: the parser rejects a `/w/` word between a tie and its adjective (unassigned-reserved.md).
  2. The `/w/` word grades the shared quality: *equally, and very, challenging*. This makes a tie with `/w/` claim the quality, unlike a bare tie.
  3. The `/w/` word grades the closeness of the match (*nearly as*), overlapping `zoem`.
  **Recommendation:** (low) option 2. It matches what a `/w/` word does before an adjective everywhere outside a comparison. What would settle it is whether comparison-slot `/w/` should always be about the comparison (then option 1).

#### digit-strings.md: `-r` on a code or time has no in-reach example
- **Anchor:** digit-strings.md#digit-strings (endings table :52–58), #time (:142)
- **Kind:** Forward reference
- **Evidence:** `drerer` alone → "a number -r needs an earlier number to match — number-markers.md#number-endings". `zazozon drerel vayebel. zalazun drerer vayebel.` parses (`d-←_7.spelled`) but the learning-order lint flags it: `resolve.number.bound → number-markers.md#number-endings (taught after digit-strings.md)`.
- **Verdict:** D4 (b), agent territory.
- **D4:** (a) none: any `-r` number triggers `resolve.number.bound`, which is taught later. (b) number-markers.md#number-endings takes `zazozon d_7 vayebel. zalazun d=_7 vayebel.` (*Azozon sees code 7. Alazun sees that same code.*). digit-strings.md drops the `-r` rows from both endings tables and the `-r` clause at :58. (c), if the user wants `-r` here: move `resolve.number.bound`'s home to digit-strings.md.

#### digit-strings.md: written shorthand for `-n`, `-m`, `-r` on codes
- **Anchor:** digit-strings.md#digit-strings / #time
- **Kind:** Forward reference
- **Evidence:** the gap's forms put the mark last (`d_7@` → syntax error). The taught position is right after the role letter (number-markers.md:132): `zazozon d@_7 vayebel.` → `d-_7.named`; `h~_15,30 zazozon vowurol.` → `h-_15,30.about`; `d=_7` lints as `number.writingMark.= → number-markers.md#number-endings`.
- **Verdict:** D4 (b), agent territory.
- **D4:** (a) digit-strings.md keeps its spelled-out forms (`dreren`, `hrebazathegemom`, already on the page) and adds no shorthand. (b) number-markers.md, which owns the marks, adds one code example (`d@_7`) and one time example (`h~_15,30`), and digit-strings.md says nothing about written marks. No promise needs dropping.

#### digit-strings.md: does `oe` replace or follow `re` in a date?
- **Anchor:** digit-strings.md#time (:101)
- **Kind:** State
- **Evidence:** `hroenal zazozon vowurol.` parses; `hreoenal zazozon vowurol.` → error (expects a digit syllable after `hre`). The page's spoken forms are `hroe…` (:105, :121).
- **Verdict:** *agent-settled*. At :101: "`oe` takes the place of the `e` in `re`, so a date starts `hroe…` where a clock time starts `hre…`."

#### digit-strings.md: `herom` + `/b/` row has no example
- **Anchor:** digit-strings.md#time (table row *Month or year alone*, :130)
- **Kind:** Forward reference and Small fix
- **Evidence:** `herom bovuvam g_1962` → `h-while | [b-year | g-_1962]` (not hosted). `herom blovuvam g_1962` hosts, but lints `sentence.hUnitRule.gPackage → longer-chains.md#complex-chaining`. `zazozon vowurol herom bl_1962.` → `[h-while | bl-_1962]`, with no learning-order line; the page already writes the decade this way (`herom bl_90x`, :78).
- **Verdict:** D4 (a) for the year and (b) for the month, agent territory. Small fix: "in `/b/`" → "in a `bl-` word".
- **D4:** (a) For a year, the row and an example use the bare label, as the decade does: `zazozon vowurol herom bl_1962.` *Azozon walked during 1962.* (b) The noun + label form (`herom blovuvam g_1962`) and a month (`herom blamalom grogel`) go to longer-chains.md#complex-chaining, and the row drops "put that noun in `/b/`". Check with the user only if `bl_1962` without `ovuva` is felt to be too bare for a year.

**Unit notes:**
- *(new)* **spans.md / proper-names.md: spoken `@`.** Kind: Conflict. proper-names.md:233 says "A span is named at its fence, which is `@` in writing and `-n` in speech" (also :195, :221). design-decisions.md:230 ("A span is written only"), spans.md:20 and spans-as-words.md:18 ("say its marks as words") say a span has no spoken form. Verdict: *needs user*. Options: (1) proper-names.md drops "`-n` in speech" and says a title span is written only (the mark is read aloud as a word, per spans-as-words.md); (2) speech marks a titled span with `-n`, and spans-as-words.md says which word each mark is spoken as. **Recommendation:** (medium) option 1, since it follows the design decision. Relatedly, inspect.md:16 says "span brackets expand to their spoken forms first", which is a possible small fix if spans have none.
- *(new)* **comparatives.md / very-and-slightly.md: `wohalal`.** Kind: Conflict. comparatives.md:77 glosses `wohalal` as *much* ("before a quality it means *much*"); very-and-slightly.md:26 lists it as *extremely* / *overwhelmingly*. Verdict: *agent-settled* if one says *much* is *extremely* scaled to a gap. Safer: comparatives.md says "*far* / *much* (the *extremely* degree word, sized to a gap)". Otherwise this is a user wording call. Low stakes; it matters to G4's (c).
- The sakes.md row depends on the social-ties.md `/b/` vs `bl-` conflict being resolved toward `bl-`, which is another unit's item.
- The two spans.md `th(…)` rows are linked: the `h(…)` / `th(…)` sentence can be written only after the `th(hugowul)` ruling.

### G3: relations.md, roles.md, compounds.md, social-ties.md, label-seams.md, intention.md, can-and-cant.md, firm-soft.md, fill-ask-jobs.md (+ questions.md for `yael`), how-you-feel.md; small fixes: reader, interpreter, parser `hookStandIn`

#### relations.md: H1 job line (small fix)
- **Anchor:** relations.md#relations (line 17)
- **Kind:** Small fix
- **Evidence:** still present, relations.md:17 lists *between*, *part of*, *as of*; the page has only #likeness, #exchange, #proxy.
- **Verdict:** confirmed. Fix: cut *between*, *part of*, *as of* from the parenthesis (leave *like*, *for* in a swap, *on behalf of*).

#### relations.md: *for* / *on behalf of* against the benefit hook `ol`
- **Anchor:** relations.md#proxy (Compare-with table), relations.md#exchange
- **Kind:** Example
- **Evidence:** the H1 (relations.md:17) already sends everyday *for* (who an act is meant for) to hooks; `ol` is shown on roles.md:207 and social-ties.md:124 (`zazozon dogobal vuruyel ol balazun.` *repairs a coat for Alazun*). #proxy's Compare table has no `ol` row.
- **Verdict:** *agent-settled*: add a #proxy Compare row: *for Alazun* (meant to benefit Alazun) → the hook `ol` + `/b/` (`zazozon dogobal vuruyel ol balazun.`): Alazun gains, but Azozon does not act as Alazun's agent; `hanem` says Azozon acts as Alazun's agent.

#### relations.md: `geham` / `ganem` on a noun
- **Anchor:** relations.md#exchange, #proxy
- **Kind:** Ruling
- **Evidence:** `zazozon danal ganem blalazun vayebel.` → `z-Azozon | [d-book | [g-on-behalf-of | bl-Alazun]] | v-see`; say-people-places.md:631 reads `zazozon ganem blalazun` as *Azozon, on behalf of Alazun* (representation, a person). `geham` on a noun (*a book for a hammer*: offered in exchange) is clear from #exchange; `ganem` on a thing is not.
- **Verdict:** *needs user* (for `ganem`; `geham` needs only the one-line gloss it has).
  1. `ganem` on any noun: the noun stands for or acts for B (*a book on Alazun's behalf* = held or used as B's agent would).
  2. `ganem` on a person noun only (a representative); on a thing noun, use `ol` (*a book for Alazun*) and treat `danal ganem blalazun` as a usage error.
  3. No reading for `ganem` on a thing noun (unassigned-reserved.md).
  **Recommendation:** (low) option 1, since a relation word on `/ɡ/` describes any noun elsewhere (`gewem`, `geham`); settle by asking what *a book on behalf of Alazun* should be, and change the page's inline example if option 2 wins.

#### relations.md: *as if* has no example
- **Anchor:** relations.md#likeness (Compare-with row, line 129)
- **Kind:** Forward reference
- **Evidence:** find-english *as if* → english.md:107 `NOTIONAL` *pretense (as if they walk)*, intermediate/notional.md#follow-up-endings-notional (`theyum` *as if…*): taught on an intermediate page.
- **Verdict:** *agent-settled* under D4 (b).
- **D4:** (b) notional.md takes the *as if* vs *like* contrast (the walk may not be real; with `hewem` it is); relations.md drops the row, or keeps it as a pointer with no form.

#### roles.md: mixed tenses (small fix)
- **Anchor:** roles.md (This instance), line 129
- **Kind:** Small fix
- **Evidence:** still present: *"Azozon sits. The one who sat walks."* for `zazozon vehohel. zwuzehoher vowurol.`
- **Verdict:** confirmed. Fix: *"Azozon sits. The one sitting walks."* (matches line 123's *the one sitting*).

#### roles.md: `-r` with no matching event
- **Anchor:** roles.md (This instance), and #the-extra-b-party-b line 225
- **Kind:** Ruling
- **Evidence:** `zwuzeduyor vezuvel.` (no earlier event) parses with no resume arrow: `z-episode-agent-teach | v-sleep`, the same gloss as `-l`; with an event it is `z-←episode-agent-…`. No page says what `-r` does with nothing to point at.
- **Verdict:** *needs user*.
  1. It points at an event the listener is assumed to know (shared context), as resume-sense.md reads a bare `zodozerm` as *the loyalty you both know*.
  2. Not a sentence: `-r` needs a matching event in the conversation (a resolve error; unassigned-reserved.md).
  3. It falls back to the `-l` reading (*any such participant*), as the gloss now shows.
  **Recommendation:** (low) option 1, to match resume `-r` elsewhere; settle by checking word-endings.md's resume rule for a bare `-r` noun and the reader's binding for `zwuzeduyor`.

#### roles.md: what `w` itself marks
- **Anchor:** roles.md#role-compounds (first paragraph)
- **Kind:** State
- **Evidence:** roles.md:17, :24 list `w` as a slot only; pronouns.md:108 (role-pointer table) and roles.md:227 show the same `w` + reach vowel on role pointers.
- **Verdict:** *agent-settled*: add one sentence: "`w` after the first letter marks a role word: what follows names a participant by its part in an event, as in the role pointers you met on pronouns.md (`zwuzer`)."

#### roles.md: no `-l` undergoer of *see*
- **Anchor:** roles.md#the-undergoer-d
- **Kind:** Ruling
- **Evidence:** `zwudayebel` → `z-episode-patient-eye`; `zwudayebem` → `z-episode-patient-perception`; `zwudayeber` (page, line 140) → `episode-patient-see`. Lexicon `ayebe`: concrete *eye*, abstract *perception*, `english_by_pos` `v:see`. roles.md:44 says `-l` takes the stem's everyday concrete sense.
- **Verdict:** *needs user*.
  1. A role compound's stem is an event, so it takes the root's verb sense when it has one (`zwudayebel` *someone seen*); fix the gloss to match `-r`.
  2. Keep the noun senses: *someone seen* is `zwudayebem` (the abstract *perception*), and `zwudayebel` is *someone eyed*.
  **Recommendation:** (medium) option 1: the page calls the stem an event and `-r` already glosses *see*; a parser gloss change with a roles.md line.

#### roles.md: `/ɡ/` and `/y/` used before the page's `/ɡ/` section
- **Anchor:** roles.md#the-extra-b-party-b, line 221 (the gap names #role-compounds; the sentence has since moved)
- **Kind:** Forward reference (within the page)
- **Evidence:** line 221 (*fills `/z/`, `/d/`, `/b/`, or `/ɡ/`* … *under `/y/` … `ywozebebun`*) sits before *Saying someone does it* (line 250), where `/ɡ/` role compounds are taught.
- **Verdict:** *agent-settled* under D4 (b).
- **D4:** (b) move line 221 to the end of *Saying someone does it*; the b-party section keeps only `zazozon daral varal bwozeduyol.` if wanted there.

#### roles.md: `zwuzodozexowurol` uses `x` before compounds.md
- **Anchor:** roles.md#role-compounds (lines 60-66), #one-time-or-a-practice (line 95), agent summaries
- **Kind:** Forward reference
- **Evidence:** compounds.md (next page) teaches `x`, and compounds.md:71 already carries *only a noun inside its stem takes `x` (`zwuzodozexowurol`)*.
- **Verdict:** *agent-settled* under D4 (b).
- **D4:** (b) the noun-in-stem rule and its example (`zwuzodozexowurol veruvol.`, plus `zwozodozexowurol` *a dog walker*) move to compounds.md (a short part or its Not-the-same-job row); roles.md drops lines 60-66, the line-95 sentence, line 131's *a stem with a noun joined in by `x`*, and the summary clauses. (c) is not needed: roles.md and compounds.md are adjacent.

#### compounds.md: the empty join (`zebahehal`) and H3 2's *the left root's ending is always the join*
- **Anchor:** compounds.md#dictionary-compounds, #compound-vs-separate (lines 105, 123, 130)
- **Kind:** Conflict (one row for both gap sub-items: *what an empty join is* and the H3 2 conflict)
- **Evidence:** data/lexicon-compounds.csv: 64 entries with an empty join (right piece a two-letter tail: `ha` 10, `ya` 21, `ye` 14, …); `ebaheha` = `ebahe` + `ha`. advanced/tail-suffixes.md#tail-suffixes:26,32 teaches them (*bed* + `ha` = bedroom; "there is no join letter"). `zebahehal` → `z-bedroom`. compounds.md:87 says the left root keeps its ending and that ending joins it.
- **Verdict:** *already answered* for what the word is (tail-suffixes.md#tail-suffixes); *agent-settled* for the conflict: in #compound-vs-separate replace `zebahehal` *bedroom* with a two-root `-l` entry already on the page (`zoheleboral` *doorbell* or `zerulalogobal` *raincoat*), and in #dictionary-compounds say "a dictionary word of two full roots".
- **D4:** (b) the bedroom example belongs on tail-suffixes.md, which has it; compounds.md drops it.

#### compounds.md: hand-built `x` spelling when a dictionary word exists
- **Anchor:** compounds.md#dictionary-compounds (line 101)
- **Kind:** Ruling
- **Evidence:** `zohexeboral` → `z-door-x-bell` (parses, no warning); the page says only *use the dictionary word whenever there is one*.
- **Verdict:** *needs user*.
  1. Same meaning as `zoheleboral`; preferring the entry is a usage rule only.
  2. A hand-built word means the literal pairing, not the familiar kind (*a bell on a door*, not *a doorbell*), so the two differ.
  3. No reading: the parser rejects an `x` spelling of a listed pair (unassigned-reserved.md).
  **Recommendation:** (low) option 2: it gives the *use the entry* rule a reason and keeps every parse; settle by checking design-decisions.md for a blocking rule on compounds.

#### compounds.md: no `-n` or `-r` join example
- **Anchor:** compounds.md#dictionary-compounds (line 89, last sentence)
- **Kind:** Ruling
- **Evidence:** lexicon-compounds.csv join column: `l` 803, `m` 142, empty 64, no `n` or `r`.
- **Verdict:** *needs user*.
  1. Drop the sentence: no dictionary word has a name or resume as its left piece.
  2. Keep it as the rule for future entries, with no example.
  **Recommendation:** (medium) option 1: a rule with no word to look up cannot be learned from this page, and dictionary words are looked up, not built.

#### compounds.md: `zezalal` *sunflower* called a dictionary word *(new)*
- **Anchor:** compounds.md#compound-vs-separate (lines 105, 123 prose, 130 table)
- **Kind:** Small fix
- **Evidence:** `ezala` is one published root (lexicon-published.csv:392, *sunflower*), not a two-root entry; compounds.md:79 defines a dictionary word as *a two-root word that the dictionary lists as one entry*.
- **Verdict:** confirmed. Fix: replace `zezalal` with a two-root entry (`zerulalogobal` *raincoat*), in the summary and table too.

#### social-ties.md: `gegunum` + `/b/` in the tables
- **Anchor:** social-ties.md#genitive (table line 91), #social-relations (cheat-sheet rows 177-181); sakes.md's matching row (another unit's page)
- **Kind:** Small fix
- **Evidence:** `zodozel gegunum bazozon veruvol.` → `[z-dog | g-ownership] | b-Azozon | v-run` (a recipient); the prose (line 94) and examples use `blazozon`.
- **Verdict:** confirmed. Fix: write "`gegunum` + a `bl-` word" (and "+ a `bl-` word" in the tie rows).

#### social-ties.md: pointing back to an act (*Azozon's walk*)
- **Anchor:** social-ties.md#genitive (line 110)
- **Kind:** State
- **Evidence:** `zazozon vowurol. zalazun dowuror vayebel.` → `z-Azozon | v-walk . z-Alazun | d-←walk | v-see`; roles.md:248 already names *a verb's own `-r` resumes that event* (link to pronouns.md).
- **Verdict:** *agent-settled*: retarget the link from dependents.md#which-noun to the pronouns.md event-resume section (confirm the anchor), and add `zazozon vowurol. zalazun dowuror vayebel.` *Azozon walks. Alazun sees that walk.*

#### social-ties.md: why `zodozel om buwen gelazem` fails as a sentence
- **Anchor:** social-ties.md#genitive (Compare-with, line 77)
- **Kind:** State
- **Evidence:** `zodozel om buwen gelazem.` → ERROR: a body with no verb and no subject + predicate is a short reply (fill-ask-jobs.md#short-replies). `gelazem` after `buwen` describes the speaker (line 58's shape), so nothing is the predicate.
- **Verdict:** *agent-settled*: extend the row: "puts *big* on the speaker, not the dog, so the dog has no predicate and, with no verb, this is not a sentence."

#### social-ties.md: `om` + `/b/` *not a sentence at the start* vs the short reply `om bazozon.`
- **Anchor:** social-ties.md#genitive (line 110); fill-ask-jobs.md#whose (line 119)
- **Kind:** Conflict (apparent)
- **Evidence:** `om bazozon.` alone → ERROR (short reply needs a sentence before it); `yel zodozel om bar vowurol. om bazozon.` → parses, `[used-by | b-Azozon]` as the reply. The parser agrees with both pages; the reply is the exception.
- **Verdict:** *agent-settled* under D4 (b).
- **D4:** (b) fill-ask-jobs.md#whose (later) adds: "On its own, `om` + `/b/` is not a sentence; as a reply to *whose?* it is a short reply." social-ties.md keeps its rule, scoped to "in a sentence of its own".

#### label-seams.md: a reach vowel on a `/z/`, `/d/`, `/b/` or `/h/` content word
- **Anchor:** label-seams.md#reach-vowels (line 59)
- **Kind:** Ruling
- **Evidence:** `zodozethul vowurol.` → `z-dog-th-episode`; `zazozon dodozethal vayebel.` → `d-dog-th-type`; `zazozon hadurothul vowurol.` → `h-dash-th-episode`. find.mjs (`role=z|d|b|bl|h`, `raw=…th[aoeu][lmr]`): 9 hits; only `zuwethul` (label-seams.md:61, *a microphone, this time*) and `zenumuthal` (say-people-places.md:638, *misstating as a type: a tendency*) are reach seams; the `/h/` hits (`honuhothel`, `hewuhothel`, `hazuhothel`) are viewpoint words.
- **Verdict:** *needs user*.
  1. On a noun the reach says how far the noun's label holds of the referent (`zodozethul` *a dog, this time*: acting as one); on an event-root noun the noun names the event at that reach (`zenumuthal` *a tendency to misstate*); on `/h/` it says how far the manner reaches (`hadurothul` *hastily, this time*).
  2. Only the `/ɡ/`, `/v/` and `/h/` readings are taught; a reach on a noun is restricted to event roots (as `zenumuthal`), and on a thing root it has no reading (unassigned-reserved.md).
  **Recommendation:** (low) option 1: it covers both doc examples with one rule; settle by asking whether *a dog, this time* is something a speaker would say.

#### intention.md: the `/h/` map-root rejection is not taught
- **Anchor:** intention.md#plan
- **Kind:** State
- **Evidence:** `zazozon hagom vowurol.` → ERROR `retiredIntentionRoot` "/h/ on the map or check root is not an intention … someone else's through a holder — intention.md#plan"; unassigned-reserved.md:352 and design-decisions.md D-48 hold the reason; intention.md has no line on it.
- **Verdict:** *agent-settled*: add to #plan: "Don't write the map root on `/h/` (`hagom`): a plan is in a mind, so PLAN is always a `/th/` stance. Someone else's plan comes later, through a [holder](holder.md)."
- **D4:** (b) the holder fix stays on holder.md; intention.md states the rejection without an example of the fix.

#### can-and-cant.md: `#ability-fallback`'s two uses have no reading or example
- **Anchor:** can-and-cant.md#ability-fallback
- **Kind:** Ruling
- **Evidence:** `zazozon hodaxol dodozel vowurol.` → `z-Azozon | h-ABIL-unable-temporary | d-dog | v-walk`; reader: `frame ability` over the clause (`order lexReading:ability > slot:newMember`). #intention-adverbs (line 165) calls `hodaxol` a word about the whole claim.
- **Verdict:** *needs user*.
  1. One example serves both: `zazozon hodaxol dodozel vowurol.` *Azozon can't walk the dog right now*: a multi-root activity and a *can* over the whole sentence are the same construction.
  2. Two readings: beside a verb, `hodaxol` is circumstantial (*it can't happen right now that Azozon walks the dog*), and a multi-root activity takes the `x` inside an `x`-compound verb.
  3. Cut the multi-root and whole-sentence cases from the page, leaving the bare *can't*.
  **Recommendation:** (medium) option 1: the reader already gives one clause-wide ability frame and the page calls `hodaxol` a whole-claim word.

#### firm-soft.md: whether `yam` and MAY combine
- **Anchor:** firm-soft.md#firm-or-soft-act (Compare-with, line 77)
- **Kind:** Example
- **Evidence:** `yam zazozon thomam vowurol.` → `y-soft-statement | z-Azozon | th-MAY | v-walk`. Only *directives* reject MAY (`directiveMay`, invalid-forms.test.ts:346: `yom vowurol thomam.`).
- **Verdict:** *agent-settled*: add after line 77: "The two combine: `yam zazozon thomam vowurol.` is *For what it's worth, Azozon may walk*: you offer, without insisting, that it could be so."

#### questions.md / firm-soft.md: what `yael` answers (logged under fill-ask-jobs.md)
- **Anchor:** questions.md polar table (line 279, bare `yael.` at 303); firm-soft.md#firm-or-soft-act (*let's*, line 81)
- **Kind:** Forward reference
- **Evidence:** `yael` is not on fill-ask-jobs.md; questions.md shows it with no offer. The offer forms (`yom`, `yem`) are taught on firm-soft.md, after questions.md. `yom vowurol zayan. yael.` → `y-request | v-walk | z-interlocutors . y-sure`; `yem vowurol zayan. yael.` parses too. polar-inventory.md:37 already has the first.
- **Verdict:** *agent-settled* under D4 (b).
- **D4:** (b) firm-soft.md, after *Let's walk*, adds `yom vowurol zayan. yael.` *"Let's walk." "Sure."*, with: `yael` takes up a request or offer. questions.md keeps its row and drops no text.

#### fill-ask-jobs.md: why `hewem` takes `blar` while hooks take `bar`
- **Anchor:** fill-ask-jobs.md#how
- **Kind:** State
- **Evidence:** relations.md#likeness: a relation word's model is a `bl-` word, and a plain `/b/` is the recipient. `yel hewem bar zazozon vowurol.` → `y-question | h-like | b-wh | …`: ungrouped, the blank is the recipient.
- **Verdict:** *agent-settled*: add to #how: "`hewem` is a relation word, so its model is a `bl-` word and the blank is `blar`. A hook takes a plain `/b/` noun, so its blank is `bar`. With `bar` after `hewem`, the blank is the recipient."

#### how-you-feel.md: a `bl-` word after an `a` feeling word
- **Anchor:** how-you-feel.md#urge-landmark (line 181)
- **Kind:** State
- **Evidence:** `thunathumam blalazun.` / `thawethamam blalazun.` → grouped `[th-…-STAYING-OPEN | bl-Alazun]`; reader: `sake … party blalazun`. intermediate/feelings.md#feeling-whose-stake:108 states it: after `a`, a `bl-` word names whose stake it is.
- **Verdict:** *agent-settled*: add to line 181: "After `a`, a `bl-` word keeps its plain sake-word reading, whose stake it is" (`thunathumam blalazun.` *Alazun's say was taken, and I'm sitting with that*), or link feelings.md#feeling-whose-stake.

#### how-you-feel.md: `guremel` against `guremem`
- **Anchor:** how-you-feel.md#feeling-label (line 82)
- **Kind:** State
- **Evidence:** lexicon `ureme`: concrete *relief*, abstract *calm* (lexicon-published.csv:41); word-endings.md#abstract-m.
- **Verdict:** *agent-settled*: line 82 adds: "`-l` takes the root's everyday sense and `-m` its [abstract](word-endings.md#abstract-m) one: relief, and the calm it brings."

#### how-you-feel.md: does a feeling word always report the speaker's feeling
- **Anchor:** how-you-feel.md#feeling-word
- **Kind:** State
- **Evidence:** how-you-feel.md:87 (*a whole sentence about you*), :105 (a command still says how you feel); holder.md:147 (a holder makes it the holder's feeling).
- **Verdict:** *already answered*: yes; someone else's feeling goes through the holder seam (holder.md), per the brief.

#### reader: `thewathumum blalazun.` (small fix)
- **Anchor:** how-you-feel.md#urge-landmark
- **Kind:** Small fix
- **Evidence:** still present: `reading.mjs` → `frame sake lexReading:sake "thewathumum" party blalazun (named)`, the whose-sake party, though the page (lines 181, 197) says after `e`, `o`, `u` the `bl-` word is the landmark. After `a` the party reading is right (row above).
- **Verdict:** confirmed. Fix: the reader reads a `bl-` word after an `e`, `o` or `u` feeling word as the urge landmark, not the sake party.

#### interpreter: `edge:force` classification row (small fix)
- **Anchor:** docs/meta/interpreter.md
- **Kind:** Small fix
- **Evidence:** `npm run class-row -- edge:force` → interpreter.md:224 `edge:force frame:force`; `yam zazozon vowurol.`, `yar zazozon vowurol.` → `frame force edge:force`.
- **Verdict:** *already fixed*.

#### parser: `hookStandIn` comment (small fix)
- **Anchor:** src/parse/invalid-forms.test.ts:355 (was :352)
- **Kind:** Small fix
- **Evidence:** still present: the comment says *contrary to* an event is `hezom barl`; constructions.ts:901 and the test's `valid` form say `thezem blarl`; `hezom` is not in the lexicon.
- **Verdict:** confirmed. Fix: the comment reads `thezem blarl`.

**Unit notes:** The `yael` line names fill-ask-jobs.md, but `yael` lives on questions.md; the row places the fix on firm-soft.md under D4 (b). One new gap: compounds.md calls the one-root `zezalal` a dictionary word (logged above). The compounds.md H3 2 conflict and its *empty join* sub-item are one row, since tail-suffixes.md answers the second. Three rows need a confirmation before writing: the pronouns.md anchor for event resume (social-ties, *Azozon's walk*), whether `yem` offers also take `yael` (polar-inventory.md:145 suggests yes), and, for the roles.md `-r` ruling, what word-endings.md says about a bare resume `-r`. The roles.md `x`-compound move also touches compounds.md, so the two should land in one item.

### G4: tests line, tone-marks.md (Fix it), phonotactics.md, proper-names.md, longer-chains.md, very-and-slightly.md, label-reach.md, more-turn-words.md, speech-manner.md (shared line) (the lines under **Left** went to G4b and G4c)

Stopped at the tool-call cap. Rows below cover the small fixes and the pages from phonotactics.md through more-turn-words.md, plus D4 (c). polar-inventory.md through list-structure.md are not audited (see **Left**).

#### Small fix: read.test.ts title
- **Anchor:** src/interpret/read.test.ts:557
- **Kind:** Small fix
- **Evidence:** still present: title `"stand-in-vowels.md:126: a plan covers a later \`because\` hinge"`; the example (`th-plan-itinerary | z-Azozon | v-walk | [th-because | bl-that-clause] | …`) now has its gloss at stand-in-vowels.md:255. The other tests on that page cite `#stand-in-back`.
- **Verdict:** confirmed. Fix: retitle to `stand-in-vowels.md#stand-in-back: a plan covers a later \`because\` hinge` (an anchor, not a line number, so it does not go stale again).

#### Small fix: tone-marks.md Fix it wording
- **Anchor:** tone-marks.md#intermediate-fix-it
- **Kind:** Small fix
- **Evidence:** still present at tone-marks.md:307: "The tone mark goes before what it colors, not after the period." The prose says "Write the mark *before* what it applies to" (tone-marks.md:37).
- **Verdict:** confirmed. Fix: "The tone mark goes before what it applies to, not after the period."

#### phonotactics.md: what `ru` marks
- **Anchor:** phonotactics.md#number-word-exception (line 73)
- **Kind:** Forward reference
- **Evidence:** line 73 lists `ra`, `ru`, `re`, `ro` and says "You've used three of them" (`ra`, `ro`, `re`); `ru` gets no meaning. Its meaning (negative scalar) is taught at number-markers.md:128 and digitless-exponents.md#digitless, both later; numbers.md has none. Probe: `grugel` → `g-minus-three`, consistent with number-markers.md.
- **Verdict:** agent-settled. State it in place, one clause: "`ru` marks a number below zero (`grugel` *minus three*)." Parser and number-markers.md agree.
- **D4:** (a): the meaning is stated with a form the page itself builds, so no later form is needed.

#### phonotactics.md: `bral` / `blral` have no meaning
- **Anchor:** phonotactics.md#syllabic-l (lines 96–97)
- **Kind:** Forward reference
- **Evidence:** the table uses `bral` / `blral` for sound only. Their meaning (*later*, digitless on a hosted offset) is on digitless-exponents.md#digitless and bars.md, both later. Probe: `bral` → `b-later`. `bragel` → `b-three`; `blragel` alone → ERROR (needs a host; clause.md#extra-nouns), as `blral` alone also does.
- **Verdict:** agent-settled. Swap the table pair for `bragel` / `blragel` (*three*, from numbers.md; the next line already uses `blragel`), with IPA per phonology.md, and drop `bral` / `blral`. The table is about sound, so the bare words need no sentence.
- **D4:** (a): rewritten with `bragel` / `blragel`, both built from the beginner count word.

#### phonotactics.md: `zrebu'ul` relies on letter names
- **Anchor:** phonotactics.md#number-word-exception (line 83)
- **Kind:** Forward reference
- **Evidence:** "because the name of `b` is `bu`": letter-names.md, the next page, teaches letter names. Probe: `zre'e'el` → `z-_ee.spelled` (the letter `e` twice: the same vowel side by side across the break, needing only the `'e` spelling this page teaches).
- **Verdict:** agent-settled. Replace the example with `zre'e'el`: "`zre'e'el` spells the letter `e` twice, so one `e` comes right after another." Move `zrebu'ul` and its *name of `b`* reason to letter-names.md.
- **D4:** (a) on phonotactics.md; (b) `zrebu'ul` goes to letter-names.md, which teaches `bu`.

#### proper-names.md: *extra-noun `-n`* in the hook row
- **Anchor:** proper-names.md#titled-phrases (table at line 219)
- **Kind:** Ruling
- **Evidence:** row "the hook (`en`, extra-noun `-n`, …)" is the only mention. Two-vowel hooks (extra-noun-hooks.md) have `-l` (exact) and `-m` (zone). No page gives a two-vowel hook `-n`, and the docs have no example. Not probed yet.
- **Verdict:** needs user. Options: 1. a two-vowel hook takes `-n` like `en` (e.g. `aon`), naming the phrase; write one example. 2. only one-vowel hooks name a phrase; drop *extra-noun `-n`* from the row. 3. no reading for two-vowel hook `-n` (unassigned-reserved.md). **Recommendation:** (medium) option 1: the row already promises it, and `-n` names the package on every other package type. Probe `aon` with a landmark first.

#### proper-names.md: no `/w/` + `-n` or `/h/` + `-n` example
- **Anchor:** proper-names.md#proper-name--n (table lines 17–18, prose line 29)
- **Kind:** Example
- **Evidence:** `find.mjs --word role=w,ending=n` → 0 examples. `role=h,ending=n` → 85, but those are join words (`han`, `hon`, …). The only named-standard `/h/` is the Practice `hoveron` (proper-names.md:297).
- **Verdict:** needs user (lexicon). An example needs a named-scale root (*Scoville*, *King-size*) and a named-standard root. Neither is in the lexicon, and `npm run convert-word` must coin them. Options: 1. coin one of each and add a block example, e.g. `zededel wXn gYl.` (*spicy on the Scoville scale*) and `… hXn.` (*according to GAAP*). 2. reuse a person-name root as a toy scale (`walazun`) to show the shape only. **Recommendation:** (medium) option 1: a toy name as a scale reads oddly. Settled once the roots exist.

#### proper-names.md: `zebahel gazozon.` doubles as a Practice answer
- **Anchor:** proper-names.md#intermediate-practice (English → Ageben 2, line 326)
- **Kind:** Small fix
- **Evidence:** the block example in `#proper-name--n` (line 52) is the Practice answer (line 329). Probe: `zedudal galazun.` → `z-tea | g-Alazun`.
- **Verdict:** confirmed. Fix: change Practice 2 to *The tea is an Alazun.* (the brand), answer `zedudal galazun.`

#### longer-chains.md: *another sentence* route has no example
- **Anchor:** longer-chains.md#complex-chaining (after line 74)
- **Kind:** Example
- **Evidence:** dependents.md#which-noun teaches the two-sentence route (repeat the full word). Probe: `zagayul gorel blazozon. zagayul gorel blebayol.` → `z-guard | [g-IDENTITY | bl-Azozon] . z-guard | [g-IDENTITY | bl-police]`.
- **Verdict:** agent-settled. Add after the `glorel` example: `zagayul gorel blazozon. zagayul gorel blebayol.` "A guard is the same person as Azozon. The guard is the same person as the police officer."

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

#### label-reach.md: which `/w/` words hedge a kind word
- **Anchor:** label-reach.md#classification-packaging (line 26)
- **Kind:** Ruling
- **Evidence:** probes: `zazozon welazem godozel.` → `z-Azozon | [w-very | g-dog]`; `zazozon wamezem godozel.` → `[w-small | g-dog]`. The parser accepts any `/w/` before a kind word; the page says only "the one in this page's examples is `waburom`".
- **Verdict:** needs user. Options: 1. any degree word grades how well the kind fits (`wamezem godozel` *a bit of a dog*, `welazem godozel` *very much a dog*, `wahuram godozel` *a dog through and through*). 2. only softening words (`waburom`, `wamezem`) hedge; the stronger ones read as *very much*, stated separately. 3. only `waburom`; other `/w/` words before a kind word get no reading (unassigned-reserved.md + a parser check). **Recommendation:** (medium) option 1: it follows from `/w/` grading the next `/ɡ/` word, as clause.md says, and the parser already reads it that way.

#### label-reach.md: hedge, `hual` and `gul` on one kind word
- **Anchor:** label-reach.md#classification-packaging
- **Kind:** Conflict (parser vs page shape)
- **Evidence:** probes:
  - `zazozon waburom godozel hual.` → `[z-Azozon | [w-degree | g-dog]] | h-always`
  - `zazozon waburom godozel gul.` → `z-Azozon | [[w-degree | g-dog] | g-not]`
  - `zazozon godozel hual gul.` → `[z-Azozon | g-dog] | h-always | g-no` (`gul` glossed `g-no`, not `g-not`: it no longer denies the kind)
  - `zazozon godozel gul hual.` → ERROR: short reply needs a sentence before it (the parser splits the sentence)
- **Verdict:** needs user. Options: 1. all three combine, in the order hedge, kind, `gul`, `hual` (*not a dog, always*) or hedge, kind, `hual`, `gul`, with the order setting scope; the parser must accept both. 2. hedge + one of `hual` / `gul` only; the page states that a denied habitual kind uses another route. 3. state what the parser does now, and log `gul hual` as rejected. **Recommendation:** (low) option 1. Settle it by checking how restrictors.md and joins.md#negation-u scope `gul` against `hual` on a verb sentence. The `g-no` gloss for `hual gul` looks like a parser bug worth a separate small-fix check.

#### label-reach.md: `gorem` with `gul`, or with no `bl-` word
- **Anchor:** label-reach.md#the-same-or-basically-the-same (lines 64, 89)
- **Kind:** Ruling
- **Evidence:** probes: `zalazun gorem blazozon gul.` → `z-Alazun | [[g-same | bl-Azozon] | g-not]`; `zalazun gorem.` → `z-Alazun | g-same`. Both parse. The page says only "`gorem` is not a denial" and denies with `gorel` + `gul`.
- **Verdict:** needs user. Options for `gorem … gul`: 1. reads *not basically the same* (denies the loose match); 2. no reading: denial uses `gorel` only (unassigned-reserved.md, parser check). For bare `gorem`: a. *the same (as each other)* with the other side left open; b. no reading (the identity needs its `/b/` label). **Recommendation:** (medium) 1 and b: `gul` composes on any pair, but a one-sided identity has nothing to match.

#### more-turn-words.md: Compare-with names `!`
- **Anchor:** more-turn-words.md#doubling (line 68)
- **Kind:** Forward reference
- **Evidence:** "the tone mark `!` makes your voice louder": `!` is taught in tone-marks.md, two sittings later.
- **Verdict:** agent-settled.
- **D4:** (a) rewrite: "**Compare with:** a doubled act word makes the act itself more insistent, not your voice louder, so it also fits a calm voice." (no form). Optionally (b) tone-marks.md's `!` gains the contrast with `yul yul`.

#### speech-manner.md: Compare-with names `!`
- **Anchor:** speech-manner.md (lines 16, 18, 40)
- **Kind:** Forward reference
- **Evidence:** no `!` remains on the page. Line 18 says only "a tone mark", a term questions.md#question-tone already uses for `?` (beginner).
- **Verdict:** already answered (fixed since logging): drop.

#### more-turn-words.md: act word after the body is prose only
- **Anchor:** more-turn-words.md#doubling (line 66)
- **Kind:** Example
- **Evidence:** now an example: Fix it 1, `yul vezohul yul.` (lint: error) → `yul yul vezohul.` (more-turn-words.md:512–517).
- **Verdict:** already answered: drop.

#### more-turn-words.md: `?` placement after stacked act words
- **Anchor:** more-turn-words.md#stacked-questions (line 250) vs questions.md#question-tone (line 212)
- **Kind:** Conflict
- **Evidence:** more-turn-words.md:250: "Whenever either of two stacked act words is a question word, … `?` goes right after both". Rhetorical `yal yel zar vegemal.` (185) and `yal yel zazozon vowurol.` (193) have no `?`. Quiz `yel yal ? zar dubogal vabuvul.` (227) uses a free `?` before a fill-ask word, but questions.md:212 says a fill-ask takes `?` on the front of each fill-ask word (`yel ?zar vowurol.`). Probes: all four parse. `yal yel ? zar vegemal.` → `… | ? | z-wh | v-care`; `yal yel ?zar vegemal.` → `?z-wh`; `yel yal ?zar dubogal vabuvul.` and `yel yal ? zar …` both parse. The parser takes no side.
- **Verdict:** needs user. Options:
  1. Scope the rule to stacks whose first word asks (`yel …`). A rhetorical `yal yel` takes no `?`, since it does not ask (A11's lean).
  2. Keep "either word", and add `?` to the rhetorical examples (it sounds like a question).
  3. Orthogonal to 1 and 2, for fill-ask bodies: follow questions.md and put `?` on the fill-ask word (`yel yal ?zar dubogal vabuvul.`); a free `?` after the stack only for yes/no bodies.

  **Recommendation:** (low) 1 + 3. 3 removes a real conflict with a beginner page. For 1 vs 2, the question is whether `?` marks asking (questions.md: "the raised voice of a question") or the sound. Settle it by deciding whether tone-marks.md's `?` *unsure* reading would misfire on `yal yel ? …`.

**Left** (not audited; resume at these lines of grammar-gaps.md's *Grammar items*):
1. polar-inventory.md (gap line 94): `#yes-no-with-single-item-standalone` *(or usual `-n`)*, `…um` / `…un` vs `…ul`, a body after `yuol`. Lines located: polar-inventory.md:20–83, 139–158.
2. fill-ask-roles.md (95): the reported-question example. Note fill-ask-roles.md:116 now states `derl` + blank under a statement is a reported question. Probe `zazozon vanam derl zar vowurol.` and check the gloss.
3. sentence-linkers.md (69, 70): two lines, four sub-items.
4. more-hinges.md (97): four sub-items.
5. stand-in-vowels.md (96): *Stand-ins are not joins* reason. The page now says it at line 106 and in the summary at line 20, with no reason.
6. topic.md (100); resume-sense.md (98, 99: five sub-items + the Practice item); tag-pronouns.md (101); collectives.md (102: three sub-items); list-structure.md (103: two parser-vs-page items).

**Unit notes:**
- *(new)* label-reach.md: `zazozon godozel hual gul.` glosses the final `gul` as `g-no`, and `zazozon godozel gul hual.` errors as a short reply. Kind: Conflict / possible Small fix (parser). Verdict: needs user, folded into the hedge + `hual` + `gul` row above.
- *(new)* phonotactics.md:73 also says `#-` is spelled `ruo`, which uses `ru`'s sign before it is explained. The `ru` row's fix covers it.
- The proper-names *extra-noun `-n`* row is unprobed; probe `aon` with a landmark before ruling.

### G4b: polar-inventory.md, fill-ask-roles.md, sentence-linkers.md (two lines), more-hinges.md, stand-in-vowels.md

The read.test.ts title fix is in G4.md (confirmed there).

#### polar-inventory.md: single-item *(or usual `-n`)*
- **Anchor:** polar-inventory.md#yes-no-with-single-item-standalone (table row line 339; agent summary line 333)
- **Kind:** Small fix
- **Evidence:** `zazozon vowurol. yel zazozon zan.` → `y-question | NAME[z-Azozon | z-and]`; reading.mjs: `z list zan(zazozon (named))`. A join's `-n` names the phrase (proper-names.md:223, *with `dan` it's a name*), which comes earlier in reading order. No page teaches a single-item `-n` that means *just X*; the joins.md single-item table (lines 469–477) has only `-l` / `-m`.
- **Verdict:** agent-settled. Drop *(or usual `-n`)* from the table row and the agent summary. The parser and proper-names.md agree, and `zazozon zan` is a name, not *just Azozon*.

#### polar-inventory.md: `…um` / `…un` against `…ul`
- **Anchor:** polar-inventory.md#yes-no-with-single-item-standalone (table row *`…ul` / `…um` / `…un`*)
- **Kind:** Small fix (`…un`) + Example (`…um`)
- **Evidence:** `yel zarx vowurol. yel zazozon zun.` → `NAME[z-Azozon | z-not]` (a name phrase, as above). `yel zarx vowurol. yel zazozon zum.` → `[z-Azozon | z-not.open]`. joins.md:473 gives `zum` + NP = *not X (and possibly more)*.
- **Verdict:** agent-settled. Make the row *`…ul` / `…um`*, and add one sentence after the *Not Azozon?* example: "`yel zazozon zum.` leaves room for others to leave out too: *Not Azozon, for one?*" (`-m` is the open version, joins.md:460).

#### polar-inventory.md: a body after `yuol`
- **Anchor:** polar-inventory.md#polar-endings, placement paragraph (line 220)
- **Kind:** State + Example
- **Evidence:** `yel zalazun vezuvel. yuol zalazun vehohel.` → `y-no | z-Alazun | v-sit`. reading.mjs reads the body as a plain claim (no negation), with a `polar` link to the question; the same holds with `yuol zalazun vezuvel`. questions.md#polar-particle: a polar word "opens a turn before a sentence body (then no `yal` as well)". polar-inventory.md:320 restates the body after `yaol` (`yaol veruvol vul.`).
- **Verdict:** agent-settled. Add to line 220: "After `yuol`, as after `yaol`, the body is your own claim: restate the denial (`yuol zalazun vezuvel vul.` *No, Alazun isn't asleep*), or say what holds instead (`yuol zalazun vehohel.` *No, Alazun is sitting*)." Both forms parse.

#### fill-ask-roles.md: reported question (`derl` + blank under a statement)
- **Anchor:** fill-ask-roles.md#blank-in-dependent (last paragraph); questions.md#embedded-whether
- **Kind:** Conflict (page against parser)
- **Evidence:** `zazozon vanam derl zar vowurol.` → `… d-whether-clause | z-something | v-walk`. reading.mjs: `frame binder slot:newMember "zar"`, `z list zar()` (an indefinite *someone*), whereas under `yel` the same `zar` is `z blank zar`. The page says "Under a statement, `derl` plus a blank is a reported question". questions.md#embedded-whether shows only the yes/no case. The docs have no example.
- **Verdict:** needs user.
  1. `derl` owns its blank in a statement too: `zazozon vanam derl zar vowurol.` = *Azozon knows who walks*. This is a reader change (`zar` under `derl` is a blank whatever the outer act) plus an example on fill-ask-roles.md#blank-in-dependent. Cost: *whether someone walks* under `derl` loses `zar` and needs another form.
  2. The parser stands: in a statement `derl zar` is *whether someone walks*. fill-ask-roles.md drops the reported-question sentence, and a reported *who* has no form yet.
  **Recommendation:** (medium) option 1. `derl` is question-like and already owns the blank under `yel`, so reading it the same way under a statement makes one rule. It settles if a designer accepts losing `derl zar` = *whether someone …*, or names that form.

#### sentence-linkers.md: a topic word's `-l` / `-m` / `-n`
- **Anchor:** sentence-linkers.md#continue-x (overview, the sentence "On an `/x/` word the ending has a different job"), and the topic paragraph in #sentence-linkers
- **Kind:** State
- **Evidence:** `xodozel` → `x-dog`, `xodozem` → `x-loyalty`, `xodozen` → `x-Odozen`, `xazozon` → `x-Azozon`, `xazozom` → `x-grace`, `xazozol` → `x-swan`. The parser reads `-l` / `-m` / `-n` as the root's own content ending (kind / abstract / name). The page's table row (*other `/x/` root + `-l` / `-m` / `-n` | introduce a topic*) agrees: any of the three introduces.
- **Verdict:** agent-settled. Add after the topic table: "On a topic word, `-l`, `-m` and `-n` keep their content jobs (`xodozel` *the dog*, `xodozem` *loyalty*, `xazozon` *Azozon*); only `-r` changes what the word does." Soften the overview's "On an `/x/` word the ending has a different job" to "On an `/x/` word the ending also says what the word does".

#### sentence-linkers.md: `-r` on a linker
- **Anchor:** sentence-linkers.md#sentence-linkers (paragraph "No other root makes a linker", line ~214)
- **Kind:** State + Example
- **Evidence:** `zalazun vuvuvul. xahom zazozon veruvol. xahor zahelan vehohel.` → `… x-therefore … . x-←therefore | z-Ahelan | v-sit`. With no earlier linker of that stem, `xezer` → `x-←zebra`, and `xahor` alone → `x-←east`: a topic return to the content root, by the overview's `/x/` root + `-r` row. Resume (pronouns#resume-r) points back to the most recent word with the same stem, so both glosses follow the page's rule.
- **Verdict:** agent-settled. Add the example `zalazun vuvuvul. xahom zazozon veruvol. xahor zahelan vehohel.` (*Alazun fights. Therefore Azozon runs. Likewise, Ahelan sits.*) and one sentence: "With no earlier linker to point back to, `-r` is a plain topic return (`xezer` *back to the zebra*)."

#### sentence-linkers.md: `yaol` with a goodbye
- **Anchor:** sentence-linkers.md#past-a-period (paragraph "A goodbye ends the conversation", line ~102)
- **Kind:** Small fix + Example
- **Evidence:** a goodbye is a bare citation (word-endings.md#greeting), and a citation shares no sentence: `zalazun veruvol. yaol azozon.` → ERROR (*a word with no role letter … stands only as a sentence of its own*, questions.md#fill-ask). `zalazun veruvol. yaol. azozon.` → `z-Alazun | v-run . y-yes . Azozon`. So "the goodbye sentence itself still reads the one before it" describes a sentence that cannot exist.
- **Verdict:** agent-settled. Replace that sentence: "`yaol` before a goodbye still reads the sentence before it, so `yaol. SELFn.` agrees and leaves at once." Add the example `zalazun veruvol. yaol. SELFn.` (*"Alazun runs." "Yes. Goodbye."*), probed with `azozon.` in the `SELFn` slot.

#### sentence-linkers.md: a period-closed call and `zawan`
- **Anchor:** sentence-linkers.md#past-a-period (line ~92, "Whether you're still talking to Alazun is up to the conversation"); speech-moves.md#vocative
- **Kind:** Conflict (wording)
- **Evidence:** speech-moves.md#vocative: "After a call, `zawan` (*you*) is the one you called, until you call someone else", with `yalazun. zawan vowurol.` (*Alazun! You walk.*). sentence-linkers.md says the call does not make the next statement one *said to Alazun*, and that whether you are still talking to Alazun "is up to the conversation". The first is about the act's reach and the second about who *you* is, but "up to the conversation" contradicts "until you call someone else". The reader does not track addressees, so the parser does not decide it.
- **Verdict:** needs user.
  1. speech-moves.md wins. sentence-linkers.md replaces the sentence with: "The call still settles who *you* is: `zawan` in the next sentence is Alazun, until you call someone else ([speech-moves](/speech-moves#vocative))."
  2. sentence-linkers.md wins. speech-moves.md weakens *until the next call* to a default the conversation can override.
  **Recommendation:** (high) option 1. speech-moves.md gives a definite rule with an example, and the sentence-linkers.md point (the call is not part of the next sentence's act) survives as it stands.

#### more-hinges.md: `hahom` with no degree word
- **Anchor:** more-hinges.md#result-hinge
- **Kind:** Ruling
- **Evidence:** `zazozon vowurol hahom blarl zalazun veruvol.` → `z-Azozon | v-walk | [h-so-result | bl-that-clause] | z-Alazun | v-run`. `zazozon hadurom vowurol hahom blarl …` (adverb, no degree word) also parses. The page says the main sentence says how much, "in the examples here … with `welazem`", so it neither requires a degree word nor gives a reading without one. The agent summary ties `hahom` to "how much of a quality there is".
- **Verdict:** needs user.
  1. No degree word is needed: without one, `hahom` is a plain result in the same sentence (*Azozon walks, so that Alazun runs*, with the result claimed). State this and give the example.
  2. A degree word is required: no reading without one. The parser rejects it (unassigned-reserved.md entry).
  **Recommendation:** (medium) option 1. The parser already accepts it, the cue (*the result is what the first event led to*) needs no degree, and the degree word then adds only *so much that*.

#### more-hinges.md: `xahom` against `hahom blarl`
- **Anchor:** more-hinges.md#result-hinge (the `xahom` paragraph)
- **Kind:** State
- **Evidence:** reading.mjs on `thevemem zazozon welazem hadurom vowurol hahom blarl zalazun veruvol.`: one claim; `order slot:th > overlay:clause_hinge:h (rule)`, so the stance covers the result link. On `thevemem zazozon welazem hadurom vowurol. xahom zalazun veruvol.`: the stance sits on t:0.0 only, and t:0.1 is a separate claim with a `linker` link. Both parse.
- **Verdict:** agent-settled. Add after the `xahom` example: "The two differ in more than length. With `hahom` the result is part of one claim, so a stance word at the front covers it too (`thevemem … hahom blarl zalazun veruvol.` doubts that the walking led to the running). After `xahom` the result is a claim of its own, and the stance stays on the first sentence."

#### more-hinges.md: `hahom` with a `bl-` noun
- **Anchor:** more-hinges.md#result-hinge (the *Compare with* table, which lists `thezem blalazun`)
- **Kind:** Ruling
- **Evidence:** `zazozon vowurol hahom blalazun.` → `[h-so-result | bl-Alazun]`, and `zazozon gadamul hahom blozulul.` → `[h-so-result | bl-storm]`. Both parse, and no page gives them a reading. The hinges `thahum` and `thezem` take a `bl-` noun (dependents.md#hinges).
- **Verdict:** needs user.
  1. A `bl-` noun after `hahom` names the result event: `zazozon welazem gadamul hahom bluzuvul` = *so tired that (it ends in) sleep*. Teach it with an event noun.
  2. No reading: `hahom` takes only `blarl`, the parser rejects a `bl-` noun after it, and the spelling goes to unassigned-reserved.md.
  **Recommendation:** (medium) option 1. It matches every other hinge's `blarl` / `bl-` noun pair. Settle the choice of event noun with `find-english` before writing (the form `bluzuvul` is a guess and was not probed).

#### more-hinges.md: whose aim `govam` names
- **Anchor:** more-hinges.md#time-hinge-on-noun (the `gezem` / `govam` table)
- **Kind:** Ruling
- **Evidence:** `zalazun dowurol govam bluvodal vayebel.` is read with `govam` as an adjective on `dowurol` (reading.mjs). The page says "the fruit is what the walk is for". `thovam` is the speaker's aim, "never *Azozon wants*" (dependents.md#so-that), and that rule rests on the `/th/` stance letter, which `govam` lacks.
- **Verdict:** needs user.
  1. The thing's purpose, as a description of the noun (*the fruit walk*), held by no one's mind. A walker's own intent goes through the holder seam (holder.md).
  2. The speaker's aim, as with `thovam`.
  **Recommendation:** (medium) option 1. `g` describes the noun as an adjective does, and a mind behind it belongs to the holder seam, not to a hinge. Option 2 would make *the walk for fruit* mean *the walk I want to yield fruit*.

#### stand-in-vowels.md: *Stand-ins are not joins* gives no reason
- **Anchor:** stand-in-vowels.md#stand-in-vowels (line 106, "A stand-in is not a join and never takes `/x/`")
- **Kind:** Conflict (page against parser)
- **Evidence:** the parser accepts what the page forbids: `xarl` → `x-that-clause`, and `zazozon vayebel xarl zalazun vowurol.` → `[z-Azozon | v-see | x-that-clause | z-Alazun | v-walk]`. design-decisions.md D-32 rejects only `garl`. unassigned-reserved.md:172 lists only `zoxarl`. The page gives no reason.
- **Verdict:** needs user.
  1. No reading: the parser rejects an `/x/` stand-in (`xarl`, `xorl`, `xerl`, `xurl`, and the `-rm` forms). Add them to unassigned-reserved.md, and add a design-decisions.md entry with the reason the page then states: "A stand-in fills a role in the main sentence (subject, object, or the `bl-` word after a hinge), and `/x/` marks no role, so a clause would have nowhere to sit. Clause *and* is a clause join (`xal` / `xan`)."
  2. Give `xarl` a job (for example a clause continued under the same act), and drop the page's sentence.
  **Recommendation:** (high) option 1. The page already states the rule, and the reason follows from the role letters; the parser accepting `xarl` is the gap.

**Unit notes:** every line is split above. Two findings go beyond the gap lines. The polar-inventory `-n` item is not a missing explanation but a page error: `zan` / `zun` are name phrases (proper-names.md#titled-phrases), so both mentions should go. The stand-in item turned out to be a page-against-parser conflict, not only a missing reason. Not settled: the event noun for the `hahom` + `bl-` example (option 1 there) was not probed. No new gaps besides these.

### G4c: topic.md, resume-sense.md, tag-pronouns.md, collectives.md, list-structure.md

Probe inputs: `tmp/scratch/grammar-gaps-audit/g4c/forms.txt` (one `parse.mjs --check-lexicon` batch), plus one `reading.mjs` batch and two small follow-ups.

#### topic.md: a topic word keeps the prior speech act (example)
- **Anchor:** topic.md#topic-resets (the *Speech move, line of talk* row; the prose at line 79 links sentence-linkers.md#past-a-period)
- **Kind:** Example
- **Evidence:** reading.mjs `yel zodozel vowurol. xazozon zazozon veruvol.` → t:0.1 keeps `frame force "yel"` and `link linker "xazozon" -> t:0.0` (same turn as the question); the control `yel zodozel vowurol. zogozel veruvol.` → t:1.0, no force (a statement); `… xezem zogozel veruvol.` → keeps `yel`, as the topic word does. The earlier *no verdict* came from parse.mjs, which shows no act; reading.mjs does.
- **Verdict:** *agent-settled* for the example, but see the conflict row next (D5 holds for topic.md and the reader, not for sentence-linkers.md's *only*). Example: `yel zodozel vowurol. xazozon zazozon veruvol.` *Does the dog walk? Now, about Azozon: does Azozon run?*, put after the table row.

#### topic.md / sentence-linkers.md: *a sentence linker is the only word that keeps the act* *(new)*
- **Anchor:** sentence-linkers.md#past-a-period (line 57: "A sentence linker is the only word after a rest that keeps the act of the sentence before"; summary line 52 "the only one that does")
- **Kind:** Conflict
- **Evidence:** topic.md:20 says a topic word is "not one of the six sentence linkers", and topic.md:79 and :148 say it keeps the prior act; the reader agrees with topic.md (above). sentence-linkers.md comes before topic.md in reading order.
- **Verdict:** *needs user*
  1. Keep the *only* on sentence-linkers.md as true for the words taught so far; topic.md says plainly that a topic word is a second case, which extends that rule.
  2. Reword sentence-linkers.md to *a sentence linker keeps the act* (no *only*), with no forward link.
  3. Make a topic word start a statement (reader change, and topic.md's lines 79/148 flip).
  **Recommendation:** (high) option 2, because the *only* is false for the language as a whole, and dropping it costs nothing on the earlier page.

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

#### resume-sense.md: `zodozerm vowurol.` glosses `z-←dog`
- **Anchor:** resume-sense.md#resume-sense (line 87: `zodozerm` with no earlier match = *the loyalty* you both know)
- **Kind:** Small fix
- **Evidence:** still present: `zodozerm vowurol.`, `zodozerl vowurol.` and `zodozer vowurol.` all → `z-←dog`. The same bug shows on a recast: `dugowurm` → `d-←quiet`, though `dugowum` is `d-volume`. With an antecedent, the gloss is right (`dodozerm` → `d-←loyalty`, line 81). reading.mjs shows only `anaphor:content`, with no sense.
- **Verdict:** small fix confirmed. Fix: when a pinned resume (`-rl`/`-rm`) has no antecedent of that sense, the morph gloss uses the root's sense for the pinned ending (`zodozerm` → `z-←loyalty`), not the `-l` default.

#### resume-sense.md: `/w/` resume glosses the root's `/ɡ/` sense *(new)*
- **Anchor:** resume-sense.md#how-english-approximates-r
- **Kind:** Small fix
- **Evidence:** `welazer` after `welazem` (`w-very`) → `w-←big`.
- **Verdict:** small fix. Fix: a whole-stem resume's gloss takes the antecedent word's own gloss (`w-←very`), not the root's gloss in another role. This is probably the same code path as the `zodozerm` row.

#### resume-sense.md: Practice *Pick one* 2 picks `dar` for a teapot a pointer reaches (A13)
- **Anchor:** resume-sense.md#intermediate-practice (Pick one 2, lines 275–282)
- **Kind:** Conflict
- **Evidence:** the answer, `zalazun dedodal gobulol velobal. zazozon dar gedodar gubulel velobal.`, has the same shape as the line 150 example. The pointer form `zalazun dedodal gobulol velobal. zazozon dwudel gubulel velobal.` → `[d-←episode-patient.same.new | g-black]`, which parses and attaches `gubulel` correctly. The `dar` answer's gloss (line 280) puts `g-black` outside the `dar` bracket.
- **Verdict:** *needs user* (it hangs on the `dar` attachment row)
  1. Keep the `dar` answer. It is right under the `dar` + `/ɡ/` state row, but only after the attachment row is fixed.
  2. Make `dwudel gubulel` the answer, and let the wrong option stay `dedodar gubulel`.
  3. Move the item onto a noun no pointer reaches, so `dar` is the only *one* form.
  **Recommendation:** (medium) option 2, because the page teaches `dwudel` first for a noun a pointer reaches, and that answer reads correctly today.

#### resume-sense.md: a second `/ɡ/` after `dar` + `/ɡ/` resume becomes a clause predicate *(new)*
- **Anchor:** resume-sense.md, *Cross-role recast* (line 150 and Practice line 280)
- **Kind:** Conflict
- **Evidence:** reading.mjs `… zalazun dar godozer gubulel vayebel.` → `d list dar() shared distribute adjective godozer | pred gubulel`. The reader takes `dar` as the join `-r` word, takes `godozer` as SHARED, and makes `gubulel` a clause predicate. After a plain noun, both adjectives stay on it: `dodozel gerulol gubulel` → `[d-dog | g-red | g-black]`. The page means *a black something of the dog kind*.
- **Verdict:** *needs user*
  1. The parser and reader attach every `/ɡ/` word right after `dar` to `dar`, as after a noun.
  2. The page writes the new property first (`dar gubulel godozer`), if that attaches both; this needs a probe.
  3. Keep the reading (black as a predicate) and reword the page's English.
  **Recommendation:** (medium) option 1, because the page's meaning is the natural one and a noun already keeps a run of `/ɡ/` words. Settle it by checking how list-structure.md's SHARED rule treats two `/ɡ/` words after an ordinary join.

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

#### collectives.md: `-rx` on `/v/` and `/ɡ/` glosses a doubled `-x`
- **Anchor:** collectives.md#verbs-v (line 132), collectives.md#adjectives-g (line 213)
- **Kind:** Small fix
- **Evidence:** still present: `zazozonx vozuyelx. zalazunx vozuyerx.` → `v-←sing-x-x`; `zavonalx garolemx. zanalx garolerx.` → `g-←heavy-x-x`.
- **Verdict:** small fix confirmed. Fix: the resume gloss copies the antecedent's stem gloss without its `-x`, then adds the resume's own `-x`. After the fix, the examples are `zazozonx vozuyelx. zalazunx vozuyerx.` *Azozon and co. sing together. Alazun and co. do so together too.* and `zavonalx garolemx. zanalx garolerx.` *The file-boxes are heavy as a pile. The books are that way as a pile too.*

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

#### list-structure.md: a hook after a non-final list item
- **Anchor:** list-structure.md#shared-after-the-join (line 58; Pick one 2, line 334)
- **Kind:** Conflict
- **Evidence:** `zodozel om bahelan zogozel zal vowurol.` → `[z-dog | [used-by | b-Ahelan]] | [z-cat | z-and] | v-walk`. In reading.mjs, the claim subject is `zodozel`, the hook is a detail of it, and `zogozel` is `unread … (unplaced)`. So the parser ends the list at the hook, and the reader cannot place the rest. The page instead calls such a hook an extra noun of the clause, and Pick one 2's explanation rests on that.
- **Verdict:** *needs user*
  1. Not a sentence: a hook may follow only the last item of a list. This needs a parser rejection plus a design-decisions.md entry. The page says "otherwise not a sentence", and Pick one 2's wrong option becomes *not a sentence*.
  2. A hook may follow any item and belongs to it, and the list goes on after its `/b/` noun. The page drops "only the item just before the join word". This needs a rule for `/b/` lists, where `om bahelan bogozel bal` would be ambiguous.
  3. Keep the page: the hook becomes a clause-level extra noun and the list continues. This is a parser and reader change, and it needs a clause-level meaning for `om`, which is defined as going right after a noun.
  **Recommendation:** (medium) option 1, because the page already teaches "put the item with a hook last", the reader cannot use the current parse, and option 2 opens an ambiguity in `/b/` lists.

#### list-structure.md: `wubam` on the earlier list
- **Anchor:** list-structure.md#respectively (table, line 144)
- **Kind:** Conflict
- **Evidence:** `zazozon zalazun wubam zal dogozel dodozel dal vayebel.` → `[z-Azozon | z-Alazun | w-respectively | z-and] | [d-cat | d-dog | d-and]`. reading.mjs: `link pairing overlay:pairing:w "wubam zal" with list dal(dogozel, dodozel)`, so the reader pairs them just as it does with `wubam` on the later list. The table says "the later list".
- **Verdict:** *needs user*
  1. Allow either list. The table's Where row becomes "before the `a` join word of either list"; the pairing is symmetric.
  2. Later list only: the parser rejects `wubam` before the first list's join word.
  **Recommendation:** (medium) option 1, because the reader already pairs them correctly and a second way to say it costs nothing. Option 2 fits better if the designer wants *respectively* heard only once both lists are known.

**Unit notes:** I found five new rows: sentence-linkers.md's *only* conflicts with topic words; the `/w/` resume gloss shows the `/ɡ/` sense; the reader makes a second `/ɡ/` after `dar` + `/ɡ/` resume a clause predicate; plain `-r` after a collective verb is unruled; and `zayam` is read as *co-participation*. Two of them are blocking: the `zodozerm` and `welazer` gloss fixes (likely one code path in the resume gloss) and the `dar` attachment row block the `/w/` example, the `dar` state row and Pick one 2. The `dar` example rewrite on a topic noun (`xodozel zazozon dar godozer gubulel vayebel.`) was not probed.

### G5: because-and-iff.md, evidentiality.md, holder.md / word-reach.md, special-values.md, hook-compounds.md, hooked-joins.md, solver (A11, A12)

#### because-and-iff.md: `gebem gahum` after a noun
- **Anchor:** because-and-iff.md#choosing-a-hinge (table row line 28, prose line 81)
- **Kind:** Conflict (table vs parser)
- **Evidence:** `zerulal gebem gahum blugalal.` → `[z-rain | g-only-if | [g-because | bl-cloud]]` (one noun phrase, no predicate); `zerulal gahum blugalal.` → `z-rain | [g-because | bl-cloud]`; `zerulal gebem blugalal.` → `z-rain | [g-only-if | bl-cloud]` (each single hinge is a predicate); attached `zalazun dowurol gebem gahum blugalal vayebel.` → `[d-walk | g-only-if | [g-because | bl-cloud]]` (works). Line 81 still says only *After a noun, both hinges take /ɡ/: `gebem gahum`.*
- **Verdict:** *needs user*. Options: (1) the table and line 81 say the noun-side `gebem gahum` only describes a noun (attached use), and a verbless *rain is there only because of clouds* needs a verb; (2) the parser reads `gebem gahum` after a noun as a predicate, as each single hinge already is, with its grammar edit (adds a reading: checkpoint item under D8). **Recommendation:** (medium) option 2, because every other row works as a predicate after a noun and the stacked pair is the one exception, which comes from how the parser nests the stack, not from a meaning; AH3/AH4 leaned to option 1 (medium), so the user should weigh both.

#### evidentiality.md: DEDUCED or INTUITION with `th#N`
- **Anchor:** evidentiality.md#hand-depth (line 224)
- **Kind:** Ruling
- **Evidence:** `zalazun thanam throdol vudurul.` → `z-Alazun | th-DEDUCED | th-2nd-hand | v-departure`; `zalazun thabem throdol vudurul.` → `… th-INTUITION | th-2nd-hand …` (both parse; the reader gives no specific meaning). Line 224 names REPORTED, PATTERN, CLUES and excludes LIVE / MEMORY; DEDUCED and INTUITION are not mentioned.
- **Verdict:** *needs user*. Options: (1) neither is used, as with LIVE / MEMORY (a deduction and a hunch are your own work); (2) DEDUCED + `th#N` = premises known only from reports (parallel to PATTERN / CLUES), INTUITION not used; (3) both used: DEDUCED as (2), INTUITION = a hunch passed on to you (*someone's gut says*); (4) no reading for both (not a spelling, so no unassigned-reserved.md entry; a stated *not used*). **Recommendation:** (medium) option 2, because the page's own test (*counts hands on the evidence, never reasoning steps*) fits premises that came by report, while INTUITION has no evidence to hand on, and someone else's hunch goes through the holder seam (holder.md).

#### evidentiality.md: `thror` under `yel`
- **Anchor:** evidentiality.md#hand-depth (line 226)
- **Kind:** Example
- **Evidence:** `yel zalazun thebam thror vudurul.` → `y-question | z-Alazun | th-REPORTED | th-which-place | v-departure` (parses; *which place* in the hand chain matches the page's *how many hands?*).
- **Verdict:** *agent-settled*: add after line 226 `yel zalazun thebam thror vudurul.` "How many hands did the report that Alazun left pass through?" (answered with a `th#N` word such as `throdol`).

#### evidentiality.md: `th_N` has no example
- **Anchor:** evidentiality.md#source (line 257, *A numbered footnote source is `th_N`*); the form is taught at number-roles.md:114
- **Kind:** Example
- **Evidence:** `zalazun thebam threbal vudurul.` → `z-Alazun | th-REPORTED | th-per-source-1.spelled | v-departure` (`th_1` spelled `threbal`).
- **Verdict:** *agent-settled*: add after line 257 `zalazun thebam threbal vudurul.` "Alazun left, I heard, per source [1]."

#### ranges.md: does `ual` keep the two ends?
- **Anchor:** ranges.md#ranges (table line 33, prose line 61)
- **Kind:** State
- **Evidence:** the reader drops them: `src/interpret/translate-helpers.ts:100-104` counts both ends as in the stretch for `ua` and returns its complement; `translate.test.ts:198` tests it. Line 37 (*`ual` the stretch itself*, after `oel` *keeps both ends*) agrees; no other page uses `ual` as a range hook.
- **Verdict:** *agent-settled*: after line 61 write *The ends belong to the stretch, so `ual` leaves them out too: it keeps everything `oel` does not.*

#### ranges.md: `-n` on a range hook
- **Anchor:** ranges.md#ranges (line 85)
- **Kind:** Example
- **Evidence:** `zazozon oen zahelan vowurol.` → `NAME[z-Azozon | through | z-Ahelan] | v-walk`.
- **Verdict:** *agent-settled*: add after line 85 `zazozon oen zahelan vowurol.` "The Azozon-through-Ahelan group walks." (the range named as one whole, not each member).

#### ranges.md: *a number with no digits is an end too*
- **Anchor:** ranges.md#number-ranges (line 205)
- **Kind:** Forward reference
- **Evidence:** the digitless ends are `zrawal` / `zruwal` / `zrowal` (`zragel oel zrawal` → `z-three | through | z-plus-infinity`), taught on special-values.md (reading order 280) and used as range ends on open-ranges.md:19-44 (287); ranges.md is at 215. Plain digitless `zral` gives `z-more-than-one`, not an end anyone means.
- **Verdict:** *agent-settled* under D4.
- **D4:** (b) open-ranges.md already teaches it (`zrazal oel zrawal`, `zrodol oel zrowal`); ranges.md drops the sentence *A number with no digits is an end too.*

#### word-reach.md: doubting the inner sentence of a dependent
- **Anchor:** word-reach.md#boxes (line 127, after the `thevemem … darl …` example)
- **Kind:** Ruling
- **Evidence:** `zazozon vezuyol balazun darl zodozel thevemem veruvol.` → `z-Azozon | v-tell | b-Alazun | d-that-clause | z-dog | th-doubt | v-run` (parses, `th-doubt` inside the dependent). because-and-iff.md:95 says a stance word inside the sentence after `blarl` belongs to that sentence (the guess is the reason); no page says whose a stance word is inside a reported `darl` clause.
- **Verdict:** *needs user*. Options: (1) a stance word inside a dependent belongs to the inner sentence's content, so under a saying verb it is part of what was said (Azozon tells Alazun the dog probably doesn't run), and you doubt the inner claim yourself in a sentence of your own (`thevemem` plus a resume); (2) a stance word inside a dependent is always yours, so this sentence is *Azozon tells Alazun that the dog runs, which I doubt*; (3) (1) under saying and thinking verbs, (2) elsewhere. **Recommendation:** (medium) option 1, because it matches because-and-iff.md:95 and the box rule that inside words stay inside; settle with a `reading.mjs` probe of who owns the stance before writing.

#### word-reach.md: holder versus no holder for a sake word
- **Anchor:** word-reach.md#whose-it-is (line 176)
- **Kind:** Example
- **Evidence:** word-reach.md:176-182 already has `wawethum goyom zarl zalazun wawethum goyom theyomazozon.`, the first sake word yours and the second Azozon's, and holder.md:147 gives the table row.
- **Verdict:** *already answered*: word-reach.md#whose-it-is lines 176-182 shows the contrast within one sentence; drop the item.

#### word-reach.md: a channel in a question
- **Anchor:** word-reach.md#whose-it-is (line 198)
- **Kind:** Example
- **Evidence:** `yel zazozon thugem vowurol.` → `y-question | z-Azozon | th-LIVE | v-walk`; word-reach.md:166 and :198 say a channel in a question asks about the listener's grounds.
- **Verdict:** *agent-settled*: add after line 198 `yel zazozon thugem vowurol.` "Can you see Azozon walking?" (LIVE asks whether the listener sees it).

#### special-values.md: who or what changes with `vrawal` / `vramowal`
- **Anchor:** special-values.md#special-number-as-verb-and-adverb (line 185) and the zero × exponent `/v/` line 392
- **Kind:** Example (the rule is stated: number-roles.md#number-as-verb-by-marker, line 27: `ra` on `/v/` is transitive *increase (object)*, intransitive *grow*, so the subject grows)
- **Evidence:** `zalazun degewam vrawal.` → `z-Alazun | d-pressure | v-plus-infinity`; `zegewam vrawal.` → `z-pressure | v-plus-infinity`; `zalazun degewam vramowal.` → `z-Alazun | d-pressure | v-+-0e`.
- **Verdict:** *agent-settled*: after line 185 add `zalazun degewam vrawal.` "Alazun raises the pressure without bound." and `zegewam vrawal.` "The pressure rises without bound.", with the line *as on any `ra` verb, the object is what changes, or the subject when there is no object*; after line 392 add `zalazun degewam vramowal.` "Alazun wipes out the pressure completely."

#### Small fix: special-values.md `g+3e` / `g#3e` glosses
- **Kind:** Small fix (parser gloss)
- **Evidence:** still present: `g+3e` → `g-plus-infinity.short`, `g#3e` → `g-last-place.short`; the spelled `grazawal` (*three gazillion*, special-values.md:467) also glosses `g-plus-infinity`; `g+3e-` glosses `g-+-e--3.short`. `g+1e` / `grabawal` gloss right (`g-+-1e`), so only a mantissa other than 1 is hit. Cause: `numberLabel` in `src/parse/morph-gloss-labels.ts:300-307` returns the special-value labels on `digitlessExp` without checking that there is no mantissa.
- **Fix:** guard the four special-value returns in `numberLabel` with `stem.groups.length === 0`, and add `g+3e`, `g#3e`, `g+3e-` cases to `src/parse/morph-gloss.test.ts`.

#### Small fix: word-reach.md holder row
- **Kind:** Small fix
- **Evidence:** still present, word-reach.md:105: example `zalazun theyomazozon vudurul.` (from holder.md#naming-a-holder:20 and practice line 246), link holder.md#what-the-holder-covers.
- **Fix:** keep the link (the rule is there) and take the example from that section: `zalazun theyomazozon thugem vudurul.` *I gather Azozon is watching Alazun leave.* (holder.md:169, seam word mid-clause, covering words on both sides).

#### Small fix: hook-compounds.md syllable italics
- **Kind:** Small fix
- **Evidence:** still present, hook-compounds.md:170: *gue-xa-vu-vul* for `guoxuvuvul` (both the hook vowels and the `xa` are off), and *guem-xe-wu-lel*, which spells no word on the page.
- **Fix:** *guo-xu-vu-vul*, and for `mx` use a word from line 121: `guemxohol` *guem-xo-hol*.

#### Small fix: hooked-joins.md Fix it 1
- **Kind:** Small fix
- **Evidence:** still present, hooked-joins.md:379: `zual vowurol uel bawul.`; `uel` is *through*, *against* is `uol` (table line 95, free hook).
- **Fix:** `zual vowurol uol bawul.`, so the only error left is the free hook after the verb.

#### Small fix: Solver A11, `-ln` name
- **Kind:** Small fix (solver translation)
- **Evidence:** reproduces: probe `zalazun dazozoln vayebel.` `? zalazun dazozon vayebel.` → `yes because t:0.0`. `-ln` is *one thing a name applies to* (terminology.md:755, topic.md:67), so it should not entail the named person.
- **Fix:** in translation, give an `-ln` noun a fresh referent that the name applies to, not the name's own referent; expected verdict `unknown`.

#### Small fix: Solver A12, *tired Azozon* before the verb
- **Kind:** Small fix (solver translation)
- **Evidence:** reproduces: `zazozon gadamul vezuvel hewem blodozel.` (longer-chains.md:52, *Tired Azozon sleeps like a dog*) `? zazozon gadamul.` → `unknown`. Control (the dog is tired, line 46) also `unknown`, as it should be.
- **Fix:** a `/ɡ/` word describing the subject noun adds its property atom for that referent, so the question gives `yes`.

#### Small fix: Solver A12, negative question answers
- **Kind:** Small fix (solver translation)
- **Evidence:** reproduces: `yel zazozon veruvol vul. yaol.` and `… yuol.`, each asked `? zazozon veruvol.` and `? zazozon veruvol vul.` → all `unknown`, with `left t:1.0 unused edge:polar`. Control `yel zazozon veruvol. yuol.` `? zazozon veruvol vul.` → `yes`. polar-inventory.md:304-320 teaches `yaol` = *true, they didn't*, `yuol` = *they did*.
- **Fix:** let the polar edge take a question body that carries `vul`, so `yaol` asserts the negative body and `yuol` its denial.

**Unit notes:** The small-fix rows sit after the grammar rows, not by reading order. The English for the `oen` example ("group") is the agent's own reading of *names the range as a whole* on ranges.md:85. *(new)* The special-values gloss bug also hits the spelled `grazawal` and the `wu` form `g+3e-`, beyond the shorthand the gap line names (folded into that row). The `edge:force` noRow on `yel` in the A12 probes is the separate interpreter small fix, not A12's.

## Rulings U1 to U14 (D11)
<a id="decisions-for-the-user"></a>

These 14 rulings are kept for the user under D10. Each one adds or changes a meaning when the alternatives are real, rests on a low-confidence call about meaning, has two units recommending opposite options, or is a D4 (c) move. The evidence is in the unit's row above. A second research pass on 2026-12-01 checked each recommendation against the pages its row named and probed the forms it cites; each **Research:** line says what that pass found, and the recommendation after it replaces the unit's.

**Decided (D11, 2026-12-01):** the user accepted every recommendation below, as revised: U1 option 1 (with 3 as its reason), U2 1, U3 1, U4 1, U5 2, U6 1, U7 1, U8 1′, U9 2 + 3, U10 1, U11 1, U12 2, U13 2, U14 2. The three new findings at the end are accepted as recommended: in a verbless body the last `/ɡ/` word is the predicate, the `gul hual` parser fix goes in U8's unit, and the resume gloss is a small fix after U12.

**U1. joins.md: a closed adjective list (`… gal`) against a bare row (G1).** (1) The same claim as the bare row, with the qualities taken as one unit. (2) Closed means exhaustive: *a dog that is just angry and big*, like single-item *just X*. (3) `gal` only groups the adjectives, so that a join or a `/w/` word applies to all of them. **Research:** option 2 misreads the closed ending. Exhaustive *just X* is the single-item reading only (joins.md:460, :469); with two or more items, joins.md's ending table gives `-l` *the listed items are the only ones in play* with English *(no extra words)*. Every closed `/ɡ/` or `/v/` list in the docs reads as plain *and*: `gerulol gamezem gul gelazem gal` *big, and neither red nor small* (list-structure.md:201), `vowurol dahelan vayebel val` *walks and sees Ahelan* (verb-and-stance-joins.md). What `gal` adds is grouping: it is the fence that nesting and `wubam` need, and it stops a `/ɡ/` after a noun join from being SHARED (list-structure.md:164); in a verbless body, a `/ɡ/` after a closed list is the predicate (verbless-sentences.md). `zodozel gonumul gelazem gam vowurol.` parses with `g-and.open`. **Recommendation:** (medium-high) option 1, with option 3 as its reason: the same claim as the bare row, the qualities taken as one list, and `gam` adds *(and possibly more)*.

**U2. clause-sequence.md: what `xun` denies (G1b).** (1) `A xun B` = A, and after it B does not happen: a second way to say `A xan B vul`. (2) B was the expected next step after A, and it did not come: the sentence claims the expectation too. (3) Only the order is denied: B did not follow A, and may have come first, which overlaps `xuon`. **Research:** the *parallels the `u` set join* reason does not hold: `xul` denies both clauses (*neither*), and `xun` asserts A. The stronger reason is that expectations already have their own words: `uom` *contrary to* with a channel or plan (contrary-to.md:84), `thezem` *although*, MIRATIVE `themem` (mirative.md), and `thelom` *not yet*. Option 2 would put a second expectation claim inside a join, where none of those can grade or own it. The table, the gloss `x-and-then-not` and the page's example all state option 1 already, and a second way to say `A xan B vul` is no cost. **Recommendation:** (medium) option 1. Whatever the ruling, the reader must carry the denial (a reader bug, logged with the plan).

**U3. comparatives.md: a `/w/` word with a tie (G2).** (1) No reading: the parser rejects it. (2) It grades the shared quality (*equally, and very, challenging*), so a tie with `/w/` claims the quality, unlike a bare tie. (3) It grades how close the match is (*nearly as*), which overlaps `zoem`. **Research:** inside a rank fence, the `/w/` slot is always about the comparison. After `zol` it sizes the gap (`wohalal`, comparatives.md#degree); `wrodol` names a place on the scale, and "outside a rank fence an ordinal on `/w/` has no reading" (comparative-arity.md:72). A tie's own size goes on `/h/` as a factor (`zoel gelazem hradol` *twice as big*, comparative-arity.md#factor), and how close the match is is already the tie's ending (`zoel` / `zoem`). A tie has no gap to size. Option 2 would make the same slot grade the quality only after a tie, and would make a tie claim the quality, against comparatives.md:123. *Both very challenging* stays `zazozon zalazun zal welazem gamahum.` **Recommendation:** (medium) option 1, with that reason in design-decisions.md.

**U4. relations.md: `ganem` on a thing noun (G3).** (1) Any noun: the noun stands or acts for B (*a book on Alazun's behalf*). (2) Person nouns only (a representative); a thing takes `ol` (*a book for Alazun*), and `danal ganem blalazun` is a usage error. (3) No reading on a thing noun. **Research:** the root's own seed is a thing that stands for a person: 🪪, *the card stands as their face* (relations.md:205). A thing on `ganem` reads the same way: it stands for B, or is given or sent in B's name (a ballot cast for Alazun as proxy, flowers sent on the team's behalf). That overlaps neither `ol` *for* (purpose) nor a plain `/b/` recipient. **Recommendation:** (medium) option 1; the page's `danal ganem blalazun` keeps its gloss.

**U5. compounds.md: a hand-built `x` spelling when a dictionary word exists (`zohexeboral`) (G3).** (1) The same meaning as the entry; preferring the entry is only a usage rule. (2) The hand-built word means the literal pairing, not the familiar kind (*a bell on a door*, not *a doorbell*). (3) No reading: the parser rejects an `x` spelling of a listed pair. **Research:** design-decisions.md has no rule against it. Dictionary entries are fixed kinds whose meaning is often not the literal pair: `analayebel` *read* is book + eye, and `anamurewel` *technology* is knowledge + wrench (compounds.md:89). An entry can also carry an abstract sense of its own (*bedroom* `-m` = *sanctum*, lexicon.md:174), which no `x` build has. The lexicon procedure already draws the line: "Pairings made on the spot stay live `x` compounds" (lexicon.md:185). **Recommendation:** (medium-high) option 2. compounds.md's Fix it (:285) gains the reason.

**U6. label-seams.md: a reach vowel on a `/z/`, `/d/`, `/b/` or `/h/` content word (G3).** (1) On a noun, the reach says how far the noun's label holds of the referent (`zodozethul` *a dog, this time*, acting as one). On an event-root noun, it names the event at that reach (`zenumuthal`). On `/h/`, it says how far the manner reaches (`hadurothul` *hastily, this time*). (2) Only the `/ɡ/`, `/v/` and `/h/` readings are taught, and on a noun the reach is limited to event roots; on a thing root it has no reading. **Research:** option 2 contradicts the page. label-seams.md:59 already lists `/z/`, `/d/` and `/b/`, and :61 puts a reach on a thing root: `zuwethul` *a microphone, this time*, something serving as one. :167 says the seam "labels the word itself (the act on a verb, the quality on an adjective, the manner on an adverb)", so option 1 only adds *the noun's label on a noun* to that list. *A dog, this time* is the microphone case: something playing a dog. `zodozethul vowurol.` and `zagayuthul vowurol.` parse. **Recommendation:** (medium-high) option 1.

**U7. very-and-slightly.md: move the page earlier (D4 (c)) (G4, G2).** (1) Move it into beginner *Counting and comparing*, just before comparatives.md. Its short-reply paragraph and three Practice items move to fill-ask-jobs.md#short-replies, and comparatives.md uses `wamezem` for *slightly more*. (2) The same, but at the end of *Pointing and describing*, with the other describing words. (3) Keep it where it is. comparatives.md drops *slightly* from its heading, and *slightly more* goes on very-and-slightly.md. (4) Split it: the five-word table joins clause.md#adjective-detail-w, and `haburom` stays on an intermediate page. G2 also found D4 (a): `zazozon zalazun zol wamezem gamahum.` passes the learning-order check at comparatives.md#degree, so comparatives.md could introduce `wamezem` in place, as it already does `wohalal`, with no move. **Research:** the page passes learning-levels.md's Beginner gate. Corpus: *very*, *a bit* and *completely* are first-conversation English, and `welazem` is already Beginner. Usable: one slot already taught, five words. Slice: the table alone. The same doc says to prefer the earlier band when a later one "would leave Beginner examples unwritable", which is comparatives.md's *slightly more*. Option (a) teaches one word in place and leaves the other four in Intermediate against that gate. No Beginner page between left-bound-adjectives.md and numbers.md uses a degree word in its English (only spans.md and hooks.md, as loan or aside examples), so options 1 and 2 cost the same edits. **Recommendation:** (medium-high) move it into Beginner. Option 1 keeps the words next to their first use; option 2 puts them with the other describing words. Choosing between the two is a matter of taste.

**U8. label-reach.md: a hedge, `hual` and `gul` on one kind word (G4).** Today `zazozon godozel hual gul.` glosses the final `gul` as `g-no` (not `g-not`), and `zazozon godozel gul hual.` is an error. (1) All three combine, in either order, and the order sets the scope; the parser accepts both. (2) A hedge plus only one of `hual` and `gul`; a denied habitual kind takes another route. (3) The page states what the parser does now, and `gul hual` is logged as rejected. **Research:** on a verb, the parser already settles both orders. `zazozon vowurol vul hual.` is `[v-walk | v-not | h-always]` (*never walks*), and `zazozon vowurol hual vul.` is `h-always | v-no`: a join closes only items of its own letter right before it, so a `vul` after `hual` has no item and stands alone. The kind word's `g-no` after `hual` is that same rule, so it is not a gloss bug. The error on `godozel gul hual` is the outlier: a parser gap, since the verb form parses. This replaces option 1's *either order* with (1′): all three combine in one order, hedge, kind, `gul`, `hual` (`zazozon waburom godozel gul hual.` *never a dog, sort of*, which errors today like the form without the hedge), as on a verb; `gul hual` is a second way to say `hal` *never*. **Recommendation:** (medium) option 1′, with the parser fix for `gul hual` and its grammar edit. The `g-no` small-fix check is dropped.

**U9. more-turn-words.md: `?` after stacked act words (G4).** (1) The rule covers only stacks whose first word asks (`yel …`). A rhetorical `yal yel` takes no `?`. (2) The rule keeps "either word", and the rhetorical examples gain a `?`. (3) This can be chosen with (1) or (2): in a fill-ask body, `?` goes on the fill-ask word, as on questions.md (`yel yal ?zar …`), and a free `?` after the stack is only for yes/no bodies. **Research:** the same section already writes `?` on a stack whose first word does not ask: `yul yel ? zawan vudurul.` *Must you leave?*, which "forbids and only sounds like a question, so no answer is owed" (more-turn-words.md#stacked-questions). Option 1 would have to strip that `?` too. questions.md#question-tone defines `?` as the raised voice of a question and says it is never required, and in a stack the second act word is "how it sounds" (more-turn-words.md:174). So `?` follows the sound, and the rhetorical examples without it are not wrong, only unmarked. Option 3 is unchanged: `yel yal ?zar dubogal vabuvul.` parses. **Recommendation:** (medium) 2 + 3. The rhetorical examples gain `?` for consistency, and fill-ask bodies take `?` on the fill-ask word.

**U10. fill-ask-roles.md: a reported question (`derl` + blank in a statement) (G4b).** (1) `derl` owns its blank in a statement too: `zazozon vanam derl zar vowurol.` = *Azozon knows who walks* (a reader change). The cost is that *whether someone walks* under `derl` loses `zar` and needs another form. (2) The parser stands: in a statement, `derl zar` is *whether someone walks*. fill-ask-roles.md drops the reported-question sentence, and a reported *who* has no form yet. **Research:** the page's reason does not depend on the outer act: "`derl` (*whether*) is itself question-like, so its blank belongs to it" (fill-ask-roles.md:94). The cost is smaller than the row says. *Whether anyone walks* is `derl zer vowurol` (`zer` *anyone*, which parses as `z-anything` under `derl` and `z-any` under `yel`), the same form a yes/no question already uses, because `zar` under `yel` is already a blank. **Recommendation:** (medium-high) option 1, one rule for `derl` under any act.

**U11. resume-sense.md: does `dugowur` mean *the quiet one* or *that quality* (G4c)?** (1) Always *that quality*, like verb → noun (*that action*, not the doer); *the quiet one* uses a role pointer or the name. (2) Always *the quiet one*, and *that quality* has no recast. (3) Both, and context decides, as the page says now. No pin helps, because `-rm` reaches the root's own `-m` sense. **Research:** every other recast on the page's table names the antecedent itself in a new role, and verb → noun says "the doing, not the doer". *The quiet one* already has a form on the same page, its *English one* rule: `dar` plus the resume on `/ɡ/` (`zalazun dar gugowur vayebel.` parses as `[d-something | g-←quiet]`, *sees one that is quiet*). So option 1 loses no meaning. **Recommendation:** (medium-high) option 1.

**U12. collectives.md: does plain `-r` after a collective verb stay collective (G4c, new)?** (1) Plain `-r` resumes the whole act, collective included, and `-rx` says so explicitly. (2) Plain `-r` resumes only the action, leaving collective or not open, and `-rx` keeps it collective. **Research:** a plain resume does not copy marking after the stem. can-and-cant.md:55: "A plain resume (`vowuror`) would drop the *can*", and *so can I* writes the `x` + vowel again (`vowuroxar`). Collective `-x` is the same kind of marking, and with no verb `-x` the page already leaves *together or separately* open (collectives.md:69). The glosses disagree today: `vozuyer` glosses `v-←sing-x` and `vozuyerx` `v-←sing-x-x` (a gloss small fix whatever the ruling). **Recommendation:** (medium-high) option 2.

**U13. because-and-iff.md: `gebem gahum` after a noun (G5; moved from the rewrite).** (1) The table says the noun-side `gebem gahum` only describes a noun (the attached use, which works); a verbless *rain is there only because of clouds* needs a verb. (2) The parser reads `gebem gahum` after a noun as a predicate, as it already does each single hinge, with its grammar edit; this adds a reading, so a checkpoint item goes with it under D8. **Recommendation:** split. The rewrite's AH3 and AH4 recommended (medium) option 1, because it matches the parser and adds no rule. G5 recommends (medium) option 2, because every other row in the table works as a predicate after a noun, and the stacked pair is the one exception, which comes from how the parser nests the stack. **Research:** the gap is not specific to the hinge pair. The reader gives no predicate to any verbless body of a noun and two `/ɡ/` words: `zodozel gonumul gelazem.` and `zanal godethur guwathal.`, which sakes.md:176 teaches as a sentence (*My book is a slog for now, but it builds lasting competence*), both read `claim verb - | z …` with both words as adjectives on the subject, the same shape as `zerulal gebem gahum blugalal.`. So option 1 *matches the parser* only in the sense that the parser also leaves a taught Beginner sentence unread. Its only argument is parser cost, which is not a cost here. **Recommendation:** (medium-high) option 2, fixed together with the general noun + two `/ɡ/` case (new item below).

**U14. evidentiality.md: DEDUCED or INTUITION with `th#N` (G5).** (1) Neither is used, as with LIVE and MEMORY: a deduction and a hunch are your own work. (2) DEDUCED + `th#N` = premises known only from reports (parallel to PATTERN and CLUES); INTUITION is not used. (3) Both are used: DEDUCED as in (2), and INTUITION = a hunch passed on to you (*someone's gut says*). (4) A stated *not used* for both. **Research:** evidentiality.md#hand-depth already reads the other two reasoned channels with `th#N` as evidence known only from reports (PATTERN, CLUES), and DEDUCED is the third reasoned channel (*it must hold if the premises hold*), so premises by report pass the page's own test. Someone else's hunch has a form: under a holder, "another channel" is how the holder knows (holder.md:149), so `zalazun thebamazozon thabem vudurul.` (parses) is *Azozon's gut says Alazun left, as Azozon told me*. **Recommendation:** (medium-high) option 2.

**Found in the research pass (new):**

- *Reader, verbless noun + two `/ɡ/` words (needs user):* the reader gives no predicate to `zodozel gonumul gelazem.` or to sakes.md:176's `zanal godethur guwathal.`. Before the U13 fix, someone must rule which reading a bare row has in a verbless body: both words are predicates (sakes.md's reading), or the last word is the predicate and the earlier ones describe the noun (*an angry dog is big*). verbless-sentences.md settled only the closed-list case (`… gal`). **Recommendation:** (medium) the last word is the predicate. Each meaning then has its own one-sentence form: the bare row is *an angry dog is big*, and `zodozel gonumul gelazem gal.` (parses, `z-dog | [g-angry | g-big | g-and]`) is *a dog is angry and big*. If both words were predicates, the bare row would only repeat the `gal` form, and *the angry dog is big* would need a verb or two sentences. It also extends predication.md's rule that a `/ɡ/` word inside a longer sentence describes its noun. The cost is in the docs only: sakes.md:176 becomes `zanal godethur guwathal gal.` (parses), and a learner's `zazozon godozel gelazem.` reads *Azozon the dog is big*, so *Azozon is a big dog* takes `gal`. With this rule, U13 option 2 needs one more statement: `gebem` right before `gahum` is part of one hinge and shares its `bl-` partner, so the pair is the predicate.
- *Parser:* `zazozon godozel gul hual.` errors as a short reply while `zazozon vowurol vul hual.` parses (U8). **Recommendation:** fix it in U8's unit, with label-reach.md's edit that states the order, not in the small-fixes phase, because it changes what the parser accepts.
- *Gloss:* a plain `-r` resume of a collective verb carries the antecedent's `-x` in its gloss, and `-rx` doubles it (U12). **Recommendation:** a small fix after the U12 ruling. Under option 2, `vozuyer` glosses `v-←sing` and `vozuyerx` glosses `v-←sing-x`.
