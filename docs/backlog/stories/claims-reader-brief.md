---
{
  "epic": "optimization.md",
  "after": [
    "claims-not-follow"
  ],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "tooling"
  ],
  "kind": "other",
  "audit": "review"
}
---
A story of standing epic `optimization.md` (kind `other`, audit `review`), from the 2026-12-26 refill (scout S4; sketch 2 of `tips-from_claims-match-sentences.md`): `npm run grammar-rows -- --claims` gains a flag that writes the input files of a reader who compares claims with the pages, which each phase owner now builds by hand. What the command prints and writes without the flag stays the same.

## The change

A claim is stamped only once a reader that did not write it has compared it with the page (`docs/meta/grammar-tables.md#claims-stamps`, *Who compares*). That section says what the reader's file must hold, and nothing writes it.

1. Add `--brief DIR` to `npm run grammar-rows`, valid only with `--claims`. Its targets are `PAGE#ID` and `group:ID`, as `--confirm-claims` takes them (`confirmed`, `src/grammar/claim-stamps.ts:51`). With no target it takes every sentence and group that `stampState` (`src/grammar/claim-stamps.ts:44`) finds unconfirmed.
2. It writes three files into `DIR`, for a reader who sees nothing else:
   - **The sentences,** numbered, each with its claims in plain English, from `sentenceLines` and `readingsWith` (`scripts/lib/grammar-rows-claims.ts:30` and `:23`).
   - **The groups** (`WORD_GROUPS`, `src/grammar/word-groups.ts`), each with its phrases, places and slots; for a closed group every word or root in it, and the roots of the same set that it leaves out; and the agent summary of the section that defines each phrase.
   - **A key** to the notation that the other two use, and the four answers the reader gives.
3. **Which section defines a phrase.** Nothing in `WORD_GROUPS` links the two. Print the agent summary of each section whose heading holds the phrase. List the phrases with none under a heading of their own, so that the owner sees what to add by hand.
4. Print one line per file written, with how many sentences or groups it holds and its size.
5. In *Who compares*, name the command in place of the list of what the file holds, and keep the rule for what the reader's brief forbids.

**For the review:**

- The retro's reason for asking: "probably more than 80 lines, so outside the unattended size".
- It waits on `claims-not-follow`, which changes `--claims` too. The gain is in the stories after that one: `claims-beginner`, `claims-intermediate-first`, `claims-intermediate-rest` and `claims-advanced`. So it should run before `claims-beginner`; add it to that story's `after` when you give this one a priority.

**Files:** `scripts/grammar-rows.ts`, `scripts/lib/grammar-rows-claims.ts`, a new module and test beside it, `docs/meta/grammar-tables.md`.

## Evidence

Scout file `docs/plans/run-state/optimization-refill-2026-12-25/S4.md`, `## claims-reader-brief`. The figures are the retro's.

- In `claims-match-sentences`, four readers of word groups cost 1.89M weighted tokens, about 1.1M of it avoidable: their files held neither all the words of a group nor what its phrases mean, so the readers searched the grammar.
- Four small extra rounds of reading cost about 500k more and 6 critical-path minutes.
- The phase owner wrote the files with a scratch script and changed it four times.
- Confidence is high that it recurs, medium on the size. The rule in *Who compares* came after that run (OPT-205) and may already save part of it.

## Definition of Done

- `npm run grammar-rows -- --claims` prints the same text, and writes the same `tmp/logs/grammar-rows-claims.txt`, before and after (`cmp`).
- A new test shows that `--brief` writes every unconfirmed sentence and group and no other; that a `PAGE#ID` and a `group:ID` target narrow it; that a closed group's words, and the roots of its set that it leaves out, are all there; and that a phrase with no section is listed as such.
- `--brief` without `--claims`, and an unknown target, are refused with exit 2.
- *Who compares* in `docs/meta/grammar-tables.md` names the command.
- `npm run grammar-rows -- --check` passes.
- `npm run verify` passes.
