# Ageben grammar audit: numbers cluster

Scope: numbers, number-markers, number-roles, stacked-markers, digitless-exponents, special-values, measures-and-percent, digit-strings, initials, open-ranges, generations, numeric-derivation, more-numeric-prefixes; `src/grammar/numbers/*`, `src/grammar/numeric-prefixes.ts`. Sources: agent summaries for every page, plus prose for number-roles#number-as-discourse-marker-by-marker / #number-as-degree, special-values#special-values (verb/adverb, interjection, discourse), #zero-exponent, digitless-exponents#exponent-the-conversation-sets, measures-and-percent#fractions, stacked-markers#stacked-markers, numeric-derivation#scalar-digit-morphs-n-n, unassigned-reserved.md (numbers sections), design-decisions.md.

## 0. Proportion

| Block | Words (approx.) | Share | Mainly |
|---|---|---|---|
| numbers, number-markers (endings, markers) | 7.6k | 17% | core + psych (exact vs about, `gral` vs `gram`) |
| number-roles | 4.1k | 9% | per-role tables |
| special-values (∞, landmarks, zero×exp, hyperbole, stance) | 6.5k | 15% | psych (hyperbole as stance, *barely/almost*, certain vs 100%) wrapped in a per-role table per value |
| digitless-exponents, stacked-markers | 7.0k | 16% | notation (exponents, bands, separators, ambient exponent, ±, from-end) |
| digit-strings, initials, letter codes | 3.5k + ~1.5k | 11% | notation (codes, time, dates) |
| measures-and-percent, open-ranges | 5.2k | 12% | mixed (units, percent, fractions, rays, *some value in 3–5*) |
| generations | 2.5k | 6% | kin/outline levels |
| numeric-derivation, more-numeric-prefixes | 10.9k | 25% of the 44k | prefix twins of the free system |

Grammar tables: 101 rows (66 allowed, 25 open, 10 closed). `numeric-prefixes.ts` alone has 54 ids, 13 reserved; 7 of its open reservations are worded *kind twin of free X* and 4 more *no job*. The psychological payload (honest precision via `-l`/`-m`, bands instead of fake exact counts, hyperbole kept apart from real powers of ten, `th+N` vs `thrawal` *certain*, ±N, corroborating vs independent points, *barely* vs *almost*) sits in perhaps a third of the words. The rest is notation and **per-role restatement** of a combination rule that is mostly regular.

## 1. Simplification candidates

| # | Current state | Proposal | Learner gains | Cost / risk | Conf. |
|---|---|---|---|---|---|
| S1 | **Per-role tables restate one composition.** number-roles has one section per role letter (`/v/` `/h/` `/y/` `/x/` `/w/` `/th/`), each with a 4-marker table; special-values repeats the role split for each value class (#special-referential, #special-number-as-verb-and-adverb, #…-interjection, #…-discourse, then again under #zero-exponent with 4 sub-sections, then #hyperbole, #number-as-stance). Most cells are predictable: `vrawal` = *add* ∞ = increase without bound; `hrawal` = ∞ times; `hrowal` = last-place time; `yrowal` = last-place cheer; `gramowal` / `vramowal` / `yramowal`. | State one rule: **reading = role frame (what the role measures) ∘ marker kind (+ add, − undo, # place, _ label) ∘ value (digits, landmark, zero×exp, hyperbole) ∘ ending grade.** Give one role × marker grid on number-roles and one value-class table on special-values; keep only the cells that do not compose (list in §2). | Roughly 40 table rows on special-values become examples rather than rules; the learner holds 6 role frames + 4 markers + 3 value classes instead of ~60 cells. | None in meaning; pages must still list the true exceptions. | high |
| S2 | **Stacked-marker spelling is irregular in one cell.** `+-` → `rua`, `#-` → `ruo`, `_#` → `roe` each spell their symbols' vowels; `#_` → `rue` (negative label) does not: its vowels are minus + label, i.e. `-_`. The page needs a separate memory aid (*read the second vowel as the marker you know*) because of it; `#_` (rue) vs `_#` (roe) is a near-mirror pair with unrelated meanings. No D-id. | Write the negative label `-_` (spoken `rue` unchanged). Rule becomes: *a stack writes the symbols of its two vowels, `u` (`-`) first*. | One exception and one memory aid gone; `#_`/`_#` confusion gone. | Shorthand only; check that `g-_1` does not collide with a mark slot (`-` is a marker symbol, not a mark, so it should not). | high |
| S3 | **First place has its own word on two roles, taught twice.** `w#N` starts at 2 (first = plain superlative, number-roles#number-as-degree); `th#N` starts at 2 (first-hand = channel word, D-38/D-41). Separately, `#e-` onset vs `#1` counted first is taught on special-values for `/ɡ/`, `/h/`, `/x/`. | One trait line: *where a role has a dedicated word for first place, a rank number on that role counts from 2*. | Two exceptions become one predicted gap. | None. D-38/D-41 keep their reasons. | high |
| S4 | **Engineering null `±0e-1`.** The only digitful exponent that changes a zero's meaning (*wiped at scale 10⁻¹*); every other `±0eN` is reserved (`numeric.reserved.wipeAtScale`, unassigned-reserved *Other ±0eN*), `…0e0` reserved, prefix twin `+0e-1xROOT` taught separately. No D-id. | Either (a) read every `0eK` literally as *zero to the 10^K place* (honest-precision *zero, measured to tenths*), which needs no special rule and frees the reservations; or (b) drop the engineering null and leave `0e-1` reserved. | One special reading and 2 reservation rows go (a), or 2 forms go (b). | (a) changes the reading of 2 forms + 2 prefix forms; (b) loses *wiped at deci-scale*, a weak-payoff distinction. Recommend (a): it carries the honest-precision purpose. | med |
| S5 | **Fraction `g-N` depends on the host.** Right after a plain noun `g-N` = 1/N; after a unit it is a negative amount (`bozerom grudol` = −2 m); after a count it is always a fraction (measures-and-percent#fractions). Meanwhile `ru` means negative amount on `/z/` `/d/` `/b/`. | Option A: `ru` after any noun divides; a negative measure becomes `g+N` on a negative-quantity phrasing, or a unit count is required before a negative too. Option B (lighter): keep both readings but state the rule as one principle: *`ru` right after a noun divides unless the noun is a unit, which can take a negative amount*. | A: one context exception gone. B: same rules, one stated reason. | A loses the one-word negative measure. Recommend B now, A only if negatives on units are rare in the corpus (`find.mjs`). | low |
| S6 | **Comma has three readings, keyed by marker.** Count: thousands groups of exactly three (D-91); code: fields as written; rank: place within the place before, innermost first (`g#2,3`, dates day,month,year). | Keep (each has a reason; D-91 covers counts), but state it once as a marker trait (*comma = the marker's way of nesting: amount → thousands, label → fields, rank → inner place first*) on one page; digit-strings, digitless-exponents and more-numeric-prefixes then point to it. | Three local rules become one table row per marker. | None. | high |
| S7 | **Two kinds of rank nesting.** Comma = absolute path (`g#2,3` seat 2 in row 3); digitful exponent on a rank = level relative to a focus (`g#3e2`, generations; `x#3e2` outline depth on special-values#special-number-as-discourse). Outline depth is taught on special-values, generations and unassigned-reserved. | Teach outline depth only on generations (it is the same rule with `/x/`), and add a single contrast line *comma = absolute address, exponent = steps from the focus*. | Removes a duplicate teaching site; the two-way contrast becomes a rule, not a surprise. | None. | high |
| S8 | **Ambient exponent** (digitless-exponents#exponent-the-conversation-sets): a casual stretch *may set* an order of magnitude that bare numbers then take until a topic change or `Ne0`. How it is set is not stated; it is the only number feature that carries past the period on context alone, so a tool cannot read `gragel` from the words (against the spirit of D-20 for topics). | Either formalize the setter (an explicit word that sets the ambient, ending at the topic reset like D-20's topic) or drop the feature and keep `e3` written. Dropping also frees `Ne0` (scale-assert) and its prefix twin `numeric.reserved.scaleAssert`. | Drop: one carry rule, one cancel form, one reservation gone. Formalize: carry becomes a named-event trait like topic. | Drop loses casual brevity (a second way, not a psych distinction). Honest precision argues against a silent ×1000. Recommend drop, med. | med |
| S9 | **Per-digit connotations of `+N` prefixes** (numeric-derivation#scalar-digit-morphs-n-n): `+4` frame, `+5` hand / agency-set, `+6` honeycomb / pack, `+7` week-cycle / complete series, `+9` near-full, with privatives such as `zruzaxagom` *a plan without practical grasp*, `zruvoxuhunam` *an unpacked team*. These go past *N-part*. | Make the rule *`+N` = has N parts; `-N` = lacks that N-part structure*; move the connotations to the lexicon as idioms (or to the Cue column only as mnemonics). | Ten per-digit senses leave the grammar. | Loses nothing psychological; dictionary entries keep the idioms. | med |
| S10 | **Prefix system re-teaches the free system.** Two pages (10.9k words) mirror free forms: limits (`+e` essence ↔ +∞, `#e` final form ↔ last place, `-e-` quasi ↔ just short), zero×exp, hyperbole, rank, label, from-end, percent, bands, exponents, decimals; 7 reservations are *kind twin of free X*. | One rule on numeric-derivation: *any free body may precede `x`; it reads as the kind the root is when that value applies to its structure; `-` is privative*. Keep tables only for limit bodies (essence, grain, void, quasi) whose sense needs teaching. Merge more-numeric-prefixes into it (longer counts, exponent counts, decimals, bands, percent, from-end, negative label all follow from the rule). | One page, one rule; most *kind twin* reservations become predicted gaps or readings. | The privative (`-N`) and essence/void senses are not literal and stay listed. | med |
| S11 | **`-m` on `hrawul`/`hruwul` = felt effort** (special-values verb/adverb), while `-m` elsewhere = approximate. | Read `hrawum`/`hruwum` as *about barely / about almost* like every other `-m`, and say felt effort with an effort word; or keep and list as an irreducible exception. | One ending exception gone. | Loses a compact *managed, just* / *tried hard and didn't quite*: an empowerment distinction (effort credited, not only outcome). Recommend keep, but list it in the exception table. | low |

Checked and kept (reasons hold): `we`/`wo` (D-52), letters only on `_` (D-62), code takes no exponent (D-61), thousands groups (D-91), different-kind range ends (D-63), number-first prefix shape (D-58), `x`/`mx` seam (D-57), `th#1` (D-38).

## 2. Trait tagging

New dimensions proposed: **Frame** (what the role letter makes the number measure), **Value class** (digits / landmark / zero×exp / hyperbole / band / blank), **Grade** (meaning of `l/m/n/r`).

| Feature | Reach | Order | Box | Owner | Carry | Host | Grade `l/m/n/r` |
|---|---|---|---|---|---|---|---|
| Count / rank / label on `/ɡ/` | its noun phrase | fixed: after the noun | stays in its phrase | speaker | period | `/ɡ/` | exact / about / named / resume (blank if no digit) |
| Number on `/z/` `/d/` `/b/` | the argument | clause order | any box | speaker | period | role letters | same |
| On `/v/` | clause (the act) | verb slot | any clause | speaker | period | `/v/` | same; no `-n` taught |
| On `/h/` (times, ÷, Nth time, clock/date) | clause | adverb order | any clause | speaker | period | `/h/` | same |
| On `/w/` (`w#N`) | next word | fixed: right before adj/adv | in phrase | speaker | period | `/w/` | same |
| On `/th/` (likelihood, source, hands) | whole claim | stance order | follows stance | speaker (holder via seam, per stance pages) | period | `/th/` | same; `-n` named level |
| On `/y/` (cheers) | the turn | fixed: sentence start with `/y/` words | top level | speaker | turn | `/y/` | same |
| On `/x/` (list point) | the sentence (point) | fixed: sentence start | top level only (D-20 family) | speaker | point; outline focus carries | `/x/` | new item / around / titled / *as in (N)* |
| Hosted offset `bl+` (`blruwul` *just*) | the channel word | right after channel | in phrase | channel holder | period | `bl-` | same |
| `-r` with digits (resume) | refers back past the period | — | crosses boxes | speaker | until re-stated | any | — |
| Digitless `-r` (blank) | as `zar` | fill-ask fronting | as blanks | the one asked | period | any | — |
| Range `oel`/`uel` (+ `-n` band, `-r` some value) | two ends | ends in text order | as joins | speaker | period | numbers / names | as hooks |
| Exponent (digits) on amount | the word | in-word | — | — | period | `ra`/`ru` | — |
| Exponent (digits) on rank = generation / outline level | the word, relative to a focus | in-word | — | — | focus carries | `ro`/`ruo` | — |
| Ambient exponent | every bare number | — | crosses sentences | conversation | **past the period, until topic reset / `Ne0`** | — | — |
| Special value, zero×exp, hyperbole | the word | in-word | — | speaker | period | `ra` `ru` `ro` (not `ruo`, not `_`) | `-m` = finite / soft (felt effort on `hrawum`/`hruwum`) |
| Percent `yo`/`yu`, decimal `ye` | the word | in-word | — | — | — | `ra`/`ru` (`ye` also `_`) | same |
| Comma (`the`) | the word | marker-keyed (S6) | — | — | — | all | — |
| Numeric prefix body | the word's kind | body before `x` | — | — | — | any role letter | seam `x`/`mx`; final ending = root sense |
| Letter code / initials | the word | in-word | — | — | — | `_` only | initials take `@` (`-n`) |

**Fully predicted by traits (state once):**
- Every role's 4-marker table except the cells listed below (S1): marker kind × role frame.
- Every special value / zero×exp / hyperbole cell on `/v/` `/h/` `/y/` `/g z d b/` (`vrawal`, `hrawal`, `hrowal`, `hrowul`, `yrawal`, `yrowal`, `vramowal`, `yramowal`, `hrabawal`, `hrobawal`): landmark or value class placed in the role frame.
- Ending grades on numbers: the general `l/m/n/r` grades (exact / about / name / resume-or-blank), including digitless `-r` = blank, as on joins and pronouns.
- `wa` = far end / bigger / deeper, `wu` = near end / smaller / up a level, across scalar exponents, landmarks, hyperbole and generations.
- Mantissa class rule (none / `0` / nonzero before a digitless exponent) holds on every role and before `x`.
- *Rank counts from 2 where first has its own word* (S3); *comma by marker* (S6).
- From-end `#-` takes no landmark (reservations `fromEndSpecial`, `discourseFromEnd`, `rankFromEndSpecial`): one trait line, *`#-` has no landmarks of its own*.

**Irreducible exceptions (list in one table):**
1. `/x/` `+`/`-` = corroborating / independent point (not add / undo). Carries bias awareness (double-counted evidence); keep.
2. `/h/` `-N` = ÷N / every Nth; `/h/` `wu` landmarks measured against *one full time* (`hrawul` *barely*, `hruwul` *almost*); `-m` = felt effort there.
3. `/w/` and `/th/` accept `wrawul`/`wruwul`, `thruwul` while their digitful `ra`/`ru` are reserved (`degreeCount`, `stanceMinus`).
4. `th+N` digits are already a percent; `th_` = source; `th#N` = hands.
5. `ru` + mantissa `0` = residue that won't wipe (not negative zero).
6. `g-N` fraction after a plain noun vs negative after a unit (S5).
7. Prefix privative `-N`, limit bodies (essence, grain, void, quasi), `#0e` disqualified.
8. Rank exponent = generation (kin rules: close kin only, birth order by mantissa).

## 3. Quick wins

1. **Respell the negative label `-_`** (S2): every stack then writes its own vowels; drop the memory aid. High.
2. **One role × marker grid + one value-class table** (S1), with the exception list of §2 under it; special-values per-role sub-sections become example blocks. High.
3. **State the three cross-page trait lines once** (S3 rank-from-2, S6 comma by marker, S7 outline depth only on generations) and link to them. High.

## 4. Bold ideas

1. **A number word is four orthogonal slots, taught as traits.** Role frame (6 frames) × marker kind (4 + stacks) × value class (digits, band, landmark, zero×exp, hyperbole, blank) × grade (`l/m/n/r`). Pages then teach each slot once and list ~8 exceptions; number-roles and the role halves of special-values shrink to a grid and examples. Expected cut: a quarter to a third of the cluster's prose with no form lost.
2. **One numeric-prefix rule, one page** (S10 + S9): any free body before `x` names the kind at that value; `-` privative; limits taught as a small table; per-digit connotations to the lexicon; *kind twin* reservations read off the rule. Merges more-numeric-prefixes into numeric-derivation.
3. **Make magnitude explicit: drop ambient exponent, read `0eK` literally** (S8 + S4). Every number reads from its own word, which is the honest-precision purpose; `Ne0`, engineering null/residue and 4 reservations disappear, and `g+0e-1` becomes *zero, measured to the tenths*.

## Not covered

Cheat-sheet `cheat-sheets/numbers.md` (not in scope); prose of generations#kin, open-ranges, initials, letter codes, measures stock units, and numeric-derivation limit/quasi sections were judged from summaries only. No corpus counts were run (S5 option A should be checked with `find.mjs`).
