# Grammar simplification: traits that predict behavior

**Status:** IDEA, 2026-12-07. From an eleven-unit audit of the grammar pages, rows and parser; nothing decided. Drawn into epics 2026-12-07 (see [Epics](#epics)): the open questions below are carried, and settled, there; this file keeps the audit's view and the research.  
**Related:** the reach synthesis ([word-reach.md](../../grammar/intermediate/word-reach.md), its [cheat sheet](../../grammar/cheat-sheets/word-reach.md)); the engine's family profiles ([scope-profiles.ts](../../../src/parse/scope-profiles.ts)), box table ([boundaries.ts](../../../src/parse/boundaries.ts)) and carry slots ([discourse-slots.ts](../../../src/parse/discourse-slots.ts)); the row fields ([grammar-tables.md](../../meta/grammar-tables.md)); the summary badge renderer ([render.ts](../../../src/grammar/render.ts)); [design-decisions.md](../../meta/design-decisions.md).

Not design authority. Every grammar change below is an open question for the user.

## Epics
<a id="epics"></a>

Laid out so the runner can run them side by side: it runs two stories at once only from different epics, with no `after` path between them and no shared file. So each epic owns a set of pages no other epic edits at the same time.

| Wave | Item | Owns | Waits for |
|---|---|---|---|
| 0 | lone story `simplify-page-fixes` | the page errors under *Page errors found* | nothing |
| 1 | `ending-grades.md` | the ending principle (question 3): word-endings / knowing, consonants cheat sheet | nothing |
| 1 | `vowel-series.md` | the vowel series (question 9): phonology, vowels cheat sheet | nothing |
| 1 | `scope-traits.md` | scope traits (questions 1, 2, 4, 5): both word-reach pages, the family rows' `traits`, the badges | badges after the other two wave-1 epics |
| 1–2 | `simplify-numbers.md` | the numbers pages (question 8) | nothing |
| 2 | `simplify-clause-words.md` | clause, word shape, roles, compounds, phonotactics; the attachment rule | A, B, C |
| 2 | `simplify-feelings-sakes.md` | sakes, feelings, causation, comparatives (question 10(b), 10(c)) | A, C |
| 2 | `simplify-hooks-relations.md` | hooks, relations, restrictors (questions 7, 10(d)) | A, B; its landmark stories after `simplify-clause-words-attachment` |
| 2 | `simplify-joins.md` | the joins pages | A |
| 2 | `simplify-knowing.md` | knowing, residue, intention | A, C |
| 2 | `simplify-reference.md` | pronouns, topic, plurality, dependents (question 6) | A, B, C |
| 2 | `simplify-speech-spans.md` | speech moves, questions, spans (question 10(a)) | A, B, C |
| 3 | `trait-tables.md` | box and carry tables derived from traits; row-shape traits from the metrics report | C and every cluster epic |

A vocabulary epic states its principle once on its home page and does not rewrite family pages; each cluster epic rewrites its own pages in the settled terms. `design-decisions.md`, `unassigned-reserved.md` and the cheat sheets are touched by many of them, so a story batches those edits at its end.

## Problem

The grammar is 126 pages, about 405k words and 968 expanded rows. Across the clusters, a few properties decide most behavior: how far a word reaches, which of two words covers the other, whether it frames the claim or is part of it, whose it is, what it carries past a period, and what an ending or a vowel grades. No page names these properties. Each family page re-teaches them for its own words. "When unsure, use `-m`" appears on about ten pages, whole-clause reach on six, and "plain `/b/` after a hook is the recipient" about twenty times. A learner meets the same rule many times in different words and can't tell which parts are general and which are true exceptions. A new family can also fall silently to a default, because nothing makes it state these properties.

The engine is further along than the pages. Nine ordered rules over family profiles produce 154 of the 158 pair rows. The box table (56 cells) and the carry table (9 slots) are still filled in by hand. Four separate lists name reach sizes: the learner's five sizes, `FrameReach`, `Reach` and `SCOPES`.

## Sketch

**Traits.** A trait is a property with a closed set of values. Each value states one rule once. A family row states its traits, and a member row overrides them where it differs. Two kinds:

1. **Scope traits**, from the traits-scope unit:
   - **Reach:** `word` < `operand` < `span` < `clause` < `onward` < `sentence` < `talk`, as one scale.
   - **Order:** `text` (the earlier covers the later), `covers`, `free`, `none`.
   - **Layer:** `act`, `remark`, `ground`, `claim`. `ground` is exactly the set that starts a carried frame (channel, holder, NOTIONAL).
   - **Owner:** `speaker` or `view`.
   - **Carry class:** `frame`, `thread`, `pointer`, `address`.
   - **Box kind:** `part`, `argument`, `speech`.
   - **Doubling:** `intensify`, `nest`, `free`.

   Negation, question behavior and host position follow from reach and layer, so they need no dimension of their own. These traits predict 25 of the 30 rows on `word-reach.md`. Adding `operand` reach and a content-place order rule raises that to 28 of 30.

2. **Form traits**, found independently by several units:
   - **Ending grade:** `-l` pinned or exhaustive, `-m` open (the default when unsure), `-r` already in play or one unnamed member, `-n` a fixed word. Five units found this.
   - **Vowel scale:** `a > o > e > u`, from widest to narrowest. `u` means undo or none.
   - **`th` vs `h`:** mind vs what others can check (D-46).
   - **Attachment:** binds left, binds right, free, or head.
   - **Direction:** forward or back.

   Each of these is already mostly regular. Stating it once turns about a dozen per-family tables into glosses plus a short exception list.

**Where they live.** On the data side, `traits` would go on `FamilyRow` and `MemberRow`. `seat`, `remark`, `asks`, `escapes.holder`, `carries` and the channel's three member cases then derive from them. The box and carry tables become derived as well, with every cell cited today kept as an override and a test that the derived table equals the written one, as the pair table already has. `wrap` and `composesWith` stay hand-written: they are solver semantics. On the learner side, a generated badge line goes under each heading that teaches a scope-taking word, for example *Reach: the word after it · Order: none · Yours, outside a question*. `word-reach.md` becomes the glossary, with one section per trait. Each value is defined at the earliest stage that has a word with it, so a badge never links forward, and the forward-link lint can check that.

**Simplifications that need no traits.** Merge pages that teach one mechanism in several places: bars on 5 pages, stacked acts in 5 sections, the two numeric-prefix pages, the arity readings in 4 tables. Replace long per-cell tables with one grid each: role letter × marker × value class × ending for numbers, and letter + vowel + ending for joins. Put the nine point-back mechanisms in one binding table with four columns: key, selector, window, fallback.

## Open questions

1. **Adopt the scope traits as row data, derive-and-compare?** Options: (a) traits on family and member rows, deriving the box and carry tables with cited overrides; (b) traits as documentation only; (c) no traits.
   **Recommendation:** (a). It applies a method the pair table has already proven, and it forces every new family to state its scope. High.
2. **Show traits to learners as badges and a glossary?** Options: generated badge lines plus a restructured `word-reach.md`; the glossary only; neither.
   **Recommendation:** badges plus glossary, defining each value at its earliest stage. The learner learns seven properties once instead of re-reading them on every page. Medium: the badge wording needs a trial on two or three pages first.
3. **State one ending-grade principle?** One section defines `-l` / `-m` / `-r` / `-n`, and each family's ending table becomes glosses. Named exceptions: share `-m` (`zwuzem`), abstract-sense `-m`, `xan`, `zem` / `zuem`, `aor`, and the likeness root's `-l`. One conflict needs a ruling: DECISION `-m` claims the decision can still change ([want-and-decide](../../grammar/intermediate/want-and-decide.md#decision-revisability)), but design-decisions says "`-m` stays unstated everywhere".
   **Recommendation:** state the principle. Read `thogem` as unstated, with *modifiable* as an implicature. High for the principle, medium for `thogem`.
4. **Scope changes that remove exceptions without losing a distinction:**
   - treat `uom` + its stance as one `operand` frame;
   - state a `/th/` join after stance words, list joins and `/w/` on an adjective as `operand` reach;
   - state hinge order as "a frame whose content is a pointed sentence orders at that content's place";
   - drop the redundant `stacked-acts` pair exception.

   **Recommendation:** all four. They restate current readings. High.
5. **Scope changes that touch a reading:**
   - (a) channel commutes with sake, as it already does with attitude and mirative;
   - (b) NOTIONAL takes the `ground` behavior over a hinge;
   - (c) FORMER gains a text-order second form beside the fixed `hual … helam`;
   - (d) align `inShortReply` with layer (sake and contrary dropped, hinge kept).

   **Recommendation:** (a) yes, medium: the page's own reason ("it backs the claim, is not part of it") predicts it. (b) no, because *if it rains, imagine* and *imagine: if it rains* differ, medium. (c) yes, medium: it adds a second way to say something and keeps the first. (d) investigate first, low.
6. **One binding model?** Teach every pointing word as key + selector + window + fallback, with three windows: the sentence, the topic stretch, and the conversation until goodbye. This exposes one unexplained difference: only role pointers reset at a topic change, and no D-id says why.
   **Recommendation:** the table, high. Then decide the pointer reset: either drop it so pointers match `-rth` and hook `-r`, or record why it exists. Medium for dropping it.
7. **`bl-` for every landmark**, so that plain `/b/` only ever means the recipient? This removes the recipient test, the `endsInLandmark` recursion, the "after a recipient `al` means *including*" exception and about 20 restatements. The cost is one letter per landmark.
   **Recommendation:** worth a design pass. Measure the affected examples with `find.mjs` first. Medium.
8. **Numbers.**
   - (a) teach the role × marker × value class × ending grid, with about 8 true exceptions;
   - (b) merge the two numeric-prefix pages;
   - (c) respell the negative label `#_` as `-_`;
   - (d) drop the conversation-set exponent, so every number reads from its own word.

   **Recommendation:** (a) and (b) high. (c) high: it is a respelling with no reading lost. (d) low: an honest-precision gain against a casual register.
9. **A vowel scale as a core principle?** Phonology would teach `a o e u` as widest to narrowest, and every new series would fit the scale or be marked as an exception. The pointer vowels (`e` latest, `a` other, `o` this sentence, `u` unsaid) don't fit it.
   **Recommendation:** teach it as a tendency with the pointer vowels as a named exception. Don't redesign the pointers. Medium.
10. **Bolder merges with real costs:**
    - (a) closed `/y/` words share one grammar, so polar words can double for emphasis (needs D-31 amended; `yaol yaol` is rejected today);
    - (b) the hinge template without the fault exception, freeing `thahul` for *only because*;
    - (c) one owner rule for every `/th/` mind word, removing the attitude `theguyom` escape;
    - (d) every landmark-relation root on the hook grid.

    **Recommendation:** (c) medium: it removes an escape and a workaround with no loss found. (a) low: start with doubling only, if at all. (b) and (d) low until someone checks their psychological payoff.

## Research

### Ranked findings

1. **One ending scale** (five units, independently): see question 3. It is the single largest source of repeated prose.
2. **Layer is the most predictive new dimension.** One value predicts the channel's three member cases, `carries`, `asks`, question behavior and the dependent rule for `blarl`.
3. **Stance frames share one template** (knowing, residue, intention): about 20 of 25 sets fit it. A tier ladder (act > remark > ground > claim, then text order) would replace 3 or 4 rows of the earlier-covers-later table. A **Time** trait (past, now, later, free) predicts the offset sign table.
4. **The joins core is already a grid.** Two letter traits, stacking vs role-filling and head side, predict about 13 of the 18 join-limits rules. SHARED folds into 2 rules and 3 exceptions.
5. **A hook's job is picked by its neighbors**, plus a few vowel exceptions. Restrictors already follow the pattern a "between-pair" trait would state.
6. **Numbers carry the most incidental bulk.** About a third of roughly 44k words carries the psychological content, and the two prefix pages are a quarter of the cluster.
7. **Six box kinds reduce to three box traits.** A new trait, "fills a role vs comments", sets which role letters a box allows. The island is the only box with justified exceptions.
8. **Complexity by family** (score adding size, irregular rows, unsettled items, D-ids and page words, each as a share of the largest family): knowing 4.19, joins 3.39, numbers 3.18, hooks 3.09, pronouns 2.21, relations 1.99, dependents 1.99, speech 1.80, sakes 1.73, numeric-prefixes 1.66. Repeated row shapes: 250 `overlay.<sense>.<letter>` rows across 13 families, 102 of them hand-written; 16 rules split into an allowed row plus a `reserved.X` complement; 47 pair exceptions (46 in knowing, hinge and residue) against 3 `wrap` and 4 `composesWith` entries; 42 of 58 predicate functions are code only because a row field is missing.

### Page errors found (fixes, not design)

Checked with the parser in this audit:

- [proper-names](../../grammar/intermediate/proper-names.md#multipart-names) teaches `golowon zalon`. The parser rejects it ("use gl-"), and `glolowon zalon` parses. The error is in both the prose and the agent summary.
- [dependents](../../grammar/beginner/dependents.md) (lines 31–37) repeats `bagayul` for the same guard. [pronouns](../../grammar/beginner/pronouns.md#resume-r) says a repeated `-l` means a second one, and the parser reads `bagayul` as a new mention and `bagayur` as the guard resumed. Dependents comes before Pronouns, so the fix must either introduce `-r` there or reword the example.
- `yaol yaol` is rejected. `zuwen thogel thagom vowurol.` parses in text order (DECISION, then plan).

Reported by units, not re-checked:

- [dated-channel](../../grammar/intermediate/dated-channel.md)'s offset sign table lacks DEDUCED, MAY and WANT.
- [contrary-to](../../grammar/intermediate/contrary-to.md#channel-zone) lists six channels after `uom` but omits DEDUCED, which parses.
- [very-and-slightly](../../grammar/beginner/very-and-slightly.md) says there are five fixed degree words, but omits `waburom`, which is used on label-reach.
- The word-edge lists on phonology, phonotactics and singability disagree.
- [list-structure](../../grammar/intermediate/list-structure.md) line 336 says clause joins "group by position instead", though the same left grouping applies.
- [join-limits](../../grammar/advanced/join-limits.md) says most phrase joins "need two or more items", but joins says any join closes a list of one or none.
- `?` has two definitions: *unsure* on tone-marks, and a question's rising voice on questions#question-tone.
- The Cue column in [polar-inventory](../../grammar/intermediate/polar-inventory.md#the-six-polar-words) uses join cues, not the family + target reading.
- Word-reach's carry table omits `addressees`, resume, role pointers and tags, and doesn't say that a sentence-start `xan` clears the topic.
- D-44 ("word order carries no meaning…") contradicts earlier-covers-later as written.
- [universality](../../grammar/advanced/mood-on-one-adjective.md)'s H1 doesn't match its file name.
- `cheat-sheets/consonants.md:174` gives `/w/` as *with*, against the role table at line 30. `cheat-sheets/vowels.md:32` files the pointer vowels under size. `cheat-sheets/vowels.md:188` hides the `u`-first inversion of the extra-noun stacks.
- D-197 conflicts with `ul barl` (*since*), the only hook that takes `barl`.

### Unit reports

The eleven full reports are in `grammar-simplification/`, next to this file: clause-words, reference, hooks-relations, joins, knowing-residue-intention, feelings-sakes-causation, speech-questions-spans, numbers, form-reuse, traits-scope and metrics (about 37k words in total). Each has a Simplification candidates table, a trait table, quick wins, bold ideas and a Not covered list; this section keeps only their conclusions. They describe the grammar as of 2026-12-07, so check a claim against the current page before acting on it. `scripts/lib/design-search/count-rows.ts` recomputes the metrics report's row counts (`npx --no-install tsx scripts/lib/design-search/count-rows.ts`).
