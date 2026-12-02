# Pairings probe (M1)

Measurement for open decision 3 of `checkable-section-rules.md`: how many pairings the parser accepts that no doc example shows.
Script: `tmp/scratch/pairings-probe.ts` (not committed), run from the M1 worktree.

## Result

- **Cells: 2059** accepted pairings no doc example shows, from a **full run** (every example, no sampling, scale factor 1).
- Doc examples already show 1520 cells under the same keying, so the accepted space is about 2.4 times what the pages show.
- By relation: host 93, left neighbor 962, right neighbor 1004.
- By source of the substituted word: overlay 1908, closed word 92, other 59 (overlay spellings the classifier attaches no overlay to: the `th` sake words and the `g` mention forms `gegol`, `gegon`).
- 118 of the cells come from a single accepted sentence; the rest repeat.
- Input: 125 stage pages, 4094 distinct sentence and phrase examples (all parse); 243493 substituted sentences parsed, 208664 accepted (85.7%).
- Run time: 53 s in all (6.1 s collecting examples, 0.9 s baseline, 45.9 s substitution, about 5,300 parses a second).

### Count by feature (52 features)

`overlay:list_verb/v` 100, `overlay:exchange/g` 77, `overlay:locative/g` 76, `overlay:proxy/g` 75, `overlay:of_relation/g` 74, `overlay:join_relation/g` 74, `overlay:likeness/g` 71, `overlay:stimulus/g` 71, `overlay:identity/g` 69, `overlay:clause_hinge/g` 68, `overlay:notional/th` 52, `overlay:phasal/th` 52, `overlay:cause/th` 51, `overlay:mirative/th` 46, `overlay:want/th` 45, `overlay:ability/h` 43, `overlay:decision/th` 42, `th:content` 41, `overlay:exchange/h` 40, `overlay:proxy/h` 40, `overlay:join_relation/h` 39, `overlay:locative/h` 39, `overlay:phasal/h` 37, `overlay:attempt/h` 37, `overlay:former_climate/h` 36, `overlay:of_relation/h` 36, `overlay:plan/th` 36, `closed:stance` 36, `overlay:residue/h` 35, `overlay:clause_hinge/th` 33, `overlay:may/th` 32, `overlay:ability/w` 32, `overlay:likeness/h` 30, `overlay:evidential/th` 30, `closed:polar` 30, `overlay:clause_hinge/h` 29, `overlay:residue/w` 29, `overlay:former_climate/w` 29, `overlay:notional/w` 29, `overlay:cause/w` 29, `overlay:phasal/w` 29, `overlay:evidential/w` 28, `overlay:may/w` 28, `overlay:clause_hinge/w` 26, `overlay:likeness/w` 17, `overlay:unpicked/w` 15, `g:content` 12, `closed:linker` 11, `closed:pronoun` 9, `w:content` 6, `closed:turn` 6, `overlay:pairing/w` 2.

### How the keying moves the count

| Keying | Shown by docs | New cells |
| --- | --- | --- |
| coarse: overlay or closed kind with no letter, other words by letter only | 751 | 894 |
| **pair (the count above)**: feature with letter, one cell per relation | 1520 | **2059** |
| tuple: feature, host, left and right neighbor in one cell | 1800 | 4019 |
| fine: pair keying plus each word's ending | 3144 | 6026 |

## The 50 most frequent cells

Each line: how many accepted substitutions gave the cell, the cell (substituted feature with relation and the other feature), and one accepted sentence.

1. 7570: `overlay:join_relation/g` with `host np`; e.g. `zazozon zalazun zol wenam b_#22,7 gan.`
2. 4012: `overlay:clause_hinge/g` with `left z:joinMarker`; e.g. `zazozon zalazun zal gohem.`
3. 3410: `overlay:join_relation/g` with `right v:content`; e.g. `zazozon dohahal genam bl_#22,7 vayebel. xalazun dohahal gan vayebel.`
4. 3262: `overlay:locative/g` with `right $`; e.g. `wenam b_#22,7 gedam`
5. 2796: `overlay:of_relation/g` with `right $`; e.g. `wenam b_#22,7 gobom`
6. 2642: `overlay:clause_hinge/th` with `right v:content`; e.g. `zalazun thenam bl_#22,7 thohem vudurul.`
7. 2610: `overlay:join_relation/h` with `left v:content`; e.g. `zazozon vowurol han.`
8. 2387: `overlay:locative/g` with `right v:content`; e.g. `zazozon dohahal genam bl_#22,7 vayebel. xalazun dohahal gedam vayebel.`
9. 2360: `overlay:join_relation/g` with `left z:joinMarker`; e.g. `zazozon zalazun zal gan.`
10. 2184: `overlay:evidential/w` with `host predicate`; e.g. `zazozon zalazun zol wenam b_#22,7 gamahum. xalazun wevum gamahum.`
11. 2130: `overlay:clause_hinge/h` with `right $`; e.g. `zazozon vowurol hezem.`
12. 2130: `overlay:join_relation/h` with `right $`; e.g. `zazozon vowurol han.`
13. 2120: `overlay:list_verb/v` with `left b:content`; e.g. `zaral haram henam bludurul van.`
14. 2046: `overlay:of_relation/g` with `right v:content`; e.g. `zazozon dohahal genam bl_#22,7 vayebel. xalazun dohahal gobom vayebel.`
15. 1917: `overlay:phasal/h` with `right $`; e.g. `zazozon vowurol havel.`
16. 1900: `overlay:list_verb/v` with `left g:number`; e.g. `zazozon dogozelx gragel oer grazal van.`
17. 1730: `overlay:list_verb/v` with `right -:hook`; e.g. `zazozon henam bl_#22,7 van al bohahal.`
18. 1652: `overlay:locative/g` with `left z:joinMarker`; e.g. `zazozon zalazun zal gedam.`
19. 1580: `overlay:join_relation/g` with `left d:content`; e.g. `zazozon dohahal gan bl_#22,7 vayebel.`
20. 1540: `overlay:join_relation/h` with `right v:content`; e.g. `zalazun haram henam bl_#22,7 vudurul. xazozon haram han vowurol.`
21. 1536: `overlay:phasal/w` with `left z:content`; e.g. `zazozon wavel guzemel vezuvel.`
22. 1503: `overlay:phasal/h` with `right b:content`; e.g. `zaral haram havel bludurul vuzuvem.`
23. 1491: `overlay:locative/h` with `right $`; e.g. `zazozon vowurol hedam.`
24. 1340: `overlay:list_verb/v` with `left g:content`; e.g. `zahelan dezahol wevum gugowul van.`
25. 1278: `overlay:of_relation/h` with `right $`; e.g. `zazozon vowurol hobom.`
26. 1248: `overlay:phasal/w` with `host predicate`; e.g. `zazozon zalazun zol wenam b_#22,7 gamahum. xalazun wavel gamahum.`
27. 1230: `overlay:list_verb/v` with `right overlay:clause_hinge/th`; e.g. `zalazun thomam van thunom blarl zazozon vezuyol.`
28. 1218: `overlay:locative/h` with `left z:content`; e.g. `zalazun hedam henam bl_#22,7 vudurul.`
29. 1106: `overlay:locative/g` with `left d:content`; e.g. `zazozon dohahal gedam bl_#22,7 vayebel.`
30. 1078: `overlay:locative/h` with `right v:content`; e.g. `zalazun haram henam bl_#22,7 vudurul. xazozon haram hedam vowurol.`
31. 1044: `overlay:of_relation/h` with `left z:content`; e.g. `zalazun hobom henam bl_#22,7 vudurul.`
32. 1040: `overlay:join_relation/g` with `left b:content`; e.g. `zalazun growamol bleyel gan blazozon vowurol.`
33. 963: `th:content` with `right b:content`; e.g. `zalazun thunam blahelan zol guzemel.`
34. 945: `overlay:evidential/w` with `right overlay:stimulus/g`; e.g. `zonal wevum goyom blalazun.`
35. 935: `overlay:clause_hinge/g` with `left w:x`; e.g. `wruwuxubemum gohem`
36. 924: `overlay:of_relation/h` with `right v:content`; e.g. `zalazun haram henam bl_#22,7 vudurul. xazozon haram hobom vowurol.`
37. 901: `overlay:clause_hinge/g` with `left g:content`; e.g. `zual geyel gohem thewum blarl zeyer veduyol.`
38. 901: `overlay:clause_hinge/g` with `left w:content`; e.g. `zodozel welazem gohem vowurol.`
39. 890: `overlay:list_verb/v` with `right b:content`; e.g. `zazozon van balazun darl zalazun vehohel.`
40. 840: `overlay:list_verb/v` with `right h:content`; e.g. `zodozel van hadurom.`
41. 800: `overlay:list_verb/v` with `left z:joinMarker`; e.g. `zual van el bohahal.`
42. 783: `overlay:attempt/h` with `left v:content`; e.g. `zazozon vowurol howal.`
43. 761: `overlay:exchange/g` with `host np`; e.g. `zazozon zalazun zol wenam b_#22,7 geham.`
44. 751: `closed:polar` with `right z:joinMarker`; e.g. `yem zar vowurol. zazozon.`
45. 728: `overlay:locative/g` with `left b:content`; e.g. `zalazun growamol bleyel gedam blazozon vowurol.`
46. 720: `overlay:list_verb/v` with `left d:x`; e.g. `zazozon dragemxezuyol van.`
47. 710: `overlay:join_relation/h` with `left h:content`; e.g. `hadurol han`
48. 708: `overlay:clause_hinge/h` with `left h:content`; e.g. `hadurol hezem`
49. 690: `overlay:ability/h` with `host h`; e.g. `zalazun hodam henam bl_#22,7 vudurul.`
50. 690: `overlay:list_verb/v` with `right v:joinMarker`; e.g. `zazozon vehohel xan zazozor van vul.`

## Method (for E2)

Examples are `collectExamples` over every `.md` page under `docs/grammar/beginner`, `intermediate` and `advanced` (so `claritish/`, `cheat-sheets/`, `say-*.md` and `english.md` are out), sentence and phrase spans only (a single-word span has no neighbors), deduplicated by text. Each is parsed with `parseWithTables` on `loadDefaultTables()` (enforcement always runs; a throw is a rejection), and `flattenWords` (`src/find/query.ts`) gives its words with their clause unit and chunk position. The substitutes are the 44 `loadClosedWords()` forms and every `tables.overlays` row spelled `pos + senseForm` (the 8 rows whose `pos` is `cite`, not a letter, are left out), grouped by the letter `parseWord` gives them (closed words with no letter form their own group). At each word whose chunk is exactly its raw form, every substitute of the same letter replaces it; the result is parsed, and an accepted one counts when the word at that position is the substitute. A word's **feature** is `closed:<kind>` when its raw form is a closed word, else `overlay:<kind>/<pos>` when the classifier attached an overlay, else `<pos>:<family.kind>` (`th:content`, `z:joinMarker`, `-` for no letter). Its **host** is the `unit` `flattenWords` gives (`np`, `vp`, `h`, `predicate`, `hook`, `gCoord`, `-`). Its **neighbors** are the words at the next lower and higher chunk position (`^` and `$` at the edges). A pairing is one of three cells, `F | host H`, `F | left L`, `F | right R`; a cell is dropped when the same keying over the unmodified examples (every word, not only substitutes) already yields it. Choices that **shrink** the count: one cell per relation rather than a tuple (a tuple doubles it), no ending in the feature (adding it triples it), dropping the letter from overlay features and the family from plain words (halves it), and counting only cells whose subject is the substitute. Choices that **inflate** it: the feature carries the letter, so one overlay kind on `g`, `h`, `w` and `th` counts up to four times; overlays with one or two rows (`exchange`, `proxy`, `stimulus`, `identity`) get as many cells as `clause_hinge` because the cell counts kinds, not forms; sentence-edge markers `^` and `$` count as neighbors; and sake forms, the mention forms and any other overlay spelling the classifier does not attach fall to `th:content`, `g:content` or `w:content`, so a sake swap reads as a plain-word cell. The parser accepted 86% of same-letter swaps, so most cells reflect what enforcement does not check, not what a page would license.
