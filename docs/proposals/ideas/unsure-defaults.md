# Forms to use when unsure

**Status:** IDEA, 2026-12-01. Split from `grammar-gaps.md` (D3, 2026-12-01): the user wants one consistent rule for what to say when a page gives no default. **Decided 2026-12-01:** on a scale, `-m` is the true middle, the most common reading, and the form to use when unsure (A); one general **unpicked marker** says a choice was not made (D). The current *unstated* readings of `-m` need not be kept.

**Related:** [knowing.md](../../grammar/beginner/knowing.md) (the settled-to-passing scale), [sakes.md](../../grammar/beginner/sakes.md), [hooks.md](../../grammar/beginner/hooks.md) (*when unsure, keep `-m`*), [fault.md](../../grammar/beginner/fault.md), [firm-soft.md](../../grammar/beginner/firm-soft.md), [comparatives.md](../../grammar/beginner/comparatives.md), [tone-marks.md](../../grammar/intermediate/tone-marks.md), [english-helper.md](../../meta/procedures/english-helper.md), [unassigned-reserved.md](../../meta/unassigned-reserved.md).

## Problem

Many choice sets in Ageben name no member to use when a learner cannot tell which one fits. The 25 items under [Items](#items), moved from `TODO.md` *Grammar gaps*, each ask for a default.

Two rules exist now, each in one place: `-m` as the default on the settled-to-passing scale (knowing.md, sakes.md, glossed there as *unstated*) and *keep `-m`* for hooks (hooks.md). A learner cannot tell whether either reaches further.

## Sketch

**Three kinds of unsure.** They need different answers, and only the first is a grammar default:

- *The speaker does not know the fact* (settled or passing?): the rules below.
- *The learner does not know which form means what they mean*: no default. The page says what each member adds.
- *The English does not say* (*if*: `thohem` or `thewum`?): a translation default, owned by the English helper and the journal editor, which may ask instead.

When the members mean the same thing (word order, resume or pointer), the page names the usual form as a style convention.

**The rule, stated once:**

1. **Optional word: leave it out.** The point is then unstated (no degree word: strength unstated).
2. **Scale: `-m` is the middle.** On the settled-to-passing family, `-l` and `-r` are the ends and `-m` is a real middle value, the most common one. When unsure, say `-m`: the middle is the likeliest value, so it is the best guess.
3. **Unpicked marker.** To say outright that a choice was not made, add the marker to the word. The word keeps a placeholder member (`-m` on a scale), and the marker says the member is not claimed. It works on any set, including sets with no middle (role vowels, `em` / `el`, the three hinges).

Worked examples:

- *A guess you may or may not follow up*: `thomam`, *we'll see* (Q2). Not knowing which follow-up: `thomam` too, as a best guess; the marker + `thomam` to say you are not choosing.
- *A sake whose payoff horizon you don't know*: `…tham`, *for a while*, as a best guess, or the marker + `…tham`.

**What changes on existing pages:** `-m` on knowing.md and sakes.md gets a middle reading in place of *unstated*; hooks.md's *keep `-m`* becomes an instance of part 2 or part 3, whichever fits its set.

**Sets that are not scales.** On fault (`-l` fault, `-m` plain cause, `-r` one share), firm-soft (firm, offered, for now) and the comparative tie (exact, approximate), the endings are separate meanings with no middle. Part 2 does not reach them; part 3 does, once each names its placeholder member (Q3).

## Open questions

**Q1. The marker: a `/w/` overlay.** Proposal: the published joker root `oheve` (🃏, no abstract yet) as an overlay on `/w/`, `wohevel`, said right before the word it marks. Cue: *a joker stands in for any card*. `/w/` already means detail on the word right after it ([clause.md](../../grammar/beginner/clause.md#adjective-detail-w)), and the `/w/` stance overlays (MAY, the evidentials) already reach one word, so the marker reads the same way. New overlays attach to a published row, and `oheve` has no overlay yet. To settle:

- *Slot.* `/w/` now goes only before an adjective or an adverb. The marker must also go before stance words, hinges, act words and nouns, so it needs its own row in [word-slots.csv](../../../data/word-slots.csv).
- *Reach.* On a word with two choices (an evidential's channel and its strength), the marker leaves the ending unpicked unless the page says otherwise.
- *Ending.* `-l`, the concrete joker; `-m` needs a published abstract first.

Alternative: the shrug root `uhame` (🤷, abstract *uncertainty*) as `wuhamem`. It says *I don't know*, narrower than *not picked*: it leaves out *I won't say*. **Recommendation:** (medium) the joker. Check both spellings in one `parse.mjs` batch before choosing.

**Q2. The middle reading on each scale.** Every `-m` now glossed *unstated* or as a bare *default* on a settled-to-passing scale, with a proposed middle:

| Word | Ends now (`-l` / `-r`) | `-m` now | Proposed middle |
|------|------------------------|----------|-----------------|
| MAY `thomam` ([knowing.md](../../grammar/beginner/knowing.md)) | I'll find out / who knows | follow-up unstated | *we'll see*: you'll take the answer if it comes, but won't chase it |
| sake horizon `…tham` ([sakes.md](../../grammar/beginner/sakes.md), thanks and sorry) and `…thom` ([for-a-sake.md](../../grammar/intermediate/for-a-sake.md)) | lasting / immediate | horizon unstated | *for a while*: the payoff covers a stretch (this week, this project) |
| WANT `thalom` ([want-and-decide.md](../../grammar/intermediate/want-and-decide.md)) | keeps coming back / a whim | duration unstated | *these days*: a want that holds through this stretch of life |
| ATTEMPT `howam` ([try.md](../../grammar/intermediate/try.md)) | committed / trial run | unstated | *gives it a real go*: a proper effort, dropped if a fair try fails |
| the seven evidentials, `-m` (evidentiality.md) | strong / weak evidence | the channel alone | *fair evidence*: good enough to go on, neither vivid nor faint |
| MIRATIVE `emem` (mirative.md) | firm / loose expectation overturned | unexpected, degree unstated | against an *ordinary* expectation |

Already a true middle, no change: DECISION `ogem` (modifiable), PLAN `agom` (itinerary), NOTIONAL `eyum` (imagining with no purpose), NOT-YET `elom` (expected). Optional words whose absence is *unstated* (degree words, reach vowels, feeling strength) stay under part 1. **Recommendation:** (medium) the table; each gloss is worded on its owning page per [doc-style](../../meta/doc-style.md).

**Q3. Placeholders for sets with no middle.** Each set the marker covers needs a member to carry it. Options: (1) the most common member, matching part 2; (2) the member that claims least. **Recommendation:** (medium) option 1, so the cheap form is the everyday one everywhere. Firm-soft may need none: the firm statement `yal` can already be left out.

**Q4. Where the rule lives.** Options: (1) knowing.md, where the settled-to-passing scale is first taught; (2) clause.md, early in Beginner; (3) its own short section. word-endings.md does not fit: its `-m` is the abstract sense, not the scale. **Recommendation:** (low) parts 1 and 2 on knowing.md; the marker on whichever page Q1's form belongs to.

## Items
<a id="items"></a>

Moved from `TODO.md` *Grammar gaps* on 2026-12-01, as the rewrite's writers logged them; the rest of each line is in `grammar-gaps.md`. The tag after each is a first sort, not yet checked against the page: **scale?** (check whether it is a scale; if so, part 2), **Q3** (needs a placeholder), **gap** (page must say what each member adds), **omit** (part 1), **translation**, **convention**.

**Endings:**

- word-endings.md: which ending to use when unsure (the rule itself)
- firm-soft.md: which ending (`-l`, `-m`, `-r`) to use on a turn word when unsure (Q3)
- fault.md: which fault ending to use when unsure (Q3)
- sakes.md: a default ending for a `the` word (scale)
- hooked-joins.md: no default between the closed and open join endings (Q3)
- comparatives.md: which tie ending to use when unsure, `zoel` or `zoem` (Q3)
- special-values.md: no default ending for hyperbole (scale?)
- stand-in-vowels.md: no default between `-rl` and `-rm` when unsure, I8 (Q3)
- because-and-iff.md: "when unsure, keep `-m`" is stated for hooks only (hooks.md), not for hinges (scale?)

**Vowels and words:**

- roles.md: no default for when unsure between the role vowels (gap)
- dependents.md: a default between `darl` and `derl` (gap)
- causation.md: which of the three hinges (`thohem`, `derl`, `thewum`) to use when unsure (translation)
- clause-sequence.md: which clause join to use when unsure (translation)
- exactly-like.md / relations.md#likeness: which of `hewem` / `hewel` to use when unsure (translation)
- here-there.md: no default between `em` and `el` (gap)
- fill-ask-roles.md: no page gives a default fill-ask vowel, I6 (gap)
- ranges.md: no default range hook when unsure (gap)
- very-and-slightly.md: which of the five degree words is the default (omit)
- evidentiality.md: a default channel, or when to leave the channel out (omit)
- list-structure.md: no default between `om` and `gegunum` + `bl-` for *X's A and B*, I13 (convention)
- pronouns.md: which to prefer, a resume or a role pointer (convention)
- wants and plans: whether a want word or a plan word is the default when the English does not say which, claritish/wants-and-plans.md (translation)

**Order and form:**

- firm-soft.md: the default word order for soft and for-now acts; `src/lint/word-order.ts` maps only the four `-l` words (convention)
- left-bound-adjectives.md: which order is the default, `gl-` first or plain `/ɡ/` after (convention)
- plurality.md: which form to use when unsure whether to add `-x` (omit?)
- spans.md: whether a name defaults to a span or to an Ageben respelling (convention)
