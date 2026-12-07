# Simplify: page fixes from the grammar-simplification audit

**Status:** READY, 2026-12-07, planned by the run queue. P1 done 2026-12-07 (units A–D: items 1, 3, 4, 7, 8, 9, 10 fixed; item 7 skips WANT, since no page states WANT's offset or sign, and MAY, a pending engine difference against evidentiality's forecast rule; D-56 updated for the hooked-join close). P1 settled its three open decisions as the plan recommended (autonomous). P2 next.

**Story:** `simplify-page-fixes.md` (all twelve items).

## Implementation plan

One phase left, of four worker units and a style tail. Every unit brings a grammar page in line with the parser and with the page that owns the rule. No form or reading changes (design authority *none*). Each item is checked first with one batched `node scripts/parse.mjs` call for its forms. An item that is already fixed is dropped, and the report gives the reason. An item that turns out to need a reading no page states is written up under **skips** and left alone, not settled. At the end of each phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends.

Line numbers below are from the survey on 2026-12-07. A worker confirms each one before it edits.

### Phases

- **P2, tails, dependents, degree words, tone, polar.** Units: E, F, G, H. Tail: S. Here is what each unit edits:
  - E: `root-tails.md` (line 43), `consonants.md` and `dependents.md`.
  - F: `very-and-slightly.md`, `label-reach.md` and `word-shape-clause.md`.
  - G: `tone-marks.md`, `questions.md`, `talking.md`, `singability.md` (one row), and the row file `src/grammar/questions/core.ts`.
  - H: `polar-inventory.md` and `data/closed-words.csv`.

  No file is on two lists. P1 (merged) changed `proper-names.md`, `phonology.md`, `phonotactics.md` (now the one table of word edges, `#phonotactics`), `singability.md` (its word-shape lists now link there), `sounds-spelling.md`, `dated-channel.md`, `contrary-to.md`, `list-structure.md` and `join-limits.md`. The tail S reviews the style of every section P1 or P2 changed, those included.

### Units

**E The `w` root-tail echo, and the dependents example.**
Agent `worker`, `model: opus`, effort `medium`. `docs/meta/procedures/read-ageben.md` (*Parsing*, *Translating to English*); `docs/meta/grammar-docs.md` (*Cheat sheets*, *Beginner stage shape*).
(1) Item 5 of `simplify-page-fixes.md#items`. `docs/grammar/cheat-sheets/consonants.md` line 174 (§ *Root-tail kinds*, `{#root-kinds}`) gives the echo of the `w` tail (tools, `anewu` *knife*) as "[`/w/`](/clause#role-letters) *with*". The row is hand-written, not generated. Its source is the table in `docs/grammar/beginner/root-tails.md` line 43 ("`/w/` is *with*"), which opts in to the sheet with `<!-- cheat-sheet: consonants -->` at line 32. `/w/` means extra detail on the next `/ɡ/`, `/h/` or `/th/` word: see `clause.md` § `#adjective-detail-w` (line 195), the role table at line 498, and the sheet's own line 30. *with* is only a memory cue ("`w` ≈ with (stuck to that host)"). Reword the echo in both tables so that it gives `/w/`'s job, or marks *with* as the cue the way clause line 498 does. Keep the link. (2) Item 6 of `simplify-page-fixes.md#items`. `docs/grammar/beginner/dependents.md` § `#which-noun` (lines 31–35) reads: `zagayul vehohel. zazozon vezuyol bagayul.` / *A guard sits. Azozon talks to the guard.*. The prose at line 37 says the full word is repeated so that it is the same guard, and lines 27 and 29 rely on that too. The parser reads the second `bagayul` as a plain `b-guard`, a new mention, and `pronouns.md` § `#resume-r` (line 29) says a repeated `-l` word is a new one. Dependents (7) comes before pronouns (9), so do not bring in `-r`. Read the section first and work out what it teaches. Then reword the example, and the prose that relies on it, so that the second sentence needs no resume. If the section's point needs the same guard mentioned twice, so that it cannot be taught without a resume, write it up under **skips** and leave it. Parse the new example in one batch. The table under `<!-- cheat-sheet: linking-clauses -->` (line 300) is not in this section. Leave it alone unless the example appears there. Run `npm run -s lint:forward-links` and `npm run verify -- --changed`.
**May edit:** `docs/grammar/cheat-sheets/consonants.md`, `docs/grammar/beginner/root-tails.md`, `docs/grammar/beginner/dependents.md`.

**F `waburom` among the degree words.**
Agent `worker`, `model: opus`, effort `medium`. `docs/meta/procedures/read-ageben.md` (*Parsing*); `docs/meta/grammar-docs.md` (*Agent summaries*, *Cheat sheets*).
(1) Item 2 of `simplify-page-fixes.md#items`. `docs/grammar/beginner/very-and-slightly.md` § *Grading a quality* (`{#grading-a-quality}`, line 20) says there are five fixed degree words, in its agent summary (line 21) and its prose (lines 34 and 68). It lists them in the table under `<!-- cheat-sheet: word-shape-clause -->` (lines 25–32): `wamezem`, `wadowem`, `welazem`, `wohalal`, `wuhuram`. `waburom` (*sort of*) is not on the page. The parser reads `zazozon waburom gonumul.` as `z-Azozon | [w-degree | g-angry]`. `haburom` (*kind of*, taught in § `#grading-the-action`, line 90) reads as `h-kind-of`. The only page that uses `waburom` is `docs/grammar/intermediate/label-reach.md` § `#how-firmly-a-kind-holds`, with a passing gloss at line 32 ("same root as `haburom`"). The sheet `docs/grammar/cheat-sheets/word-shape-clause.md` line 220 links its `waburom` row to label-reach. Very-and-slightly (29) comes before label-reach (49), so add `waburom` to very-and-slightly's table and text as the hedge member, the `/w/` twin of `haburom`, and change *five* wherever the count appears. Place it where its strength fits among the others, or after them if the page gives it no rank. Then make label-reach line 32 point back to `/very-and-slightly#grading-a-quality`. Point the sheet's line 220 at very-and-slightly too, and add the row to the sheet's degree-word rows if they mirror the table. Confirm with one batched parse of the new examples, and check that `npm run -s lint:forward-links` reports nothing new. Run `npm run verify -- --changed`.
**May edit:** `docs/grammar/beginner/very-and-slightly.md`, `docs/grammar/intermediate/label-reach.md`, `docs/grammar/cheat-sheets/word-shape-clause.md`.

**G One definition of `?`.**
Agent `worker`, `model: opus`, effort `high`. `docs/meta/procedures/read-ageben.md` (*Parsing*); `docs/meta/grammar-docs.md` (*Agent summaries*, *Cheat sheets*); `docs/meta/grammar-tables.md` (*what a row holds*) for the row's cite.
(1) Item 11 of `simplify-page-fixes.md#items`. `docs/grammar/intermediate/tone-marks.md` § *Showing your tone with a mark* (`{#showing-your-tone}`) defines `?` as unsure: the agent summary at line 21 ("`?` sounds unsure"), and the table row at line 110 ("Unsure about it | Raised, tentative"), in the table under `<!-- cheat-sheet: talking -->` (lines 106–107). Its line 104 says a mark "adds nothing when the words already say the tone". `docs/grammar/beginner/questions.md` § *Question tone* (`{#question-tone}`, lines 270–306) says at line 286 that `?` shows the raised voice of a question, and it still recommends writing it. Its examples are at lines 293 and 299 (`yel ? zazozon vowurol.`, `yel ?zar vowurol.`). The engine has one row, `tone.mark.unsure` (`src/grammar/questions/core.ts` line 140, summary "? unsure"), whose cite quotes line 286 twice. `tone.mark.unsure2` (`??`, `src/grammar/speech/tone.ts` line 43) cites tone-marks. The generated grammar-rows blocks (questions lines 272–284, tone-marks lines 22–100) are refreshed by the conductor: never edit them by hand.
  - **In tone-marks.** Define `?` once, in the table row and the summary: rising voice, open and not settled. On a claim it sounds unsure. Under a question word it is how asking sounds.
  - **In questions.** It is beginner and may not link forward. Say that `?` is the rising voice of a question, and that it is optional. Drop or soften the recommendation so that it does not contradict tone-marks line 104. Keep the placement table (lines 288–291) and the examples.
  - **The row's cite.** If a quoted sentence changes, update the quote in `src/grammar/questions/core.ts` so that it still matches the page. Add a tone-marks cite only if the row's shape takes a second one.
  - **Other descriptions of `?`.** Bring them in line, by hand: the sheet `docs/grammar/cheat-sheets/talking.md` lines 87 and 98 ("unsure"; "`?` only sounds unsure"), and `docs/grammar/advanced/singability.md` line 212 (after P1) ("Raised, tentative") only if it now contradicts the definition.
  - **If this needs a reading no page states,** write it up under **skips** and stop.
  Run `npm run -s grammar-rows -- --check` (expect 0 findings; a stale block is expected), `npm run -s lint:forward-links` and `npm run verify -- --changed`.
**May edit:** `docs/grammar/intermediate/tone-marks.md`, `docs/grammar/beginner/questions.md`, `docs/grammar/cheat-sheets/talking.md`, `docs/grammar/advanced/singability.md`, `src/grammar/questions/core.ts`.

**H Polar cues by family and target.**
Agent `worker`, `model: opus`, effort `medium`. `docs/meta/procedures/read-ageben.md` (*Parsing*); `docs/meta/grammar-docs.md` (*Cheat sheets*).
(1) Item 12 of `simplify-page-fixes.md#items`. In `docs/grammar/intermediate/polar-inventory.md` § *The six polar words* (`#the-six-polar-words`), the table (lines 40–47, columns Ageben | Use | English | Cue) is hand-written. Its Cue column glosses vowels as join cues: `a` ≈ add + `o` ≈ command, `o` ≈ rank + `e` ≈ choice, and so on. The page's own prose (line 38, and the agent summary at line 27) reads the first vowel as the family (`u` not, `a` add, `o` pass) and the second as the target (`o` the claim or the order, `e` this option, `a` the question's own premise). Rewrite each Cue cell to the family and target reading, for example `a` add + `o` the claim. Then add one sentence near line 38: the target for a claim is `o` because only the six standard stacks exist (`ua` `uo` `ue` `ao` `ae` `oe`, always in the order u, a, o, e), so there is no `aa`. That rule is `docs/meta/design-decisions.md` § *Stacked vowels* (lines 242–270, line 244). The design note gives no reason for `aa`, so state only what the stack rule says, with no link to the editor note. (2) `data/closed-words.csv` rows 17–27 (`yaol`, `yuol`, `yael`, `yuel`, `yual`, `yoel`, `yaor`, `yuor`) carry the same cues in their `cue` column. `yaol` and `yuol` use questions.md's wording. Bring each polar row's `cue` cell in line with the new table, and edit no other column or row. Edit the CSV with a script in `tmp/scratch/` that loads and saves it, never by splicing lines, and check the diff touches only those cells. The generated cheat-sheet blocks that read the CSV are refreshed by the conductor. Run `npm run verify -- --changed`.
**May edit:** `docs/grammar/intermediate/polar-inventory.md`, `data/closed-words.csv`.

**S Style tail.**
Agent `style-editor`, `model: fable`, effort `high`. `docs/meta/doc-style.md` (*Tone*, *What the build checks*).
(1) Review the teaching English of every section in `npm run changed-sections -- <rev>`, where `<rev>` is the commit before this plan's first. The conductor gives the rev in the notes. Wording only: change no form, example, link target or table row's Ageben. Run `npm run verify -- --changed`.
**May edit:** `docs/grammar/`.

### Rule digest

> Story `simplify-page-fixes`: page errors found by the grammar-simplification audit. Each unit brings a grammar page in line with the parser and the page that owns the rule. No form or reading changes.
>
> - Read `AGENTS.md` first; it routes. Check an item before you edit: one batched `node scripts/parse.mjs` call for all its forms (and `--llm-prompt` for a reading). If the item is already fixed, drop it and say why. If it needs a reading no page states, write it up under **skips** and leave it.
> - Stage order is `docs/grammar/.vitepress/lib/reading-order.ts`. Never add a link from a stage page to a later one. Run `npm run -s lint:forward-links` after adding a link (`--from` / `--to` checks one).
> - Agent summaries (`<!-- Agent summary: … -->`) say what their section's prose says: change a summary with its prose. Generated blocks (`read-by`, `grammar-rows`, `<!-- generated -->` cheat-sheet blocks) are the conductor's: never edit them or run any `--write` tool. A stale one is expected. A table marked `<!-- cheat-sheet: ID -->` is opted in: every Ageben form in it must be on sheet ID, so change a hand-written sheet row with its source row.
> - Read slices: `npm run -s outline -- FILE` first, then the ranges you need. Read a file (a slice will do) before you Edit it. Write `*a* / *b*`, not `*a*/*b*`. In bold text, put forms in backticks only.
> - Scripted edits and probes go in a file under `tmp/scratch/`, never inline. No prettier.
> - Wave units: every Bash command starts `cd <wt> && `, and every Read / Edit / Write path starts `<wt>/`.
> - Verify with `npm run verify -- --changed` at the end of the unit, reading only the new error lines. Never run a full `verify`, `npm run build` or a full `npm test`.
> - At 40 tool calls the call hook reports your context. Under 100k, go on with the items whose files you have read. Stop at the first item boundary once it passes 100k, or when the next item needs files you have not read. When you stop, leave the tree green and report **left:** and **read:**.
> - Stop and report, without working around, when: a premise here no longer holds (a line, a quote or a verdict is not as the item says); the fix would change a parse verdict or state a reading no page states; a check would have to be weakened; or the fix needs a file not on your **May edit** line and not covered by the brief's scope rule.
>
> *Reserved:* `AGENTS.md`, `.claude/`, `docs/backlog/`, `docs/meta/` (give `design-decisions.md` edits as old and new text), `data/lexicon-*.csv`, `src/parse/`, `package.json`, every file another unit of the phase may edit.
>
> *Report* (about 150 words): **done** (per item: fixed, dropped with the reason, or skipped) | **files touched** (count) | **parse** (the batched call and the verdicts that matter) | **forward links** line | **verify** line | **for the conductor** (old and new text of any reserved-file edit) | **edited beyond the brief** | **skips** with reasons | **left** | **read** | **follow-ups** | **inefficient**. Do not commit.

### Checks

- At the start of each phase, `npm run verify -- --baseline --reuse`, before `npm run unit-worktree -- add`.
- **Each unit:** the scoped check `npm run verify -- --changed`. For a unit that adds or moves a link, also `npm run -s lint:forward-links`. For G, also `npm run -s grammar-rows -- --check`.
- **After each phase's merge:** the conductor runs the generators (`grammar-rows -- --render --write`, `page-readers -- --write`, `cheat-sheet-blocks -- --write`), each committed alone ([fence automated rewrites](../../meta/procedures/conducting.md#fence-automated-rewrites)). It applies any reserved-file edit a report gives in its own commit. Then it runs `npm run -s lint:forward-links` (nothing new), one `npm test`, and one full `npm run verify` against the phase's baseline.
- **The story's Definition of Done, at the end of P2, after S:**
  - Each of the twelve items is fixed, or dropped with its reason, in the phase reports.
  - `npm run -s lint:forward-links` reports nothing new.
  - `npm run verify -- --changed` passes.
  - The final full `npm run verify` passes with no new errors. It runs the build, so `npm run build` is clean, and nothing runs after it.
- No recall check, round-trip check or engine-diff: no parser, reader, realizer, `say-*.md` or `english.md` change.

### Commits

The conductor makes one commit per unit after its checks, named for the unit:
- **P2:** `simplify-page-fixes E: w tail echo, dependents example`, `simplify-page-fixes F: waburom among the degree words`, `simplify-page-fixes G: one definition of ?`, `simplify-page-fixes H: polar cues by family and target`, `simplify-page-fixes S: style tail`.

Each generator that writes is committed alone as `simplify-page-fixes: npm run <tool>`. Each phase ends with the consolidation commit. Every commit ends with the co-author line.

## Open decisions

None open. P1's three (D-ids as HTML comments, place-name-roots owns the country spelling, WANT and MAY offsets) were settled as recommended.
