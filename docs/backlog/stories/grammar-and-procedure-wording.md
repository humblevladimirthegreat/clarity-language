---
{
  "epic": "follow-ups.md",
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language",
    "workflow"
  ],
  "kind": "other",
  "audit": "review",
  "effort": "medium"
}
---
Makes grammar pages, procedure steps, the worker's wait rule and meta pages agree with what the language and the tools do.

Parts, in order: 1. Grammar page wording; 2. Procedure steps; 3. Worker definition waits; 4. Meta pages agree with the grammar and the lint; 5. Flashcards page: Ageben notes.

## Part 1: Grammar page wording

**Items:**

- 2026-12-12 (`grammar-wording`): Review word banks gloss a country root's endings loosely: `docs/grammar/intermediate/place-name-roots.md` has `| *japanese* | \`azabanan\` |` (`azabanan` is *Japan*) and `avranzan` as *french*, and `proper-names.md` has `| *Japanese* | \`azabanam\` |` where its own section gives `gazabanam`; check the word-bank convention (the build checks word-bank English against the lexicon) before changing them.
- 2026-12-12 (`grammar-wording`): `docs/grammar/advanced/stacked-markers.md` lines 56 and 73 (and the agent summary) both say `#-` takes no digitless exponent; say it once, changing line 56's cite in `src/grammar/numbers/roles.ts` (`ordinalEnd`) with it.
- 2026-12-12 (`grammar-wording`): the lead of `docs/grammar/advanced/as-of.md` (between the H1 and the first H3) had no style pass when its `#as-of` and `#stance-as-of` sections did.
- 2026-12-12 (`grammar-leftovers`): `docs/grammar/intermediate/number-markers.md` `#writing-style` (line ~396): the label `NUM` in *A number built onto a content root is always spelled out (`NUM`)…* is unglossed, and the sentence before it partly repeats the section's lead; the sentence is quoted at `src/grammar/numbers/markers.ts` ~404.
- 2026-12-12 (`grammar-leftovers`): `docs/grammar/intermediate/number-markers.md` H4 headings *Ending marks (second slot, after PoS)* and *Marker (not written as `r`+V)* use the unexplained shorthand *PoS* and *V*; their ids are generated from the text and cited by rows, so a rename needs an explicit `{#id}` or a `move-heading`.
- 2026-12-14 (`simplify-feelings-sakes-bars-once`, session build): the owner-rule paragraph on `bars.md#bars` lists the four `/b/` owners (REPORTED source, say word, PATTERN, sake) inline in one long sentence; a small table (stance, how it takes its owner, example) would read better (style editor's note).
- 2026-12-14 (`simplify-feelings-sakes-decided-changes`, session build): `holder.md#what-the-holder-covers` says someone else's hope is the holder with WANT "on a later page", a preview the teach-now rule bars (`docs/meta/grammar-docs.md#teach-now-dont-preview-later`); want-and-decide.md teaches the form, so the sentence could drop the parenthesis or move to want-and-decide.md.

**State at the refill:** every item still holds.

- Word banks: `place-name-roots.md` line 55 (New words) is `| *french* | \`avranzan\` | 🇫🇷 |`, and line 64 (Review) is `| *japanese* | \`azabanan\` |`. The bank rule (`docs/meta/translation-exercises.md#vocab-table`) says **English** is the published lemma and **Ageben** is the citation of that English sense. The lemma of both roots is *french* / *japanese* (`data/lexicon-published.csv` lines 1215 and 1255), and *Japanese* is the `-m` sense, *belonging to its people* (`proper-names.md` line 252). The other banks already use `-m`: `predication.md:322` and `joins.md:990` (`*Japanese*` `azabanam`), `review-intermediate.md:77` (`*french*` `avranzam`), and `proper-names.md:383` (`*Japanese*` `azabanam`). The bank lint (`src/lint/word-bank-docs.ts`, `lintWordBankMarkdown`) passes both the `-n` and the `-m` spelling with *french* / *japanese*, and it rejects *France* / *Japan* (checked with a scratch probe), so the lint cannot settle this. `proper-names.md:383` is right as it stands: the rule gives the citation, not the in-clause `gazabanam` with its role letter.
- `stacked-markers.md` line 56 ends *The marker counts back within the same generation, which means among peers at one level, so the number takes no digitless exponent.* Line 73 begins *`#-` takes no digitless exponent, so it has no landmark or special value of its own: …*. The agent summary (line 31) says it twice too: *Counts back within the same generation (peers at one level) → no digitless exponent.* and, later, *digitless exponent on `#-`, so no landmark or special value of its own …*. `src/grammar/numbers/roles.ts` row `number.marker.ordinalEnd` (line 101) quotes both sentences: line 118 (line 73's) and line 122 (line 56's).
- The `as-of.md` lead is line 28, one paragraph. Its last style pass (`fdc575416`) covered the two sections, not the lead. No row quotes the lead.
- `number-markers.md` line 396: *A free number can be written either way, `g~+3` in shorthand or `gragem` spelled out. A number built onto a content root is always spelled out (`NUM`) and never takes the marks `~` / `@` / `=`.* The first sentence repeats the lead (line 382) and the table. The second is quoted in the `pending` list of `src/grammar/numbers/markers.ts` (the list opens at line 376, the entry is at lines 402 to 406).
- `number-markers.md` line 274 is `#### Ending marks (second slot, after PoS)` and line 326 is `#### Marker (not written as \`r\`+V)`, with no explicit ids. Their generated ids, `#ending-marks-second-slot-after-pos` and `#marker-not-written-as-r-v`, are cited in `src/grammar/numbers/markers.ts` (lines 79, 120, 147, 168, 356 and 393), in `docs/grammar/cheat-sheets/numbers.md`, and in the page's read-by block. `move-heading` moves only H3s, so it does not apply here.
- `bars.md` line 123 is the owner-rule paragraph. Its fourth sentence lists the four `/b/` owners inline. Rows quote two other sentences of that paragraph: `src/grammar/sakes/bars.ts` line 175 (*A bar takes its owner the way its stance does on a clause.*) and line 39 (*The owner covers only the bar, so the ranking is still your claim.*). `bars.md` is on the judged list (`bars.ts` line 223).
- `holder.md` line 393, second sentence: *Someone else's hope is their want, so *Azozon hopes Alazun walks* is the holder with WANT (someone else's want, on a later page), never with `theguyom`.* WANT (`thalom`) is first taught on `want-and-decide.md`, which comes after `holder` in the reading order, and is not taught on any Beginner page. `want-and-decide.md#whose-intention` line 310 already says *someone else's hope is their want*. `src/grammar/knowing/holder.ts` line 56 quotes the sentence's tail as the cite for the rejected witness `theguyomazozon` in row `word.xFamily.holder` (line 11).

**The change.**

1. Word banks: in `docs/grammar/intermediate/place-name-roots.md`, set line 55's Ageben cell to `avranzam` and line 64's to `azabanam`, keeping the English cells. Reason: the bank rule gives the citation of the English sense, and *french* / *Japanese* is the `-m` sense, as every other bank of these roots already has it. Leave `proper-names.md:383` as it is.
2. `docs/grammar/advanced/stacked-markers.md`: say the rule once, at line 73. Cut line 56's last sentence (*The marker counts back … digitless exponent.*). Make line 73's first sentence carry the reason: *`#-` counts back within the same generation, among peers at one level, so it takes no digitless exponent and has no landmark or special value of its own: the two ends are already `#e` and `#e-`.* In `src/grammar/numbers/roles.ts`, remove the cite at lines 121 to 124 (line 56's sentence) and set the quote at line 118 to the new sentence word for word. In the agent summary (line 31), drop *Counts back within the same generation (peers at one level) → no digitless exponent.* and put the reason in the later clause: *counts back among peers at one level, so no digitless exponent on `#-` …*.
3. `docs/grammar/advanced/as-of.md` line 28: give the lead to a fresh `style-editor` subagent per `docs/meta/doc-style.md`, and apply what it changes. The lead says what the page's two sections set; keep that content.
4. `docs/grammar/intermediate/number-markers.md` line 396: cut the first sentence. Reword the second so it needs no label: *A numeric prefix, a number built onto a content root, is always spelled out and never takes the marks `~` / `@` / `=`.* The section's table (line 389) already names the numeric prefix, so the term is not new. Set the quote at `src/grammar/numbers/markers.ts` line 404 to the new sentence word for word.
5. `number-markers.md` H4 headings: rename them in place and keep their ids with an explicit `{#id}`, so no cite or link changes. Line 274 becomes `#### Ending marks (second slot, after the role letter) {#ending-marks-second-slot-after-pos}`, since line 59 glosses *PoS* as *the role letter*. Line 326 becomes `#### Marker (not written as \`r\` + a vowel) {#marker-not-written-as-r-v}`. The heading wording is a lexicon choice the phase owner may adjust.
6. `docs/grammar/intermediate/bars.md` line 123: keep the paragraph's first three sentences and its last one. Replace the fourth with a lead-in, *A `/b/` word right after the bar names who or what sets it, as that word's `/b/` does on a clause:*, followed by a table with the columns *Stance* · *The `/b/` word names* · *Example*. Its rows are REPORTED (the source), a say word (the person who demands or grants), PATTERN (the people whose cases make it), and a sake (whose stake it is). Put the last sentence (*The owner covers only the bar …*, quoted at `bars.ts:39`) after the table, as a paragraph of its own. Take each example from the page's own sections where one exists: the sake row from line 298, `zedudal thobatham blalazun zol gohamul.`. A candidate that parses for REPORTED is `zedudal thebam blalazun zol gohamul.` (*The tea is hotter than Alazun said*). Check every example in one batched `node scripts/parse.mjs --check-lexicon` call, and the English with `--llm-prompt`. The say-word bar row needs a parsing example. `zazozon hwuvul zol bral vavurol.` is a `barKind` rejection (`bars.md` line 78), so the say word may need the form the page teaches for it: find it before writing the row. If the page teaches none, keep that row's example cell empty and report it.
7. `docs/grammar/intermediate/holder.md` line 393: cut the second sentence (*Someone else's hope … never with `theguyom`.*). `want-and-decide.md:310` already teaches that someone else's hope is their want. In `src/grammar/knowing/holder.ts` line 56, retarget the cite to the clause that stays in the same section: `{ anchor: "holder.md#what-the-holder-covers", quote: "and \`theguyom\` *hopefully* is still your hope." }`. It still backs the rejected `theguyomazozon`.
8. Run `npm run -s grammar-rows -- --prose` on the changed pages, and confirm the stamp of each section whose prose or rows changed, as the grammar-markdown hook says.

**Files:** `docs/grammar/intermediate/place-name-roots.md`, `docs/grammar/advanced/stacked-markers.md`, `src/grammar/numbers/roles.ts`, `docs/grammar/advanced/as-of.md`, `docs/grammar/intermediate/number-markers.md`, `src/grammar/numbers/markers.ts`, `docs/grammar/intermediate/bars.md`, `docs/grammar/intermediate/holder.md`, `src/grammar/knowing/holder.ts`.

## Part 2: Procedure steps

**Items:**

- 2026-12-11 (retro of `registry-leaf-entries.md`): `docs/meta/procedures/conducting.md` (line 194) has each *Decided by agent* entry in a handoff name its commit hash, but the runner rebases the branch between phases, so the next owner finds stale hashes (P2 reverted `6f40591ff`, not the handoff's `b1e37b4fb`); name such a commit by its subject, or have the rebase step rewrite the hashes. Also, P2's `git revert --no-edit` committed with git's default message, with no story id or co-author line.
- 2026-12-11 (retro of `simplify-clause-words-reach-and-seams.md`): `npm run -s procedure -- conducting land-story` leaves out the style-tail rule (`docs/meta/procedures/conducting.md#running-with-subagents`, item 6, line 114), so a phase owner landing a story never gets told when a `style-editor` pass is due. The owner of this run had to grep and slice the page to find it (calls 82 and 83). Add `land-story` to that section's `when:` tag, or move item 6 into the land-story section.
- 2026-12-11 (retro of `runner-and-cloud-fixes.md`): `docs/meta/procedures/session-builds.md` *Landing* (lines 55 and 56) runs the full `npm run verify` before the rebase onto `main`, then rebases and runs it again when `main`'s new commits reach the build. `docs/meta/procedures/conducting.md#rebasing-onto-main` (line 315) has a session outside a run rebase right before its full verify. When `main` has moved, the session build's order costs one extra full verify (about 4 minutes in that build, calls 234 and 248). Make step 1 rebase first (gated on `git rev-list -1 HEAD..main`), so the merge step reruns the verify only when `main` moved again.

**State at the refill:**
- `docs/meta/procedures/conducting.md:197-198` (*Settling a decision*): line 197 names a review-later decision's own commit *`<id>`: decide <topic> (agent, <confidence>)*; line 198 still asks the *Decided by agent* entry for "the commit hash". *Commits* (`<a id="commits">` at line 280; the message bullet at line 286) asks every message to start with the story's and cluster's id and carry the co-author line, and says nothing of `git revert`, whose `--no-edit` writes git's default message.
- `conducting.md:114` is still item 6 (*Style reviews are batched*) of *Leaves and specialists* (`#running-with-subagents`, `when: task=run-leaf`, line 98), so `npm run -s procedure -- conducting land-story` (~1534 tokens, record 1700 in `scripts/lib/meta-docs-task-sizes.json:56`) does not print it. *A story that lands* is at line 356 (`when: task=land-story`, line 358; its first paragraph at line 360). The whole leaves section is ~951 tokens.
- `docs/meta/procedures/session-builds.md:55` (*Landing*, step 1) runs the full `npm run verify` with no rebase first; step 2 (line 56) has `--land` rebase onto `main` and verify again. `conducting.md#rebasing-onto-main` (line 308; the outside-a-run bullet at line 314) rebases right before the full verify, gated on `git rev-list -1 HEAD..origin/main`.

**The change.**

1. `conducting.md:198`: replace "and the commit hash" with "and the commit's subject (the form above), never its hash, since the runner rebases the branch between phases". The subject, not a rebase step that rewrites hashes: line 197 already makes the subject unique and it survives every rebase, while a rewrite step would be runner code for no gain.
2. `conducting.md:286` (*Commits*): add a bullet after it: "a revert is committed the same way: `git revert --no-commit <commit>`, then `git commit` with `<id> C<n>: revert <the reverted commit's subject>` and the co-author line; `git revert --no-edit` writes git's default message, with neither".
3. `conducting.md:114`: move item 6's text into *A story that lands*, as a paragraph after line 360 that opens "**The style tail.**", and replace item 6 with one line: "6. **Style reviews are batched** into the story's style tail (a link to the same page's `#a-plan-that-lands`, text *a story that lands*)." Moving, not adding `land-story` to line 98's tag: the tag would load the whole ~951-token leaves section into the land-story task and pass its 1700 record, while the paragraph adds about 110 tokens. Renumber nothing; the list keeps its six items.
4. `session-builds.md:55`: make step 1 start with the rebase: "In the worktree, rebase onto `main` when it has moved (`[ -n "$(git rev-list -1 HEAD..main)" ] && git rebase main`, settling conflicts as rebasing onto main says, linked as `conducting.md#rebasing-onto-main`), then check each Done item against the tree and run the full `npm run verify` once…", the rest of the step unchanged. Step 2 needs no edit: its rebase then finds `main` unmoved unless it moved again, and verifies only then. Check that `--land` (`scripts/run-story.ts`) does gate its verify on `main`'s new commits, as step 2 and `runs.md#merging-the-run-branch` say; if it does not, stop and report rather than change runner code.

**Files:** `docs/meta/procedures/conducting.md`, `docs/meta/procedures/session-builds.md`.

## Part 3: Worker definition waits

**Items:**

- 2026-12-11 (retro of `cli-spec-lint.md`): `.claude/agents/worker.md` lines 26 and 28 ask for a scoped verify with a Bash timeout of 270000 ms and for wait loops of `timeout 270`. A subagent's Bash call is moved to the background at 180 s, whatever timeout it asks for. Every `moved to the background after its 180s timeout` line in the project's transcripts is in a subagent transcript: 16 files, among them the C2 worker of `cli-spec-lint`, which asked for 280000 ms. Each such loop is left running in the background and fires `diagnose-background`. Say 170 s (`timeout 170`, Bash timeout 175000 ms) there.

**State at the refill:** `.claude/agents/worker.md:26` still says "(Bash timeout 270000 ms)" and line 28 "in calls of at most 270 s, `timeout 270 bash -c '…'`". `scripts/lib/meta-docs-content.ts:32-33` allow those two spans (`"270000 ms"`, `"270 s"`) as `history` findings on the worker file, so the lint would flag the new numbers until they change too. No other definition or procedure page names 270 s.

**The change.**

1. `.claude/agents/worker.md:26`: "(Bash timeout 270000 ms)" becomes "(Bash timeout 175000 ms)".
2. `.claude/agents/worker.md:28`: "in calls of at most 270 s, `timeout 270 bash -c …`" becomes "in calls of at most 170 s, `timeout 170 bash -c …`", and add after "moved to the background,": "as a subagent's Bash call always is after 180 s, whatever timeout it asks for,".
3. `scripts/lib/meta-docs-content.ts:32-33`: change the two allowed spans to `"175000 ms"` and `"170 s"`, keeping their `why`.
4. If `run-background-waits` has landed first and reworded these lines, apply the same numbers to its wording.

**Files:** `.claude/agents/worker.md`, `scripts/lib/meta-docs-content.ts`.

## Part 4: Meta pages agree with the grammar and the lint

**Items:**

- 2026-12-09 (`meta-docs-notes.md` P1): `glosses.md#span-interiors` does not state two points `translation-exercises.md` principle 4 used to: a one-word work is ordinary `-n`, not `d@[onuren]`, and `glegon` takes a one-word name (`glegon d<uzugon>`); check whether the page should.
- 2026-12-12 (`fail-loudly-data-site`): `docs/meta/code-layout.md#fail-loudly` says a `// fallback:` marker goes "on its line or the line above"; for a `catch` the lint means the `catch` keyword's line, and a marker on the block's first line does not count. Say so.

**State at the refill:**
- `docs/meta/glosses.md:419-436` (*Mention marker and opaque interiors*, `#span-interiors`): row 432 (*Cite `@`*, `d@[onuren alazun]`) says only "The **work**", and row 428 shows `glegon d[onuren]` without saying a one-word name takes the marker too. The grammar pages own both points: `docs/grammar/beginner/spans.md:158` and `:605` (a one-word name is an ordinary `-n` word, `@[…]` is for titles of several words), `docs/grammar/intermediate/spans-as-words.md:59` (`glegon d[onuren]` = only the name, even a one-word name). The parser reads `zahelan donuren vozuyel.` as `z-Ahelan | d-Onuren | v-sing`.
- `docs/meta/code-layout.md:38` says the marker goes "on its line or the line above". `scripts/lint-fallbacks.ts:208` records a `catch-all` hit at `lineOf(node)` of the `CatchClause` (line 205: the node's start, so the `catch` keyword's line), and line 228 accepts a marker only on that line or the one above; a marker on the block's first line is not read.

**The change.**

1. `glosses.md:432`: in the Free English cell, after "The **work** (*dislikes Onuren Alazun*)", add "; a span for a title of several words, while a one-word work is an ordinary `-n` word (`donuren`), not `d@[onuren]`".
2. `glosses.md:428`: in the Free English cell, after "*the name “onuren”*", add "(even a one-word name)". The page's own example form is kept (`d[onuren]`, as `spans-as-words.md:59` has it), not the item's `d<uzugon>`.
3. `code-layout.md:38`: after "on its line or the line above", add "; for a `catch`, its line is the `catch` keyword's, so a marker on the block's first line does not count".

**Files:** `docs/meta/glosses.md`, `docs/meta/code-layout.md`.

## Part 5: Flashcards page: Ageben notes

**Items:**

- 2026-12-11 (`drift-guards.md`): `docs/meta/flashcards.md` has no section on the overlay, set and ending notes that `src/flashcards-endings.ts`, `src/flashcards-examples.ts`, `src/flashcards-overlays.ts` and `src/flashcards-sets.ts` build, so their header comments state the point and cite no meta page; give the page a section each can cite.

**State at the refill:** `docs/meta/flashcards.md` has sections *Purpose*, *Decks and unlocking*, *Note types* (line 17), *Digit and letter names*, *Letters*, *Closed words*, *Keys and release tags*, *Claritish notes* (line 46, with *Ending scales* at 54), *Import check* (line 58) and *Publishing*; none covers the Ageben overlay, set or ending notes. The four modules' header comments (lines 1-7 of each) state the rules and cite no meta page, unlike `src/flashcards.ts:2` and `src/flashcards-letters.ts:2`, which cite the page. The page is about 1,600 tokens against its 2,200 record (`scripts/lib/meta-docs-sizes.json:10`).

**The change.**

1. `docs/meta/flashcards.md`: add `## Ageben notes {#ageben-notes}` before *Import check* (line 58), with three short bullets that move what the header comments say: **ending notes** (`src/flashcards-endings.ts`: the scale note at `sakes.md#beginner-practice`, one ending note per `SCALE_ENDING_KINDS` kind at its first `-l` / `-r` checkpoint, those kinds' `-l` / `-r` forms getting no word note, lexical endings keeping theirs); **overlay word notes and their examples** (`src/flashcards-overlays.ts`: one note per sense form at the first checkpoint that drills it, rows at that checkpoint folded in, a slot note at a later checkpoint that teaches a new slot; `src/flashcards-examples.ts`: the example is the shortest sentence or phrase span in the anchor section whose parse uses the overlay in the row's slot, else the shortest from the rest of the page before the checkpoint); **set notes** (`src/flashcards-sets.ts`: one cloze note per set of three or more word notes of a kind first taught at one checkpoint, `-m` forms only where the kind has an ending note, one blank per member followed by its English, sorted after its members). Say the rules once, in the code's terms; add no rule.
2. Each of the four files' header comment (lines 1-7): cut to the module's one-line purpose plus a citation, `(docs/meta/flashcards.md#ageben-notes)`, as `src/flashcards.ts:2` does; keep any `{@link}` that names a symbol of the file.

**Files:** `docs/meta/flashcards.md`, `src/flashcards-endings.ts`, `src/flashcards-examples.ts`, `src/flashcards-overlays.ts`, `src/flashcards-sets.ts`.

## Definition of Done

- Part 1: `npm run -s lint:ageben -- docs/grammar/intermediate/place-name-roots.md docs/grammar/intermediate/number-markers.md docs/grammar/intermediate/bars.md docs/grammar/intermediate/holder.md docs/grammar/advanced/stacked-markers.md docs/grammar/advanced/as-of.md`
- Part 1: `npm run -s lint:agent-summaries`
- Part 1: `npm run -s grammar-rows -- --prose docs/grammar/intermediate/number-markers.md docs/grammar/intermediate/bars.md docs/grammar/intermediate/holder.md docs/grammar/advanced/stacked-markers.md docs/grammar/advanced/as-of.md`
- Part 1: `grep -c 'digitless exponent' docs/grammar/advanced/stacked-markers.md` is 1 less than before (line 56's mention gone), and `grep -n 'later page' docs/grammar/intermediate/holder.md` prints nothing
- Part 2: `npm run -s procedure -- conducting land-story | grep -c 'style tail'` prints at least 1
- Part 2: `npm run lint:meta-docs`
- Part 3: `grep -c '270' .claude/agents/worker.md` prints 0
- Part 3: `npm run lint:meta-docs`
- Part 3: `npm test -- scripts/lib/meta-docs-content.test.ts`
- Part 4: `npm run lint:meta-docs`
- Part 5: `npm run lint:meta-docs`
- `npm run verify -- --changed`
