# Numeric prefix bodies: what a number in front of a root may hold

**Status:** IN PROGRESS. Phase 1 done 2026-12-04 (W1, G1; [phase 1 results](#phase-1-results)); next phase 2. No *Decided by agent* entries. Open: [decision 3](#od-more-bodies), blocking, needed by no phase. Split from the pilot `executable-grammar-tables.md`, whose surveys found the differences (D1 to D11). User decisions, none carried out. 2026-12-03 (recorded in the pilot under *What the second sitting decided* and *Decided after the second sitting*): more than one digit and decimals are allowed; the group separator `the`, percent `yo`, the stacks `ruo` and `rue`, every exponent body a free number has (the bare `+eN` too) and `/th/` as any content word are allowed; `yu`, the stacks `rua` and `roe`, the `-rl`-type endings and the seven open cells are rejected. 2026-12-04: `+e0` stays rejected, the one exception to the bare `+eN`; the solver writes a prefixed kind as a wrapping term of its own, `px(Body, K)`, with a `head` fact only where the kind is still the root's kind; the new bodies get a second sitting directly after numeric-derivation.md. Planned 2026-12-04, every reproduction rerun that day. Decided 2026-12-04 (user, recommendations applied; recorded only): [decision 1](#od-row), the solver row's text, its fixture and the two lists of bodies are confirmed as drafted, the privative `-N` and the residues keeping the kind; [decision 2](#od-page), the new page is `more-numeric-prefixes.md`, sidebar title *More numeric prefixes*. No open decisions.
**Related:** [numeric-derivation.md](../../grammar/advanced/numeric-derivation.md), [stacked-markers.md](../../grammar/advanced/stacked-markers.md), [special-values.md](../../grammar/advanced/special-values.md), [digitless-exponents.md](../../grammar/intermediate/digitless-exponents.md), [measures-and-percent.md](../../grammar/intermediate/measures-and-percent.md); [grammar-tables.md](../../meta/grammar-tables.md) ([changing a family with rows](../../meta/grammar-tables.md#changing)), [solver.md](../../meta/solver.md) ([adding a row](../../meta/solver.md#adding-a-row), [encoding](../../meta/solver.md#encoding)), [interpreter.md](../../meta/interpreter.md), [glosses.md](../../meta/glosses.md), [unassigned-reserved.md](../../meta/unassigned-reserved.md) (§ Numeric prefixes), [design-decisions.md](../../meta/design-decisions.md) (D-57, D-58, D-61, D-91, and the *still one digit* entry); code `src/parse/word.peggy`, `src/parse/enforce-word.ts`, `src/parse/morph-gloss-labels.ts`, `src/parse/gloss-built.ts`, `src/grammar/numeric-prefixes.ts`, `src/parse/numeric-rows.test.ts`, `src/interpret/read-context.ts`, `src/interpret/match.ts`, `src/interpret/translate.ts`, `src/realize/numbers.ts`. Evidence: `docs/proposals/run-state/executable-grammar-tables/m5-numeric-prefixes.md`.
**Order:** independent of the grammar tables work. It may run beside `pilot-ruling-leftovers.md` in its own run checkout, with two cautions: that plan's Z1 and G1 also edit `src/parse/enforce-word.ts` (W1 here adds one check there, so a rebase keeps both), and its phase 7 respells 22 roots across the corpus, so this plan is merged before that phase starts or begins after it.
**Design authority:** a numeric prefix's body. Newly taught: several digits, decimals, the group separator `the`, percent `yo`, the stacks `ruo` and `rue`, a digit with an exponent, hyperbole with any sign, letters in a `_` code, the bare `+eN` (N from 1), and `/th/` as the role letter. Newly rejected by the word grammar: `yu`, the stacks `rua` and `roe`, the endings `-rl` / `-rm` / `-rn`, a later digit group that is not three digits (D-91), and the seven open cells of `unassigned-reserved.md` § Numeric prefixes (`+e0` among them). No other form or reading changes.

## Design

One rule for the pages: **the prefix takes a free number's body wherever that body gives the kind a reading.** A body with no kind reading is an open reservation row.

| Body | Ruling | Today (`node scripts/parse.mjs`, 2026-12-04) |
|---|---|---|
| Several digits, decimals | allow | `zragegexezuyol` → `z-33-x-speech`; `zrabayebaxezuyol` → `z-1.1-x-speech` |
| Group separator `the` | allow; the prefix inherits D-91 (a later group has three digits) | `zragethemomomoxezuyol` → `z-3,000-x-speech`; `zragethegexezuyol` → `z-3,3-x-speech`, and must not parse (free `gragethegel` is an error) |
| Percent `yo` | allow: a portion of the kind (*half-truth*) | `zrageyoxezuyol` → `z-3yo-x-speech` |
| Percentage points `yu` | reject, open | `zrageyuxezuyol` → `z-3yu-x-speech` |
| Stacks `ruo`, `rue` | allow: rank from the end (*the last draft*), negative label (*item −1*) | `zruobaxezuyol` → `z-1st-from-end-x-speech`; `zruebaxezuyol` → `z-negative-label-1-x-speech` |
| Stacks `rua`, `roe` | reject, open | `zruabaxezuyol` → `z-plus-minus-1-x-speech`; `zroebaxezuyol` → `z-_1-x-speech` |
| Digit with exponent, hyperbole with any sign, letters in a `_` code | allow | `zrawubayazaxaram` → `z-5e-1-x-debt`; `zrubawaxazulam` → `z---1e-x-disorder`; `zrobawuxazulam` → `z-#-1e--x-disorder`; `zrebawaxazulam` → `z-_1w-x-disorder` |
| Bare `+eN` | allow: *thousands of* a kind; `+e0` alone stays rejected | `zrawagexolamal` → `z-+-e3-x-love`; `zrawamoxolamal` → `z-+-e0-x-love` |
| Endings `-rl`, `-rm`, `-rn` | reject | `zragexezuyerl` → `z-three-x-ezuye` (the gloss drops the ending) |
| The seven open cells | reject; they stay open | `zrawamoxolamal`, `zrawamoyamoxolamal`, `zrawamoyagexolamal`, `zrowamoyamoxolamal`, `zrawudoyamoxaram`, `zruwumoxaram`, `zruwugexezuyol` all parse |
| `/th/` | allow as any content word on `/th/`; no row or sense of its own | `thragexezuyol` → `th-3-percent-likely-x-speech`, `throgexezuyol` → `th-3rd-hand-x-speech`: a free number's stance label |
| `/w/`, `/y/`, `bl-`, `gl-`, `x` | already taught; the page gains a `gl-` and an `x` example | `yrobaxobewom.` → `y-1st-x-draft` |

**The rows today** (`src/grammar/numeric-prefixes.ts`): the bodies above are `unruled` rows (`numeric.ending.r`, `numeric.letterTh`, `numeric.body.manyDigits`, `.decimalPercentGroups`, `.stackedMarker`, `.otherExponent`, and seven `numeric.reserved.*`), each with a cite. A rejected body becomes a reservation row (`open`, `noWord`, a `note`, a reject witness); an allowed one becomes `allowed` with a cite to the sentence that teaches it.

**The solver and the matcher today.** A thing term carries the prefix in its values (`built: "numeric"`, `number`, `approx`; `builtValues`, `src/interpret/read-context.ts:383`, through `termValues` in `read.ts:195`), and neither engine reads them:

| Sentence | Term written (`node scripts/reading.mjs probe --program`) |
|---|---|
| `zazozon dodozel gragel vayebel.` (a count on a noun) | `isa(nm(Id,d),odoze)`, `count(nm(Id,d),v(3))` |
| `zazozon bozerom gradol vowurol.` (a measure noun) | `owuro(z(azozo),b(kd(ozero,w(dt("lexReading:number",v(2))))))` |
| `zahelan derulolebezel vayebel.` (a dictionary compound) | `isa(nm(Id,d),erulolebeze)` and `head(erulolebeze,ebeze).` |
| `zazozon dragemxezuyol vayebel.`, `zalazun drobaxugulol vobuvul.` | `ayebe(z(azozo),d(ezuyo))`, `obuvu(z(alazu),d(ugulo))` |
| `zazozon gragexezuyol.`, `zalazun vramowaxugulol.` | `isa(azozo,ezuyo)`, `ugulo(z(alazu))` |

The decided shape is `px(Body, K)` in place of `K`, with `head(px(Body, K), K).` only for a body that keeps the kind, so the widen switch decides as it does for a compound. Not chosen: the number as an argument of the root's term (a kind is an atom everywhere); the measure noun's `kd` term (`fits` would make a quasi-speech answer for a speech); an atom per prefix word (the number is lost).

**The sittings.** numeric-derivation.md has 8 taught sections (limit 10) and is last in the unit *Number-built words*. The new bodies need 4 to 6 sections, so they go on one new sitting directly after it. Its prerequisites are all earlier: stacked-markers.md is in the Advanced unit *Number values*, and percent, the group separator and exponents are Intermediate.

## Implementation plan

The work runs through subagents in three phases; phase 1 is done. At the end of each phase, and if the user says to stop partway, the orchestrator [consolidates this proposal](../../meta/procedures/proposals.md#consolidate) before the session ends. Each unit is briefed from its item text here and from earlier units' results (a label table, a new id, the confirmed row text), never from their reports or diffs.

`src/grammar/numeric-prefixes.ts` has one writer per phase: R1, then N1. The new sitting is `more-numeric-prefixes.md` ([decision 2](#od-page)).

**Before each wave** the orchestrator:

- runs `npm run engine-diff -- --save --reuse` and `npm run sweep -- --save` in its checkout, so the merged wave is one diff against the phase's start;
- checks each code unit's list against the code ([step 2](../../meta/procedures/proposals.md#running-with-subagents)): `npm run -s deps -- --importers FILE` on each file the unit edits, and `grep -rl` on each id it changes;
- phase 2: writes the [label table](#phase-1-results) into the notes of N2, and the confirmed list of [decision 1](#od-row) into M1's; phase 3: the confirmed row text into S1's, M1's module and export names into S1's, and the new page's section ids into N1's and C1's. A unit whose decision is not confirmed is not briefed.

### Phases

- **Phase 2, the reader, the matcher, the new sitting.** Wave: R1, M1, N2. R1 edits `src/interpret/read*.ts`, `classes.ts`, `src/parse/classify.ts`, `src/realize/` and the row file; M1 edits `match.ts` and a new module; N2 writes one new page. M1 reads the values R1 leaves as they are (`built`, `number`, `approx`). After the merge the orchestrator adds the page's registry rows. The phase ends here because S1 builds on R1's key and M1's module, and N1's cites quote N2's sentences.
- **Phase 3, the taught rows, the solver, the checkpoint.** Wave: N1, S1, C1. Tail: SG1. N1 edits numeric-derivation.md and the row file; S1 edits the solver; C1 edits only the Practice section of the new page, which N1 reads and does not edit. Then this proposal's deletion.

### Units

**R1 The reader's key for a numeric prefix.**
Agent `proposal-worker`, `model: opus`, effort `high`. Procedure `read-ageben.md` (*Parsing*); [classification table](../../meta/interpreter.md#classification-table).
(1) **The word key.** `wordKey` (`src/interpret/read-context.ts:40-80`) gives an `x` word its `xFamily:*` key only for holder, ability and pointer (`:61`), so a numeric prefix keys as `lexReading:number` (class `structure`) and the row `"xFamily:numeric": { cls: "label" }` in `classes.ts` is never reached: `npm run -s reading -- 'zazozon dragexezuyol vayebel.'` shows the key. Make the prefix key `xFamily:numeric`, keep `built`, `number` and `approx` in its values as they are, and follow each consumer the key reaches (`grep -l 'lexReading:number' src`: `src/realize/terms.ts:354`, `:579` and its siblings, `src/interpret/host.ts`, `read.ts`), so no round trip is lost. In the row file, every row's `reads` key follows. `npm run engine-diff -- --diff`: the read records of the prefix examples move, and nothing else.
(2) **`/th/` is a content word.** `thragexezuyol` reads as the stance number (`lexReading:number:th`, row `numeric.letterTh`). Make a prefix on `/th/` read as a stance word built on its root does ([speech manner](../../grammar/intermediate/speech-manner.md), `read-context.ts:295`), fold `th` into the letters of `word.xFamily.numeric`, and delete `numeric.letterTh`. Today `thragexezuyol vuzuvem.` gives `gap:missingValue` in `npm run realize -- view` (the stance path, `frames-number.ts:68`, expects a number value); it must trip `ok`.
(3) **Found in phase 1 (G1).** (a) Two bodies share one value: `numberBody` (`read-context.ts:123`) writes `zragewaxazulam` (`+3e`, hyperbole three-gazillion) as `+e3`, the same as `zrawagexolamal` (bare `+e3`, magnitude-three), so the matcher could not tell them apart; give each body its own `number` value. (b) `hrumoxuzubam vuzuvem.` trips `different`: the realizer drops `built: numeric` on an adverb's number detail and writes `h-divided-by-zero.about` → `hrumom`; it must trip `ok` (the gloss is now `h-minus-zero-x-effort`).
**May edit:** `src/interpret/read-context.ts`, `src/interpret/read.ts`, `src/interpret/host.ts`, `src/interpret/classes.ts`, `src/interpret/read.test.ts`, `src/interpret/read-values.test.ts`, `src/parse/classify.ts`, `src/realize/`, `src/grammar/numeric-prefixes.ts`.

**M1 The matcher tells two prefix bodies apart.**
Agent `proposal-worker`, `model: opus`, effort `high`. Procedure `read-ageben.md` (*Parsing*); [question filters](../../meta/interpreter.md#question-filters).
(1) With the log `zazozon dragexezuyol vayebel.`, `node scripts/reading.mjs ask FILE 'zazozon drazaxezuyol vayebel.'` → `match t:0.0` (a five-part dialogue matched by a three-part one). In `termMatch` (`src/interpret/match.ts:221`), two thing terms with `values.built === "numeric"` match only when `number` and `approx` agree; a prefixed target answers a question on the bare root only under `--widen` and only when its body keeps the kind; a bare target never answers a prefixed question. The list of bodies that keep the kind is the one the user confirmed ([decision 1](#od-row), in the notes), as one exported predicate in a new module `src/interpret/numeric-kind.ts` that the solver will import. Tests in `match.test.ts` and `ask.test.ts`: the pair above, `zazozon dezuyol vayebel.` with and without `--widen`, and a body that does not keep the kind (`zahelan gruwuxahuyayel.` against `zahelan gahuyayel.`).
**May edit:** `src/interpret/match.ts`, `src/interpret/numeric-kind.ts`, `src/interpret/numeric-kind.test.ts`, `src/interpret/match.test.ts`, `src/interpret/ask.test.ts`.

**N2 The new sitting.**
Agent `proposal-worker`, `model: fable`, effort `high`. Procedure `read-ageben.md` (*Parsing*); [page skeleton](../../meta/grammar-docs.md#page-skeleton), [later stages](../../meta/grammar-docs.md#later-stage-shape), [what one sitting holds](../../meta/grammar-docs.md#one-sitting), [doc-style checklist](../../meta/doc-style.md#checklist).
(1) Write `docs/grammar/advanced/more-numeric-prefixes.md`: an Advanced sitting read directly after [numeric-derivation.md](../../grammar/advanced/numeric-derivation.md), on the page's one rule (the [Design](#design) rule, in learner words). It has 4 to 6 taught sections, each with its own worked example and each a reading the [Design](#design) table gives: a longer number (several digits, a decimal, and `the` between groups of three); percent `yo`, a portion of the kind (*half-truth*); rank from the end, `ruo` (*the last draft*); a negative label, `rue` (*item −1*); *thousands of* a kind, the bare `+eN`, with the one sentence that `+e0` is not a word; a digit with an exponent as the scientific spelling of a part count. Each section says what the kind is, against the free number after a noun, as numeric-derivation.md does. No Practice section (C1 writes it), no link to a recipe page, no mention of a rejected body beyond `+e0`. Every example is checked with `node scripts/parse.mjs --check-lexicon … --at more-numeric-prefixes.md` and uses the gloss labels in the notes. Report the section ids and, for each allowed body, the one sentence a row can cite.
**May edit:** `docs/grammar/advanced/more-numeric-prefixes.md`.

**N1 The first sitting and the taught rows.**
Agent `proposal-worker`, `model: fable`, effort `high`. Procedure `read-ageben.md` (*Parsing*); [changing a family with rows](../../meta/grammar-tables.md#changing), [cites and verdicts](../../meta/grammar-tables.md#verdicts), [doc-style checklist](../../meta/doc-style.md#checklist).
(1) **numeric-derivation.md.** The page says *A count or rank body has one digit only* (`#numeric-derivation`), lists the markers `ra` / `ru` / `ro` and `re`, and has no `/th/`, `gl-` or `x` example. Reword so the page teaches its one-digit bodies without ruling a longer one out, and never links forward; say that the role letter may be `/th/`; add one `gl-` and one `x` example where the role letters are shown; in the hyperbole section teach the other signs (`zrubawaxazulam`, `zrobawuxazulam`); in the label section teach a letter in a code (`zrebawaxazulam`). Update the agent summaries of the sections changed. Practice stays as it is unless an item states the one-digit rule.
(2) **The rows.** In `src/grammar/numeric-prefixes.ts`, every row still `unruled` (`numeric.body.manyDigits`, what is left of `.decimalPercentGroups` and `.stackedMarker`, `.otherExponent`) becomes `allowed`, split one row per taught body, each with a cite to the sentence that teaches it on numeric-derivation.md or on the new sitting (ids and sentences in the notes). Add the new page to `prose.judged` and give each of its absolutes a verdict. `npm run grammar-rows -- --check numeric-prefixes.ts` and `--prose` on both pages pass. Report, as exact old and new text: the removal of the *Still one digit* entry of `design-decisions.md` (line 207) and any sentence there or in D-91 that the rulings change.
**May edit:** `docs/grammar/advanced/numeric-derivation.md`, `src/grammar/numeric-prefixes.ts`.

**S1 The solver keeps the prefix.**
Agent `proposal-worker`, `model: opus`, effort `high`. Procedure `read-ageben.md` (*Parsing*); [solver.md § Adding a row](../../meta/solver.md#adding-a-row), [encoding](../../meta/solver.md#encoding).
(1) `node scripts/reading.mjs probe --program` on `zazozon dragexezuyol vayebel.` writes `holds(ayebe(z(azozo),d(ezuyo)))`, and `? zazozon drazaxezuyol vayebel.` → `yes because t:0.0`. Build the row whose text the user confirmed (in the notes; drafted under [decision 1](#od-row)): the kind of a term with `values.built === "numeric"` is `px(Body, K)`, written where `term()` writes a kind today, with the body from the value writer (`src/interpret/translate-helpers.ts:56-63`) and `head(px(Body, K), K).` beside the compound heads (`translate.ts:1333-1340`) only when M1's predicate says the body keeps the kind. `translate.ts` is at 1418 lines, so the row goes in its own `src/interpret/translate-numeric.ts` with one dispatch line; `px` and `ap` join `RESERVED`. Fixture `src/interpret/fixtures/solve-numeric.txt`: the pair above answers *unknown*; `? zazozon dezuyol vayebel.` is *yes* only with widen; a quasi- kind never answers for its root. Add the line to the [translation table](../../meta/solver.md#translation-table) with the next free number. `npm run sweep -- --diff` in the report. If a prefix noun is still not a new member (`nm`) where a counted noun is, log it; do not change it.
**May edit:** `src/interpret/translate-numeric.ts`, `src/interpret/translate-numeric.test.ts`, `src/interpret/translate.ts`, `src/interpret/translate-helpers.ts`, `src/interpret/fixtures/solve-numeric.txt`, `src/interpret/fixtures/solve-numeric.lp`, `docs/meta/solver.md`.

**C1 The new sitting's checkpoint.**
Agent `checkpoint-writer`, `model: fable`, effort `high`. Procedure `drill-generation.md` (*Execute*, *Recycle*, *Settings*).
(1) Write the `### Practice` of `more-numeric-prefixes.md` from the pack the orchestrator builds right before the unit (`node scripts/checkpoint-pack.mjs`), sized for an Advanced sitting with the page's section count. Edit nothing above the Practice heading.
**May edit:** `docs/grammar/advanced/more-numeric-prefixes.md` (the Practice section only).

**SG1 Style gate** (tail of phase 3).
Agent `style-editor`, `model: fable`, effort `high`.
(1) Review the `npm run changed-sections -- <rev>` list, where `<rev>` is the commit before this proposal's first (`f53095a6`). Wording only; a cite quote a rewording would break is reported, not broken.
**May edit:** the sections on that list.

### Rule digest (pasted into every brief)

```
Numeric prefix bodies.
- Every ruling here is the user's. Carry out your items as written; settle nothing else. A difference
  between a page and an engine that your items do not name is logged in the report (page sentence,
  repro line, what printed), never fixed. Recheck each repro before acting on it; one that no longer
  prints what the brief says is reported first.
- A change to what the parser accepts or how a form reads is a row change, in the same unit: the row's
  fields, status, witnesses and cite (docs/meta/grammar-tables.md#changing). Files under src/grammar/
  are literals only. A reservation row is `open` with a note, `noWord` and a reject witness. Never
  write a generated block into a page or run a --write tool: report that grammar-rows --render,
  unassigned-rows, cheat-sheet-blocks or realizer-tables is stale.
- Engine items: npm run engine-diff -- --save before the item, --diff after it, each in its own Bash
  call. The records that moved are the change: report the count per kind and five examples. A record
  you did not mean to move is a bug to fix before the report.
- The solver row follows docs/meta/solver.md § Adding a row and uses only the text the brief says the
  user confirmed. Clingo 5 / 6 common ground; the translator never walks the parse tree; mark each
  part with tr.use(); a new predicate name joins RESERVED.
- Grammar prose: say what the form means, in the page's own terms. Never a link to a later page
  (npm run -s lint:forward-links, and --from PAGE[#ID] --to PAGE[#ID] for one link), never a recipe
  page. Self-check against docs/meta/doc-style.md#checklist. A reworded sentence may break a cite:
  run npm run grammar-rows -- --check numeric-prefixes.ts and --prose PAGE, and move the quote.
- Check forms in one batched call: node scripts/parse.mjs --check-lexicon '<a>' '<b>' … (add
  --at <page>#<id> for an example on a stage page). Readings in one file: npm run -s reading -- --file F,
  or node scripts/reading.mjs probe F (cases separated by ---; never --program on a batch). Count doc
  examples with node scripts/find.mjs, not grep. Never trust a form from memory or from this brief.
- Units that touch src/realize/ or add doc examples run npm run round-trip -- --check once before the
  report; it writes nothing.
- Read slices: npm run -s outline -- FILE, then the ranges you need; grep with -l or -c first. Source
  files: about 800 lines soft, a 1500-line ceiling that warns; split with npm run move-decl.
- Scripts go in a file under tmp/scratch/, never inline. No prettier.
- Wave units: every Bash command starts `cd <wt> && `, every Read / Edit / Write path starts `<wt>/`.
- Verify with npm run verify -- --changed --allow-generate at the end of each item, plus
  npm test -- FILE for each test file you changed, each in its own Bash call; read only new error
  lines. Never a full verify, npm run build or npm test.
- Reserved (the orchestrator's): AGENTS.md, .claude/, data/, docs/meta/interpreter.md,
  design-decisions.md, unassigned-reserved.md, grammar-tables.md, the sidebar (reading-order.ts), the
  drill allowlist, level reviews, cheat sheets, the round-trip ratchet, scripts/lib/test-doc-reads.json,
  *.generated.ts files, this proposal, and every file on another wave unit's list. Report each edit
  they need as exact old and new text.
- Stop and report, without working around, when: a premise here no longer holds; later units would
  need a different design or order; skipping would leave later units on a broken state; or enough is
  skipped that the goals can't be met.
- At 40 tool calls the call hook reports your context. Under 100k, go on with the items whose files
  you have read, and stop at the first item boundary once it passes 100k or when the next item needs
  files you have not read. When you stop, leave the tree green and report: done, left: (as steps),
  read: (the file ranges you read and what you found there), files touched.
Do not commit. Report (about 150 words, plus any table the brief asks for):
  done: one line | files: count | per item: engine-diff records moved, sweep line | new ids, rows,
  witnesses and labels | verify: the line | round-trip: the line if run | registry edits for the
  orchestrator (exact text) | differences logged | edited beyond the brief | skips with reasons |
  left: | read: | inefficient:
```

### Gates

- **Each unit:** `npm run verify -- --changed --allow-generate` in its worktree, `npm test -- FILE` for each test file it changed, and for W1, R1 and S1 its own `npm run engine-diff -- --diff`.
- **After the merge,** in this order: `npm run generate:word` when a unit changed `word.peggy` (the worktree's parser is never committed), `npm run grammar-rows -- --render --write`, `npm run unassigned-rows -- --write` and `npm run page-readers -- --write`, each committed alone when it writes; `npm run cheat-sheet-blocks -- --write`, committed alone; `npm run realizer-tables -- --write` when a unit reports it stale; the registry edits (below); `npm run round-trip -- --lower`; `npm run engine-diff -- --diff` and `npm run sweep -- --diff` against the phase's start, whose moved records must be the sum of the units' reports, with any other record sent back to the unit whose list holds the file ([step 14](../../meta/procedures/proposals.md#running-with-subagents)); the tail, if any; the [rebase onto `main`](../../meta/procedures/proposals.md#rebase-before-the-final-check); `npm test`; one full `npm run verify -- --allow-generate` against the phase's baseline.
- **Registry edits.** Phase 2: the `xFamily:numeric` rows of `interpreter.md` that R1 reports; for the new page, its sidebar row in `docs/grammar/.vitepress/lib/reading-order.ts` directly after *Numeric prefixes*, a **generate** row in the [drill allowlist](../../meta/procedures/drill-generation.md#allowlist), the `numeric-derivation.md` row of `AGENTS.md` (the new page in parentheses, as other rows do), and the numeric-prefixes row of [families with rows](../../meta/grammar-tables.md#families). Phase 3: the `design-decisions.md` edits N1 reports, the allowlist row from **generate** to **exists**, the `interpreter.md` and classification rows S1 reports, and `npm run test-doc-reads -- --write FILE…` for each new test that reads a doc.
- **Style:** SG1 is the tail of phase 3. N1 and N2 self-check their sentences, and no grammar edit gets a review of its own.
- **Final gate:** phase 3's full `npm run verify`, passing with nothing left on a **generate** row; neither `npm run build` nor `npm test` runs after it.
- No recall gate: no unit edits `say-*.md`, `english.md` or `src/english-helper/`.

### Commits

One commit per unit after its gate, in its worktree; only the orchestrator commits. Messages start `numeric-prefix-bodies W1:` (and so on; `numeric-prefix-bodies phase 1:` for a consolidation), with the unit's `engine-diff` count where it has one, then `[skip-cd]`, then the co-author line. Phase 2: R1, M1, N2, the registry edits, the consolidation: five. Phase 3: N1, S1, C1, SG1, the registry edits, the deletion of this proposal: six. Each `--write` tool adds one commit in a phase where it writes (the row blocks, the unassigned entries, the cheat-sheet blocks, the realizer tables, the ratchet): about 22 commits in all.

## Phase 1 results
<a id="phase-1-results"></a>

- **Word grammar (W1).** Rejected inside a prefix, no word: `yu`, the stacks `rua` / `roe`, the endings `-rl` / `-rm` / `-rn` (reject witnesses of `numeric.ending`; `numeric.ending.r` is gone), the seven cells, and a later group short of three digits (`zragethegexezuyol`, rejection `thousandsGroup`, a reject witness of `numeric.body.decimalPercentGroups`). The cell `numeric.reserved.wipeAtScale` covers both signs, `±0eN` (`zruwudoyamoxaram` rejected too; `zrawubayamoxobevam`, `+0e-1`, accepted). New `open` rows: `numeric.body.percentPoints`, `numeric.body.plusMinusMarker`, `numeric.body.calendarMarker`; new row field `NumberBody.percentPoints`. Still `unruled`: `numeric.body.manyDigits`, `.decimalPercentGroups` (several digits, decimals, `the`, `yo`), `.stackedMarker` (`ruo`, `rue` only), `.otherExponent`, `numeric.letterTh`. The hand-written cell table of `unassigned-reserved.md` § Numeric prefixes is gone; the generated rows hold it.
- **Gloss labels (G1),** in `morph-gloss-labels.ts`, `gloss-built.ts`, `src/realize/numbers.ts` and the inverse gloss (body, form, label): quasi-N `-e-1` `zruwubaxadowem` quasi-one, `-e-2` `zruwudoxewum` quasi-two; wipe `+0e` `zramowaxaram` total-null, `+0e-` `zramowuxeguyom` null-grain, `+0e-1` `zrawubayamoxobevam` deci-null; residue `-0e` `zrumowaxaram` absolute-residue, `-0e-` `zrumowuxevum` micro-residue, `-0e-1` `zruwubayamoxaram` deci-residue; rank wiped `#0e` `zromowaxamahum` disqualified; hyperbole `+1e` `zrabawaxazulam` gazillion, `+1e-` `zrabawuxadevem` gazillionth, `-1e` `zrubawaxazulam` minus-gazillion, `-1e-` `zrubawuxazulam` minus-gazillionth, `#1e` `zrobawaxoguvol` umpteenth, `#1e-` `zrobawuxazulam` umpteenth-first, a mantissa other than 1 adds its count (`zragewaxazulam` three-gazillion); bare `+eN` `zrawagexolamal` magnitude-three, `+e-1` `zrawubaxolamal` magnitude-minus-one, `-e3` `zruwagexolamal` minus-magnitude-three; digit with exponent `+5e-1` `zrawubayazaxaram` five-e-minus-one; percent `+3yo` `zrageyoxezuyol` three-percent; kept: `33`, `1.1`, `3,000`, `1st-from-end`, `negative-label-1`, `_1w`, `some-label`. A prefix on `/th/` or `/h/` takes the label of any other role letter: `th-three-x-speech`, `th-3rd-x-speech`, `h-minus-zero-x-effort`. Check each with `node scripts/parse.mjs` before use.

## Open decisions

<a id="od-more-bodies"></a>**3. Five bodies no ruling covers still parse** (found by W1, 2026-12-04; blocking: restricting the language). `zrawumoxolamal` (`+e-0`), `zruwamoxolamal` (`-e0`), `zrowamoxolamal` (`#e0`), `zruwamoyagexolamal` (`-3e0`) and `zruwubamoxolamal` (`-e-10`) parse, and none is a cell of `unassigned-reserved.md` § Numeric prefixes or a ruled body. Options: (a) reject each as an `open` reservation row, as the kind twin of the cell it mirrors (`+e0`, `Ne0`, `#0e0`, the quasi past two); (b) allow them under the rule *a free number's body wherever it gives the kind a reading*; (c) leave them unruled. **Recommendation:** (medium) (a): each mirrors a cell the user already left open for the same reason, and a learner gets no reading for any. No phase builds on them, but N1 must not mark them `allowed` when it splits the unruled rows.

### Decided

<a id="od-row"></a>**1. The solver row's text, and which bodies keep the kind** (user, 2026-12-04; [adding a row](../../meta/solver.md#adding-a-row) lets no agent build a row the user has not confirmed). **Decided:** the draft below is confirmed as written, and it is the text M1's and S1's notes carry.

- **Row** (next free number): *A numeric prefix on a kind* | `xFamily:numeric` | `numeric-derivation.md#numeric-derivation` | Where the root's kind `K` is written (`d(K)`, `isa(X, K)`, a detail's kind), write `px(B, K)`; a prefixed verb is `act(px(B, K), ..)`. `B` is the body's value term (`v(3)`, `pct(50)`, `rk(1)`, `rke(1)`, `cd(..)`, `inf`), or `w("<shorthand>")` for a body with no value (`w("-e-")`), and `ap(B)` when the seam is `mx`. `head(px(B, K), K).` for a body that keeps the kind, so `holds(isa(X, K))` follows under `switch(widen)` and never without it.
- **Fixture:** `zazozon dragexezuyol vayebel.` then `? zazozon drazaxezuyol vayebel.` → unknown; `? zazozon dezuyol vayebel.` → yes with widen, unknown without; `zahelan gruwuxahuyayel.` then `? zahelan gahuyayel.` → unknown with widen too.
- **Keeps the kind:** essence `+e`, grain `+e-`, first form `#e-`, final form `#e`, multi- `+`, a part count `+N` (any digits, a decimal, an exponent), a rank `#N` and a rank from the end `#-N`, a label `_` / `_N` and a negative label, hyperbole with any sign, *thousands of* `+eN`.
- **Does not:** void of `-e`, quasi- `-e-` and quasi-N, de- / un- `-`, wiped `+0` and every zero × exponent wipe, the wiped rank `#0e`, percent `yo` (a half-truth is not a truth).
- **Also keeps the kind:** the privative `-N` (the page's *a message with no frame* is still a message) and the residues `-0`, `-0e`, `-0e-`, `-0e-1` (a debt that won't go to zero is still a debt).

Not chosen: changes to the two lists; no `head` fact for any body, so that a prefixed kind never answers for its root.

<a id="od-page"></a>**2. The new page's name** (user, 2026-12-04). **Decided:** file `more-numeric-prefixes.md`, sidebar title *More numeric prefixes*, with the one-line job *any body a free number has, in front of a root*: the house pattern for a sitting that continues another (*More turn words*, *More occasions*). Not chosen: `long-numeric-prefixes.md`, *Longer numeric prefixes*, since *longer* is untrue of percent and the two stacks.

## Background

### Problem

[numeric-derivation.md](../../grammar/advanced/numeric-derivation.md) teaches a numeric prefix with one digit, four endings and three markers. The word grammar takes far more, some of it with a wrong gloss and none of it taught, so a learner cannot tell what is grammar and what is an accident. The reader files a prefix word under the free number's key, and the solver and the matcher drop the prefix: after `zazozon dragexezuyol vayebel.` (a three-part dialogue) the question with a five-part one answers *yes*. The user has ruled on each case; nothing has landed.

### Goals

- The word grammar accepts exactly the bodies ruled in, and each rejected body is a reservation row with its generated `unassigned-reserved.md` entry.
- Every allowed body is taught, with a gloss label, on numeric-derivation.md or on the new sitting, with checkpoint practice for the new ones.
- The reader, the matcher and the solver keep the prefix: two bodies on one root are two kinds, and a prefixed kind answers for its root only where it is still that kind.

### Non-goals

- Driving `word.peggy` from the rows (the idea `word-grammar-from-rows.md`). Here the grammar is edited by hand and the rows check it, as `numeric-rows.test.ts` does today.
- A row or sense of its own for `/th/` on a prefix; a reading for any of the seven open cells, `yu`, `rua` or `roe`.
- A prefix noun as a new member (`nm`), which the solver gives a counted noun and not a prefix noun today: logged by S1 if it still holds, not changed.
