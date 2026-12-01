# Forms to use when unsure

**Status:** IDEA, 2026-12-01. Split from `grammar-gaps.md` (D3, 2026-12-01): the user wants one consistent rule for what to say when a page gives no default.

**Related:** [TODO.md](../../../TODO.md) *Grammar gaps*, [knowing.md](../../grammar/beginner/knowing.md) (`-m` as the default on the settled-to-passing scale), [hooks.md](../../grammar/beginner/hooks.md) (*when unsure, keep `-m`*), [clause.md](../../grammar/beginner/clause.md).

## Problem

Many choice sets in Ageben name no member to use when a learner cannot tell which one fits. The 25 items under [Items](#items), moved from `TODO.md` *Grammar gaps*, each ask for a default: endings, vowels and words, and word order or form.

Two rules already exist, each stated in one place: `-m` on the settled-to-passing scale (knowing.md, and the why-allowed cheat sheet) and *keep `-m`* for hooks (hooks.md). A learner cannot tell whether either rule reaches further.

## Sketch

Stated once on an early page, the rule covers every set that names no default of its own. A page states its own default only to depart from the rule.

A candidate rule, in two parts:

1. If the word is optional, leave it out: the sentence then leaves that point unstated.
2. If a member must be chosen, use the one that commits to least. On an ending scale that is `-m`, which extends the two existing rules.

Some sets have no member that commits less than the others. Examples are `em` / `el` and the role vowels. Each such set either states its own default or has none by design, with the reason in design-decisions.md.

Worked examples:

- *Unsure which fault ending*: use `-m`, under part 2.
- *Unsure whether to add a degree word*: leave it out, under part 1, and strength stays unstated.

## Open questions

**Q1. The rule.** Options:

1. The two-part rule above.
2. `-m` everywhere a choice is forced, and nothing for optional words.
3. *No default means the choice carries meaning*: pick by meaning, and the page must say what each member adds.

**Recommendation:** (medium) option 1. It matches the two rules that exist, and it gives *leave it out* a meaning learners already meet with optional words.

**Q2. Where the rule lives.** Options:

1. clause.md, early in Beginner.
2. word-endings.md, where `-m` is first taught.
3. Its own short section on purpose.md or introduction.md.

**Recommendation:** (low) option 2. Most items are endings, and the rule needs `-m` taught first; part 1 can sit there too, though it reaches beyond endings.

**Q3. Sets the rule does not cover.** For each set with no least-committing member, the options are: state a default on its page, or give it no default by design. **Recommendation:** none yet. The audit in `grammar-gaps.md` can list these sets, with what each member adds.

## Items
<a id="items"></a>

Moved from `TODO.md` *Grammar gaps* on 2026-12-01, worded as the rewrite's writers logged them. The rest of each original line is in `grammar-gaps.md`.

**Endings:**

- word-endings.md: which ending to use when unsure
- firm-soft.md: which ending (`-l`, `-m`, `-r`) to use on a turn word when unsure
- fault.md: which fault ending to use when unsure
- sakes.md: a default ending for a `the` word
- hooked-joins.md: no default between the closed and open join endings
- comparatives.md: which tie ending to use when unsure (`zoel` or `zoem`)
- special-values.md: no default ending for hyperbole
- stand-in-vowels.md: no default between `-rl` and `-rm` when unsure (I8)
- because-and-iff.md: "when unsure, keep `-m`" is stated for hooks only (hooks.md), not for hinges

**Vowels and words:**

- roles.md: no default for when unsure between the role vowels
- dependents.md: a default between `darl` and `derl`
- causation.md: which of the three hinges (`thohem`, `derl`, `thewum`) to use when unsure; no page states a default
- clause-sequence.md: which clause join to use when unsure
- exactly-like.md / relations.md#likeness: which of `hewem` / `hewel` to use when unsure (no default stated)
- here-there.md: no default between `em` and `el`
- fill-ask-roles.md: no page gives a default fill-ask vowel (I6)
- ranges.md: no default range hook when unsure
- very-and-slightly.md: which of the five degree words is the default
- evidentiality.md: a default channel, or when to leave the channel out
- list-structure.md: no default between `om` and `gegunum` + `bl-` for *X's A and B* (I13)
- pronouns.md: which to prefer, a resume or a role pointer (the page says only that the pointer is shorter)
- wants and plans: whether a want word or a plan word is the default when the English does not say which (docs/grammar/claritish/wants-and-plans.md)

**Order and form:**

- firm-soft.md: the default word order for soft and for-now acts (the examples follow the vowel's act; `src/lint/word-order.ts` maps only the four `-l` words)
- left-bound-adjectives.md: which order is the default, `gl-` first or plain `/ɡ/` after
- plurality.md: which form to use when unsure whether to add `-x`
- spans.md: whether a name defaults to a span or to an Ageben respelling
