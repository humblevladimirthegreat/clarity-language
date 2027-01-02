# Short answers that keep the asked plan or wish

**Status:** IDEA (2027-01-02). Found by `solver-follow-ups-2027-01-01`, phase 3, when the truth check was held to the page's rule on short replies.

**Related:** [short replies](../../../grammar/beginner/fill-ask-jobs.md#short-replies), [what the holder covers](../../../grammar/intermediate/holder.md#what-the-holder-covers); code `replyReader` in `src/interpret/reply-clause.ts`, `inShortReply` on the rows in `src/grammar/`.

## Problem

A short reply says the sentence before again without its `/th/` words, except a *should*. So after `yel zar vowurol thagom.` (*Who plans to walk?*) the answer `zazozon.` claims that Azozon walks, and not that Azozon plans to. After `yel zar vowurol thelom.` (*Who isn't walking yet?*) the same answer claims that Azozon walks, which is the opposite of what an English speaker would mean.

The page gives the reason for a *should*: it is what the question asks about. In these questions a plan, a wish, a decision, an imagined scene and *not yet* are what is asked about too, and the listener can't be meant to answer without them. An attitude of the asker's (*I doubt*, *luckily*) is not.

## Sketch

- The reply keeps each `/th/` word that the question asks about: PLAN, WANT, DECISION, NOTIONAL and *not yet*, beside the *should*. It drops the asker's attitudes and channels, as now.
- The change is one sentence on the page, `inShortReply` on five rows, and the reader's `replyReader`. The truth check's `inAnswer` follows.

## Open questions

- Is the rule by the kind of word, or does a learner do better with one rule (*the reply drops every `/th/` word*) and the full sentence where the plan matters?
- What does a *yes* or *no* alone answer after such a question? It should be the same as the short answer.
