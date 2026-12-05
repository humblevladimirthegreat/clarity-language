# Rulings for spans and causation

**Status:** IDEA, 2026-12-05. The differences that `grammar-tables-spans-causation.md` logged and left alone, gathered for the proposal that rules them, as `grammar-tables-predication-questions-rulings.md` does for the batch before it. None is settled.
**Related:** the batch's run-state folder, deleted with the plan (`git show C^:docs/plans/run-state/grammar-tables-spans-causation/FILE`, where C is `git log --diff-filter=D -1 --format=%h -- docs/plans/run-state/grammar-tables-spans-causation`; the **Differences** of `S1.md` to `S3.md`, `R1.md` to `R5.md`, `F1.md`, `E1.md` to `E4.md`), `grammar-tables-later-batches.md` (*Left by the spans and causation batch*, which lists the rules still in code and the fields they need), [grammar tables](../../meta/grammar-tables.md), `src/grammar/spans/`, `src/grammar/causation/`, [unassigned-reserved.md](../../meta/unassigned-reserved.md).

## Problem

The batch moved the spans and causation families onto rows with the engines' output unchanged (`engine-diff` 0 and `sweep` unchanged in every phase), so it ruled nothing. Where a page and an engine differ, the row follows the engine. The differences below wait for a ruling before a row, a page or an engine changes.

Repro lines run `node scripts/parse.mjs` (a form and its gloss or error); item 3 is a solver probe (a turn, then a `?` question about it).

## Sketch

By page and H3.

### spans.md

1. **Spans under `/y/`** (`#y-spans`). A mention under `/y/` fails `turnWordModifier`, not `ySpanType` as the page's rule would have it; the `ySpanType` check is `family.bracket === "("` only. `node scripts/parse.mjs --check-lexicon 'glegol y[odoze].'` → `ERROR y[odoze]: /w/ goes before a reaction, not a call; …` (`more-turn-words.md#describe-turn-word`).
2. **Loans** (`#loans`), *Ageben letters outside the brackets are always lowercase*. An uppercase letter before a span is accepted (`prose.pending`). `node scripts/parse.mjs --check-lexicon 'zazozon D<kimchi> vayebel.'` → `z-Azozon | d-OPAQUE["kimchi"] | v-see`.
3. **Asides** (`#asides-th`). The solver leaves a turn with an aside whole: `zazozon vezuvel th(zalazun vezuvel).` then `? zazozon vezuvel.` gives `unknown` (`left t:0.0 noRow unit:writingSpan`; with `th(odoze)`, `quoteParse unit:writingSpan`). Every turn with a span is left with `noRow unit:writingSpan`.

### quote-contents.md

4. **Topics in a quote** (`#topic-quotes`), *a topic word is not allowed inside an aside*. The parser accepts one. `node scripts/parse.mjs --check-lexicon 'zazozon vowurol th(xodozel zalen gamezem).'` → `z-Azozon | v-walk | th-ASIDE[x-dog | z-TOPIC | g-small]`.
5. **Topics in a quote**, *a `-r` inside a cite can't point back to a word outside it*. Possible, not confirmed: `node scripts/parse.mjs --check-lexicon 'xazozon zalazun d[zazozor vowurol] vezuyol.'` → `x-Azozon | z-Alazun | d-CITE[z-←Azozon | v-walk] | v-tell`; whether the reading binds it to the outer Azozon needs `reading.mjs`.

### scope-islands.md

6. **Scope islands** (`#scope-islands`), *a clause has at most one island*. No rule runs it. `node scripts/parse.mjs --check-lexicon '{ hogugem zazozon } { hogugem dodozel } vayebel.'` → `SCOPE[h-possibility | z-Azozon] | SCOPE[h-possibility | d-dog] | v-see`.
7. **Scope islands**, *islands do not nest*. Rejected, but by `islandSlotRole` on the outer island (a nested island has no role), not by an id of its own. `node scripts/parse.mjs --check-lexicon 'zazozon { hogugem { hogugem dodozel } } vayebel.'` → `ERROR { … }: a scope island needs one /z/, /d/, /b/, /v/, or /ɡ/ phrase after its binder`.
8. **Scope islands**, *no role letter on the edges*. Rejected only by the word grammar, with no rejection id (`prose.pending`). `node scripts/parse.mjs --check-lexicon 'zazozon z{ hogugem dodozel } vayebel.'` → `ERROR word "z": Expected …`.

### causation.md

9. **Fix it**, item 1 is marked `lint: error`, but the parser accepts it. `node scripts/parse.mjs --check-lexicon 'zahelan vozuyel gebem bezalol.'` → `z-Ahelan | v-sing | g-only-if | b-sun`.

### cause.md

10. **Fix it**, item 1 is marked `lint: error`, but the parser accepts it: the page says a because hinge takes an act or a thing, not a person, and no engine rule rejects a person there. `node scripts/parse.mjs --check-lexicon 'zuwovol vezohul thewom thahum blalazun.'` → `z-wheel | v-stop | th-CAUSE | [th-because | bl-Alazun]`.

### because-and-iff.md

11. **Choosing the hinge** (`#choosing-a-hinge`). `hingeStack` fires only when the second hinge hosts a stand-in (the row is `open`, ruled `no-reading`). `node scripts/parse.mjs --check-lexicon 'zazozon vowurol thahum thebem blerulal.' 'zazozon vowurol thahum thebem blarl zalazun vezuvel.'` → `z-Azozon | v-walk | th-because | [th-only-if | bl-rain]`, then `ERROR thahum thebem: hinge stacks are …`.
12. **Choosing the hinge**, *`thahum blalazun` never means the person Alazun*. The engine reads the name as a plain `bl-` noun. `node scripts/parse.mjs --check-lexicon 'zazozon vudurul thahum blalazun.'` → `z-Azozon | v-departure | [th-because | bl-Alazun]`.
13. **Closed hinges** (`#closed-hinges`), *`thohel` and `thebel` make the same claim as `thewum`*. The reading check reads them differently: a `same` pair `zazozon vowurol thohel blarl zalazun vezuvel.` / `zazozon vowurol thewum blarl zalazun vezuvel.` on `overlay.ohel.th` (and the `thebel` one on `overlay.ebel.th`) gives `grammar-rows --check`: `[same] … read differently`. The pairs are not in the rows; the sentence is pending.

### fault.md

14. **Fault** (`#fault`), *never `thahul blalazun`*. The parser accepts it. `node scripts/parse.mjs --check-lexicon 'zazozon vudurul thahul blalazun.'` → `z-Azozon | v-departure | [th-because.fault | bl-Alazun]`.
15. **Fault**, *`thahul` with a thing noun contradicts itself*. The parser accepts it. `node scripts/parse.mjs --check-lexicon 'zazozon vudurul thahul blerulal.'` → `z-Azozon | v-departure | [th-because.fault | bl-rain]`.

## Open questions

Each difference above is one: does the page or the engine change? None is ruled here.
