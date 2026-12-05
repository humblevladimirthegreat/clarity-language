# Rulings for the word endings and the clause

**Status:** IDEA, 2026-12-05. The differences that `grammar-tables-clause.md` logged and left alone, gathered for the proposal that rules them, as `grammar-tables-first-leftovers-rulings.md` does for the batch before it. None is settled.
**Related:** the batch's run-state folder, deleted with the plan (`git show C^:docs/plans/run-state/grammar-tables-clause/FILE`, where C is `git log --diff-filter=D -1 --format=%h -- docs/plans/run-state/grammar-tables-clause`; the **Differences** of `S1.md`, `S2.md`, `S3.md`, `R1.md`, `R2.md`, `R3.md`), `grammar-tables-later-batches.md` (*Left by the word endings and clause batch*, which lists the rules still in code and the fields they need), [grammar tables](../../meta/grammar-tables.md), `src/grammar/endings.ts`, `src/grammar/clause/core.ts`, `src/grammar/clause/modifiers.ts`, [unassigned-reserved.md](../../meta/unassigned-reserved.md).

## Problem

The batch moved the word endings and the clause onto rows with the engines' output unchanged (`engine-diff` 0 and `sweep` unchanged in every phase), so it ruled nothing. Where a page and an engine differ, the row follows the engine. The ten differences below wait for a ruling before a row, a page or an engine changes, and seven reservation rows of these pages are *open*, none *ruled*.

Repro lines run `node scripts/parse.mjs` (a form and its gloss or error) or `node scripts/reading.mjs`.

## Sketch

By page and H3.

### word-endings.md

1. **Greeting** (`#greeting`). The page says a citation with no period "isn't a greeting or a goodbye"; the reader gives `azozon` at the end of the text, with no period, the `reading:greeting` frame. `printf 'azozon\n' > f && node scripts/reading.mjs probe f` → `left t:0.0 noRow reading:greeting`.
2. **First mention, abstract** (`#abstract-m`). The page says `-m` on a root with no published abstract is no word; the parser has no rejection for it, only the lexicon check. `node scripts/parse.mjs --check-lexicon ovemem` → `not in the lexicon: ovemem`.

### proper-names.md

3. **One of a name** (`#name-instance--ln`). The parser rejects `-ln` on a role-pronoun root and on a `gl-` word; the section teaches neither (only the rejection's summary and the `word-slots.csv` note say so). `node scripts/parse.mjs --check-lexicon zuweln zawaln zayaln zeyeln zaleln glazozoln` → each `ERROR <word>: -ln (span ^@) is one thing a name applies to: … never on a pronoun root — proper-names.md#name-instance--ln`. Stated as the open word rule `nameInstanceSlot`.

### clause.md

4. **Direct object** (`#direct-object-d`). The page: moving the subject, object and verb keeps who did what and "doesn't stress it either". With two new members the binder order follows the text: `node scripts/reading.mjs 'zodozel dogozel vayebel.'` gives the binder `"zodozel"` then `"dogozel"`, and `'dogozel zodozel vayebel.'` gives `"dogozel"` first. The row's `same` pair uses names instead (`zazozon dalazun vayebel.` / `dalazun zazozon vayebel.`).
5. **Extra nouns** (`#extra-nouns`). "A verb has at most one receiver" is raised as a joins rule, not a clause one: `node scripts/parse.mjs 'zazozon vezuyol balazun bahelan.'` → `ERROR balazun bahelan: two nouns of one role, or two verbs, in one clause close with a join word … — joins.md#right-close`.
6. **Adjectives** (`#adjectives-ɡ`). `sentence.gPackage.G`, the `/ɡ/` adjective itself, reads `slot:hosted` (`classes.ts`, `/^(hUnitRule|gPackage)\.[BG]$/`), the hosted `/b/` key, not `slot:adj`; it also fires on a `gl-` word: `node scripts/parse.mjs --constructions 'glonumul yodozel.'` lists `sentence.gPackage.G`. Likely a slip in the pattern.
7. **Extra detail on an adjective** (`#adjective-detail-w`). A `/w/` word before a noun that opens the sentence is rejected with no id: `node scripts/parse.mjs 'welazem zodozel vowurol.'` → `ERROR found \`zodozel\` after \`welazem\` in document; expected EOF`, where `zodozel welazem dogozel vayebel.` gives `wNoHost`.

### left-bound-adjectives.md

8. **Adjectives before the noun** (`#left-bound-adjectives`), the same meaning. The page: *The extra `l` only moves the adjective, so the phrase below means the same as `zodozel gonumul`.* The reader gives `glonumul zodozel vowurol.` the key `slot:gl` and `zodozel gonumul vowurol.` the key `slot:adj`, so `grammar-rows --check` reads a `same` pair of them differently; `word.gl` has no `same` pair.
9. **`/w/` after a `gl-` word**, on which the page is silent, gets a generic error: `node scripts/parse.mjs --check-lexicon 'glonumul welazem zodozel'` → `ERROR found \`glonumul\` in unitNoGlue; expected one of: …`.
10. **Two `gl-` words**, on which the page is silent, get a generic error: `node scripts/parse.mjs --check-lexicon 'glonumul glelazem zodozel vowurol.'` → `ERROR found \`glonumul\` in sentence; expected one of: …`. Neither 9 nor 10 has a row.

### The open reservations

Seven reservation rows of these pages kept the status of their hand entries, *open*: `blNoHost` (beside the closed `reserved.blAfterRole`, D-22), `blListItem`, `glNoNoun`, `predicateBeforeNoun`, `wNoHost`, the lean `l` (`reserved.leanL`), and `nameInstanceSlot` (its ledger line in `src/grammar/agent-rulings.tsv`: `no-reading`, medium). Each would be *ruled* once its page teaches the rejection.

## Open questions

- Whether 6 is a ruling at all or a fix to the reader's pattern: `slot:adj` for `gPackage.G` changes readings, so it needs one.
- Whether 8 settles by the page (the two readings become one key) or by the page's wording (the extra `l` also changes the slot).
- Whether 9 and 10 want rejection ids of their own or a reading.
