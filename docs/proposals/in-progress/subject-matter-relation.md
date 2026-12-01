# The *about* relation (*a book about X*)

**Status:** IN PROGRESS 2026-12-01: phase 1 **stopped at P0 step 6**, before the wave (finding under Open decisions, *Where `hehugom` is anchored*). P0 landed (76699737, 2d1eb513) and was reverted (fad7c19b); the tree is as before P0. The user settled both open decisions on 2026-12-01 (see Open decisions); restart at P0. READY 2026-12-01. Split off the depiction relation in `grammar-gaps.md` (its depiction Q3). **User decisions** (all 2026-12-01): *what a work is about* gets its own relation, separate from depiction (what a work shows). Every open-question recommendation of the idea is accepted: (Q1) the hash root `ehugo`, no new root; (Q2) an overlay row on `ehugom` `g` / `h`, taught in of-relations.md's table; (Q3) *as for* and *about* are one reading; (Q4) a transcript is origin (`gaham`); (Q5) the English name and the gloss on both slots are *about*, with *as for* kept as one English rendering.  
**Related:** [of relations](../../grammar/intermediate/of-relations.md#of-relations), [consent](../../grammar/intermediate/permission-consent.md#consent), [topic](../../grammar/intermediate/topic.md) ([topic words and dependents](../../grammar/intermediate/topic.md#topic-dependents), [asking about the topic](../../grammar/intermediate/topic.md#topic-question)), [complex chaining](../../grammar/intermediate/longer-chains.md#complex-chaining), [terminology: as-for](../../grammar/terminology.md#as-for), recipes ([as for](../../grammar/say-people-places.md#as-for), [*about*](../../grammar/english.md#about), [*of*](../../grammar/english.md#of)), [linking-clauses cheat sheet](../../grammar/cheat-sheets/linking-clauses.md), [syntax-test corpus](../../meta/syntax-test-corpus.md), [interpreter construction ids](../../meta/interpreter.md), [`data/lexicon-overlays.csv`](../../../data/lexicon-overlays.csv), [`src/parse/morph-gloss.test.ts`](../../../src/parse/morph-gloss.test.ts), [round-trip ratchet](../../../src/round-trip/round-trip-ratchet.json)  
**Depends on:** none.  
**Order:** starts after `grammar-gaps.md` closes: its phase 7 (unit 7c) writes of-relations.md's Practice, which this plan also edits. Before P0, the user's uncommitted edits to `src/parse/morph-gloss.test.ts` (present on 2026-12-01) are committed or set aside; P0 edits one line of that file and cannot stage part of it.  
**Design authority:** `ehugom` on `/ɡ/` and `/h/` becomes an of-relation overlay with gloss `about` (it was the ordinary abstract, glossed `g-topic` / `h-as-for`): `gehugom` + `bl-X` after a noun is *about X*; `hehugom` + `bl-X` on the event is *about X* with a say, know or make act, and *as for X* elsewhere. Bare `gehugom` (no `/b/`) loses its *topic* reading and reads as an of-relation with the subject matter left open, so topic.md's *which topic?* (`yel zar gehugom.`) becomes `yel hehugom blar.` *About what?*. A transcript is taught as origin (`gaham`), not depiction. No other form changes.

## Problem

Once the depiction relation landed, *a photo of Alazun* had a form, but *a book about Alazun*, *a song about rain* and *a talk about the budget* have no taught one. Depiction can't stand in for them, because the two readings come apart on the same nouns:

- **Footage vs. a documentary.** *A video of the match* means the match was recorded and appears in it. *A video about the match* can be all interviews.
- **Imitating vs. discussing.** On `/h/`, *Azozon speaks, depicting Alazun* means imitating Alazun; *Azozon speaks about Alazun* means discussing Alazun.
- **Figure and theme on one work.** A painting can show a mother and child and be about grief.
- **Consent and evidence.** Being in a photo raises a question about your image; being the subject of an article raises one about your privacy or reputation. A photo that shows an event is a channel of seeing; a story about it passes on a report.

Ageben already uses `hehugom` + `/b/` for *about* in the recipe track (*describe*: `zazozon hehugom blodozel vezuyol balazun.`), and `gehugom blalazun` after a noun already parses, but no stage page teaches it as *about*, and its glosses say *topic* and *as for*.

## Goals

- *A book about X* and *talk about X* are taught on of-relations.md beside depiction, as one more of-relation.
- The gloss and the English name are *about* everywhere; *as for* stays an English rendering of `hehugom`.
- Every page that used `gehugom` for the discourse topic, or glossed it *topic*, agrees with the new reading.
- of-relations.md's Practice tests the new relation.

## Non-goals

- No new root, and no change to the discourse topic (`/x/`, `alen`).
- No change to the root's lexicon row: its abstract stays *topic* (the sense of `zehugom`), and `english_by_pos` keeps `m.h:as-for` for the English helper, since *as for* is still a rendering. The overlay row sets the gloss.
- No style gate (style reviews run only for new pages until `grammar-newcomer-rewrite.md` is done); the closing step queues one there.

## Design

**Hosting**, as for depiction: `gehugom` right after the noun with the subject matter in a `bl-` word, and `hehugom` on the event.

> `zazozon danal gehugom blalazun vayebel.` *Azozon sees a book about Alazun.*
>
> `zazozon vezuyol hehugom blalazun.` *Azozon talks about Alazun.*

**One reading on `/h/`.** `hehugom` says what the clause concerns. With a say, know or make act, that is what the act is about; with other acts it reads as *as for* (`hehugom blalazun zodozel veruvol.` *As for Alazun, a dog runs*). A clause with two `hehugom` can't say which one sets the scene; `/x/` does that instead.

**The line with depiction.** Depiction means the work reproduces how the thing looks, sounds or is shaped (images, recordings, models, maps, statues, imitation). *About* covers everything else, however the work conveys it: *a description of the house* and a character based on Alazun are *about*. A transcript is neither: it is made from the speech, so it is origin, `zazozon dobonol gaham blezuyol vayebel.` (as *the sound of the drums* is). Teaching examples avoid the transcript case except in that one **Compare with** line.

**Figure and theme on one work.** A second relation after the pair attaches to the `bl-` noun ([complex chaining](../../grammar/intermediate/longer-chains.md#complex-chaining)), so one goes before the noun with `gl-`: `zazozon glehugom blezahem dugewel guvam blodozel vayebel.` *Azozon sees a photo of a dog, about liberty.*

**Consent.** A person a work is about is a `bl-` word inside its phrase, so under D-78 their yes is still `hwevam bl-X`, as with depiction.

**The topic question.** Under the overlay, `zar gehugom` asks *what is about something?*, so topic.md and english.md ask `zazozon vezuyol. yel hehugom blar.` *Azozon talks.* *About what?*; the natural answer is still a lone `/x/` word, which sets the topic.

**Why the hash root** (research, 2026-12-01). Its abstract already means subject matter (aliases *issue, theme, matter, subject*), the recipe track already uses it for *about* (*describe*, *define*; syntax-test corpus STC-62 and STC-178), and a dedicated root would leave two words for *about* with every say verb. Depiction took a dedicated root because its nearest abstract (`gewem`) meant *like*; that reason does not apply here. The book and speech roots have their abstracts taken (📖 *knowledge*, 💬 *discourse*, 📜 *tale*, 📰 *news*), and the empty ones (📃, 📓, 📁) have no tie to *about*.

**Trial, 2026-12-01** (the two overlay rows added, measured, then removed): every form above parses, and `--at` flags none against its page; `regloss-docs` rewrites 6 glosses (topic.md :124, :253, :270, :327, :374; say-people-places.md :17); the `reading` printout files `hehugom` as `relation overlay:of_relation:h` instead of an adverb detail, and `yel hehugom blar.` carries the previous clause in. The round-trip ratchet moved: `unit:h` 16 → 14, `slot:newMember` 179 → 178, `claim` 140 → 141, `edge:force` 36 → 37, and `overlay:of_relation:h` 0 → 1, a key the ratchet stores at 0 and `--accept` refuses to raise (see P0).

## Plan

One phase, run with subagents: an orchestrator data step, a wave of three prose units, the orchestrator's registry and tool steps, then a checkpoint unit after the merge (folded in, so that no phase holds a single unit). At the end of the phase, and whenever the user says to stop partway, the orchestrator [consolidates this proposal](../../meta/procedures/proposals.md#consolidate) before the session ends.

**Why this shape.** The overlay must exist before the prose, so that each worker's `parse.mjs` shows the new glosses; it is two CSV rows, small enough for the orchestrator. The three wave units edit disjoint pages and need none of each other's output. The checkpoint needs 1a's taught forms, so it runs after the merge. Registry files (lexicon CSVs, `interpreter.md`, cheat-sheet hand rows, the drill allowlist, the round-trip ratchet, `scripts/lib/test-doc-reads.json`, `AGENTS.md`, `.claude/`) are the orchestrator's except where a **May edit** names one.

### P0 (orchestrator, before the wave)

1. `data/lexicon-overlays.csv`: after the `uvam` rows, add `ehugom,h,#️⃣,of_relation,about,of-relation about (subject matter: what a work or act concerns),a hashtag marks what a post is about; about is what the work or act concerns in /b/,of-relations.md#of-relations` and the same row with `g`.
2. `src/parse/morph-gloss.test.ts:765`: the expected line becomes `[h-about | bl-Azozon] | z-Alazun | v-walk`.
3. `docs/meta/interpreter.md`: add `overlay.ehugom.g` / `.h` beside `overlay.uvam.g` / `.h` in the construction ids.
4. `npm test -- src/parse/morph-gloss.test.ts`, then `npm run verify -- --since HEAD --fast`; commit.
5. `npx --no-install tsx scripts/regloss-docs.ts --write` (expect 6 glosses), committed alone ([fence automated rewrites](../../meta/procedures/proposals.md#fence-automated-rewrites)).
6. `npm run -s round-trip -- --ratchet` and compare with the stored ratchet. Find the trip behind `overlay:of_relation:h` (`npm run round-trip -- --texts overlay:of_relation:h`). If the key still stands above 0 after 1b rewrites the topic question, it is a blocking *weaker checks* decision: [stop and alert](../../meta/procedures/proposals.md#stop-and-alert) at the end of the wave, with the trip and the options (fix the trip's realizer gap, or raise the key by hand with a recorded reason).

Then `npm run verify -- --baseline` and `npm run unit-worktree -- add 1a 1b 1c`.

### Wave

**1a The *about* relation on of-relations.md.**
Agent `proposal-worker`, `model: opus`, effort `high`.
Teach the [design](#design) on [of-relations.md#of-relations](../../grammar/intermediate/of-relations.md#of-relations): the lead (*five ties* → six, naming *what a book or talk is about*); an example block for *a book about Alazun* and a `/h/` table row for *talks about Alazun*; the sentence on what `hadam` / `huvam` name on an event, extended to `hehugom`; the plain-noun list (`zehugol` *a hash mark*); the paragraph that says `guvam` is not what a book is about, now naming `gehugom` and the footage vs documentary contrast; the figure-and-theme example with `gl-`; the page's own table under the cheat-sheet marker (`hehugom` / `gehugom`, *what a work or act is about*, *about*, `ehugol` #️⃣, cue: a hashtag marks what a post is about); **Compare with** lines for the transcript (origin `gaham`) and for *as for* (`hehugom` with an act that is not saying, knowing or making, linking back to [topic words and dependents](../../grammar/intermediate/topic.md#topic-dependents)); the `<!-- Agent summary -->`. On [permission-consent.md#consent](../../grammar/intermediate/permission-consent.md#consent), the depiction sentence (about line 142) also covers a person a work is about, in English with no form, since of-relations.md comes later. Leave Practice to 1d.
**May edit:** `docs/grammar/intermediate/of-relations.md` (not its Practice), `docs/grammar/intermediate/permission-consent.md`.

**1b The topic question and the terminology entry.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
[topic.md#topic-question](../../grammar/intermediate/topic.md#topic-question): the question becomes `zazozon vezuyol. yel hehugom blar.` *Azozon talks.* *About what?*, with its prose, gloss and Agent summary; the **Compare with** table row *Setting the scene for one sentence* stays `hehugom` *as for*. Practice item **2.** (`yel zar gehugom.`, about line 374) becomes the same question, same kind and count. The New words row for `hehugom` keeps *as for*. [terminology.md](../../grammar/terminology.md): the *As-for* entry becomes *About*, filed in its alphabetical place, keeping `<a id="as-for"></a>`: the of-relation `gehugom` / `hehugom` + `/b/`, what a work or act is about, read as *as for X* with other acts; it links [of relations](../../grammar/intermediate/of-relations.md#of-relations) and keeps the recipe link; update the two `[as-for](#as-for)` mentions (about lines 685 and 1063) to the new name.
**May edit:** `docs/grammar/intermediate/topic.md`, `docs/grammar/terminology.md`.

**1c Recipes and the syntax-test corpus.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
[say-people-places.md#as-for](../../grammar/say-people-places.md#as-for): retitle to *About and as for (`hehugom`)*, keeping the id; say that with a say, know or make verb it is *about*, add the noun use (`gehugom`, *a book about Azozon*) with a link to [of relations](../../grammar/intermediate/of-relations.md#of-relations); check the page's *As for* Practice still reads true. [english.md](../../grammar/english.md): the `hehugom` rows (about lines 47, 81, 101) name *about* / *regarding* / *as for* and link of-relations as well; add a row *a book about X* → `gehugom` + `/b/`; the *what are we talking about?* row (about line 368) becomes `zazozon vezuyol. yel hehugom blar.`; in the *of* table, add *a transcript of the speech* → origin `gaham`. [syntax-test-corpus.md](../../meta/syntax-test-corpus.md): STC-62 and STC-178 glosses and notes say `about`.
**May edit:** `docs/grammar/say-people-places.md`, `docs/grammar/english.md`, `docs/meta/syntax-test-corpus.md`.

### After the merge (orchestrator)

In order: cheat-sheet hand rows in [linking-clauses.md](../../grammar/cheat-sheets/linking-clauses.md) (beside the `huvam` / `guvam` rows, about lines 237 and 313); `npm run cheat-sheet-blocks -- --write`, alone; `npm run page-readers -- --write`, alone (of-relations.md's read-by block counts 12 overlay rows); the reported registry edits; `npm run test-doc-reads -- --write FILE…` for reported tests; `npm run round-trip -- --lower` (and P0 step 6's check); `npm run english-helper-recall -- --check`, result on the Status line.

**1d Checkpoint: the *about* relation.**
Agent `checkpoint-writer`, `model: opus`, effort `high`. Runs in the main checkout after the steps above; the orchestrator rebuilds the pack (`node scripts/checkpoint-pack.mjs`) right before it.
Follow [drill-generation.md](../../meta/procedures/drill-generation.md) (Execute, Recycle) as a **top-up** on of-relations.md: at least one item for `gehugom` on a noun and one for `hehugom` on a say act, in a direction and kind the sitting is short of, within the procedure's limits.
**May edit:** the Practice section of `docs/grammar/intermediate/of-relations.md`, the drill allowlist.

Then the [rebase onto `main`](../../meta/procedures/proposals.md#rebase-before-the-final-check) and the gate.

### Rule digest
<a id="rule-digest"></a>

Copied into every brief, with the brief's own items, files and worktree path.

> - The language is **Ageben**. Write only current forms and current English names.
> - **The design:** `ehugom` on `/ɡ/` and `/h/` is now an of-relation overlay, gloss `about` (P0 landed it). `gehugom` + `bl-X` after a noun is *about X*; `hehugom` + `bl-X` is *about X* with a say, know or make act and *as for X* elsewhere. Depiction (`guvam`) is how a thing looks, sounds or is shaped; everything else a work conveys is *about*; a transcript is origin (`gaham`). Two relations on one noun: one before it with `gl-`. The topic question is `yel hehugom blar.`.
> - **Check forms** in one batched call: `node scripts/parse.mjs --check-lexicon '<a>' '<b>' … --at <page>#<id>` (a gloss or an error per input; `--at` flags constructions taught later). Use `--llm-prompt` only to work out what a sentence means. Count examples with `node scripts/find.mjs`, never grep.
> - **Roots** come from the lexicon or `npm run convert-word`; never spell one by hand.
> - **Registry files** (lexicon CSVs, `interpreter.md`, `design-decisions.md`, `unassigned-reserved.md`, cheat-sheet hand rows, the drill allowlist, level reviews, `scripts/lib/test-doc-reads.json`, `AGENTS.md`, `.claude/`): edit one only if your **May edit** names it. Otherwise report the exact old and new text. Never edit a `<!-- generated -->` block.
> - **Grammar prose:** follow the [doc-style checklist](../../meta/doc-style.md#checklist), the [house cast](../../meta/grammar-docs.md#house-cast) and [marking Ageben](../../meta/grammar-docs.md#marking-ageben). Stage pages never link forward or into `say-*.md`. Write `*a* / *b*`. No omissible leading assertion turn. When a section's rule changes, update its `<!-- Agent summary -->`. Before reshaping a table or rewording Practice, read the page's read-by block. When you change an existing Practice item, keep its count and kind.
> - **Read slices:** `npm run -s outline -- FILE` first, then the line ranges you edit. Never read a whole long page.
> - **Worktree:** start every Bash command with `cd <wt> && `, and give every Read, Edit and Write path as `<wt>/…`.
> - **Check:** `npm run verify -- --changed`, in its own Bash call. Never run a full `verify`, `npm run build` or a bare `npm test`. A failure that names only a registry change you are reporting, or a stale generated cheat-sheet block, is expected; say so.
> - **Decisions:** settle none your brief does not settle. Write it up (problem, options, **Recommendation:** with (high), (medium) or (low)), skip the item, and go on.
> - **Stop and report** instead of working around it, when: a premise of the item no longer holds; later items would need a different design; skipping would leave a broken state; or a file you need is not on your list.
> - At about 25 tool calls, check what is left. If it is small, finish the item, even past 25 calls. If a significant amount is left (more than a few edits, or pages you have not read yet), stop at a clean point, leave the tree green, and report: done, left (as steps), files touched.
> - **Report** (about 150 words; no narration, no file list): done (one line); forms or glosses a later unit needs; files touched (count); registry edits (exact old/new); tests to record; `AGENTS.md` / `.claude/` lines; the `verify` line; skipped, with the write-up; lexicon choices; **left:**; **inefficient:**.

### Gates

- **Unit:** its scoped check, `npm run verify -- --changed` (`--allow-generate` for 1d).
- **Phase:** P0's checks; `npm run verify -- --baseline` before the worktrees; after the steps above and the rebase, one full `npm run verify -- --allow-generate` against the baseline.
- **Recall gate:** 1c edits `english.md` and `say-people-places.md`, so `npm run english-helper-recall -- --check` runs after the merge; a drop is this phase's to fix.
- **Final:** a full `npm run verify` against an empty baseline, once no **generate** row is left (if the phase gate already passed that way, it is the final gate).
- **Style:** no style gate (Non-goals); each prose brief names the doc-style checklist.

### Commits

About 11: P0's data, test and interpreter ids (1); the regloss output, alone (1); one per wave unit, in its worktree, staging only its **May edit** files (3); the cheat-sheet hand rows (1); the cheat-sheet blocks, alone (1); the page-readers block, alone (1); the round-trip ratchet, if it moves (0–1); 1d (1); closing (1). Each message starts `subject-matter-relation.md <ID>: <name>`, then `[skip-cd]` and the co-author line. A review-later decision gets its own commit, *`subject-matter-relation.md`: decide <topic> (agent, <confidence>)*.

### Closing
<a id="closing"></a>

After the gate, the orchestrator adds one item to `grammar-newcomer-rewrite.md`'s plan: a `style-editor` review (`model: fable`, effort `high`) of the sections this run changed (`npm run changed-sections -- <rev before P0>`), to run once that rewrite is done. Then it deletes this file with `git rm`, since the grammar pages, meta notes and data own every result.

## Open decisions
<a id="open-decisions"></a>

**Where `hehugom` is anchored** (blocking: it goes against Design authority and user decision Q2, and every unit builds on it; found 2026-12-01 in phase 1's baseline). With both overlay rows anchored at `of-relations.md#of-relations`, `lint ageben` flags every `hehugom` / `gehugom` on topic.md as taught later: topic.md comes first and teaches and drills `hehugom` *as for* (:124 in *The topic pronoun*, :247 and :253 in *Topic words and dependents*, Practice :327, New words :297), and 1b's new `yel hehugom blar.` would be flagged too. The root's `core` cell (`ehugo` → `topic.md#intermediate-practice`) also fails, since New words then lists an overlay word. The plan's trial ran `--at` only on of-relations.md. Other things the baseline showed: `flashcards` and `docs:publish` fail until the anchor section has an example of each overlay, so P0 can't be green on its own; the generated cheat-sheet and the WordNet and lexicon tests need `--allow-generate`.
- **A.** Anchor the `h` row on topic.md, where `hehugom` is first taught (`#topic-dependents`, with :124's example moved after it or rewritten; or `#topic-pronoun`). The `g` row stays on of-relations.md, which teaches *about* on both slots. Drop the `ehugo` core claim, as `grammar-gaps.md` did for `uva`.
- **B.** Keep both anchors on of-relations.md, and take `hehugom` off topic.md: *as for* and the topic question move to of-relations.md or later. That changes topic.md's teaching and its checkpoint (scope).
- **C.** Allowlist the topic.md uses (a weaker check).

**Recommendation:** (medium) A, anchored at `#topic-dependents`, where *as for* is already taught. The learner meets `hehugom` where they meet it now, and of-relations.md extends it to *about*.

**User decision (2026-12-01):** A, as recommended: the `h` row anchored at `topic.md#topic-dependents`, the `g` row on of-relations.md, and the `ehugo` core claim dropped.

**The `overlay:of_relation:h` ratchet key** (blocking, *weaker checks*, as P0 step 6 says). The key rises 0 → 1, and 1b would not clear it. The trip behind it is topic.md:124 (`xazozon zalen vowurol. hehugom blalazun zodozel veruvol. zalen vehohel.`), an existing `anaphor:topic` gap (*a linker link*) whose part key moves from `unit:h` to the overlay key. No `ok` trip fails. Options: fix that realizer gap first, as its own unit, or raise the key by hand with a recorded reason. **Recommendation:** (medium) raise it by hand, with the reason that this is the same gap filed under a new key.

**User decision (2026-12-01):** as recommended: raise the key by hand, with that reason.
