---
{
  "epic": null,
  "after": [
    "prose-claims-trial"
  ],
  "related": [
    "page-parser-differences"
  ],
  "effort": "xhigh",
  "size": 3,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language",
    "tooling"
  ]
}
---
Written at the user's request of 2026-12-24. The user asked how a claim could be held to its sentence, was shown three ideas with an example, and asked for all three in one story: shared word groups, a reason for every word left out, and a plain-English reading of each claim that is compared with its sentence. The details under **Design** are the writer's.

Effort is `xhigh` because the failure it guards against, a claim that says less than its sentence, passes every check unseen.

**Design authority:** none. No form gains, loses or changes a reading. A claim that turns out false is handled as `prose-claims-trial.md` handled one: the wording is fixed, or the claim is `pending` until the user rules.

## Problem

A claim says as data what a page's sentence says, and the build tries it on words ([claims](../../meta/grammar-tables.md#claims)). Nothing checks that the words it tries are the ones the sentence speaks of. The trial's own report calls this its weak point: about 40 of phase 3's 110 sentences failed on their first draft, most often because the draft went wider than the sentence, and the author then narrowed it. The narrowed claim keeps no trace of what was left out.

Measured on the trial's branch on 2026-12-24:

- **One phrase, many meanings.** Five sentences that say *any noun* have seven definitions of it between them, which try from 1 to 628 words.
- **Limits nobody needs.** In 188 claims that the parser answers, each limit of each fill was taken away in turn, 967 in all. For 231 of them the claim still held and tried more words. 522 hid a word that fails, and a claim has no place to say why. 214 changed nothing.
- **A bare role letter is no group.** Against every word of the same role letter, the middle claim of 231 leaves out words that 19 different rules refuse, many of them with nothing to do with the sentence. So a reason for each word left out is only short enough to read once the groups are defined.

**Example.** [Topic](../../grammar/intermediate/topic.md) says *Any other content word under `/x/` is a topic word*. Its claim tries `x… zalazun vezuyol.` with content words on `-n`, and with only `odoze`, `ogoze` and `uweda` on `-l`, `-m` and `-r`. With every root, 59 more words are tried: 54 hold, and 5 fail: `xahol` and `xahom`, which are sentence linkers, and `xaler`, `xalerl` and `xalerm`, which point back to a topic. The claim says neither.

## Goals

- A sentence that says *any noun* is tried on the same nouns wherever it stands.
- Whoever reads a claim sees which words it leaves out, and why.
- A claim that says less than its sentence is caught when it is written, not when a learner builds the wrong sentence.

## Design

### Word groups

One file under `src/grammar/` lists the groups that sentences speak of: nouns, adjectives, content words, sake roots, landmarks and the rest. Each has an id, the phrases that name it on the pages (*any noun*, *any other noun*), and the slot that picks its words out. A fill names a group by its id, and a misspelled id is a type error.

- **The sentence picks the group.** A check reads each group phrase of a claimed sentence, after *any*, *every*, *all*, *each*, *no* and *other*. One of the sentence's claims must have a fill of that group. A phrase that the list lacks fails, until it is added to a group or to the list of phrases that name no group of words (*any time*, *no longer*). 73 of the trial's 163 sentences have such a word, in 78 phrases.
- **A group holds only words that some sentence takes.** A word that is refused wherever it stands belongs to none, so a claim never has to leave it out.
- **When two sentences mean different things by one phrase,** the wording of one changes, or the phrase names two groups and each claim says which. The reading shows it.

### Words left out

A claim that covers less than its group says so in one of two ways, and nothing else narrows a fill:

- **The sentence says it.** The limit quotes the words of its sentence that make it (*on `-n`*, *the other seven arrow roots*). The quote must stand in the sentence. Forms that the sentence names in backticks need no quote.
- **A rule says it.** The claim lists the rejection id of the rule. Every word of the group that the parser refuses for that id is left out, and a word refused for any other reason breaks the claim. An id that refuses no word of the group fails, so the list can't go stale.

A limit with neither fails, whether or not a word breaks without it. In a claim of two frames, the words that the first frame refuses are listed by their rules in the same way. For a claim that the solver answers, a word that the parser takes and the solver can't answer is left out with a reason in words, as `untestable` has one.

A rule that explains a word left out does not make the sentence true. When a reader of the sentence would try that word, the sentence is false as it stands, and it is settled as a false claim.

A slot that picks out one word is part of the frame, not a limit: `om blazozon` as the one hook tried beside each noun.

### The reading

A function writes each claim as plain English, from the claim alone. For the example, once its limit to three roots is gone:

> Every content word works in `x… zalazun vezuyol.` Left out: words that `linkerNoSentence` refuses, such as `xahol`, and words that `topicOfTopic` refuses, such as `xaler`. 80 tried.

`npm run grammar-rows -- --claims` prints it under the sentence.

**Comparing the two.** Each claimed sentence has a stamp, as a [section](../../meta/grammar-tables.md#stamps) has: a hash of the sentence and of its claims, with who compared them and when. The check fails when the sentence or a claim changes, until someone compares them again and confirms. A group has a stamp of its own, on its phrases and its slot, so a change to a group is compared once and not in every claim. The number of words tried is in no hash, since a new root changes it.

**Who compares.** A reader who did not write the claim: a subagent with a fresh context, which is given sentences and readings and nothing else. It answers *the same*, *the claim says less*, *the claim says more* or *they say different things*, with the words that differ. The writer of the claim then fixes the claim or the wording, and a changed one goes to the reader again. The subagent is part of the run's own work and makes no paid call.

### Time

The claims' job keeps its passes by claim, so a changed claim still runs alone. The words left out are found in the same run. Trying every claim on every word of its role letter took 45 s on four processes, and the groups are smaller than that.

## Definition of Done

- The groups are one typed table with their phrases. A fill can name a group, and a type test shows that an unknown group fails `tsc`.
- A test shows that a claim fails when its sentence says *any noun* and no claim of the sentence has that group, and when a sentence has a group phrase that the lists lack.
- A test shows that a limit with no backing fails, that a limit whose quote is not in its sentence fails, and that a limit the sentence states passes.
- A test shows that a word refused by a listed rule is left out, that a word refused by another rule breaks the claim, and that a listed rule which refuses no word of the group fails.
- A test shows the same for the first frame of a claim of two frames, and for a claim the solver answers.
- Every claim of the trial is written this way, and no fill is narrowed in any other way.
- Every claim that is false once it covers its group is fixed in the wording or marked `pending`, and a word left out that a reader would try counts as one that makes it false.
- `npm run grammar-rows -- --claims` prints each claim's reading, with the words left out by rule and an example of each. A test holds the reading of one claim of each kind.
- A test shows that a changed sentence, a changed claim and a changed group each fail until they are confirmed, and that a new root in the dictionary fails nothing.
- Every sentence and every group has been compared by a reader that did not write it, and every difference it found is settled. The handoff lists the differences.
- An edit to a page that changes no claimed sentence runs no claim's words, and a changed claim runs alone, as before.
- With no pass kept, the claims' job ends before the build's slowest job does, or is split until its parts do.
- `docs/meta/grammar-tables.md` says how to write a claim with a group, how to leave a word out and how to confirm one, and no longer says that no check sees a claim narrower than its sentence.
- The idea `docs/backlog/ideas/prose-claims-everywhere.md` says what this story changed, how many false sentences it found, and what of its question on a second reader is left.
- `npm run engine-diff -- --diff` shows no text whose reading changed.
- `npm run build` passes.
- `npm run verify -- --since origin/main` passes.
