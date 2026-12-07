# Ageben grammar audit: feelings, sakes, causation, comparatives

Scope: 16 pages read through their agent summaries (prose not opened). Grammar tables were checked for row, `except` and open-rejection counts. Forms cited below appear in those summaries.

Cheap complexity signal (grammar tables): `sakes/core.ts` 19 rows, 2 open rejections; `causation/because.ts` 14 rows, 2 `except` mentions, 1 open (`hingeStack`: only `thebem thahum` and `thezem thohem` may stack); `sakes/bars.ts` 7 rows, 2 open (`barKind`, `barCount`); `comparatives/arity.ts` 1 open (`w#N` needs one name). Most exceptions sit in **hinges** and **bars**.

## 1. Simplification candidates

### S1. One meaning for the `l/m/r` grade (state it once; the per-family tables become glosses). Confidence: high

**Current state.** The grade gets a separate table on almost every page, and several pages tell the learner to look the meaning up by the vowel before the ending (`for-a-sake.md#which-ending-table`):

| Host | `-l` | `-m` | `-r` |
|---|---|---|---|
| met `tha`, motive `tho` | lasting | for a while (default) | immediate |
| unmet `thu` | irreversible | modifiable (default) | passing |
| prescription `the` | invited | unasked | tryout |
| feeling word, last ending | SETTLED | LINGERING (default) | FLEETING |
| *because* `thah-` | fault | plain cause (default) | one share |
| other hinges | closed: B is the only one | open (default) | (whole-stem resume) |
| say word | rule / binding | a person said / revocable | custom / assumed |
| channel bar | strong evidence | default | few cases |
| tie `zoel`/`zoem`, `gral`/`gram`, `zol`/`zom` | exact / counted / fact | about / impression / none come to mind | — |

In every row, `-l` is the firmest, most fixed or most binding reading; `-m` is the middle and is **always** the "unsure → use this" choice; `-r` is the loosest, passing or unsaid reading. D-36 (no `-n` on sake words) and the D note at `design-decisions.md` line 274 already treat `-r` as "the family's own grade where it defines one".

**Proposal.** Teach one principle once: *`l` = fixed / binding, `m` = middle and the default when unsure, `r` = passing / loose / unsaid.* Then show each family's row as an instance of it. Merge `tha`/`tho` and `thu` into one scale, *how long the effect lasts*, with the unmet `-m` glossed "may still soften". The table then has two rows (duration, and warrant for `the`), not three.

**Gain.** About 8 tables become one rule plus vocabulary, and the six "when unsure → `-m`" sentences become one rule.

**Cost.** None to the language. Keep the gloss "can be changed" on unmet `-m`: work on it vs make room for it is the empowerment payoff (`feelings.md#what-the-form-suggests`).

### S2. Hinges: one template, and fault moved off the ending. Confidence: medium

**Current state.** `if` `thohem`, `only if` `thebem`, `iff` `thewum`, `because` `thahum`, `although` `thezem`, `so that` `thovam` and `while` `herom` share one shape. The hinge goes on `/th/` after a verb or on `/ɡ/` after a noun, then takes `bl-` (a condition) or `blarl` plus the next sentence, `-m` open and `-l` closed (`because-and-iff.md#closed-hinges`). Exceptions to that template:

1. `thahul` means **fault**, not *only because*. So *only because* needs the two-hinge stack `thebem thahum`, and that stack is one of the only two stacks `hingeStack` allows (open rejection).
2. The page lists the hinges with no closed form (*until, by, before, after, so, although, whereas, as of*).
3. A `bl-` person after a hinge is barred ("the act, not the person"), yet `thewom blazozon` (*make*, `cause.md#make-someone-do-it`) takes a person.

**Proposal (a).** Let `thahul` = *only because* (closed, as on every other hinge) and say fault another way. One option is a stance on the reason: the existing `uom` + say word (*contrary to a rule*), plus the could-have-done-otherwise part. This needs a design decision; no D-id covers fault-on-ending (grep found none).

**Proposal (b), weaker.** Keep fault, but teach it as the S1 grade (`-l` = the firmest claim about the reason). Then it is not "the hinge's own set" (`fault.md#fault`).

**Gain.** One exception and one licensed stack go; `hingeStack` shrinks to `thezem thohem`. **Cost.** (a) moves the fault test (broke a rule AND could have done otherwise, a guard against hindsight and attribution bias) into a longer form. Fault must stay at least as easy to *not* claim as `thahum` is now.

**(c) *Make*.** `thewom` + `bl-` person is the one place a cause slot holds a person. `fault.md` insists that "fault belongs to the act". Proposal: keep `thewom blazozon` but state it as CAUSE's own trait (*agentive `/b/`*), or teach *make* only through `thewom thahum blarl` + what the causer did. That form already exists (`cause.md`). Medium-low confidence. The psychological pull runs both ways: naming the person is honest about agency, but the act-not-person principle is the bias guard.

### S3. Bars are one mechanism already; teach them once. Confidence: high

**Current state.** `stance-bars.md#which-expectation-is-the-bar` already states the general rule: any stance that sets a value, placed in the second name's slot before `zol`/`zuol`/`zoel`. It keeps its own endings and owner, and after the fence it is a clause stance again. The same mechanism is then taught again, in slightly different words, in:

- `bars.md#bars` (PLAN, WANT, ABIL)
- `bars.md#channels-as-comparison-bars`
- `bars.md#enough-and-too-sake-bars`
- `vague-amounts.md` (*many*, *few*, *often*, *late* = `thubom` or `thudatham` bars)
- `stance-bars.md` (requirement, permission, consent, attitude, FORMER, NOTIONAL)

That is five pages, each re-teaching three things: the slot, *after the fence = a clause stance*, and *one item, one bar*.

**Proposal.** One beginner rule: **a value-setting stance in the comparee slot is the bar**. Give it the trait *sets a value: yes/no*. The non-bar list in `barKind` then falls out of the trait: hinges, MAY, MIRATIVE, DECISION, ATTEMPT, RESIDUE, CAUSE, a ban, *their call*. The other pages become vocabulary tables (which stance gives *than usual*, *enough*, *as possible*, *than allowed*).

**Gain.** Three restatements go, and the 9-item exclusion list stops being memorised. **Cost.** None found. D (*No named -n bars*, `design-decisions.md` §Comparison bars) supports this direction.

### S4. Who sets a bar: inherited from the stance, not taught per bar. Confidence: medium-high

**Current state.** There are four owner mechanisms, taught per bar (`stance-bars.md#who-sets-the-bar`, `bars.md`):

- Channel bar: a fused holder word (`thabemalazun`).
- PLAN/WANT: a holder word *right before* the bar (`theyomalazun thagom`).
- REPORTED, say word, PATTERN and sake: a `bl-` word after the bar.
- WANT: no `/b/`.

The `barCount` note then needs a special clause: a holder word before PLAN/WANT is not a second bar, and before any other bar it is.

**Observation.** Each choice is exactly how that stance takes an owner on a clause: someone else's plan or want goes through a holder seam (D-46 and §Whose plan or decision), REPORTED's source is `bl-`, a say word's person is `bl-`, and a sake's stake is `bl-`. So it is predicted by one trait, **owner route = seam | `bl-`**, plus the rule "a bar keeps its stance's owner route".

**Proposal.** State that rule once and drop the per-bar teaching. **Gain.** The `barCount` exception becomes a consequence of the trait. **Cost.** None.

### S5. The `bl-` slot of a feeling word switches meaning by urge. Confidence: medium (already argued in D)

**Current state.** After `a`, `ae` and `ue`, `bl-` = whose stake. After the other 7 urges, `bl-` = the landmark and the stake is forced to be yours (`feelings.md#whose-stake`). Someone else's stake with a landmark urge takes two sentences. §Feeling words in `design-decisions.md` rejects two `bl-` words.

**Proposal.** Keep it, but name the trait *urge directed: yes/no* in the urge table. The `bl-` reading then follows from that one bit and is not a contrast taught on three pages (`how-you-feel.md#who-the-urge-points-at`, `#a-feeling-about-a-thing`, `feelings.md#whose-stake`).

**Bolder option.** Make the urge's landmark a hook-style `/b/` and the stake a seam-style holder. That would let both co-occur, which the D rejects; low confidence.

### S6. Sake word on `/ɡ/` implies "yours"; anything else needs `/w/` + `goyom`. Confidence: low-medium

**Current state.** A `/ɡ/` sake word does two jobs, praise and possession (`sakes.md#personal-possession`). A noun that is not yours needs a different letter plus `goyom`. Whose *stake* is a separate `bl-` that "does not change who owns the noun" (`for-a-sake.md#whose-stake`). The learner holds three axes (own, stake, stimulus) and two slot shapes.

**Proposal.** A `/ɡ/` sake word = the noun serves the sake, with no ownership claim; ownership stays with `gegunum` as for any noun. `goyom` stays as the optional "I only react to it" marker.

**Gain.** One letter rule for nouns, and one fewer exception (*never `/ɡ/` for a thing that is not yours*). **Cost.** It loses the default that a property-style evaluation is licensed only for your own belongings. That guards against D-27-style hidden-evaluator claims about others' things: calling someone else's gift *relatedness-serving* as a property, not as your reaction. Grep found no D-id for the ownership rule itself; it needs one before any change.

### S7. Speaker attitude vs feeling word: two owner rules for the same "feeling on the clause". Confidence: low-medium

**Current state.** A feeling or sake word on the clause is **holder**-owned under a seam (`word-reach.md#whose-it-is`; `thawethom theyomazozon` = Azozon's motive). An attitude (`theguyom`) **escapes** the holder (`feelings/more.ts`, `escapes: holder`). For someone else's hope the page says "never `theguyom`; make hope the verb".

**Proposal.** Let an attitude go through the seam like a motive does (`theguyom theyomazozon` = Azozon hopes, as far as I can tell). **Gain.** One owner rule for all `/th/` mind-words (D-46: `/th/` = what is in a mind, the speaker's *or a holder's through the seam*), and one exception gone. **Cost.** Attitudes are deliberately remarks outside the claim. Check why the escape exists before changing it; no D-id was found under "attitude".

### S8. Comparatives: the scale word after the join is uniform; the gap has three slots. Confidence: low

**Current state.** The word after the join names the scale: `/ɡ/` quality, `/h/` manner, `gral` amount, `hral` frequency, `bral` time (`comparative-arity.md`). That is clean. Size and gap, however, live in three places:

- vague gap = `/w/` before the adjective;
- place `w#N` = the same `/w/` slot, one name only;
- count difference = `bl-` after `gral`;
- factor = `/h/` **after** the adjective, under a tie only.

D-83 explains the factor (a tie has no gap; its size goes on `/h/`).

**Proposal.** Keep the slots, but teach them as one table, "sizing a comparison", with the D-83 reason given once. No grammar change. A merged gap slot would conflict with D-45 and D-83.

### S9. Say-word conflict rules carry an asymmetry. Confidence: low

**Current state.** Over a list, allow or require applies to each member, but a ban applies to the joint act (`permission-consent.md#how-far-the-say-reaches`). There are four more precedence rules (later replaces earlier, `-r` only as fallback, ban over allow, rules over a person).

**Proposal.** Make all answers read the list the same way: joint by default, each-member through an *every* fence. Or state why bans differ. Grep found no D-id under "distribut".

**Gain.** One exception. **Cost.** It changes how lenient permission is; that needs a design decision.

## 2. Trait tagging

New dimensions proposed:

- **Grade** (`l/m/r` per S1).
- **Owner route** (seam / `bl-` / fused / none).
- **Sets a value** (can be a bar).
- **Seat letter**: `/th/` = the clause, `/ɡ/` = the noun's predicate, `/w/` = one property. This holds for sake words, feeling words, hinges (`thohem`/`gohem`) and CAUSE (`thewom`/`wewom`).
- **`/b/` job**: stake / landmark / condition / causer / source / population / decider.

| Feature | Reach | Order | Boxes | Owner | Carry | Seat letters | `/b/` job | Grade meaning | Sets value |
|---|---|---|---|---|---|---|---|---|---|
| sake word `tha/thu` | clause (on `/th/`) or noun | text | stays in its clause | speaker; holder under seam; stays the speaker's in a question | period | th, g, w+`goyom` | stake | duration | met: yes (*enough*) |
| prescription `the` | clause | text | clause | speaker | period | th only | stake | warrant | no |
| motive `tho` | clause or noun | text | clause | speaker (never the actor's, D §motive) | period | th, g | stake | duration | no |
| feeling word | clause or noun | text | clause | speaker / holder | period | th, g, w+`goyom` | landmark if directed, else stake | last ending = duration | not listed |
| attitude `theguyom` | clause | text | clause | **speaker only** (escapes the holder) | period (`carried` escape) | th, interjection | — | — | yes |
| thanks / sorry | = met / unmet sake word alone | — | — | — | — | th | stake | duration | — |
| say word `hw…` | clause | text | clause | decider by whose-say letter `v/z/d/b` | period | h only | decider (`v`, `-m`, reach `e`) | rule / person / custom | yes, except ban and *their call* |
| hinge (`ohe`, `ebe`, `ewu`, `aha`, `eze`, `ova`) | clause; keeps its clause last | fixed (last) | `blarl` dependent | holder | period | th, g | condition (act or thing, never a person) | closed / open (`aha`: fault) | no |
| CAUSE `thewom` | clause / one property | text | clause | holder | period | th, w | causer (a person) | — | no |
| rank join `zol/zuol/zoel` | phrase (fence) | fixed: count names before the join | — | speaker | period | z | — | fact / open | — |
| bar | the comparison only | fixed slot (before the join) | — | the stance's own owner | period | the stance's | the stance's | the stance's | — |
| scale word (`gral`/`hral`/`bral`/adjective/`/h/`) | the comparison | fixed (after the join) | — | — | — | g, h, number | difference (`gral`) | counted / impression | — |
| MAY with a feeling | clause | text | clause | holder | — | th | — | follow-up | no |

**Predicted by traits, so statable once:**

- Every ending table (S1).
- Bar placement, exclusions and owner (S3, S4).
- Thanks and sorry: `thanks-and-sorry.md` adds no rule beyond the sake word.
- `/ɡ/` vs `/th/` for hinges and sake words, and `/w/` for one property.
- "Stays yours in a question" for sake words and attitudes: the owner trait.
- *Many* and *few* (vague amounts) are PATTERN and met-sake bars.
- `the` takes no urge and no noun: a prescription is about an act.
- "Two `/th/` sake words stand together" follows from text order.

**Irreducible or still exceptional:**

- The fault reading of `thahul` (S2).
- `thewom` + a person.
- The two allowed hinge stacks.
- The attitude escaping the holder (S7).
- Ban vs allow over lists (S9).
- `bl-` switching by urge (S5): predicted once the urge carries a *directed* bit, but the 10 urges themselves are a lexicon.
- Feeling-word double grading (sake ending mid-word + last ending): not an exception, but the densest word shape in the cluster.
- Superlative and empty-superlative counting (0, 1 or 2+ names).

## 3. Quick wins

1. **The S1 grade principle** as a cheat-sheet block, linked from every ending table. This is a teaching change only.
2. **Bars taught once (S3 + S4)**: `stance-bars.md`'s first section and owner rule become the canonical rule. `bars.md` and `vague-amounts.md` keep their examples and vocabulary but cite the rule, not restate it.
3. **The *directed* bit in the urge table (S5)**, so that the `bl-` reading is one column, not three paragraphs.

## 4. Bold ideas

1. **A hinge template with no exceptions.** Free `thahul` for *only because*; express fault as a stance on the reason (contrary-to-rule `uom` + say word, plus a could-have-done-otherwise marker). Retire the stack licence; consider giving every hinge a closed form. This needs a new D.
2. **A unified ownership/seat rule for nouns.** `/ɡ/` = predicate, ownership always by `gegunum`, and `goyom` an optional reaction marker (S6). The sake, feeling and stimulus pages then share one rule with no "never `/ɡ/` for a thing not yours".
3. **All `/th/` mind-words share one owner rule.** Attitudes, feelings, motives, sakes, PLAN and WANT: speaker by default, a holder through the seam, a remark in a question. That removes the attitude escape and the "make hope the verb" workaround (S7). It also lets bar ownership (S4) follow with zero bar-specific text.

## Not covered

- Prose sections (summaries only).
- The `claritish/feelings.md` and `claritish/thanks-and-sorry.md` duplicates.
- The `src/grammar/hinge.ts` family row.
- The cheat-sheet `word-reach.md`.
