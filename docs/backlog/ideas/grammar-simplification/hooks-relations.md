# Audit: hooks, relations, restrictors

Scope: 18 pages (hooks, extra-noun-hooks, in-clause-hooks, ranges, abstract-landmarks, hook-compounds, hooked-joins, discourse-hooks, here-there, relations, of-relations, exactly-like, locative-relations, social-ties, as-of, same-role-words, restrictors, more-occasions), the tables in `src/grammar/{hooks,relations,restrictors}/`, and `src/parse/hook-jobs.ts`. Most of the reading came from the agent summaries. Prose was opened only for `design-decisions.md` (*Hooks and relations*, the D-table rows).

Complexity signal (rows / rejection rows / `except` / `predicate`): hooks 187 / 71 / 31 / 12; relations 151 / 64 / 0 / 5; restrictors 67 / 8 / 8 / 0. Restrictors are the most regular subsystem. Hooks carry almost all the exceptions.

## 0. How a hook's job is decided today

`hookJob` (`src/parse/hook-jobs.ts:159`) gives each hook one of 8 jobs, first match wins. A pre-pass adds a ninth case, `closesFromTo` (`ul b oel b`).

| # | Test (in code order) | Job | Taught at |
|---|---|---|---|
| 1 | `uom` + a `/th/` stance | zone | contrary-to |
| 2 | `om` + `/b/`, noun on the left / no noun | genitive / stray | social-ties#whose |
| 3 | stacked `oe ue ua uo ao` between two words of the same PoS, no `/b/` landmark | span (range) | ranges |
| 4 | `-r`, nothing on the right | resume (point back) | in-clause-hooks#point-back |
| 5 | next word `/b/`, previous is not a recipient `/b/` (or is a landmark) | extraNoun | hooks#extra-noun, extra-noun-hooks |
| 6 | sentence front, after a clause join or a linker, or after another opening hook | discourse (glue) | hooks#glue, discourse-hooks |
| 7 | otherwise | clause (same-role) | hooks, in-clause-hooks |

The rows look at three things: **what is on the right** (a `/b/`, nothing, a same-PoS word), **what is on the left** (sentence edge, recipient, landmark, noun) and **which vowels** the hook has (`om`, `uom`, the range set). The vowel tests (rows 1-3) are where the exceptions sit.

## 1. Simplification candidates

| # | Current state | Proposal | Learner gains | Cost / risk | Conf. |
|---|---|---|---|---|---|
| S1 | **Two landmark markings.** A hook takes a plain `/b/` landmark and is "never a `bl-` word" (hooks#extra-noun). Every relation word (`hewem`, `gobom`, `hedam`, `henam`, `gegunum`, `gamayam`), hooked join and time hinge takes `bl-`. `wewem` / `wewel` take plain `/b/` again (relations#likeness, exactly-like). So the hook test has to separate a landmark from a recipient: "`/b/` right after the hook, and no recipient `/b/` right before it; after a recipient the hook is same-role *including*" (taught on hooks, extra-noun-hooks, ranges and locative-relations; `endsInLandmark`, `genitiveHost`). "A plain `/b/` with no relation word before it = the recipient" is restated about 12 times on relations alone, and on 6 other pages. | Make **`bl-` the only landmark marking**: a hook takes `bl-` as a hooked join already does (`zexual blohahal`). Plain `/b/` then always means the recipient. | The recipient-vs-landmark test goes, and so does the "after a recipient, `al` is *including*" exception. The front-of-sentence test (glue vs extra noun) becomes "is `bl-` next?". `wewem` can join the general rule (see S2). One sentence, "`bl-` = landmark of the word before; plain `/b/` = recipient", replaces about 20 restatements. | One more letter on every landmark, in the most frequent construction. D-51 rejected positional hosting for role-lettered hosts, but a hook has no role letter, so this extends `bl-` rather than conflicting with D-51. I found no D-id that explains why hook landmarks are plain `/b/`; check `docs/meta/design-decisions.md` history before acting. | med |
| S2 | `wewem` / `wewel` (*about / exactly as … as*) is a `/w/` word whose model is a **plain `/b/`**. D-22 forbids `bl-` after `/w/`. It is the only relation whose partner is not `bl-`. | Let the likeness `/w/` host `bl-` (a named exception to D-22, as the hooked join already is). | One fewer exception to "a relation's partner is `bl-`". | Touches D-22. The plain `/b/` model may be there to keep the equative parallel with `zoem`. | med |
| S3 | **The hook's `-m` on extra-noun hooks** is "zone" (the general surroundings) for place and path hooks. Three cells break this: `om` = *used by* (B's), `aom` = *by* (the channel), `uom` = *contrary to*. `om` also gets its own job (row 2), with its own host rules: it needs a noun on its left, never a person on the left, and is not a sentence after a verb or at the sentence front. | Restate `-m` as **loose / indirect**, with zone as the place case: *near* is a loose *at*, *by* a loose *using*, *contrary to* a loose *against*. Then only `om` (*B's* as a loose *for B*?) is left over, and it can be taught as the one vowel-specific job. | 2 of the 3 irregular cells become regular, and one grade meaning covers the whole grid. | A wording change only, so the risk is low. `om` stays an exception: the `rejected/el-em-er-possession.md` decision keeps it. | med |
| S4 | **`-r` on a hook has five readings by position.** Glue `er` / `or` / `ar` / `ur` = back to an earlier stretch of talk. After the verb = point back to the landmark in play. In a range = one unnamed member (`oer`), but on `aol` = whose turn (`aor`). In a hooked join, `r` before `x` = point back, but forbidden on `oe` / `ua` / `uo` because "those hooks' `-r` is a range" (`hooks/joined.ts`). `uer` and `aor` are in both POINT_BACK_HOOKS and RANGE_MEMBER sets. | One trait: **`-r` = a member not spelled out here**, read like any `-r`. When there is a set (A … B), it is an indefinite member, as a join's `zar` is. When there is none, it is the definite resume of what is in play (as `zodozer`), and at the sentence front the thing in play is a stretch of talk. | The 5 readings become one rule with two cases, and Ageben already teaches that split on nouns (resume) and joins (`zar`). The hooked-join ban on `oe` / `ua` / `uo` then reads as "no set inside a word". | `aor` *whose turn* stays a special reading. | high (as a way of teaching it) |
| S5 | **Ending `-l` on the likeness root splits.** Same-role `ewel` = "like B, and B alone" (closed set), but relation `hewel` / `gewel` / `wewel` = *exactly* like. Same root, same ending, opposite axis. `herol` = *only while* follows the closed-set reading. | Either teach `-l` on relation words as "closed: B is the only one" (then *exactly like* needs another form), or treat `hewel` as an irregular cell and **merge exactly-like.md into relations#likeness** as one line. | One page fewer. The split is named once instead of hidden in two pages. | Changing `hewel` loses nothing psychologically, but it is a new form, so it needs a decision. | low (change) / high (merge) |
| S6 | **Time with a free hook.** D-197 (hooked joins): "on a free hook a time reading would depend on whether the landmark noun names a time". Yet free `ul` + a time noun = *since* (hooks#since-ul), and `ul barl` is "the only hook that takes `barl`". The rejection row says other hooks + `barl` "mostly have no guess". | Generalize: **any extra-noun hook may take `barl`**, with the clause after it as the landmark event. Most cells already have a time reading on the `/h/` hooked join (`e` at, `u` from, `oe` until, `a` within, `ue` throughout). Or move *since* into the time-hinge family (`habam` / `halam` / `harum` / `herom` + `blarl`). | The "only `ul` takes `barl`" exception goes, and time-by-hook has a single rule instead of two (the free `ul` and the `/h/` join). | Needs new readings, so it is a decision. The tension with the D-197 rationale should be resolved either way. | med |
| S7 | **Three letterless "between two same-role phrases" devices with separately taught A-finding.** For hooks, each hook applies to A, never to the B before it (in-clause-hooks#parallel-chains). For same-role words, A = the nearest phrase before the word with B's role letter. Range hooks follow a third rule (same PoS on both sides). All three use `-l` closed / `-m` open. | One trait, **between-pair**: no role letter; B keeps A's role letter; A = the nearest phrase with B's letter; `-l` / `-m` = B is the whole of it / maybe more. A same-role hook changes who fills the role, a same-role word keeps both members, and a range spans the members between A and B. | The pairing and ending rules are stated once, and the pages keep only the vowel or root meanings. | None in meaning. Check that the hook's A rule and the same-role word's A rule agree in parallel chains (`A am B ul C`). | high |
| S8 | **Fold restatement pages.** abstract-landmarks says the hook "keeps the meaning it has with a place, so no new word", and landmark `-m` is the ordinary abstract content-word grade. here-there is hook + person landmark + the ordinary joins (`el bar`, `el bual`). | Make abstract-landmarks a section of extra-noun-hooks, stated as "the landmark's own grade, as on any noun". Keep here-there (beginner value), but mark it as hook grid × join grid. | Fewer pages, and no apparent new rule. | None. | high |
| S9 | **Two "in play" registers with different carry.** The landmark in play for a point-back hook carries across sentences until a new landmark or a goodbye (in-clause-hooks#point-back), and so does `zerxual`. The `/h/` hooked join's `-r` uses a *separate* time-landmark register, and a place landmark does not count there. The as-of `henar` / `thenar` resumes only on a following `/x/` clause, after a clause with `henam` + `/b/`, and islands block it. | One **carry trait** for every hook or relation `-r` that resumes: the latest landmark of the same kind (place, time, snapshot), carried until a new one or a goodbye. Kind is the only parameter. | Three carry rules become one, and the as-of resume would work across sentences. | Letting a whose-now shift carry past the period could leave claims dated wrongly, which goes against the *rationality* purpose of as-of. Keep the as-of limit if that is its reason; no D-id found. | low |
| S10 | **Two systems for spatial prepositions.** *in, on, at, from, toward, through, out of, near* are hooks: letterless, the position picks the host, plain `/b/`. *between, across, around, past, along, opposite, beyond* are relation roots: `/h/` vs `/ɡ/` picks the host, `bl-`. The split comes from the hook inventory (rejection note: *throughout*, *next to* … "have no guessable cue"), not from meaning. | Keep both forms, but give them **one host rule**. Under S1 both take `bl-`, so the remaining difference is letterless + position (hooks) vs a lettered host (relations). Teach it once: "a relation with a role letter names its host by letter; a hook names it by position". | The learner learns one landmark idiom instead of two. | None if done as a teaching change. Hooks also fuse (compounds, prefixes, hooked joins) and relation roots do not, which stays a difference. | med |

## 2. Trait tagging

Grade key: L = `-l`, M = `-m`, R = `-r`, N = `-n`. "—" = none.

| Feature | Reach | Order | Boxes | Owner | Carry | Host / position | Landmark | Grade meaning |
|---|---|---|---|---|---|---|---|---|
| Same-role hook (`al ol el ul` / `-m`) | phrase (A … B) | fixed: each hook → A | stays in its clause | speaker | period | letterless, between same-role phrases | none (B is a member) | L whole, M maybe more, N name |
| Glue hook (`al … aem`, `er or ar ur`) | whole sentence → prior talk | text order (`er al …` = first covers rest) | sentence, later clause after a join or linker | speaker | links past the period (R: earlier stretch) | sentence front / after a join / after a linker | prior talk | L, M one of several, R earlier stretch, N — |
| Extra-noun hook (grid of 20) | clause, or the landmark/noun on its left | a hook right after a landmark nests on it | clause | speaker | period | letterless, before `/b/` | plain `/b/` | L exact, M zone (3 irregular), R see point-back |
| Point-back hook (`ar er ur or aer aor uer`) | clause | — | in a quote it looks only inside the quote | speaker | landmark register until a new one or a goodbye | after the verb, nothing on the right | the landmark in play | R |
| Range (`oel uel ual uol aol`) | phrase | the order said matters for `uel` and `aol` only | — | speaker | period | between same-PoS ends | none | L hard ends, M soft, N title, R a member (on `aol`, whose turn) |
| Hook compound (`owurolul`) | word (a verb) | — | — | — | — | five-letter cite + hook | the object `/d/` | the hook's own |
| Hook prefix (`guoxuvuvul`) | word | — | — | — | — | role + vowels + `x` + stem | the stem | `x` L, `mx` M |
| Hooked join (`zexual blohahal`) | phrase (the join's set) | — | — | speaker (`-m` = as far as I know) | R uses the landmark register | role letter, where a join goes | `bl-` | join's grade; hook takes `m` / `r` |
| `/h/` hooked join (`huxal blozulul`) | clause (bounds the restrictor) | — | — | speaker | R uses a separate time register | `/h/` | `bl-` time | as above |
| Relation word (`hewem`, `gobom`, `hedam` …) | `/h/` → clause, `/ɡ/` → noun | — | — | speaker | period | lettered | `bl-` | M default, L exact (likeness only) |
| `wewem` / `wewel` | the noun's adjective | — | — | — | — | `/w/` | **plain `/b/`** | M about, L exactly |
| Social tie / ownership (`gamayam`, `gegunum`) | noun | — | — | — | — | `/ɡ/` | `bl-` | M (abstract sense) |
| `om` (*B's*) | noun on the left | binds to the nearest noun | — | — | — | after a noun only | plain `/b/` | — |
| Same-role word (`abam alam erom ewem`) | phrase | A = the nearest phrase with B's letter | — | speaker | period | letterless root between same-role phrases | none | L whole, M maybe more |
| As-of pair (`henam` / `hunom` / `thenam`) | clause (`/h/`), noun (`/ɡ/`), adjective (`/w/`), stances (`/th/`) | — | islands block it | holder's now vs speaker's (`hunom` unclaimed) | R resumes on a following `/x/` clause only | lettered | `bl-` | M; `-r` resume |
| Restrictor (`hal hual har` …) | `/h/` → clause, `/w/` → the next adjective | closes the run of occasions before it (join-like) | — | speaker (M = as far as I know) | period | after the occasion list | occasions = the list | the join vowels and grades exactly |

**New dimensions to add:**
1. **Landmark marking**: none / plain `/b/` / `bl-`. This dimension alone separates the hook family from the relation family.
2. **Pairing side**: *between-pair* (A x B, same role), *landmark-pair* (x + its landmark), *edge* (sentence front). This is the axis `hookJob` decides.
3. **Register** (for R): the landmark, time-landmark, snapshot, topic or talk-stretch register, each with a carry rule.
4. **Fusable**: whether the feature fuses into a word (hooks: compound, prefix, hooked join; relations: never).

## 3. What traits predict, and what stays irreducible

**Stated once as traits, and then fully predicted:**
- The `-l` / `-m` closed vs open reading on same-role hooks, same-role words, glue hooks, restrictors, hooked joins and ranges (now taught on about 8 pages; in-clause-hooks alone mentions it 12 times).
- "B keeps A's role letter, and A is the nearest phrase with B's letter" for hooks, same-role words and ranges (S7).
- `-r` = a member not spelled out: indefinite in a set, definite when no set (S4). This covers the point-back hook, glue `er` / `ar` / `or`, range `oer` / `uor`, the hooked-join `r` and restrictor `har` / `hor`.
- `bl-` = the hosted landmark, plain `/b/` = the recipient (after S1). This removes about 20 restatements and the recipient test.
- Abstract landmarks (S8), here/there, and the *somewhere* family (the hook grid × the join grid × the content `-m`).
- Restrictors are already trait-driven ("restrictor vowels = join vowels"). This is the model to copy.
- Hook spelling in fusion: "`-l` unwritten before `x`; `m` / `r` before `x` keep their grade" (D-57). This is shared by prefixes and hooked joins.

**Irreducible (the vowel-specific facts a learner must still memorize):**
- The 20-cell extra-noun grid itself, and the 4 same-role vowel meanings.
- The range-vowel meanings, which differ from the extra-noun meanings of the same spellings (`uel` *through* vs *B left out*; `ual` *out of* vs *outside*). D: *Hooks and relations* accepts this cost.
- `om` as *B's*, with its own host rules. `uom` + a stance (the zone job).
- The `-r` *whose turn* reading on `aol`. Glue hooks have no `-n` reading. Only `al ol el ul` (+ M), `aol` / `ael` (+ M) and the four R forms open a sentence.
- `hewel` meaning *exactly* (S5), unless it is changed.
- `closesFromTo` (`ul b … oel b`) as one unit. Of the parser's vowel tests this is the only one with no page rule of its own; it is a corollary of "a hook after a landmark nests on it".
- `ul barl` being the only hook + `barl` (unless S6 is done).
- The hook compound order (the hook *after* the root) vs the prefix and hooked join (the hook *before* `x`). Three-letter roots never fuse (D-50).

## 4. Quick wins (low risk)

1. **One "between-pair" trait box** (S7) on hooks.md, linked from same-role-words, in-clause-hooks and ranges. Each page then keeps only its vowel or root table and drops its own restatement of the pairing and closed/open rules. This removes rules without changing meaning.
2. **Teach `-r` on hooks as one rule** (S4): "indefinite member when there is a set, resume when there is none". Name `aor` *whose turn* as the single exception. This turns five readings into one rule plus one exception.
3. **Fold abstract-landmarks into extra-noun-hooks and exactly-like into relations#likeness** (S8, S5 merge). Say plainly that `-l` on the likeness root is irregular (*exactly*, vs `ewel` *B alone*). This leaves 2 pages fewer and makes the one real irregularity visible.

## 5. Bold ideas

1. **`bl-` everywhere for landmarks** (S1 + S2 + S10). Every landmark, hosted model and snapshot is `bl-`, and plain `/b/` is only ever the recipient. `hookJob` collapses to two questions: *what is on the right* (`bl-` → landmark-pair; a same-role phrase → between-pair; nothing → `-r` resume) and *what is on the left* (sentence edge → glue; a landmark → nests on it; a noun → describes it). The recipient test, the `endsInLandmark` recursion and the "after a recipient `al` is *including*" exception all go. Cost: one letter per landmark, and a large doc and example respelling.
2. **One landmark-relation family.** Hooks are the short core (they fuse and are letterless); relation roots are the long tail (lettered). Both share the landmark marking, the grade meanings (`-l` exact, `-m` loose/zone, `-r` resume) and the abstract-landmark rule. *Between, across, around, past, along, opposite, beyond* then read as "hooks spelled with a root", taught on the same grid page. The of-relations (`gobom`, `gaham` …) and ties join it as the "of" half. With S3 (`-m` = loose/indirect), the grid has one grade rule and `om` as its only cell exception.
3. **One in-play register model** (S9). Every resume (`-r` noun, point-back hook, `zerxual`, the `/h/` hooked join's `r`, `henar`, the topic) reads "the latest X of its kind, carried until a new X or a goodbye". Each feature only names its kind. This removes the separate time-landmark track and the `/x/`-only limit on as-of resumes, unless those have a stated psychological reason (an as-of carried too far could misdate claims). Medium-low confidence.

## Not covered

- Practice sections and full prose of every page; only the summaries were read.
- `src/grammar/hooks/discourse.ts` reading programs, and the contrary-to page (`uom` + stance).
- More than a minimal check of the git history behind "a hook landmark is never `bl-`": no D-id was found for it.
